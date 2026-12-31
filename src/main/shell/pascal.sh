#!/bin/bash
# Run run pascal to convert .x3d to .x3dj and then run a serializer to create Pascal
# requires: 1, basename, cat, cp, dirname, find, grep, java, javac, lein, ls, mkdir, sed, tr, ${BASE}.java, ${BASE}.js, ../node/json2several.js, net/claude/RunScript.java, ${OUTPUTFOLDER}/RunSaxon.java, ${OUTPUTFOLDER}/X3DRoots.java
IFS=$'\n\t'
# set -euo pipefail


# accepts files with .x3d extension

. ../shell/classpath

export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export X3DJSAIL_JSONEXT=json
export OVERWRITE=---overwrite
export STYLESHEETDIR=../lib/stylesheets
export BATCH_SIZE=1

. ../shell/x3d2json

find ../data/ -name '*x3dj' | grep -v new | xargs node ../node/json2several.js -serializers Pascal
