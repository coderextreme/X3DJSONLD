#!/bin/bash
set -euo pipefail
IFS=$'\n\t'
# In a new folder, run this script
python -m venv venv
source venv/bin/activate || source venv/Scripts/activate
pip install numpy pygltflib
# feel free to comment out this line:
pip install defusedxml
# good ones (minus click on bone)
# ChristmasConverter.py
# WinterAndSpringConverter.py
# ConverterWithSound.py
# USEAwareConverter2.py
# USEAwareConverter3.py
python x3d_to_glb_merged10.py Bones_wrapper.x3d
npx sunrize@latest Bones_wrapper.glb
