#!/bin/bash
# Shell script for jsonlocal

# depends: tojson.sh
# requires: find
. ./classpath

find ../data -name '*.x3d'| xargs bash tojson.sh
