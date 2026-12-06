#!/bin/bash
# set -euo pipefail
# requires: java, javac, ../../specifications/X3dUnifiedObjectModel-4.1.xml, net/coderextreme/RunSaxon.java, net/coderextreme/X3DRoots.java
set -x
IFS=$'\n\t'

# JSON Schema generation

. ./classpath

pushd ../java
javac -cp ${CLASSPATH} -proc:full net/coderextreme/RunSaxon.java net/coderextreme/X3DRoots.java
popd

STYLESHEETDIR=../xslt
# OVERWRITE=
OVERWRITE=---overwrite

java net.coderextreme.RunSaxon ---../schema/ ${OVERWRITE} --${STYLESHEETDIR}/generateJSONschema2020-12.xslt -json ../../specifications/X3dUnifiedObjectModel-4.1.xml
#java net.coderextreme.RunSaxon ---../schema/ ${OVERWRITE} --${STYLESHEETDIR}/generateJSONschema2020-12.valid.xslt -json ../../specifications/X3dUnifiedObjectModel-4.1.xml
#java net.coderextreme.RunSaxon ---../schema/ ${OVERWRITE} --${STYLESHEETDIR}/generateJSONschema2020-12.newvalid.xslt -json ../../specifications/X3dUnifiedObjectModel-4.1.xml
#java net.coderextreme.RunSaxon ---../schema/ ${OVERWRITE} --${STYLESHEETDIR}/generateJSONschema2020-12.oneOf.xslt -json ../../specifications/X3dUnifiedObjectModel-4.1.xml
# java net.coderextreme.RunSaxon ---../schema/ ${OVERWRITE} --${STYLESHEETDIR}/generateJSONschema2020-12.funOf.xslt -json ../../specifications/X3dUnifiedObjectModel-4.1.xml
