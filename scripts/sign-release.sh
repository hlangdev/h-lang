#!/usr/bin/env sh
# CNSA 2.0 release checksum (SHA-384 / SHA-512) and ML-DSA-87 / LMS signing wrapper.
# Uses pure-H scripts/release_sign.hln compiled with hlc (zero external PQC tooling required).
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
HLC="${HLC:-}"
if [ -z "$HLC" ]; then
  if [ -x "$REPO_ROOT/build/bin/hlc" ]; then
    HLC="$REPO_ROOT/build/bin/hlc"
  else
    HLC="$(command -v hlc 2>/dev/null || echo "$HOME/.local/bin/hlc")"
  fi
fi

TMP_BIN="$(mktemp "${TMPDIR:-/tmp}/h_release_sign.XXXXXX")"
trap 'rm -f "$TMP_BIN"' EXIT
"$HLC" -O2 "$SCRIPT_DIR/release_sign.hln" -o "$TMP_BIN"
"$TMP_BIN" "$@"
