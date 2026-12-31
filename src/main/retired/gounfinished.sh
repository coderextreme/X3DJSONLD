#!/usr/bin/env bash
# depends: go.sh, nogo.sh
# requires: sed, s/$/.x3d
bash nogo.sh |sed 's/$/.x3d/' | sed 's/^/\.\.\/data\//' | xargs bash go.sh 2>&1
