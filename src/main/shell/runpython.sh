#!/bin/bash
# translate .x3d files to Python files, and run the Python files to produce output
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2several.js, net/claude/RunScript.java, ${OUTPUTFOLDER}/RunSaxon.java, ${OUTPUTFOLDER}/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail


# Run the Test Suite

# accepts files with .x3d extension

. ../shell/classpath

export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

. ../shell/x3d2json

for FILE in "${X3DJFILES[@]}"; do
	echo "$FILE"
	[[ "$FILE" != *.x3dj ]] && continue
	BASE=`basename "$FILE" .x3dj`
	X3DNEW="../data/${BASE}.x3d.new"
	X3D="../data/${BASE}.x3d"
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	FOLDER="${OUTPUTFOLDER}/${PARENTFOLDER}"

	pushd ../python
		mkdir -p ./"$FOLDER"
		echo "find ./$FOLDER -name ${BASE}.py | xargs -L ${BATCH_SIZE} -P $PROCESSORS ${PYTHON}"
		find ./"$FOLDER" -name "${BASE}.py" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${PYTHON}"
	popd
done
