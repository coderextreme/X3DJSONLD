#!/bin/bash

# depends: clojure.sh
# requires: find
. ./classpath

find ../data -name '*.x3d'| xargs bash clojure.sh
