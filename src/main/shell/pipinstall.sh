#!/bin/bash
# Install needed python packages
IFS=$'\n\t'
# set -euo pipefail

. ../shell/classpath

${PYTHON} -m venv ../python/venv
. ../python/venv/*/activate
${PYTHON} -m pip install --upgrade pip
${PIP} install x3d
${PIP} install xmlschema
