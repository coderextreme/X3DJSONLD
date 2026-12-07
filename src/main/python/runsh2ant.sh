python sh2ant.py ../shell -o ../shell/build.xml --md ../shell/BUILD.md
exit
python sh2ant.py ./shell -o build.xml --report          # dependencies in build.xml + printed report
python sh2ant.py ./shell --annotate                     # also write them into each script's header
python sh2ant.py ./shell --md BUILD.md                  # also write a Markdown table

python sh2ant.py ../shell --netbeans \
    --nb-input '../data=\.(x3d|x3dj)$' --nb-input '../physics=\.json$' \
    --nb-target convert --nb-target validate`
# Targets: each .sh file becomes an Ant target that runs it via <exec executable="bash">.
# Documentation: the leading # comment block of each script becomes the target's description. ant -projecthelp then lists every script with its explanation, and --md also writes a Markdown table.
# Ordering: add # depends: setup.sh, fetch.sh to a script's header and it becomes depends="setup,fetch". The generator sorts dependencies topologically and stops on cycles or unknown names.
# Arguments: # args: --foo bar in a header is passed through as an <arg line>.
# Aggregate target: all runs everything in dependency order.
# 
# On Windows/MSYS2, bash must be on the PATH Ant sees. You can override it with --shell or -Dshell=... at run time.
