#!/bin/bash
# Shell script for reversecp

# requires: cp
if [ -n "$2" -a -n "$1" ]
then
	cp "$2" "$1"
fi
