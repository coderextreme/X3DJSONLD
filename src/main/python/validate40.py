#!/usr/bin/env python3
import json
import sys

import schemaparser40

try:
	schemaparser40.validate(json.loads(sys.stdin.read()))
except:
	print('Invalid')
