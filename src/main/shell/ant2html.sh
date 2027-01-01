#!/bin/bash
# Shell script for ant2html (convert build.xml to build.html)
#
. ../shell/classpath

export OVERWRITE=---overwrite

echo "${JAVA} -cp ${CLASSPATH} ../java/net/coderextreme/RunSaxon.java ${OVERWRITE} --../xslt/ant2html.xsl -html build.xml"
"${JAVA}" -cp "${CLASSPATH}" ../java/net/coderextreme/RunSaxon.java "${OVERWRITE}" --../xslt/ant2html.xsl -html build.xml
