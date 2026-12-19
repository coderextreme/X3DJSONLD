#!/bin/bash
set -euo pipefail
IFS=$'\n\t'
# In a new folder, run this script
python -m venv venv
source venv/bin/activate || source venv/Scripts/activate
pip install numpy pygltflib
# feel free to comment out this line:
pip install defusedxml
# good ones (minus joint rotations in inlines, IMPORT/EXPORT)
# ChristmasConverter.py
# ChristmasConverterClaudeChecked.py
# WinterAndSpringConverter.py
# ConverterWithSound.py
python x3d_to_glb_merged10.py WinterAndSpring_wrapper.x3d
npx sunrize@latest WinterAndSpring_wrapper.glb
