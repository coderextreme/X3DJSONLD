#!/bin/bash
# Translates JSON without first creating it.  Translates to a variety of languages
# requires: grep, javac, ls, ../node/json2all.js, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail

# accepts files with .x3d or .x3dj extension

. ../shell/classpath

ls -d "$@" | grep -v intermediate | grep -v '\.new' | sed 's/\.x3d$/.x3dj/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js"
