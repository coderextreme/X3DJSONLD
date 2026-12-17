First, make sure all your files are backed up extremely well.

export GRAALVM_HOME=/home/yottzumm/Downloads/graalvm-community-25.6.5.1+2.1/
sh make.sh native
./antform build.xml 

# Or this, assuming your ant script is build.xml:

java AntForm.java --swing

# Or something like this:

ant x3djsail -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant x3djsonld -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant translate -Ddir=../data -Dincludes=*.x3dj -Dexcludes=*new*,*intermediate*
ant clojure -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant2html.sh
