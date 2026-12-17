#!/bin/sh
# Build helper for AntForm (Linux, macOS, MSYS2/Git-Bash on Windows).
#
#   ./make.sh download             download Apache Ant + Oracle GraalVM into ./tools
#   ./make.sh jar                  compile AntForm.java -> antform.jar
#   ./make.sh native [target...]   compile native binary (default: host platform -> ./antform)
#   ./make.sh targets              show supported native targets and local capabilities
#   ./make.sh run [...]            run antform.jar
#   ./make.sh all                  download (if GraalVM is missing) + jar + native (host)
#   ./make.sh clean                remove build/, dist/, antform.jar, antform(.exe)
#
# Native targets:
#   host                       user's current OS/arch -> ./antform (or ./antform.exe)
#   linux-amd64                Linux x86_64 (glibc) -> dist/antform-linux-amd64
#   linux-amd64-mostly-static  Linux x86_64 (static libs, dynamic libc) -> dist/antform-linux-amd64-mostly-static
#   linux-amd64-compat         Linux x86_64 (glibc 2.28 via OL8 container) -> dist/antform-linux-amd64-compat
#   linux-amd64-static         Linux x86_64 (fully static musl) -> dist/antform-linux-amd64-static
#   linux-arm64                Linux ARM64/AArch64 -> dist/antform-linux-arm64
#   windows-amd64              Windows x86_64 (requires Windows host) -> dist/antform-windows-amd64.exe
#   macos-arm64                macOS Apple Silicon (requires macOS host) -> dist/antform-macos-arm64
#   macos-amd64                macOS Intel (requires macOS host) -> dist/antform-macos-amd64
#   all-linux                  build all Linux targets supported on this host -> dist/
#
# Optional environment variables:
#   ANTFORM_TOOLS              tools dir (default: tools)
#   ANTFORM_GRAALVM_IMAGE_TAG  GraalVM container tag prefix (default: 21)
#   ANTFORM_CONTAINER_RUNTIME  force docker or podman
#
# Native image on Windows also needs the MSVC build tools: start your shell from an
# "x64 Native Tools Command Prompt" (e.g. msys2_shell.cmd -use-full-path).
set -eu
cd "$(dirname "$0")"

TOOLS="${ANTFORM_TOOLS:-tools}"
APP=antform
DIST_DIR=dist
CONTAINER_TAG="${ANTFORM_GRAALVM_IMAGE_TAG:-21}"

host_os() {
  case "$(uname -s)" in
    Linux*)  echo "linux" ;;
    Darwin*) echo "macos" ;;
    MINGW*|MSYS*|CYGWIN*|Windows_NT*) echo "windows" ;;
    *) echo "unknown" ;;
  esac
}

host_arch() {
  case "$(uname -m)" in
    x86_64|amd64|AMD64) echo "amd64" ;;
    aarch64|arm64|ARM64) echo "arm64" ;;
    *) uname -m ;;
  esac
}

host_target() {
  echo "$(host_os)-$(host_arch)"
}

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

find_container_rt() {
  if [ -n "${ANTFORM_CONTAINER_RUNTIME:-}" ]; then
    command -v "$ANTFORM_CONTAINER_RUNTIME" >/dev/null 2>&1 || return 1
    echo "$ANTFORM_CONTAINER_RUNTIME"
    return 0
  fi
  if command -v docker >/dev/null 2>&1; then
    echo "docker"
    return 0
  fi
  if command -v podman >/dev/null 2>&1; then
    echo "podman"
    return 0
  fi
  return 1
}

do_download() {
  java src/main/shell/AntForm.java --tools-dir "$TOOLS" --download-all
}

do_jar() {
  JAVAC=javac
  JAR=jar
  if g=$(find_graal); then
    JAVAC="$g/bin/javac"
    JAR="$g/bin/jar"
  elif ! command -v javac >/dev/null 2>&1 || ! command -v jar >/dev/null 2>&1; then
    if rt=$(find_container_rt); then
      rm -rf build
      mkdir -p build/classes
      run_in_container "$rt" "linux/amd64" "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}" /bin/sh -c \
        "javac --release 17 -encoding UTF-8 -d build/classes src/main/shell/AntForm.java && printf 'Main-Class: AntForm\n' > build/manifest.txt && jar --create --file '$APP.jar' --manifest build/manifest.txt -C build/classes ."
      echo "Built $APP.jar   (run: java -jar $APP.jar [build.xml])"
      return 0
    fi
  fi
  rm -rf build
  mkdir -p build/classes
  "$JAVAC" --release 17 -encoding UTF-8 -d build/classes src/main/shell/AntForm.java
  printf 'Main-Class: AntForm\n' > build/manifest.txt
  "$JAR" --create --file "$APP.jar" --manifest build/manifest.txt -C build/classes .
  echo "Built $APP.jar   (run: java -jar $APP.jar [build.xml])"
}

run_host_native() {
  out_base="$1"
  extra_flags="${2:-}"
  g=$(find_graal) || {
    echo "GraalVM not found. Run './make.sh download' first (or set GRAALVM_HOME)." >&2
    return 1
  }
  NI="$g/bin/native-image"
  [ -f "$g/bin/native-image.cmd" ] && NI="$g/bin/native-image.cmd"
  [ -f "$APP.jar" ] || do_jar
  mkdir -p "$(dirname "$out_base")"
  if [ -n "$extra_flags" ]; then
    # shellcheck disable=SC2086
    set -- $extra_flags
  else
    set --
  fi
  "$NI" --no-fallback --enable-url-protocols=https "$@" -jar "$APP.jar" "$out_base"
  if [ -f "$out_base.exe" ]; then
    echo "Built $out_base.exe"
  else
    echo "Built $out_base"
  fi
}

run_in_container() {
  rt="$1"
  platform="$2"
  image="$3"
  entry="$4"
  shift 4
  if [ "$rt" = "podman" ]; then
    "$rt" run --rm --platform "$platform" --userns=keep-id -e HOME=/tmp \
      -v "$(pwd):/work" -w /work --entrypoint "$entry" "$image" "$@"
  else
    "$rt" run --rm --platform "$platform" -u "$(id -u):$(id -g)" -e HOME=/tmp \
      -v "$(pwd):/work" -w /work --entrypoint "$entry" "$image" "$@"
  fi
}

run_container_native() {
  platform="$1"
  image="$2"
  out_base="$3"
  extra_flags="${4:-}"
  rt=$(find_container_rt) || {
    echo "Container runtime (docker or podman) not found. Install docker.io or podman to build '$out_base'." >&2
    return 1
  }
  [ -f "$APP.jar" ] || do_jar
  mkdir -p "$(dirname "$out_base")"
  if [ -n "$extra_flags" ]; then
    # shellcheck disable=SC2086
    set -- $extra_flags
  else
    set --
  fi
  if ! run_in_container "$rt" "$platform" "$image" native-image \
      --no-fallback --enable-url-protocols=https "$@" -jar "$APP.jar" "$out_base"; then
    if [ "$platform" = "linux/arm64" ] && [ "$(host_arch)" != "arm64" ]; then
      echo "Hint (Linux Mint 22.3): install QEMU binfmt for ARM64 containers:" >&2
      echo "  sudo apt install -y qemu-user-static" >&2
      echo "  (or with Docker: docker run --privileged --rm tonistiigi/binfmt --install arm64)" >&2
    fi
    return 1
  fi
  echo "Built $out_base"
}

build_target() {
  target="$1"
  cur=$(host_target)
  case "$target" in
    host)
      run_host_native "./$APP" ""
      ;;
    linux-amd64|linux-x64)
      if [ "$cur" = "linux-amd64" ] && find_graal >/dev/null 2>&1; then
        run_host_native "$DIST_DIR/$APP-linux-amd64" ""
      else
        run_container_native "linux/amd64" \
          "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}" \
          "$DIST_DIR/$APP-linux-amd64" ""
      fi
      ;;
    linux-amd64-mostly-static)
      if [ "$cur" = "linux-amd64" ] && find_graal >/dev/null 2>&1; then
        run_host_native "$DIST_DIR/$APP-linux-amd64-mostly-static" "-H:+StaticExecutableWithDynamicLibC"
      else
        run_container_native "linux/amd64" \
          "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}" \
          "$DIST_DIR/$APP-linux-amd64-mostly-static" "-H:+StaticExecutableWithDynamicLibC"
      fi
      ;;
    linux-amd64-compat|linux-amd64-ol8)
      run_container_native "linux/amd64" \
        "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}-ol8" \
        "$DIST_DIR/$APP-linux-amd64-compat" ""
      ;;
    linux-amd64-static|linux-musl)
      if find_container_rt >/dev/null 2>&1; then
        run_container_native "linux/amd64" \
          "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}-muslib" \
          "$DIST_DIR/$APP-linux-amd64-static" "--static --libc=musl"
      elif [ "$cur" = "linux-amd64" ] && { command -v musl-gcc >/dev/null 2>&1 || command -v x86_64-linux-musl-gcc >/dev/null 2>&1; }; then
        run_host_native "$DIST_DIR/$APP-linux-amd64-static" "--static --libc=musl"
      else
        echo "linux-amd64-static requires docker/podman (for ${CONTAINER_TAG}-muslib) or a musl toolchain with static zlib." >&2
        return 1
      fi
      ;;
    linux-arm64|linux-aarch64)
      if [ "$cur" = "linux-arm64" ] && find_graal >/dev/null 2>&1; then
        run_host_native "$DIST_DIR/$APP-linux-arm64" ""
      else
        run_container_native "linux/arm64" \
          "ghcr.io/graalvm/native-image-community:${CONTAINER_TAG}" \
          "$DIST_DIR/$APP-linux-arm64" ""
      fi
      ;;
    windows-amd64|windows-x64|win-amd64)
      if [ "$cur" = "windows-amd64" ]; then
        run_host_native "$DIST_DIR/$APP-windows-amd64" ""
      else
        echo "Cannot cross-compile '$target' from '$cur': GraalVM native-image requires Windows + MSVC build tools." >&2
        echo "Use a Windows machine or the GitHub Actions workflow (.github/workflows/build.yml)." >&2
        return 1
      fi
      ;;
    macos-arm64|darwin-arm64|macos-aarch64)
      if [ "$cur" = "macos-arm64" ]; then
        run_host_native "$DIST_DIR/$APP-macos-arm64" ""
      else
        echo "Cannot cross-compile '$target' from '$cur': GraalVM native-image requires macOS + Xcode SDK." >&2
        echo "Use an Apple Silicon Mac or the GitHub Actions workflow (.github/workflows/build.yml)." >&2
        return 1
      fi
      ;;
    macos-amd64|darwin-amd64|macos-x64)
      if [ "$cur" = "macos-amd64" ]; then
        run_host_native "$DIST_DIR/$APP-macos-amd64" ""
      else
        echo "Cannot cross-compile '$target' from '$cur': GraalVM native-image requires macOS + Xcode SDK." >&2
        echo "Use an Intel Mac or the GitHub Actions workflow (.github/workflows/build.yml)." >&2
        return 1
      fi
      ;;
    *)
      echo "Unknown target: $target" >&2
      echo "Run './make.sh targets' to list valid targets." >&2
      return 2
      ;;
  esac
}

build_all_linux() {
  built=""
  skipped=""
  for t in linux-amd64 linux-amd64-mostly-static linux-amd64-compat linux-amd64-static linux-arm64; do
    echo "=== Building target: $t ==="
    if build_target "$t"; then
      built="$built $t"
    else
      echo "Warning: skipped/failed target '$t'." >&2
      skipped="$skipped $t"
    fi
  done
  echo "=== Summary ==="
  echo "Built:  ${built:-none}"
  [ -z "$skipped" ] || echo "Failed: $skipped"
  [ -n "$built" ]
}

do_native() {
  if [ "$#" -eq 0 ]; then
    set -- host
  fi
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --target)
        shift
        [ "$#" -gt 0 ] || { echo "Missing argument after --target" >&2; exit 2; }
        build_target "$1"
        ;;
      --target=*)
        build_target "${1#--target=}"
        ;;
      all-linux|cross)
        build_all_linux
        ;;
      *)
        build_target "$1"
        ;;
    esac
    shift
  done
}

do_targets() {
  cur=$(host_target)
  echo "Host platform (default for './make.sh native'): $cur"
  if g=$(find_graal); then
    echo "Local GraalVM: $g"
  else
    echo "Local GraalVM: not found (run './make.sh download' or set GRAALVM_HOME)"
  fi
  if rt=$(find_container_rt); then
    echo "Container runtime: $rt"
  else
    echo "Container runtime: not found (install docker.io or podman for static/compat/arm64 builds)"
  fi
  cat <<'EOF'

Targets:
  host                        Host OS/arch -> ./antform (or ./antform.exe)
  linux-amd64                 Linux x86_64 (glibc)
  linux-amd64-mostly-static   Linux x86_64 (static libs + dynamic libc)
  linux-amd64-compat          Linux x86_64 (glibc 2.28 via OL8 container)
  linux-amd64-static          Linux x86_64 (fully static musl)
  linux-arm64                 Linux ARM64/AArch64 (via QEMU container if on x86_64)
  all-linux                   All Linux targets supported on this host
  windows-amd64               Windows x86_64 (requires Windows host / CI)
  macos-arm64                 macOS Apple Silicon (requires macOS host / CI)
  macos-amd64                 macOS Intel (requires macOS host / CI)
EOF
}

cmd="${1:-jar}"
[ "$#" -gt 0 ] && shift

case "$cmd" in
  download) do_download ;;
  jar)      do_jar ;;
  native)   do_native "$@" ;;
  targets)  do_targets ;;
  run)      exec java -jar "$APP.jar" "$@" ;;
  all)      find_graal >/dev/null || do_download; do_jar; do_native host ;;
  clean)    rm -rf build "$DIST_DIR" "$APP.jar" "$APP" "$APP.exe" ;;
  *)        sed -n '2,28p' "$0"; exit 2 ;;
esac
