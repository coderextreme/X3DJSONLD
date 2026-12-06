#!/bin/bash

# depends: runruby.sh
# requires: find
. ./classpath

find ../data -name '*.x3d'| xargs bash runruby.sh
