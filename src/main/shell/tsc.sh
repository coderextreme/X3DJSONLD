#!/bin/bash
# requires: X3DJSAIL.4.0.full.jar (local: ../../../X3DJSAIL.4.0.full.jar), java, s
# requires: X3DJSAIL.4.0.full.jar (local: ../../../X3DJSAIL.4.0.full.jar), java, saxon-HE-13.1.jar, ../../../X3DJSAIL.4.0.full.jar, saxon-HE-13.1.jar, target/X3DJSONLD-14.0-SNAPSHOT.jar, tsc.json
java -cp "target/X3DJSONLD-14.0-SNAPSHOT.jar;../../../X3DJSAIL.4.0.full.jar;saxon-HE-13.1.jar" net.x3djsail.data.TextSpecialCharacters json tsc.json
