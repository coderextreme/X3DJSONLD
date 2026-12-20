#!/usr/bin/env python3
import json
import sys

jsobj = json.loads(sys.stdin.read())
version = jsobj["X3D"]["@version"].replace(".", "")
try:
    if version in [ "30", "31", "32", "33", "40" ]:
        eval("schemaparser"+version+".validate(jsobj)")
except:
        print('Invalid')
