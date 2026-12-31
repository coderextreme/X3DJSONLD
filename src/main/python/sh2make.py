#!/usr/bin/env python3
"""Generate a GNU Makefile from many shell scripts.

Usage: sh2make.py [-o Makefile] [--cd] [PATH ...]

Calls between the scripts (".", "source", "bash x.sh", "./x.sh"), including through xargs, are detected.
A called script becomes a file prerequisite of its caller, not a target that
runs first, because the caller already runs it. "all" runs only the scripts
that no other script calls. Sourced-only files get no target of their own.

Optional comment annotations inside a script:
  # deps: setup compile.sh     other scripts that must run first
  # inputs: src/a.c src/b.c    files the script reads
  # outputs: build/app         files the script creates

Annotation paths are relative to the Makefile's directory.
"""
import argparse, os, re, shlex, sys
from fnmatch import fnmatch
from glob import glob
from pathlib import Path

SHELLS = {"sh", "bash", "zsh", "ksh", "dash"}
EXTS = {".sh", ".bash", ".zsh", ".ksh"}
RESERVED = {"all", "help", "list"}


def shell_of(path):
    """Return the shell named by the shebang, else guess from the extension."""
    with path.open("rb") as f:
        first = f.readline(200).decode("utf-8", "replace")
    if first.startswith("#!"):
        words = first[2:].split()
        if words and Path(words[0]).name == "env":
            words = [w for w in words[1:] if not w.startswith("-") and "=" not in w]
        name = Path(words[0]).name if words else ""
        return name if name in SHELLS else None
    return {".sh": "sh", ".bash": "bash", ".zsh": "zsh", ".ksh": "ksh"}.get(path.suffix)


def find_scripts(paths):
    found = {}
    for p in map(Path, paths):
        if not p.exists():
            sys.exit(f"error: {p} does not exist")
        explicit = p.is_file()
        for f in [p] if explicit else sorted(p.rglob("*")):
            if not f.is_file() or (not explicit and any(
                    part.startswith(".") for part in f.relative_to(p).parts)):
                continue
            if f.suffix not in EXTS and f.suffix:
                continue
            shell = shell_of(f)
            if shell:
                found[f.resolve()] = shell
            elif explicit:
                print(f"warning: skipped {f} (not a shell script)", file=sys.stderr)
    return found


def annotations(path):
    notes = {"deps": [], "inputs": [], "outputs": []}
    for line in path.read_text("utf-8", "replace").splitlines():
        m = re.match(r"#\s*(deps|inputs|outputs):\s*(.*)", line)
        if m:
            notes[m[1]] += shlex.split(m[2])
    return notes


KEYWORDS = {"then", "do", "else", "elif", "if", "while", "until", "exec", "!", "{",
            "time", "nohup", "command", "env"}
SUBST = re.compile(r"\$\(([^()]*)\)|`([^`]*)`")


def commands(text):
    """Yield (words, words of the command piped into it). A heuristic, not a parser."""
    heredoc = None
    for line in text.replace("\\\n", " ").splitlines():
        if heredoc:
            if line.strip() == heredoc:
                heredoc = None
            continue
        if line.lstrip().startswith("#"):
            continue
        m = re.search(r"(?<!<)<<(?!<)-?\s*['\"]?([A-Za-z_]\w*)", line)
        if m:
            heredoc = m[1]
        parts = [line]
        while SUBST.search(parts[0]):  # pull $(...) out and scan it separately
            parts += [a or b for a, b in SUBST.findall(parts[0])]
            parts[0] = SUBST.sub("$SUB", parts[0])
        for part in parts:
            lex = shlex.shlex(part, posix=True, punctuation_chars=True)
            lex.whitespace_split = True
            try:
                words = list(lex)
            except ValueError:  # unbalanced quote: multi-line string
                continue
            cmd, prev = [], []
            for w in words + [";"]:
                if w and set(w) <= set("();&|"):
                    if cmd:
                        yield cmd, prev
                        prev = cmd if w == "|" else []
                    cmd = []
                else:
                    cmd.append(w)


def piped_names(prev, path, scripts, base):
    """Scripts named by the echo/printf/ls/find command that feeds xargs."""
    hits = []
    if prev and prev[0] == "find" and "-name" in prev[:-1]:
        pattern = prev[prev.index("-name") + 1]
        roots = []
        for w in prev[1:]:
            if w.startswith(("-", "!")):
                break
            roots.append(w)
        for root in roots or ["."]:
            for start in (path.parent / root, base / root):
                top = start.resolve()
                hits += [c for c in scripts if top in c.parents and fnmatch(c.name, pattern)]
                if hits:
                    break
    elif prev and prev[0] in ("echo", "printf", "ls"):
        for w in prev[1:]:
            if Path(w).suffix not in EXTS:
                continue
            for start in (path.parent, base):
                found = [Path(f).resolve() for f in sorted(glob(os.path.join(start, w)))]
                if found:
                    hits += [c for c in found if c in scripts]
                    break
    return list(dict.fromkeys(hits))


def after_xargs(args):
    """Drop xargs's own options, leaving the command that it runs."""
    while args and args[0].startswith("-"):
        takes_value = args[0] in ("-I", "-n", "-P", "-L", "-d", "-E", "-s", "-a")
        args = args[2 if takes_value else 1:]
    return args


def calls(path, scripts, base):
    """Return {called script: True if run as a program, False if only sourced}."""
    found = {}
    todo = list(commands(path.read_text("utf-8", "replace")))
    while todo:
        cmd, prev = todo.pop(0)
        while cmd and (cmd[0] in KEYWORDS or re.match(r"\w+=", cmd[0])):
            cmd = cmd[1:]
        if not cmd:
            continue
        via_xargs = Path(cmd[0]).name == "xargs"
        if via_xargs:
            cmd = after_xargs(cmd[1:])
            if not cmd:
                continue
        first, run = cmd[0], True
        if Path(first).name in SHELLS:  # bash -c '...': scan the string
            flag = next((i for i, a in enumerate(cmd[1:], 1)
                         if re.fullmatch(r"-[a-z]*c[a-z]*", a)), None)
            if flag and len(cmd) > flag + 1:
                todo += commands(cmd[flag + 1])
                continue
        if first in (".", "source"):
            target, run = next(iter(cmd[1:]), None), False
        elif Path(first).name in SHELLS:
            args = cmd[1:]
            while args and args[0].startswith("-") and "c" not in args[0]:
                args = args[1:]
            target = args[0] if args and not args[0].startswith("-") else None
        else:
            target = first if "/" in first else None
        if via_xargs and (not target or "{}" in target):  # names come from the pipe
            named = piped_names(prev, path, scripts, base)
            for c in named:
                found[c] = found.get(c, False) or run
            if not named:
                print(f"warning: {path.name}: cannot tell which scripts xargs runs",
                      file=sys.stderr)
            continue
        if not target:
            continue
        hits = []
        if "$" not in target:
            hits = [c for c in ((path.parent / target).resolve(),
                                (base / target).resolve()) if c in scripts][:1]
        if not hits:  # e.g. "$DIR/lib.sh": fall back to a unique file name
            name = target.rsplit("/", 1)[-1]
            hits = [c for c in scripts if c.name == name]
        if len(hits) == 1:
            found[hits[0]] = found.get(hits[0], False) or run
        elif Path(target).suffix in EXTS or "$" in target:
            print(f"warning: {path.name}: cannot resolve call to {target!r}", file=sys.stderr)
    found.pop(path, None)
    return found


def safe(text):
    return re.sub(r"[^A-Za-z0-9_./-]", "_", text)


def make_path(text):
    """Escape a file name used as a target or prerequisite."""
    if any(c in text for c in ":;%*?[=|\n"):
        sys.exit(f"error: GNU Make cannot reliably handle the file name {text!r}")
    return text.replace("$", "$$").replace(" ", "\\ ").replace("#", "\\#")


def generate(scripts, base, change_dir):
    names, used = {}, set(RESERVED)
    for path in scripts:
        rel = Path(os.path.relpath(path, base))
        name = safe(rel.with_suffix("").as_posix())
        if name in used:
            name = safe(rel.as_posix())
        stem, n = name, 2
        while name in used:
            name, n = f"{stem}_{n}", n + 1
        used.add(name)
        names[path] = name

    # Lets "deps:" refer to a script by target name, file name or relative path.
    lookup = {}
    for path, name in names.items():
        for key in {name, path.name, path.stem, Path(os.path.relpath(path, base)).as_posix()}:
            lookup.setdefault(key, set()).add(name)

    notes = {p: annotations(p) for p in scripts}
    called = {p: calls(p, scripts, base) for p in scripts}
    run_by_other = {c for v in called.values() for c, run in v.items() if run}
    sourced = {c for v in called.values() for c in v} - run_by_other

    def reachable(path):
        seen, todo = [], list(called[path])
        while todo:
            c = todo.pop(0)
            if c != path and c not in seen:
                seen.append(c)
                todo += called[c]
        return seen

    graph, rules, phony, outputs, top = {}, [], [], [], []
    for path, shell in scripts.items():
        name, note = names[path], notes[path]
        deps = []
        for d in note["deps"]:
            hits = {d} if d in names.values() else lookup.get(d, set())
            if len(hits) != 1:
                sys.exit(f"error: {path}: dependency {d!r} is {'ambiguous' if hits else 'unknown'}")
            dep = next(iter(hits))
            if any(names[c] == dep for c in reachable(path)):
                print(f"warning: {path.name} already calls {d}; dropping that dep", file=sys.stderr)
                continue
            deps.append(dep)
        graph[name] = deps
        if path in sourced:
            continue
        if path not in run_by_other:
            top.append(name)

        rel = Path(os.path.relpath(path, base)).as_posix()
        if change_dir:
            where = Path(rel).parent.as_posix()
            cmd = f"cd {shlex.quote(where)} && $(RUN_{shell}) {shlex.quote('./' + path.name)}"
        else:
            cmd = f"$(RUN_{shell}) {shlex.quote('./' + rel)}"
        # "$" is doubled in the file names, not in the $(RUN_x) variable.
        recipe = "\t" + re.sub(r"\$(?!\(RUN_)", "$$", cmd)

        prereqs = [make_path(rel)] + [make_path(i) for i in note["inputs"]]
        prereqs += [make_path(Path(os.path.relpath(c, base)).as_posix())
                    for c in reachable(path)]
        outs = [make_path(o) for o in note["outputs"]]
        phony.append(name)
        if outs:
            # A real file rule: reruns only when the script or an input changes.
            # Dependencies are order-only so a phony one doesn't force a rebuild.
            sep = " &:" if len(outs) > 1 else ":"
            order = " | " + " ".join(deps) if deps else ""
            rules += [f"{name}: {' '.join(outs)}", "",
                      f"{' '.join(outs)}{sep} {' '.join(prereqs)}{order}", recipe, ""]
            outputs += outs
        else:
            rules += [f"{name}: {' '.join(prereqs + deps)}", recipe, ""]

    # Reject cycles (Make would only warn and silently drop an edge).
    state = {}
    def visit(n, trail):
        if state.get(n) == 1:
            sys.exit("error: dependency cycle: " + " -> ".join(trail + [n]))
        if n not in state:
            state[n] = 1
            for d in graph[n]:
                visit(d, trail + [n])
            state[n] = 2
    missing = {d for v in graph.values() for d in v} - set(phony)
    if missing:
        sys.exit(f"error: deps name sourced-only files: {', '.join(sorted(missing))}")
    for n in graph:
        visit(n, [])

    head = ["# Generated by sh2make.py - do not edit by hand."]
    if any(" &:" in r for r in rules):
        head.append("# Multiple-output rules need GNU Make 4.3 or newer.")
    head += [f"RUN_{s} ?= {s}" for s in sorted(set(scripts.values()))]
    listing = [f"\t@echo {shlex.quote(n)}" for n in phony]
    return "\n".join(head + [
        "", ".DEFAULT_GOAL := help", ".DELETE_ON_ERROR:",
        f".PHONY: all help {' '.join(phony)}", "",
        f"all: {' '.join(top or phony)}", "",
        "help:", "\t@echo 'Targets: all, or any of:'", *listing, "",
        *rules])


def main():
    ap = argparse.ArgumentParser(description="Create a GNU Makefile from shell scripts.")
    ap.add_argument("paths", nargs="*", default=["."], help="scripts or directories")
    ap.add_argument("-o", "--output", default="Makefile")
    ap.add_argument("--cd", action="store_true", help="run each script from its own directory")
    ap.add_argument("-f", "--force", action="store_true", help="overwrite a handwritten Makefile")
    args = ap.parse_args()

    out = Path(args.output).resolve()
    if out.exists() and not args.force and "Generated by sh2make" not in out.read_text("utf-8", "replace")[:200]:
        sys.exit(f"error: {out} exists and was not generated here; use --force")
    scripts = find_scripts(args.paths)
    scripts.pop(out, None)
    if not scripts:
        sys.exit("error: no shell scripts found")
    text = generate(scripts, out.parent, args.cd)
    out.write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {out} with {len(scripts)} script targets")


if __name__ == "__main__":
    main()
