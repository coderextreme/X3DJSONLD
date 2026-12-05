#!/bin/bash
# set -euo pipefail
IFS=$'\n\t'

# Run the Test Suite

# accepts files with .x3d extension

. ./classpath

${PYTHON} -m pip install --upgrade pip
${PIP} install x3d
${PIP} install xmlschema
# ${PYTHON} ../python/classes.py
pushd ../java
echo "$CLASSPATH"
javac -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java
popd
export DONPATH=net/x3djsonld
X3DFILES=($(ls -1 "$@" | grep -v intermediate | grep -v "\.new"))
echo $X3DFILES

echo translating to json
ls "$@" | xargs -P "$PROCESSORS" java -Xss1g -Xmx19g net.coderextreme.RunSaxon ---overwrite ---silent --../lib/stylesheets/X3dToJson.xslt "-${JSONEXT}" ---
echo translating to java
for FILE in "${X3DFILES[@]}"
do
	echo converting `pwd`/"$FILE"
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	JAVAFILE=../java/"$DONPATH"/"$PARENTFOLDER"/`basename "$FILE" .x3d`.java
	PACKAGE=`echo "package ${DONPATH}.${PARENTFOLDER};" | sed 's/\//./g'`
	echo "java -cp ${CLASSPATH} org.web3d.x3d.jsail.CommandLine $FILE -toJava -tofile $JAVAFILE"
	java -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toJava -tofile "$JAVAFILE"
	{ echo "$PACKAGE"; echo ""; cat  "$JAVAFILE"; } > "$JAVAFILE".tmp && mv "$JAVAFILE".tmp "$JAVAFILE"

done

echo graaljs stylesheet no longer supported.  Use several.sh, translate.sh and local.sh
echo node.js stylesheet no longer supported stylesheet no longer supported.  Use several.sh, translate.sh and local.sh

echo translating to python
for FILE in "${X3DFILES[@]}"
do
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	java -cp "${CLASSPATH}" org.web3d.x3d.jsail.CommandLine "$FILE" -toPython -tofile ../python/"$DONPATH"/"$PARENTFOLDER"/`basename "$FILE" .x3d`.py;
done

echo compiling java
pushd ../java
for FILE in "${X3DFILES[@]}"
do
	X3D=`basename "$FILE" .x3d`
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
		echo "find ./$DONPATH/$PARENTFOLDER -name ${X3D}.java | xargs -L 1 -P $PROCESSORS javac -cp "$CLASSPATH" -proc:full -J-Xss1g -J-Xmx19g"
		find ./"$DONPATH"/"$PARENTFOLDER" -name "${X3D}.java" | xargs -L 1 -P "$PROCESSORS" javac -cp "$CLASSPATH" -proc:full -J-Xss1g -J-Xmx19g
done
popd

echo running java and python
for FILE in "${X3DFILES[@]}"
do
	X3D=`basename "$FILE" .x3d`
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`

	pushd ../java
		mkdir -p "$DONPATH"/"$PARENTFOLDER"
		echo "java -cp $CLASSPATH -Xss1g -Xmx19g $DONPATH/$PARENTFOLDER/${X3D}"
		java -cp "$CLASSPATH" -Xss1g -Xmx19g "$DONPATH"/"$PARENTFOLDER"/${X3D}
	popd

	pushd ../python
		echo "find ./$DONPATH/$PARENTFOLDER -name ${X3D}.py | xargs -L 1 -P $PROCESSORS ${PYTHON}"
		find ./"$DONPATH"/"$PARENTFOLDER" -name "${X3D}.py" | xargs -L 1 -P "$PROCESSORS" "${PYTHON}"
	popd
done
