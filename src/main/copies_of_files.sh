#!/bin/bash
bash comparefiles.sh | sed 's/new.*/new/' |sort -n --key=3| uniq -c|sort -n -r
