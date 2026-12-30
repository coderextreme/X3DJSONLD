# Quick start for X3DJSONLD

git clone git@github.com:coderextreme/X3DJSONLD
cd X3DJSONLD
# Download X3DJSAIL as ~/Downloads/X3DJSAIL.4.0.full.jar
cp ~/Downloads/X3DJSAIL.4.0.full.jar .

# install nvm, nodejs, and npm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.8/install.sh | bash
nvm install --lts
npm install --package-lock-only
npm ci

# install Java, Ant and GRAALVM, Graal languages, maven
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

./antform src/main/shell/build.xml

# ### sudo apt-get update && sudo apt-get install build-essential zlib1g-dev
