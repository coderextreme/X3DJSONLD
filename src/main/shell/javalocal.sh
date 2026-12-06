#!/bin/bash

# depends: runjava.sh
# requires: find
. ./classpath

find ../data -name '*.x3d'| xargs bash runjava.sh
