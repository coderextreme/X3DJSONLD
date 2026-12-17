#!/bin/bash
# Run a X3DJSONLD Serializer test suite.  Compares input XML to X3DJSONLD .x3d.new files, Generates many outputs, runs them
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2several.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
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
export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

X3DJFILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new"))
# Now replace X3DJFILES
X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 -P "$PROCESSORS" "${JAVA}" net.coderextreme.RunSaxon --- "${OVERWRITE}" --"${STYLESHEETDIR}/X3dToJson.xslt" "-${JSONEXT}" | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
# X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 ../shell/runtidy.sh | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
GRAALJSNAMES=($(printf '%s\n' ${X3DJFILES[@]} | sed -e 's/\.x3d[jv]*$/.js/'))
GRAALPYNAMES=($(printf '%s\n' ${X3DJFILES[@]} | sed -e 's/\.x3d[jv]*$/.py/'))
GRAALRBNAMES=($(printf '%s\n' ${X3DJFILES[@]} | sed -e 's/\.x3d[jv]*$/.rb/'))

#if false
#then
for FILE in "${X3DJFILES[@]}"; do
	echo "$FILE"
	[[ "$FILE" != *.x3dj ]] && continue
	BASE=`basename "$FILE" .x3dj`
	X3DNEW="../data/${BASE}.x3d.new"
	X3D="../data/${BASE}.x3d"
	CHILDPATH=`dirname "$FILE"`
	PARENTFOLDER=`basename "$CHILDPATH"`
	FOLDER="${OUTPUTFOLDER}/${PARENTFOLDER}"
	#PACKAGE=`echo "${FOLDER}" | sed 's/\//./g'`
	PACKAGE="${FOLDER}"
	echo "package $PACKAGE"

	pushd ../java
		echo "compiling java"
		# mkdir -p ./"$FOLDER"
		echo "running java"
		echo "java -cp $CLASSPATH -Xss1g -Xmx4g ${PACKAGE}/${BASE}.java"
		"${JAVA}" -cp "$CLASSPATH" -Xss1g -Xmx4g "${PACKAGE}"/"${BASE}.java"
	popd

	pushd ../python
		mkdir -p ./"$FOLDER"
		echo "find ./$FOLDER -name ${BASE}.py | xargs -L ${BATCH_SIZE} -P $PROCESSORS ${PYTHON}"
		find ./"$FOLDER" -name "${BASE}.py" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${PYTHON}"
	popd

	./clojure.sh "$FILE"

	echo "${NODE}" --trace-warnings "../node/xmldiff.js" "$X3D" "$X3DNEW"
	"${NODE}" --trace-warnings "../node/xmldiff.js" "$X3D" "$X3DNEW"
done
#fi

export DATATOGRAALJS="s/\/data\//\/graaljs\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOGRAALJS="s/\/personal\//\/graaljs\/${QUOTEOUTPUTFOLDER}\/personal\//"
export PHYSICSTOGRAALJS="s/\/physics\//\/graaljs\/${QUOTEOUTPUTFOLDER}\/physics\//"
export EXTOGRAALJS="s/\/Library\//\/graaljs\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOGRAALJS="s/\/x3d_code\/www.web3d.org\//\/graaljs\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

if [ $# -gt 0 ]
then
	pushd ../graaljs
	echo "Running GraalJS..."
	printf '%s\n' "${GRAALJSNAMES[@]}" | sed -e "$EXTOGRAALJS" -e "$DATATOGRAALJS" -e "$ROOTTOGRAALJS" -e "$PERSONALTOGRAALJS" -e "$PHYSICSTOGRAALJS" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${GRAALJS}"
	popd
fi

export DATATOGRAALPY="s/\/data\//\/graalpy\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOGRAALPY="s/\/personal\//\/graalpy\/${QUOTEOUTPUTFOLDER}\/personal\//"
export PHYSICSTOGRAALPY="s/\/physics\//\/graalpy\/${QUOTEOUTPUTFOLDER}\/physics\//"
export EXTOGRAALPY="s/\/Library\//\/graalpy\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOGRAALPY="s/\/x3d_code\/www.web3d.org\//\/graalpy\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

if [ $# -gt 0 ]
then
	pushd ../graalpy
	echo "Running GraalPy..."
	printf '%s\n' "${GRAALPYNAMES[@]}" | sed -e "$EXTOGRAALPY" -e "$DATATOGRAALPY" -e "$ROOTTOGRAALPY" -e "$PERSONALTOGRAALJS" -e "$PHYSICSTOGRAALPY" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${GRAALPY}"
	popd
fi

export DATATOGRAALRB="s/\/data\//\/truffleruby\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOGRAALRB="s/\/personal\//\/truffleruby\/${QUOTEOUTPUTFOLDER}\/personal\//"
export PHYSICSTOGRAALRB="s/\/physics\//\/truffleruby\/${QUOTEOUTPUTFOLDER}\/physics\//"
export EXTOGRAALRB="s/\/Library\//\/truffleruby\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOGRAALRB="s/\/x3d_code\/www.web3d.org\//\/truffleruby\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

if [ $# -gt 0 ]
then
	pushd ../truffleruby
	echo "Running TruffleRuby..."
	printf '%s\n' "${GRAALRBNAMES[@]}" | sed -e "$EXTOGRAALRB" -e "$DATATOGRAALRB" -e "$ROOTTOGRAALRB" -e "$PERSONALTOGRAALJS" -e "$PHYSICSTOGRAALRB" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${GRAALRB}"
	popd
fi
