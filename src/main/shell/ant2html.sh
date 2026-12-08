#!/bin/bash
# Shell script for ant2html
. classpath

export OVERWRITE=---overwrite

java -cp "${CLASSPATH}" ../java/net/coderextreme/RunSaxon.java "${OVERWRITE}" --../xslt/ant2html.xsl -html build.xml
