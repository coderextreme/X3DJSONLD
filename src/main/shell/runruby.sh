#!/bin/bash
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ${BASE}.py, ../node/json2several.js, net/claude/RunScript.java, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail


# Run the Test Suite

# accepts files with .x3d extension

. ./classpath

#${PYTHON} -m pip install --upgrade pip
#${PIP} install x3d
#${PIP} install xmlschema
pushd ../java
javac -cp "${GRAAL_CLASSPATH}" -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java net/claude/RunScript.java
popd
export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

X3DJFILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new"))
# Now replace X3DJFILES
# X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 -P "$PROCESSORS" java net.coderextreme.RunSaxon --- "${OVERWRITE}" --"${STYLESHEETDIR}/X3dToJson.xslt" "-${JSONEXT}" | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 ../shell/runtidy.sh | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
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

	echo "${NODE}" --trace-warnings "../node/xmldiff.js" "$X3D" "$X3DNEW"
	"${NODE}" --trace-warnings "../node/xmldiff.js" "$X3D" "$X3DNEW"
done
#fi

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
