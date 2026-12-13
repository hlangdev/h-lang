#!/usr/bin/env sh
# Rebuild the H runtime, compiler, and developer tools using an existing `hlc`
# binary.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
HOST_OS="$(uname -s)"
if [ "$HOST_OS" = "Darwin" ] || [ "$HOST_OS" = "FreeBSD" ]; then
  CC="${CC:-clang}"
else
  CC="${CC:-gcc}"
fi
OUT_DIR="${OUT_DIR:-$REPO_ROOT/build-self}"
NO_LLVM="${NO_LLVM:-0}"

list_dyn_deps() {
  if [ "$HOST_OS" = "Darwin" ]; then
    otool -L "$1"
  else
    ldd "$1"
  fi
}

link_relocatable_obj() {
  out_o="$1"
  shift
  if [ "$HOST_OS" = "Darwin" ]; then
    ld -r "$@" -o "$out_o"
  else
    "$CC" -r -nostdlib "$@" -o "$out_o"
  fi
}

for arg in "$@"; do
  case "$arg" in
    --no-llvm) NO_LLVM=1 ;;
  esac
done

if [ -n "${HLC:-}" ]; then
  SEED_HLC="$HLC"
elif [ -x "$REPO_ROOT/build/bin/hlc" ]; then
  SEED_HLC="$REPO_ROOT/build/bin/hlc"
elif command -v hlc >/dev/null 2>&1; then
  SEED_HLC="$(command -v hlc)"
else
  echo "error: no existing hlc binary found (set HLC=/path/to/hlc or bootstrap once with './scripts/bootstrap.sh')" >&2
  exit 1
fi

LLVM_CFG=""
if [ "$NO_LLVM" != "1" ]; then
  for cand in llvm-config-23 llvm-config-22 llvm-config-21 llvm-config-20 llvm-config-19 llvm-config23 llvm-config22 llvm-config21 llvm-config20 llvm-config19 llvm-config \
    /opt/homebrew/opt/llvm/bin/llvm-config /opt/homebrew/opt/llvm@20/bin/llvm-config /opt/homebrew/opt/llvm@19/bin/llvm-config \
    /usr/local/opt/llvm/bin/llvm-config /usr/local/bin/llvm-config23 /usr/local/bin/llvm-config22 /usr/local/bin/llvm-config21 /usr/local/bin/llvm-config20 /usr/local/bin/llvm-config19; do
    if command -v "$cand" >/dev/null 2>&1 || [ -x "$cand" ]; then
      LLVM_CFG="$cand"
      break
    fi
  done
  if [ -z "$LLVM_CFG" ]; then
    echo "note: llvm-config not found; falling back to NO_LLVM=1 (C backend)" >&2
    NO_LLVM=1
  fi
fi

mkdir -p "$OUT_DIR/bin" "$OUT_DIR/lib"
cd "$REPO_ROOT"

if [ "$NO_LLVM" = "1" ]; then
  echo "Building runtime (no-LLVM C11 mode) with $SEED_HLC..."
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_runtime.c -o "$OUT_DIR/lib/hl_runtime_core.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_os.c -o "$OUT_DIR/lib/hl_os.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_tls.c -o "$OUT_DIR/lib/hl_tls.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_ffi.c -o "$OUT_DIR/lib/hl_ffi.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_nogc_rt.c -o "$OUT_DIR/lib/hl_nogc_rt.o"
  link_relocatable_obj "$OUT_DIR/lib/libhl_runtime_h.o" "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o"
  rm -f "$OUT_DIR/lib/libhl_runtime_nogc.a"
  ar rcs "$OUT_DIR/lib/libhl_runtime_nogc.a" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"
  rm -f "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"

  echo "Building zero-LLVM self-hosted compiler (C backend)..."
  "$SEED_HLC" --cfg no_llvm --backend c compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlc"
  "$OUT_DIR/bin/hlc" --cfg no_llvm --backend c compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlc2"
  cmp "$OUT_DIR/bin/hlc" "$OUT_DIR/bin/hlc2"
  rm -f "$OUT_DIR/bin/hlc2"
  if list_dyn_deps "$OUT_DIR/bin/hlc" | grep -qi 'libLLVM'; then
    echo "error: zero-LLVM hlc unexpectedly links libLLVM" >&2
    exit 1
  fi
  if list_dyn_deps "$OUT_DIR/bin/hlc" | grep -q 'libgc\.'; then
    echo "error: zero-LLVM hlc unexpectedly links libgc" >&2
    exit 1
  fi
  echo "Zero-LLVM self-hosted build complete (zero LLVM, zero libgc): $OUT_DIR/bin/hlc"
  exit 0
fi

LLVM_VER="$("$LLVM_CFG" --version | cut -d. -f1)"
LLVM_LIBDIR="$("$LLVM_CFG" --libdir)"
if [ "$HOST_OS" = "Darwin" ] && [ -e "$LLVM_LIBDIR/libLLVM.dylib" ]; then
  LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_LIBDIR -lLLVM"
elif [ -e "$LLVM_LIBDIR/libLLVM-$LLVM_VER.so" ]; then
  LLVM_FLAGS="-lLLVM-$LLVM_VER"
  case "$LLVM_LIBDIR" in
    /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
    *) LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_LIBDIR $LLVM_FLAGS" ;;
  esac
elif [ -e "$LLVM_LIBDIR/libLLVM.so" ]; then
  LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_LIBDIR -lLLVM"
else
  LLVM_FLAGS="-lLLVM-$LLVM_VER"
  case "$LLVM_LIBDIR" in
    /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
    *) LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_LIBDIR $LLVM_FLAGS" ;;
  esac
fi

echo "Building H GC + runtime + POSIX OS + TLS + FFI with $SEED_HLC..."
"$SEED_HLC" -O3 -c runtime/hl_gc.hln -o "$OUT_DIR/lib/hl_gc.o"
"$SEED_HLC" -O3 -c runtime/hl_runtime.hln -o "$OUT_DIR/lib/hl_runtime_core.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_os.c -o "$OUT_DIR/lib/hl_os.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_tls.c -o "$OUT_DIR/lib/hl_tls.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_ffi.c -o "$OUT_DIR/lib/hl_ffi.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_nogc_rt.c -o "$OUT_DIR/lib/hl_nogc_rt.o"
link_relocatable_obj "$OUT_DIR/lib/libhl_runtime_h.o" "$OUT_DIR/lib/hl_gc.o" "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o"
rm -f "$OUT_DIR/lib/libhl_runtime_nogc.a"
ar rcs "$OUT_DIR/lib/libhl_runtime_nogc.a" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"
rm -f "$OUT_DIR/lib/hl_gc.o" "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"

echo "Building self-hosted compiler ($LLVM_FLAGS)..."
# shellcheck disable=SC2086
"$SEED_HLC" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/bin/hlc"

echo "Verifying bit-for-bit fixed-point..."
if [ "$HOST_OS" = "Darwin" ]; then
  # shellcheck disable=SC2086
  "$OUT_DIR/bin/hlc" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/bin/hlc2"
  "$OUT_DIR/bin/hlc" -c compiler/ -o "$OUT_DIR/bin/hlc1.o"
  "$OUT_DIR/bin/hlc2" -c compiler/ -o "$OUT_DIR/bin/hlc2.o"
  cmp "$OUT_DIR/bin/hlc1.o" "$OUT_DIR/bin/hlc2.o"
  rm -f "$OUT_DIR/bin/hlc2" "$OUT_DIR/bin/hlc1.o" "$OUT_DIR/bin/hlc2.o"
else
  # shellcheck disable=SC2086
  "$OUT_DIR/bin/hlc" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/bin/hlc2"
  cmp "$OUT_DIR/bin/hlc" "$OUT_DIR/bin/hlc2"
  rm -f "$OUT_DIR/bin/hlc2"
fi

if list_dyn_deps "$OUT_DIR/bin/hlc" | grep -q 'libgc\.'; then
  echo "error: self-hosted hlc unexpectedly links libgc" >&2
  exit 1
fi

echo "Building pure-H developer tools and apps..."
"$OUT_DIR/bin/hlc" tools/hlfmt.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlfmt"
"$OUT_DIR/bin/hlc" tools/hl_lsp.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-lsp"
"$OUT_DIR/bin/hlc" tools/hlpkg.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlpkg"
"$OUT_DIR/bin/hlc" tools/hl_bindgen_cpp.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-bindgen-cpp"
"$OUT_DIR/bin/hlc" tools/hl_bindgen_v.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-bindgen-v"
"$OUT_DIR/bin/hlc" build apps/hlcheck --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlcheck"
"$OUT_DIR/bin/hlc" build apps/hlrun --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlrun"

echo "Running pure-H test suites..."
"$OUT_DIR/bin/hlc" test tests/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o"
"$OUT_DIR/bin/hlc" test apps/hlcheck/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o"
"$OUT_DIR/bin/hlc" test apps/hlrun/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o"
"$OUT_DIR/bin/hlrun" "$OUT_DIR/bin" hlcheck -- compiler/ std/ tools/ apps/hlcheck/ apps/hlrun/ examples/ tests/

echo "Self-hosted build complete: $OUT_DIR/bin/{hlc,hlfmt,hl-lsp,hlpkg,hl-bindgen-cpp,hl-bindgen-v,hlcheck,hlrun}"
