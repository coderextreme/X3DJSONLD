# shell build targets

| Target | Script | Wired depends | Calls | Tools | Files | Default input | Description |
|---|---|---|---|---|---|---|---|
| `ant2html` | `ant2html.sh` | - | - | java | ../java/net/coderextreme/RunSaxon.java, build.xml | - | Shell script for ant2html |
| `clojure` | `clojure.sh` | - | - | basename, cat, cp, dirname, grep, lein, ls, mkdir, sed | - | - | Runs clojure.sh |
| `createjson` | `createjson.sh` | - | - | basename, dirname, grep, java, javac, ls, sed | net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java, org.web3d.x3d | - | Runs createjson.sh |
| `graalall` | `graalall.sh` | - | - | cat, grep, java, net.claude.RunScript | ${X3DJSONLD}/X3DJSAIL.4.0.full.jar, -Djavax.xml, -Djdk.xml, ../../../cp.txt, RunScript.java | - | Runs graalall.sh |
| `runcastle` | `runcastle.sh` | - | - | castle-model-converter (local: /home/yottzumm/Downloads/castle-model-viewer/castle-model-converter), grep, ls, sed | - | - | set -euo pipefail |
| `runjava` | `runjava.sh` | - | - | basename, dirname, grep, java, javac, ls, sed | ${BASE}.java, ${PACKAGE}/${BASE}.java, ../data/${BASE}.x3d, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java | - | Runs runjava.sh |
| `runjruby` | `runjruby.sh` | - | runtidy | basename, dirname, grep, javac, ls, sed, tr | ../data/${BASE}.x3d, ../node/json2several.js, ../node/xmldiff.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java | - | Runs runjruby.sh |
| `runruby` | `runruby.sh` | - | runtidy | basename, dirname, grep, javac, ls, sed, tr | ../data/${BASE}.x3d, ../node/json2several.js, ../node/xmldiff.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java | - | Runs runruby.sh |
| `runtidy` | `runtidy.sh` | - | - | npx, sed | - | - | Runs runtidy.sh |
| `translate` | `translate.sh` | - | - | grep, ls | ../node/json2several.js | - | Translates JSON without first creating it.  Translates to a variety of languages |
| `x3djsail` | `x3djsail.sh` | - | translate | 1, basename, cat, dirname, find, grep, java, javac, ls, mkdir, mv, sed | ${BASE}.java, ${BASE}.py, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java, node.js, org.web3d.x3d | - | Runs x3djsail.sh |
| `x3djsonld` | `x3djsonld.sh` | - | clojure, runtidy | basename, dirname, find, grep, java, javac, ls, mkdir, sed, tr | $/.js, $/.py, ${BASE}.java, ${BASE}.py, ${PACKAGE}/${BASE}.java, ../data/${BASE}.x3d, ../node/json2several.js, ../node/xmldiff.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java | - | Runs x3djsonld.sh |
