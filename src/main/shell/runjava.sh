#!/bin/bash
# translate .x3d files to Java files, and run the Java files to produce output
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2several.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail


# Run the Test Suite

# accepts files with .x3d extension

. ../shell/classpath

pushd ../java
"${JAVAC}" -cp "${GRAAL_CLASSPATH}" -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java net/claude/RunScript.java
popd
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

. ../shell/x3d2json


for JAVAFOLDER in net/divided "${OUTPUTFOLDER}"
do
	for FILE in "${X3DJFILES[@]}"; do
		echo "$FILE"
		[[ "$FILE" != *.x3dj ]] && continue
		BASE=`basename "$FILE" .x3dj`
		X3DNEW="../data/${BASE}.x3d.new"
		X3D="../data/${BASE}.x3d"
		CHILDPATH=`dirname "$FILE"`
		PARENTFOLDER=`basename "$CHILDPATH"`
		FOLDER="${JAVAFOLDER}/${PARENTFOLDER}"
		#PACKAGE=`echo "${FOLDER}" | sed 's/\//./g'`
		PACKAGE="${FOLDER}"
		echo "package $PACKAGE"

		pushd ../java
			# mkdir -p ./"$FOLDER"
			echo "running java"
			echo "java -cp $CLASSPATH -Xss1g -Xmx4g ${PACKAGE}/${BASE}.java"
			java -cp "$CLASSPATH" -Xss1g -Xmx4g "${PACKAGE}"/"${BASE}.java"
		popd
	done
done
