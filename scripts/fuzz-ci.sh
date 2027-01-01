#!/usr/bin/env sh
# Build and run a bounded libFuzzer + ASan + UBSan pass against H's front-end.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
HLC="${HLC:-$REPO_ROOT/build/bin/hlc}"
RUNTIME_OBJ="${RUNTIME_OBJ:-$REPO_ROOT/build/lib/libhl_runtime_h.o}"
WORK_DIR="${WORK_DIR:-$(mktemp -d "${TMPDIR:-/tmp}/hl_fuzz_ci.XXXXXX")}"
ARTIFACT_DIR="${ARTIFACT_DIR:-$WORK_DIR/artifacts}"
MAX_TIME="${MAX_TIME:-180}"
CLANG_BIN="${CLANG:-}"

cleanup() {
  if [ -z "${KEEP_WORK_DIR:-}" ]; then
    rm -rf "$WORK_DIR"
  fi
}
trap cleanup EXIT

if [ -z "$CLANG_BIN" ] && [ -x "$HLC" ]; then
  LLVM_VER=""
  if command -v ldd >/dev/null 2>&1; then
    LLVM_VER="$(ldd "$HLC" 2>/dev/null | sed -n 's/.*libLLVM-\([0-9][0-9]*\)\.so.*/\1/p; s/.*libLLVM\.so\.\([0-9][0-9]*\).*/\1/p' | head -n 1 || true)"
  elif command -v otool >/dev/null 2>&1; then
    LLVM_VER="$(otool -L "$HLC" 2>/dev/null | sed -n 's/.*libLLVM\.\([0-9][0-9]*\)\.dylib.*/\1/p' | head -n 1 || true)"
  fi
  if [ -n "$LLVM_VER" ] && command -v "clang-$LLVM_VER" >/dev/null 2>&1; then
    CLANG_BIN="clang-$LLVM_VER"
  fi
fi

if [ -z "$CLANG_BIN" ]; then
  for cand in clang-22 clang-21 clang-20 clang-19 clang-18 clang-17 clang; do
    if command -v "$cand" >/dev/null 2>&1; then
      CLANG_BIN="$cand"
      break
    fi
  done
fi

if [ -z "$CLANG_BIN" ]; then
  echo "fuzz-ci: no clang compiler found" >&2
  exit 1
fi

if [ ! -x "$HLC" ]; then
  echo "fuzz-ci: hlc not found at $HLC (run 'make bootstrap' first)" >&2
  exit 1
fi

mkdir -p "$WORK_DIR" "$WORK_DIR/corpus" "$ARTIFACT_DIR"
cp -r "$REPO_ROOT/tests/fuzz/corpus/." "$WORK_DIR/corpus/"

echo "fuzz-ci: using $CLANG_BIN, hlc=$HLC, max_time=${MAX_TIME}s"
"$HLC" --emit-llvm -O1 "$REPO_ROOT/tests/fuzz/hlc_fuzz.hln" -o "$WORK_DIR/hlc_fuzz.ll"

"$CLANG_BIN" -O1 -g -fsanitize=fuzzer,address,undefined -fno-omit-frame-pointer \
  -Wno-override-module \
  "$WORK_DIR/hlc_fuzz.ll" \
  "$REPO_ROOT/tests/fuzz/driver.c" \
  "$RUNTIME_OBJ" \
  -lm -lpthread -ldl \
  -o "$WORK_DIR/hlc_fuzz"

ASAN_OPTIONS="${ASAN_OPTIONS:-detect_leaks=0:halt_on_error=1:abort_on_error=1}" \
UBSAN_OPTIONS="${UBSAN_OPTIONS:-print_stacktrace=1:halt_on_error=1}" \
  "$WORK_DIR/hlc_fuzz" \
  "$WORK_DIR/corpus" \
  -max_total_time="$MAX_TIME" \
  -max_len=16384 \
  -artifact_prefix="$ARTIFACT_DIR/" \
  -print_final_stats=1
