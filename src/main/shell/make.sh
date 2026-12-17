#!/bin/sh
# Build helper for AntForm (Linux, macOS, MSYS2/Git-Bash on Windows).
#
#   ./make.sh download   download Apache Ant + Oracle GraalVM into ./tools
#   ./make.sh jar        compile AntForm.java -> antform.jar
#   ./make.sh native     compile antform.jar -> native binary ./antform  (needs GraalVM)
#   ./make.sh run [...]  run antform.jar
#   ./make.sh all        download (if GraalVM is missing) + jar + native
#   ./make.sh clean
#
# Native image on Windows also needs the MSVC build tools: start your shell from an
# "x64 Native Tools Command Prompt" (e.g.  msys2_shell.cmd -use-full-path).
set -eu
cd "$(dirname "$0")"

TOOLS="${ANTFORM_TOOLS:-tools}"
APP=antform

find_graal() {
  for d in "$TOOLS/graalvm" "$TOOLS/graalvm/Contents/Home" "${GRAALVM_HOME:-}"; do
    [ -n "$d" ] || continue
    if [ -x "$d/bin/native-image" ] || [ -f "$d/bin/native-image.cmd" ]; then
      echo "$d"
      return 0
    fi
  done
  return 1
}

do_download() {
  java AntForm.java --tools-dir "$TOOLS" --download-all
}

do_jar() {
  JAVAC=javac
  JAR=jar
  if g=$(find_graal); then JAVAC="$g/bin/javac"; JAR="$g/bin/jar"; fi
  rm -rf build
  mkdir -p build/classes
  "$JAVAC" --release 17 -encoding UTF-8 -d build/classes AntForm.java
  printf 'Main-Class: AntForm\n' > build/manifest.txt
  "$JAR" --create --file "$APP.jar" --manifest build/manifest.txt -C build/classes .
  echo "Built $APP.jar   (run: java -jar $APP.jar [build.xml])"
}

do_native() {
  g=$(find_graal) || { echo "GraalVM not found. Run './make.sh download' first (or set GRAALVM_HOME)." >&2; exit 1; }
  NI="$g/bin/native-image"
  [ -f "$g/bin/native-image.cmd" ] && NI="$g/bin/native-image.cmd"
  [ -f "$APP.jar" ] || do_jar
  # --enable-url-protocols=https: needed for the built-in Ant/GraalVM downloader.
  # The binary uses the browser form (native-image does not support Swing/AWT).
  "$NI" --no-fallback --enable-url-protocols=https -jar "$APP.jar" "$APP"
  echo "Built ./$APP   (run: ./$APP [build.xml])"
}

case "${1:-jar}" in
  download) do_download ;;
  jar)      do_jar ;;
  native)   do_native ;;
  run)      shift; exec java -jar "$APP.jar" "$@" ;;
  all)      find_graal >/dev/null || do_download; do_jar; do_native ;;
  clean)    rm -rf build "$APP.jar" "$APP" "$APP.exe" ;;
  *)        sed -n '2,13p' "$0"; exit 2 ;;
esac
