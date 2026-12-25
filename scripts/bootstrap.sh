#!/usr/bin/env sh
# Cold-start build of the H compiler, standalone H runtime, and pure-H tools
# from bootstrap/hlc_seed.c.gz (with LLVM 14+) or bootstrap/hlc_seed_nollvm.c.gz
# (NO_LLVM=1 or when llvm-config is absent, using only a C11 compiler).
# Zero Boehm libgc required.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
OUT_DIR="${OUT_DIR:-$REPO_ROOT/build}"
HOST_OS="$(uname -s)"
if [ "$HOST_OS" = "Darwin" ] || [ "$HOST_OS" = "FreeBSD" ]; then
  CC="${CC:-clang}"
else
  CC="${CC:-gcc}"
fi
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

LLVM_CFG=""
if [ "$NO_LLVM" != "1" ]; then
  if [ -n "${LLVM_CONFIG:-}" ] && { command -v "$LLVM_CONFIG" >/dev/null 2>&1 || [ -x "$LLVM_CONFIG" ]; }; then
    LLVM_CFG="$LLVM_CONFIG"
  else
    for cand in llvm-config-23 llvm-config-22 llvm-config-21 llvm-config-20 llvm-config-19 \
      llvm-config-18 llvm-config-17 llvm-config-16 llvm-config-15 llvm-config-14 \
      llvm-config23 llvm-config22 llvm-config21 llvm-config20 llvm-config19 \
      llvm-config18 llvm-config17 llvm-config16 llvm-config15 llvm-config14 llvm-config \
      /opt/homebrew/opt/llvm/bin/llvm-config /opt/homebrew/opt/llvm@22/bin/llvm-config \
      /opt/homebrew/opt/llvm@21/bin/llvm-config /opt/homebrew/opt/llvm@20/bin/llvm-config \
      /opt/homebrew/opt/llvm@19/bin/llvm-config /opt/homebrew/opt/llvm@18/bin/llvm-config \
      /opt/homebrew/opt/llvm@17/bin/llvm-config /opt/homebrew/opt/llvm@16/bin/llvm-config \
      /opt/homebrew/opt/llvm@15/bin/llvm-config /opt/homebrew/opt/llvm@14/bin/llvm-config \
      /usr/local/opt/llvm/bin/llvm-config /usr/local/opt/llvm@20/bin/llvm-config \
      /usr/local/opt/llvm@19/bin/llvm-config /usr/local/opt/llvm@16/bin/llvm-config \
      /usr/local/bin/llvm-config23 /usr/local/bin/llvm-config22 /usr/local/bin/llvm-config21 \
      /usr/local/bin/llvm-config20 /usr/local/bin/llvm-config19 /usr/local/bin/llvm-config18 \
      /usr/local/bin/llvm-config17 /usr/local/bin/llvm-config16 /usr/local/bin/llvm-config15 \
      /usr/local/bin/llvm-config14; do
      if command -v "$cand" >/dev/null 2>&1 || [ -x "$cand" ]; then
        LLVM_CFG="$cand"
        break
      fi
    done
  fi
  if [ -z "$LLVM_CFG" ]; then
    echo "note: llvm-config not found; falling back to NO_LLVM=1 (C backend)" >&2
    NO_LLVM=1
  else
    LLVM_VER_CHK="$("$LLVM_CFG" --version | cut -d. -f1)"
    if [ "$LLVM_VER_CHK" -lt 14 ] 2>/dev/null; then
      echo "note: LLVM $LLVM_VER_CHK is older than LLVM 14; falling back to NO_LLVM=1 (C backend)" >&2
      NO_LLVM=1
    fi
  fi
fi

LLVM_FLAGS=""
if [ "$NO_LLVM" != "1" ]; then
  LLVM_VER="$("$LLVM_CFG" --version | cut -d. -f1)"
  LLVM_LIBDIR="$("$LLVM_CFG" --libdir)"
  LLVM_RP="${LLVM_RPATH:-$LLVM_LIBDIR}"
  if [ "$HOST_OS" = "Darwin" ] && [ -e "$LLVM_LIBDIR/libLLVM.dylib" ]; then
    LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_RP -lLLVM"
  elif [ -e "$LLVM_LIBDIR/libLLVM-$LLVM_VER.so" ]; then
    LLVM_FLAGS="-lLLVM-$LLVM_VER"
    case "$LLVM_LIBDIR" in
      /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
      *) LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_RP $LLVM_FLAGS" ;;
    esac
  elif [ -e "$LLVM_LIBDIR/libLLVM.so" ]; then
    LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_RP -lLLVM"
  else
    LLVM_FLAGS="-lLLVM-$LLVM_VER"
    case "$LLVM_LIBDIR" in
      /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
      *) LLVM_FLAGS="-L$LLVM_LIBDIR -Wl,-rpath,$LLVM_RP $LLVM_FLAGS" ;;
    esac
  fi
fi

mkdir -p "$OUT_DIR/seed" "$OUT_DIR/bin" "$OUT_DIR/lib"
cd "$REPO_ROOT"

if [ "$NO_LLVM" = "1" ]; then
  echo "=== 1. Compiling zero-LLVM C cold-start seed ($CC) ==="
  gzip -dc bootstrap/hlc_seed_nollvm.c.gz > "$OUT_DIR/seed/hlc_seed_nollvm.c"
  "$CC" -std=c11 -O1 -Iruntime \
    "$OUT_DIR/seed/hlc_seed_nollvm.c" runtime/hl_runtime.c runtime/hl_os.c runtime/hl_ffi.c runtime/hl_tls.c \
    -lm -lpthread -ldl \
    -o "$OUT_DIR/seed/hlc-seed"

  echo "=== 2. Building standalone runtime (no-LLVM C11 mode) ==="
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_runtime.c -o "$OUT_DIR/lib/hl_runtime_core.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_os.c -o "$OUT_DIR/lib/hl_os.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_tls.c -o "$OUT_DIR/lib/hl_tls.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_ffi.c -o "$OUT_DIR/lib/hl_ffi.o"
  "$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_nogc_rt.c -o "$OUT_DIR/lib/hl_nogc_rt.o"
  link_relocatable_obj "$OUT_DIR/lib/libhl_runtime_h.o" \
    "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o"
  rm -f "$OUT_DIR/lib/libhl_runtime_nogc.a"
  ar rcs "$OUT_DIR/lib/libhl_runtime_nogc.a" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"
  rm -f "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"

  echo "=== 3. Building self-hosted zero-LLVM compiler (C backend) ==="
  "$OUT_DIR/seed/hlc-seed" --cfg no_llvm --backend c compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlc"

  echo "=== 4. Verifying zero-LLVM self-hosting and C snapshot reproducibility ==="
  if [ "$HOST_OS" = "Darwin" ]; then
    # Apple Silicon ad-hoc Mach-O code signatures embed the output filename;
    # build Stage 2 under the same 'hlc' basename and compare emitted compiler objects.
    mkdir -p "$OUT_DIR/seed/stage2"
    "$OUT_DIR/bin/hlc" --cfg no_llvm --backend c compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/seed/stage2/hlc"
    "$OUT_DIR/bin/hlc" --cfg no_llvm --backend c -c compiler/ -o "$OUT_DIR/seed/hlc1.o"
    "$OUT_DIR/seed/stage2/hlc" --cfg no_llvm --backend c -c compiler/ -o "$OUT_DIR/seed/hlc2.o"
    cmp "$OUT_DIR/seed/hlc1.o" "$OUT_DIR/seed/hlc2.o"
    rm -rf "$OUT_DIR/seed/stage2" "$OUT_DIR/seed/hlc1.o" "$OUT_DIR/seed/hlc2.o"
  else
    "$OUT_DIR/bin/hlc" --cfg no_llvm --backend c compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/seed/hlc2"
    cmp "$OUT_DIR/bin/hlc" "$OUT_DIR/seed/hlc2"
    rm -f "$OUT_DIR/seed/hlc2"
  fi
  "$OUT_DIR/bin/hlc" --cfg no_llvm --emit-c compiler/ -o "$OUT_DIR/seed/hlc_seed_nollvm_check.c"
  cmp "$OUT_DIR/seed/hlc_seed_nollvm.c" "$OUT_DIR/seed/hlc_seed_nollvm_check.c"
  rm -f "$OUT_DIR/seed/hlc_seed_nollvm.c" "$OUT_DIR/seed/hlc_seed_nollvm_check.c"

  if list_dyn_deps "$OUT_DIR/bin/hlc" | grep -qi 'libLLVM'; then
    echo "error: zero-LLVM hlc unexpectedly links libLLVM" >&2
    exit 1
  fi
  if list_dyn_deps "$OUT_DIR/bin/hlc" | grep -q 'libgc\.'; then
    echo "error: zero-LLVM hlc unexpectedly links libgc" >&2
    exit 1
  fi

  echo "Cold-start zero-LLVM bootstrap complete (zero LLVM, zero libgc): $OUT_DIR/bin/hlc"
  exit 0
fi

echo "=== 1. Compiling C cold-start seed ($CC) ==="
gzip -dc bootstrap/hlc_seed.c.gz > "$OUT_DIR/seed/hlc_seed.c"
# shellcheck disable=SC2086
"$CC" -std=c11 -O1 -Iruntime \
  "$OUT_DIR/seed/hlc_seed.c" runtime/hl_runtime.c runtime/hl_os.c runtime/hl_ffi.c runtime/hl_tls.c \
  $LLVM_FLAGS -lm -lpthread -ldl \
  -o "$OUT_DIR/seed/hlc-seed"

echo "=== 2. Building standalone H GC + H runtime + POSIX OS + TLS + FFI ==="
"$OUT_DIR/seed/hlc-seed" -O3 -c runtime/hl_gc.hln -o "$OUT_DIR/lib/hl_gc.o"
"$OUT_DIR/seed/hlc-seed" -O3 -c runtime/hl_runtime.hln -o "$OUT_DIR/lib/hl_runtime_core.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_os.c -o "$OUT_DIR/lib/hl_os.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_tls.c -o "$OUT_DIR/lib/hl_tls.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_ffi.c -o "$OUT_DIR/lib/hl_ffi.o"
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -fPIC -ffunction-sections -fdata-sections -Iruntime -c runtime/hl_nogc_rt.c -o "$OUT_DIR/lib/hl_nogc_rt.o"
link_relocatable_obj "$OUT_DIR/lib/libhl_runtime_h.o" \
  "$OUT_DIR/lib/hl_gc.o" "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o"
rm -f "$OUT_DIR/lib/libhl_runtime_nogc.a"
ar rcs "$OUT_DIR/lib/libhl_runtime_nogc.a" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"
rm -f "$OUT_DIR/lib/hl_gc.o" "$OUT_DIR/lib/hl_runtime_core.o" "$OUT_DIR/lib/hl_os.o" "$OUT_DIR/lib/hl_tls.o" "$OUT_DIR/lib/hl_ffi.o" "$OUT_DIR/lib/hl_nogc_rt.o"

echo "=== 3. Building self-hosted compiler ($LLVM_FLAGS) ==="
# shellcheck disable=SC2086
"$OUT_DIR/seed/hlc-seed" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/bin/hlc"

echo "=== 4. Verifying two-stage fixed-point and C snapshot reproducibility ==="
if [ "$HOST_OS" = "Darwin" ]; then
  # Apple Silicon ad-hoc Mach-O code signatures embed the output filename;
  # verify bit-for-bit identical compiler object code across Stage 1 -> Stage 2 -> Stage 3.
  # shellcheck disable=SC2086
  "$OUT_DIR/bin/hlc" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/seed/hlc2"
  "$OUT_DIR/bin/hlc" -c compiler/ -o "$OUT_DIR/seed/hlc1.o"
  "$OUT_DIR/seed/hlc2" -c compiler/ -o "$OUT_DIR/seed/hlc2.o"
  cmp "$OUT_DIR/seed/hlc1.o" "$OUT_DIR/seed/hlc2.o"
  rm -f "$OUT_DIR/seed/hlc2" "$OUT_DIR/seed/hlc1.o" "$OUT_DIR/seed/hlc2.o"
else
  # shellcheck disable=SC2086
  "$OUT_DIR/bin/hlc" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/seed/hlc2"
  # shellcheck disable=SC2086
  "$OUT_DIR/seed/hlc2" compiler/ --runtime "$OUT_DIR/lib/libhl_runtime_h.o" $LLVM_FLAGS -o "$OUT_DIR/seed/hlc3"
  cmp "$OUT_DIR/bin/hlc" "$OUT_DIR/seed/hlc2"
  cmp "$OUT_DIR/seed/hlc2" "$OUT_DIR/seed/hlc3"
  rm -f "$OUT_DIR/seed/hlc2" "$OUT_DIR/seed/hlc3"
fi

"$OUT_DIR/bin/hlc" --emit-c compiler/ -o "$OUT_DIR/seed/hlc_seed_check.c"
cmp "$OUT_DIR/seed/hlc_seed.c" "$OUT_DIR/seed/hlc_seed_check.c"
rm -f "$OUT_DIR/seed/hlc_seed.c" "$OUT_DIR/seed/hlc_seed_check.c"

echo "=== 5. Building pure-H developer tools and apps ==="
"$OUT_DIR/bin/hlc" tools/hlfmt.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlfmt"
"$OUT_DIR/bin/hlc" tools/hl_lsp.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-lsp"
"$OUT_DIR/bin/hlc" tools/hlproj.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlproj"
"$OUT_DIR/bin/hlc" tools/hlpkg.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlpkg"
"$OUT_DIR/bin/hlc" tools/hl_bindgen_cpp.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-bindgen-cpp"
"$OUT_DIR/bin/hlc" tools/hl_bindgen_v.hln --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hl-bindgen-v"
"$OUT_DIR/bin/hlc" build apps/hlcheck --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlcheck"
"$OUT_DIR/bin/hlc" build apps/hlrun --runtime "$OUT_DIR/lib/libhl_runtime_h.o" -o "$OUT_DIR/bin/hlrun"

for bin in "$OUT_DIR/bin/hlc" "$OUT_DIR/bin/hlfmt" "$OUT_DIR/bin/hl-lsp" "$OUT_DIR/bin/hlproj" "$OUT_DIR/bin/hlpkg" "$OUT_DIR/bin/hl-bindgen-cpp" "$OUT_DIR/bin/hl-bindgen-v" "$OUT_DIR/bin/hlcheck" "$OUT_DIR/bin/hlrun"; do
  if list_dyn_deps "$bin" | grep -q 'libgc\.'; then
    echo "error: $bin unexpectedly links libgc" >&2
    exit 1
  fi
done
for bin in "$OUT_DIR/bin/hlfmt" "$OUT_DIR/bin/hl-lsp" "$OUT_DIR/bin/hlproj" "$OUT_DIR/bin/hlpkg" "$OUT_DIR/bin/hl-bindgen-cpp" "$OUT_DIR/bin/hl-bindgen-v" "$OUT_DIR/bin/hlcheck" "$OUT_DIR/bin/hlrun"; do
  if list_dyn_deps "$bin" | grep -qi 'libLLVM'; then
    echo "error: $bin unexpectedly links libLLVM" >&2
    exit 1
  fi
done

echo "Cold-start C bootstrap complete (zero libgc): $OUT_DIR/bin/{hlc,hlfmt,hl-lsp,hlproj,hlpkg,hl-bindgen-cpp,hl-bindgen-v,hlcheck,hlrun}"
