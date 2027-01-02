#!/bin/bash
# Run a X3DJSONLD Serializer test suite.  Compares input XML to X3DJSONLD .x3d.new files, Generates many outputs, runs them
IFS=$'\n\t'
# set -euo pipefail


# Compile helper Java files

. ../shell/classpath

pushd ../java
	for f in net/coderextreme/RunSaxon net/coderextreme/X3DRoots net/claude/RunScript; do
	  if [ "$f.java" -nt "$f.class" ]; then
		"${JAVAC}" -cp "${GRAAL_CLASSPATH}" -proc:full "$f.java" 
	    break
	  fi
	done
popd

