#!/bin/bash
# depends: several.sh
# requires: ../data/CloudsProcedural4.x3d, ../data/MFString.x3d, ../data/TextExamples.x3d, ../data/TextSpecialCharacters.x3d, ../data/X3dHeaderPrototypeSyntaxExamples.x3d, ../data/browser.x3d, ../data/fors2.x3d, ../data/text.x3d
set -euo pipefail
IFS=$'\n\t'
bash several.sh ../data/browser.x3d ../data/CloudsProcedural4.x3d ../data/text.x3d ../data/TextSpecialCharacters.x3d ../data/fors2.x3d ../data/X3dHeaderPrototypeSyntaxExamples.x3d ../data/TextExamples.x3d ../data/MFString.x3d
