#!/bin/bash
# Shell script for runDISlocal

# requires: ../data/bumpyfreewrlsliders.x3d
"C:/Program Files (x86)/freeWRL/freeWRL.6.7/freeWRL.exe" "../data/bumpyfreewrlsliders.x3d" --DIS  --DISaddress 224.0.0.0 --DISport 3000 --DISsite 1 --DISapp 1 &
"C:/Program Files (x86)/freeWRL/freeWRL.6.7/freeWRL.exe" "../data/bumpyfreewrlsliders.x3d" --DIS  --DISaddress 224.0.0.0 --DISport 3000 --DISsite 1 --DISapp 2 &
"C:/Program Files (x86)/freeWRL/freeWRL.6.7/freeWRL.exe" "../data/bumpyfreewrlsliders.x3d" --DIS  --DISaddress 224.0.0.0 --DISport 3000 --DISsite 1 --DISapp 3 &
"C:/Program Files (x86)/freeWRL/freeWRL.6.7/freeWRL.exe" "../data/bumpyfreewrlsliders.x3d" --DIS  --DISaddress 224.0.0.0 --DISport 3000 --DISsite 1 --DISapp 4 &
