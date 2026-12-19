#!/bin/bash
# run the Castle validator against .x3d files
# set -euo pipefail
IFS=$'\n\t'

for i in `ls -d "$@" | grep -v new |grep -v /Legacy/`
do
	(/home/yottzumm/Downloads/castle-model-viewer/castle-model-converter --validate "$i" 2>&1 || (echo "$i"; echo) 2>&1) | sed 's/\/home\/yottzumm\/www.web3d.org/https:\/\/www.web3d.org/' | grep -v "Error EDownloadError when loading inline file from URL" 
done
