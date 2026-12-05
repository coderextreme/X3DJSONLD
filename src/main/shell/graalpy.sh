#!/bin/bash
. ../shell/classpath
echo java --enable-native-access=ALL-UNNAMED \
  -Dpolyglot.engine.WarnInterpreterOnly=false \
  -Djdk.xml.entityExpansionLimit=0 \
  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl \
  -Dorg.xml.sax.driver=com.sun.org.apache.xerces.internal.parsers.SAXParser \
  -cp "../java:${X3DJSONLD}/X3DJSAIL.4.0.full.jar:$(cat ../../../cp.txt)" \
  net.claude.RunPy ../graalpy/net/coderextreme/data/ball.py
java --enable-native-access=ALL-UNNAMED \
  -Dpolyglot.engine.WarnInterpreterOnly=false \
  -Djdk.xml.entityExpansionLimit=0 \
  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl \
  -cp "../java:${X3DJSONLD}/X3DJSAIL.4.0.full.jar:$(cat ../../../cp.txt)" \
  net.claude.RunPy ../graalpy/net/coderextreme/data/ball.py
