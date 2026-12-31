#!/bin/bash
# requires: cp
set -euo pipefail
IFS=$'\n\t'
cp "$@" .
