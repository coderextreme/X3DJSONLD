#!/bin/bash
# 
#
# convert local json files to cpp
#
# depends: cpp.sh
# requires: find, grep

. ../shell/classpath

find ../data -name '*.'${JSONEXT} |grep -v new | xargs bash cpp.sh
