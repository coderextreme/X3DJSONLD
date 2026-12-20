#!/usr/bin/env python3
import importlib

module = importlib.import_module("net.x3djsail.data.abox")

if hasattr(module, 'newModel'):
    print(module.newModel.XML())

