#!/usr/bin/env python3
"""
sh2ant.py - generate a documented Ant build.xml from shell scripts.
            Each script becomes a target; the files it should work on are selected with
            Ant <fileset>s and handed to the script, ALL AT ONCE, through <apply parallel="true">.

    ant john -Dinput="../data/*.x3d"
    ant john -Dinput="../data/*.x3d" -Dinput2="../personal/*.x3dj" -Dinput3="../physics/**/*.json"
    ant john -Ddir=.. -Dincludes="data/*.x3d,personal/*.x3dj,physics/**/*.json"
    ant john -Ddir=../data -Dincludes=*.x3d -Dexcludes="**/old/**"
    ant john -Dinputlist=../data/a.x3d,../data/b.x3d        (NetBeans multi-select)

Usage:
    python sh2ant.py INPUT [INPUT ...] [-o build.xml] [-n name] [--shell bash] [--slots 3]
                     [--pattern "*.sh,*.bash"] [-r] [--md BUILD.md] [--report]
                     [--annotate] [--wire-detected]
                     [--netbeans [--nb-input "FOLDER=REGEX"]... [--nb-target NAME]...]

INPUT = directory, file, or quoted glob of the SHELL SCRIPTS to wrap.

Script header conventions (all optional):
    # description lines...
    # depends: other.sh         wired into depends=
    # args: --foo bar           fixed arguments passed before the files
    # input: ../data/*.x3d      default pattern when no -Dinput/-Ddir/-Dinputlist is given
    # mode: each                run once per file by default (default is all files in one call)
"""
import argparse, glob, os, re, shutil, sys
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

SHELL_WORDS = set("""
if then else elif fi for while until do done case esac in function select time { } !
[[ ]] [ ] test echo printf cd pwd export unset set shift read exit return local declare
typeset readonly eval exec source . true false : break continue trap wait alias unalias
let getopts umask ulimit type hash command builtin pushd popd dirs jobs bg fg kill
""".split())
WRAPPERS = {"sudo", "nohup", "env", "time", "xargs", "command", "exec", "nice", "timeout"}
FILE_RE = re.compile(r"[\w./${}~-]+\.(?:jar|py|js|mjs|xml|json|x3d|x3dv|wrl|glb|gltf|java|class|properties|txt|csv)\b")
SCRIPT_RE = re.compile(r"[\w./${}~-]*\.(?:sh|bash)\b")
SPLIT_RE = re.compile(r"\|\||&&|;|\||\$\(|`|\(|\{|\n")
NONE = "__sh2ant_none__"


def cm(s):
    return escape(s).replace("--", "- -")


def strip_quotes(line):
    return re.sub(r"'[^']*'", "''", line)


def body_lines(path):
    out = []
    for l in path.read_text(errors="replace").splitlines():
        if l.strip().startswith("#"):
            continue
        out.append(re.sub(r"\s#\s.*$", "", l))
    return out


def analyze(path, known_bases):
    me = path.name
    deps, tools, files = set(), set(), set()
    for raw in body_lines(path):
        line = strip_quotes(raw)
        for m in SCRIPT_RE.finditer(line):
            base = Path(m.group(0).replace("${", "").replace("}", "")).name
            if base in known_bases and base != me:
                deps.add(base)
        for m in FILE_RE.finditer(raw):
            f = m.group(0)
            if not SCRIPT_RE.fullmatch(f):
                files.add(f)
        for seg in SPLIT_RE.split(line):
            words = seg.strip().split()
            while words and re.match(r"^\w+=", words[0]):
                words.pop(0)
            while words and words[0] in WRAPPERS:
                words.pop(0)
                while words and words[0].startswith("-"):
                    words.pop(0)
            if not words:
                continue
            w = words[0].strip("\"'")
            if (not w or w in SHELL_WORDS or w.startswith(("$", "-", ")", "<", ">", "#", "&"))
                    or "=" in w or SCRIPT_RE.fullmatch(w)):
                continue
            if w in ("bash", "sh") and len(words) > 1:
                continue
            if not re.match(r"^[\w./+-]+$", w):
                continue
            tools.add(w if "/" not in w else Path(w).name + " (local: " + w + ")")
    return deps, tools, files


def parse_header(path):
    h = dict(desc=[], depends=[], args="", input="", mode="")
    for i, line in enumerate(path.read_text(errors="replace").splitlines()):
        s = line.strip()
        if i == 0 and s.startswith("#!"):
            continue
        if not s:
            if any(h.values()):
                break
            continue
        if not s.startswith("#"):
            break
        body = s.lstrip("#").strip()
        m = re.match(r"(?i)(depends|args|input|mode)\s*:\s*(.*)", body)
        if m:
            k, v = m.group(1).lower(), m.group(2).strip()
            if k == "depends":
                h["depends"] += [d.strip() for d in v.split(",") if d.strip()]
            else:
                h[k] = v
            continue
        if re.match(r"(?i)requires\s*:", body):
            continue
        if body:
            h["desc"].append(body)
    return " ".join(h["desc"]), h["depends"], h["args"], h["input"], h["mode"]


def split_pattern(pat):
    """'../data/*.x3d' -> ('../data/', '*.x3d'); same rule the generated build.xml uses."""
    m = re.match(r"^((?:[^*?]*/)?)(.*)$", pat)
    return m.group(1), m.group(2)


def resolve_inputs(inputs, pattern, recursive):
    pats = [p.strip() for p in pattern.split(",") if p.strip()]
    found = {}
    for inp in inputs:
        p = Path(inp)
        if p.is_dir():
            for pat in pats:
                for f in (p.rglob(pat) if recursive else p.glob(pat)):
                    if f.is_file():
                        found[f.resolve()] = 1
        elif p.is_file():
            found[p.resolve()] = 1
        else:
            for g in glob.glob(inp, recursive=True):
                if Path(g).is_file():
                    found[Path(g).resolve()] = 1
    return sorted(found)


def topo(targets):
    order, seen, stack = [], set(), []

    def visit(n):
        if n in seen:
            return
        stack.append(n)
        for d in list(targets[n]["depends"]):
            if d in stack:
                targets[n]["depends"].remove(d)
                print(f"WARNING: dependency cycle {n} -> {d} dropped", file=sys.stderr)
                continue
            visit(d)
        stack.pop()
        seen.add(n)
        order.append(n)

    for n in sorted(targets):
        visit(n)
    return order


def annotate(path, deps, tools, files):
    text = path.read_text(errors="replace").splitlines()
    shutil.copy(path, str(path) + ".bak")
    i = 1 if text and text[0].startswith("#!") else 0
    j = i
    while j < len(text) and (text[j].strip().startswith("#") or (not text[j].strip() and j == i)):
        j += 1
    header = [l for l in text[i:j] if not re.match(r"#\s*(depends|requires)\s*:", l.strip(), re.I)]
    new = []
    if deps:
        new.append("# depends: " + ", ".join(sorted(deps)))
    req = sorted(tools) + sorted(files)
    if req:
        new.append("# requires: " + ", ".join(req))
    path.write_text("\n".join(text[:i] + header + new + text[j:]) + "\n")


# ---------------------------------------------------------------- NetBeans
def nb_ctx(folder, regex, one, ind):
    arity = "<one-file-only/>" if one else "<separated-files>,</separated-files>"
    i1, i2 = ind + "    ", ind + "        "
    return (f"<context>\n{i1}<property>inputlist</property>\n{i1}<folder>{escape(folder)}</folder>\n"
            f"{i1}<pattern>{escape(regex)}</pattern>\n{i1}<format>relative-path</format>\n"
            f"{i1}<arity>\n{i2}{arity}\n{i1}</arity>\n{ind}</context>")


def write_netbeans(outdir, name, script_folders, nb_inputs, nb_targets):
    ide = ['                <action name="build">\n                    <target>all</target>\n                </action>',
           '                <action name="run.single">\n                    <target>run-target</target>\n'
           f'                    {nb_ctx(nb_inputs[0][0], nb_inputs[0][1], True, " " * 20)}\n                </action>']
    menu = ['                    <ide-action name="build"/>']
    for folder, regex in nb_inputs:
        for tgt in nb_targets + [None]:
            label = f"{tgt} on selected files ({folder})" if tgt else f"Run chosen target on selected files ({folder})"
            menu.append('                    <action>\n'
                        f'                        <label>{escape(label)}</label>\n'
                        f'                        <target>{escape(tgt or "run-target")}</target>\n'
                        f'                        {nb_ctx(folder, regex, False, " " * 24)}\n'
                        '                    </action>')
    ide, menu = "\n".join(ide), "\n".join(menu)
    folders = list(dict.fromkeys(script_folders + [f for f, _ in nb_inputs]))
    nbdir = outdir / "nbproject"
    nbdir.mkdir(exist_ok=True)
    full = nbdir / "project.xml"
    if full.exists():
        snip = nbdir / "project-snippet.xml"
        snip.write_text("<!-- Merge into <ide-actions>/<context-menu> of nbproject/project.xml; "
                        "add the data folders as <source-folder>s -->\n"
                        f"<ide-actions>\n{ide}\n</ide-actions>\n<context-menu>\n{menu}\n</context-menu>\n")
        print(f"nbproject/project.xml exists; wrote {snip} to merge by hand")
        return
    src = "\n".join(f"                <source-folder>\n                    <label>{escape(f)}</label>\n"
                    f"                    <location>{escape(f)}</location>\n"
                    f"                    <encoding>UTF-8</encoding>\n                </source-folder>" for f in folders)
    view = "\n".join(f"                    <source-folder style=\"tree\">\n                        <label>{escape(f)}</label>\n"
                     f"                        <location>{escape(f)}</location>\n                    </source-folder>" for f in folders)
    full.write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://www.netbeans.org/ns/project/1">
    <type>org.netbeans.modules.ant.freeform</type>
    <configuration>
        <general-data xmlns="http://www.netbeans.org/ns/freeform-project/1">
            <name>{escape(name)}</name>
        </general-data>
        <general-data xmlns="http://www.netbeans.org/ns/freeform-project/2">
            <name>{escape(name)}</name>
            <properties/>
            <folders>
{src}
            </folders>
            <ide-actions>
{ide}
            </ide-actions>
            <view>
                <items>
{view}
                    <source-file>
                        <location>build.xml</location>
                    </source-file>
                </items>
                <context-menu>
{menu}
                </context-menu>
            </view>
        </general-data>
    </configuration>
</project>
""")
    print(f"Wrote {full} (open this folder with File > Open Project)")


# ------------------------------------------------------- Ant XML fragments
def sfx(n):
    return "" if n == 1 else str(n)


def selection_setup(slots, defdir, definc, ind):
    """Ant tasks computing local eff.* properties for every selection slot."""
    L = []
    for n in range(1, slots + 1):
        s = sfx(n)
        T = lambda t: t.replace("@S@", s)
        L.append(T('<local name="eff.dir@S@"/> <local name="eff.inc@S@"/> <local name="eff.exc@S@"/>'))
        L.append(T('<condition property="eff.dir@S@" value="${dir@S@}"><and><isset property="dir@S@"/>'
                   '<length string="${dir@S@}" when="greater" length="0"/></and></condition>'))
        if n == 1:
            L.append(f'<condition property="eff.dir" value={quoteattr(defdir)}><not><equals arg1={quoteattr(defdir)} arg2=""/></not></condition>')
        L.append(T('<property name="eff.dir@S@" value="."/>'))
        L.append(T('<condition property="eff.inc@S@" value="${includes@S@}"><isset property="includes@S@"/></condition>'))
        if n == 1:
            L.append(f'<condition property="eff.inc" value={quoteattr(definc)}><not><equals arg1={quoteattr(definc)} arg2=""/></not></condition>')
        L.append(T(f'<property name="eff.inc@S@" value="{NONE}"/>'))
        L.append(T('<condition property="eff.exc@S@" value="${excludes@S@}" else=""><isset property="excludes@S@"/></condition>'))
    L.append('<local name="has.selection"/>')
    ors = "".join(f'<not><equals arg1="${{eff.inc{sfx(n)}}}" arg2="{NONE}"/></not>' for n in range(1, slots + 1))
    L.append(f'<condition property="has.selection"><or>{ors}<length string="${{inputlist}}" when="greater" length="0"/></or></condition>')
    return "\n".join(ind + l for l in L)


def filesets(slots, ind):
    return "\n".join(
        f'{ind}<fileset dir="${{eff.dir{sfx(n)}}}" includes="${{eff.inc{sfx(n)}}}" excludes="${{eff.exc{sfx(n)}}}" erroronmissingdir="false"/>'
        for n in range(1, slots + 1))


USAGE = """Every target hands ALL selected files to its script in ONE call (<apply parallel="true">).
Select files with any mix of:
    input, input2, input3...   one pattern each, e.g. -Dinput="../data/*.x3d" -Dinput2="../physics/**/*.json"
    dir, includes, excludes    Ant fileset: -Ddir=.. -Dincludes="data/*.x3d,personal/*.x3dj" -Dexcludes="**/old/**"
    dir2/includes2/excludes2   (and 3...) further filesets
    inputlist                  comma-separated literal files (NetBeans multi-select)
Options:
    parallel=false             run the script once per file instead
    maxparallel=N              at most N files per call (long command lines, Windows)
    failonerror=false          keep going when the script fails
    script.args                extra arguments placed before the files
    shell                      interpreter for the scripts (default %(shell)s)
Patterns use Ant syntax (* ? ** , comma-separated); no {a,b} braces. Files reach the script as
absolute paths. Paths are relative to this folder.

  ant -projecthelp
  ant TARGET -Dinput="../data/*.x3d"
  ant TARGET -Dinput="../data/*.x3d" -Dinput2="../personal/*.x3dj" -Dinput3="../physics/**/*.json"
  ant TARGET -Ddir=.. -Dincludes="data/*.x3d,personal/*.x3dj,physics/**/*.json"
  ant TARGET -Dinput="../data/*.x3d" -Dparallel=false -Dscript.args="--verbose"
  ant list-input -Dinput="../data/*.x3d"           (preview the files that would be passed)
  ant run-target -Dtarget=TARGET -Dinput=...        (or omit -Dtarget to be prompted)
  ant all"""


def build_xml(name, shell, slots, order, targets):
    SETUP = lambda dd, di, ind: selection_setup(slots, dd, di, ind)
    x = ['<?xml version="1.0" encoding="UTF-8"?>',
         f'<project name={quoteattr(name)} default="all" basedir=".">',
         '  <description>' + escape(USAGE % {"shell": shell}) + '</description>', '',
         f'  <property name="shell" value={quoteattr(shell)}/>',
         '  <property name="inputlist" value=""/>',
         '  <property name="failonerror" value="true"/>',
         '  <property name="maxparallel" value="-1"/>',
         '  <property name="script.args" value=""/>', '',
         '  <!-- -Dinput[N]="dir/pattern" is split into dir[N] and includes[N] (unless those were given with -D) -->']
    for n in range(1, slots + 1):
        s = sfx(n)
        x += [f'  <target name="parse-input{s}" if="input{s}">',
              f'    <loadresource property="dir{s}"><string value="${{input{s}}}"/>',
              '      <filterchain><tokenfilter><replaceregex pattern="^((?:[^*?]*/)?)(.*)$" replace="\\1"/></tokenfilter></filterchain>',
              '    </loadresource>',
              f'    <loadresource property="includes{s}"><string value="${{input{s}}}"/>',
              '      <filterchain><tokenfilter><replaceregex pattern="^((?:[^*?]*/)?)(.*)$" replace="\\2"/></tokenfilter></filterchain>',
              '    </loadresource>',
              '  </target>']
    x += ['  <target name="init-selection" depends="' + ",".join(f"parse-input{sfx(n)}" for n in range(1, slots + 1)) + '"/>', '']

    # macro: run one script on the selection
    x += ['  <macrodef name="run-script">',
          '    <attribute name="script"/>',
          '    <attribute name="defargs" default=""/>',
          '    <attribute name="defdir" default=""/>',
          '    <attribute name="definc" default=""/>',
          '    <attribute name="defparallel" default="true"/>',
          '    <sequential>',
          SETUP("@{defdir}", "@{definc}", "      "),
          '      <local name="eff.parallel"/>',
          '      <condition property="eff.parallel" value="${parallel}"><isset property="parallel"/></condition>',
          '      <property name="eff.parallel" value="@{defparallel}"/>',
          '      <local name="eff.skip"/>',
          '      <condition property="eff.skip" value="true" else="false"><isset property="has.selection"/></condition>',
          '      <local name="files.missing"/>',
          '      <pathconvert property="files.missing" pathsep=", " setonempty="false">',
          '        <difference>',
          '          <filelist dir="${basedir}" files="${inputlist}"/>',
          '          <restrict><filelist dir="${basedir}" files="${inputlist}"/><exists/></restrict>',
          '        </difference>',
          '      </pathconvert>',
          '      <fail if="files.missing" message="Not found in -Dinputlist: ${files.missing} (inputlist takes literal files; use -Dinput or -Ddir/-Dincludes for patterns)"/>',
          '      <local name="eff.count"/>',
          '      <resourcecount property="eff.count">',
          '        <union>',
          filesets(slots, "          "),
          '          <restrict><filelist dir="${basedir}" files="${inputlist}"/><exists/></restrict>',
          '        </union>',
          '      </resourcecount>',
          '      <fail message="No files selected. dir=${eff.dir} includes=${eff.inc} inputlist=${inputlist}">',
          '        <condition><and><isset property="has.selection"/><equals arg1="${eff.count}" arg2="0"/></and></condition>',
          '      </fail>',
          '      <apply executable="${shell}" dir="${basedir}" parallel="${eff.parallel}" maxparallel="${maxparallel}"',
          '             failonerror="${failonerror}" skipemptyfilesets="${eff.skip}" verbose="true">',
          filesets(slots, "        "),
          '        <filelist dir="${basedir}" files="${inputlist}"/>',
          '        <arg value="@{script}"/>',
          '        <arg line="@{defargs}"/>',
          '        <arg line="${script.args}"/>',
          '        <srcfile/>',
          '      </apply>',
          '    </sequential>',
          '  </macrodef>', '']

    # list-input
    x += ['  <target name="list-input" depends="init-selection" description="Preview the files selected by -Dinput / -Ddir / -Dinputlist">',
          SETUP("", "", "    "),
          '    <local name="eff.listing"/>',
          '    <pathconvert property="eff.listing" pathsep="${line.separator}" setonempty="true">',
          '      <union>',
          filesets(slots, "        "),
          '        <filelist dir="${basedir}" files="${inputlist}"/>',
          '      </union>',
          '    </pathconvert>',
          '    <echo message="${eff.listing}"/>',
          '  </target>', '',
          '  <target name="ask-target" unless="target">',
          '    <input message="Target to run:" addproperty="target" validargs="' + escape(",".join(order)) + '"/>',
          '  </target>',
          '  <target name="run-target" depends="ask-target" description="Run -Dtarget=NAME (prompts if unset) on the selected files">',
          '    <antcall target="${target}" inheritall="true" inheritrefs="true"/>',
          '  </target>', '']

    for n in order:
        t = targets[n]
        x.append(f'  <!-- {cm(t["rel"])}')
        x.append(f'       depends=   : {cm(", ".join(t["depends"]) or "none")}')
        x.append(f'       calls      : {cm(", ".join(t["calls"]) or "none")}')
        x.append(f'       tools      : {cm(", ".join(t["tools"]) or "none")}')
        x.append(f'       files      : {cm(", ".join(t["files"]) or "none")} -->')
        dep = ",".join(["init-selection"] + t["depends"])
        attrs = f'script={quoteattr(t["rel"])}'
        if t["args"]:
            attrs += f' defargs={quoteattr(t["args"])}'
        if t["input"]:
            d, i = split_pattern(t["input"])
            attrs += f' defdir={quoteattr(d)} definc={quoteattr(i)}'
        if t["mode"] == "each":
            attrs += ' defparallel="false"'
        d = t["desc"] + "  [-Dinput=PATTERN ...]"
        x.append(f'  <target name={quoteattr(n)} depends={quoteattr(dep)} description={quoteattr(d)}>')
        x.append(f'    <run-script {attrs}/>')
        x += ['  </target>', '']
    x.append(f'  <target name="all" depends={quoteattr(",".join(order))} '
             f'description="Run every script in dependency order"/>')
    x.append('</project>')
    return "\n".join(x) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("-o", "--output", default="build.xml")
    ap.add_argument("-n", "--name")
    ap.add_argument("--shell", default="bash")
    ap.add_argument("--slots", type=int, default=3, help="how many -Dinput/-Dinput2... patterns (default 3)")
    ap.add_argument("--pattern", default="*.sh,*.bash", help="for directory inputs")
    ap.add_argument("-r", "--recursive", action="store_true")
    ap.add_argument("--md")
    ap.add_argument("--report", action="store_true")
    ap.add_argument("--annotate", action="store_true")
    ap.add_argument("--wire-detected", action="store_true",
                    help="also put detected script calls into depends= (default: document only)")
    ap.add_argument("--netbeans", action="store_true")
    ap.add_argument("--nb-input", action="append", default=[], metavar="FOLDER[=REGEX]",
                    help=r"data folder shown in NetBeans, e.g. '../data=\.(x3d|x3dj)$' (repeatable)")
    ap.add_argument("--nb-target", action="append", default=[], metavar="NAME",
                    help="add a context-menu entry for this target (repeatable)")
    a = ap.parse_args()
    if a.slots < 1:
        sys.exit("--slots must be >= 1")

    paths = resolve_inputs(a.inputs, a.pattern, a.recursive)
    if not paths:
        sys.exit("No scripts matched")
    outdir = Path(a.output).resolve().parent
    rel = lambda p: os.path.relpath(p, outdir).replace("\\", "/")

    stems, by_base = {}, {}
    for p in paths:
        stems.setdefault(p.stem, []).append(p)
        by_base.setdefault(p.name, []).append(p)
    names = {p: (p.stem if len(stems[p.stem]) == 1 else f"{p.parent.name}-{p.stem}") for p in paths}
    known_bases = set(by_base)
    reserved = {"all", "run-target", "ask-target", "list-input", "init-selection"} | {f"parse-input{sfx(n)}" for n in range(1, a.slots + 1)}
    for p, n in names.items():
        if n in reserved:
            sys.exit(f"Script '{p.name}' would create reserved target '{n}'; rename it")

    def to_target(ref, whom):
        base = Path(ref).name
        if base not in by_base:
            c = [b for b in by_base if Path(b).stem == Path(ref).stem]
            base = c[0] if c else None
        if not base:
            print(f"WARNING: {whom}: unknown dependency '{ref}' ignored", file=sys.stderr)
            return None
        if len(by_base[base]) > 1:
            print(f"WARNING: {whom}: '{ref}' is ambiguous; ignored", file=sys.stderr)
            return None
        return names[by_base[base][0]]

    targets = {}
    for p in paths:
        desc, manual, args, definput, defmode = parse_header(p)
        deps, tools, files = analyze(p, known_bases)
        wired, calls = set(), set()
        for d in manual:
            t = to_target(d, p.name)
            if t and t != names[p]:
                wired.add(t)
        for d in sorted(deps):
            t = to_target(d, p.name)
            if t and t != names[p]:
                calls.add(t)
        if a.wire_detected:
            wired |= calls
        if defmode and defmode not in ("each", "all"):
            sys.exit(f"{p.name}: '# mode:' must be each or all")
        targets[names[p]] = dict(file=p, rel=rel(p), desc=desc or f"Runs {p.name}",
                                 depends=sorted(wired), calls=sorted(calls), args=args,
                                 input=definput, mode=defmode,
                                 tools=sorted(tools), files=sorted(files))
        if a.annotate:
            annotate(p, deps | {Path(d).name for d in manual if Path(d).name in known_bases}, tools, files)

    order = topo(targets)
    name = a.name or outdir.name
    folders = sorted({rel(p.parent) for p in paths})

    Path(a.output).write_text(build_xml(name, a.shell, a.slots, order, targets))
    print(f"Wrote {a.output} ({len(order)} targets, {a.slots} selection slots)")
    old = outdir / "run-with-input.sh"
    if old.exists():
        print(f"NOTE: {old.name} from an earlier version is no longer used; you can delete it")

    if a.netbeans:
        nb_inputs = []
        for s in a.nb_input or [".=.*"]:
            f, _, r = s.partition("=")
            nb_inputs.append((f, r or ".*"))
        for t in a.nb_target:
            if t not in targets:
                sys.exit(f"--nb-target '{t}' is not a target")
        write_netbeans(outdir, name, folders, nb_inputs, a.nb_target)

    if a.md:
        md = [f"# {name} build targets", "",
              "| Target | Script | Wired depends | Calls | Tools | Files | Default input | Description |",
              "|---|---|---|---|---|---|---|---|"]
        for n in order:
            t = targets[n]
            md.append(f"| `{n}` | `{t['rel']}` | {', '.join(t['depends']) or '-'} | {', '.join(t['calls']) or '-'} | "
                      f"{', '.join(t['tools']) or '-'} | {', '.join(t['files']) or '-'} | {t['input'] or '-'} | {t['desc']} |")
        Path(a.md).write_text("\n".join(md) + "\n")
        print(f"Wrote {a.md}")

    if a.report:
        for n in order:
            t = targets[n]
            print(f"\n{t['rel']}")
            for k, v in (("depends=", t["depends"]), ("calls", t["calls"]), ("tools", t["tools"]), ("files", t["files"])):
                print(f"  {k:<10} : {', '.join(v) or '-'}")


if __name__ == "__main__":
    main()
