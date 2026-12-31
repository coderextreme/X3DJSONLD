#!env bash
# requires:  (local: /), basename, dirname, find, npx, sed
set -x

. ../shell/classpath

for i in `find . -name '*.gltf'`; do echo $i; npx x3d-tidy@2.0.6 -i file:`pwd| sed 's/\/c//'`/$i -o `pwd`/`dirname $i`/`basename $i .gltf`.${JSONEXT}; done
