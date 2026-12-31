#!/bin/bash
# requires: X3DJSAIL.4.0.full.jar (local: ../../../X3DJSAIL.4.0.full.jar), find, g
# requires: X3DJSAIL.4.0.full.jar (local: ../../../X3DJSAIL.4.0.full.jar), find, grep, java, ../../../X3DJSAIL.4.0.full.jar
find ../data -name '*.x3d' | grep -v new | xargs java -cp "../java;../../../X3DJSAIL.4.0.full.jar" net.coderextreme.CommandLines
