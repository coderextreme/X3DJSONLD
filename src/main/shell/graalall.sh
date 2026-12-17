#!/bin/bash
# Run a GraalJS, GraalPy, TruffleRuby (and perhaps WASM) apps with GraalVM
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

if [ $# -gt 0 ]
then
echo "RunScript.java: $@" 
"${JAVA}" -Djdk.xml.entityExpansionLimit=120000 \
  -Djdk.xml.totalEntitySizeLimit=50000000 \
  -Xss1g -Xmx4g \
  --enable-native-access=ALL-UNNAMED \
  -Dpolyglot.engine.WarnInterpreterOnly=false \
  -Djdk.xml.entityExpansionLimit=0 \
  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl \
  -cp "../java:${X3DJSONLD}/X3DJSAIL.4.0.full.jar:$(cat ../../../cp.txt)" \
  net.claude.RunScript "$@" 2>&1 | grep -v Unsafe # boring error
  if [ $? -ne 0 ]
  then
	  echo "Null on previous line probably means the validator failed."
  fi
else
    echo "graalall.sh: No args"
fi
