#!/usr/bin/env python3
"""make2ant.py - turn a GNU Makefile into an Ant build.xml.

GNU make (4.0+) does all the evaluation (conditionals, functions, eval, pattern
rules); this script converts the resulting rule database and dry-run commands.
The result is a SNAPSHOT: variables, wildcards and $(shell) are frozen at the
time of conversion. Re-run it when files or configuration change.

  make2ant.py [-f Makefile] [-C dir] [-o build.xml] [VAR=value ...]

Caution: like 'make -n', this still runs $(shell ...) and '+' recipe lines.
"""
import argparse, os, re, subprocess, sys, tempfile
import xml.etree.ElementTree as ET

SUBMAKE = "__MK2ANT_MAKE__"
TRACE = re.compile(r"^(?:<builtin>|.*?:\d+): (?:update )?target '(.*)' "
                   r"(?:does not exist|due to:.*)$")
DB_MARK = "\n# Make data base, printed on"
ENV = dict(os.environ, LC_ALL="C")


def run(args, cwd):
    return subprocess.run(args, cwd=cwd, env=ENV, capture_output=True,
                          text=True, errors="surrogateescape")


def parse_db(text):
    """Return (variables, files) from 'make -p' output."""
    variables, files = {}, {}
    for m in re.finditer(r"^(\S+) :?:?= ?(.*)$", text, re.M):
        variables[m[1]] = m[2]
    body = text.split("\n# Files\n", 1)[-1].split("\n# files hash-table", 1)[0]
    for block in body.split("\n\n"):
        lines = block.strip("\n").split("\n")
        head = next((l for l in lines if l and l[0] not in "#\t"), None)
        m = head and re.match(r"(.+?)(::?)(?:\s+(.*))?$", head)
        if not m:
            continue
        name, rest = m[1], m[3] or ""
        normal, _, order = rest.partition("|")
        f = files.setdefault(name, dict(deps=[], order=[], recipe=[],
                                        target=False, phony=False))
        f["deps"] += [d for d in normal.split() if d not in f["deps"]]
        f["order"] += [d for d in order.split() if d not in f["order"]]
        f["target"] |= "# Not a target:" not in lines
        f["phony"] |= any(l.startswith("#  Phony target") for l in lines)
        f["recipe"] += [l[1:] for l in lines if l.startswith("\t")]
    return variables, files


def logical_lines(lines):
    """Join backslash-continued lines."""
    out, buf = [], None
    for line in lines:
        buf = line if buf is None else buf + "\n" + line.removeprefix("\t")
        if (len(buf) - len(buf.rstrip("\\"))) % 2 == 0:
            out.append(buf)
            buf = None
    return out + ([buf] if buf is not None else [])


def exported_env(base, cwd):
    """Variables the Makefile exports into recipe environments."""
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        path = tmp.name.replace("\\", "/")
    rule = f"__mk2ant_env__: ; +@env -0 > '{path}'"
    run(base + ["--eval", rule, "__mk2ant_env__"], cwd)
    with open(path, errors="surrogateescape") as fh:
        pairs = [e.split("=", 1) for e in fh.read().split("\0") if "=" in e]
    os.unlink(path)
    skip = {"MAKEFLAGS", "MFLAGS", "MAKELEVEL", "MAKE_TERMOUT", "MAKE_TERMERR",
            "MAKEOVERRIDES", "MAKE", "SHLVL", "_", "PWD", "OLDPWD"}
    return {k: v for k, v in pairs if k not in skip and ENV.get(k) != v}


def convert(opts):
    cwd = os.path.abspath(opts.directory)
    base = [opts.make, "--no-print-directory", "-f", opts.file, *opts.vars]

    first = run(base + ["-p", "-q"], cwd)
    if DB_MARK not in first.stdout:
        sys.exit(first.stderr or "could not read the make database")
    variables, files = parse_db(first.stdout.split(DB_MARK, 1)[1])
    makefiles = set(variables.get("MAKEFILE_LIST", "").split()) | {opts.file}
    default = variables.get(".DEFAULT_GOAL", "").strip()
    goals = [n for n, f in files.items()
             if f["target"] and not n.startswith(".") and n not in makefiles]
    if not goals:
        sys.exit("no targets found")

    dry = run(base + ["-n", "-B", "-k", "-p", "--trace",
                      f"MAKE=true {SUBMAKE}", *goals], cwd)
    if DB_MARK not in dry.stdout:
        sys.exit(dry.stderr)
    trace, db = dry.stdout.split(DB_MARK, 1)
    for line in dry.stderr.splitlines():
        if "***" in line:
            print("warning:", line, file=sys.stderr)
    variables, files = parse_db(db)

    commands, current, depth = {}, None, 0
    for line in trace.split("\n"):
        m = TRACE.match(line)
        if m:
            current = m[1]
        elif re.match(r"make(\[\d+\])?: ", line):
            current = None
        elif current is not None and line:
            commands.setdefault(current, []).append(line)

    # keep what is a rule, plus anything a rule needs that does not exist
    keep = {}
    todo = goals[:]
    while todo:
        n = todo.pop()
        if n in keep or n in makefiles or n not in files:
            continue
        f = files[n]
        missing = not os.path.exists(os.path.join(cwd, n))
        if f["target"] or f["phony"] or f["recipe"] or f["deps"] or missing:
            keep[n] = f
            todo += f["deps"] + f["order"]

    # Ant rejects cycles (make only warns), and ',' separates 'depends'
    antname = {n: n.replace(",", "_comma_") for n in keep}
    edges, state = {}, {}

    def visit(n):
        state[n] = 1
        edges[n] = []
        for d in keep[n]["deps"] + keep[n]["order"]:
            if d not in keep or d in edges[n]:
                continue
            if state.get(d) == 1:
                print(f"warning: dropped circular {n} <- {d}", file=sys.stderr)
                continue
            if d not in state:
                visit(d)
            edges[n].append(d)
        state[n] = 2

    sys.setrecursionlimit(20000)
    for n in keep:
        if n not in state:
            visit(n)

    shell = opts.shell or variables.get("SHELL", "/bin/sh")
    if os.name == "nt" and not opts.shell:
        shell = os.path.basename(shell)
    flags = variables.get(".SHELLFLAGS", "-c").split()
    env = exported_env(base, cwd)
    esc = lambda s: s.replace("$", "$$")

    project = ET.Element("project", {
        "name": os.path.basename(cwd) or "project", "basedir": ".",
        "xmlns:unless": "ant:unless"})
    if default in keep:
        project.set("default", esc(antname[default]))
    project.append(ET.Comment(" Generated by make2ant.py. Do not edit; regenerate. "))

    for index, (name, f) in enumerate(keep.items()):
        target = ET.SubElement(project, "target", name=esc(antname[name]))
        if edges[name]:
            target.set("depends", esc(",".join(antname[d] for d in edges[name])))
        cmds = logical_lines(commands.get(name, []))
        raw = logical_lines(f["recipe"])
        if ".ONESHELL" in files and cmds:
            cmds, raw = ["\n".join(cmds)], raw[:1]
        if not cmds:
            if not f["target"] and not f["deps"] and not f["phony"]:
                ET.SubElement(ET.SubElement(target, "fail", message=esc(
                    f"No rule to make target '{name}'")),
                    "condition").append(ET.fromstring("<not/>"))
                ET.SubElement(target[-1][0][0], "available", file=esc(name))
            continue

        skip = None
        phony = f["phony"] or any(keep.get(d, {}).get("phony") for d in f["deps"])
        if not phony:
            skip = f"uptodate.{index}"
            cond = ET.SubElement(target, "condition", property=skip)
            both = ET.SubElement(cond, "and")
            ET.SubElement(both, "available", file=esc(name))
            for d in f["deps"]:
                ET.SubElement(both, "available", file=esc(d))
                ET.SubElement(both, "uptodate", targetfile=esc(name),
                              srcfile=esc(d))
        body = ET.SubElement(target, "sequential")
        if skip:
            body.set("unless:set", skip)

        for i, cmd in enumerate(cmds):
            prefix = ""
            if len(raw) == len(cmds):
                prefix = re.match(r"[\s@+-]*", raw[i])[0]
            cmd = cmd.replace(f"true {SUBMAKE}", "make")
            if "@" not in prefix and ".SILENT" not in files:
                ET.SubElement(body, "echo", message=esc(cmd))
            if ".DELETE_ON_ERROR" in files and not f["phony"]:
                q = "'" + name.replace("'", "'\\''") + "'"
                cmd = (f"trap 'rc=$?; [ $rc = 0 ] || rm -f -- \"$T\"' EXIT\n"
                       f"{cmd}")
                if not os.path.isabs(name):  # the recipe may 'cd'
                    q = '"$PWD"/' + q
                cmd = f"T={q}\n{cmd}"
            ex = ET.SubElement(body, "exec", executable=esc(shell),
                               dir="${basedir}",
                               failonerror="false" if "-" in prefix else "true")
            for k, v in env.items():
                ET.SubElement(ex, "env", key=esc(k), value=esc(v))
            for a in [*flags, cmd]:
                ET.SubElement(ex, "arg", value=esc(a))

    ET.indent(project)
    out = opts.output or os.path.join(cwd, "build.xml")
    ET.ElementTree(project).write(out, encoding="UTF-8", xml_declaration=True)
    print(f"wrote {out}: {len(keep)} targets, default '{default}'")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__,
                                formatter_class=argparse.RawTextHelpFormatter)
    p.add_argument("-f", "--file", default="Makefile")
    p.add_argument("-C", "--directory", default=".")
    p.add_argument("-o", "--output", help="default: <directory>/build.xml")
    p.add_argument("--make", default="make", help="GNU make to use, e.g. gmake")
    p.add_argument("--shell", help="override the shell used by <exec>")
    p.add_argument("vars", nargs="*", help="VAR=value overrides")
    convert(p.parse_args())
