#!/usr/bin/env python3
import json
import sys

import schemaparser30

try:
	schemaparser30.validate(json.loads(sys.stdin.read()))
except:
	print('Invalid')
