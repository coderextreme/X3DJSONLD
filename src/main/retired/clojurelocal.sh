#!/bin/bash
# Shell script for clojurelocal

# depends: clojure.sh
# requires: find
. ./classpath

find ../data -name '*.x3d'| xargs bash clojure.sh
