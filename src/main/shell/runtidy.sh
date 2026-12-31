#!/bin/bash
# Run create3000's x3d-tidy program to produce JSON output (as .x3dj)
# requires: npx, sed
# set -euo pipefail
IFS=$'\n\t'

. ../shell/classpath
 npx --yes x3d-tidy@latest -s TIDY -l -e .${JSONEXT} -i "$@" | sed -e 's/.*personal\//..\/personal\//' -e 's/.*physics\//..\/physics\//' -e 's/.*data\//..\/data\//' -e 's/\\/\//'
# npx --yes x3d-tidy@latest -s SMALL -l -e .${JSONEXT} -i "$@" | sed -e 's/.*personal/..\/personal/' -e 's/.*physics/..\/physics/' -e 's/.*data/..\/data/' -e 's/\\/\//'
# npx --yes x3d-tidy@latest -s CLEAN -l -e .${JSONEXT} -i "$@" | sed -e 's/.*personal\//..\/personal\//' -e 's/.*physics\//..\/physics\//' -e 's/.*data\//..\/data\//' -e 's/\\/\//'
