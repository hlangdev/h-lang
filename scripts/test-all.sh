#!/usr/bin/env sh
# Comprehensive verification suite for H:
# fixed-point C snapshot reproducibility, zero-libgc/zero-libLLVM checks,
# all pure-H test suites, all examples, hlcheck/hlrun, negative SPEC checks,
# multi-module visibility/ambiguity checks, and C/C++/V interop.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="${BUILD_DIR:-$REPO_ROOT/build}"
case "$BUILD_DIR" in
  /*) ;;
  *) BUILD_DIR="$REPO_ROOT/$BUILD_DIR" ;;
esac
HLC="${HLC:-$BUILD_DIR/bin/hlc}"
RT="${RT:-$BUILD_DIR/lib/libhl_runtime_h.o}"

if [ ! -x "$HLC" ] || [ ! -f "$RT" ]; then
  echo "error: missing $HLC or $RT (run ./scripts/bootstrap.sh first)" >&2
  exit 1
fi

HOST_OS="$(uname -s)"
if [ "$HOST_OS" = "Darwin" ] || [ "$HOST_OS" = "FreeBSD" ]; then
  CC="${CC:-clang}"
  CXX="${CXX:-clang++}"
  CXX_STDLIB="${CXX_STDLIB:--lc++}"
else
  CC="${CC:-gcc}"
  CXX="${CXX:-g++}"
  CXX_STDLIB="${CXX_STDLIB:--lstdc++}"
fi

PYTHON="${PYTHON:-}"
if [ -z "$PYTHON" ]; then
  for pycand in python3 python3.13 python3.12 python3.11 python3.10 python; do
    if command -v "$pycand" >/dev/null 2>&1; then
      PYTHON="$pycand"
      break
    fi
  done
fi

HOST_MULTIARCH=""
if [ "$HOST_OS" = "Linux" ]; then
  case "$(uname -m)" in
    x86_64|amd64) HOST_MULTIARCH="/usr/lib/x86_64-linux-gnu" ;;
    aarch64|arm64) HOST_MULTIARCH="/usr/lib/aarch64-linux-gnu" ;;
  esac
fi

LLVM_CFG=""
LLVM_FLAGS=""
try_llvm_config() {
  rlf_cfg="$1"
  if ! command -v "$rlf_cfg" >/dev/null 2>&1 && [ ! -x "$rlf_cfg" ]; then
    return 1
  fi
  rlf_ver="$("$rlf_cfg" --version 2>/dev/null | cut -d. -f1)"
  case "$rlf_ver" in
    ''|*[!0-9]*) return 1 ;;
  esac
  if [ "$rlf_ver" -lt 15 ] 2>/dev/null; then
    return 1
  fi
  rlf_libdir="$("$rlf_cfg" --libdir 2>/dev/null)" || return 1
  rlf_rp="${LLVM_RPATH:-$rlf_libdir}"
  if [ "$HOST_OS" = "Darwin" ] && [ -e "$rlf_libdir/libLLVM.dylib" ]; then
    LLVM_CFG="$rlf_cfg"
    LLVM_FLAGS="-L$rlf_libdir -Wl,-rpath,$rlf_rp -lLLVM"
    return 0
  fi
  if [ -z "${LLVM_RPATH:-}" ] && [ -n "$HOST_MULTIARCH" ] && [ -e "$HOST_MULTIARCH/libLLVM-$rlf_ver.so" ]; then
    LLVM_CFG="$rlf_cfg"
    LLVM_FLAGS="-lLLVM-$rlf_ver"
    return 0
  fi
  if [ -e "$rlf_libdir/libLLVM-$rlf_ver.so" ]; then
    LLVM_CFG="$rlf_cfg"
    LLVM_FLAGS="-lLLVM-$rlf_ver"
    case "$rlf_libdir" in
      /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
      *) LLVM_FLAGS="-L$rlf_libdir -Wl,-rpath,$rlf_rp $LLVM_FLAGS" ;;
    esac
    return 0
  fi
  if [ -e "$rlf_libdir/libLLVM.so" ]; then
    LLVM_CFG="$rlf_cfg"
    LLVM_FLAGS="-lLLVM"
    case "$rlf_libdir" in
      /usr/lib|/usr/lib64|/usr/lib/x86_64-linux-gnu|/usr/lib/aarch64-linux-gnu) ;;
      *) LLVM_FLAGS="-L$rlf_libdir -Wl,-rpath,$rlf_rp $LLVM_FLAGS" ;;
    esac
    return 0
  fi
  return 1
}

if [ -n "${LLVM_CONFIG:-}" ]; then
  try_llvm_config "$LLVM_CONFIG" || true
else
  for cand in llvm-config-23 llvm-config-22 llvm-config-21 llvm-config-20 llvm-config-19 \
    llvm-config-18 llvm-config-17 llvm-config-16 llvm-config-15 \
    llvm-config23 llvm-config22 llvm-config21 llvm-config20 llvm-config19 \
    llvm-config18 llvm-config17 llvm-config16 llvm-config15 \
    llvm-config; do
    if try_llvm_config "$cand"; then
      break
    fi
  done
fi
if [ -z "$LLVM_CFG" ]; then
  echo "error: usable LLVM 15+ llvm-config with shared libLLVM not found" >&2
  exit 1
fi

OBJDUMP="${OBJDUMP:-}"
if [ -z "$OBJDUMP" ]; then
  for cand in objdump /usr/local/bin/objdump llvm-objdump /usr/bin/llvm-objdump; do
    if command -v "$cand" >/dev/null 2>&1 || [ -x "$cand" ]; then
      if "$cand" --version >/dev/null 2>&1; then
        OBJDUMP="$cand"
        break
      fi
    fi
  done
fi

TMP_DIR="$(mktemp -d /tmp/hl_test_all.XXXXXX)"
HTTPS_PID=""
trap '[ -n "$HTTPS_PID" ] && kill "$HTTPS_PID" 2>/dev/null || true; rm -rf "$TMP_DIR"; rm -f "$REPO_ROOT/examples/cpp_interop/counter_bind.hln" "$REPO_ROOT/examples/cpp_real_header/ledger_bind.hln" "$REPO_ROOT/examples/v_interop/vmath_bind.hln"' EXIT

cd "$REPO_ROOT"

echo "=== 1. C snapshot reproducibility & --emit-c scope diagnostic ==="
"$HLC" --emit-c compiler/ -o "$TMP_DIR/hlc_seed_check.c"
gzip -dc bootstrap/hlc_seed.c.gz > "$TMP_DIR/hlc_seed_ref.c"
cmp "$TMP_DIR/hlc_seed_ref.c" "$TMP_DIR/hlc_seed_check.c"

cat << 'EOF' > "$TMP_DIR/unsupported_emit_c.hln"
def gen() -> Void
  yield 1
end

def main() -> I32
  gen() do |x|
    _ = x
  end
  0
end
EOF
if "$HLC" --emit-c "$TMP_DIR/unsupported_emit_c.hln" -o "$TMP_DIR/unsupported.c" 2>"$TMP_DIR/unsupported.err"; then
  echo "FAIL: expected --emit-c to reject unsupported 'yield' function" >&2
  exit 1
fi
if ! grep -q -- "--emit-c does not support" "$TMP_DIR/unsupported.err"; then
  echo "FAIL: missing clear --emit-c diagnostic:" >&2
  cat "$TMP_DIR/unsupported.err" >&2
  exit 1
fi

echo "=== 2. Shared library audit (zero libgc.so, zero libLLVM on tools/apps) ==="
for bin in "$BUILD_DIR/bin/hlc" "$BUILD_DIR/bin/hlfmt" "$BUILD_DIR/bin/hl-lsp" "$BUILD_DIR/bin/hlpkg" "$BUILD_DIR/bin/hl-bindgen-cpp" "$BUILD_DIR/bin/hl-bindgen-v" "$BUILD_DIR/bin/hlcheck" "$BUILD_DIR/bin/hlrun"; do
  if ldd "$bin" | grep -q 'libgc\.so'; then
    echo "FAIL: $bin links libgc.so" >&2
    exit 1
  fi
done
for bin in "$BUILD_DIR/bin/hlfmt" "$BUILD_DIR/bin/hl-lsp" "$BUILD_DIR/bin/hlpkg" "$BUILD_DIR/bin/hl-bindgen-cpp" "$BUILD_DIR/bin/hl-bindgen-v" "$BUILD_DIR/bin/hlcheck" "$BUILD_DIR/bin/hlrun"; do
  if ldd "$bin" | grep -qi 'libLLVM'; then
    echo "FAIL: $bin links libLLVM" >&2
    exit 1
  fi
done

echo "=== 3. Pure-H unit & runtime test suites ==="
"$HLC" test tests/ --runtime "$RT"
"$HLC" test apps/hlcheck/ --runtime "$RT"
"$HLC" test apps/hlrun/ --runtime "$RT"

echo "=== 4. Example programs ==="
run_example() {
  file="$1"
  expected="$2"
  actual="$("$HLC" run --runtime "$RT" "$file")"
  if [ "$actual" != "$expected" ]; then
    echo "FAIL example: $file" >&2
    echo "  expected: $expected" >&2
    echo "  actual  : $actual" >&2
    exit 1
  fi
}

run_example "examples/hello.hln" "Hello from H! 6 * 7 = 42"
run_example "examples/vec2.hln" "a . b = 22"
run_example "examples/control_flow.hln" "$(printf 'chained=25\nfound=8\nfallback=-1, resolved_flag=false')"
run_example "examples/arena_printf.hln" "packet id=7 score=98.5"
run_example "examples/chaining_fn.hln" "total=100, in_bounds=true"
run_example "examples/classes_safe_nav.hln" "active=Lin:115, missing=none, mentor=Ada, none=no-mentor, fast=42"
run_example "examples/collections.hln" "$(printf 'nogc sum=120 slice=world len=5\narr_sum=19, last=5, empty_pop=-99, sub=H!')"
run_example "examples/blocks_closures.hln" "fast=139, add7_twice=24, closure_sum=18"
run_example "examples/enum_match.hln" "c=2 same=true id(score) int(42) op(plus) bits=17"
run_example "examples/modules/main.hln" "manhattan=7, a=20, b=100, ref=60, acc=120"
run_example "examples/stdlib_demo.hln" "math=1024,12,9 str=alpha|beta|gamma,-42,-1 path=main.hln map=24,120,-1 fs=h-std-ok"
run_example "examples/http_json_api.hln" "$(printf 'GET /health -> 200 {"status":"ok","lang":"H"}\nPOST /double -> 200 {"input":21,"result":42}\nGET /missing -> 404 route /missing not found')"

# shellcheck disable=SC2086
ir_out="$("$HLC" run --runtime "$RT" examples/llvm_c_ir.hln $LLVM_FLAGS)"
case "$ir_out" in
  *"define i64 @add(i64 %0, i64 %1)"*) ;;
  *) echo "FAIL: examples/llvm_c_ir.hln unexpected IR" >&2; exit 1 ;;
esac
echo "  13 examples passed"

echo "=== 5. Non-compiler H applications (hlcheck & hlrun) ==="
hc_ok="$("$BUILD_DIR/bin/hlcheck" apps/hlcheck)"
case "$hc_ok" in
  *"0 issue(s)"*) ;;
  *) echo "FAIL: hlcheck apps/hlcheck: $hc_ok" >&2; exit 1 ;;
esac

printf '{"broken": [1, 2}' > "$TMP_DIR/bad.json"
set +e
hc_bad="$("$BUILD_DIR/bin/hlcheck" --json "$TMP_DIR/bad.json")"
hc_rc=$?
set -e
if [ "$hc_rc" -ne 1 ]; then
  echo "FAIL: expected exit 1 from hlcheck on bad.json, got $hc_rc" >&2
  exit 1
fi
case "$hc_bad" in
  *'"ok":false'*'missing-final-newline'*'invalid-json'*) ;;
  *) echo "FAIL: unexpected bad.json output: $hc_bad" >&2; exit 1 ;;
esac

hr_out="$("$BUILD_DIR/bin/hlrun" --capture --json "$BUILD_DIR/bin" hlcheck -- apps/hlrun)"
case "$hr_out" in
  *'"status":0'*'0 issue(s)'*) ;;
  *) echo "FAIL: hlrun capture: $hr_out" >&2; exit 1 ;;
esac

"$BUILD_DIR/bin/hlrun" "$BUILD_DIR/bin" hlcheck -- compiler/ std/ tools/ apps/hlcheck/ apps/hlrun/ examples/ tests/

echo "=== 6. Negative SPEC.md enforcement checks (30 cases) ==="
check_reject() {
  needle="$1"
  src="$2"
  printf '%s\n' "$src" > "$TMP_DIR/neg.hln"
  if "$HLC" "$TMP_DIR/neg.hln" --runtime "$RT" -o "$TMP_DIR/neg_bin" 2>"$TMP_DIR/neg.err"; then
    echo "FAIL: expected rejection ($needle) for:" >&2
    printf '%s\n' "$src" >&2
    exit 1
  fi
  if ! grep -Fq -- "$needle" "$TMP_DIR/neg.err"; then
    echo "FAIL: missing needle '$needle' in stderr:" >&2
    cat "$TMP_DIR/neg.err" >&2
    exit 1
  fi
}

check_reject "@[nogc]" "@[nogc]
def main() -> I32
  x = 5
  s = \"x=#{x}\"
  0
end"
check_reject "non-nullable Bool" "def main() -> I32
  f: Bool? = false
  if f
    return 1
  end
  0
end"
check_reject "non-nullable Bool" "def main() -> I32
  f: Bool? = false
  b = f || true
  0
end"
check_reject "non-exhaustive" "enum D
  a
  b
end
def f(d: D) -> I64
  match d
  when .a
    1
  end
end
def main() -> I32
  0
end"
check_reject "duplicate" "enum D
  a
  b
end
def f(d: D) -> I64
  match d
  when .a
    1
  when .a
    2
  when .b
    3
  end
end
def main() -> I32
  0
end"
check_reject "immutable" "def main() -> I32
  const x = 1
  x = 2
  0
end"
check_reject "mut def" "struct C
  n: I64
  def bump() -> Void
    @n += 1
  end
end
def main() -> I32
  0
end"
check_reject "immutable" "struct C
  n: I64
  mut def bump() -> Void
    @n += 1
  end
end
def main() -> I32
  const c = C.new(0)
  c.bump()
  0
end"
check_reject "temporary" "struct C
  n: I64
  mut def bump() -> Void
    @n += 1
  end
end
def main() -> I32
  C.new(0).bump()
  0
end"
check_reject "loop" "def main() -> I32
  break
  0
end"
check_reject "loop" "def main() -> I32
  next
  0
end"
check_reject "Ptr[Void]" "def bad(p: Ptr[Void]) -> Void
  _ = p.*
end
def main() -> I32
  0
end"
check_reject "nullable" "def main() -> I32
  x = 1
  y = x ?? 2
  0
end"
check_reject "nullable" "def main() -> I32
  x = 1
  y = x&.to_i32
  0
end"
check_reject "immutable" "const g_lim = 10
def main() -> I32
  g_lim = 20
  0
end"
check_reject "type mismatch" "g_bad: I64 = \"nope\"
def main() -> I32
  0
end"
check_reject "missing return" "def broken(x: I64) -> String
  if x > 0
    return \"pos\"
  end
end
def main() -> I32
  0
end"
check_reject "missing return" "def main() -> I32
  cb = fn(x: I64) -> I64 do
    if x > 0
      return x
    end
  end
  _ = cb(1)
  0
end"
check_reject "mut def" "struct S
  x: I64
  def bad(@x: I64) -> Void
  end
end
def main() -> I32
  0
end"
check_reject "unwrap first" "struct Counter
  n: I64
  mut def inc() -> I64
    @n += 1
    @n
  end
end
def main() -> I32
  c: Counter? = Counter.new(0)
  _ = c&.inc()
  0
end"
check_reject "index expression" "def main() -> I32
  a: Array[I64] = [1, 2, 3]
  _ = a[\"bad\"]
  0
end"
check_reject "def ==" "struct Pt
  x: I64
end
def main() -> I32
  _ = (Pt.new(1) == Pt.new(1))
  0
end"
check_reject "non-scalar" "def main() -> I32
  x: I64? = 1
  match x
  when 1
  else
  end
  0
end"
check_reject "infinite size" "struct BadRec
  link: BadRec
end
def main() -> I32
  _ = sizeof[BadRec]()
  0
end"
check_reject "too few arguments" "extern \"C\" def printf(fmt: Ptr[U8], ...) -> I32
def main() -> I32
  _ = printf()
  0
end"
check_reject "overflows 64-bit" "def main() -> I32
  x: U64 = 18446744073709551616
  _ = x
  0
end"
check_reject "Ptr[Void]" "def bump(p: Ptr[Void]) -> Ptr[Void]
  p.offset(4)
end
def main() -> I32
  0
end"
check_reject "non-exhaustive" "def pick(x: I64) -> String
  match x
  when 1
    \"one\"
  end
end
def main() -> I32
  0
end"
check_reject "wrong argument count" "def add_req(a: I64, b: I64, c: I64 = 1) -> I64
  a + b + c
end
def main() -> I32
  _ = 10.add_req
  0
end"
check_reject "wrong number of arguments to Fn callback" "struct S
  cb: Fn(I64, I64) -> I64
end
def add2(a: I64, b: I64) -> I64
  a + b
end
def main() -> I32
  s = S.new(&add2)
  _ = s.cb(1)
  0
end"
check_reject "immutable" "struct Inner
  n: I64
  mut def bump() -> Void
    @n += 1
  end
end
struct Outer
  inner: Inner
end
def main() -> I32
  const o = Outer.new(Inner.new(0))
  o.inner.bump()
  0
end"
check_reject "temporary" "struct Inner
  n: I64
  mut def bump() -> Void
    @n += 1
  end
end
struct Outer
  inner: Inner
end
def mk() -> Outer
  Outer.new(Inner.new(0))
end
def main() -> I32
  mk().inner.bump()
  0
end"
check_reject "temporary" "struct Inner
  n: I64
end
struct Outer
  inner: Inner
end
def mk() -> Outer
  Outer.new(Inner.new(0))
end
def main() -> I32
  mk().inner.n = 5
  0
end"
check_reject "Ptr[Void]" "def bad(p: Ptr[Void]) -> Void
  p.* = 1
end
def main() -> I32
  0
end"
check_reject "unsupported type in string interpolation" "struct Pt
  x: I64
end
def main() -> I32
  p = Pt.new(1)
  _ = \"pt=#{p}\"
  0
end"
check_reject "wrong number of arguments passed to 'yield'" "def gen_two() -> Void
  yield 1, 2
end
def main() -> I32
  gen_two() do |x|
    _ = x
  end
  0
end"
check_reject "type mismatch" "def gen_str() -> Void
  yield \"hello\"
end
def main() -> I32
  gen_str() do |x|
    y: I64 = x
    _ = y
  end
  0
end"
check_reject "wrong number of block parameters for 'each'" "def main() -> I32
  xs = [1, 2, 3]
  xs.each do |a, b|
    _ = a
    _ = b
  end
  0
end"
check_reject "'times' block accepts at most 1 parameter" "def main() -> I32
  3.times do |a, b|
    _ = a
    _ = b
  end
  0
end"
check_reject "requires Ptr[T]" "def main() -> I32
  x: I64 = 1
  p: Ptr[I64]? = &x
  if p != nil
    if p != nil
      p = nil
    end
    _ = p.*
  end
  0
end"
check_reject "requires Ptr[T]" "def main() -> I32
  x: I64 = 1
  p: Ptr[I64]? = &x
  if p != nil
    p = nil
  else
    return 0
  end
  _ = p.*
  0
end"
check_reject "requires Ptr[T]" "def main() -> I32
  x: I64 = 1
  q: Ptr[I64]? = &x
  if q == nil
    return 0
  end
  i: I64 = 0
  while i < 2
    _ = q.*
    q = nil
    i += 1
  end
  0
end"
check_reject "immutable" "def main() -> I32
  const c: I64 = 10
  p = &c
  _ = p
  0
end"
check_reject "immutable" "struct Box
  v: I64
  def bad() -> Ptr[I64]
    &@v
  end
end
def main() -> I32
  0
end"
check_reject "immutable" "struct Counter
  n: I64
  mut def inc() -> Void
    @n += 1
  end
end
def main() -> I32
  const c: Counter? = Counter.new(0)
  c&.inc()
  0
end"
check_reject "missing return value" "def bad_yield() -> I64
  yield 1
end
def main() -> I32
  _ = bad_yield() do |x|
    _ = x
  end
  0
end"
check_reject "hex" "def main() -> I32
  x = 0x
  _ = x
  0
end"
check_reject "attributes are not supported on struct/class/union fields" "struct BadFld
  @[cfg(os = \"linux\")]
  x: I64
end
def main() -> I32
  0
end"
check_reject "must be followed by" "def id[T](x: T) -> T
  x
end
def main() -> I32
  _ = id[I64]
  0
end"
check_reject "multi-pattern" "enum Val
  a(I64)
  b(I64)
end
def main() -> I32
  v = Val.a(1)
  match v
  when .a(x), .b(y)
    _ = x
    _ = y
  end
  0
end"
check_reject "type mismatch" "def main() -> I32
  x: I64 = 1
  match x
  when \"nope\"
    _ = 1
  else
    _ = 2
  end
  0
end"
check_reject "numeric" "def main() -> I32
  _ = -\"abc\"
  0
end"
check_reject "integer" "def main() -> I32
  _ = ~3.14
  0
end"
check_reject "arithmetic operator requires matching numeric operands" "def main() -> I32
  _ = true + \"hi\"
  0
end"
check_reject "bitcast size mismatch" "def main() -> I32
  x: I64 = 1
  _ = bitcast[U8](x)
  0
end"
check_reject "mut" "interface Reader
  def read() -> I64
end
struct MutReader
  n: I64
  mut def read() -> I64
    @n += 1
    @n
  end
end
def use_r[T: Reader](r: T) -> I64
  r.read()
end
def main() -> I32
  _ = use_r(MutReader.new(0))
  0
end"
check_reject "cannot infer type of global" "const a = b + 1
const b = 2
def main() -> I32
  _ = a
  0
end"
check_reject "inside 'defer'" "def helper() -> I64?
  nil
end
def bad() -> I64?
  defer helper()?
  1
end
def main() -> I32
  _ = bad()
  0
end"
check_reject "captured in an active 'defer'" "def bad(flag: Bool) -> I64
  v: I64 = 7
  p: Ptr[I64]? = &v
  if p == nil
    return 0
  end
  defer p.*
  if flag
    p = nil
  end
  1
end
def main() -> I32
  _ = bad(true)
  0
end"
check_reject "type mismatch" "def uncalled_y() -> Void
  x: I64 = \"bad\"
  yield 1
end
def main() -> I32
  0
end"
check_reject "requires Ptr[T]" "def main() -> I32
  x: I64 = 1
  q: Ptr[I64]? = &x
  if q == nil
    return 0
  end
  i: I64 = 0
  while i < 2
    _ = q.*
    if i == 0
      q = nil
    end
    i += 1
  end
  0
end"
check_reject "cannot return value allocated in arena" "def bad_ret() -> Ptr[I32]
  with_arena(64) do |a|
    return a.alloc[I32]()
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = bad_ret()
  0
end"
check_reject "cannot return value allocated in arena" "def bad_slice() -> Ptr[U8]
  with_arena(64) do |a|
    sl = a.alloc_slice[U8](16)
    sub = sl.slice(2, 8)
    return sub.ptr.offset(1)
  end
  Heap.alloc[U8]()
end
def main() -> I32
  _ = bad_slice()
  0
end"
check_reject "cannot return value allocated in arena" "struct ArBadPair
  p: Ptr[I32]
end
def mk_pair(a: Arena) -> ArBadPair
  ArBadPair.new(a.alloc[I32]())
end
def leak_pair() -> ArBadPair
  with_arena(128) do |ar|
    return mk_pair(ar)
  end
  ArBadPair.new(Heap.alloc[I32]())
end
def main() -> I32
  _ = leak_pair()
  0
end"
check_reject "cannot outlive its 'with_arena' block" "def main() -> I32
  out: Ptr[I32]? = nil
  with_arena(64) do |a|
    out = a.alloc[I32]()
  end
  0
end"
check_reject "cannot outlive outer storage" "def main() -> I32
  with_arena(128) do |outer|
    slot = outer.alloc[Ptr[I32]]()
    with_arena(64) do |inner|
      slot.* = inner.alloc[I32]()
    end
  end
  0
end"
check_reject "cannot outlive 'outer_var'" "def main() -> I32
  outer_var: Ptr[I32]? = nil
  with_arena(64) do |a|
    px = &outer_var
    px.* = a.alloc[I32]()
  end
  0
end"
check_reject "cannot return value allocated in arena" "def sneak_alias() -> Ptr[I32]
  with_arena(128) do |a|
    p = a.alloc[Ptr[I32]]()
    q = p
    q.* = a.alloc[I32]()
    return p.*
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = sneak_alias()
  0
end"
check_reject "cannot propagate value allocated in arena" "import result
def bad_try() -> Result[I32, Ptr[U8]]
  with_arena(64) do |a|
    r = Result[I32, Ptr[U8]].err(a.alloc[U8]())
    v = r?
    return Result[I32, Ptr[U8]].ok(v)
  end
  Result[I32, Ptr[U8]].ok(0)
end
def main() -> I32
  _ = bad_try()
  0
end"
check_reject "cannot outlive its 'with_arena' block" "def with_temp_y() -> Void
  with_arena(64) do |inner|
    yield inner.alloc[I32]()
  end
end
def main() -> I32
  outer_p: Ptr[I32]? = nil
  with_temp_y() do |p|
    outer_p = p
  end
  0
end"
check_reject "cannot outlive 'box'" "struct ArMutBox
  p: Ptr[I32]?
  mut def set_p(v: Ptr[I32]) -> Void
    @p = v
  end
end
def main() -> I32
  box = ArMutBox.new(nil)
  with_arena(64) do |a|
    box.set_p(a.alloc[I32]())
  end
  0
end"
check_reject "cannot escape into ArCls.new" "class ArCls
  p: Ptr[I32]
  def initialize(@p: Ptr[I32])
  end
end
def main() -> I32
  with_arena(64) do |a|
    _ = ArCls.new(a.alloc[I32]())
  end
  0
end"
check_reject "cannot contain 'Arena' field" "class ArBadCls
  a: Arena
end
def main() -> I32
  0
end"
check_reject "cannot escape into array literal" "def main() -> I32
  with_arena(64) do |a|
    _ = [a.alloc[I32]()]
  end
  0
end"
check_reject "cannot escape into Array.push" "def main() -> I32
  arr = Array[Ptr[I32]].new()
  with_arena(64) do |a|
    arr.push(a.alloc[I32]())
  end
  0
end"
check_reject "cannot escape into global 'g_ar_p'" "g_ar_p: Ptr[I32]? = nil
def main() -> I32
  with_arena(64) do |a|
    g_ar_p = a.alloc[I32]()
  end
  0
end"
check_reject "cannot escape into captured variable 'p' in closure" "def main() -> I32
  with_arena(64) do |a|
    p = a.alloc[I32]()
    cb = fn() -> I32 do
      p.*
    end
    _ = cb()
  end
  0
end"
check_reject "cannot escape into call to 'wrap_box'" "class ArBox2
  p: Ptr[I32]
  def initialize(@p: Ptr[I32])
  end
end
def wrap_box(p: Ptr[I32]) -> ArBox2
  ArBox2.new(p)
end
def main() -> I32
  with_arena(64) do |a|
    _ = wrap_box(a.alloc[I32]())
  end
  0
end"
check_reject "cannot return value allocated in arena" "@[nogc]
def id_ar_ptr(p: Ptr[I32]) -> Ptr[I32]
  p
end
def call_cb(f: @[nogc] Fn(Ptr[I32]) -> Ptr[I32]) -> Ptr[I32]
  with_arena(64) do |a|
    return f(a.alloc[I32]())
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = call_cb(&id_ar_ptr)
  0
end"
check_reject "cannot escape into Array.push" "def main() -> I32
  arr = Array[Ptr[I32]].new()
  with_arena(128) do |a|
    p: Ptr[I32]? = nil
    i: I64 = 0
    while i < 2
      if p != nil
        arr.push(p)
      end
      p = a.alloc[I32]()
      i += 1
    end
  end
  0
end"
check_reject "cannot pass value allocated in arena" "def main() -> I32
  with_arena(64) do |a|
    p = a.alloc[I32]()
    Heap.free(p)
  end
  0
end"
check_reject "cannot return value allocated in arena" "struct ArIvarBox
  p: Ptr[I32]
  def get_p() -> Ptr[I32]
    @p
  end
end
def bad_ivar_ret() -> Ptr[I32]
  with_arena(64) do |a|
    b = ArIvarBox.new(a.alloc[I32]())
    return b.get_p()
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = bad_ivar_ret()
  0
end"
check_reject "cannot escape into call to 'ArIvarLeak__leak'" "g_ivar_leak: Ptr[I32]? = nil
struct ArIvarLeak
  p: Ptr[I32]
  def leak() -> Void
    g_ivar_leak = @p
  end
end
def main() -> I32
  with_arena(64) do |a|
    b = ArIvarLeak.new(a.alloc[I32]())
    b.leak()
  end
  0
end"
check_reject "cannot return value allocated in arena" "struct ArWrapField
  a: Arena
  def mk() -> Ptr[I32]
    @a.alloc[I32]()
  end
end
def bad_wrap_mk() -> Ptr[I32]
  with_arena(64) do |a|
    return ArWrapField.new(a).mk()
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = bad_wrap_mk()
  0
end"
check_reject "cannot outlive 'out'" "struct ArIvarCopy
  p: Ptr[I32]
  def copy_to(dst: Ptr[Ptr[I32]?]) -> Void
    dst.* = @p
  end
end
def main() -> I32
  out: Ptr[I32]? = nil
  with_arena(64) do |a|
    b = ArIvarCopy.new(a.alloc[I32]())
    b.copy_to(&out)
  end
  0
end"
check_reject "cannot outlive 'x'" "@[nogc]
def fn_write_slot(dst: Ptr[Ptr[I32]?], v: Ptr[I32]) -> Void
  dst.* = v
end
def main() -> I32
  x: Ptr[I32]? = nil
  cb = &fn_write_slot
  with_arena(128) do |a|
    p = a.alloc[I32]()
    cb(&x, p)
  end
  0
end"
check_reject "cannot escape into @[nogc] Fn callback" "g_cl_leak: Ptr[I32]? = nil
def invoke_cb(cb: @[nogc] Fn(Ptr[I32]) -> Void) -> Void
  with_arena(64) do |a|
    cb(a.alloc[I32]())
  end
end
def main() -> I32
  cb = fn(p: Ptr[I32]) -> Void do
    g_cl_leak = p
  end
  invoke_cb(cb)
  0
end"
check_reject "cannot return value allocated in arena" "def invoke_ret_cb(cb: @[nogc] Fn(Ptr[I32]) -> Ptr[I32]) -> Ptr[I32]
  with_arena(64) do |a|
    return cb(a.alloc[I32]())
  end
  Heap.alloc[I32]()
end
def main() -> I32
  cb = fn(p: Ptr[I32]) -> Ptr[I32] do
    p
  end
  _ = invoke_ret_cb(cb)
  0
end"
check_reject "cannot return value allocated in arena" "def bad_sa_slice() -> Slice[I32]
  with_arena(128) do |a|
    return a.alloc[StaticArray[I32, 4]]().*.as_slice
  end
  Heap.alloc_slice[I32](1)
end
def main() -> I32
  _ = bad_sa_slice()
  0
end"
check_reject "cannot return value allocated in arena" "struct ArBoxSA
  arr: StaticArray[I32, 4]
end
def bad_box_sa() -> Slice[I32]
  with_arena(128) do |a|
    box = a.alloc[ArBoxSA]()
    return box.arr.as_slice
  end
  Heap.alloc_slice[I32](1)
end
def main() -> I32
  _ = bad_box_sa()
  0
end"
check_reject "cannot outlive 'x'" "def main() -> I32
  x: Ptr[I32]? = nil
  with_arena(256) do |outer|
    dummy = outer.alloc[Ptr[I32]?]()
    dummy.* = outer.alloc[I32]()
    slot = outer.alloc[Ptr[Ptr[I32]?]]()
    slot.* = &x
    p = outer.alloc[I32]()
    slot.*.* = p
  end
  0
end"
check_reject "cannot return value allocated in arena" "def load_ro_deref(pp: Ptr[Ptr[I32]]) -> Ptr[I32]
  pp.*
end
def bad_ro_deref() -> Ptr[I32]
  with_arena(64) do |a|
    pp = a.alloc[Ptr[I32]]()
    return load_ro_deref(pp)
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = bad_ro_deref()
  0
end"
check_reject "cannot return value allocated in arena" "struct ArRoBox
  p: Ptr[I32]
end
def load_ro_field(b: Ptr[ArRoBox]) -> Ptr[I32]
  b.p
end
def bad_ro_field() -> Ptr[I32]
  with_arena(64) do |a|
    b = a.alloc[ArRoBox]()
    return load_ro_field(b)
  end
  Heap.alloc[I32]()
end
def main() -> I32
  _ = bad_ro_field()
  0
end"
check_reject "cannot escape into Array.push" "def main() -> I32
  arr = Array[Ptr[I32]].new()
  with_arena(256) do |a|
    p0: Ptr[I32]? = nil
    p1: Ptr[I32]? = nil
    p2: Ptr[I32]? = nil
    p3: Ptr[I32]? = nil
    p4: Ptr[I32]? = nil
    p5: Ptr[I32]? = nil
    i: I64 = 0
    while i < 8
      if p5 != nil
        arr.push(p5)
      end
      p5 = p4
      p4 = p3
      p3 = p2
      p2 = p1
      p1 = p0
      p0 = a.alloc[I32]()
      i += 1
    end
  end
  0
end"
check_reject "cannot escape into Array.push" "def main() -> I32
  arr = Array[Ptr[I32]].new()
  with_arena(128) do |a|
    p: Ptr[I32]? = nil
    for i in 0..3
      if i == 0
        p = a.alloc[I32]()
        next
      end
      if p != nil
        arr.push(p)
      end
    end
  end
  0
end"
check_reject "cannot escape into global 'g_asfn'" "g_asfn: (@[nogc] Fn() -> I32)? = nil
def main() -> I32
  with_arena(64) do |a|
    g_asfn = a.alloc[I32]().as_fn[@[nogc] Fn() -> I32]()
  end
  0
end"
check_reject "arena" "def pick_arena_or_heap(flag: Bool, a: Arena) -> Ptr[I32]
  if flag
    return Heap.alloc[I32]()
  else
    a.alloc[I32]()
  end
end
def main() -> I32
  g: Ptr[I32]? = nil
  with_arena(64) do |a|
    g = pick_arena_or_heap(false, a)
  end
  _ = g
  0
end"
check_reject "arena" "def bad_slot_alias() -> Void
  with_arena(64) do |outer|
    p = outer.alloc[Ptr[I32]]()
    with_arena(64) do |inner|
      x = inner.alloc[I32]()
      alias = &x
      p.* = alias.*
    end
  end
end
def main() -> I32
  bad_slot_alias()
  0
end"
check_reject "arena" "def run_opt_cb(cb: (Fn(Ptr[I32]) -> Void)?) -> Void
  if cb != nil
    with_arena(64) do |a|
      cb(a.alloc[I32]())
    end
  end
end
def main() -> I32
  g: Ptr[I32]? = nil
  run_opt_cb(fn(p: Ptr[I32]) -> Void do
    g = p
  end)
  0
end"
check_reject "arena" "def call_branch(cond: Bool) -> Void
  yield cond
end
def main() -> I32
  with_arena(64) do |a|
    outer = a.alloc[I32]()
    with_arena(64) do |b|
      inner = b.alloc[I32]()
      call_branch(true) do |flag|
        if flag
          outer = inner
        end
      end
    end
    _ = outer
  end
  0
end"
check_reject "arena" "def main() -> I32
  p0: Ptr[I32]? = nil
  p1 = &p0
  p2 = &p1
  with_arena(64) do |inner|
    ap = inner.alloc[I32]()
    p2.*.* = ap
  end
  _ = p0
  0
end"
check_reject "type mismatch: expected Ptr_I64, got Ptr_Opt_I64" "def main() -> I32
  x: I64? = 10
  if x != nil
    p: Ptr[I64] = &x
    _ = p
  end
  0
end"
check_reject "cannot apply binary operator to nullable 'T?'" "def loop_step() -> Void
  i: I64 = 0
  while i < 2
    yield i
    i += 1
  end
end
def main() -> I32
  x: I64? = 5
  if x != nil
    loop_step() do |i|
      _ = x + i
      x = nil
    end
  end
  0
end"
check_reject "cannot apply binary operator to nullable 'T?'" "def main() -> I32
  x: I64? = 4
  if x != nil and (match 1 when 1 x = nil; true else false end)
    _ = x + 1
  end
  0
end"
check_reject "recursion" "struct InfRec[T]
  nxt: Ptr[InfRec[Ptr[T]]]?
end
def use_rec[T](v: InfRec[T]) -> Void
end
def main() -> I32
  x = InfRec[I64].zero()
  use_rec(x)
  0
end"
check_reject "payload enum" "@[repr(U32)]
enum BadGenPayload[T]
  none
  some(T)
end
def main() -> I32
  _ = BadGenPayload[I64].none
  0
end"
check_reject "cannot index Ptr[Void]" "def main() -> I32
  p = Heap.alloc[U8]().as_ptr[Void]()
  p[0] = 0.to_u8
  0
end"
check_reject "arena" "class GcHolder
  p: Ptr[I64]?
  def initialize()
    @p = nil
  end
end
def main() -> I32
  h = GcHolder.new()
  ph: Ptr[GcHolder] = &h
  with_arena(64) do |a|
    ph.p = a.alloc[I64]()
  end
  0
end"
check_reject "undefined variable" "def bad_def(a: I64, b: I64 = a + 1) -> I64
  b
end
def main() -> I32
  0
end"
check_reject "help: comments in H start with '#'" "// C comment
def main() -> I32
  0
end"
check_reject "help: define functions in H with 'def" "fn foo() -> I32
  0
end"
check_reject "help: H uses 'nil'" "def main() -> I32
  x = null
  0
end"
check_reject "help: String, Array, and Slice lengths use '.len'" "def main() -> I32
  s = \"hi\"
  s.length.to_i32
end"
check_reject "help: String, Array, and Slice expose length via '.len'" "def main() -> I32
  s = \"hi\"
  len(s).to_i32
end"
check_reject "help: string interpolation in H uses '#{expr}'" "def main() -> I32
  x = 1
  y = \$x
  0
end"
check_reject "help: use an explicit Bool comparison" "def main() -> I32
  n: I64 = 1
  if n
    return 1
  end
  0
end"
check_reject "help: H requires explicit integer conversions between I64 and I32" "def main() -> I32
  y: I64 = 1
  x: I32 = y
  x
end"
check_reject "help: H does not implicitly convert I64 to String" "def main() -> I32
  s: String = 42
  0
end"
check_reject "help: 'const' bindings and function parameters cannot be reassigned" "def f(p: I64) -> I64
  p = 2
  p
end
def main() -> I32
  0
end"
echo "  110 negative SPEC, soundness, and diagnostic cases passed"

# CLI flag & tool regression checks (--emit-llvm -o, --emit-c-header, hlcheck/hlrun strict flags)
cat << 'EOF' > "$TMP_DIR/cli_emit_test.hln"
const cli_magic: U32 = 0x1234

@[align(16)]
struct Aligned16
  a: U64
  buf: StaticArray[U8, 8]
end
@[export]
def add_cli(x: I32, y: I32) -> I32
  x + y
end
EOF
"$HLC" --emit-llvm "$TMP_DIR/cli_emit_test.hln" -o "$TMP_DIR/cli_out.ll"
grep -Fq "define" "$TMP_DIR/cli_out.ll"
"$HLC" --emit-c-header "$TMP_DIR/cli_out.h" "$TMP_DIR/cli_emit_test.hln"
test -s "$TMP_DIR/cli_out.h"
printf '#include "%s"\nint dummy(void) { return add_cli(1, (int32_t)G_main__cli_magic); }\n' "$TMP_DIR/cli_out.h" > "$TMP_DIR/cli_hdr_chk.c"
"$CC" -std=c11 -Wall -Wextra -Werror -fsyntax-only "$TMP_DIR/cli_hdr_chk.c"
check_missing_ext() {
  rc=0
  output="$("$BUILD_DIR/bin/hlcheck" --ext "$@" 2>&1)" || rc=$?
  if [ "$rc" -ne 2 ] || ! printf '%s\n' "$output" | grep -Fq "missing value for option '--ext'"; then
    echo "FAIL: expected missing --ext value (exit 2), got $rc: $output" >&2
    exit 1
  fi
}
check_missing_ext
check_missing_ext --json foo
check_missing_ext -- -foo

if "$BUILD_DIR/bin/hlcheck" --unknown-flag apps/hlcheck >/dev/null 2>&1; then
  echo "FAIL: hlcheck accepted unknown flag" >&2
  exit 1
fi
if "$BUILD_DIR/bin/hlrun" --json "$BUILD_DIR/bin" hlcheck >/dev/null 2>&1; then
  echo "FAIL: hlrun accepted --json without --capture" >&2
  exit 1
fi
if "$BUILD_DIR/bin/hlrun" --list --check "$BUILD_DIR/bin" >/dev/null 2>&1; then
  echo "FAIL: hlrun accepted conflicting --list and --check flags" >&2
  exit 1
fi
"$PYTHON" - "$TMP_DIR/nul_tail.hln" "$TMP_DIR/BAD.JSON" << 'PY'
import pathlib, sys
p_nul, p_json = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
p_nul.write_bytes(b"def ok() -> Void\nend\n" + b"#" * 9000 + b"\n\x00\n")
p_json.write_text("{bad json}\n")
PY
nul_json="$("$BUILD_DIR/bin/hlcheck" --json "$TMP_DIR/nul_tail.hln")"
echo "$nul_json" | grep -Fq '"binary_skipped":1'
echo "$nul_json" | grep -Fq '"files_checked":0'
if "$BUILD_DIR/bin/hlcheck" "$TMP_DIR/BAD.JSON" >/dev/null 2>&1; then
  echo "FAIL: hlcheck missed invalid JSON in uppercase .JSON file" >&2
  exit 1
fi

# Non-I32 main() return types (U8 and Bool) must compile and exit cleanly
cat << 'EOF' > "$TMP_DIR/main_u8.hln"
def main() -> U8
  0
end
EOF
"$HLC" "$TMP_DIR/main_u8.hln" --runtime "$RT" -o "$TMP_DIR/main_u8_bin"
"$TMP_DIR/main_u8_bin"

cat << 'EOF' > "$TMP_DIR/main_bool.hln"
def main() -> Bool
  false
end
EOF
"$HLC" "$TMP_DIR/main_bool.hln" --runtime "$RT" -o "$TMP_DIR/main_bool_bin"
"$TMP_DIR/main_bool_bin"

# hlfmt stdin: preserve stdout exactly, including the final newline.
printf 'def main()\n  puts("hi")\nend\n' > "$TMP_DIR/fmt_expected.hln"
printf 'def main()\nputs("hi")\nend' | "$BUILD_DIR/bin/hlfmt" - > "$TMP_DIR/fmt_pipe.hln"
cmp "$TMP_DIR/fmt_expected.hln" "$TMP_DIR/fmt_pipe.hln"
"$BUILD_DIR/bin/hlfmt" --check - < "$TMP_DIR/fmt_pipe.hln"
if "$BUILD_DIR/bin/hlfmt" --write - < "$TMP_DIR/fmt_pipe.hln" 2>/dev/null; then
  echo "FAIL: hlfmt accepted --write on stdin" >&2
  exit 1
fi

# hlfmt regression: match arm containing if/end and multi-line string literal preservation
cat << 'EOF' > "$TMP_DIR/fmt_test.hln"
def demo(x: I64) -> String
  match x
  when 1
    if x > 0
      _ = 1
    end
  when 2
    _ = 2
  end
  s = "line 1
    indented line

end # not a real end
"
  s
end
EOF
"$BUILD_DIR/bin/hlfmt" --check "$TMP_DIR/fmt_test.hln"
cat << 'EOF' > "$TMP_DIR/fmt_iface_test.hln"
interface Reader
  def read_u8() -> U8
  @[nogc]
  def len() -> Usize
end

@[nogc]
mut def bump_counter(x: I64) -> I64
  xs = [
    1,
    2
  ]
  x + xs[0]
end
EOF
"$BUILD_DIR/bin/hlfmt" --check "$TMP_DIR/fmt_iface_test.hln"
if "$BUILD_DIR/bin/hlfmt" --unknown-flag "$TMP_DIR/fmt_iface_test.hln" >/dev/null 2>&1; then
  echo "FAIL: hlfmt accepted unknown flag" >&2
  exit 1
fi

echo "=== 7. Multi-module visibility & ambiguity checks ==="
cat << 'EOF' > "$TMP_DIR/mod_leaf.hln"
struct SecretBox
  val: I64
end
EOF
cat << 'EOF' > "$TMP_DIR/mod_mid.hln"
import mod_leaf
def open_secret() -> SecretBox
  SecretBox.new(77)
end
EOF
cat << 'EOF' > "$TMP_DIR/mod_dup1.hln"
struct SharedCfg
  port: I64
end
interface Measurable
  def measure() -> I64
end
EOF
cat << 'EOF' > "$TMP_DIR/mod_dup2.hln"
struct SharedCfg
  port: I64
end
interface Measurable
  def measure() -> I64
end
EOF

cat << 'EOF' > "$TMP_DIR/mod_pos.hln"
import mod_mid
def main() -> I32
  b = mod_mid.open_secret()
  puts("#{b.val}")
  0
end
EOF
mpos="$("$HLC" run --runtime "$RT" "$TMP_DIR/mod_pos.hln")"
if [ "$mpos" != "77" ]; then
  echo "FAIL: multi-module positive test got '$mpos'" >&2
  exit 1
fi

check_reject "unknown type 'SecretBox'" "import mod_mid
def main() -> I32
  x: SecretBox = mod_mid.open_secret()
  _ = x
  0
end"
check_reject "ambiguous type 'SharedCfg'" "import mod_dup1
import mod_dup2
def take(c: SharedCfg) -> I64
  c.port
end
def main() -> I32
  0
end"
check_reject "ambiguous interface 'Measurable'" "import mod_dup1
import mod_dup2
struct Item < Measurable
  n: I64
  def measure() -> I64
    @n
  end
end
def main() -> I32
  0
end"
echo "  multi-module checks passed"

# Binary Embed.bytes check (embedded NUL bytes + PNG magic) & missing-file compile error
printf '\211PNG\r\n\032\n\000\000\000\r\377\000B' > "$TMP_DIR/embed_bin.dat"
cat << 'EOF' > "$TMP_DIR/embed_bin_test.hln"
def main() -> I32
  b = Embed.bytes("embed_bin.dat")
  if b.len != 15
    puts("bad_len=#{b.len}")
    return 1
  end
  if b[0] != 0x89 or b[1] != 'P' or b[8] != 0 or b[12] != 0xFF or b[13] != 0 or b[14] != 0x42
    puts("bad_bytes")
    return 1
  end
  puts("embed_bin_ok=#{b.len}")
  0
end
EOF
eb_out="$("$HLC" run --runtime "$RT" "$TMP_DIR/embed_bin_test.hln")"
if [ "$eb_out" != "embed_bin_ok=15" ]; then
  echo "FAIL: binary Embed.bytes got '$eb_out'" >&2
  exit 1
fi
check_reject "Embed.bytes: file not found" "def main() -> I32
  _ = Embed.bytes(\"does_not_exist_12345.bin\")
  0
end"
echo "  binary Embed.bytes checks passed"

echo "=== 8. Native interop bridges (C, C++, V) ==="
"$BUILD_DIR/bin/hl-bindgen-cpp" examples/cpp_interop/counter.hpp \
  --out-cpp "$TMP_DIR/counter_shim.cpp" \
  --out-hl examples/cpp_interop/counter_bind.hln
"$CXX" -std=c++17 -O2 -I. -c "$TMP_DIR/counter_shim.cpp" -o "$TMP_DIR/counter_shim.o"
cpp_out="$("$HLC" run --runtime "$RT" examples/cpp_interop/main.hln "$TMP_DIR/counter_shim.o" "$CXX_STDLIB")"
if [ "$cpp_out" != "cpp v1=15 v2=42 err=negative delta not allowed after=42 reset=0 clamp=100,0" ]; then
  echo "FAIL: C++ interop got '$cpp_out'" >&2
  exit 1
fi
echo "  C++ interop passed"

# Real-header C++17 interop (namespace, class, overloads, enum class, std::string, exceptions)
"$BUILD_DIR/bin/hl-bindgen-cpp" examples/cpp_real_header/ledger.hpp \
  --out-cpp "$TMP_DIR/ledger_shim.cpp" \
  --out-hl examples/cpp_real_header/ledger_bind.hln
"$CXX" -std=c++17 -Wall -Wextra -Werror -O2 -I. -c "$TMP_DIR/ledger_shim.cpp" -o "$TMP_DIR/ledger_shim.o"
ledger_out="$("$HLC" run --runtime "$RT" examples/cpp_real_header/main.hln "$TMP_DIR/ledger_shim.o" "$CXX_STDLIB")"
if [ "$ledger_out" != "ledger a:Ada=25 b:Grace=120(rent) b1=150 b2=120 kind=withdraw tag=tx:fee err=insufficient funds after=120" ]; then
  echo "FAIL: C++ real-header interop got '$ledger_out'" >&2
  exit 1
fi
echo "  C++ real-header interop passed (namespace, class, overload, enum class, std::string)"

# MSVC ABI (--abi msvc --dll) bindgen regression check (LLP64 types, __declspec/__cdecl stripping, HL_CPP_API, catch (...))
cat << 'EOF' > "$TMP_DIR/msvc_sample.hpp"
#pragma once
// @hl-instantiate win_id<long>
template <typename T>
T __cdecl win_id(T x) { return x; }

class __declspec(dllexport) WinCalc {
public:
  __declspec(dllexport) WinCalc(long init);
  long __cdecl scale(unsigned long factor, __int64 bias);
  unsigned __int64 __stdcall total() const;
};
EOF
"$BUILD_DIR/bin/hl-bindgen-cpp" "$TMP_DIR/msvc_sample.hpp" --abi msvc --dll \
  --out-cpp "$TMP_DIR/msvc_shim.cpp" \
  --out-hl "$TMP_DIR/msvc_bind.hln"
grep -Fq 'HL_CPP_API' "$TMP_DIR/msvc_shim.cpp"
grep -Fq '#define HL_CPP_DLL 1' "$TMP_DIR/msvc_shim.cpp"
grep -Fq '__declspec(dllexport)' "$TMP_DIR/msvc_shim.cpp"
grep -Fq 'catch (...)' "$TMP_DIR/msvc_shim.cpp"
grep -Fq 'def c_WinCalc_new(init: I32) -> Ptr[Void]' "$TMP_DIR/msvc_bind.hln"
grep -Fq 'def c_WinCalc_scale(self_ptr: Ptr[Void], factor: U32, bias: I64) -> I32' "$TMP_DIR/msvc_bind.hln"
grep -Fq 'def c_WinCalc_total(self_ptr: Ptr[Void]) -> U64' "$TMP_DIR/msvc_bind.hln"
grep -Fq 'def win_id_i32(x: I32) -> I32 = "win_id_i32"' "$TMP_DIR/msvc_bind.hln"
cat << 'EOF' > "$TMP_DIR/cpp_edge.hpp"
enum EdgeFlags {
  FLAG_BASE = 1 << 2,
  FLAG_NEXT = FLAG_BASE | 1
};
class Box {
  friend class Helper;
public:
  Box(int def);
  int const* data() const;
  int end(int class_val) const;
};
EOF
"$BUILD_DIR/bin/hl-bindgen-cpp" "$TMP_DIR/cpp_edge.hpp" \
  --out-cpp "$TMP_DIR/cpp_edge_shim.cpp" \
  --out-hl "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'flag_base' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'flag_next' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'return 4' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'return 5' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'def c_Box_new(def_val: I32)' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'def data() -> Ptr[Void]?' "$TMP_DIR/cpp_edge_bind.hln"
grep -Fq 'def end_val(class_val: I32) -> I32' "$TMP_DIR/cpp_edge_bind.hln"
echo "  MSVC hl-bindgen-cpp (--abi msvc --dll) check passed"

# V interop: std/interop/v ABI + hl-bindgen-v (direct, --emit-v-shim, --from-h) + live bidirectional V <-> H tests when `v` is installed
"$BUILD_DIR/bin/hl-bindgen-v" examples/v_interop/vmath.v --out-hl examples/v_interop/vmath_bind.hln
grep -Fq 'enum OpKind' examples/v_interop/vmath_bind.hln
grep -Fq 'struct Vec2' examples/v_interop/vmath_bind.hln
grep -Fq 'def vmath_apply(a: I64, b: I64, op: OpKind) -> I64 = "vmath_apply"' examples/v_interop/vmath_bind.hln
grep -Fq 'def vmath_greeting() -> VString = "vmath_greeting"' examples/v_interop/vmath_bind.hln

# Verify directory scan + --emit-v-shim + --from-h codegen even without `v` installed
"$BUILD_DIR/bin/hl-bindgen-v" examples/v_interop/vpkg \
  --emit-v-shim "$TMP_DIR/check_ledger_shim.v" \
  --out-hl "$TMP_DIR/check_ledger_bind.hln"
grep -Fq '@[repr(U8)]' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'coeffs: StaticArray[F64, 4]' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'cb: @[nogc] Fn(I64, I64) -> I64' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'def maybe_div(a: I64, b: I64) -> I64?' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'def checked_div(a: I64, b: I64) -> Result[F64, String]' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'def make_scores() -> VMap = "hlv_make_scores"' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq 'def double_in_place(xs: Ptr[VArray]) -> I64 = "hlv_double_in_place"' "$TMP_DIR/check_ledger_bind.hln"
grep -Fq "pub fn hlv_packet_scale(mut hlv_self Packet, hlv_p0 f64) f64" "$TMP_DIR/check_ledger_shim.v"

"$BUILD_DIR/bin/hl-bindgen-v" --from-h examples/v_interop/hlib.hln \
  --out-v "$TMP_DIR/check_hlib_bind.v" --module main --header hlib.h --obj hlib.o
grep -Fq 'pub const h_magic = u32(42)' "$TMP_DIR/check_hlib_bind.v"
grep -Fq 'pub enum HOp as u8' "$TMP_DIR/check_hlib_bind.v"
grep -Fq 'vals [4]i64' "$TMP_DIR/check_hlib_bind.v"
grep -Fq 'pub fn h_sum_vec4(v &Vec4Sum) i64' "$TMP_DIR/check_hlib_bind.v"
cat << 'EOF' > "$TMP_DIR/v_edge.v"
module v_edge
// /* comment with block opener must stay line comment
pub fn v_add_i32(a int, b int) int { return a + b }
pub fn v_opt_ptr() ?voidptr { return none }
EOF
"$BUILD_DIR/bin/hl-bindgen-v" "$TMP_DIR/v_edge.v" \
  --emit-v-shim "$TMP_DIR/v_edge_shim.v" \
  --out-hl "$TMP_DIR/v_edge_bind.hln"
grep -Fq 'def v_add_i32(a: I32, b: I32) -> I32' "$TMP_DIR/v_edge_bind.hln"
grep -Fq 'def v_opt_ptr() -> Ptr[Void]?' "$TMP_DIR/v_edge_bind.hln"
if grep -Fq '??' "$TMP_DIR/v_edge_bind.hln"; then
  echo "FAIL: hl-bindgen-v emitted double optional '??'" >&2
  exit 1
fi
"$HLC" -c "$TMP_DIR/cpp_edge_bind.hln" -o "$TMP_DIR/cpp_edge_bind.o"
"$HLC" -c "$TMP_DIR/v_edge_bind.hln" -o "$TMP_DIR/v_edge_bind.o"

cat << 'EOF' > "$TMP_DIR/v_abi_unit.hln"
import "std/interop/v" as v

def main() -> I32
  if sizeof[VString]() != 24 or sizeof[VArray]() != 48 or sizeof[VDenseArray]() != 64 or sizeof[VMapData]() != 160 or sizeof[VMap]() != 8
    puts("bad_v_abi_sizes")
    return 1
  end
  vs = v.string_from_h("hello-v")
  if vs.len != 7 or vs.is_lit != 1 or !v.string_eq_h(vs, "hello-v") or v.string_eq_h(vs, "other")
    puts("bad_vstring")
    return 2
  end
  back = v.string_to_h(vs)
  if back != "hello-v"
    puts("bad_vstring_roundtrip")
    return 3
  end
  buf = StaticArray[I64, 3].zero()
  buf[0] = 10
  buf[1] = 20
  buf[2] = 30
  va = v.array_from_slice[I64](buf.as_slice)
  if va.len != 3 or va.element_size != 8 or (v.array_get_i64(va, 1) ?? 0) != 20
    puts("bad_varray")
    return 4
  end
  if !v.array_set_i64(va, 1, 99) or buf[1] != 99
    puts("bad_varray_set")
    return 5
  end
  arr_h = v.array_to_h_i64(va)
  if arr_h.len != 3 or arr_h[0] != 10 or arr_h[1] != 99 or arr_h[2] != 30
    puts("bad_varray_to_h")
    return 6
  end
  empty_m = VMap.zero()
  if v.map_len(empty_m) != 0 or v.map_has_string(empty_m, "x")
    puts("bad_vmap_empty")
    return 7
  end
  puts("v_abi_ok")
  0
end
EOF
vabi_out="$("$HLC" run --runtime "$RT" "$TMP_DIR/v_abi_unit.hln")"
if [ "$vabi_out" != "v_abi_ok" ]; then
  echo "FAIL: std/interop/v ABI test got '$vabi_out'" >&2
  exit 1
fi
echo "  V bindgen (hl-bindgen-v) & std/interop/v ABI check passed"

if command -v v >/dev/null 2>&1; then
  mkdir -p "$TMP_DIR/v_interop"
  # 1. Direct @[export] H -> V (-gc none)
  v -shared -gc none -o "$TMP_DIR/v_interop/libvmath" examples/v_interop/vmath.v
  "$HLC" examples/v_interop/main.hln --runtime "$RT" \
    -L"$TMP_DIR/v_interop" -lvmath -Wl,-rpath,"$TMP_DIR/v_interop" \
    -o "$TMP_DIR/v_interop/h_calls_v"
  hv_out="$("$TMP_DIR/v_interop/h_calls_v")"
  if [ "$hv_out" != "apply=52 dot=26 slen=7 sum=100 greet=hello from V" ]; then
    echo "FAIL: H calling V got '$hv_out'" >&2
    exit 1
  fi

  # 2. Full V module + --emit-v-shim + GC-enabled v -shared (methods, callbacks, Option, Result, Map, mutable array)
  mkdir -p "$TMP_DIR/v_interop/vpkg"
  cp examples/v_interop/vpkg/ledger.v "$TMP_DIR/v_interop/vpkg/"
  "$BUILD_DIR/bin/hl-bindgen-v" "$TMP_DIR/v_interop/vpkg" \
    --emit-v-shim "$TMP_DIR/v_interop/vpkg/ledger_shim.v" \
    --out-hl "$TMP_DIR/v_interop/ledger_bind.hln"
  v -shared -o "$TMP_DIR/v_interop/libvpkg" "$TMP_DIR/v_interop/vpkg"
  cp examples/v_interop/rich_main.hln "$TMP_DIR/v_interop/rich_main.hln"
  "$HLC" "$TMP_DIR/v_interop/rich_main.hln" --runtime "$RT" \
    -L"$TMP_DIR/v_interop" -lvpkg -Wl,-rpath,"$TMP_DIR/v_interop" \
    -o "$TMP_DIR/v_interop/h_calls_v_rich"
  hvr_out="$("$TMP_DIR/v_interop/h_calls_v_rich")"
  if [ "$hvr_out" != "rich_v_ok scaled=25 cb=43 div=4.5 map=35 tag=v:ok dsum=40" ]; then
    echo "FAIL: H calling V (rich GC + shim) got '$hvr_out'" >&2
    exit 1
  fi

  # 3. V -> H manual C.* binding
  "$HLC" -c --no-gc --freestanding --emit-c-header "$TMP_DIR/v_interop/hlib.h" \
    examples/v_interop/hlib.hln -o "$TMP_DIR/v_interop/hlib.o"
  cp examples/v_interop/call_h.v "$TMP_DIR/v_interop/call_h.v"
  (cd "$TMP_DIR/v_interop" && v -o v_calls_h call_h.v)
  vh_out="$("$TMP_DIR/v_interop/v_calls_h")"
  if [ "$vh_out" != "from H: sum=13 prod=42" ]; then
    echo "FAIL: V calling H got '$vh_out'" >&2
    exit 1
  fi

  # 4. V -> H auto-generated via hl-bindgen-v --from-h
  mkdir -p "$TMP_DIR/v_interop/hv_gen"
  cp "$TMP_DIR/v_interop/hlib.h" "$TMP_DIR/v_interop/hlib.o" "$TMP_DIR/v_interop/hv_gen/"
  "$BUILD_DIR/bin/hl-bindgen-v" --from-h examples/v_interop/hlib.hln \
    --out-v "$TMP_DIR/v_interop/hv_gen/hlib_bind.v" --module main --header hlib.h --obj hlib.o
  cat << 'EOF' > "$TMP_DIR/v_interop/hv_gen/main.v"
module main

fn main() {
	p := h_compute_pair(6, 7)
	m := h_apply_op(6, 7, .mul)
	a := h_apply_op(6, 7, .add)
	mut v4 := Vec4Sum{
		vals: [i64(10), 20, 30, 40]!
		total: 0
	}
	s := h_sum_vec4(&v4)
	println('h_from_v magic=${h_magic} pair=${p.sum}/${p.prod} mul=${m} add=${a} v4=${s}/${v4.total}')
	if h_magic != 42 || p.sum != 13 || p.prod != 42 || m != 42 || a != 13 || s != 100 || v4.total != 100 {
		exit(1)
	}
}
EOF
  (cd "$TMP_DIR/v_interop/hv_gen" && v -o v_calls_h_gen .)
  vhg_out="$("$TMP_DIR/v_interop/hv_gen/v_calls_h_gen")"
  if [ "$vhg_out" != "h_from_v magic=42 pair=13/42 mul=42 add=13 v4=100/100" ]; then
    echo "FAIL: V calling H (--from-h) got '$vhg_out'" >&2
    exit 1
  fi
  echo "  Bidirectional V <-> H interop passed (direct -gc none, GC + --emit-v-shim, V -> H manual & --from-h)"
fi

# Native compiler-integrated imports (.hpp, .h, and multi-module .v) + [interop] manifest + hl-lsp
mkdir -p "$TMP_DIR/native_interop"
cat << 'EOF' > "$TMP_DIR/native_interop/h.toml"
[package]
name = "native_interop_proj"
version = "0.1.0"
entry = "main.hln"

[interop]
cpp_std = "c++17"
cpp_sources = ["extra_impl.cpp"]
cpp_templates = ["scale_t:double"]
auto_sibling_cpp = true
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/vec.hpp"
#pragma once
#include <stdexcept>

struct PodPt { int x; int y; };

class Accum {
  int val;
public:
  Accum(int init) : val(init) {}
  void add(int d) {
    if (d < 0) throw std::runtime_error("neg");
    val += d;
  }
  int get() const { return val; }
};

template <typename T>
T scale_t(T v, T k) { return v * k; }
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/extra.hpp"
#pragma once
int extra_mul(int a, int b);
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/extra_impl.cpp"
#include "extra.hpp"
int extra_mul(int a, int b) { return a * b; }
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/sib.hpp"
#pragma once
int sib_inc(int x);
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/sib.cpp"
#include "sib.hpp"
int sib_inc(int x) { return x + 1; }
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/capi.h"
#pragma once
static inline int c_add_ten(int x) { return x + 10; }
EOF
cat << 'EOF' > "$TMP_DIR/native_interop/main.hln"
import "vec.hpp" as vec
import "extra.hpp" as extra
import "sib.hpp" as sib
import "capi.h" as capi

def main() -> I32
  p = PodPt.new(3, 4)
  acc = Accum.new(10)
  defer acc.destroy()
  acc.add(32)
  acc.add(-1)
  err_s = vec.last_error() ?? ""
  sc = vec.scale_t_f64(2.5, 4.0)
  em = extra.extra_mul(6, 7)
  si = sib.sib_inc(41)
  ca = capi.c_add_ten(5)
  puts("native_cpp pod=#{p.x + p.y} acc=#{acc.get()} err=#{err_s} sc=#{sc} em=#{em} si=#{si} ca=#{ca}")
  0
end
EOF
ncpp_out="$("$HLC" run "$TMP_DIR/native_interop" --runtime "$RT")"
if [ "$ncpp_out" != "native_cpp pod=7 acc=42 err=neg sc=10 em=42 si=42 ca=15" ]; then
  echo "FAIL: native .hpp/.h import got '$ncpp_out'" >&2
  exit 1
fi
# Second run exercises cached glue objects
ncpp_out2="$("$HLC" run "$TMP_DIR/native_interop" --runtime "$RT")"
if [ "$ncpp_out2" != "$ncpp_out" ]; then
  echo "FAIL: cached native .hpp/.h import got '$ncpp_out2'" >&2
  exit 1
fi
if command -v v >/dev/null 2>&1; then
  mkdir -p "$TMP_DIR/native_v_proj"
  cat << 'EOF' > "$TMP_DIR/native_v_proj/calc.v"
module calc
pub struct Pair {
pub:
	a i64
	b i64
}
pub fn (p Pair) sum() i64 { return p.a + p.b }
pub fn safe_div(a i64, b i64) !i64 {
	if b == 0 { return error('zero') }
	return a / b
}
EOF
  cat << 'EOF' > "$TMP_DIR/native_v_proj/util.v"
module util
pub fn triple(x i64) i64 { return x * 3 }
EOF
  cat << 'EOF' > "$TMP_DIR/native_v_proj/main.hln"
import "std/result" as result
import "calc.v" as calc
import "util.v" as util

def main() -> I32
  vp = Pair.new(20, 22)
  vs = calc.pair_sum(&vp)
  d_ok = calc.safe_div(84, 2).unwrap_or(0)
  d_err = calc.safe_div(84, 0).err_val() ?? ""
  ut = util.triple(14)
  puts("native_v vs=#{vs} dok=#{d_ok} derr=#{d_err} ut=#{ut}")
  0
end
EOF
  nv_out="$("$HLC" run "$TMP_DIR/native_v_proj/main.hln" --runtime "$RT")"
  if [ "$nv_out" != "native_v vs=42 dok=42 derr=zero ut=42" ]; then
    echo "FAIL: native multi-module .v import got '$nv_out'" >&2
    exit 1
  fi
fi
if [ -n "$PYTHON" ]; then
  "$PYTHON" - "$BUILD_DIR/bin/hl-lsp" "$TMP_DIR/native_interop/main.hln" << 'PY'
import json, pathlib, subprocess, sys
lsp_bin, doc_path = sys.argv[1], pathlib.Path(sys.argv[2]).resolve()
uri = doc_path.as_uri()
text = doc_path.read_text()
def frame(obj):
    raw = json.dumps(obj).encode()
    return f"Content-Length: {len(raw)}\r\n\r\n".encode() + raw
payload = b"".join([
    frame({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"rootUri": doc_path.parent.as_uri(), "capabilities": {}}}),
    frame({"jsonrpc": "2.0", "method": "initialized", "params": {}}),
    frame({"jsonrpc": "2.0", "method": "textDocument/didOpen", "params": {"textDocument": {"uri": uri, "languageId": "h", "version": 1, "text": text}}}),
    frame({"jsonrpc": "2.0", "id": 2, "method": "textDocument/hover", "params": {"textDocument": {"uri": uri}, "position": {"line": 12, "character": 12}}}),
    frame({"jsonrpc": "2.0", "id": 3, "method": "shutdown", "params": None}),
    frame({"jsonrpc": "2.0", "method": "exit", "params": None}),
])
proc = subprocess.run([lsp_bin], input=payload, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20)
out = proc.stdout.decode(errors="replace")
assert '"diagnostics":[]' in out.replace(" ", ""), f"expected zero LSP diagnostics for native .hpp imports: {out}"
assert "scale_t_f64" in out or "F64" in out, f"expected hover info for imported C++ symbol: {out}"
PY
fi
echo "  Native compiler-integrated imports (.hpp, .h, multi-module .v) and hl-lsp checks passed"

echo "=== 9. Systems ABI, --no-gc libraries, inline/external asm, and negative typecheck gates ==="
ver_out="$("$HLC" --version)"
if [ "$ver_out" != "hlc 0.5.6" ]; then
  echo "FAIL: expected 'hlc 0.5.6' from --version, got '$ver_out'" >&2
  exit 1
fi

# Verify inline fast-path bounds & slice checks still emit exact H runtime panic diagnostics on OOB
cat << 'EOF' > "$TMP_DIR/oob_idx.hln"
def main() -> I32
  xs = [10, 20, 30]
  puts("#{xs[3]}")
  0
end
EOF
"$HLC" -O3 "$TMP_DIR/oob_idx.hln" --runtime "$RT" -o "$TMP_DIR/oob_idx_bin"
if (ulimit -c 0; "$TMP_DIR/oob_idx_bin") 2>"$TMP_DIR/oob_idx.err"; then
  echo "FAIL: expected OOB index binary to panic" >&2
  exit 1
fi
grep -Fq "H runtime panic: index 3 out of bounds for length 3" "$TMP_DIR/oob_idx.err"

cat << 'EOF' > "$TMP_DIR/oob_sl.hln"
def main() -> I32
  xs = [10, 20, 30]
  s = xs.as_slice.slice(2, 5)
  puts("#{s.len}")
  0
end
EOF
"$HLC" -O3 "$TMP_DIR/oob_sl.hln" --runtime "$RT" -o "$TMP_DIR/oob_sl_bin"
if (ulimit -c 0; "$TMP_DIR/oob_sl_bin") 2>"$TMP_DIR/oob_sl.err"; then
  echo "FAIL: expected invalid slice binary to panic" >&2
  exit 1
fi
grep -Fq "H runtime panic: slice range 2..5 out of bounds for length 3" "$TMP_DIR/oob_sl.err"

# Negative compile-time rejection gates (including String? == String bug fix, static_assert, bitcast, --no-gc, atomics)
check_reject "cannot apply binary operator to nullable 'T?'" "def main() -> I32
  s: String? = \"abc\"
  if s == \"abc\"
    return 1
  end
  0
end"

check_reject "static_assert failed: bad packed size" "@[packed]
struct P5
  a: U8
  b: U32
end
static_assert(sizeof[P5]() == 8, \"bad packed size\")
def main() -> I32
  0
end"

check_reject "bitcast size mismatch" "def main() -> I32
  _ = bitcast[U64](1.to_u32)
  0
end"

check_reject "unsupported memory ordering" "def main() -> I32
  x: I64 = 1
  p = &x
  _ = p.atomic_load(2)
  0
end"

cat << 'EOF' > "$TMP_DIR/bad_nogc.hln"
def main() -> I32
  xs = [1, 2, 3]
  xs.len.to_i32
end
EOF
if "$HLC" --no-gc "$TMP_DIR/bad_nogc.hln" -o "$TMP_DIR/bad_nogc" >/dev/null 2>&1; then
  echo "FAIL: --no-gc accepted GC array literal" >&2
  exit 1
fi
echo "  negative systems/typecheck checks passed"

# External assembly file (.s) + --no-gc --static-lib (.a) + --no-gc --shared (.so) + global_asm + naked + .rodata COM vtable + C ms_abi harness
cat << 'EOF' > "$TMP_DIR/ext_helper.s"
.text
.globl hl_ext_asm_mul_add
hl_ext_asm_mul_add:
  imulq %rsi, %rdi
  addq %rdx, %rdi
  movq %rdi, %rax
  retq
EOF

cat << 'EOF' > "$TMP_DIR/hsys_lib.hln"
import "std/sync" as sync
import "std/hash/sha256" as sha256

global_asm(".text\n.globl hl_gasm_sub\nhl_gasm_sub:\n  movq %rdi, %rax\n  subq %rsi, %rax\n  retq\n")

extern "C" def hl_ext_asm_mul_add(a: I64, b: I64, c: I64) -> I64 = "hl_ext_asm_mul_add"
extern "C" def hl_gasm_sub(a: I64, b: I64) -> I64 = "hl_gasm_sub"
extern "C" g_c_scale: I64 = "g_c_scale"

@[repr(C)]
struct HsysComVtbl
  eval_win64: @[nogc] @[callconv("win64")] Fn(I64, I64, I64, I64, I64, I64) -> I64
  hash_first_byte: @[nogc] Fn(Ptr[U8], Usize) -> U8
end

@[export("hl_win64_calc")]
@[callconv("win64")]
def win64_calc(a: I64, b: I64, c: I64, d: I64, e: I64, f: I64) -> I64
  base = hl_ext_asm_mul_add(a, b, c) + hl_gasm_sub(d, e)
  base + f * g_c_scale
end

@[export("hl_naked_triple")]
@[callconv("naked")]
def naked_triple(x: I64) -> I64
  asm("leaq (%rdi, %rdi, 2), %rax\nretq")
end

def sha256_head(ptr: Ptr[U8], len: Usize) -> U8
  # Construct Slice[U8] over caller buffer via arena copy for pure nogc test
  if len == 0
    return 0xe3
  end
  tmp = StaticArray[U8, 3].zero()
  tmp[0] = ptr[0]
  tmp[1] = ptr[1]
  tmp[2] = ptr[2]
  d = sha256.digest(tmp.as_slice)
  d[0]
end

@[export("hl_hsys_vtbl")]
const g_vtbl: HsysComVtbl = HsysComVtbl.new(&win64_calc, &sha256_head)

@[export("hl_hsys_lut")]
const g_lut: StaticArray[U32, 4] = [0x11111111, 0x22222222, 0x33333333, 0x44444444]

@[export("hl_hsys_counter")]
g_counter: AtomicI64 = AtomicI64.zero()

@[export("hl_hsys_bump")]
def bump_counter(delta: I64) -> I64
  g_counter.fetch_add(delta) + delta
end
EOF

"$HLC" --no-gc --static-lib "$TMP_DIR/hsys_lib.hln" "$TMP_DIR/ext_helper.s" -o "$TMP_DIR/libhsys.a"
"$HLC" --no-gc --shared "$TMP_DIR/hsys_lib.hln" "$TMP_DIR/ext_helper.s" -o "$TMP_DIR/libhsys.so"

# Verify deterministic bare archive member names and zero temp-path leaks in .a and Windows COFF .lib
ar_members="$(ar t "$TMP_DIR/libhsys.a")"
if printf '%s\n' "$ar_members" | grep -Eq '(/|\\|hl_self_|hl_asm_|hl_ar_)'; then
  echo "FAIL: non-deterministic or path-qualified member name in libhsys.a:" >&2
  printf '%s\n' "$ar_members" >&2
  exit 1
fi
if ! printf '%s\n' "$ar_members" | grep -Fxq 'hsys.o' || ! printf '%s\n' "$ar_members" | grep -Fxq 'ext_helper.o'; then
  echo "FAIL: expected bare deterministic members 'hsys.o' and 'ext_helper.o' in libhsys.a, got:" >&2
  printf '%s\n' "$ar_members" >&2
  exit 1
fi
if strings "$TMP_DIR/libhsys.a" | grep -Eq '(/tmp/|hl_self_|hl_ar_)'; then
  echo "FAIL: temp path leaked in libhsys.a" >&2
  strings "$TMP_DIR/libhsys.a" | grep -E '(/tmp/|hl_self_|hl_ar_)' >&2 || true
  exit 1
fi

HAVE_LLVM_LIB=""
for cand_lib in llvm-lib llvm-lib-23 llvm-lib-22 llvm-lib-21 llvm-lib-20 llvm-lib-19 llvm-lib-18 llvm-lib-17 llvm-lib-16 llvm-lib-15; do
  if command -v "$cand_lib" >/dev/null 2>&1; then
    HAVE_LLVM_LIB="$cand_lib"
    break
  fi
done
if [ -n "$HAVE_LLVM_LIB" ] && [ -n "$PYTHON" ]; then
  cat << 'EOF' > "$TMP_DIR/win_coff_lib.hln"
@[export("win_coff_add")]
@[nogc]
def win_coff_add(a: I32, b: I32) -> I32
  a + b
end
EOF
  "$HLC" --target x86_64-pc-windows-msvc --no-gc --static-lib "$TMP_DIR/win_coff_lib.hln" -o "$TMP_DIR/very_long_coff_archive_name.lib"
  "$PYTHON" - "$TMP_DIR/very_long_coff_archive_name.lib" << 'PY'
import sys

raw = open(sys.argv[1], "rb").read()
assert raw.startswith(b"!<arch>\n"), "invalid COFF .lib magic"
assert b"very_long_coff_archive_name.obj" in raw, "expected deterministic bare .obj member name in COFF .lib"
for forbidden in (b"/tmp/", b"\\Temp\\", b"\\Users\\", b"/home/", b"hl_self_", b"hl_ar_"):
    assert forbidden not in raw, f"temp/user path leaked in COFF .lib: {forbidden!r}"
PY
fi

# Verify --backend c -g remaps temporary C directory out of DWARF debug info
cat << 'EOF' > "$TMP_DIR/c_dwarf_clean.hln"
@[nogc]
def dwarf_add(a: I32, b: I32) -> I32
  a + b
end
EOF
"$HLC" --backend c --no-gc -g -c "$TMP_DIR/c_dwarf_clean.hln" -o "$TMP_DIR/c_dwarf_clean.o"
if strings "$TMP_DIR/c_dwarf_clean.o" | grep -Fq 'hl_cback_'; then
  echo "FAIL: temporary C backend directory 'hl_cback_' leaked into DWARF object" >&2
  exit 1
fi

if nm "$TMP_DIR/libhsys.a" | grep -Eq 'hl_gc_|libgc'; then
  echo "FAIL: --no-gc static archive unexpectedly references GC symbols" >&2
  nm "$TMP_DIR/libhsys.a" >&2
  exit 1
fi
if nm -D "$TMP_DIR/libhsys.so" | grep -Eq 'hl_gc_|libgc'; then
  echo "FAIL: --no-gc shared library unexpectedly references GC symbols" >&2
  nm -D "$TMP_DIR/libhsys.so" >&2
  exit 1
fi
"$HLC" --no-gc --emit-llvm "$TMP_DIR/hsys_lib.hln" > "$TMP_DIR/hsys_lib.ll"
grep -Fq '@hl_hsys_vtbl = constant' "$TMP_DIR/hsys_lib.ll"
if grep -Fq 'llvm.global_ctors' "$TMP_DIR/hsys_lib.ll"; then
  echo "FAIL: constant vtable unexpectedly emitted runtime global_ctors" >&2
  exit 1
fi
if ! nm "$TMP_DIR/libhsys.so" | grep -Eq ' R hl_hsys_lut$'; then
  echo "FAIL: expected hl_hsys_lut in .rodata ('R')" >&2
  nm "$TMP_DIR/libhsys.so" | grep hl_hsys_lut >&2 || true
  exit 1
fi
if [ -z "$OBJDUMP" ]; then
  echo "FAIL: no working objdump/llvm-objdump found" >&2
  exit 1
fi
if ! "$OBJDUMP" -t "$TMP_DIR/libhsys.so" | grep 'hl_hsys_vtbl' | grep -Eq '\.data\.rel\.ro|\.rodata'; then
  echo "FAIL: expected hl_hsys_vtbl in .data.rel.ro or .rodata" >&2
  "$OBJDUMP" -t "$TMP_DIR/libhsys.so" | grep hl_hsys_vtbl >&2 || true
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/c_host.c"
#include <stdint.h>
#include <stdio.h>

int64_t g_c_scale = 100;

typedef int64_t (__attribute__((ms_abi)) *Win64CalcFn)(int64_t, int64_t, int64_t, int64_t, int64_t, int64_t);
typedef uint8_t (*HashFirstFn)(const uint8_t *, size_t);

typedef struct HsysComVtbl {
    Win64CalcFn eval_win64;
    HashFirstFn hash_first_byte;
} HsysComVtbl;

extern int64_t __attribute__((ms_abi)) hl_win64_calc(int64_t, int64_t, int64_t, int64_t, int64_t, int64_t);
extern int64_t hl_naked_triple(int64_t);
extern int64_t hl_hsys_bump(int64_t);
extern const HsysComVtbl hl_hsys_vtbl;

int main(void) {
    int64_t v1 = hl_win64_calc(3, 4, 5, 20, 6, 7); /* (3*4+5) + (20-6) + 7*100 = 17 + 14 + 700 = 731 */
    int64_t v2 = hl_hsys_vtbl.eval_win64(2, 5, 1, 10, 3, 4); /* 11 + 7 + 400 = 418 */
    uint8_t h0 = hl_hsys_vtbl.hash_first_byte((const uint8_t *)"abc", 3); /* 0xba */
    int64_t tr = hl_naked_triple(14); /* 42 */
    int64_t c1 = hl_hsys_bump(10);
    int64_t c2 = hl_hsys_bump(32);
    printf("c_host v1=%lld v2=%lld h0=%02x tr=%lld c=%lld,%lld\n",
        (long long)v1, (long long)v2, (unsigned)h0, (long long)tr, (long long)c1, (long long)c2);
    return 0;
}
EOF

"$CC" -std=c11 -O2 -Wall -Wextra -Werror "$TMP_DIR/c_host.c" "$TMP_DIR/libhsys.a" -o "$TMP_DIR/c_host_static"
st_out="$("$TMP_DIR/c_host_static")"
if [ "$st_out" != "c_host v1=731 v2=418 h0=ba tr=42 c=10,42" ]; then
  echo "FAIL: C static-lib host got '$st_out'" >&2
  exit 1
fi

# Pure --no-gc loader using raw argc/argv directly without GC String!
cat << 'EOF' > "$TMP_DIR/nogc_ffi_loader.hln"
import "std/ffi" as ffi

extern "C" def hl_argc() -> I32 = "hl_argc"
extern "C" def hl_argv(idx: I32) -> Ptr[U8] = "hl_argv"

@[export("g_c_scale")]
g_c_scale: I64 = 10

def main() -> I32
  if hl_argc() < 2
    return 2
  end
  lib_opt = ffi.open_cstr(hl_argv(1), ffi.rtld_now)
  if lib_opt == nil
    return 3
  end
  if lib_opt != nil
    lib = lib_opt
    fn_p = lib.sym_cstr("hl_win64_calc")
    nk_p = lib.sym_cstr("hl_naked_triple")
    if fn_p == nil or nk_p == nil
      return 4
    end
    if fn_p != nil and nk_p != nil
      calc = fn_p.as_fn[@[nogc] @[callconv("win64")] Fn(I64, I64, I64, I64, I64, I64) -> I64]()
      trip = nk_p.as_fn[@[nogc] Fn(I64) -> I64]()
      r1 = calc(3, 4, 5, 20, 6, 7)
      r2 = trip(14)
      _ = lib.close()
      if r1 == 101 and r2 == 42
        puts("nogc_ffi_ok")
        return 0
      end
    end
  end
  1
end
EOF
# Re-link libhsys.so with -Wl,--export-dynamic on loader so g_c_scale resolves from host executable
"$HLC" --no-gc "$TMP_DIR/nogc_ffi_loader.hln" -Wl,--export-dynamic -o "$TMP_DIR/nogc_ffi_loader"
if nm "$TMP_DIR/nogc_ffi_loader" | grep -Eq 'hl_gc_|libgc'; then
  echo "FAIL: --no-gc executable unexpectedly references GC symbols" >&2
  exit 1
fi
ldr_out="$("$TMP_DIR/nogc_ffi_loader" "$TMP_DIR/libhsys.so")"
if [ "$ldr_out" != "nogc_ffi_ok" ]; then
  echo "FAIL: --no-gc std/ffi loader got '$ldr_out'" >&2
  exit 1
fi
echo "  --no-gc static-lib (.a), shared (.so), .rodata COM vtable, win64 ABI, naked/global/external asm, and std/ffi passed"

echo "=== 10. Verified TLS 1.3 client & SHA-256 package manager (hlpkg seed/pin/sync/drop + hl-lsp) ==="
HLPKG="$BUILD_DIR/bin/hlpkg"
pkg_ver="$("$HLPKG" --version)"
if [ "$pkg_ver" != "hlpkg 0.5.6" ]; then
  echo "FAIL: expected 'hlpkg 0.5.6' from --version, got '$pkg_ver'" >&2
  exit 1
fi
if command -v openssl >/dev/null 2>&1 && [ -n "$PYTHON" ]; then
  openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout "$TMP_DIR/tls.key" -out "$TMP_DIR/tls.crt" \
    -days 1 -subj "/CN=localhost" \
    -addext "subjectAltName=DNS:localhost" >/dev/null 2>&1

  mkdir -p "$TMP_DIR/https_root" "$TMP_DIR/ws/local_math" "$TMP_DIR/ws/native_lib" "$TMP_DIR/ws/native_dep/src" "$TMP_DIR/ws/dev_mock/src" "$TMP_DIR/ws/patched_pkg_a/src" "$TMP_DIR/ws/cli_local/src" "$TMP_DIR/ws/demo_app" "$TMP_DIR/pkg_cache" "$TMP_DIR/inst_local" "$TMP_DIR/inst_remote"

  cat << 'EOF' > "$TMP_DIR/ws/native_lib/nat.c"
#include <stdint.h>
int64_t hl_test_native_mul(int64_t a, int64_t b) { return a * b + 5; }
EOF
  CC_BIN="${CC:-cc}"
  "$CC_BIN" -c -O2 "$TMP_DIR/ws/native_lib/nat.c" -o "$TMP_DIR/ws/native_lib/nat.o"
  ar rcs "$TMP_DIR/ws/native_lib/libvodkanat.a" "$TMP_DIR/ws/native_lib/nat.o"

  cat << 'EOF' > "$TMP_DIR/ws/native_dep/h.toml"
[package]
name = "native_dep"
version = "0.1.0"

[link]
libs = ["m"]

[link.linux]
libs = ["vodkanat"]
lib_dirs = ["../native_lib"]

[link.freebsd]
libs = ["vodkanat"]
lib_dirs = ["../native_lib"]

[link.windows]
libs = ["nonexistent_win_only_xyz"]
EOF
  cat << 'EOF' > "$TMP_DIR/ws/native_dep/src/lib.hln"
extern "C" def hl_test_native_mul(a: I64, b: I64) -> I64 = "hl_test_native_mul"

def native_calc(x: I64) -> I64
  hl_test_native_mul(x, 2)
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/local_math/h.toml"
[package]
name = "local_math"
version = "0.1.0"

[dependencies]
native_dep = "../native_dep"
EOF
  cat << 'EOF' > "$TMP_DIR/ws/local_math/lib.hln"
import native_dep

def add_bias(v: I64) -> I64
  v + 100 + native_dep.native_calc(0)
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/dev_mock/h.toml"
[package]
name = "dev_mock"
version = "0.1.0"
EOF
  cat << 'EOF' > "$TMP_DIR/ws/dev_mock/src/lib.hln"
def dev_bias() -> I64
  77
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/patched_pkg_a/h.toml"
[package]
name = "pkg_a"
version = "0.9.9"
EOF
  cat << 'EOF' > "$TMP_DIR/ws/patched_pkg_a/src/lib.hln"
def compute_remote(x: I64) -> I64
  x * 10 + 1000
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/cli_local/h.toml"
[package]
name = "cli_local"
version = "0.1.0"
entry = "src/main.hln"
EOF
  cat << 'EOF' > "$TMP_DIR/ws/cli_local/src/main.hln"
def main() -> I32
  puts("cli_local_ok")
  0
end
EOF

  cat << 'PY' > "$TMP_DIR/https_pkg_server.py"
import http.server, ssl, sys, os, tarfile, zipfile, io, pathlib

root = pathlib.Path(sys.argv[1])
cert_path = sys.argv[2]
key_path = sys.argv[3]
port_file = sys.argv[4]

class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass
    def do_GET(self):
        if self.path == "/tls-hello":
            self.send_response(200)
            self.send_header("Transfer-Encoding", "chunked")
            self.send_header("Content-Type", "text/plain")
            self.send_header("Connection", "close")
            self.end_headers()
            self.wfile.write(b"8;ext=1\r\ntls13-ve\r\n9\r\nrified-ok\r\n0\r\n\r\n")
            return
        if self.path == "/redir/pkg_a.tar.gz":
            self.send_response(302)
            self.send_header("Location", "/pkg_a-0.1.0.tar.gz")
            self.send_header("Content-Length", "0")
            self.send_header("Connection", "close")
            self.end_headers()
            return
        if self.path == "/live_pkg.tar.gz":
            if (root / "fail_live").exists():
                self.send_response(500)
                self.send_header("Content-Length", "0")
                self.send_header("Connection", "close")
                self.end_headers()
                return
            fname = "live_v2.tar.gz" if (root / "bump_live").exists() else "live_v1.tar.gz"
            data = (root / fname).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Connection", "close")
            self.end_headers()
            self.wfile.write(data)
            return
        target = root / self.path.lstrip("/")
        if target.is_file():
            data = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Connection", "close")
            self.end_headers()
            self.wfile.write(data)
            return
        self.send_response(404)
        self.send_header("Content-Length", "0")
        self.send_header("Connection", "close")
        self.end_headers()

httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
port = httpd.server_address[1]

def make_targz(top_dir, entries):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        for rel, payload in entries:
            ti = tarfile.TarInfo(f"{top_dir}/{rel}")
            ti.size = len(payload)
            ti.mode = 0o644
            tf.addfile(ti, io.BytesIO(payload))
    return buf.getvalue()

# Build pkg_b-0.1.0.zip and pkg_a-0.1.0.tar.gz (both using src/lib.hln + same-named InternalCfg struct to verify module/mono symbol isolation)
zb = io.BytesIO()
with zipfile.ZipFile(zb, "w", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.writestr("pkg_b-0.1.0/h.toml", '[package]\nname = "pkg_b"\nversion = "0.1.0"\n')
    zf.writestr(
        "pkg_b-0.1.0/src/lib.hln",
        "import result\n\nstruct InternalCfg\n  factor: I64\nend\n\ndef make_cfg() -> Result[InternalCfg, String]\n  Result[InternalCfg, String].ok(InternalCfg.new(7))\nend\n\ndef scale_factor() -> I64\n  match make_cfg()\n  when .ok(c)\n    c.factor\n  when .err(_)\n    0\n  end\nend\n",
    )
(root / "pkg_b-0.1.0.zip").write_bytes(zb.getvalue())

toml_a = (
    '[package]\nname = "pkg_a"\nversion = "0.1.0"\n\n'
    '[dependencies]\n'
    f'pkg_b = {{ url = "https://localhost:{port}/pkg_b-0.1.0.zip" }}\n'
).encode()
lib_a = (
    b"import result\nimport pkg_b\n\n"
    b"struct InternalCfg\n  bias: I64\n  tag: String\nend\n\n"
    b"def make_cfg() -> Result[InternalCfg, String]\n"
    b"  Result[InternalCfg, String].ok(InternalCfg.new(1, \"ok\"))\n"
    b"end\n\n"
    b"def compute_remote(x: I64) -> I64\n"
    b"  match make_cfg()\n"
    b"  when .ok(c)\n"
    b"    x * pkg_b.scale_factor() + c.bias\n"
    b"  when .err(_)\n"
    b"    0\n"
    b"  end\n"
    b"end\n"
)
(root / "pkg_a-0.1.0.tar.gz").write_bytes(make_targz("pkg_a-0.1.0", [("h.toml", toml_a), ("src/lib.hln", lib_a)]))

(root / "live_v1.tar.gz").write_bytes(make_targz("live_pkg-0.1.0", [
    ("h.toml", b'[package]\nname = "live_pkg"\nversion = "0.1.0"\n'),
    ("src/lib.hln", b"def live_ver() -> I64\n  1\nend\n"),
]))
(root / "live_v2.tar.gz").write_bytes(make_targz("live_pkg-0.2.0", [
    ("h.toml", b'[package]\nname = "live_pkg"\nversion = "0.2.0"\n'),
    ("src/lib.hln", b"def live_ver() -> I64\n  2\nend\n"),
]))
(root / "cli_remote-0.1.0.tar.gz").write_bytes(make_targz("cli_remote-0.1.0", [
    ("h.toml", b'[package]\nname = "cli_remote"\nversion = "0.1.0"\nentry = "src/main.hln"\n'),
    ("src/main.hln", b'def main() -> I32\n  puts("cli_remote_ok")\n  0\nend\n'),
]))

ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain(certfile=cert_path, keyfile=key_path)
httpd.socket = ctx.wrap_socket(httpd.socket, server_side=True)

pathlib.Path(port_file).write_text(str(port))
httpd.serve_forever()
PY

  "$PYTHON" "$TMP_DIR/https_pkg_server.py" "$TMP_DIR/https_root" "$TMP_DIR/tls.crt" "$TMP_DIR/tls.key" "$TMP_DIR/https.port" &
  HTTPS_PID=$!
  while [ ! -s "$TMP_DIR/https.port" ]; do
    sleep 0.05
  done
  HTTPS_PORT="$(cat "$TMP_DIR/https.port")"

  # 1. Verify std/tls + std/http TLS CA verification & hostname SAN verification
  cat << 'EOF' > "$TMP_DIR/tls_client_gate.hln"
import "std/http" as http
import "std/env" as env
import "std/str" as str

def main() -> I32
  mode = env.get("TLS_TEST_MODE") ?? ""
  port = env.get("TLS_PORT") ?? "0"
  if mode == "untrusted"
    r = http.get("https://localhost:#{port}/tls-hello", 5000)
    match r
    when .ok(_)
      puts("unexpected_ok_untrusted")
      return 1
    when .err(e)
      if str.contains(e, "certificate verification failed")
        puts("untrusted_rejected_ok")
        return 0
      end
      puts("unexpected_err:#{e}")
      return 1
    end
  elsif mode == "bad_host"
    r = http.get("https://127.0.0.1:#{port}/tls-hello", 5000)
    match r
    when .ok(_)
      puts("unexpected_ok_bad_host")
      return 1
    when .err(e)
      if str.contains(e, "certificate verification failed")
        puts("bad_host_rejected_ok")
        return 0
      end
      puts("unexpected_err_host:#{e}")
      return 1
    end
  else
    r = http.get("https://localhost:#{port}/tls-hello", 5000)
    match r
    when .ok(resp)
      puts("tls_verified:#{resp.status}:#{resp.body}")
      return 0
    when .err(e)
      puts("tls_err:#{e}")
      return 1
    end
  end
  1
end
EOF

  "$HLC" "$TMP_DIR/tls_client_gate.hln" --runtime "$RT" -o "$TMP_DIR/tls_client_gate"
  u_out="$(TLS_PORT="$HTTPS_PORT" TLS_TEST_MODE=untrusted SSL_CERT_FILE=/dev/null "$TMP_DIR/tls_client_gate")"
  if [ "$u_out" != "untrusted_rejected_ok" ]; then
    echo "FAIL: expected untrusted TLS cert rejection, got '$u_out'" >&2
    exit 1
  fi
  bh_out="$(TLS_PORT="$HTTPS_PORT" TLS_TEST_MODE=bad_host SSL_CERT_FILE="$TMP_DIR/tls.crt" "$TMP_DIR/tls_client_gate")"
  if [ "$bh_out" != "bad_host_rejected_ok" ]; then
    echo "FAIL: expected TLS hostname mismatch rejection, got '$bh_out'" >&2
    exit 1
  fi
  ok_tls="$(TLS_PORT="$HTTPS_PORT" TLS_TEST_MODE=verified SSL_CERT_FILE="$TMP_DIR/tls.crt" "$TMP_DIR/tls_client_gate")"
  if [ "$ok_tls" != "tls_verified:200:tls13-verified-ok" ]; then
    echo "FAIL: verified HTTPS client got '$ok_tls'" >&2
    exit 1
  fi
  echo "  verified TLS 1.3 client (CA trust + SAN hostname + chunked HTTPS) passed"

  # 2. hlpkg seed + universal lockfile-free local path dependency
  (cd "$TMP_DIR/ws/demo_app" && "$HLPKG" seed demo_app >/dev/null)
  (cd "$TMP_DIR/ws/demo_app" && "$HLPKG" pin ../local_math >/dev/null)
  if [ -f "$TMP_DIR/ws/demo_app/h.lock" ]; then
    echo "FAIL: local path dependency unexpectedly created h.lock" >&2
    exit 1
  fi
  grep -Fq 'local_math = "../local_math"' "$TMP_DIR/ws/demo_app/h.toml"

  # 3. Remote HTTPS hlpkg pin with 302 redirect + transitive .tar.gz & .zip SHA-256 lockfile
  (
    cd "$TMP_DIR/ws/demo_app" && \
    H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" \
    "$HLPKG" pin "https://localhost:$HTTPS_PORT/redir/pkg_a.tar.gz" --name pkg_a >/dev/null
  )
  grep -Fq 'name = "pkg_a"' "$TMP_DIR/ws/demo_app/h.lock"
  grep -Fq 'name = "pkg_b"' "$TMP_DIR/ws/demo_app/h.lock"
  if grep -Fq 'local_math' "$TMP_DIR/ws/demo_app/h.lock"; then
    echo "FAIL: local_math should never appear in h.lock" >&2
    exit 1
  fi

  # 3b. hlpkg update + rollback on failure, and hlpkg install (local & remote)
  mkdir -p "$TMP_DIR/ws/live_proj"
  (cd "$TMP_DIR/ws/live_proj" && "$HLPKG" seed live_proj >/dev/null)
  (cd "$TMP_DIR/ws/live_proj" && H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" "$HLPKG" pin "https://localhost:$HTTPS_PORT/live_pkg.tar.gz" >/dev/null)
  sha_v1="$(grep -F 'sha256 =' "$TMP_DIR/ws/live_proj/h.lock")"
  touch "$TMP_DIR/https_root/bump_live"
  (cd "$TMP_DIR/ws/live_proj" && H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" "$HLPKG" update live_pkg >/dev/null)
  sha_v2="$(grep -F 'sha256 =' "$TMP_DIR/ws/live_proj/h.lock")"
  if [ "$sha_v1" = "$sha_v2" ]; then
    echo "FAIL: hlpkg update did not refresh h.lock sha256" >&2
    exit 1
  fi
  touch "$TMP_DIR/https_root/fail_live"
  cp "$TMP_DIR/ws/live_proj/h.toml" "$TMP_DIR/ws/live_proj/h.toml.bak"
  cp "$TMP_DIR/ws/live_proj/h.lock" "$TMP_DIR/ws/live_proj/h.lock.bak"
  if (cd "$TMP_DIR/ws/live_proj" && H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" "$HLPKG" update live_pkg >/dev/null 2>&1); then
    echo "FAIL: hlpkg update unexpectedly succeeded when server returned 500" >&2
    exit 1
  fi
  cmp "$TMP_DIR/ws/live_proj/h.toml.bak" "$TMP_DIR/ws/live_proj/h.toml"
  cmp "$TMP_DIR/ws/live_proj/h.lock.bak" "$TMP_DIR/ws/live_proj/h.lock"
  rm -f "$TMP_DIR/https_root/fail_live"
  # Tag-bump failure rollback check (github URL unreachable in offline sandbox TLS)
  cat << 'EOF' >> "$TMP_DIR/ws/live_proj/h.toml"
gh_dep = { github = "acme/gh_dep", tag = "v0.1.0" }
EOF
  cp "$TMP_DIR/ws/live_proj/h.toml" "$TMP_DIR/ws/live_proj/h.toml.tagbak"
  cp "$TMP_DIR/ws/live_proj/h.lock" "$TMP_DIR/ws/live_proj/h.lock.tagbak"
  if (cd "$TMP_DIR/ws/live_proj" && H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" "$HLPKG" update gh_dep --tag v9.9.9 >/dev/null 2>&1); then
    echo "FAIL: unreachable --tag update unexpectedly succeeded" >&2
    exit 1
  fi
  cmp "$TMP_DIR/ws/live_proj/h.toml.tagbak" "$TMP_DIR/ws/live_proj/h.toml"
  cmp "$TMP_DIR/ws/live_proj/h.lock.tagbak" "$TMP_DIR/ws/live_proj/h.lock"

  # hlpkg install from local path & remote archive into --bin-dir / H_BIN_DIR
  "$HLPKG" install "$TMP_DIR/ws/cli_local" --opt 3 --bin-dir "$TMP_DIR/inst_local" >/dev/null
  cli_local_out="$("$TMP_DIR/inst_local/cli_local")"
  if [ "$cli_local_out" != "cli_local_ok" ]; then
    echo "FAIL: installed local binary got '$cli_local_out'" >&2
    exit 1
  fi
  (
    cd "$TMP_DIR/ws/demo_app" && \
    H_BIN_DIR="$TMP_DIR/inst_remote" H_PKG_CACHE="$TMP_DIR/pkg_cache" SSL_CERT_FILE="$TMP_DIR/tls.crt" \
    "$HLPKG" install "https://localhost:$HTTPS_PORT/cli_remote-0.1.0.tar.gz" --name remote-cli --opt 2 >/dev/null
  )
  cli_rem_out="$("$TMP_DIR/inst_remote/remote-cli")"
  if [ "$cli_rem_out" != "cli_remote_ok" ]; then
    echo "FAIL: installed remote binary got '$cli_rem_out'" >&2
    exit 1
  fi

  # 4. Tampered h.lock SHA-256 rejection gate
  cp -r "$TMP_DIR/ws/demo_app" "$TMP_DIR/ws/tampered_app"
  # Ensure clean 64-hex invalid digest in tampered h.lock
  "$PYTHON" - "$TMP_DIR/ws/tampered_app/h.lock" << 'PY'
import sys, re, pathlib
p = pathlib.Path(sys.argv[1])
txt = open(sys.argv[1]).read()
# Restore from demo_app and flip first hex nibble of first sha256
orig = (p.parent.parent / "demo_app" / "h.lock").read_text()
def flip(m):
    h = m.group(1)
    bad = ("0" if h[0] != "0" else "1") + h[1:]
    return f'sha256 = "{bad}"'
p.write_text(re.sub(r'sha256 = "([0-9a-f]{64})"', flip, orig, count=1))
PY
  mkdir -p "$TMP_DIR/pkg_cache_empty"
  if (cd "$TMP_DIR/ws/tampered_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache_empty" SSL_CERT_FILE="$TMP_DIR/tls.crt" "$HLPKG" sync --locked 2>"$TMP_DIR/tamper.err"); then
    echo "FAIL: tampered h.lock unexpectedly succeeded" >&2
    exit 1
  fi
  grep -Fq "SHA-256 mismatch" "$TMP_DIR/tamper.err"

  # Shut down HTTPS server to prove --locked --offline builds & hl-lsp require zero network
  kill "$HTTPS_PID" 2>/dev/null || true
  wait "$HTTPS_PID" 2>/dev/null || true
  HTTPS_PID=""

  cat << 'EOF' >> "$TMP_DIR/ws/demo_app/h.toml"

[dev-dependencies]
dev_mock = "../dev_mock"
EOF

  cat << 'EOF' > "$TMP_DIR/ws/demo_app/src/helper.hln"
def base_input() -> I64
  6
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/demo_app/src/main.hln"
import local_math
import pkg_a
import helper

def main() -> I32
  v = local_math.add_bias(pkg_a.compute_remote(helper.base_input()))
  puts("demo_pkg_out=#{v}")
  0
end
EOF

  cat << 'EOF' > "$TMP_DIR/ws/demo_app/tests/smoke_test.hln"
import test
import local_math
import pkg_a
import dev_mock
import helper

def test_pkg_graph() -> Void
  got = local_math.add_bias(pkg_a.compute_remote(helper.base_input()))
  test.assert_eq_i64(got, 148, "local + transitive remote + transitive C lib pkg")
  test.assert_eq_i64(dev_mock.dev_bias(), 77, "dev-dependency resolved in hlc test")
end
EOF

  (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLC" test --locked --offline --runtime "$RT" >/dev/null)
  pkg_run_out="$(cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLC" run --locked --offline --runtime "$RT")"
  if [ "$pkg_run_out" != "demo_pkg_out=148" ]; then
    echo "FAIL: offline locked package run got '$pkg_run_out'" >&2
    exit 1
  fi

  # 4b. hlpkg tree & hlpkg verify offline checks (including .hl_ok tamper rejection & [patch])
  tree_nodev="$(cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" tree --offline)"
  echo "$tree_nodev" | grep -Fq "pkg_a v0.1.0 (sha256:"
  echo "$tree_nodev" | grep -Fq "pkg_b v0.1.0 (sha256:"
  echo "$tree_nodev" | grep -Fq "native_dep v0.1.0"
  if echo "$tree_nodev" | grep -Fq "dev_mock"; then
    echo "FAIL: hlpkg tree without --dev unexpectedly printed dev_mock" >&2
    exit 1
  fi
  tree_dev="$(cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" tree --dev --offline)"
  echo "$tree_dev" | grep -Fq "dev_mock v0.1.0 [dev]"

  (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" verify >/dev/null)
  ok_file="$(find "$TMP_DIR/pkg_cache" -path '*/pkg_a-*/.hl_ok' | head -n 1)"
  orig_ok="$(cat "$ok_file")"
  echo "0000000000000000000000000000000000000000000000000000000000000000" > "$ok_file"
  if (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" verify >/dev/null 2>&1); then
    echo "FAIL: hlpkg verify unexpectedly accepted corrupted .hl_ok marker" >&2
    exit 1
  fi
  printf '%s\n' "$orig_ok" > "$ok_file"
  (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" verify >/dev/null)

  # [patch] overrides pkg_a locally without modifying h.lock
  cp "$TMP_DIR/ws/demo_app/h.toml" "$TMP_DIR/ws/demo_app/h.toml.prepatch"
  cp "$TMP_DIR/ws/demo_app/h.lock" "$TMP_DIR/ws/demo_app/h.lock.prepatch"
  cat << 'EOF' >> "$TMP_DIR/ws/demo_app/h.toml"

[patch]
pkg_a = "../patched_pkg_a"
EOF
  patch_tree="$(cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" tree --offline)"
  echo "$patch_tree" | grep -Fq "patched: ../patched_pkg_a"
  (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" verify >/dev/null)
  patched_run_out="$(cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLC" run --locked --offline --runtime "$RT")"
  if [ "$patched_run_out" != "demo_pkg_out=1165" ]; then
    echo "FAIL: [patch] override expected 1165, got '$patched_run_out'" >&2
    exit 1
  fi
  cmp "$TMP_DIR/ws/demo_app/h.lock.prepatch" "$TMP_DIR/ws/demo_app/h.lock"
  mv "$TMP_DIR/ws/demo_app/h.toml.prepatch" "$TMP_DIR/ws/demo_app/h.toml"
  rm -f "$TMP_DIR/ws/demo_app/h.lock.prepatch"

  # 5. hl-lsp cached h.lock + local dependency diagnostic check (zero network)
  "$PYTHON" - "$BUILD_DIR/bin/hl-lsp" "$TMP_DIR/ws/demo_app/src/main.hln" "$TMP_DIR/pkg_cache" << 'PY'
import json, os, subprocess, sys, pathlib

lsp_bin, main_hl, cache_dir = sys.argv[1], sys.argv[2], sys.argv[3]
uri = pathlib.Path(main_hl).resolve().as_uri()
good_src = pathlib.Path(main_hl).read_text()
bad_src = 'import pkg_a\ndef main() -> I32\n  _ = pkg_a.compute_remote("wrong")\n  0\nend\n'

def rpc_msg(obj):
    raw = json.dumps(obj).encode()
    return f"Content-Length: {len(raw)}\r\n\r\n".encode() + raw

payload = b"".join([
    rpc_msg({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}),
    rpc_msg({"jsonrpc": "2.0", "method": "textDocument/didOpen", "params": {"textDocument": {"uri": uri, "languageId": "h", "version": 1, "text": good_src}}}),
    rpc_msg({"jsonrpc": "2.0", "method": "textDocument/didChange", "params": {"textDocument": {"uri": uri, "version": 2}, "contentChanges": [{"text": bad_src}]}}),
    rpc_msg({"jsonrpc": "2.0", "id": 10, "method": "textDocument/hover", "params": {"textDocument": {"uri": uri}, "position": {"line": 2, "character": 14}}}),
    rpc_msg({"jsonrpc": "2.0", "id": 11, "method": "textDocument/completion", "params": {"textDocument": {"uri": uri}, "position": {"line": 2, "character": 12}}}),
    rpc_msg({"jsonrpc": "2.0", "id": 2, "method": "shutdown", "params": None}),
    rpc_msg({"jsonrpc": "2.0", "method": "exit", "params": None}),
])

env = dict(os.environ, H_PKG_CACHE=cache_dir)
proc = subprocess.run([lsp_bin], input=payload, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, check=True)
out = proc.stdout.decode(errors="replace")
assert '"diagnostics":[]' in out, f"Expected clean diagnostics for valid pkg import, got:\n{out}"
assert "type mismatch" in out, f"Expected type mismatch diagnostic on pkg_a call, got:\n{out}"
assert '"id":10' in out and "compute_remote" in out, f"Expected cross-file hover on pkg_a.compute_remote, got:\n{out}"
assert '"id":11' in out and "compute_remote" in out, f"Expected dot completion on pkg_a., got:\n{out}"
PY

  # 6. hlpkg drop prunes both pkg_a and transitive pkg_b, removing h.lock when only local paths remain
  (cd "$TMP_DIR/ws/demo_app" && H_PKG_CACHE="$TMP_DIR/pkg_cache" "$HLPKG" drop pkg_a >/dev/null)
  if [ -f "$TMP_DIR/ws/demo_app/h.lock" ]; then
    echo "FAIL: expected h.lock to be removed after removing last remote package" >&2
    cat "$TMP_DIR/ws/demo_app/h.lock" >&2
    exit 1
  fi
  grep -Fq 'local_math = "../local_math"' "$TMP_DIR/ws/demo_app/h.toml"
  echo "  hlpkg seed/pin/sync/drop, SHA-256 h.lock tamper check, offline builds, and hl-lsp passed"
fi

echo "=== 11. ARM (aarch64 + armv7a), x86 (i686), C ABI struct interop, --freestanding, visibility/section/aliases ==="

# 11a. Host C <-> H SysV64 struct-by-value ABI interop, visibility, section, used, and export aliases
cat << 'EOF' > "$TMP_DIR/abi_interop_lib.hln"
@[repr(C)]
struct Small4
  a: U16
  b: U16
end

@[repr(C)]
struct Mixed16
  tag: U32
  pad: U32
  weight: F64
end

@[repr(C)]
struct FloatPair
  x: F32
  y: F32
end

@[repr(C)]
struct Big24
  a: I64
  b: I64
  c: I64
end

@[export("hl_abi_small4")]
@[export("hl_abi_small4_alias")]
@[nogc]
def abi_small4(s: Small4) -> Small4
  Small4.new(s.a + 5, s.b + 9)
end

@[export("hl_abi_mixed16")]
@[nogc]
def abi_mixed16(s: Mixed16) -> Mixed16
  Mixed16.new(s.tag + 1, s.pad + 2, s.weight + 1.5)
end

@[export("hl_abi_fpair")]
@[nogc]
def abi_fpair(p: FloatPair) -> FloatPair
  FloatPair.new(p.x * 2.0, p.y * 3.0)
end

@[export("hl_abi_big24")]
@[nogc]
def abi_big24(v: Big24, k: I64) -> Big24
  Big24.new(v.a * k, v.b * k + 1, v.c * k + 2)
end

@[visibility("hidden")]
@[nogc]
def abi_hidden_helper(x: I64) -> I64
  x + 77
end

@[export("hl_abi_call_hidden")]
@[nogc]
def abi_call_hidden(x: I64) -> I64
  abi_hidden_helper(x)
end

@[section(".hlcustom")]
@[used]
@[export("hl_custom_sec_magic")]
const hl_custom_sec_magic_val: U64 = 0xCAFEBABE12345678
EOF

"$HLC" --no-gc --shared --visibility hidden "$TMP_DIR/abi_interop_lib.hln" -o "$TMP_DIR/libabi_interop.so"
"$HLC" --no-gc --static-lib --visibility hidden "$TMP_DIR/abi_interop_lib.hln" -o "$TMP_DIR/libabi_interop.a"
"$HLC" --no-gc --visibility hidden --emit-llvm "$TMP_DIR/abi_interop_lib.hln" > "$TMP_DIR/abi_interop_lib.ll"
grep -Fq 'llvm.used' "$TMP_DIR/abi_interop_lib.ll"
grep -Fq '@hl_abi_small4_alias = alias' "$TMP_DIR/abi_interop_lib.ll"

# Verify unreferenced @[used] @[section(...)] symbols survive final executable linking under default -Wl,--gc-sections (both LLVM and C backends)
cat << 'EOF' > "$TMP_DIR/used_gc_sections.hln"
@[section(".rodata.custom_keep")]
@[used]
const unref_keep_magic: U64 = 0x55AA77CC99EE1133

@[section(".text.custom_keep_fn")]
@[used]
@[nogc]
def unref_keep_fn() -> I32
  777
end

@[nogc]
def main() -> I32
  0
end
EOF
"$HLC" --no-gc "$TMP_DIR/used_gc_sections.hln" -o "$TMP_DIR/used_gc_llvm"
"$HLC" --backend c --no-gc "$TMP_DIR/used_gc_sections.hln" -o "$TMP_DIR/used_gc_c"
if ! nm "$TMP_DIR/used_gc_llvm" | grep -Fq 'unref_keep_magic' || ! nm "$TMP_DIR/used_gc_llvm" | grep -Fq 'unref_keep_fn'; then
  echo "FAIL: unreferenced @[used] symbols stripped by --gc-sections in LLVM backend executable" >&2
  nm "$TMP_DIR/used_gc_llvm" >&2 || true
  exit 1
fi
if ! nm "$TMP_DIR/used_gc_c" | grep -Fq 'unref_keep_magic' || ! nm "$TMP_DIR/used_gc_c" | grep -Fq 'unref_keep_fn'; then
  echo "FAIL: unreferenced @[used] symbols stripped by --gc-sections in C backend executable" >&2
  nm "$TMP_DIR/used_gc_c" >&2 || true
  exit 1
fi
if readelf -S "$TMP_DIR/libabi_interop.so" | grep -Fq '.hlcustom'; then
  :
else
  echo "FAIL: expected custom section .hlcustom in libabi_interop.so" >&2
  exit 1
fi
if nm -D --defined-only "$TMP_DIR/libabi_interop.so" | grep -Fq 'abi_hidden_helper'; then
  echo "FAIL: hidden helper unexpectedly exported in dynamic symbol table" >&2
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/abi_c_host.c"
#include <stdint.h>
#include <stdio.h>

typedef struct { uint16_t a, b; } Small4;
typedef struct { uint32_t tag, pad; double weight; } Mixed16;
typedef struct { float x, y; } FloatPair;
typedef struct { int64_t a, b, c; } Big24;

extern Small4 hl_abi_small4(Small4);
extern Small4 hl_abi_small4_alias(Small4);
extern Mixed16 hl_abi_mixed16(Mixed16);
extern FloatPair hl_abi_fpair(FloatPair);
extern Big24 hl_abi_big24(Big24, int64_t);
extern int64_t hl_abi_call_hidden(int64_t);
extern const uint64_t hl_custom_sec_magic;

int main(void) {
    Small4 s1 = hl_abi_small4((Small4){10, 20});
    Small4 s2 = hl_abi_small4_alias((Small4){1, 2});
    Mixed16 m = hl_abi_mixed16((Mixed16){7, 8, 2.5});
    FloatPair fp = hl_abi_fpair((FloatPair){1.5f, 2.5f});
    Big24 b = hl_abi_big24((Big24){2, 3, 4}, 10);
    int64_t h = hl_abi_call_hidden(5);
    printf("%u,%u %u,%u %u,%u,%.1f %.1f,%.1f %lld,%lld,%lld %lld %llx\n",
        s1.a, s1.b, s2.a, s2.b,
        m.tag, m.pad, m.weight,
        (double)fp.x, (double)fp.y,
        (long long)b.a, (long long)b.b, (long long)b.c,
        (long long)h, (unsigned long long)hl_custom_sec_magic);
    return 0;
}
EOF
"$CC" -std=c11 -O2 -Wall -Wextra -Werror "$TMP_DIR/abi_c_host.c" "$TMP_DIR/libabi_interop.a" -o "$TMP_DIR/abi_c_host"
abi_out="$("$TMP_DIR/abi_c_host")"
if [ "$abi_out" != "15,29 6,11 8,10,4.0 3.0,7.5 20,31,42 82 cafebabe12345678" ]; then
  echo "FAIL: C<->H SysV64 ABI interop got '$abi_out'" >&2
  exit 1
fi

# 11b. Freestanding zero-libc Linux binary (--freestanding --no-pic --visibility hidden)
cat << 'EOF' > "$TMP_DIR/freestanding_exit.hln"
static_assert(Target.is_freestanding, "must be freestanding")
static_assert(Target.is_nogc, "freestanding implies nogc")

@[section(".rodata.fs_tag")]
@[used]
const fs_tag_val: U32 = 0x564F444B

@[nogc]
def compute_code(base: I64, idx: Usize) -> I64
  v = base
  v <<= 1
  v |= 2
  arr = StaticArray[I64, 2].zero()
  arr[0] = v
  arr[1] = 0
  arr[idx]
end

@[cfg(all(os = "linux", arch = "x86_64"))]
@[export("_start")]
@[nogc]
def entry_start() -> Void
  code = compute_code(20, 0)
  _ = asm[I64]("syscall", "={rax},{rax},{rdi},~{rcx},~{r11},~{memory}", 231, code)
end

@[cfg(all(os = "freebsd", arch = "x86_64"))]
@[export("_start")]
@[nogc]
def entry_start() -> Void
  code = compute_code(20, 0)
  _ = asm[I64]("syscall", "={rax},{rax},{rdi},~{rcx},~{r11},~{memory}", 1, code)
end

@[cfg(all(os = "linux", arch = "aarch64"))]
@[export("_start")]
@[nogc]
def entry_start() -> Void
  code = compute_code(20, 0)
  _ = asm[I64]("svc #0", "={x0},{x8},{x0},~{memory}", 94, code)
end

@[cfg(all(os = "freebsd", arch = "aarch64"))]
@[export("_start")]
@[nogc]
def entry_start() -> Void
  code = compute_code(20, 0)
  _ = asm[I64]("svc #0", "={x0},{x8},{x0},~{memory}", 1, code)
end
EOF

"$HLC" --freestanding --no-pic --visibility hidden --emit-llvm "$TMP_DIR/freestanding_exit.hln" > "$TMP_DIR/freestanding_exit.ll"
grep -Fq 'noredzone' "$TMP_DIR/freestanding_exit.ll"
grep -Fq 'llvm.trap' "$TMP_DIR/freestanding_exit.ll"
"$HLC" --freestanding --no-pic --visibility hidden -static -Wl,-e,_start "$TMP_DIR/freestanding_exit.hln" -o "$TMP_DIR/freestanding_exit"
if nm -u "$TMP_DIR/freestanding_exit" | grep -q '.'; then
  echo "FAIL: freestanding binary has undefined external symbols" >&2
  nm -u "$TMP_DIR/freestanding_exit" >&2
  exit 1
fi
set +e
"$TMP_DIR/freestanding_exit"
fs_rc="$?"
set -e
if [ "$fs_rc" -ne 42 ]; then
  echo "FAIL: freestanding binary exited with $fs_rc, expected 42" >&2
  exit 1
fi

# 11c. ARM64 (aarch64-linux-gnu) cross-compilation, AAPCS64 C<->H ABI interop, full GC runtime, and qemu-aarch64 execution
if command -v aarch64-linux-gnu-gcc >/dev/null 2>&1 && command -v qemu-aarch64 >/dev/null 2>&1; then
  cat << 'EOF' > "$TMP_DIR/arm64_abi_lib.hln"
static_assert(Target.arch == "aarch64", "target must be aarch64")
static_assert(Target.ptr_bits == 64, "aarch64 must be 64-bit")
static_assert(sizeof[Usize]() == 8, "aarch64 Usize is 8")
static_assert(sizeof[Isize]() == 8, "aarch64 Isize is 8")

@[repr(U32)]
enum ArmStatus
  ok = 0
  busy = 0x10
  err_io = 0x80000005
end

@[repr(C)]
struct ArmHfa4
  a: F32
  b: F32
  c: F32
  d: F32
end

@[repr(C)]
struct ArmPair16
  lo: U64
  hi: U64
end

@[repr(C)]
struct ArmBig24
  x: I64
  y: I64
  z: I64
end

@[export("arm_hfa4")]
@[nogc]
def arm_hfa4(v: ArmHfa4) -> ArmHfa4
  ArmHfa4.new(v.a + 1.0, v.b + 2.0, v.c + 3.0, v.d + 4.0)
end

@[export("arm_pair16")]
@[nogc]
def arm_pair16(p: ArmPair16) -> ArmPair16
  lo = p.lo
  lo ^= 0xFF
  ArmPair16.new(lo, p.hi + 7)
end

@[export("arm_big24")]
@[nogc]
def arm_big24(b: ArmBig24, scale: I64) -> ArmBig24
  ArmBig24.new(b.x * scale, b.y * scale, b.z * scale)
end

@[export("arm_asm_and_utf16")]
@[nogc]
def arm_asm_and_utf16(a: I64, b: I64) -> I64
  sum = asm[I64]("add $0, $1, $2", "=r,r,r", a, b)
  w: Slice[U16] = utf16("ARM")
  st = ArmStatus.from_raw(0x10)
  extra: Isize = -3
  sum + w[0].to_i64 + w.len.to_i64 + st.to_u32.to_i64 + extra.to_i64
end
EOF

  "$HLC" --target aarch64-linux-gnu --no-gc -c "$TMP_DIR/arm64_abi_lib.hln" -o "$TMP_DIR/arm64_abi_lib.o"
  readelf -h "$TMP_DIR/arm64_abi_lib.o" | grep -Fq 'AArch64'

  cat << 'EOF' > "$TMP_DIR/arm64_host.c"
#include <stdint.h>
#include <stdio.h>

typedef struct { float a, b, c, d; } ArmHfa4;
typedef struct { uint64_t lo, hi; } ArmPair16;
typedef struct { int64_t x, y, z; } ArmBig24;

extern ArmHfa4 arm_hfa4(ArmHfa4);
extern ArmPair16 arm_pair16(ArmPair16);
extern ArmBig24 arm_big24(ArmBig24, int64_t);
extern int64_t arm_asm_and_utf16(int64_t, int64_t);

int main(void) {
    ArmHfa4 h = arm_hfa4((ArmHfa4){1.0f, 2.0f, 3.0f, 4.0f});
    ArmPair16 p = arm_pair16((ArmPair16){0x1055, 100});
    ArmBig24 b = arm_big24((ArmBig24){2, 3, 4}, 5);
    int64_t r = arm_asm_and_utf16(10, 20); /* 30 + 'A'(65) + 3 + 16 - 3 = 111 */
    printf("%.0f,%.0f,%.0f,%.0f %llx,%llu %lld,%lld,%lld %lld\n",
        (double)h.a, (double)h.b, (double)h.c, (double)h.d,
        (unsigned long long)p.lo, (unsigned long long)p.hi,
        (long long)b.x, (long long)b.y, (long long)b.z,
        (long long)r);
    return 0;
}
EOF

  aarch64-linux-gnu-gcc -std=c11 -O2 -Wall -Wextra -Werror -static "$TMP_DIR/arm64_host.c" "$TMP_DIR/arm64_abi_lib.o" -o "$TMP_DIR/arm64_host"
  arm64_out="$(qemu-aarch64 "$TMP_DIR/arm64_host")"
  if [ "$arm64_out" != "2,4,6,8 10aa,107 10,15,20 111" ]; then
    echo "FAIL: AArch64 AAPCS64 C<->H interop got '$arm64_out'" >&2
    exit 1
  fi

  # Cross-compile full H GC + runtime to aarch64-linux-gnu and run a GC program under qemu-aarch64
  "$HLC" --target aarch64-linux-gnu -c runtime/hl_gc.hln -o "$TMP_DIR/a64_gc.o"
  "$HLC" --target aarch64-linux-gnu -c runtime/hl_runtime.hln -o "$TMP_DIR/a64_rt.o"
  aarch64-linux-gnu-gcc -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_os.c -o "$TMP_DIR/a64_os.o"
  aarch64-linux-gnu-gcc -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_tls.c -o "$TMP_DIR/a64_tls.o"
  aarch64-linux-gnu-gcc -std=c11 -O2 -Wall -Wextra -Werror -fPIC -Iruntime -c runtime/hl_ffi.c -o "$TMP_DIR/a64_ffi.o"
  aarch64-linux-gnu-gcc -r -nostdlib "$TMP_DIR/a64_gc.o" "$TMP_DIR/a64_rt.o" "$TMP_DIR/a64_os.o" "$TMP_DIR/a64_tls.o" "$TMP_DIR/a64_ffi.o" -o "$TMP_DIR/libhl_runtime_a64.o"

  cat << 'EOF' > "$TMP_DIR/arm64_gc_app.hln"
import "std/env" as env

class Node
  val: I64
  def initialize(@val: I64)
  end
end

def main() -> I32
  arr = Array[Node].new()
  i: I64 = 0
  while i < 200
    arr.push(Node.new(i))
    i += 1
  end
  sum: I64 = 0
  j: Usize = 0
  while j < arr.len
    sum += arr[j].val
    j += 1
  end
  puts("#{env.arch_name()}:#{Target.arch}:#{sum}")
  0
end
EOF

  "$HLC" --target aarch64-linux-gnu "$TMP_DIR/arm64_gc_app.hln" --runtime "$TMP_DIR/libhl_runtime_a64.o" -static -o "$TMP_DIR/arm64_gc_app"
  a64_gc_out="$(qemu-aarch64 "$TMP_DIR/arm64_gc_app")"
  if [ "$a64_gc_out" != "aarch64:aarch64:19900" ]; then
    echo "FAIL: AArch64 full GC app got '$a64_gc_out'" >&2
    exit 1
  fi
fi

# 11d. ARM32 (armv7a-linux-gnueabihf & arm-none-eabi), i686 (Linux & Windows MSVC), and Windows ARM64 object emission
cat << 'EOF' > "$TMP_DIR/cross_targets_check.hln"
@[cfg(any(arch = "arm", arch = "x86"))]
static_assert(Target.ptr_bits == 32, "32-bit target ptr_bits")
@[cfg(any(arch = "arm", arch = "x86"))]
static_assert(sizeof[Usize]() == 4, "32-bit target Usize")
@[cfg(any(arch = "arm", arch = "x86"))]
static_assert(sizeof[Isize]() == 4, "32-bit target Isize")

@[cfg(arch = "aarch64")]
static_assert(Target.ptr_bits == 64, "aarch64 ptr_bits")

@[repr(C)]
struct CrossRect
  x: I32
  y: I32
  w: I32
  h: I32
end

@[export("cross_area")]
@[export("cross_area_v2")]
@[callconv("winapi")]
@[nogc]
def cross_area(r: CrossRect) -> I32
  r.w * r.h
end

@[cfg(all(arch = "x86", os = "windows"))]
@[export("win32_thiscall_fn")]
@[callconv("thiscall")]
@[nogc]
def win32_thiscall_fn(this_p: Ptr[Void], x: I32) -> I32
  this_p.to_usize.to_i32 + x
end

@[export("cross_wstr_len")]
@[nogc]
def cross_wstr_len() -> Usize
  w: Slice[U16] = utf16("vodka")
  w.len
end
EOF

"$HLC" --target armv7a-linux-gnueabihf --freestanding -c "$TMP_DIR/cross_targets_check.hln" -o "$TMP_DIR/cross_armv7.o"
readelf -h "$TMP_DIR/cross_armv7.o" | grep -Fq 'ARM'
"$HLC" --target arm-none-eabi --freestanding -c "$TMP_DIR/cross_targets_check.hln" -o "$TMP_DIR/cross_arm_none.o"
readelf -h "$TMP_DIR/cross_arm_none.o" | grep -Fq 'ARM'
"$HLC" --target armv7a-linux-gnueabihf -c runtime/hl_gc.hln -o "$TMP_DIR/armv7_gc.o"
"$HLC" --target armv7a-linux-gnueabihf -c runtime/hl_runtime.hln -o "$TMP_DIR/armv7_rt.o"
"$HLC" --target i686-linux-gnu --freestanding -c "$TMP_DIR/cross_targets_check.hln" -o "$TMP_DIR/cross_i686_linux.o"
readelf -h "$TMP_DIR/cross_i686_linux.o" | grep -Fq 'Intel 80386'
"$HLC" --target i686-pc-windows-msvc --freestanding -c "$TMP_DIR/cross_targets_check.hln" -o "$TMP_DIR/cross_i686_win.obj"
"$HLC" --target i686-pc-windows-msvc --freestanding --emit-llvm "$TMP_DIR/cross_targets_check.hln" > "$TMP_DIR/cross_i686_win.ll"
grep -Fq 'x86_thiscallcc' "$TMP_DIR/cross_i686_win.ll"
grep -Fq 'x86_stdcallcc' "$TMP_DIR/cross_i686_win.ll"
"$HLC" --target aarch64-pc-windows-msvc --freestanding -c "$TMP_DIR/cross_targets_check.hln" -o "$TMP_DIR/cross_arm64_win.obj"
"$HLC" --target aarch64-pc-windows-msvc --freestanding --emit-llvm "$TMP_DIR/cross_targets_check.hln" > "$TMP_DIR/cross_arm64_win.ll"
grep -Fq 'dllexport' "$TMP_DIR/cross_arm64_win.ll"

cat << 'EOF' > "$TMP_DIR/sysv_f64_f32.hln"
struct F64F32
  a: F64
  b: F32
end
@[export("take_f64_f32")]
@[nogc]
def take_f64_f32(v: F64F32) -> F64
  v.a + v.b.to_f64
end
EOF
"$HLC" --target x86_64-linux-gnu --freestanding --emit-llvm "$TMP_DIR/sysv_f64_f32.hln" > "$TMP_DIR/sysv_f64_f32.ll"
grep -Fq 'define double @take_f64_f32(double %0, float %1)' "$TMP_DIR/sysv_f64_f32.ll"

cat << 'EOF' > "$TMP_DIR/i686_idx64.hln"
@[nogc]
def idx64(s: Slice[U8], u: U64, i: I64) -> U8
  (s[u] + s[i]).to_u8
end
EOF
"$HLC" --target i686-linux-gnu --freestanding --emit-llvm "$TMP_DIR/i686_idx64.hln" > "$TMP_DIR/i686_idx64.ll"
grep -Fq 'icmp ugt i64' "$TMP_DIR/i686_idx64.ll"
grep -Fq '4294967295' "$TMP_DIR/i686_idx64.ll"

# Freestanding Windows PE DLL across x86_64/i686/aarch64 with VaList, named struct lit, float/bit intrinsics, and auto _fltused
cat << 'EOF' > "$TMP_DIR/win_fs_probe.hln"
struct WinFsHdr
  a: U32
  b: U32
end
@[nogc]
@[callconv("winapi")]
@[export]
def _DllMainCRTStartup(inst: Ptr[Void]?, reason: U32, reserved: Ptr[Void]?) -> I32
  1
end
@[nogc]
@[export]
def win_fs_va_sum(n: I32, ...) -> I64
  ap = VaList.zero()
  va_start(ap)
  s: I64 = 0
  i: I32 = 0
  while i < n
    s += va_arg[I32](ap).to_i64
    i += 1
  end
  va_end(ap)
  s
end
@[nogc]
@[export("strlen")]
def win_fs_strlen(s: Ptr[U8]) -> Usize
  i: Usize = 0
  while s[i] != 0
    i += 1
  end
  i
end
@[nogc]
@[export]
def win_fs_math_probe(x: F64, y: F64) -> F64
  a = x.floor() + x.ceil() + x.trunc() + x.round() + x.fabs()
  b = y.abs().sqrt().copysign(x)
  c = a.min(b) + a.max(b)
  c + win_fs_strlen("hlc".cstr).to_f64 + win_fs_va_sum(2, 3.to_i32, 4.to_i32).to_f64 + (WinFsHdr { a: 5 }).a.to_f64 + (0x12345678.to_u32.bswap.popcount).to_f64
end
EOF
"$HLC" --target x86_64-pc-windows-msvc --emit-llvm --no-gc --freestanding -O2 "$TMP_DIR/win_fs_probe.hln" -o "$TMP_DIR/win_fs_probe.ll"
grep -q '"no-builtins"' "$TMP_DIR/win_fs_probe.ll"
if command -v opt >/dev/null 2>&1; then
  opt -passes='default<O2>' -S "$TMP_DIR/win_fs_probe.ll" -o "$TMP_DIR/win_fs_probe_opt.ll"
  if grep -q 'unreachable' "$TMP_DIR/win_fs_probe_opt.ll"; then
    echo "error: --freestanding strlen optimized to unreachable"
    exit 1
  fi
fi
LLD_LINK_BIN=""
for lld_cand in lld-link lld-link-23 lld-link-22 lld-link-21 lld-link-20 lld-link-19 lld-link-18 lld-link-17 lld-link-16 lld-link-15; do
  if command -v "$lld_cand" >/dev/null 2>&1; then
    LLD_LINK_BIN="$lld_cand"
    break
  fi
done
if [ -n "$LLD_LINK_BIN" ]; then
  for wt in x86_64-pc-windows-msvc i686-pc-windows-msvc aarch64-pc-windows-msvc; do
    "$HLC" --target "$wt" --shared --no-gc --freestanding "$TMP_DIR/win_fs_probe.hln" -o "$TMP_DIR/win_fs_${wt}.dll"
  done
fi
if command -v aarch64-linux-gnu-gcc >/dev/null 2>&1 && command -v qemu-aarch64 >/dev/null 2>&1; then
  cat << 'EOF' > "$TMP_DIR/arm64_va_probe.hln"
@[nogc]
def take_va_arm64(ap: VaList) -> I64
  a = va_arg[I32](ap).to_i64
  b = va_arg[I64](ap)
  a * 100 + b
end
@[nogc]
@[export]
def arm64_va_probe(seed: I32, ...) -> I64
  ap = VaList.zero()
  va_start(ap)
  ap2 = VaList.zero()
  va_copy(ap2, ap)
  sub = take_va_arm64(ap2)
  va_end(ap2)
  x = va_arg[I32](ap).to_i64
  y = va_arg[I64](ap)
  f = va_arg[F64](ap)
  va_end(ap)
  b = (0x01020304.to_u32.bswap.popcount).to_i64
  m = (f.floor() + f.ceil() + f.trunc() + f.round() + f.fabs() + (3.0).min(7.0) + (3.0).max(7.0)).to_i64
  seed.to_i64 + sub + x + y + b + m
end
EOF
  cat << 'EOF' > "$TMP_DIR/arm64_va_host.c"
#include <stdint.h>
extern int64_t arm64_va_probe(int32_t seed, ...);
int main(void) {
  int64_t r = arm64_va_probe(5, 4, (int64_t)100, -2.5);
  return (r == 616) ? 0 : 1;
}
EOF
  "$HLC" --target aarch64-unknown-linux-gnu --no-gc --freestanding -c "$TMP_DIR/arm64_va_probe.hln" -o "$TMP_DIR/arm64_va_probe.o"
  aarch64-linux-gnu-gcc -static "$TMP_DIR/arm64_va_host.c" "$TMP_DIR/arm64_va_probe.o" -o "$TMP_DIR/arm64_va_bin"
  qemu-aarch64 "$TMP_DIR/arm64_va_bin"
fi

# Verify SysV64 multi-branch va_arg at -O0 (-g) and non-inlined naked asm at -O2
cat << 'EOF' > "$TMP_DIR/sysv_va_naked_probe.hln"
@[cfg(all(arch = "x86_64", not(os = "windows")))]
@[callconv("naked")]
@[nogc]
def nk_sub(_a: I32, _b: I32) -> I32
  asm("movl %edi, %eax\nsubl %esi, %eax\nret")
end
@[cfg(not(all(arch = "x86_64", not(os = "windows"))))]
@[nogc]
def nk_sub(a: I32, b: I32) -> I32
  a - b
end
@[nogc]
def va_branch(kind: I32, ap: VaList) -> I64
  if kind == 1
    va_arg[I32](ap).to_i64
  elsif kind == 2
    va_arg[I64](ap)
  else
    va_arg[F64](ap).trunc().to_i64
  end
end
@[nogc]
def va_driver(n: I32, ...) -> I64
  ap = VaList.zero()
  va_start(ap)
  s: I64 = 0
  i: I32 = 0
  while i < n
    k = va_arg[I32](ap)
    s += va_branch(k, ap)
    i += 1
  end
  va_end(ap)
  s
end
def main() -> I32
  v = va_driver(5, 1.to_i32, 11.to_i32, 2.to_i32, 200.to_i64, 3.to_i32, 9.9, 1.to_i32, 5.to_i32, 2.to_i32, 300.to_i64)
  d = nk_sub(60.to_i32, 18.to_i32).to_i64
  if v == 525 and d == 42
    return 0
  end
  1
end
EOF
"$HLC" -O2 --emit-llvm "$TMP_DIR/sysv_va_naked_probe.hln" -o "$TMP_DIR/sysv_va_naked_probe.ll"
grep -q 'naked' "$TMP_DIR/sysv_va_naked_probe.ll"
grep -q 'noinline' "$TMP_DIR/sysv_va_naked_probe.ll"
"$HLC" -g "$TMP_DIR/sysv_va_naked_probe.hln" -o "$TMP_DIR/sysv_o0_bin"
"$TMP_DIR/sysv_o0_bin"
"$HLC" -O2 "$TMP_DIR/sysv_va_naked_probe.hln" -o "$TMP_DIR/sysv_o2_bin"
"$TMP_DIR/sysv_o2_bin"

# Verify FreeBSD x86_64/aarch64 @[cfg(os = "freebsd")] & freestanding/shared object codegen
cat << 'EOF' > "$TMP_DIR/freebsd_probe.hln"
@[cfg(os = "freebsd")]
@[export("fb_probe_val")]
@[nogc]
def fb_probe_val() -> I32
  77
end
@[cfg(not(os = "freebsd"))]
@[export("fb_probe_val")]
@[nogc]
def fb_probe_val() -> I32
  11
end
EOF
for fbt in x86_64-unknown-freebsd aarch64-unknown-freebsd; do
  "$HLC" --target "$fbt" -c --no-gc --freestanding --emit-llvm "$TMP_DIR/freebsd_probe.hln" -o "$TMP_DIR/fb_${fbt}.ll"
  grep -q 'ret i32 77' "$TMP_DIR/fb_${fbt}.ll"
  "$HLC" --target "$fbt" -c --no-gc --freestanding "$TMP_DIR/freebsd_probe.hln" -o "$TMP_DIR/fb_${fbt}.o"
done

echo "  ARM64/ARM32/i686/WinARM64 cross-compile, AAPCS64+SysV64 C<->H ABI interop, AArch64 GC runtime, and --freestanding passed"

echo "=== 12. Optional LLVM (NO_LLVM=1) & C backend ==="

# Full cold-start zero-LLVM bootstrap (NO_LLVM=1) & self-hosting verification
NO_LLVM=1 OUT_DIR="$TMP_DIR/nollvm" ./scripts/bootstrap.sh >/dev/null
NOLLVM_HLC="$TMP_DIR/nollvm/bin/hlc"
NOLLVM_RT="$TMP_DIR/nollvm/lib/libhl_runtime_h.o"
if ldd "$NOLLVM_HLC" | grep -qiE 'libLLVM|libgc\.so'; then
  echo "FAIL: NO_LLVM=1 hlc unexpectedly links libLLVM or libgc" >&2
  ldd "$NOLLVM_HLC" >&2
  exit 1
fi
cat << 'EOF' > "$TMP_DIR/nollvm_hello.hln"
def main() -> I32
  puts("nollvm_ok:#{Target.arch}")
  0
end
EOF
if "$NOLLVM_HLC" --emit-llvm "$TMP_DIR/nollvm_hello.hln" >/dev/null 2>"$TMP_DIR/nollvm_ll.err"; then
  echo "FAIL: zero-LLVM hlc unexpectedly succeeded with --emit-llvm" >&2
  exit 1
fi
grep -Fq "built without LLVM" "$TMP_DIR/nollvm_ll.err"
nollvm_c_out="$("$NOLLVM_HLC" --backend c --run "$TMP_DIR/nollvm_hello.hln" --runtime "$NOLLVM_RT")"
if [ "$nollvm_c_out" != "nollvm_ok:x86_64" ] && [ "$nollvm_c_out" != "nollvm_ok:aarch64" ]; then
  echo "FAIL: zero-LLVM hlc --backend c got '$nollvm_c_out'" >&2
  exit 1
fi

# C backend regression checks: multi-module Fn/place globals, mixed-width ints, narrowing, defer shadow, --no-gc, bitcast guard
mkdir -p "$TMP_DIR/c_mods"
cat << 'EOF' > "$TMP_DIR/c_mods/cm_sub.hln"
struct CModPair
  x: I64
  y: I64
end
def cm_mul2(v: I64) -> I64
  v * 2
end
cm_val: I64 = 10
cm_pair: CModPair = CModPair.new(3, 4)
cm_cb: Fn(I64) -> I64 = &cm_mul2
EOF
cat << 'EOF' > "$TMP_DIR/c_mods/c_reg_main.hln"
import "cm_sub" as sub

def add1(v: I64) -> I64
  v + 1
end
g_c_cb: Fn(I64) -> I64 = &add1
g_c_def: I64 = 0

def set_c_def(v: I64) -> Void
  g_c_def = v
end

def check_c_defer() -> I64
  g_c_def = 0
  x: I64 = 111
  defer set_c_def(x)
  if true
    with_arena(256) do |x|
      _ = x
    end
  end
  0
end

def main() -> I32
  a: U8 = 1
  b: U16 = 257
  sub.cm_val += 5
  sub.cm_pair.x += 6
  n: I64? = 10
  if n == nil
    return 1
  end
  _ = check_c_defer()
  puts("mix=#{(a == b) == false}:#{a + b} eqf=#{n == nil} mv=#{sub.cm_val}:#{sub.cm_pair.x} cb=#{g_c_cb(4)}:#{sub.cm_cb(21)} def=#{g_c_def}")
  0
end
EOF
c_reg_out="$("$HLC" --backend c --run --runtime "$RT" -I "$TMP_DIR/c_mods" "$TMP_DIR/c_mods/c_reg_main.hln")"
if [ "$c_reg_out" != "mix=true:258 eqf=false mv=15:9 cb=5:42 def=111" ]; then
  echo "FAIL: C backend regression output got '$c_reg_out'" >&2
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/c_nogc_chk.hln"
@[cfg(no_gc)]
const c_has_nogc = true
@[cfg(not(no_gc))]
const c_has_nogc = false

@[nogc]
def main() -> I32
  sum: I64 = 0
  with_arena(256) do |a|
    sl = a.alloc_slice[I64](2)
    sl[0] = 19
    sl[1] = 23
    sum = sl[0] + sl[1]
  end
  spill: I64 = 0
  with_arena(64) do |sp|
    i: I64 = 0
    while i < 20
      b = sp.alloc_slice[I64](64)
      b[0] = i + 1
      spill += b[0]
      i += 1
    end
  end
  if c_has_nogc and sum == 42 and spill == 210 and "a" == "a"
    puts("c_nogc_ok")
    return 0
  end
  1
end
EOF
c_nogc_out="$("$NOLLVM_HLC" --backend c --no-gc --run "$TMP_DIR/c_nogc_chk.hln")"
if [ "$c_nogc_out" != "c_nogc_ok" ]; then
  echo "FAIL: C backend --no-gc got '$c_nogc_out'" >&2
  exit 1
fi
ll_nogc_out="$("$HLC" --no-gc --run "$TMP_DIR/c_nogc_chk.hln")"
if [ "$ll_nogc_out" != "c_nogc_ok" ]; then
  echo "FAIL: LLVM backend --no-gc arena spill got '$ll_nogc_out'" >&2
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/c_bitcast_bad.hln"
struct S4
  x: I32
end
def main() -> I32
  s = S4.new(1)
  _ = bitcast[U64](s)
  0
end
EOF
if "$HLC" --backend c "$TMP_DIR/c_bitcast_bad.hln" --runtime "$RT" -o "$TMP_DIR/c_bitcast_bad.bin" 2>"$TMP_DIR/c_bitcast.err"; then
  echo "FAIL: expected --backend c to reject mismatched bitcast size" >&2
  exit 1
fi
grep -Fq "bitcast size mismatch" "$TMP_DIR/c_bitcast.err"

echo "  NO_LLVM=1 cold-start C-backend bootstrap & --backend c execution passed"

echo "=== 16. Pre-freeze 0.4.0 negative diagnostics, C/C++ bitfield ABI & --emit-c-header priv checks ==="
check_reject_multi() {
  needle="$1"
  entry="$2"
  if "$HLC" "$entry" --runtime "$RT" -o "$TMP_DIR/neg_multi_bin" 2>"$TMP_DIR/neg_multi.err"; then
    echo "FAIL: expected multi-module rejection ($needle) for $entry" >&2
    exit 1
  fi
  if ! grep -Fq -- "$needle" "$TMP_DIR/neg_multi.err"; then
    echo "FAIL: missing needle '$needle' in multi-module stderr:" >&2
    cat "$TMP_DIR/neg_multi.err" >&2
    exit 1
  fi
}

cat << 'EOF' > "$TMP_DIR/priv_mod_neg.hln"
priv const priv_num: I64 = 77

priv struct SecretRec
  x: I64
end

priv enum SecretTag
  only
end

priv interface SecretIface
  def ping() -> I64
end

struct HalfOpen
  pub_x: I64
  priv secret_y: I64

  priv def secret_step() -> I64
    @secret_y + 1
  end
end

def mk_half(x: I64) -> HalfOpen
  HalfOpen.new(x, x + 1)
end

priv def secret_fn() -> I64
  99
end
EOF

cat << 'EOF' > "$TMP_DIR/priv_main_1.hln"
import "priv_mod_neg" as pm
def main() -> I32
  _ = pm.secret_fn()
  0
end
EOF
check_reject_multi "cannot call private function" "$TMP_DIR/priv_main_1.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_2.hln"
import "priv_mod_neg" as pm
def main() -> I32
  _ = pm.priv_num
  0
end
EOF
check_reject_multi "cannot access private global" "$TMP_DIR/priv_main_2.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_3.hln"
import "priv_mod_neg" as pm
def bad_ty(s: pm.SecretRec) -> I64
  s.x
end
def main() -> I32
  0
end
EOF
check_reject_multi "cannot access private type" "$TMP_DIR/priv_main_3.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_4.hln"
import "priv_mod_neg" as pm
def bad_en(t: pm.SecretTag) -> I64
  0
end
def main() -> I32
  0
end
EOF
check_reject_multi "cannot access private enum" "$TMP_DIR/priv_main_4.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_5.hln"
import "priv_mod_neg" as pm
def bad_if(x: pm.SecretIface) -> I64
  x.ping()
end
def main() -> I32
  0
end
EOF
check_reject_multi "cannot access private interface" "$TMP_DIR/priv_main_5.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_6.hln"
import "priv_mod_neg" as pm
def main() -> I32
  h = pm.HalfOpen.zero()
  _ = h
  0
end
EOF
check_reject_multi "private fields" "$TMP_DIR/priv_main_6.hln"

cat << 'EOF' > "$TMP_DIR/priv_main_7.hln"
import "priv_mod_neg" as pm
interface Stepper
  def secret_step() -> I64
end
def run_step(s: Stepper) -> I64
  s.secret_step()
end
def main() -> I32
  h = pm.mk_half(5)
  _ = run_step(&h)
  0
end
EOF
check_reject_multi "is private and cannot satisfy interface" "$TMP_DIR/priv_main_7.hln"

check_reject "allocates a GC box and is forbidden in @[nogc]; pass '&val' for zero-alloc" "interface CounterView
  def get() -> I64
end
struct ValCounter < CounterView
  n: I64
  @[nogc]
  def get() -> I64
    @n
  end
end
@[nogc]
def bad_box() -> I64
  vc = ValCounter.new(5)
  iv: CounterView = vc
  iv.get()
end
def main() -> I32
  _ = bad_box()
  0
end"

check_reject "cannot return stack-allocated capturing closure from function" "@[nogc]
def escape_ret() -> Fn(I64) -> I64
  bias: I64 = 10
  fn(x: I64) -> I64 do
    x + bias
  end
end
def main() -> I32
  0
end"

check_reject "stack-allocated capturing closure cannot escape" "g_cb: Fn(I64) -> I64? = nil
@[nogc]
def escape_global() -> Void
  k: I64 = 3
  g_cb = fn(x: I64) -> I64 do
    x + k
  end
end
def main() -> I32
  0
end"

check_reject "stack-allocated capturing closure created inside loop cannot outlive" "@[nogc]
def escape_loop() -> I64
  saved: Fn(I64) -> I64 = fn(x: I64) -> I64 do
    x
  end
  i: I64 = 0
  while i < 2
    saved = fn(x: I64) -> I64 do
      x + i
    end
    i += 1
  end
  saved(1)
end
def main() -> I32
  _ = escape_loop()
  0
end"

check_reject "cannot pass closure with GC allocations" "def gc_helper(x: I64) -> I64
  s = \"v=#{x}\"
  s.len.to_i64
end
@[nogc]
def call_cb(f: Fn(I64) -> I64) -> I64
  f(1)
end
@[nogc]
def caller() -> I64
  call_cb(&gc_helper)
end
def main() -> I32
  0
end"

check_reject "has multiple variants wrapping" "enum DupWrap
  first(I64)
  second(I64)
end
enum InnerRes[T, E]
  ok(T)
  err(E)
end
def get_i64() -> InnerRes[I64, I64]
  InnerRes[I64, I64].err(1)
end
def bad_wrap() -> InnerRes[I64, DupWrap]
  v = get_i64()?
  InnerRes[I64, DupWrap].ok(v)
end
def main() -> I32
  0
end"

check_reject "Simd[T, N] element type" "def main() -> I32
  _ = Simd[String, 4].zero()
  0
end"

check_reject "power of two between 1 and 64" "def main() -> I32
  _ = Simd[F32, 3].zero()
  0
end"

check_reject "out of bounds" "def main() -> I32
  v = Simd[I32, 4].splat(1)
  _ = v.shuffle(9, 0, 0, 0)
  0
end"

check_reject "use integer or float SIMD elements" "def main() -> I32
  bs: StaticArray[Bool, 4] = [true, false, true, false]
  _ = Simd[Bool, 4].load(&bs[0])
  0
end"

check_reject "exceeds" "struct BadBfWide
  a: U8 : 9
end
def main() -> I32
  0
end"

check_reject "bitfield width cannot be negative" "struct BadBfNeg
  a: U32 : -1
end
def main() -> I32
  0
end"

check_reject "zero-width bitfield ': 0' cannot have a field name" "struct BadBfZeroNamed
  a: U32 : 0
end
def main() -> I32
  0
end"

check_reject "cannot take '&' address of bitfield" "struct BfAddr
  a: U32 : 5
end
def main() -> I32
  s = BfAddr.zero()
  _ = &s.a
  0
end"

check_reject "cannot compute offsetof bitfield" "struct BfOff
  a: U32 : 5
end
def main() -> I32
  _ = offsetof[BfOff](a)
  0
end"

check_reject "cannot use field_parent_ptr on bitfield" "struct BfParent
  a: U32 : 5
end
def main() -> I32
  s = BfParent.zero()
  _ = field_parent_ptr[BfParent](&s, a)
  0
end"

check_reject "not 'class'" "class BadBfClass
  a: U32 : 3
end
def main() -> I32
  0
end"

check_reject "compile-time constant" "def runtime_only() -> I64
  7
end
def main() -> I32
  a: StaticArray[I64, runtime_only()] = [1]
  _ = a
  0
end"

check_reject "compile-time constant" "def runtime_only() -> I64
  7
end
static_assert(runtime_only() == 7, \"not const\")
def main() -> I32
  0
end"

# C bitfield ABI parity & --emit-c-header priv omission
cat << 'EOF' > "$TMP_DIR/bf_abi_h.hln"
priv const secret_mask: U32 = 0xAA

priv enum HiddenEnum
  hx = 1
end

priv struct HiddenState
  secret: U64
end

priv def hidden_fn(s: HiddenState) -> U64
  s.secret
end

@[repr(U8)]
enum BfKind
  zero_k = 0
  one_k = 1
  six_k = 6
end

struct SysVBitPack
  flag: Bool : 1
  kind: BfKind : 3
  signed_v: I32 : 7
  hi: U16 : 5
  : U32 : 0
  tail: U8
end

union UnionBits
  raw: U32
  nib: U32 : 4
end

@[packed]
struct PackedBit16
  a: U16 : 5
  b: U16 : 6
  c: U16 : 5
end

@[export]
def h_sizeof_pack() -> U64
  sizeof[SysVBitPack]().to_u64
end

@[export]
def h_alignof_pack() -> U64
  alignof[SysVBitPack]().to_u64
end

@[export]
def h_sizeof_ubits() -> U64
  sizeof[UnionBits]().to_u64
end

@[export]
def h_sizeof_packed16() -> U64
  sizeof[PackedBit16]().to_u64
end

@[export]
def h_bf_roundtrip(p: Ptr[SysVBitPack], u: Ptr[UnionBits]) -> I32
  if !p.flag or p.kind != BfKind.six_k or p.signed_v != -19 or p.hi != 21 or p.tail != 0x5A
    return -10
  end
  if u.nib != 0xD
    return -20
  end
  p.flag = false
  p.kind = BfKind.one_k
  p.signed_v = 27
  p.hi = 9
  p.tail = 0x33
  u.nib = 0x6
  42
end
EOF

"$HLC" -c --no-gc --freestanding --emit-c-header "$TMP_DIR/bf_abi_h.h" "$TMP_DIR/bf_abi_h.hln" -o "$TMP_DIR/bf_abi_h.o"
grep -Fq ': 1;' "$TMP_DIR/bf_abi_h.h"
grep -Fq ': 3;' "$TMP_DIR/bf_abi_h.h"
grep -Fq ': 7;' "$TMP_DIR/bf_abi_h.h"
grep -Fq ': 0;' "$TMP_DIR/bf_abi_h.h"
if grep -Fq "HiddenState" "$TMP_DIR/bf_abi_h.h" || grep -Fq "HiddenEnum" "$TMP_DIR/bf_abi_h.h" || grep -Fq "hidden_fn" "$TMP_DIR/bf_abi_h.h" || grep -Fq "secret_mask" "$TMP_DIR/bf_abi_h.h"; then
  echo "FAIL: --emit-c-header leaked priv declaration into public C header" >&2
  cat "$TMP_DIR/bf_abi_h.h" >&2
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/bf_abi_c.c"
#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
#include "bf_abi_h.h"

int main(void) {
  if (sizeof(SysVBitPack) != h_sizeof_pack()) return 1;
  if (_Alignof(SysVBitPack) != h_alignof_pack()) return 2;
  if (sizeof(UnionBits) != h_sizeof_ubits()) return 3;
  if (sizeof(PackedBit16) != h_sizeof_packed16()) return 4;

  SysVBitPack s = {0};
  s.flag = true;
  s.kind = E_main__BfKind_six_k;
  s.signed_v = -19;
  s.hi = 21;
  s.tail = 0x5A;

  UnionBits u = {0};
  u.raw = 0x1234ABCDu;

  int32_t rc = h_bf_roundtrip(&s, &u);
  if (rc != 42) return 5;
  if (s.flag != false || s.kind != E_main__BfKind_one_k || s.signed_v != 27 || s.hi != 9 || s.tail != 0x33) return 6;
  if (u.nib != 0x6 || u.raw != 0x1234ABC6u) return 7;
  printf("c_bf_abi_ok size=%zu align=%zu\n", sizeof(SysVBitPack), _Alignof(SysVBitPack));
  return 0;
}
EOF

"$CC" -std=c11 -Wall -Wextra -Werror -I"$TMP_DIR" "$TMP_DIR/bf_abi_c.c" "$TMP_DIR/bf_abi_h.o" -o "$TMP_DIR/bf_abi_cc"
bf_cc_out="$("$TMP_DIR/bf_abi_cc")"
echo "$bf_cc_out" | grep -Fq "c_bf_abi_ok"
if command -v clang >/dev/null 2>&1; then
  clang -std=c11 -Wall -Wextra -Werror -I"$TMP_DIR" "$TMP_DIR/bf_abi_c.c" "$TMP_DIR/bf_abi_h.o" -o "$TMP_DIR/bf_abi_clang"
  bf_clang_out="$("$TMP_DIR/bf_abi_clang")"
  if [ "$bf_clang_out" != "$bf_cc_out" ]; then
    echo "FAIL: clang vs cc bitfield ABI mismatch: '$bf_clang_out' != '$bf_cc_out'" >&2
    exit 1
  fi
fi

# hl-bindgen-cpp POD bitfield struct live C++ compile/link/execute test
cat << 'EOF' > "$TMP_DIR/cpp_bf.hpp"
#pragma once
#include <cstdint>

struct RegFlags {
  uint32_t active : 1;
  uint32_t mode : 3;
  int32_t delta : 5;
  uint32_t : 0;
  uint8_t tail;
};

RegFlags cpp_make_reg(uint32_t active, uint32_t mode, int32_t delta, uint8_t tail);
int32_t cpp_read_reg(const RegFlags* r);
EOF

cat << 'EOF' > "$TMP_DIR/cpp_bf_impl.cpp"
#include "cpp_bf.hpp"

RegFlags cpp_make_reg(uint32_t active, uint32_t mode, int32_t delta, uint8_t tail) {
  RegFlags r{};
  r.active = active;
  r.mode = mode;
  r.delta = delta;
  r.tail = tail;
  return r;
}

int32_t cpp_read_reg(const RegFlags* r) {
  return (int32_t)(r->active ? 1000 : 0) + (int32_t)r->mode * 100 + r->delta + (int32_t)r->tail;
}
EOF

"$BUILD_DIR/bin/hl-bindgen-cpp" "$TMP_DIR/cpp_bf.hpp" \
  --out-cpp "$TMP_DIR/cpp_bf_shim.cpp" \
  --out-hl "$TMP_DIR/cpp_bf_bind.hln"
grep -Fq '@[repr(C)]' "$TMP_DIR/cpp_bf_bind.hln"
grep -Fq 'active: U32 : 1' "$TMP_DIR/cpp_bf_bind.hln"
grep -Fq 'mode: U32 : 3' "$TMP_DIR/cpp_bf_bind.hln"
grep -Fq 'delta: I32 : 5' "$TMP_DIR/cpp_bf_bind.hln"
grep -Fq '_: U32 : 0' "$TMP_DIR/cpp_bf_bind.hln"
"$CXX" -std=c++17 -Wall -Wextra -Werror -O2 -I"$TMP_DIR" -c "$TMP_DIR/cpp_bf_impl.cpp" -o "$TMP_DIR/cpp_bf_impl.o"
"$CXX" -std=c++17 -Wall -Wextra -Werror -O2 -I"$TMP_DIR" -c "$TMP_DIR/cpp_bf_shim.cpp" -o "$TMP_DIR/cpp_bf_shim.o"

cat << 'EOF' > "$TMP_DIR/cpp_bf_main.hln"
import "cpp_bf_bind" as cb

def main() -> I32
  r = cb.cpp_make_reg(1, 5, -9, 12)
  if r.active != 1 or r.mode != 5 or r.delta != -9 or r.tail != 12
    puts("cpp_bf_mismatch")
    return 1
  end
  r.delta = 11
  sum = cb.cpp_read_reg(&r)
  if sum != 1523
    puts("cpp_bf_sum_bad")
    return 2
  end
  puts("cpp_bf_ok")
  0
end
EOF

cpp_bf_out="$("$HLC" run --runtime "$RT" "$TMP_DIR/cpp_bf_main.hln" "$TMP_DIR/cpp_bf_shim.o" "$TMP_DIR/cpp_bf_impl.o" "$CXX_STDLIB")"
if [ "$cpp_bf_out" != "cpp_bf_ok" ]; then
  echo "FAIL: hl-bindgen-cpp bitfield live test got '$cpp_bf_out'" >&2
  exit 1
fi
echo "  Pre-freeze 0.4.0 negative diagnostics, C/C++ bitfield ABI & --emit-c-header priv checks passed"

# Negative diagnostics for @[weak], bitwise/unary operator overloads, and contextual type aliases
check_reject "@[weak] cannot be combined with 'priv'" "@[weak]
priv def w_priv() -> I32
  1
end
def main() -> I32
  0
end"

check_reject "@[weak] cannot be applied to 'extern'" "@[weak]
extern \"C\" def puts(s: Ptr[U8]) -> I32
def main() -> I32
  0
end"

check_reject "@[weak] cannot be used on compile-time 'const'" "@[weak]
const W_C: I32 = 5
def main() -> I32
  0
end"

check_reject "@[weak] cannot be applied directly to a generic function" "@[weak]
def w_gen[T](x: T) -> T
  x
end
def main() -> I32
  0
end"

check_reject "@[weak] cannot be applied to a 'yield' function" "@[weak]
def w_iter() -> Void
  yield(1)
end
def main() -> I32
  0
end"

check_reject "@[weak] can only be applied to top-level functions and module globals" "@[weak]
struct BadWeakStruct
  x: I32
end
def main() -> I32
  0
end"

check_reject "operator overloads must be defined inside a 'struct' or 'class'" "def ~() -> I32
  1
end
def main() -> I32
  0
end"

check_reject "cannot be 'mut def'" "struct BadMutNot
  v: U32
  mut def ~() -> BadMutNot
    BadMutNot.new(@v)
  end
end
def main() -> I32
  0
end"

check_reject "unary operator '~' expects 0 parameters" "struct BadArityNot
  v: U32
  def ~(x: U32) -> BadArityNot
    BadArityNot.new(x)
  end
end
def main() -> I32
  0
end"

check_reject "operator '-' expects 0 (unary) or 1 (binary) parameter" "struct BadArityMinus
  v: U32
  def -(a: U32, b: U32) -> BadArityMinus
    BadArityMinus.new(a - b)
  end
end
def main() -> I32
  0
end"

check_reject "cannot call non-@[nogc] operator '~'" "struct GcNotOp
  v: I64
  def ~() -> GcNotOp
    GcNotOp.new(~@v)
  end
end
@[nogc]
def use_gc_not(x: GcNotOp) -> GcNotOp
  ~x
end
def main() -> I32
  0
end"

check_reject "cyclic type alias" "type LoopA = LoopB
type LoopB = LoopA
def main() -> I32
  0
end"

check_reject "cyclic type alias" "type SelfPtrLoop = Ptr[SelfPtrLoop]
def main() -> I32
  0
end"

check_reject "type alias cannot redefine built-in type" "type I32 = I64
def main() -> I32
  0
end"

check_reject "duplicate type declaration" "struct DupBox
  x: I32
end
type DupBox = I32
def main() -> I32
  0
end"

check_reject "requires type arguments" "type GenAlias[T] = Array[T]
def main() -> I32
  x: GenAlias = GenAlias[I32].new()
  0
end"

check_reject "expects 1 type argument" "type GenAlias2[T] = Ptr[T]
def f(p: GenAlias2[I32, I64]) -> Void
end
def main() -> I32
  0
end"

cat << 'EOF' > "$TMP_DIR/priv_alias_dep.hln"
priv type HiddenAlias = I64
EOF
cat << 'EOF' > "$TMP_DIR/priv_alias_user.hln"
import "priv_alias_dep" as pa
def main() -> I32
  x: pa.HiddenAlias = 1
  x.to_i32
end
EOF
if "$HLC" "$TMP_DIR/priv_alias_user.hln" -o "$TMP_DIR/priv_alias_user" >"$TMP_DIR/priv_alias_user.err" 2>&1; then
  echo "FAIL: expected private type alias access to fail" >&2
  exit 1
fi
grep -Fq "cannot access private type alias" "$TMP_DIR/priv_alias_user.err"

# Live @[weak] symbol emission & C strong-override link test (-O0 and -O2) + --emit-c check
cat << 'EOF' > "$TMP_DIR/weak_obj.hln"
@[weak]
@[export]
h_weak_num: I32 = 11

@[weak]
@[export]
def h_weak_fn(x: I32) -> I32
  x + 1
end

def main() -> I32
  if h_weak_fn(5) + h_weak_num == 149
    return 0
  end
  if h_weak_fn(5) + h_weak_num == 17
    return 10
  end
  1
end
EOF

"$HLC" --emit-c "$TMP_DIR/weak_obj.hln" -o "$TMP_DIR/weak_obj_emitted.c"
grep -Fq "__attribute__((weak))" "$TMP_DIR/weak_obj_emitted.c"

cat << 'EOF' > "$TMP_DIR/strong_override.c"
#include <stdint.h>
int32_t h_weak_num = 99;
int32_t h_weak_fn(int32_t x) { return x * 10; }
EOF
"$CC" -std=c11 -O2 -c "$TMP_DIR/strong_override.c" -o "$TMP_DIR/strong_override.o"

for wopt in -O0 -O2; do
  "$HLC" -c "$wopt" "$TMP_DIR/weak_obj.hln" -o "$TMP_DIR/weak_obj_${wopt}.o"
  nm -g "$TMP_DIR/weak_obj_${wopt}.o" | grep -Eq '\bW h_weak_fn$'
  nm -g "$TMP_DIR/weak_obj_${wopt}.o" | grep -Eq '\bV h_weak_num$|\bW h_weak_num$'
  "$HLC" "$wopt" --runtime "$RT" "$TMP_DIR/weak_obj.hln" -o "$TMP_DIR/weak_default_${wopt}"
  set +e
  "$TMP_DIR/weak_default_${wopt}"
  wrc=$?
  set -e
  if [ "$wrc" -ne 10 ]; then
    echo "FAIL: weak default ($wopt) expected exit 10, got $wrc" >&2
    exit 1
  fi
  "$HLC" "$wopt" --runtime "$RT" "$TMP_DIR/weak_obj.hln" "$TMP_DIR/strong_override.o" -o "$TMP_DIR/weak_overridden_${wopt}"
  "$TMP_DIR/weak_overridden_${wopt}"
done

# hl-lsp documentSymbol / definition / hover on contextual type alias
cat << 'EOF' > "$TMP_DIR/lsp_alias.hln"
type MyWord = U64
def use_word(w: MyWord) -> MyWord
  w + 1
end
EOF
"$PYTHON" - "$BUILD_DIR/bin/hl-lsp" "$TMP_DIR/lsp_alias.hln" << 'PY'
import json, pathlib, subprocess, sys

lsp_bin, fpath = sys.argv[1], sys.argv[2]
uri = pathlib.Path(fpath).as_uri()
text = pathlib.Path(fpath).read_text()

def rpc_msg(obj):
    b = json.dumps(obj).encode("utf-8")
    return f"Content-Length: {len(b)}\r\n\r\n".encode("ascii") + b

payload = b"".join([
    rpc_msg({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"processId": None, "rootUri": None, "capabilities": {}}}),
    rpc_msg({"jsonrpc": "2.0", "method": "initialized", "params": {}}),
    rpc_msg({"jsonrpc": "2.0", "method": "textDocument/didOpen", "params": {"textDocument": {"uri": uri, "languageId": "h", "version": 1, "text": text}}}),
    rpc_msg({"jsonrpc": "2.0", "id": 2, "method": "textDocument/documentSymbol", "params": {"textDocument": {"uri": uri}}}),
    rpc_msg({"jsonrpc": "2.0", "id": 3, "method": "textDocument/hover", "params": {"textDocument": {"uri": uri}, "position": {"line": 1, "character": 17}}}),
    rpc_msg({"jsonrpc": "2.0", "method": "shutdown", "params": None}),
    rpc_msg({"jsonrpc": "2.0", "method": "exit", "params": None}),
])
proc = subprocess.run([lsp_bin], input=payload, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
out = proc.stdout.decode(errors="replace")
assert '"MyWord"' in out, f"Expected MyWord in documentSymbol:\n{out}"
assert "type MyWord = U64" in out, f"Expected hover 'type MyWord = U64', got:\n{out}"
PY
echo "  @[weak] override, bitwise/unary op overloads, type aliases, and hl-lsp alias checks passed"

# C backend user-defined operator overloads on value types (and classes/generics)
cat << 'EOF' > "$TMP_DIR/c_backend_ops.hln"
struct Vec2
  x: I64
  y: I64

  @[nogc]
  def +(o: Vec2) -> Vec2
    Vec2.new(@x + o.x, @y + o.y)
  end

  @[nogc]
  def -(o: Vec2) -> Vec2
    Vec2.new(@x - o.x, @y - o.y)
  end

  @[nogc]
  def *(s: I32) -> Vec2
    Vec2.new(@x * s.to_i64, @y * s.to_i64)
  end

  @[nogc]
  def /(s: I64) -> Vec2
    Vec2.new(@x / s, @y / s)
  end

  @[nogc]
  def %(m: I64) -> Vec2
    Vec2.new(@x % m, @y % m)
  end

  @[nogc]
  def -() -> Vec2
    Vec2.new(-@x, -@y)
  end

  @[nogc]
  def ==(o: Vec2) -> Bool
    @x == o.x and @y == o.y
  end

  @[nogc]
  def <(o: Vec2) -> Bool
    @x + @y < o.x + o.y
  end

  @[nogc]
  def <=(o: Vec2) -> Bool
    @x + @y <= o.x + o.y
  end

  @[nogc]
  def >(o: Vec2) -> Bool
    @x + @y > o.x + o.y
  end

  @[nogc]
  def >=(o: Vec2) -> Bool
    @x + @y >= o.x + o.y
  end

  @[nogc]
  def [](idx: I64) -> I64
    if idx == 0
      return @x
    end
    @y
  end

  @[nogc]
  mut def []=(idx: I64, val: I64) -> Void
    if idx == 0
      @x = val
    else
      @y = val
    end
  end
end

struct Bits
  v: U32

  @[nogc]
  def &(o: Bits) -> Bits
    Bits.new(@v & o.v)
  end

  @[nogc]
  def |(o: Bits) -> Bits
    Bits.new(@v | o.v)
  end

  @[nogc]
  def ^(o: Bits) -> Bits
    Bits.new(@v ^ o.v)
  end

  @[nogc]
  def <<(n: U32) -> Bits
    Bits.new(@v << n)
  end

  @[nogc]
  def >>(n: U32) -> Bits
    Bits.new(@v >> n)
  end

  @[nogc]
  def ~() -> Bits
    Bits.new(~@v)
  end

  @[nogc]
  def ==(o: Bits) -> Bool
    @v == o.v
  end

  @[nogc]
  def !=(o: Bits) -> Bool
    @v != o.v
  end
end

struct Holder
  v: Vec2
end

struct BoxVal[T]
  v: T

  @[nogc]
  def +(o: BoxVal[T]) -> BoxVal[T]
    BoxVal[T].new(@v + o.v)
  end

  @[nogc]
  def ==(o: BoxVal[T]) -> Bool
    @v == o.v
  end
end

struct PtrView
  p: Ptr[I64]

  @[nogc]
  def [](idx: I64) -> I64
    @p[idx]
  end

  @[nogc]
  def []=(idx: I64, val: I64) -> Void
    @p[idx] = val
  end
end

@[nogc]
def main() -> I32
  a = Vec2.new(3, 4)
  b = Vec2.new(10, 20)
  c = a + b
  if c.x != 13 or c.y != 24
    return 1
  end
  if (b - a) != Vec2.new(7, 16)
    return 2
  end
  e = (a + b) * 2
  if (e / 2) != c or !(e / 2 == c)
    return 3
  end
  if (b % 6) != Vec2.new(4, 2)
    return 4
  end
  if -a != Vec2.new(-3, -4)
    return 5
  end
  if !(a < b and a <= b and a <= a and b > a and b >= a and b >= b)
    return 6
  end
  if a[0] != 3 or a[1] != 4
    return 7
  end
  a[0] = 30
  a[1] += 6
  a += Vec2.new(5, 6)
  if a != Vec2.new(35, 16)
    return 8
  end
  h = Holder.new(Vec2.new(1, 2))
  h.v[0] = 10
  h.v[1] += 20
  if h.v != Vec2.new(10, 22)
    return 9
  end
  b1 = Bits.new(0x0F)
  b2 = Bits.new(0x33)
  if (b1 & b2).v != 0x03 or (b1 | b2).v != 0x3F or (b1 ^ b2).v != 0x3C
    return 10
  end
  if (b1 << 4).v != 0xF0 or (b2 >> 2).v != 0x0C or (~Bits.new(0)).v != 0xFFFFFFFF
    return 11
  end
  if !(b1 != b2) or (b1 != b1)
    return 12
  end
  if (BoxVal[I64].new(12) + BoxVal[I64].new(30)) != BoxVal[I64].new(42)
    return 13
  end
  slot: I64 = 0
  const pv = PtrView.new(&slot)
  pv[0] = 42
  if pv[0] != 42 or slot != 42
    return 14
  end
  0
end
EOF
for copt in -O0 -O2; do
  "$HLC" --backend c --no-gc "$copt" "$TMP_DIR/c_backend_ops.hln" -o "$TMP_DIR/c_backend_ops_${copt}"
  "$TMP_DIR/c_backend_ops_${copt}"
done
"$HLC" --backend c -O2 --runtime "$RT" "$TMP_DIR/c_backend_ops.hln" -o "$TMP_DIR/c_backend_ops_gc"
"$TMP_DIR/c_backend_ops_gc"
echo "  C backend value-type operator overload checks passed"

# C backend for .. in loops (ranges, inclusive bounds, collections, break/next/defer, narrowing)
cat << 'EOF' > "$TMP_DIR/c_backend_for.hln"
@[nogc]
def record_defer(p: Ptr[I64], v: I64) -> Void
  p.* = p.* * 10 + v
end

@[nogc]
def count_slice(sl: Slice[I64]) -> I64
  sum: I64 = 0
  for x in sl
    sum += x
  end
  sum
end

@[nogc]
def make_static_nums(calls: Ptr[I64]) -> StaticArray[I32, 3]
  calls.* = calls.* + 1
  out: StaticArray[I32, 3] = [10, 20, 30]
  out
end

@[nogc]
def main() -> I32
  sum: I64 = 0
  for i in 0..5
    sum += i
  end
  if sum != 10
    return 1
  end

  empty_cnt: I64 = 0
  for _ in 0..0
    empty_cnt += 1
  end
  for _ in 5..2
    empty_cnt += 1
  end
  for _ in 5..=2
    empty_cnt += 1
  end
  if empty_cnt != 0
    return 2
  end

  neg_sum: I64 = 0
  for i in -3..2
    neg_sum += i
  end
  if neg_sum != -5
    return 3
  end

  inc_sum: I64 = 0
  for i in 0..=5
    if i == 2
      next
    end
    inc_sum += i
    if i == 4
      break
    end
  end
  if inc_sum != 8
    return 4
  end

  # Inclusive upper bound at type max (no overflow) and next on final iteration
  u8_start: U8 = 254
  u8_end: U8 = 255
  u8_sum: U64 = 0
  for b in u8_start..=u8_end
    u8_sum += b.to_u64
    if b == u8_end
      next
    end
  end
  if u8_sum != 509
    return 5
  end

  u8_one: U64 = 0
  for b in u8_end..=u8_end
    u8_one += b.to_u64
  end
  if u8_one != 255
    return 6
  end

  i64_hi_start: I64 = 9223372036854775806
  i64_hi_end: I64 = 9223372036854775807
  i64_hi_cnt: I64 = 0
  for v in i64_hi_start..=i64_hi_end
    if v >= i64_hi_start and v <= i64_hi_end
      i64_hi_cnt += 1
    end
  end
  if i64_hi_cnt != 2
    return 7
  end

  # defer inside for executes on normal end, next, and break
  dlog: I64 = 0
  for i in 1..=4
    defer record_defer(&dlog, i)
    if i == 2
      next
    end
    if i == 3
      break
    end
  end
  if dlog != 123
    return 8
  end

  # Loop variable shadows outer variable and preserves outer value
  outer: I64 = 99
  nest: I64 = 0
  for outer in 0..3
    for j in 0..2
      nest += outer * 10 + j
    end
  end
  if outer != 99 or nest != 63
    return 9
  end

  # Underscore binding
  ucnt: I64 = 0
  for _ in 0..3
    ucnt += 1
  end
  if ucnt != 3
    return 10
  end

  # Optional narrowing read in range bound and invalidated if body reassigns
  opt_n: I64? = 4
  opt_sum: I64 = 0
  if opt_n != nil
    for i in 0..opt_n
      opt_sum += i
      if i == 1
        opt_n = nil
      end
    end
  end
  if opt_sum != 6 or opt_n != nil
    return 11
  end

  # String iteration (empty and non-empty)
  str_sum: U64 = 0
  for _ in ""
    str_sum += 1
  end
  for ch in "abc"
    str_sum += ch.to_u64
  end
  if str_sum != 294
    return 12
  end

  # Slice iteration and plain numeric literal adapting to Usize
  with_arena(128) do |a|
    sl = a.alloc_slice[I64](4)
    for i in 0..sl.len
      sl[i] = (i + 1).to_i64 * 10
    end
    if count_slice(sl) != 100
      return 13
    end
  end

  # with_arena cleanup on break/next inside for
  ar_sum: I64 = 0
  for i in 0..4
    with_arena(64) do |a|
      p = a.alloc[I64]()
      p.* = i + 1
      ar_sum += p.*
      if i == 1
        next
      end
      if i == 2
        break
      end
    end
  end
  if ar_sum != 6
    return 14
  end

  # StaticArray[T, N] iteration with mutation snapshot semantics
  sa: StaticArray[I32, 3] = [1, 2, 3]
  sa_sum: I32 = 0
  for x in sa
    sa_sum += x
    sa[2] = 99
  end
  if sa_sum != 6 or sa[2] != 99
    return 15
  end

  # Nested StaticArray iteration
  r0: StaticArray[I32, 2] = [1, 2]
  r1: StaticArray[I32, 2] = [3, 4]
  mat: StaticArray[StaticArray[I32, 2], 2] = [r0, r1]
  mat_sum: I32 = 0
  for row in mat
    for cell in row
      mat_sum += cell
    end
  end
  if mat_sum != 10
    return 16
  end

  # Rvalue StaticArray helper is evaluated once
  sa_calls: I64 = 0
  sa_rv_sum: I32 = 0
  for x in make_static_nums(&sa_calls)
    sa_rv_sum += x
  end
  if sa_calls != 1 or sa_rv_sum != 60
    return 17
  end

  0
end
EOF
cat << 'EOF' > "$TMP_DIR/c_backend_for_gc.hln"
def make_nums(calls: Ptr[I64]) -> Array[I64]
  calls.* = calls.* + 1
  [10, 20, 30]
end

def main() -> I32
  calls: I64 = 0
  sum: I64 = 0
  for x in make_nums(&calls)
    sum += x
  end
  if calls != 1 or sum != 60
    return 1
  end

  # Snapshot semantics when pushing during iteration
  arr: Array[I64] = [1, 2, 3]
  asum: I64 = 0
  for x in arr
    asum += x
    arr.push(99)
  end
  if asum != 6 or arr.len != 6
    return 2
  end

  # Narrowed Array? read in iterable and reassigned inside body
  opt_arr: Array[I64]? = [4, 5, 6]
  osum: I64 = 0
  if opt_arr != nil
    for x in opt_arr
      osum += x
      opt_arr = nil
    end
  end
  if osum != 15 or opt_arr != nil
    return 3
  end

  # Array of optionals
  opts: Array[I64?] = [2, nil, 8]
  op_sum: I64 = 0
  for o in opts
    if o != nil
      op_sum += o
    end
  end
  if op_sum != 10
    return 4
  end

  # Array of strings
  words: Array[String] = ["hi", "ok"]
  bytes: U64 = 0
  for w in words
    for ch in w
      bytes += ch.to_u64
    end
  end
  if bytes != 427
    return 5
  end

  0
end
EOF
for copt in -O0 -O2; do
  "$HLC" --backend c --no-gc "$copt" "$TMP_DIR/c_backend_for.hln" -o "$TMP_DIR/c_backend_for_${copt}"
  "$TMP_DIR/c_backend_for_${copt}"
done
"$HLC" --backend c -O2 --runtime "$RT" "$TMP_DIR/c_backend_for.hln" -o "$TMP_DIR/c_backend_for_gc0"
"$TMP_DIR/c_backend_for_gc0"
"$HLC" --backend c -O2 --runtime "$RT" "$TMP_DIR/c_backend_for_gc.hln" -o "$TMP_DIR/c_backend_for_gc"
"$TMP_DIR/c_backend_for_gc"
echo "  C backend for .. in loop checks passed"

# 15. Runtime stack traces (GC panic/Result.expect, -g line resolution, -rdynamic, HL_BACKTRACE=0, --no-gc, SIGSEGV)
cat << 'EOF' > "$TMP_DIR/stack_trace_test.hln"
import result

def inner_boom(v: I64) -> I64
  r = Result[I64, String].err("intentional failure")
  if v > 10
    return result.unwrap_or(r, v)
  end
  result.expect(r, "intentional failure")
end

@[export]
def outer_stage(n: I64) -> I64
  a = inner_boom(n)
  a + 1
end

def main() -> I32
  x = outer_stage(3)
  puts("#{x}")
  0
end
EOF

"$HLC" -g -O0 "$TMP_DIR/stack_trace_test.hln" --runtime "$RT" -o "$TMP_DIR/stack_trace_bin"
if (ulimit -c 0; "$TMP_DIR/stack_trace_bin") 2>"$TMP_DIR/stack_trace.err"; then
  echo "FAIL: expected stack_trace_bin to panic" >&2
  exit 1
fi
grep -Fq "H runtime panic: intentional failure" "$TMP_DIR/stack_trace.err"
grep -Fq "stack backtrace:" "$TMP_DIR/stack_trace.err"
grep -Fq "inner_boom" "$TMP_DIR/stack_trace.err"
grep -Fq "outer_stage" "$TMP_DIR/stack_trace.err"
if command -v addr2line >/dev/null 2>&1; then
  grep -Fq "stack_trace_test.hln:" "$TMP_DIR/stack_trace.err"
fi

if (ulimit -c 0; HL_BACKTRACE_ADDR2LINE=0 "$TMP_DIR/stack_trace_bin") 2>"$TMP_DIR/stack_trace_dl.err"; then
  echo "FAIL: expected stack_trace_bin (no addr2line) to panic" >&2
  exit 1
fi
grep -Fq "stack backtrace:" "$TMP_DIR/stack_trace_dl.err"
grep -Fq "outer_stage" "$TMP_DIR/stack_trace_dl.err"

if (ulimit -c 0; HL_BACKTRACE=0 "$TMP_DIR/stack_trace_bin") 2>"$TMP_DIR/stack_trace_off.err"; then
  echo "FAIL: expected stack_trace_bin (HL_BACKTRACE=0) to panic" >&2
  exit 1
fi
grep -Fq "H runtime panic: intentional failure" "$TMP_DIR/stack_trace_off.err"
if grep -Fq "stack backtrace:" "$TMP_DIR/stack_trace_off.err"; then
  echo "FAIL: HL_BACKTRACE=0 should suppress stack backtrace output" >&2
  exit 1
fi

cat << 'EOF' > "$TMP_DIR/nogc_trace_test.hln"
@[nogc]
def bad_lookup(idx: I64) -> I64
  xs = StaticArray[I64, 2].zero()
  xs[idx]
end

def main() -> I32
  _ = bad_lookup(5)
  0
end
EOF
"$HLC" --no-gc -g -O0 "$TMP_DIR/nogc_trace_test.hln" -o "$TMP_DIR/nogc_trace_bin"
if (ulimit -c 0; "$TMP_DIR/nogc_trace_bin") 2>"$TMP_DIR/nogc_trace.err"; then
  echo "FAIL: expected nogc_trace_bin to panic" >&2
  exit 1
fi
grep -Fq "H runtime crash: signal 6 (SIGABRT)" "$TMP_DIR/nogc_trace.err"
grep -Fq "stack backtrace:" "$TMP_DIR/nogc_trace.err"
grep -Fq "bad_lookup" "$TMP_DIR/nogc_trace.err"

cat << 'EOF' > "$TMP_DIR/sig_trace_test.hln"
extern "C" def raise(sig: I32) -> I32 = "raise"

def crash_here(flag: I32) -> I32
  if flag > 0
    _ = raise(11)
  end
  0
end

def main() -> I32
  crash_here(1)
end
EOF
"$HLC" -g -O0 "$TMP_DIR/sig_trace_test.hln" --runtime "$RT" -o "$TMP_DIR/sig_trace_bin"
if (ulimit -c 0; "$TMP_DIR/sig_trace_bin") 2>"$TMP_DIR/sig_trace.err"; then
  echo "FAIL: expected sig_trace_bin to terminate on SIGSEGV" >&2
  exit 1
fi
grep -Fq "H runtime crash: signal 11 (SIGSEGV)" "$TMP_DIR/sig_trace.err"
grep -Fq "stack backtrace:" "$TMP_DIR/sig_trace.err"
grep -Fq "crash_here" "$TMP_DIR/sig_trace.err"

if [ "$HOST_OS" = "Linux" ] || [ "$HOST_OS" = "FreeBSD" ]; then
  cat << 'EOF' > "$TMP_DIR/sig_dl_trap.c"
#include <stdint.h>
#include <unistd.h>

static volatile int g_dl_trap_armed = 0;
static volatile int g_dl_call_count = 0;

void *__real_dlopen(const char *filename, int flags);
void *__real_dlsym(void *handle, const char *symbol);
char *__real_getenv(const char *name);

void hl_test_arm_dl_trap(void) {
    g_dl_trap_armed = 1;
}

int32_t hl_test_dl_calls(void) {
    return (int32_t)g_dl_call_count;
}

void *__wrap_dlopen(const char *filename, int flags) {
    g_dl_call_count++;
    if (g_dl_trap_armed) {
        const char msg[] = "TRAP: dlopen called in signal handler\n";
        (void)write(STDERR_FILENO, msg, sizeof(msg) - 1);
        _exit(99);
    }
    return __real_dlopen(filename, flags);
}

void *__wrap_dlsym(void *handle, const char *symbol) {
    g_dl_call_count++;
    if (g_dl_trap_armed) {
        const char msg[] = "TRAP: dlsym called in signal handler\n";
        (void)write(STDERR_FILENO, msg, sizeof(msg) - 1);
        _exit(98);
    }
    return __real_dlsym(handle, symbol);
}

char *__wrap_getenv(const char *name) {
    if (g_dl_trap_armed) {
        const char msg[] = "TRAP: getenv called in signal handler\n";
        (void)write(STDERR_FILENO, msg, sizeof(msg) - 1);
        _exit(97);
    }
    return __real_getenv(name);
}
EOF
  "$CC" -std=c11 -O0 -fPIC -Wall -Wextra -Werror -c "$TMP_DIR/sig_dl_trap.c" -o "$TMP_DIR/sig_dl_trap.o"

  cat << 'EOF' > "$TMP_DIR/sig_dl_trap_gc.hln"
extern "C" def raise(sig: I32) -> I32 = "raise"
extern "C" def hl_test_arm_dl_trap() -> Void = "hl_test_arm_dl_trap"

def crash_sig_gc(flag: I32) -> I32
  if flag > 0
    _ = raise(11)
  end
  0
end

def main() -> I32
  hl_test_arm_dl_trap()
  crash_sig_gc(1)
end
EOF
  "$HLC" -g -O0 "$TMP_DIR/sig_dl_trap_gc.hln" --runtime "$RT" "$TMP_DIR/sig_dl_trap.o" -Wl,--wrap=dlopen -Wl,--wrap=dlsym -Wl,--wrap=getenv -o "$TMP_DIR/sig_dl_trap_gc_bin"
  sig_gc_rc=0
  (ulimit -c 0; "$TMP_DIR/sig_dl_trap_gc_bin") 2>"$TMP_DIR/sig_dl_trap_gc.err" || sig_gc_rc=$?
  if [ "$sig_gc_rc" -eq 0 ] || [ "$sig_gc_rc" -eq 97 ] || [ "$sig_gc_rc" -eq 98 ] || [ "$sig_gc_rc" -eq 99 ]; then
    echo "FAIL: sig_dl_trap_gc_bin unexpected exit status $sig_gc_rc" >&2
    cat "$TMP_DIR/sig_dl_trap_gc.err" >&2
    exit 1
  fi
  if grep -Fq "TRAP:" "$TMP_DIR/sig_dl_trap_gc.err"; then
    echo "FAIL: GC crash signal handler invoked async-signal-unsafe dlopen/dlsym/getenv" >&2
    cat "$TMP_DIR/sig_dl_trap_gc.err" >&2
    exit 1
  fi
  grep -Fq "H runtime crash: signal 11 (SIGSEGV)" "$TMP_DIR/sig_dl_trap_gc.err"
  grep -Fq "stack backtrace:" "$TMP_DIR/sig_dl_trap_gc.err"
  grep -Fq "crash_sig_gc" "$TMP_DIR/sig_dl_trap_gc.err"

  cat << 'EOF' > "$TMP_DIR/sig_dl_trap_nogc.hln"
extern "C" def raise(sig: I32) -> I32 = "raise"
extern "C" def hl_argc() -> I32 = "hl_argc"
extern "C" def hl_test_arm_dl_trap() -> Void = "hl_test_arm_dl_trap"
extern "C" def hl_test_dl_calls() -> I32 = "hl_test_dl_calls"

@[nogc]
def crash_sig_nogc(flag: I32) -> I32
  if flag > 0
    _ = raise(11)
  end
  0
end

def main() -> I32
  if hl_argc() > 1
    if hl_test_dl_calls() != 0
      return 1
    end
    return 0
  end
  hl_test_arm_dl_trap()
  crash_sig_nogc(1)
end
EOF
  "$HLC" --no-gc -g -O0 "$TMP_DIR/sig_dl_trap_nogc.hln" "$TMP_DIR/sig_dl_trap.o" -Wl,--wrap=dlopen -Wl,--wrap=dlsym -Wl,--wrap=getenv -o "$TMP_DIR/sig_dl_trap_nogc_bin"
  HL_BACKTRACE=0 "$TMP_DIR/sig_dl_trap_nogc_bin" --check-zero-dl
  sig_nogc_rc=0
  (ulimit -c 0; "$TMP_DIR/sig_dl_trap_nogc_bin") 2>"$TMP_DIR/sig_dl_trap_nogc.err" || sig_nogc_rc=$?
  if [ "$sig_nogc_rc" -eq 0 ] || [ "$sig_nogc_rc" -eq 97 ] || [ "$sig_nogc_rc" -eq 98 ] || [ "$sig_nogc_rc" -eq 99 ]; then
    echo "FAIL: sig_dl_trap_nogc_bin unexpected exit status $sig_nogc_rc" >&2
    cat "$TMP_DIR/sig_dl_trap_nogc.err" >&2
    exit 1
  fi
  if grep -Fq "TRAP:" "$TMP_DIR/sig_dl_trap_nogc.err"; then
    echo "FAIL: --no-gc crash signal handler invoked async-signal-unsafe dlopen/dlsym/getenv" >&2
    cat "$TMP_DIR/sig_dl_trap_nogc.err" >&2
    exit 1
  fi
  grep -Fq "H runtime crash: signal 11 (SIGSEGV)" "$TMP_DIR/sig_dl_trap_nogc.err"
  grep -Fq "stack backtrace:" "$TMP_DIR/sig_dl_trap_nogc.err"
  grep -Fq "crash_sig_nogc" "$TMP_DIR/sig_dl_trap_nogc.err"
  if command -v ldd >/dev/null 2>&1; then
    if ldd "$TMP_DIR/sig_dl_trap_nogc_bin" | grep -q 'libgcc_s\.'; then
      echo "FAIL: --no-gc binary unexpectedly links libgcc_s eagerly via DT_NEEDED" >&2
      exit 1
    fi
  fi
fi
echo "  Runtime stack trace checks passed"

# 16. SBOM generation (CycloneDX 1.5 & SPDX 2.3 JSON)
SBOM_TMP="$TMP_DIR/sbom"
"$REPO_ROOT/scripts/generate-sbom.sh" --out-dir "$SBOM_TMP" --prefix "h-test-sbom" --quiet
test -f "$SBOM_TMP/h-test-sbom.cdx.json"
test -f "$SBOM_TMP/h-test-sbom.spdx.json"
if command -v python3 >/dev/null 2>&1; then
  HLC_SHA="$(sha256sum "$HLC" | awk '{print $1}')"
  python3 - "$SBOM_TMP/h-test-sbom.cdx.json" "$SBOM_TMP/h-test-sbom.spdx.json" "$HLC_SHA" << 'PY'
import json, sys

cdx = json.load(open(sys.argv[1], encoding="utf-8"))
spdx = json.load(open(sys.argv[2], encoding="utf-8"))
hlc_sha = sys.argv[3]

assert cdx["bomFormat"] == "CycloneDX"
assert cdx["specVersion"] == "1.5"
assert cdx["metadata"]["component"]["name"] == "h"
cdx_comps = {c["name"]: c for c in cdx["components"]}
assert "hlc" in cdx_comps, "missing hlc in CycloneDX components"
assert cdx_comps["hlc"]["hashes"][0]["content"] == hlc_sha
assert "h-stdlib" in cdx_comps, "missing h-stdlib in CycloneDX components"

assert spdx["spdxVersion"] == "SPDX-2.3"
assert spdx["dataLicense"] == "CC0-1.0"
spdx_pkgs = {p["name"]: p for p in spdx["packages"]}
assert "hlc" in spdx_pkgs, "missing hlc in SPDX packages"
assert spdx_pkgs["hlc"]["checksums"][0]["checksumValue"] == hlc_sha
assert "h-stdlib" in spdx_pkgs, "missing h-stdlib in SPDX packages"

raw_all = open(sys.argv[1], encoding="utf-8").read() + open(sys.argv[2], encoding="utf-8").read()
assert "/home/" not in raw_all and "/Users/" not in raw_all, "host path leaked in SBOM"
PY
fi
echo "  SBOM generation checks passed"

echo "All verification suites passed (zero libgc)."
