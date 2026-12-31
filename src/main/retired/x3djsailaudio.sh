#!/bin/bash
# depends: x3djsail.sh
# requires: find
set -euo pipefail
IFS=$'\n\t'

# Run examples through test process
. ../shell/classpath

find ~/www.web3d.org/x3d/content/examples/X3dForAdvancedModeling/AudioSpatialSound/ -name '*.x3d' | xargs -P $PROCESSORS ./x3djsail.sh

