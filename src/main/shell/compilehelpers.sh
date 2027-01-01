#!/bin/bash
# Run a X3DJSONLD Serializer test suite.  Compares input XML to X3DJSONLD .x3d.new files, Generates many outputs, runs them
IFS=$'\n\t'
# set -euo pipefail


# Compile helper Java files

. ../shell/classpath

pushd ../java
"${JAVAC}" -cp "${GRAAL_CLASSPATH}" -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java net/claude/RunScript.java
popd
