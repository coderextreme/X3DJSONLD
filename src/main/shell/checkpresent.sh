echo "java"
(ls ../data/*.x3d |grep -v new; ls ../data/*new.java.divided.x3d) | xargs ls |sed -e 's/^\.\.\/data\///' -e 's/\..*//'|uniq -c|grep -v " 1 "
echo "clojure"
(ls ../data/*.x3d |grep -v new; ls ../data/*new.clojure.divided.x3d) | xargs ls |sed -e 's/^\.\.\/data\///' -e 's/\..*//'|uniq -c|grep -v " 1 "
