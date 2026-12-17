First, make sure all your files are backed up extremely well.

Download and set your GRAALVM_HOME.
```
export GRAALVM_HOME=/home/yottzumm/Downloads/graalvm-community-25.6.5.1+2.1/
```
or:
```
sh make.sh download
```

Build and run the antform program:

```
sh make.sh native
./antform build.xml 
```
# Or this, assuming your ant script is build.xml, and you have Java
```
java AntForm.java --swing
```
# Or something like this:
```
ant x3djsail -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant x3djsonld -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant translate -Ddir=../data -Dincludes=*.x3dj -Dexcludes=*new*,*intermediate*
ant clojure -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant2html.sh
```
Or, create a whole Java distribution, after creating a jar:
```
jpackage --input . --name AntForm --main-jar ./antform.jar   --main-class AntForm   --type app-image
```
Then link where you like (Linux, MacOS, Windows has equivalent):
```
ln -s AntForm/bin/AntForm AntFormLauncher  # launcher is the link to be created
```
Then use from your file manager.

Note that jpackage creates a whole set of licenses in AntForm/lib that you have to review.  I'm not distributing that software.
