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


==============================================================================
Using Ant GUI:

I wrote AntForm.java and make.sh with Claude.ai. Details below.

The form starts with your defaults already checked: -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*.

What the program does

It reads build.xml plus any <import>ed files and lists the targets with their descriptions.
You click targets to add or remove them from an ordered list, or type them in.
The defines are a table of checkbox, name and value rows. Properties found in the build file show up unchecked, so you can tick one to override it.
It runs Ant in the build file's directory and streams the output into the window.
Extra -Dname=value arguments on its own command line change the form's defaults.

Two front ends. On a normal JVM it opens a Swing form. In the GraalVM native binary it serves the same form as a local web page, because native-image doesn't support Swing. You can force either one with --swing or --web. If there is no display, it falls back to the web form on its own. The web form only listens on 127.0.0.1 and checks a token on every action.

Running and building

java AntForm.java [build.xml]        # run straight from source
sh make.sh download                  # Ant + GraalVM into ./tools
sh make.sh jar                       # builds antform.jar
java -jar antform.jar [build.xml]
sh make.sh native                    # builds ./antform with GraalVM
make.sh also has all, run and clean.

The downloads can also run without make.sh (--download-ant, --download-graalvm, --download-all). They are also buttons in both forms (Tools menu in Swing).
The Ant version defaults to 1.10.15 (--ant-version) and GraalVM to JDK 25 (--graalvm-version).
Downloads check the published SHA checksum when one is available.

On Windows, native-image needs the MSVC build tools, so run make.sh from MSYS2 started inside an x64 Native Tools prompt. The native build took about 4 minutes in the sandbox and produced a 37 MB binary.

Things to know:

The program may delete your build/ folder.

The tools folder is relative to the directory you launch from, or set ANTFORM_TOOLS to put it elsewhere.
Detected properties are noisy for properties set by <condition> or <property file=...>, since those look undefined. They stay unchecked, so they have no effect unless you tick them.
make.sh needs a JDK with javac. If you've already run download, it uses the GraalVM in tools instead.
Run chmod +x make.sh on your machine; I could only run it via sh make.sh here.
