#!/usr/bin/env sh
# Build a Debian/Ubuntu source package (for Launchpad PPA upload) and/or binary .deb
# from a clean git archive and packaging/debian/.
set -eu

MODE="both"
VERSION="0.5.3"
SERIES="noble"
PPA_REV="1"
OUT_DIR="dist-deb"
SIGN_KEY=""
USE_WORKTREE=0
ORIG_OVERRIDE=""
NO_ORIG=0
MAINTAINER_NAME="${DEBFULLNAME:-Buntatoes}"
MAINTAINER_EMAIL="${DEBEMAIL:-}"
LLVM_DEP_OVERRIDE=""

while [ "$#" -gt 0 ]; do
  case "$1" in
    --mode=*) MODE="${1#--mode=}" ;;
    --mode) shift; MODE="$1" ;;
    --version=*) VERSION="${1#--version=}" ;;
    --version) shift; VERSION="$1" ;;
    --series=*) SERIES="${1#--series=}" ;;
    --series) shift; SERIES="$1" ;;
    --ppa-rev=*) PPA_REV="${1#--ppa-rev=}" ;;
    --ppa-rev) shift; PPA_REV="$1" ;;
    --out=*) OUT_DIR="${1#--out=}" ;;
    --out) shift; OUT_DIR="$1" ;;
    --sign-key=*) SIGN_KEY="${1#--sign-key=}" ;;
    --sign-key) shift; SIGN_KEY="$1" ;;
    --worktree) USE_WORKTREE=1 ;;
    --orig=*) ORIG_OVERRIDE="${1#--orig=}" ;;
    --orig) shift; ORIG_OVERRIDE="$1" ;;
    --no-orig) NO_ORIG=1 ;;
    --maintainer-name=*) MAINTAINER_NAME="${1#--maintainer-name=}" ;;
    --maintainer-name) shift; MAINTAINER_NAME="$1" ;;
    --maintainer-email=*) MAINTAINER_EMAIL="${1#--maintainer-email=}" ;;
    --maintainer-email) shift; MAINTAINER_EMAIL="$1" ;;
    --llvm-dep=*) LLVM_DEP_OVERRIDE="${1#--llvm-dep=}" ;;
    --llvm-dep) shift; LLVM_DEP_OVERRIDE="$1" ;;
    -h|--help)
      cat << 'EOF'
Usage: ./scripts/build-deb.sh [options]

Options:
  --mode <source|binary|both>  Package artifacts to build (default: both)
  --version <ver>              Upstream version (default: 0.5.3)
  --series <codename>          Debian/Ubuntu target series (default: noble)
  --ppa-rev <n>                PPA upload revision number (default: 1)
  --out <dir>                  Output directory (default: dist-deb)
  --sign-key <gpg-key-id>      GPG key ID to sign with (default: unsigned -us -uc)
  --worktree                   Archive tracked working-tree files instead of git HEAD (for local testing)
  --orig <path>                Reuse an existing .orig.tar.gz (for multi-series PPA uploads)
  --no-orig                    Omit .orig.tar.gz from _source.changes (-sd, when already in PPA)
  --maintainer-name <name>     Maintainer display name (default: $DEBFULLNAME or Buntatoes)
  --maintainer-email <email>   Maintainer email (default: $DEBEMAIL; required for signed/PPA uploads)
  --llvm-dep <pkg>             Override primary LLVM Build-Depends package (auto: llvm-15-dev on bookworm/jammy)
EOF
      exit 0
      ;;
    *)
      echo "error: unknown option: $1" >&2
      exit 1
      ;;
  esac
  shift
done

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"

case "$OUT_DIR" in
  /*) ;;
  *) OUT_DIR="$REPO_ROOT/$OUT_DIR" ;;
esac

if ! command -v dpkg-buildpackage >/dev/null 2>&1; then
  echo "error: dpkg-buildpackage not found (run inside Ubuntu/Debian or a container)" >&2
  exit 1
fi

DEB_VER="${VERSION}-1~ppa${PPA_REV}~${SERIES}1"
ORIG_TAR="${OUT_DIR}/h-lang_${VERSION}.orig.tar.gz"
STAGE_DIR="${OUT_DIR}/h-lang-${VERSION}"

rm -rf "$STAGE_DIR"
mkdir -p "$OUT_DIR"

echo "=== 1. Preparing upstream orig tarball (${ORIG_TAR}) ==="
if [ -n "$ORIG_OVERRIDE" ]; then
  case "$ORIG_OVERRIDE" in
    /*) ;;
    *) ORIG_OVERRIDE="$(CDPATH= cd -- "$(dirname -- "$ORIG_OVERRIDE")" && pwd)/$(basename -- "$ORIG_OVERRIDE")" ;;
  esac
  if [ "$ORIG_OVERRIDE" != "$ORIG_TAR" ]; then
    cp "$ORIG_OVERRIDE" "$ORIG_TAR"
  fi
elif [ "$USE_WORKTREE" -eq 1 ]; then
  (cd "$REPO_ROOT" && git ls-files -z -- . ':!packaging' | tar --null -T - --transform "s|^|h-lang-${VERSION}/|" -czf "$ORIG_TAR")
else
  (cd "$REPO_ROOT" && git archive --format=tar.gz --prefix="h-lang-${VERSION}/" HEAD -- . ':!packaging') > "$ORIG_TAR"
fi

echo "=== 2. Staging source tree and packaging/debian ==="
tar -C "$OUT_DIR" -xzf "$ORIG_TAR"
cp -r "$REPO_ROOT/packaging/debian" "$STAGE_DIR/debian"
chmod +x "$STAGE_DIR/debian/rules"

if [ -z "$MAINTAINER_EMAIL" ]; then
  if [ -n "$SIGN_KEY" ]; then
    echo "error: set DEBEMAIL or --maintainer-email when signing a PPA upload" >&2
    exit 1
  fi
  MAINTAINER_EMAIL="noreply@example.com"
fi
MAINTAINER="${MAINTAINER_NAME} <${MAINTAINER_EMAIL}>"

# Inject maintainer identity into staged debian/control and debian/changelog only (never tracked in git).
sed -i "s|@MAINTAINER@|${MAINTAINER}|g" "$STAGE_DIR/debian/control"

# On Debian 12 (bookworm) and Ubuntu 22.04 (jammy), default llvm-dev resolves to LLVM 14;
# pin the primary Build-Depends entry to llvm-15-dev so sbuild/Launchpad install LLVM 15+.
LLVM_BUILD_DEP="$LLVM_DEP_OVERRIDE"
if [ -z "$LLVM_BUILD_DEP" ]; then
  case "$SERIES" in
    bookworm|jammy) LLVM_BUILD_DEP="llvm-15-dev" ;;
  esac
fi
if [ -n "$LLVM_BUILD_DEP" ]; then
  sed -i "s|^ llvm-dev (>= 1:15).*$| ${LLVM_BUILD_DEP}|" "$STAGE_DIR/debian/control"
fi

NOW_RFC2822="$(date -R)"
cat > "$STAGE_DIR/debian/changelog" << EOF
h-lang (${DEB_VER}) ${SERIES}; urgency=medium

  * Debian/Ubuntu package for H ${VERSION} (${SERIES}).

 -- ${MAINTAINER}  ${NOW_RFC2822}
EOF

SIGN_FLAGS="-us -uc"
if [ -n "$SIGN_KEY" ]; then
  SIGN_FLAGS="-k${SIGN_KEY}"
fi

SRC_ORIG_FLAG="-sa"
if [ "$NO_ORIG" -eq 1 ]; then
  SRC_ORIG_FLAG="-sd"
fi

PRECLEAN_FLAG=""
if [ "$MODE" = "source" ] && ! command -v dh >/dev/null 2>&1; then
  PRECLEAN_FLAG="-nc"
fi

echo "=== 3. Running dpkg-buildpackage (mode=${MODE}, version=${DEB_VER}) ==="
cd "$STAGE_DIR"
case "$MODE" in
  source)
    # shellcheck disable=SC2086
    dpkg-buildpackage -S $SRC_ORIG_FLAG $PRECLEAN_FLAG -d $SIGN_FLAGS
    ;;
  binary)
    # shellcheck disable=SC2086
    dpkg-buildpackage -b $SIGN_FLAGS
    ;;
  both)
    # shellcheck disable=SC2086
    dpkg-buildpackage $SRC_ORIG_FLAG $SIGN_FLAGS
    ;;
  *)
    echo "error: invalid --mode '$MODE' (expected source, binary, or both)" >&2
    exit 1
    ;;
esac

echo "=== Built Debian/Ubuntu artifacts in ${OUT_DIR} ==="
ls -lh "$OUT_DIR"
