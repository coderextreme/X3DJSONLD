#!/bin/bash
# Shell script for pythonlocal

# depends: python0.sh
# requires: find, grep
. ./classpath

find ../data -name '*.x3d'|grep -v new | xargs bash python0.sh
