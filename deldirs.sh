for folder in data physics personal
do
rm ./src/main/c/net/coderextreme/${folder}/*
rm -r ./src/main/clojure/net/coderextreme/${folder}/*
rm -r ./src/main/clojure/net/divided/${folder}/*
rm ./src/main/cplusplus/net/coderextreme/${folder}/*
rm ./src/main/dart/net/coderextreme/${folder}/*
rm ./src/main/go/net/coderextreme/${folder}/*
rm ./src/main/graaljs/net/coderextreme/${folder}/*
rm ./src/main/graaljs/net/remove/${folder}/*
rm ./src/main/graalpy/net/coderextreme/${folder}/*
rm ./src/main/gura/net/coderextreme/${folder}/*
rm ./src/main/java/net/coderextreme/${folder}/*
rm ./src/main/java/net/x3djsail/${folder}/*
rm ./src/main/java/net/divided/${folder}/*
rm ./src/main/jruby/net/coderextreme/${folder}/*
rm ./src/main/node/net/coderextreme/${folder}/*
rm ./src/main/node/net/ecma/${folder}/*
rm ./src/main/node/net/x3djsail/${folder}/*
rm ./src/main/pascal/net/coderextreme/${folder}/*
rm ./src/main/python/net/coderextreme/${folder}/*
rm ./src/main/python/net/x3djsail/${folder}/*
rm ./src/main/quarter/net/coderextreme/${folder}/*
rm ./src/main/truffleruby/net/coderextreme/${folder}/*
rm ./src/main/vrml/net/coderextreme/${folder}/*

done

rm src/main/java/*JavaExport.x3d*

pushd src/specifications
bash genX3DUOM.sh
popd
pushd src/main/python
source venv/*/activate
bash genauto.sh
popd
git add src/main/clojure/net/divided/data/X3Dautoclass.clj src/main/clojure/net/coderextreme/data/X3Dautoclass.clj src/main/clojure/net/coderextreme/personal/X3Dautoclass.clj src/main/graaljs/net/coderextreme/data/X3Dautoclass.js src/main/graaljs/net/coderextreme/personal/X3Dautoclass.js src/main/graaljs/net/remove/data/X3DautoclassNew.js src/main/graaljs/net/x3djsail/data/X3Dautoclass.js src/main/graalpy/net/coderextreme/data/x3dpsail.py src/main/jruby/x3drsail.rb src/main/node/X3Dautoclass.js src/main/node/fieldTypes.js src/main/node/mapToMethod.js src/main/python/X3Dautoclass.py src/main/python/net/coderextreme/data/X3Dautoclass.py src/main/truffleruby/x3drsail.rb
