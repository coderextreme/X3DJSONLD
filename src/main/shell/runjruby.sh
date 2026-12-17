#!/bin/bash
# translate .x3d files to JRuby files, and run the JRuby files to produce output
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
# X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 ../shell/runtidy.sh | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
JRUBYNAMES=($(printf '%s\n' ${X3DJFILES[@]} | sed -e 's/\.x3d[jv]*$/.rb/'))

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

export DATATOJRUBY="s/\/data\//\/jruby\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOJRUBY="s/\/personal\//\/jruby\/${QUOTEOUTPUTFOLDER}\/personal\//"
export PHYSICSTOJRUBY="s/\/physics\//\/jruby\/${QUOTEOUTPUTFOLDER}\/physics\//"
export EXTOJRUBY="s/\/Library\//\/jruby\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOJRUBY="s/\/x3d_code\/www.web3d.org\//\/jruby\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

if [ $# -gt 0 ]
then
	pushd ../jruby
	echo "Running JRuby..."
	echo "printf '%s\n' ${JRUBYNAMES[@]} | sed -e $EXTOJRUBY -e $DATATOJRUBY -e $ROOTTOJRUBY -e $PERSONALJRUBY -e $PHYSICSTOJRUBY | xargs -L ${BATCH_SIZE} -P $PROCESSORS ${JAVA} -cp "${X3DJSONLD}/X3DJSAIL.4.0.full.jar" -Xss1g -Xmx4g -jar ${JRUBY}"
	printf '%s\n' "${JRUBYNAMES[@]}" | sed -e "$EXTOJRUBY" -e "$DATATOJRUBY" -e "$ROOTTOJRUBY" -e "$PERSONALJRUBY" -e "$PHYSICSTOJRUBY" | xargs -L "${BATCH_SIZE}" -P "$PROCESSORS" "${JAVA}" -cp "${X3DJSONLD}/X3DJSAIL.4.0.full.jar" -Xss1g -Xmx4g -jar "${JRUBY}"
	popd
fi
