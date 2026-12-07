#!/bin/bash
# Shell script for ttlall

# Run examples through test process
# depends: tottl.sh
# requires: find

. ./classpath

find ~/www.web3d.org/x3d/content/examples/ -name '*.x3d' -print0 | xargs -0 -P $PROCESSORS ./tottl.sh
