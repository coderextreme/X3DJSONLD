#!/bin/bash
# requires: SchemaCheck.js
set -euo pipefail
IFS=$'\n\t'
${NODE} SchemaCheck.js
