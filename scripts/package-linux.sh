#!/usr/bin/env sh
# Package a standalone Linux (x86_64 or aarch64) release tarball of the H toolchain.
# Set LLVM_STATIC=1 (recommended on Ubuntu/Debian CI) to link LLVM statically into hlc.
set -eu

VERSION="${1:-0.5.5}"
OUT_DIR="${2:-dist}"
LLVM_STATIC="${LLVM_STATIC:-0}"
HOST_ARCH="$(uname -m)"
case "$HOST_ARCH" in
  arm64) HOST_ARCH="aarch64" ;;
esac
ARCH="${ARCH:-$HOST_ARCH}"

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="${BUILD_DIR:-$REPO_ROOT/build}"

case "$OUT_DIR" in
  /*) ;;
  *) OUT_DIR="$REPO_ROOT/$OUT_DIR" ;;
esac

if [ ! -x "$BUILD_DIR/bin/hlc" ] || [ ! -f "$BUILD_DIR/lib/libhl_runtime_h.o" ]; then
  echo "error: build artifacts missing in $BUILD_DIR (run 'make bootstrap' first)" >&2
  exit 1
fi

PKG_NAME="h-${VERSION}-linux-${ARCH}"
STAGE_ROOT="$(mktemp -d)"
trap 'rm -rf "$STAGE_ROOT"' EXIT
PKG_DIR="$STAGE_ROOT/$PKG_NAME"

"$REPO_ROOT/scripts/install.sh" --prefix="$PKG_DIR" --no-build

LLVM_VER_STR=""
if [ "$LLVM_STATIC" = "1" ]; then
  LLVM_CFG=""
  for cand in llvm-config-23 llvm-config-22 llvm-config-21 llvm-config-20 llvm-config-19 llvm-config-18 llvm-config-17 llvm-config-16 llvm-config-15 llvm-config; do
    if command -v "$cand" >/dev/null 2>&1; then
      cand_major="$("$cand" --version 2>/dev/null | cut -d. -f1)"
      cand_libdir="$("$cand" --libdir 2>/dev/null || true)"
      if [ -n "$cand_major" ] && [ "$cand_major" -ge 15 ] 2>/dev/null && [ -f "$cand_libdir/libLLVMCore.a" ]; then
        LLVM_CFG="$cand"
        break
      fi
    fi
  done
  if [ -z "$LLVM_CFG" ]; then
    echo "error: LLVM 15+ llvm-config with static libraries (libLLVMCore.a) not found for LLVM_STATIC=1" >&2
    exit 1
  fi

  LLVM_VER_STR="$("$LLVM_CFG" --version)"
  LLVM_MAJOR="$(printf '%s' "$LLVM_VER_STR" | sed 's/^\([0-9][0-9]*\).*/\1/')"
  echo "=== Linking hlc statically against LLVM ($LLVM_VER_STR) ==="
  HLC_OBJ="$STAGE_ROOT/hlc_release.o"
  "$BUILD_DIR/bin/hlc" -c -O2 "$REPO_ROOT/compiler/" -o "$HLC_OBJ"
  LLVM_LDFLAGS="$("$LLVM_CFG" --link-static --ldflags)"
  LLVM_LIBS="$("$LLVM_CFG" --link-static --libs x86 aarch64 arm webassembly core passes analysis target mc bitwriter)"
  LLVM_SYSLIBS="$("$LLVM_CFG" --link-static --system-libs)"
  LLVM_EXPORTS="-rdynamic"
  if [ -n "$LLVM_MAJOR" ] && [ "$LLVM_MAJOR" -ge 19 ] 2>/dev/null; then
    LLVM_EXPORTS="$LLVM_EXPORTS -Wl,-u,LLVMDIBuilderInsertDeclareRecordAtEnd"
  else
    LLVM_EXPORTS="$LLVM_EXPORTS -Wl,-u,LLVMDIBuilderInsertDeclareAtEnd"
    if [ -n "$LLVM_MAJOR" ] && [ "$LLVM_MAJOR" -le 16 ] 2>/dev/null; then
      LLVM_EXPORTS="$LLVM_EXPORTS -Wl,-u,LLVMContextSetOpaquePointers"
    fi
  fi
  # shellcheck disable=SC2086
  g++ "$HLC_OBJ" "$BUILD_DIR/lib/libhl_runtime_h.o" \
    $LLVM_LDFLAGS \
    -Wl,--start-group $LLVM_LIBS -Wl,--end-group \
    $LLVM_SYSLIBS $LLVM_EXPORTS -lm -lpthread -ldl \
    -o "$PKG_DIR/bin/hlc"

  if ldd "$PKG_DIR/bin/hlc" | grep -qi 'libLLVM'; then
    echo "error: statically linked hlc still depends on libLLVM" >&2
    ldd "$PKG_DIR/bin/hlc" >&2
    exit 1
  fi
fi

if command -v strip >/dev/null 2>&1; then
  strip --strip-unneeded \
    "$PKG_DIR/bin/hlc" \
    "$PKG_DIR/bin/hlfmt" \
    "$PKG_DIR/bin/hl-lsp" \
    "$PKG_DIR/bin/hlproj" \
    "$PKG_DIR/bin/hlpkg" \
    "$PKG_DIR/bin/hl-bindgen-cpp" \
    "$PKG_DIR/bin/hl-bindgen-v" \
    "$PKG_DIR/bin/hlcheck" \
    "$PKG_DIR/bin/hlrun"
fi

for bin in "$PKG_DIR/bin/"*; do
  if ldd "$bin" | grep -q 'libgc\.so'; then
    echo "error: $bin unexpectedly links libgc.so" >&2
    exit 1
  fi
done

cp "$REPO_ROOT/LICENSE" "$PKG_DIR/LICENSE"
cp "$REPO_ROOT/THIRD_PARTY_NOTICES.txt" "$PKG_DIR/THIRD_PARTY_NOTICES.txt"
cp "$REPO_ROOT/README.md" "$PKG_DIR/README.md"

SBOM_LLVM_MODE="dynamic"
[ "$LLVM_STATIC" = "1" ] && SBOM_LLVM_MODE="static"
"$REPO_ROOT/scripts/generate-sbom.sh" \
  --root "$REPO_ROOT" \
  --bin-dir "$PKG_DIR/bin" \
  --lib-dir "$PKG_DIR/share/h" \
  --std-dir "$PKG_DIR/share/h/std" \
  --lib-subpath "share/h" \
  --std-subpath "share/h/std" \
  --out-dir "$PKG_DIR/share/doc/h/sbom" \
  --version "$VERSION" \
  --target "linux-${ARCH}" \
  --prefix "$PKG_NAME" \
  --llvm-mode "$SBOM_LLVM_MODE" \
  ${LLVM_VER_STR:+--llvm-version "$LLVM_VER_STR"}

mkdir -p "$OUT_DIR"
TARBALL="$OUT_DIR/${PKG_NAME}.tar.gz"
tar -C "$STAGE_ROOT" -czf "$TARBALL" "$PKG_NAME"

# Smoke-test extracted archive from an isolated directory outside the repo
TEST_ROOT="$(mktemp -d)"
trap 'rm -rf "$STAGE_ROOT" "$TEST_ROOT"' EXIT
tar -C "$TEST_ROOT" -xzf "$TARBALL"
cat << 'EOF' > "$TEST_ROOT/smoke.hln"
import json

def main() -> I32
  v = json.j_obj([JsonField.new("ok", json.j_bool(true))])
  puts(json.stringify(v))
  0
end
EOF

SMOKE_OUT="$(cd "$TEST_ROOT" && "$TEST_ROOT/$PKG_NAME/bin/hlc" run "$TEST_ROOT/smoke.hln")"
if [ "$SMOKE_OUT" != '{"ok":true}' ]; then
  echo "error: release tarball smoke test got '$SMOKE_OUT'" >&2
  exit 1
fi
"$TEST_ROOT/$PKG_NAME/bin/hlfmt" --check "$TEST_ROOT/smoke.hln"
"$TEST_ROOT/$PKG_NAME/bin/hlcheck" "$TEST_ROOT/smoke.hln" >/dev/null
"$TEST_ROOT/$PKG_NAME/bin/hlpkg" --version >/dev/null
"$TEST_ROOT/$PKG_NAME/bin/hlproj" check "$TEST_ROOT/smoke.hln" >/dev/null

(cd "$OUT_DIR" && sha256sum "${PKG_NAME}.tar.gz" > "SHA256SUMS-linux-${ARCH}.txt")
cp "$OUT_DIR/SHA256SUMS-linux-${ARCH}.txt" "$OUT_DIR/SHA256SUMS.txt"
if command -v sha384sum >/dev/null 2>&1; then
  (cd "$OUT_DIR" && sha384sum "${PKG_NAME}.tar.gz" > "SHA384SUMS-linux-${ARCH}.txt")
  cp "$OUT_DIR/SHA384SUMS-linux-${ARCH}.txt" "$OUT_DIR/SHA384SUMS.txt"
fi
if command -v sha512sum >/dev/null 2>&1; then
  (cd "$OUT_DIR" && sha512sum "${PKG_NAME}.tar.gz" > "SHA512SUMS-linux-${ARCH}.txt")
  cp "$OUT_DIR/SHA512SUMS-linux-${ARCH}.txt" "$OUT_DIR/SHA512SUMS.txt"
fi
echo "Packaged and verified: $TARBALL"
ls -lh "$TARBALL"
ldd "$TEST_ROOT/$PKG_NAME/bin/hlc"
