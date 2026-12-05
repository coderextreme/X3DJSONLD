import json
import sys

import schemaparser31

try:
	schemaparser31.validate(json.loads(sys.stdin.read()))
except:
	print('Invalid')
