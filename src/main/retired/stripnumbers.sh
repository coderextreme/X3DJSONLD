#!/bin/bash
# requires: 60, diff, find, grep, sed, ${NODEDIR}/xml2xml.js, .Snew.x3d
set -euo pipefail
IFS=$'\n\t'

. ./classpath

find  ../data/*.x3d | grep -v new | xargs ${NODE} ${NODEDIR}/xml2xml.js
for i in `find  ../data/*.Snew.x3d`
do
	diff `echo $i | sed 's/Snew\.//'` $i
done

find  ~/www.web3d.org/x3d/content/examples -name '*.x3d' | grep -v new | grep -v new | grep -v roundtrip | grep -v Canonical | xargs -L 60 -P 7 ${NODE} ${NODEDIR}/xml2xml.js
for i in `find  ~/www.web3d.org/x3d/content/examples -name '*.Snew.x3d'`
do
	diff `echo $i | sed 's/Snew\.//'` $i
done
