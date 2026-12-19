#!/bin/bash
set -euo pipefail
IFS=$'\n\t'
# In a new folder, run this script
python -m venv venv
source venv/bin/activate || source venv/Scripts/activate
pip install numpy pygltflib
# feel free to comment out this line:
pip install defusedxml
python WinterAndSpringConverter.py WinterAndSpring_wrapper.x3d
npx sunrize@latest WinterAndSpring_wrapper.glb
