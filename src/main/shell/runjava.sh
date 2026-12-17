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
export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

X3DJFILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new"))
# Now replace X3DJFILES
X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 -P "$PROCESSORS" "${JAVA}" net.coderextreme.RunSaxon --- "${OVERWRITE}" --"${STYLESHEETDIR}/X3dToJson.xslt" "-${JSONEXT}" | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
#X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 ../shell/runtidy.sh | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))

for FILE in "${X3DJFILES[@]}"; do
	echo "$FILE"
	[[ "$FILE" != *.x3d ]] && continue
	BASE=`basename "$FILE" .x3d`
	X3DNEW="../data/${BASE}.x3d.new"
	X3D="../data/${BASE}.x3d"
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	FOLDER="${OUTPUTFOLDER}/${PARENTFOLDER}"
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
