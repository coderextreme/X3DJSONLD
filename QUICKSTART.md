# Quick start for X3DJSONLD

# Currently runs on Linux Mint 27, hopefully, it will run on Debian and Ubuntu

X3DJSONLD supports many languages so there's a lot to install.

```
cd $HOME

```
# install git, then clone my repoistory

```
git clone git@github.com:coderextreme/X3DJSONLD
cd X3DJSONLD
# Download X3DJSAIL as ~/Downloads/X3DJSAIL.4.0.full.jar
cp ~/Downloads/X3DJSAIL.4.0.full.jar .
```

# install nvm, nodejs, and npm
```
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.8/install.sh | bash
nvm install --lts   # latest verison, currently v26
npm install --package-lock-only
npm ci
```

# install Java, Ant and GRAALVM, Graal languages, maven, lein
```
sudo apt update
sudo apt install openjdk-25-jdk maven leiningen
./make.sh
./make.sh download
export JAVA_HOME=$HOME/X3DJSONLD/tools/graalvm
./make.sh native

mvn install:install-file -Dfile=$HOME/X3DJSONLD/X3DJSAIL.4.0.full.jar -DgroupId=org.web3d.x3d -DartifactId=X3DJSAIL -Dversion=4.0.full -Dpackaging=jar
mvn install:install-file -Dfile=$HOME/X3DJSONLD/X3DJSAIL.4.0.full.jar -DgroupId=org.web3d.x3d -DartifactId=X3DJSAIL -Dversion=4.0-full -Dpackaging=jar
mvn dependency:build-classpath -Dmdep.outputFile=cp.txt

sudo apt install python3.14-venv
python3 -m venv src/main/python/venv
```


# Download JRuby from https://www.jruby.org/download.  I got: jruby-complete-10.1.3.1.jar.

# install JRuby in $HOME/X3DJSONLD/

```
cp $HOME/Downloads/jruby-complete-10.1.3.1.jar $HOME/X3DJSONLD/
```

# Put your .x3d files in $HOME/X3DJSONLD/src/main/data

# edit $HOME/src/main/classpath to suit
```
./antform src/main/shell/build.xml
```
or, for the JavaSwing app:
```
java -jar antform.jar src/main/shell/build.xml
```
Select ant target x3djsonld (serializers) or x3djsail (CommandLine, stylesheets), specify dir (folder, relative to $HOME/src/main/shell) and includes properties, and hit run!

# Will talk about local webapp later, perhaps soon.   Essentially, start the server:

```
node app.js
```

There's a client in tests.
