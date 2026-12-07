Hope this helps.  I've been rearchitecting my shell scripts, in hopes that I can create parallel batches with xargs. IDK why, my system only has 4 processors.  Maybe for GitHub Actions.  Actually, what I did was generate an ant script from shell scripts

Here's one popular shell script:

https://github.com/coderextreme/X3DJSONLD/blob/main/src/main/shell/x3djsail.sh

This one takes the stylesheet approach, but instead of giving a bunch of files to RunSaxon, it applies X3DJSAIL's CommandLine to do conversions.

I really should write a whole graphical user interface for this.

Here's another one that takes a similar approach, but uses my serializers at the top, and then compiles and runs the generated files:

https://github.com/coderextreme/X3DJSONLD/blob/main/src/main/shell/x3djsonld.sh


I hope to do round-tripping in the next few days, after I've generated XML, JSON and classic VRML from running the serialized code.

In general, the scripts are much more readable.

You would currently use them by cd'ind into 

X3DJSONLD/src/main/shell and running them like:

ant x3djsail -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*

Or:

ant x3djsonld -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*


But I could also see someone doing:

ls -d ../data/*.x3d | xargs -P 4 ./x3djsonld.sh

For more parallelism on 4 processors.

I haven't tried to run any arguments besides ../folder/*.x3d, but it might work.

I use maven to set GraalVM classpath, and after installing, you can search ~/X3DJSONLD/build.sh for cp.txt to find the command to build a new cp.txt. (cp stands for classpath).

And yes, you'll probably have to run npm install as well as mvn clean install.

I realize this is low level, but I'm a bottom up guy.

Yes, my scripts are getting slower.  They do more things too!

When I found the command to build a major portion of my CLASSPATH, I was extremely happy!  Here it is:

mvn dependency:build-classpath -Dmdep.outputFile=cp.txt

Then you include cp.txt in your CLASSPATH, like:

export CLASSPATH="${CLASSPATH}:$(cat ../../../cp.txt)"

Seems to work!  I am trying to make my environment super portable in:

https://github.com/coderextreme/X3DJSONLD/blob/main/src/main/shell/classpath


This allows me to speed up the time involved in upgrading my GraalVM installation.  I am now on the latest GraalVM now.

AI created a common Java program to run Truffle/Polyglot languages:

https://github.com/coderextreme/X3DJSONLD/blob/main/src/main/java/net/claude/RunScript.java


No need for JBang!

I call the Java from a shell script:

https://github.com/coderextreme/X3DJSONLD/blob/main/src/main/shell/graalall.sh


Which will also be updated today, when I get to it.  It looks like it will even run WebAssembly.

I certainly hope that GraalVM continues as a project!

https://www.graalvm.org

I use them as my Java Virtual Machine!

I am generally pleased on how the rearchitecting made things simpler.  But I haven't migrated Clojure yet.  Maybe that's another script.

Go, go, X3DJSAIL!
