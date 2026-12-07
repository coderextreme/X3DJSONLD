#!/bin/bash
# requires: cat, java, net.claude.RunScript, ${X3DJSONLD}/X3DJSAIL.4.0.full.jar, -
# requires: cat, java, net.claude.RunScript, ${X3DJSONLD}/X3DJSAIL.4.0.full.jar, -Djavax.xml, -Djdk.xml, -Dorg.xml, ../../../cp.txt
. ../shell/classpath
#echo java --enable-native-access=ALL-UNNAMED \
#  -Dpolyglot.engine.WarnInterpreterOnly=false \
#  -Djdk.xml.entityExpansionLimit=0 \
#  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
#  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl \
#  -Dorg.xml.sax.driver=com.sun.org.apache.xerces.internal.parsers.SAXParser \
#  -cp "../java:${X3DJSONLD}/X3DJSAIL.4.0.full.jar:$(cat ../../../cp.txt)" \
#  net.claude.RunScript "$@"

java --enable-native-access=ALL-UNNAMED \
  -Dpolyglot.engine.WarnInterpreterOnly=false \
  -Djdk.xml.entityExpansionLimit=0 \
  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl \
  -cp "../java:${X3DJSONLD}/X3DJSAIL.4.0.full.jar:$(cat ../../../cp.txt)" \
  net.claude.RunScript "$@" 2>&1 | grep -v Unsafe # boring errors
