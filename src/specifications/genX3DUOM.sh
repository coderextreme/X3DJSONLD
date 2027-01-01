#rm ../main/python/net/x3djsail/{data,physics,personal/X3dUnifiedObjectModel-4.1.xml
#rm ../main/python/net/whole/{data,physics}/X3dUnifiedObjectModel-4.1.xml
#rm ../main/python/net/coderextreme/{personal}/X3dUnifiedObjectModel-4.1.xml
#rm ../main/graalpy/net/x3dpsail/{data,physics,personal}/X3dUnifiedObjectModel-4.1.xml
#rm ../main/graalpy/net/whole/{data,physics}/X3dUnifiedObjectModel-4.1.xml
#rm ../main/graalpy/net/coderextreme/{personal}/X3dUnifiedObjectModel-4.1.xml
#rm ../main/python/X3dUnifiedObjectModel-4.1.xml
#rm ../main/graalpy/X3dUnifiedObjectModel-4.1.xml
#rm ../main/shell/X3dUnifiedObjectModel-4.1.xml
#rm ../main/python/venv/lib/python3.12/site-packages/x3d/X3dUnifiedObjectModel-4.1.xml
rm ../main/python/venv/lib/site-packages/x3d/X3dUnifiedObjectModel-4.1.xml

cp ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/x3djsail/data/X3dUnifiedObjectModel-4.1.xml

cp ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/x3djsail/physics/X3dUnifiedObjectModel-4.1.xml

cp ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/x3djsail/personal/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/whole/data/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/whole/physics/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/net/coderextreme/personal/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/graalpy/net/whole/data/X3dUnifiedObjectModel-4.1.xml
cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/graalpy/net/whole/physics/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/graalpy/net/coderextreme/personal/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/graalpy/X3dUnifiedObjectModel-4.1.xml

cp  ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/shell/X3dUnifiedObjectModel-4.1.xml


cp ../specifications/X3dUnifiedObjectModel-4.1.xml ../main/python/venv/lib/python3.12/site-packages/x3d/X3dUnifiedObjectModel-4.1.xml

find ../main -name X3dUnifiedObjectModel-4.1.xml | xargs git add -f
