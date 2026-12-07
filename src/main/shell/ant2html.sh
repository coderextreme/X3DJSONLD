#!/bin/bash
# Shell script for ant2html
. classpath
java -cp "${CLASSPATH}" ../java/net/coderextreme/RunSaxon.java --../xslt/ant2html.xsl -html build.xml
