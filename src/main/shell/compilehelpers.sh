#!/bin/bash
# Run a X3DJSONLD Serializer test suite.  Compares input XML to X3DJSONLD .x3d.new files, Generates many outputs, runs them
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2several.js, net/claude/RunScript.java, ${OUTPUTFOLDER}/RunSaxon.java, ${OUTPUTFOLDER}/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail


# Compile helper Java files

. ../shell/classpath

pushd ../java
"${JAVAC}" -cp "${GRAAL_CLASSPATH}" -proc:full ${OUTPUTFOLDER}/RunSaxon.java ${OUTPUTFOLDER}/X3DRoots.java net/claude/RunScript.java
popd
