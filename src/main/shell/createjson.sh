#!/bin/bash
# Convert .x3d to .json using X3DJSAIL's CommandLine
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, ls, mkdir, mv, sed, ${BASE}.java, ${BASE}.py, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java, node.js, org.web3d.x3d
IFS=$'\n\t'
# set -euo pipefail

# Run the Test Suite

# accepts files with .x3d extension

. ../shell/classpath

${PYTHON} -m pip install --upgrade pip
${PIP} install x3d
${PIP} install xmlschema
pushd ../java
"${JAVAC}" -cp "${GRAAL_CLASSPATH}" -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java net/claude/RunScript.java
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
	JSFILE="$CHILDPATH"/"$BASE".js
	PYTHONFILE=../python/"$FOLDER"/"$BASE".py

	echo "converting $FILE to $X3DJSAIL_JSONFILE"
	echo "java -cp ${CLASSPATH} org.web3d.x3d.jsail.CommandLine $FILE -toJSON -tofile $X3DJSAIL_JSONFILE"
	echo "TODO, Replace with stylesheet, wrong file extension"
	"${JAVA}" -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toJSON -tofile "$X3DJSAIL_JSONFILE"
done
