ant x3djsail -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant x3djsonld -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant translate -Ddir=../data -Dincludes=*.x3dj -Dexcludes=*new*,*intermediate*
ant clojure -Ddir=../data -Dincludes=*.x3d -Dexcludes=*new*,*intermediate*
ant2html.sh
