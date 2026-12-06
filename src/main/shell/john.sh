#!/bin/bash
# set -euo pipefail
# depends: reversecp.sh
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2all.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
IFS=$'\n\t'

# Run the Test Suite

# accepts files with .x3d extension

. ./classpath

${PYTHON} -m pip install --upgrade pip
${PIP} install x3d
${PIP} install xmlschema
# ${PYTHON} ../python/classes.py
pushd ../java
javac -cp "${GRAAL_CLASSPATH}" -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java net/claude/RunScript.java
popd
export JOHNPATH=net/coderextreme
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets

X3DFILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new"))
X3DJFILES=($( ls -1d "$@" | grep -v intermediate | grep -v '\.new' | tr '\n' '\0'| xargs -0 -P "$PROCESSORS" java net.coderextreme.RunSaxon --- "${OVERWRITE}" --"${STYLESHEETDIR}/X3dToJson.xslt" "-${JSONEXT}" | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2all.js" | sed -n 's/Success validating //p'))
echo $X3DJFILES

for FILE in "${X3DJFILES[@]}"; do
	echo "$FILE"
	[[ "$FILE" != *.x3dj ]] && continue
	BASE=`basename "$FILE" .x3dj`
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	FOLDER="${JOHNPATH}/${PARENTFOLDER}"
	PACKAGE=`echo "${FOLDER}" | sed 's/\//./g'`
	echo "package $PACKAGE"

	JAVAFILE=../java/"$FOLDER"/"$BASE".java
	CLOJUREFILE=../clojure/"$FOLDER"/"$BASE".clj
	X3DJSAIL_JSONFILE="$CHILDPATH"/"$BASE"."$X3DJSAIL_JSONEXT"
	JSONFILE="$CHILDPATH"/"$BASE"."$JSONEXT"
	JSFILE="$CHILDPATH"/"$BASE".js
	PYTHONFILE=../python/"$FOLDER"/"$BASE".py

	echo "cp $JSONFILE $X3DJSAIL_JSONFILE"
	cp "$JSONFILE" "$X3DJSAIL_JSONFILE"

	pushd ../java
		echo "compiling java"
		mkdir -p ./"$FOLDER"
		echo "find ./$FOLDER -name ${BASE}.java | xargs -L 1 -P $PROCESSORS javac -cp $CLASSPATH -proc:full -J-Xss1g -J-Xmx4g"
		find ./"$FOLDER" -name "${BASE}.java" | xargs -L 1 -P "$PROCESSORS" javac -cp "$CLASSPATH" -proc:full -J-Xss1g -J-Xmx4g
		echo "running java"
		echo "java -cp $CLASSPATH -Xss1g -Xmx4g ${PACKAGE}.${BASE}"
		java -cp "$CLASSPATH" -Xss1g -Xmx4g "${PACKAGE}"."${BASE}"
	popd

	pushd ../python
		mkdir -p ./"$FOLDER"
		echo "find ./$FOLDER -name ${BASE}.py | xargs -L 1 -P $PROCESSORS ${PYTHON}"
		find ./"$FOLDER" -name "${BASE}.py" | xargs -L 1 -P "$PROCESSORS" "${PYTHON}"
	popd

	pushd ../graaljs
		echo "find ./$FOLDER -name ${BASE}.js | xargs -L 1 -P $PROCESSORS ${GRAALJS}"
		find ./"$FOLDER" -name "${BASE}.js" | xargs -L 1 -P "$PROCESSORS" "${GRAALJS}"
	popd

	pushd ../graalpy
		echo "find ./$FOLDER -name ${BASE}.py | xargs -L 1 -P $PROCESSORS ${GRAALPY}"
		find ./"$FOLDER" -name "${BASE}.py" | xargs -L 1 -P "$PROCESSORS" "${GRAALPY}"
	popd

	pushd ../truffleruby
		echo "find ./$FOLDER -name ${BASE}.rb | xargs -L 1 -P $PROCESSORS ${TRUFFLERUBY}"
		find ./"$FOLDER" -name "${BASE}.rb" | xargs -L 1 -P "$PROCESSORS" "${TRUFFLERUBY}"
	popd

	export OLDCP="$CLASSPATH}"
	unset CLASSPATH
	pushd ../clojure
		mkdir -p ./"$FOLDER/$BASE/src/$BASE/"
		cat ../resources/project.clj.template | sed s/{{MODEL}}/"${BASE}"/g > "$FOLDER/$BASE/project.clj"
		find ./"$FOLDER" -name "${BASE}.clj" | xargs -L 1 ./reversecp.sh "$FOLDER/$BASE/src/$BASE/core.clj"
		pushd ./"$FOLDER" 
			lein new app "$BASE" --force
		popd
		pushd "$FOLDER/$BASE"
			lein run
		popd
	popd
	export CLASSPATH="${OLDCP}"
	unset OLDCP
done
