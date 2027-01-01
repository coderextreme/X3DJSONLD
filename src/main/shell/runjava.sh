#!/bin/bash
# translate .x3d files to Java files, and run the Java files to produce output
IFS=$'\n\t'
# set -euo pipefail

# Run the Test Suite

# accepts files with .x3d extension

. ../shell/classpath


export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

. ../shell/x3d2json


for JAVAFOLDER in "${DIVIDEDPATH}" "${OUTPUTFOLDER}"
do
	echo "${JAVAFOLDER}"
	for FILE in "${X3DJFILES[@]}"; do
		echo "$FILE"
		[[ "$FILE" != *.x3dj ]] && continue
		BASE=`basename "$FILE" .x3dj`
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
