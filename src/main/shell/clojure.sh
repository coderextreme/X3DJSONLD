#!/bin/bash
# convert .x3d to .clj
IFS=$'\n\t'
# set -euo pipefail

# Run the Test Suite

# accepts files with .x3d extension

. ../shell/classpath

export QUOTEX3DJSONLD=$(echo "${X3DJSONLD}" | sed 's/\//\\\//g')
export MAINTODOTDOT="s/${QUOTEX3DJSONLD}\/src\/main/../"

function mydirname {
	#echo DIR OF "$1"
	dir=`echo "$1" | sed 's/^"*\(.*\)\/[^\/]*"*$/\1/'`
	#echo IS "$dir"
	echo "$dir"
}

function mybasename {
	# echo BASE OF "$1"
	file=`echo "$1" | sed 's/.*\///'`
	# echo IS "$file"
	if [ ! -z "${2:-}" ]
	then
		file=`echo "$file" | sed s/$2//`
	fi
	echo "$file"
}

ROOTTOLOCAL='s/www.web3d.org/www_web3d_org/' 

echo Running Clojure
OLDCLASSPATH=${CLASSPATH}
unset CLASSPATH

export QUOTEOUTPUTFOLDER=$(echo "${DIVIDEDPATH}" | sed 's/\//\\\//g')
export DATATOCLOJURE="s/\/data\//\/clojure\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOCLOJURE="s/\/personal\//\/clojure\/${QUOTEOUTPUTFOLDER}\/personal\//"
export EXTOCLOJURE="s/\/Library\//\/clojure\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOCLOJURE="s/\/x3d_code\/www.web3d.org\//\/clojure\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

FILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new" | sed -e 's/\.x3d[jv]*$/.clj/' | sed -e "$EXTOCLOJURE" -e "$DATATOCLOJURE" -e "$ROOTTOCLOJURE" -e "$PERSONALTOCLOJURE" | sed -e 's/\(data\)\/\(.*\).clj/\1\/\2\/\1\/\2.clj/' | sed -e 's/\(personal\)\/\(.*\).clj/\1\/\2\/\1\/\2.clj/' | sed -e "$MAINTODOTDOT" ))
for DIVIDEDFOLDER in "${DIVIDEDPATH}"
do
	echo "${FILES[@]}"
	for i in "${FILES[@]}"
	do
		echo "file $i"
		MODEL=`basename "$i" .clj`
		echo "Creating model $MODEL"
		CHILDPATH=`dirname "$i"`
		PARENTFOLDER=`basename "$CHILDPATH"`
		APPSFOLDER="../clojure/${DIVIDEDFOLDER}/${PARENTFOLDER}"
		echo "Creating appsfolder $APPSFOLDER"
		mkdir -p "$APPSFOLDER"
		pushd "$APPSFOLDER"
		echo "lein new app $MODEL --force"
		lein new app "$MODEL" --force
		popd

		echo "cat ../resources/project.clj.template | sed s/{{MODEL}}/${MODEL}/g > $APPSFOLDER/$MODEL/project.clj"
		cat ../resources/project.clj.template | sed s/{{MODEL}}/"${MODEL}"/g > "$APPSFOLDER/$MODEL/project.clj"
		# echo "cp $i  $APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		# cp "$i"  "$APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		echo "cp $APPSFOLDER/$MODEL/data/$MODEL.clj $APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		cp "$APPSFOLDER/$MODEL/data/$MODEL.clj" "$APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		pushd "$APPSFOLDER/$MODEL"
		echo "lein run"
		lein run
		popd
	done
done

export QUOTEOUTPUTFOLDER=$(echo "${OUTPUTFOLDER}" | sed 's/\//\\\//g')
export DATATOCLOJURE="s/\/data\//\/clojure\/${QUOTEOUTPUTFOLDER}\/data\//"
export PERSONALTOCLOJURE="s/\/personal\//\/clojure\/${QUOTEOUTPUTFOLDER}\/personal\//"
export EXTOCLOJURE="s/\/Library\//\/clojure\/${QUOTEOUTPUTFOLDER}\/Library\//" 
export ROOTTOCLOJURE="s/\/x3d_code\/www.web3d.org\//\/clojure\/${QUOTEOUTPUTFOLDER}\/x3d_code\/www_web3d_org\//"

FILES=($(ls -1d "$@" | grep -v intermediate | grep -v "\.new" | sed -e 's/\.x3d[jv]*$/.clj/' | sed -e "$EXTOCLOJURE" -e "$DATATOCLOJURE" -e "$ROOTTOCLOJURE" -e "$PERSONALTOCLOJURE" | sed -e 's/\(data\)\/\(.*\).clj/\1\/\2\/\1\/\2.clj/' | sed -e 's/\(personal\)\/\(.*\).clj/\1\/\2\/\1\/\2.clj/' | sed -e "$MAINTODOTDOT" ))
for DIVIDEDFOLDER in "${OUTPUTFOLDER}"
do
	echo "${FILES[@]}"
	for i in "${FILES[@]}"
	do
		echo "file $i"
		MODEL=`basename "$i" .clj`
		echo "Creating model $MODEL"
		CHILDPATH=`dirname "$i"`
		PARENTFOLDER=`basename "$CHILDPATH"`
		APPSFOLDER="../clojure/${DIVIDEDFOLDER}/${PARENTFOLDER}"
		echo "Creating appsfolder $APPSFOLDER"
		mkdir -p "$APPSFOLDER"
		pushd "$APPSFOLDER"
		echo "lein new app $MODEL --force"
		lein new app "$MODEL" --force
		popd

		echo "cat ../resources/project.clj.template | sed s/{{MODEL}}/${MODEL}/g > $APPSFOLDER/$MODEL/project.clj"
		cat ../resources/project.clj.template | sed s/{{MODEL}}/"${MODEL}"/g > "$APPSFOLDER/$MODEL/project.clj"
		# echo "cp $i  $APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		# cp "$i"  "$APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		echo "cp $APPSFOLDER/$MODEL/data/$MODEL.clj $APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		cp "$APPSFOLDER/$MODEL/data/$MODEL.clj" "$APPSFOLDER/$MODEL/src/$MODEL/$MODEL.clj"
		pushd "$APPSFOLDER/$MODEL"
		echo "lein run"
		lein run
		popd
	done
done
