#!/bin/bash
set -euo pipefail
IFS=$'\n\t'
python -m venv venv
source venv/bin/activate || source venv/Scripts/activate
pip install numpy pygltflib
# feel free to:
pip install defusedxml
python ChristmasConverterClaudeChecked.py Christmas_wrapper.x3d
npx sunrize@latest Christmas_wrapper.glb
