#!/usr/bin/env python3
import json
import sys

import schemaparser32

try:
	schemaparser32.validate(json.loads(sys.stdin.read()))
except:
	print('Invalid')
