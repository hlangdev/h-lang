#!/usr/bin/env sh
set -eu

PREFIX="${PREFIX:-$HOME/.local}"
NO_BUILD=0

for arg in "$@"; do
  case "$arg" in
    --no-build) NO_BUILD=1 ;;
    --prefix=*) PREFIX="${arg#--prefix=}" ;;
    -h|--help)
      echo "Usage: ./scripts/install.sh [--prefix=<dir>] [--no-build]"
      echo "Default prefix: \$HOME/.local"
      exit 0
      ;;
  esac
done

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"

print_banner() {
  [ -t 1 ] || return 0
  [ -z "${NO_COLOR:-}" ] || return 0
  printf '\n'
  printf '  \033[38;2;230;36;41m▄██▄      ▄██▄\033[0m\n'
  printf '  \033[38;2;230;36;41m████      ████\033[0m   \033[1mH Programming Language\033[0m\n'
  printf '  \033[38;2;230;36;41m████      ████\033[0m   \033[2m──────────────────────\033[0m\n'
  printf '  \033[38;2;230;36;41m████ ▄▄██ ████\033[0m   Static typing, nil safety, optional GC\n'
  printf '  \033[38;2;230;36;41m████ ██▀▀ ████\033[0m   LLVM · C11 · WebAssembly\n'
  printf '  \033[38;2;230;36;41m████      ████\033[0m\n'
  printf '  \033[38;2;230;36;41m████      ████\033[0m   \033[2mhttps://h-lang.dev\033[0m\n'
  printf '  \033[38;2;230;36;41m▀██▀      ▀██▀\033[0m\n'
  printf '\n'
}

print_banner

if [ "$NO_BUILD" -eq 0 ]; then
  if [ ! -x "$REPO_ROOT/build/bin/hlc" ] || [ ! -x "$REPO_ROOT/build/bin/hlfmt" ] || [ ! -x "$REPO_ROOT/build/bin/hl-lsp" ] || [ ! -x "$REPO_ROOT/build/bin/hlproj" ] || [ ! -x "$REPO_ROOT/build/bin/hlpkg" ] || [ ! -x "$REPO_ROOT/build/bin/hl-bindgen-cpp" ] || [ ! -x "$REPO_ROOT/build/bin/hl-bindgen-v" ] || [ ! -x "$REPO_ROOT/build/bin/hlcheck" ] || [ ! -x "$REPO_ROOT/build/bin/hlrun" ]; then
    echo "Building self-hosted H compiler, runtime, and tools from C bootstrap..."
    (cd "$REPO_ROOT" && ./scripts/bootstrap.sh)
  fi
fi

rm -rf "$PREFIX/share/h/std"
mkdir -p "$PREFIX/bin" "$PREFIX/share/h/std/interop" "$PREFIX/share/h/std/hash" "$PREFIX/share/h/std/crypto" "$PREFIX/share/h/std/compress" "$PREFIX/share/h/std/archive"

cp "$REPO_ROOT/build/bin/hlc" "$PREFIX/bin/hlc"
cp "$REPO_ROOT/build/bin/hlfmt" "$PREFIX/bin/hlfmt"
cp "$REPO_ROOT/build/bin/hl-lsp" "$PREFIX/bin/hl-lsp"
cp "$REPO_ROOT/build/bin/hlproj" "$PREFIX/bin/hlproj"
cp "$REPO_ROOT/build/bin/hlpkg" "$PREFIX/bin/hlpkg"
cp "$REPO_ROOT/build/bin/hl-bindgen-cpp" "$PREFIX/bin/hl-bindgen-cpp"
cp "$REPO_ROOT/build/bin/hl-bindgen-v" "$PREFIX/bin/hl-bindgen-v"
cp "$REPO_ROOT/build/bin/hlcheck" "$PREFIX/bin/hlcheck"
cp "$REPO_ROOT/build/bin/hlrun" "$PREFIX/bin/hlrun"
chmod +x "$PREFIX/bin/hlc" "$PREFIX/bin/hlfmt" "$PREFIX/bin/hl-lsp" "$PREFIX/bin/hlproj" "$PREFIX/bin/hlpkg" "$PREFIX/bin/hl-bindgen-cpp" "$PREFIX/bin/hl-bindgen-v" "$PREFIX/bin/hlcheck" "$PREFIX/bin/hlrun"

cp "$REPO_ROOT/build/lib/libhl_runtime_h.o" "$PREFIX/share/h/libhl_runtime_h.o"
if [ -f "$REPO_ROOT/build/lib/libhl_runtime_nogc.a" ]; then
  cp "$REPO_ROOT/build/lib/libhl_runtime_nogc.a" "$PREFIX/share/h/libhl_runtime_nogc.a"
fi
cp "$REPO_ROOT"/std/*.hln "$PREFIX/share/h/std/"
cp "$REPO_ROOT"/std/interop/*.hln "$PREFIX/share/h/std/interop/"
if [ -d "$REPO_ROOT/std/hash" ]; then
  cp "$REPO_ROOT"/std/hash/*.hln "$PREFIX/share/h/std/hash/"
fi
if [ -d "$REPO_ROOT/std/crypto" ]; then
  cp "$REPO_ROOT"/std/crypto/*.hln "$PREFIX/share/h/std/crypto/"
fi
if [ -d "$REPO_ROOT/std/compress" ]; then
  cp "$REPO_ROOT"/std/compress/*.hln "$PREFIX/share/h/std/compress/"
fi
if [ -d "$REPO_ROOT/std/archive" ]; then
  cp "$REPO_ROOT"/std/archive/*.hln "$PREFIX/share/h/std/archive/"
fi
if [ -d "$REPO_ROOT/man" ]; then
  for sec in 1 3 7; do
    if [ -d "$REPO_ROOT/man/man$sec" ]; then
      mkdir -p "$PREFIX/share/man/man$sec"
      for mf in "$REPO_ROOT/man/man$sec"/*."$sec"; do
        [ -f "$mf" ] && cp "$mf" "$PREFIX/share/man/man$sec/"
      done
    fi
  done
fi

echo "Installed H toolchain to $PREFIX:"
echo "  Binaries : $PREFIX/bin/{hlc,hlfmt,hl-lsp,hlproj,hlpkg,hl-bindgen-cpp,hl-bindgen-v,hlcheck,hlrun}"
echo "  Stdlib   : $PREFIX/share/h/std/"
echo "  Runtime  : $PREFIX/share/h/libhl_runtime_h.o"
echo "  Manpages : $PREFIX/share/man/man{1,3,7}/"
echo ""
echo "Ensure $PREFIX/bin is in your PATH, then run: hlc run <file.hln>"
