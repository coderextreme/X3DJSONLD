#!/bin/bash
# set -euo pipefail
# depends: local.sh, several.sh, translate.sh
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, ls, mkdir, mv, sed, ${BASE}.java, ${BASE}.py, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java, node.js, org.web3d.x3d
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
export DONPATH=net/x3djsail
export X3DJSAIL_JSONEXT=json
X3DFILES=($(ls -1 "$@" | grep -v intermediate | grep -v "\.new"))
echo $X3DFILES

for FILE in "${X3DFILES[@]}"; do
	echo "$FILE"
	[[ "$FILE" != *.x3d ]] && continue
	BASE=`basename "$FILE" .x3d`
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	FOLDER="${DONPATH}/${PARENTFOLDER}"
	PACKAGE=`echo "${FOLDER}" | sed 's/\//./g'`
	echo "package $PACKAGE"

	JAVAFILE=../java/"$FOLDER"/"$BASE".java
	X3DJSAIL_JSONFILE="$CHILDPATH"/"$BASE"."$X3DJSAIL_JSONEXT"
	JSONFILE="$CHILDPATH"/"$BASE"."$JSONEXT"
	JSFILE="$CHILDPATH"/"$BASE".js
	PYTHONFILE=../python/"$FOLDER"/"$BASE".py

	echo "converting $FILE to $JSONFILE"
	echo "java -cp ${CLASSPATH} org.web3d.x3d.jsail.CommandLine $FILE -toJSON -tofile $X3DJSAIL_JSONFILE"
	java -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toJSON -tofile "$X3DJSAIL_JSONFILE"
	echo "cp $X3DJSAIL_JSONFILE $JSONFILE"
	cp "$X3DJSAIL_JSONFILE" "$JSONFILE"

	echo "converting $FILE to $JAVAFILE"
	echo "java -cp ${CLASSPATH} org.web3d.x3d.jsail.CommandLine $FILE -toJava -tofile $JAVAFILE"
	java -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toJava -tofile "$JAVAFILE"
	{ echo "package $PACKAGE;"; echo ""; cat  "$JAVAFILE"; } > "$JAVAFILE".tmp && mv "$JAVAFILE".tmp "$JAVAFILE"

	echo "converting $FILE to $PYTHONFILE"
	echo "java -cp ${CLASSPATH} org.web3d.x3d.jsail.CommandLine $FILE -toPython -tofile $PYTHONFILE"
	java -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toPython -tofile "$PYTHONFILE"

	echo "graaljs stylesheet no longer supported.  Use several.sh, translate.sh and local.sh"
	echo "node.js stylesheet no longer supported.  Use several.sh, translate.sh and local.sh"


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
done
