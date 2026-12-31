. ../shell/classpath

export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets

X3DJFILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new"))
X3DJFILES=($(printf '%s\n' ${X3DJFILES[@]} | tr '\n' '\0'| xargs -0 -P "$PROCESSORS" "${JAVA}" net.coderextreme.RunSaxon --- "${OVERWRITE}" --"${STYLESHEETDIR}/X3dToJson.xslt" "-${JSONEXT}" | sed 's/^\(.*\)$/"\1"/' | xargs -P "$PROCESSORS" "${NODE}" "../node/json2several.js" | sed -n 's/Success validating //p'))
