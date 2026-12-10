#!/usr/bin/env sh
# Cross-build the H Windows x86_64 runtime and Windows .exe verification suite
# using an existing `hlc` binary and MinGW-w64 GCC (zero libgc).
# Executes all built .exe binaries locally under Wine when `wine` is installed.
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
OUT_DIR="${OUT_DIR:-$REPO_ROOT/build-win}"
TARGET="${TARGET:-x86_64-pc-windows-gnu}"
MINGW_CC="${MINGW_CC:-x86_64-w64-mingw32-gcc}"
MINGW_CXX="${MINGW_CXX:-x86_64-w64-mingw32-g++}"
MINGW_AR="${MINGW_AR:-x86_64-w64-mingw32-ar}"
MINGW_OBJDUMP="${MINGW_OBJDUMP:-x86_64-w64-mingw32-objdump}"

trap 'rm -f "$REPO_ROOT/examples/cpp_interop/counter_bind.hln" "$REPO_ROOT/examples/cpp_real_header/ledger_bind.hln"' EXIT

if [ -n "${HLC:-}" ]; then
  SEED_HLC="$HLC"
elif [ -x "$REPO_ROOT/build/bin/hlc" ]; then
  SEED_HLC="$REPO_ROOT/build/bin/hlc"
elif command -v hlc >/dev/null 2>&1; then
  SEED_HLC="$(command -v hlc)"
else
  echo "error: no existing hlc binary found (set HLC=/path/to/hlc or run './scripts/bootstrap.sh')" >&2
  exit 1
fi

if ! command -v "$MINGW_CC" >/dev/null 2>&1; then
  echo "error: $MINGW_CC not found (install mingw-w64-gcc)" >&2
  exit 1
fi

mkdir -p "$OUT_DIR/bin" "$OUT_DIR/lib" "$OUT_DIR/tmp"
cd "$REPO_ROOT"

echo "=== Building Windows x86_64 runtime ($TARGET) with $SEED_HLC + $MINGW_CC ==="
"$SEED_HLC" -O3 -c --target "$TARGET" runtime/hl_gc.hln -o "$OUT_DIR/lib/hl_gc.obj"
"$SEED_HLC" -O3 -c --target "$TARGET" runtime/hl_runtime.hln -o "$OUT_DIR/lib/hl_runtime_core.obj"
"$MINGW_CC" -std=c11 -O2 -Wall -Wextra -Werror -Iruntime -c runtime/hl_os_win32.c -o "$OUT_DIR/lib/hl_os_win32.obj"
"$MINGW_CC" -std=c11 -O2 -Wall -Wextra -Werror -Iruntime -c runtime/hl_tls.c -o "$OUT_DIR/lib/hl_tls_win32.obj"
"$MINGW_CC" -std=c11 -O2 -Wall -Wextra -Werror -Iruntime -c runtime/hl_ffi.c -o "$OUT_DIR/lib/hl_ffi_win32.obj"
"$MINGW_CC" -std=c11 -O2 -Wall -Wextra -Werror -Iruntime -c runtime/hl_nogc_rt.c -o "$OUT_DIR/lib/hl_nogc_rt_win32.obj"
rm -f "$OUT_DIR/lib/libhl_runtime_win.a" "$OUT_DIR/lib/libhl_runtime_nogc_win.a"
"$MINGW_AR" rcs "$OUT_DIR/lib/libhl_runtime_win.a" \
  "$OUT_DIR/lib/hl_gc.obj" \
  "$OUT_DIR/lib/hl_runtime_core.obj" \
  "$OUT_DIR/lib/hl_os_win32.obj" \
  "$OUT_DIR/lib/hl_tls_win32.obj" \
  "$OUT_DIR/lib/hl_ffi_win32.obj"
"$MINGW_AR" rcs "$OUT_DIR/lib/libhl_runtime_nogc_win.a" \
  "$OUT_DIR/lib/hl_ffi_win32.obj" \
  "$OUT_DIR/lib/hl_nogc_rt_win32.obj"

for obj in "$OUT_DIR/lib/hl_gc.obj" "$OUT_DIR/lib/hl_runtime_core.obj" "$OUT_DIR/lib/hl_os_win32.obj" "$OUT_DIR/lib/hl_tls_win32.obj" "$OUT_DIR/lib/hl_ffi_win32.obj" "$OUT_DIR/lib/hl_nogc_rt_win32.obj"; do
  if ! file "$obj" | grep -qi "COFF"; then
    echo "error: expected COFF object for $obj, got: $(file "$obj")" >&2
    exit 1
  fi
done
echo "Verified x86_64 COFF objects and archived $OUT_DIR/lib/libhl_runtime_win.a"

RT_WIN="$OUT_DIR/lib/libhl_runtime_win.a"

echo "=== Compiling Windows x86_64 .exe binaries (zero libgc) ==="
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" examples/hello.hln -o "$OUT_DIR/bin/hello.exe"
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" examples/arena_printf.hln -o "$OUT_DIR/bin/arena_printf.exe"
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" examples/collections.hln -o "$OUT_DIR/bin/collections.exe"
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" examples/stdlib_demo.hln -o "$OUT_DIR/bin/stdlib_demo.exe"
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" examples/http_json_api.hln -o "$OUT_DIR/bin/http_json_api.exe"
"$SEED_HLC" build apps/hlcheck --target "$TARGET" --runtime "$RT_WIN" -o "$OUT_DIR/bin/hlcheck.exe"
"$SEED_HLC" build apps/hlrun --target "$TARGET" --runtime "$RT_WIN" -o "$OUT_DIR/bin/hlrun.exe"

# Cross-compile C++ interop shim + H caller for Windows (static libstdc++ for standalone Wine run)
BINDGEN="${BINDGEN:-$REPO_ROOT/build/bin/hl-bindgen-cpp}"
if [ -x "$BINDGEN" ] && command -v "$MINGW_CXX" >/dev/null 2>&1; then
  "$BINDGEN" examples/cpp_interop/counter.hpp --abi msvc \
    --out-cpp "$OUT_DIR/tmp/counter_win_shim.cpp" \
    --out-hl examples/cpp_interop/counter_bind.hln
  "$MINGW_CXX" -std=c++17 -O2 -I. -c "$OUT_DIR/tmp/counter_win_shim.cpp" -o "$OUT_DIR/tmp/counter_win_shim.obj"
  "$SEED_HLC" -c --target "$TARGET" examples/cpp_interop/main.hln -o "$OUT_DIR/tmp/cpp_interop.obj"
  "$MINGW_CXX" "$OUT_DIR/tmp/cpp_interop.obj" "$OUT_DIR/tmp/counter_win_shim.obj" "$RT_WIN" \
    -static -lws2_32 -lsecur32 -lcrypt32 -lm \
    -o "$OUT_DIR/bin/cpp_interop.exe"

  "$BINDGEN" examples/cpp_real_header/ledger.hpp --abi msvc --dll \
    --out-cpp "$OUT_DIR/tmp/ledger_win_shim.cpp" \
    --out-hl examples/cpp_real_header/ledger_bind.hln
  "$MINGW_CXX" -std=c++17 -Wall -Wextra -Werror -O2 -I. -c "$OUT_DIR/tmp/ledger_win_shim.cpp" -o "$OUT_DIR/tmp/ledger_win_shim.obj"
  "$SEED_HLC" -c --target "$TARGET" examples/cpp_real_header/main.hln -o "$OUT_DIR/tmp/cpp_real_header.obj"
  "$MINGW_CXX" "$OUT_DIR/tmp/cpp_real_header.obj" "$OUT_DIR/tmp/ledger_win_shim.obj" "$RT_WIN" \
    -static -lws2_32 -lsecur32 -lcrypt32 -lm \
    -o "$OUT_DIR/bin/cpp_real_header.exe"
fi

# Compile C extern "C" interop helper + H caller for Windows
cat << 'EOF' > "$OUT_DIR/tmp/win_c_helper.c"
#include <stdint.h>
int64_t hl_win_c_mul_add(int64_t a, int64_t b, int64_t c) {
    return a * b + c;
}
EOF
"$MINGW_CC" -std=c11 -O2 -Wall -Wextra -Werror -c "$OUT_DIR/tmp/win_c_helper.c" -o "$OUT_DIR/tmp/win_c_helper.obj"

cat << 'EOF' > "$OUT_DIR/tmp/win_c_interop.hln"
extern "C" def hl_win_c_mul_add(a: I64, b: I64, c: I64) -> I64 = "hl_win_c_mul_add"

def main() -> I32
  v = hl_win_c_mul_add(6, 7, 10)
  puts("win_c_interop=#{v}")
  0
end
EOF
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" "$OUT_DIR/tmp/win_c_interop.hln" "$OUT_DIR/tmp/win_c_helper.obj" -o "$OUT_DIR/bin/win_c_interop.exe"

# Compile Windows GC + STW threads + File/IO/binary/hex/utf16/rand/Embed + env/time/net smoke runner
cat << 'EOF' > "$OUT_DIR/tmp/win_gc_runner.hln"
import "std/test" as t
import "std/env" as env
import "std/time" as time
import "std/net" as net
import "std/result" as result
import "tests/gc_test" as gc
import "tests/io_fs_embed_test" as io_t
import "tests/http_and_ergonomics_test" as http_t
import "tests/systems_abi_test" as sys_t
import "tests/hash_compress_test" as hc_t
import "tests/net_url_tar_test" as nut_t
import "tests/cpu_unicode_test" as cu_t

def main() -> I32
  gc.test_gc_reclaims_dead_garbage()
  gc.test_gc_retains_live_objects()
  gc.test_gc_interior_slice_survival()
  gc.test_gc_global_root_survival()
  gc.test_gc_deep_object_graph()
  gc.test_gc_multithread_stw_stress()

  io_t.test_heap_slice_and_u64_literals()
  io_t.test_embed_str_and_bytes()
  io_t.test_chunked_file_and_fs_extras()
  io_t.test_read_file_regular_empty_dir_and_virtual()
  io_t.test_binary_hex_utf16_and_rand()
  io_t.test_str_time_env_and_piped_process()

  http_t.test_tcp_binary_bytes()
  http_t.test_http_query_headers_binary_and_sse()

  sys_t.test_packed_align_and_union_layout()
  sys_t.test_bitcast_addr_of_and_com_vtable()
  sys_t.test_cross_abi_callconv_direct_and_indirect()
  sys_t.test_inline_asm_att_intel_cpuid_and_rdtsc()
  sys_t.test_volatile_atomics_and_multithreaded_tls()
  sys_t.test_std_ffi_dynlib()

  hc_t.test_crc32_and_adler32_vectors()
  hc_t.test_sha1_and_sha256_streaming_and_nogc_digest()
  hc_t.test_flate_dynamic_and_lz77_roundtrip()
  hc_t.test_gzip_bzip2_and_zip_archives()

  nut_t.test_url_parse_and_redirect_resolution()
  nut_t.test_dns_ipv6_and_socket_timeouts()
  nut_t.test_http_chunked_redirects_and_gzip_client()
  nut_t.test_tar_and_targz_extract_and_traversal_guard()
  nut_t.test_tls_invalid_record_rejection()
  cu_t.test_cpu_live_probe()
  cu_t.test_cpu_x86_xcr0_gating()
  cu_t.test_cpu_arm_caps_decoding()
  cu_t.test_unicode_utf8_codec_and_validation()
  cu_t.test_unicode_categories_and_digits()
  cu_t.test_unicode_case_mapping_and_fold()
  cu_t.test_std_math_float_and_trig()

  t.assert_eq_str(env.os_name(), "windows", "win env.os_name")

  t.assert(env.set("HL_WIN_TEST_ENV", "win_ok"), "win env.set")
  t.assert_eq_str(env.get("HL_WIN_TEST_ENV") ?? "", "win_ok", "win env.get")
  t.assert(env.unset("HL_WIN_TEST_ENV"), "win env.unset")
  t.assert(env.cwd().len > 0, "win env.cwd")

  t0 = time.now_ms()
  t.assert(t0 > 1000000000000, "win wall clock ms")
  sw = Stopwatch.new()
  time.sleep_ms(15)
  t.assert(sw.elapsed_ms() >= 8, "win stopwatch elapsed")

  udp_r = net.udp_bind("127.0.0.1", 0)
  t.assert(result.is_ok(udp_r), "win udp_bind")
  match udp_r
  when .ok(sock)
    port = sock.local_port()
    t.assert(port > 0, "win udp local_port")
    _ = sock.send_to("127.0.0.1", port, "win-udp-ping")
    got = sock.recv(64)
    match got
    when .ok(msg)
      t.assert_eq_str(msg, "win-udp-ping", "win udp loopback")
    when .err(e)
      t.fail("win udp recv: #{e}")
    end
    sock.close()
  when .err(e)
    t.fail("win udp bind: #{e}")
  end

  if t.fail_count() > 0
    puts("win_gc_runner: FAILED (#{t.fail_count()} failures)")
    return 1
  end
  puts("win_gc_runner: PASS (#{t.check_count()} checks)")
  0
end
EOF
"$SEED_HLC" --target "$TARGET" --runtime "$RT_WIN" "$OUT_DIR/tmp/win_gc_runner.hln" -o "$OUT_DIR/bin/win_gc_runner.exe"

# Build a zero-GC Windows PE DLL (--no-gc --shared --def) with ordinal export @101 + --no-gc .exe loader
cat << 'EOF' > "$OUT_DIR/tmp/hsys_win.def"
LIBRARY hsys_win
EXPORTS
  hl_win_dll_compute @101
  hl_win_dll_vtbl DATA
EOF

cat << 'EOF' > "$OUT_DIR/tmp/hsys_win_dll.hln"
@[repr(C)]
struct WinDllVtbl
  compute: @[nogc] @[callconv("winapi")] Fn(I32, I32, I32) -> I32
end

@[export("hl_win_dll_compute")]
@[callconv("winapi")]
def dll_compute(a: I32, b: I32, c: I32) -> I32
  a * b + c
end

@[export("hl_win_dll_vtbl")]
const g_win_vtbl: WinDllVtbl = WinDllVtbl.new(&dll_compute)
EOF

"$SEED_HLC" --no-gc --shared --target "$TARGET" --def "$OUT_DIR/tmp/hsys_win.def" \
  "$OUT_DIR/tmp/hsys_win_dll.hln" -o "$OUT_DIR/bin/hsys_win.dll"

cat << 'EOF' > "$OUT_DIR/tmp/hsys_win_loader.hln"
import "std/ffi" as ffi

@[repr(C)]
struct WinDllVtbl
  compute: @[nogc] @[callconv("winapi")] Fn(I32, I32, I32) -> I32
end

def main() -> I32
  lib_opt = ffi.open_cstr("hsys_win.dll", 0)
  if lib_opt == nil
    puts("dll_open_failed")
    return 1
  end
  if lib_opt != nil
    lib = lib_opt
    fp = lib.sym_cstr("hl_win_dll_compute")
    vp = lib.sym_cstr("hl_win_dll_vtbl")
    if fp == nil or vp == nil
      puts("dll_sym_failed")
      return 2
    end
    if fp != nil and vp != nil
      fn_c = fp.as_fn[@[nogc] @[callconv("winapi")] Fn(I32, I32, I32) -> I32]()
      vtbl = vp.as_ptr[WinDllVtbl]()
      r1 = fn_c(6, 7, 8)
      r2 = vtbl.compute(10, 4, 2)
      _ = lib.close()
      if r1 == 50 and r2 == 42
        puts("win_nogc_dll_ok=50,42")
        return 0
      end
    end
  end
  3
end
EOF

"$SEED_HLC" --no-gc --target "$TARGET" "$OUT_DIR/tmp/hsys_win_loader.hln" -o "$OUT_DIR/bin/hsys_win_loader.exe"

if command -v "$MINGW_OBJDUMP" >/dev/null 2>&1; then
  for exe in "$OUT_DIR"/bin/*.exe "$OUT_DIR"/bin/*.dll; do
    if "$MINGW_OBJDUMP" -p "$exe" | grep -qi "libgc"; then
      echo "error: $exe unexpectedly imports libgc" >&2
      exit 1
    fi
  done
  echo "Verified zero libgc DLL imports across all built .exe and .dll binaries"
fi

if ! command -v wine >/dev/null 2>&1; then
  echo "wine not installed; skipping local .exe execution"
  exit 0
fi

run_wine() {
  WINEDEBUG=-all XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/tmp}" wine "$@"
}

run_wine_expect() {
  exe="$1"
  expected="$2"
  shift 2
  out="$(run_wine "$exe" "$@" | tr -d '\r')"
  if [ "$out" != "$expected" ]; then
    echo "FAIL: $exe" >&2
    echo "  expected: $expected" >&2
    echo "  actual  : $out" >&2
    exit 1
  fi
  echo "  PASS (wine) $(basename "$exe")"
}

echo "=== Executing Windows .exe binaries under Wine ==="
run_wine_expect "$OUT_DIR/bin/hello.exe" "Hello from H! 6 * 7 = 42"
run_wine_expect "$OUT_DIR/bin/arena_printf.exe" "packet id=7 score=98.5"
run_wine_expect "$OUT_DIR/bin/collections.exe" "$(printf 'nogc sum=120 slice=world len=5\narr_sum=19, last=5, empty_pop=-99, sub=H!')"
run_wine_expect "$OUT_DIR/bin/stdlib_demo.exe" "math=1024,12,9 str=alpha|beta|gamma,-42,-1 path=main.hln map=24,120,-1 fs=h-std-ok"
run_wine_expect "$OUT_DIR/bin/http_json_api.exe" "$(printf 'GET /health -> 200 {"status":"ok","lang":"H"}\nPOST /double -> 200 {"input":21,"result":42}\nGET /missing -> 404 route /missing not found')"
run_wine_expect "$OUT_DIR/bin/win_c_interop.exe" "win_c_interop=52"
run_wine_expect "$OUT_DIR/bin/hsys_win_loader.exe" "win_nogc_dll_ok=50,42"
if [ -f "$OUT_DIR/bin/cpp_interop.exe" ]; then
  run_wine_expect "$OUT_DIR/bin/cpp_interop.exe" "cpp v1=15 v2=42 err=negative delta not allowed after=42 reset=0 clamp=100,0"
fi
if [ -f "$OUT_DIR/bin/cpp_real_header.exe" ]; then
  run_wine_expect "$OUT_DIR/bin/cpp_real_header.exe" "ledger a:Ada=25 b:Grace=120(rent) b1=150 b2=120 kind=withdraw tag=tx:fee err=insufficient funds after=120"
fi

gc_out="$(run_wine "$OUT_DIR/bin/win_gc_runner.exe" | tr -d '\r')"
echo "  $gc_out"
case "$gc_out" in
  "win_gc_runner: PASS ("*) ;;
  *) echo "FAIL: win_gc_runner.exe" >&2; exit 1 ;;
esac

hc_out="$(run_wine "$OUT_DIR/bin/hlcheck.exe" apps/hlcheck | tr -d '\r')"
echo "  $hc_out"
case "$hc_out" in
  *"0 issue(s)"*) ;;
  *) echo "FAIL: hlcheck.exe" >&2; exit 1 ;;
esac

hr_out="$(run_wine "$OUT_DIR/bin/hlrun.exe" --capture --json "$OUT_DIR/bin" hlcheck.exe -- apps/hlrun | tr -d '\r')"
echo "  $hr_out"
case "$hr_out" in
  *'"status":0'*'0 issue(s)'*) ;;
  *) echo "FAIL: hlrun.exe -> hlcheck.exe" >&2; exit 1 ;;
esac

echo "Windows x86_64 cross-build and Wine verification complete: $OUT_DIR/bin/"
