#!/usr/bin/env sh
# Generate CycloneDX 1.5 and SPDX 2.3 JSON SBOMs for built H toolchain artifacts.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
DEFAULT_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"

REPO_ROOT="$DEFAULT_ROOT"
BIN_DIR=""
LIB_DIR=""
STD_DIR=""
OUT_DIR=""
VERSION=""
TARGET=""
PREFIX=""
LLVM_VERSION=""
LLVM_MODE="auto"
ZSTD_STATIC=0
XML2_STATIC=0
LIB_SUBPATH="lib"
STD_SUBPATH="std"
QUIET=0

usage() {
  cat << 'EOF'
Usage: ./scripts/generate-sbom.sh [options]

Options:
  --root <dir>          Repository root (default: inferred from script location)
  --bin-dir <dir>       Built binaries directory (default: <root>/build/bin)
  --lib-dir <dir>       Built runtime library directory (default: <root>/build/lib)
  --std-dir <dir>       Standard library directory (default: <root>/std)
  --lib-subpath <path>  Relative library path recorded in SBOM (default: lib)
  --std-subpath <path>  Relative stdlib path recorded in SBOM (default: std)
  --out-dir <dir>       Output directory for SBOM files (default: <root>/build/sbom)
  --version <ver>       Toolchain version (default: inferred from compiler/cert.hln)
  --target <os-arch>    Target slug (e.g. linux-x86_64, freebsd-x86_64, macos-arm64)
  --prefix <name>       Output file base name (default: h-<version>-<target>)
  --llvm-version <ver>  Explicit LLVM version string, or "none"
  --llvm-mode <mode>    LLVM linkage mode: auto, static, dynamic, or none
  --zstd-static <0|1>   Record statically linked zstd dependency (default: 0)
  --xml2-static <0|1>   Record statically linked libxml2 dependency (default: 0)
  --quiet               Suppress summary stdout output
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --root=*) REPO_ROOT="${1#--root=}" ;;
    --root) shift; REPO_ROOT="$1" ;;
    --bin-dir=*) BIN_DIR="${1#--bin-dir=}" ;;
    --bin-dir) shift; BIN_DIR="$1" ;;
    --lib-dir=*) LIB_DIR="${1#--lib-dir=}" ;;
    --lib-dir) shift; LIB_DIR="$1" ;;
    --std-dir=*) STD_DIR="${1#--std-dir=}" ;;
    --std-dir) shift; STD_DIR="$1" ;;
    --lib-subpath=*) LIB_SUBPATH="${1#--lib-subpath=}" ;;
    --lib-subpath) shift; LIB_SUBPATH="$1" ;;
    --std-subpath=*) STD_SUBPATH="${1#--std-subpath=}" ;;
    --std-subpath) shift; STD_SUBPATH="$1" ;;
    --out-dir=*) OUT_DIR="${1#--out-dir=}" ;;
    --out-dir) shift; OUT_DIR="$1" ;;
    --version=*) VERSION="${1#--version=}" ;;
    --version) shift; VERSION="$1" ;;
    --target=*) TARGET="${1#--target=}" ;;
    --target) shift; TARGET="$1" ;;
    --prefix=*) PREFIX="${1#--prefix=}" ;;
    --prefix) shift; PREFIX="$1" ;;
    --llvm-version=*) LLVM_VERSION="${1#--llvm-version=}" ;;
    --llvm-version) shift; LLVM_VERSION="$1" ;;
    --llvm-mode=*) LLVM_MODE="${1#--llvm-mode=}" ;;
    --llvm-mode) shift; LLVM_MODE="$1" ;;
    --zstd-static=*) ZSTD_STATIC="${1#--zstd-static=}" ;;
    --zstd-static) shift; ZSTD_STATIC="$1" ;;
    --xml2-static=*) XML2_STATIC="${1#--xml2-static=}" ;;
    --xml2-static) shift; XML2_STATIC="$1" ;;
    --quiet) QUIET=1 ;;
    -h|--help) usage; exit 0 ;;
    *)
      echo "error: unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
  shift
done

[ -n "$BIN_DIR" ] || BIN_DIR="$REPO_ROOT/build/bin"
[ -n "$LIB_DIR" ] || LIB_DIR="$REPO_ROOT/build/lib"
[ -n "$STD_DIR" ] || STD_DIR="$REPO_ROOT/std"
[ -n "$OUT_DIR" ] || OUT_DIR="$REPO_ROOT/build/sbom"

if [ -z "$VERSION" ] && [ -f "$REPO_ROOT/compiler/cert.hln" ]; then
  VERSION="$(sed -n 's/^[[:space:]]*"\([0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*[^"]*\)"[[:space:]]*$/\1/p' "$REPO_ROOT/compiler/cert.hln" | head -n 1)"
fi
[ -n "$VERSION" ] || VERSION="0.5.2"

if [ -z "$TARGET" ]; then
  UNAME_S="$(uname -s | tr '[:upper:]' '[:lower:]')"
  UNAME_M="$(uname -m)"
  case "$UNAME_S" in
    darwin) OS_SLUG="macos" ;;
    mingw*|msys*|cygwin*) OS_SLUG="windows" ;;
    *) OS_SLUG="$UNAME_S" ;;
  esac
  case "$UNAME_M" in
    arm64) ARCH_SLUG="arm64" ;;
    amd64) ARCH_SLUG="x86_64" ;;
    *) ARCH_SLUG="$UNAME_M" ;;
  esac
  if [ "$OS_SLUG" = "linux" ] && [ "$ARCH_SLUG" = "arm64" ]; then
    ARCH_SLUG="aarch64"
  fi
  TARGET="${OS_SLUG}-${ARCH_SLUG}"
fi

case "$TARGET" in
  *-*)
    TARGET_OS="${TARGET%%-*}"
    TARGET_ARCH="${TARGET#*-}"
    ;;
  *)
    TARGET_OS="$TARGET"
    TARGET_ARCH="unknown"
    ;;
esac

[ -n "$PREFIX" ] || PREFIX="h-${VERSION}-${TARGET}"

sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  elif command -v sha256 >/dev/null 2>&1; then
    sha256 -q "$1"
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 "$1" | awk '{print $NF}'
  else
    echo "error: no sha256 tool found (tried sha256sum, shasum, sha256, openssl)" >&2
    exit 1
  fi
}

sha256_stdin() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 | awk '{print $1}'
  elif command -v sha256 >/dev/null 2>&1; then
    sha256 -q
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 | awk '{print $NF}'
  else
    echo "error: no sha256 tool found" >&2
    exit 1
  fi
}

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g' | tr '\n\r\t' '   '
}

iso_timestamp() {
  if [ -n "${SOURCE_DATE_EPOCH:-}" ]; then
    if date -u -d "@$SOURCE_DATE_EPOCH" +%Y-%m-%dT%H:%M:%SZ >/dev/null 2>&1; then
      date -u -d "@$SOURCE_DATE_EPOCH" +%Y-%m-%dT%H:%M:%SZ
      return
    fi
    if date -u -r "$SOURCE_DATE_EPOCH" +%Y-%m-%dT%H:%M:%SZ >/dev/null 2>&1; then
      date -u -r "$SOURCE_DATE_EPOCH" +%Y-%m-%dT%H:%M:%SZ
      return
    fi
  fi
  date -u +%Y-%m-%dT%H:%M:%SZ
}

if [ "$LLVM_MODE" = "none" ] || [ "$LLVM_VERSION" = "none" ]; then
  LLVM_MODE="none"
  LLVM_VERSION=""
else
  if [ "$LLVM_MODE" = "auto" ]; then
    if [ "${LLVM_STATIC:-0}" = "1" ]; then
      LLVM_MODE="static"
    elif [ -f "$BIN_DIR/LLVM-C.dll" ]; then
      LLVM_MODE="dynamic"
    elif [ -x "$BIN_DIR/hlc" ] && command -v ldd >/dev/null 2>&1 && ldd "$BIN_DIR/hlc" 2>/dev/null | grep -qi 'libLLVM'; then
      LLVM_MODE="dynamic"
    elif [ -x "$BIN_DIR/hlc" ] && command -v otool >/dev/null 2>&1 && otool -L "$BIN_DIR/hlc" 2>/dev/null | grep -qi 'libLLVM'; then
      LLVM_MODE="dynamic"
    elif [ -x "$BIN_DIR/hlc" ]; then
      LLVM_MODE="static"
    else
      LLVM_MODE="dynamic"
    fi
  fi

  if [ -z "$LLVM_VERSION" ]; then
    LLVM_CFG=""
    for cand in llvm-config-23 llvm-config-22 llvm-config-21 llvm-config-20 llvm-config-19 \
      llvm-config-18 llvm-config-17 llvm-config-16 llvm-config-15 llvm-config-14 \
      llvm-config23 llvm-config22 llvm-config21 llvm-config20 llvm-config19 \
      llvm-config18 llvm-config17 llvm-config16 llvm-config15 llvm-config14 \
      /usr/local/bin/llvm-config23 /usr/local/bin/llvm-config22 /usr/local/bin/llvm-config21 \
      /usr/local/bin/llvm-config20 /usr/local/bin/llvm-config19 /usr/local/bin/llvm-config18 \
      /opt/homebrew/opt/llvm/bin/llvm-config llvm-config; do
      if command -v "$cand" >/dev/null 2>&1 || [ -x "$cand" ]; then
        LLVM_CFG="$cand"
        break
      fi
    done
    if [ -n "$LLVM_CFG" ]; then
      LLVM_VERSION="$("$LLVM_CFG" --version 2>/dev/null | head -n 1 | tr -d '\r')"
    elif [ -x "$BIN_DIR/hlc" ] && command -v ldd >/dev/null 2>&1; then
      LLVM_VERSION="$(ldd "$BIN_DIR/hlc" 2>/dev/null | sed -n 's/.*libLLVM[-.]\([0-9][0-9.]*\)\.so.*/\1/p' | head -n 1)"
    fi
  fi

  if [ -z "$LLVM_VERSION" ]; then
    LLVM_VERSION="unknown"
  fi
fi

mkdir -p "$OUT_DIR"
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

BIN_MANIFEST="$WORK_DIR/bins.tsv"
LIB_MANIFEST="$WORK_DIR/libs.tsv"
: > "$BIN_MANIFEST"
: > "$LIB_MANIFEST"

for tool in hlc hlfmt hl-lsp hlproj hlpkg hl-bindgen-cpp hl-bindgen-v hlcheck hlrun; do
  if [ -f "$BIN_DIR/${tool}.exe" ]; then
    h="$(sha256_file "$BIN_DIR/${tool}.exe")"
    printf '%s\tbin/%s.exe\t%s\n' "$tool" "$tool" "$h" >> "$BIN_MANIFEST"
  elif [ -f "$BIN_DIR/$tool" ]; then
    h="$(sha256_file "$BIN_DIR/$tool")"
    printf '%s\tbin/%s\t%s\n' "$tool" "$tool" "$h" >> "$BIN_MANIFEST"
  fi
done

for libname in libhl_runtime_h.o libhl_runtime.a libhl_runtime_nogc.a libhl_nogc.a hl_runtime.o hl_nogc_rt.o libhl_runtime_win.lib libhl_runtime_nogc_win.lib; do
  if [ -f "$LIB_DIR/$libname" ]; then
    h="$(sha256_file "$LIB_DIR/$libname")"
    printf '%s\t%s/%s\t%s\n' "$libname" "$LIB_SUBPATH" "$libname" "$h" >> "$LIB_MANIFEST"
  fi
done

STD_COUNT=0
STD_DIGEST="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
if [ -d "$STD_DIR" ]; then
  STD_LIST="$WORK_DIR/std_files.txt"
  (cd "$STD_DIR" && find . -type f -name '*.hln' | sed 's|^\./||' | LC_ALL=C sort) > "$STD_LIST"
  STD_COUNT="$(wc -l < "$STD_LIST" | awk '{print $1}')"
  STD_HASHES="$WORK_DIR/std_hashes.txt"
  : > "$STD_HASHES"
  while IFS= read -r rel; do
    [ -n "$rel" ] || continue
    fh="$(sha256_file "$STD_DIR/$rel")"
    printf '%s  %s\n' "$fh" "$rel" >> "$STD_HASHES"
  done < "$STD_LIST"
  STD_DIGEST="$(sha256_stdin < "$STD_HASHES")"
fi

LLVM_DLL_DIGEST=""
if [ -f "$BIN_DIR/LLVM-C.dll" ]; then
  LLVM_DLL_DIGEST="$(sha256_file "$BIN_DIR/LLVM-C.dll")"
fi

SEED_HASH="$(
  {
    printf '%s\n%s\n%s\n%s\n%s\n' "$PREFIX" "$VERSION" "$TARGET" "$LLVM_MODE" "$LLVM_VERSION"
    cat "$BIN_MANIFEST"
    cat "$LIB_MANIFEST"
    printf 'std\t%s\t%s\n' "$STD_COUNT" "$STD_DIGEST"
  } | sha256_stdin
)"

UUID_1="$(printf '%s' "$SEED_HASH" | cut -c1-8)"
UUID_2="$(printf '%s' "$SEED_HASH" | cut -c9-12)"
UUID_3="4$(printf '%s' "$SEED_HASH" | cut -c14-16)"
UUID_4="8$(printf '%s' "$SEED_HASH" | cut -c18-20)"
UUID_5="$(printf '%s' "$SEED_HASH" | cut -c21-32)"
SERIAL_UUID="${UUID_1}-${UUID_2}-${UUID_3}-${UUID_4}-${UUID_5}"
DOC_SHORT="$(printf '%s' "$SEED_HASH" | cut -c1-16)"
TIMESTAMP="$(iso_timestamp)"

V_ESC="$(json_escape "$VERSION")"
T_OS_ESC="$(json_escape "$TARGET_OS")"
T_ARCH_ESC="$(json_escape "$TARGET_ARCH")"
T_ESC="$(json_escape "$TARGET")"
P_ESC="$(json_escape "$PREFIX")"
LLVM_VER_ESC="$(json_escape "$LLVM_VERSION")"
STD_SUB_ESC="$(json_escape "$STD_SUBPATH")"

CDX_OUT="$OUT_DIR/${PREFIX}.cdx.json"
SPDX_OUT="$OUT_DIR/${PREFIX}.spdx.json"

sanitize_spdx_id() {
  printf '%s' "$1" | sed 's/[^A-Za-z0-9.-]/-/g'
}

HAS_HLC=0
if grep -q '^hlc	' "$BIN_MANIFEST"; then
  HAS_HLC=1
fi
HAS_TOOLS=0
if grep -vq '^hlc	' "$BIN_MANIFEST"; then
  HAS_TOOLS=1
fi

RUNTIME_LEAD_REF="pkg:generic/h@${V_ESC}"
RUNTIME_LEAD_SPDX="SPDXRef-Package-h"
if [ -s "$LIB_MANIFEST" ]; then
  first_lib_path="$(head -n 1 "$LIB_MANIFEST" | cut -f2)"
  first_lib_name="$(head -n 1 "$LIB_MANIFEST" | cut -f1)"
  RUNTIME_LEAD_REF="h-runtime:${first_lib_path}"
  RUNTIME_LEAD_SPDX="SPDXRef-Runtime-$(sanitize_spdx_id "$first_lib_name")"
fi

# ---------------------------------------------------------------------------
# Emit CycloneDX 1.5 JSON
# ---------------------------------------------------------------------------
{
  printf '{\n'
  printf '  "bomFormat": "CycloneDX",\n'
  printf '  "specVersion": "1.5",\n'
  printf '  "serialNumber": "urn:uuid:%s",\n' "$SERIAL_UUID"
  printf '  "version": 1,\n'
  printf '  "metadata": {\n'
  printf '    "timestamp": "%s",\n' "$TIMESTAMP"
  printf '    "tools": {\n'
  printf '      "components": [\n'
  printf '        {\n'
  printf '          "type": "application",\n'
  printf '          "name": "h-sbom-generator",\n'
  printf '          "version": "%s"\n' "$V_ESC"
  printf '        }\n'
  printf '      ]\n'
  printf '    },\n'
  printf '    "component": {\n'
  printf '      "type": "application",\n'
  printf '      "bom-ref": "pkg:generic/h@%s?os=%s&arch=%s",\n' "$V_ESC" "$T_OS_ESC" "$T_ARCH_ESC"
  printf '      "name": "h",\n'
  printf '      "version": "%s",\n' "$V_ESC"
  printf '      "description": "The H programming language compiler, runtime, standard library, and developer tools (%s)",\n' "$T_ESC"
  printf '      "supplier": {\n'
  printf '        "name": "H Language Project",\n'
  printf '        "url": ["https://h-lang.dev"]\n'
  printf '      },\n'
  printf '      "purl": "pkg:generic/h@%s?os=%s&arch=%s",\n' "$V_ESC" "$T_OS_ESC" "$T_ARCH_ESC"
  printf '      "licenses": [\n'
  printf '        {\n'
  printf '          "license": {\n'
  printf '            "id": "Apache-2.0"\n'
  printf '          }\n'
  printf '        }\n'
  printf '      ],\n'
  printf '      "externalReferences": [\n'
  printf '        {\n'
  printf '          "type": "website",\n'
  printf '          "url": "https://h-lang.dev"\n'
  printf '        },\n'
  printf '        {\n'
  printf '          "type": "vcs",\n'
  printf '          "url": "https://github.com/hlangdev/h-lang"\n'
  printf '        }\n'
  printf '      ]\n'
  printf '    }\n'
  printf '  },\n'
  printf '  "components": [\n'

  CDX_FIRST=1
  cdx_sep() {
    if [ "$CDX_FIRST" -eq 1 ]; then
      CDX_FIRST=0
    else
      printf ',\n'
    fi
  }

  while IFS='	' read -r cname cpath chash; do
    [ -n "$cname" ] || continue
    cdx_sep
    printf '    {\n'
    printf '      "type": "application",\n'
    printf '      "bom-ref": "h-bin:%s",\n' "$(json_escape "$cname")"
    printf '      "name": "%s",\n' "$(json_escape "$cname")"
    printf '      "version": "%s",\n' "$V_ESC"
    printf '      "description": "H toolchain executable (%s)",\n' "$(json_escape "$cpath")"
    printf '      "hashes": [\n'
    printf '        {\n'
    printf '          "alg": "SHA-256",\n'
    printf '          "content": "%s"\n' "$chash"
    printf '        }\n'
    printf '      ],\n'
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "license": {\n'
    printf '            "id": "Apache-2.0"\n'
    printf '          }\n'
    printf '        }\n'
    printf '      ],\n'
    printf '      "properties": [\n'
    printf '        { "name": "h:path", "value": "%s" }\n' "$(json_escape "$cpath")"
    printf '      ]\n'
    printf '    }'
  done < "$BIN_MANIFEST"

  while IFS='	' read -r lname lpath lhash; do
    [ -n "$lname" ] || continue
    cdx_sep
    printf '    {\n'
    printf '      "type": "library",\n'
    printf '      "bom-ref": "h-runtime:%s",\n' "$(json_escape "$lpath")"
    printf '      "name": "%s",\n' "$(json_escape "$lname")"
    printf '      "version": "%s",\n' "$V_ESC"
    printf '      "description": "H toolchain runtime artifact (%s)",\n' "$(json_escape "$lpath")"
    printf '      "hashes": [\n'
    printf '        {\n'
    printf '          "alg": "SHA-256",\n'
    printf '          "content": "%s"\n' "$lhash"
    printf '        }\n'
    printf '      ],\n'
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "license": {\n'
    printf '            "id": "Apache-2.0"\n'
    printf '          }\n'
    printf '        }\n'
    printf '      ],\n'
    printf '      "properties": [\n'
    printf '        { "name": "h:path", "value": "%s" }\n' "$(json_escape "$lpath")"
    printf '      ]\n'
    printf '    }'
  done < "$LIB_MANIFEST"

  if [ "$STD_COUNT" -gt 0 ]; then
    cdx_sep
    printf '    {\n'
    printf '      "type": "library",\n'
    printf '      "bom-ref": "h-stdlib:%s",\n' "$V_ESC"
    printf '      "name": "h-stdlib",\n'
    printf '      "version": "%s",\n' "$V_ESC"
    printf '      "description": "H standard library modules (%s/*.hln, %s files)",\n' "$STD_SUB_ESC" "$STD_COUNT"
    printf '      "hashes": [\n'
    printf '        {\n'
    printf '          "alg": "SHA-256",\n'
    printf '          "content": "%s"\n' "$STD_DIGEST"
    printf '        }\n'
    printf '      ],\n'
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "license": {\n'
    printf '            "id": "Apache-2.0"\n'
    printf '          }\n'
    printf '        }\n'
    printf '      ],\n'
    printf '      "properties": [\n'
    printf '        { "name": "h:path", "value": "%s/" },\n' "$STD_SUB_ESC"
    printf '        { "name": "h:module-count", "value": "%s" }\n' "$STD_COUNT"
    printf '      ]\n'
    printf '    }'
  fi

  if [ "$LLVM_MODE" != "none" ]; then
    cdx_sep
    printf '    {\n'
    printf '      "type": "library",\n'
    printf '      "bom-ref": "pkg:generic/llvm@%s",\n' "$LLVM_VER_ESC"
    printf '      "name": "llvm",\n'
    printf '      "version": "%s",\n' "$LLVM_VER_ESC"
    printf '      "description": "LLVM compiler backend (%s linkage for hlc only)",\n' "$(json_escape "$LLVM_MODE")"
    printf '      "purl": "pkg:generic/llvm@%s",\n' "$LLVM_VER_ESC"
    if [ -n "$LLVM_DLL_DIGEST" ]; then
      printf '      "hashes": [\n'
      printf '        {\n'
      printf '          "alg": "SHA-256",\n'
      printf '          "content": "%s"\n' "$LLVM_DLL_DIGEST"
      printf '        }\n'
      printf '      ],\n'
    fi
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "expression": "Apache-2.0 WITH LLVM-exception"\n'
    printf '        }\n'
    printf '      ],\n'
    printf '      "externalReferences": [\n'
    printf '        {\n'
    printf '          "type": "website",\n'
    printf '          "url": "https://llvm.org/"\n'
    printf '        }\n'
    printf '      ]\n'
    printf '    }'
  fi

  if [ "$ZSTD_STATIC" -eq 1 ]; then
    cdx_sep
    printf '    {\n'
    printf '      "type": "library",\n'
    printf '      "bom-ref": "pkg:generic/zstd",\n'
    printf '      "name": "zstd",\n'
    printf '      "description": "Zstandard static library linked via LLVM",\n'
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "license": {\n'
    printf '            "id": "BSD-3-Clause"\n'
    printf '          }\n'
    printf '        }\n'
    printf '      ]\n'
    printf '    }'
  fi

  if [ "$XML2_STATIC" -eq 1 ]; then
    cdx_sep
    printf '    {\n'
    printf '      "type": "library",\n'
    printf '      "bom-ref": "pkg:generic/libxml2",\n'
    printf '      "name": "libxml2",\n'
    printf '      "description": "XML parser C library statically linked via LLVM",\n'
    printf '      "licenses": [\n'
    printf '        {\n'
    printf '          "license": {\n'
    printf '            "id": "MIT"\n'
    printf '          }\n'
    printf '        }\n'
    printf '      ]\n'
    printf '    }'
  fi

  printf '\n  ],\n'
  printf '  "dependencies": [\n'
  printf '    {\n'
  printf '      "ref": "pkg:generic/h@%s?os=%s&arch=%s",\n' "$V_ESC" "$T_OS_ESC" "$T_ARCH_ESC"
  printf '      "dependsOn": ['
  DEP_FIRST=1
  dep_add() {
    if [ "$DEP_FIRST" -eq 1 ]; then
      DEP_FIRST=0
    else
      printf ', '
    fi
    printf '"%s"' "$1"
  }
  while IFS='	' read -r cname cpath chash; do
    [ -n "$cname" ] && dep_add "h-bin:$(json_escape "$cname")"
  done < "$BIN_MANIFEST"
  while IFS='	' read -r lname lpath lhash; do
    [ -n "$lname" ] && dep_add "h-runtime:$(json_escape "$lpath")"
  done < "$LIB_MANIFEST"
  [ "$STD_COUNT" -gt 0 ] && dep_add "h-stdlib:${V_ESC}"
  printf ']\n'
  printf '    }'

  while IFS='	' read -r cname cpath chash; do
    [ -n "$cname" ] || continue
    printf ',\n    {\n'
    printf '      "ref": "h-bin:%s",\n' "$(json_escape "$cname")"
    printf '      "dependsOn": ['
    TOOL_DEP_FIRST=1
    tdep_add() {
      if [ "$TOOL_DEP_FIRST" -eq 1 ]; then
        TOOL_DEP_FIRST=0
      else
        printf ', '
      fi
      printf '"%s"' "$1"
    }
    if [ "$RUNTIME_LEAD_REF" != "pkg:generic/h@${V_ESC}" ]; then
      tdep_add "$RUNTIME_LEAD_REF"
    fi
    if [ "$cname" = "hlc" ] && [ "$LLVM_MODE" != "none" ]; then
      tdep_add "pkg:generic/llvm@${LLVM_VER_ESC}"
      [ "$ZSTD_STATIC" -eq 1 ] && tdep_add "pkg:generic/zstd"
      [ "$XML2_STATIC" -eq 1 ] && tdep_add "pkg:generic/libxml2"
    fi
    printf ']\n'
    printf '    }'
  done < "$BIN_MANIFEST"

  printf '\n  ]\n'
  printf '}\n'
} > "$CDX_OUT"

# ---------------------------------------------------------------------------
# Emit SPDX 2.3 JSON
# ---------------------------------------------------------------------------
{
  printf '{\n'
  printf '  "spdxVersion": "SPDX-2.3",\n'
  printf '  "dataLicense": "CC0-1.0",\n'
  printf '  "SPDXID": "SPDXRef-DOCUMENT",\n'
  printf '  "name": "%s",\n' "$P_ESC"
  printf '  "documentNamespace": "https://h-lang.dev/spdx/%s-%s",\n' "$P_ESC" "$DOC_SHORT"
  printf '  "creationInfo": {\n'
  printf '    "created": "%s",\n' "$TIMESTAMP"
  printf '    "creators": [\n'
  printf '      "Tool: h-sbom-generator-%s",\n' "$V_ESC"
  printf '      "Organization: H Language Project"\n'
  printf '    ]\n'
  printf '  },\n'
  printf '  "documentDescribes": ["SPDXRef-Package-h"],\n'
  printf '  "packages": [\n'
  printf '    {\n'
  printf '      "SPDXID": "SPDXRef-Package-h",\n'
  printf '      "name": "h",\n'
  printf '      "versionInfo": "%s",\n' "$V_ESC"
  printf '      "downloadLocation": "https://github.com/hlangdev/h-lang/releases",\n'
  printf '      "filesAnalyzed": false,\n'
  printf '      "homepage": "https://h-lang.dev",\n'
  printf '      "supplier": "Organization: H Language Project",\n'
  printf '      "licenseConcluded": "Apache-2.0",\n'
  printf '      "licenseDeclared": "Apache-2.0",\n'
  printf '      "copyrightText": "NOASSERTION",\n'
  printf '      "summary": "The H programming language compiler, runtime, standard library, and developer tools (%s)"\n' "$T_ESC"
  printf '    }'

  while IFS='	' read -r cname cpath chash; do
    [ -n "$cname" ] || continue
    spdx_id="SPDXRef-Bin-$(sanitize_spdx_id "$cname")"
    printf ',\n    {\n'
    printf '      "SPDXID": "%s",\n' "$spdx_id"
    printf '      "name": "%s",\n' "$(json_escape "$cname")"
    printf '      "versionInfo": "%s",\n' "$V_ESC"
    printf '      "downloadLocation": "NOASSERTION",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "licenseConcluded": "Apache-2.0",\n'
    printf '      "licenseDeclared": "Apache-2.0",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    printf '      "checksums": [\n'
    printf '        { "algorithm": "SHA256", "checksumValue": "%s" }\n' "$chash"
    printf '      ],\n'
    printf '      "summary": "H toolchain executable (%s)"\n' "$(json_escape "$cpath")"
    printf '    }'
  done < "$BIN_MANIFEST"

  while IFS='	' read -r lname lpath lhash; do
    [ -n "$lname" ] || continue
    spdx_id="SPDXRef-Runtime-$(sanitize_spdx_id "$lname")"
    printf ',\n    {\n'
    printf '      "SPDXID": "%s",\n' "$spdx_id"
    printf '      "name": "%s",\n' "$(json_escape "$lname")"
    printf '      "versionInfo": "%s",\n' "$V_ESC"
    printf '      "downloadLocation": "NOASSERTION",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "licenseConcluded": "Apache-2.0",\n'
    printf '      "licenseDeclared": "Apache-2.0",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    printf '      "checksums": [\n'
    printf '        { "algorithm": "SHA256", "checksumValue": "%s" }\n' "$lhash"
    printf '      ],\n'
    printf '      "summary": "H runtime archive/object (%s)"\n' "$(json_escape "$lpath")"
    printf '    }'
  done < "$LIB_MANIFEST"

  if [ "$STD_COUNT" -gt 0 ]; then
    printf ',\n    {\n'
    printf '      "SPDXID": "SPDXRef-Package-h-stdlib",\n'
    printf '      "name": "h-stdlib",\n'
    printf '      "versionInfo": "%s",\n' "$V_ESC"
    printf '      "downloadLocation": "NOASSERTION",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "licenseConcluded": "Apache-2.0",\n'
    printf '      "licenseDeclared": "Apache-2.0",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    printf '      "checksums": [\n'
    printf '        { "algorithm": "SHA256", "checksumValue": "%s" }\n' "$STD_DIGEST"
    printf '      ],\n'
    printf '      "summary": "H standard library (%s/*.hln, %s modules)"\n' "$STD_SUB_ESC" "$STD_COUNT"
    printf '    }'
  fi

  if [ "$LLVM_MODE" != "none" ]; then
    printf ',\n    {\n'
    printf '      "SPDXID": "SPDXRef-Package-llvm",\n'
    printf '      "name": "llvm",\n'
    printf '      "versionInfo": "%s",\n' "$LLVM_VER_ESC"
    printf '      "downloadLocation": "https://llvm.org/",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "homepage": "https://llvm.org/",\n'
    printf '      "licenseConcluded": "Apache-2.0 WITH LLVM-exception",\n'
    printf '      "licenseDeclared": "Apache-2.0 WITH LLVM-exception",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    if [ -n "$LLVM_DLL_DIGEST" ]; then
      printf '      "checksums": [\n'
      printf '        { "algorithm": "SHA256", "checksumValue": "%s" }\n' "$LLVM_DLL_DIGEST"
      printf '      ],\n'
    fi
    printf '      "summary": "LLVM compiler backend (%s linkage for hlc only)"\n' "$(json_escape "$LLVM_MODE")"
    printf '    }'
  fi

  if [ "$ZSTD_STATIC" -eq 1 ]; then
    printf ',\n    {\n'
    printf '      "SPDXID": "SPDXRef-Package-zstd",\n'
    printf '      "name": "zstd",\n'
    printf '      "downloadLocation": "NOASSERTION",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "licenseConcluded": "BSD-3-Clause",\n'
    printf '      "licenseDeclared": "BSD-3-Clause",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    printf '      "summary": "Zstandard static library linked via LLVM"\n'
    printf '    }'
  fi

  if [ "$XML2_STATIC" -eq 1 ]; then
    printf ',\n    {\n'
    printf '      "SPDXID": "SPDXRef-Package-libxml2",\n'
    printf '      "name": "libxml2",\n'
    printf '      "downloadLocation": "NOASSERTION",\n'
    printf '      "filesAnalyzed": false,\n'
    printf '      "licenseConcluded": "MIT",\n'
    printf '      "licenseDeclared": "MIT",\n'
    printf '      "copyrightText": "NOASSERTION",\n'
    printf '      "summary": "libxml2 static library linked via LLVM"\n'
    printf '    }'
  fi

  printf '\n  ],\n'
  printf '  "relationships": [\n'
  printf '    {\n'
  printf '      "spdxElementId": "SPDXRef-DOCUMENT",\n'
  printf '      "relatedSpdxElement": "SPDXRef-Package-h",\n'
  printf '      "relationshipType": "DESCRIBES"\n'
  printf '    }'

  while IFS='	' read -r cname cpath chash; do
    [ -n "$cname" ] || continue
    spdx_id="SPDXRef-Bin-$(sanitize_spdx_id "$cname")"
    printf ',\n    {\n'
    printf '      "spdxElementId": "SPDXRef-Package-h",\n'
    printf '      "relatedSpdxElement": "%s",\n' "$spdx_id"
    printf '      "relationshipType": "CONTAINS"\n'
    printf '    }'
    if [ "$RUNTIME_LEAD_SPDX" != "SPDXRef-Package-h" ]; then
      printf ',\n    {\n'
      printf '      "spdxElementId": "%s",\n' "$spdx_id"
      printf '      "relatedSpdxElement": "%s",\n' "$RUNTIME_LEAD_SPDX"
      printf '      "relationshipType": "STATIC_LINK"\n'
      printf '    }'
    fi
  done < "$BIN_MANIFEST"

  while IFS='	' read -r lname lpath lhash; do
    [ -n "$lname" ] || continue
    spdx_id="SPDXRef-Runtime-$(sanitize_spdx_id "$lname")"
    printf ',\n    {\n'
    printf '      "spdxElementId": "SPDXRef-Package-h",\n'
    printf '      "relatedSpdxElement": "%s",\n' "$spdx_id"
    printf '      "relationshipType": "CONTAINS"\n'
    printf '    }'
  done < "$LIB_MANIFEST"

  if [ "$STD_COUNT" -gt 0 ]; then
    printf ',\n    {\n'
    printf '      "spdxElementId": "SPDXRef-Package-h",\n'
    printf '      "relatedSpdxElement": "SPDXRef-Package-h-stdlib",\n'
    printf '      "relationshipType": "CONTAINS"\n'
    printf '    }'
  fi

  if [ "$HAS_HLC" -eq 1 ] && [ "$LLVM_MODE" != "none" ]; then
    rel_llvm="DYNAMIC_LINK"
    [ "$LLVM_MODE" = "static" ] && rel_llvm="STATIC_LINK"
    printf ',\n    {\n'
    printf '      "spdxElementId": "SPDXRef-Bin-hlc",\n'
    printf '      "relatedSpdxElement": "SPDXRef-Package-llvm",\n'
    printf '      "relationshipType": "%s"\n' "$rel_llvm"
    printf '    }'
    if [ "$ZSTD_STATIC" -eq 1 ]; then
      printf ',\n    {\n'
      printf '      "spdxElementId": "SPDXRef-Bin-hlc",\n'
      printf '      "relatedSpdxElement": "SPDXRef-Package-zstd",\n'
      printf '      "relationshipType": "STATIC_LINK"\n'
      printf '    }'
    fi
    if [ "$XML2_STATIC" -eq 1 ]; then
      printf ',\n    {\n'
      printf '      "spdxElementId": "SPDXRef-Bin-hlc",\n'
      printf '      "relatedSpdxElement": "SPDXRef-Package-libxml2",\n'
      printf '      "relationshipType": "STATIC_LINK"\n'
      printf '    }'
    fi
  fi

  printf '\n  ]\n'
  printf '}\n'
} > "$SPDX_OUT"

if [ "$QUIET" -eq 0 ]; then
  echo "Generated SBOMs ($PREFIX, LLVM=${LLVM_MODE}:${LLVM_VERSION:-none}):"
  echo "  CycloneDX 1.5: $CDX_OUT"
  echo "  SPDX 2.3     : $SPDX_OUT"
fi
