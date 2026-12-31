# Standard Library

The **H** standard library lives in `std/` (`53` modules: `52` general modules plus `std/interop/v`, installed to `$PREFIX/share/h/std/` via `scripts/install.sh`) and is written in H on top of the portable C-ABI OS/TLS/FFI shims (`runtime/hl_os.c` on POSIX, `runtime/hl_os_win32.c` on Win32, `runtime/hl_tls.c`, `runtime/hl_ffi.c`). Because the module loader searches `std/<name>.hln` and `$H_HOME/std/<name>.hln` automatically, standard modules can be imported concisely or with explicit paths:

```ruby
import math
import "std/str" as str
import fs
import io
import json
import net
import http
import thread
```

For foreign interop (`std/interop/v`, `hl-bindgen-cpp`, and `hl-bindgen-v`), see [Foreign Interop](Foreign-Interop.md).

---

## Module Overview

| Module | Purpose |
| :--- | :--- |
| `std/math` | Pure-H `@[nogc]` integer and floating-point math/trig helpers (`pow_f64`, `sin_f64`, `cos_f64`, `gcd`, `lcm`, `clamp`), plus compatibility `libm` externs (`sqrt`, `floor`, `ceil`, `sin`, `cos`) |
| `std/str` | ASCII string inspection, trimming, splitting, joining, case-folding, replacement, and `I64`/`U64` parsing |
| `std/unicode` | Unicode 16.0.0 UTF-8 codec, General Category lookup, decimal digit values, and case mapping (`@[nogc]` core plus GC string helpers; no collation or normalization) |
| `std/cpu` | `@[nogc]` CPU vendor, core count, and OS-gated SIMD capability probing (`x86`/`x86_64` `cpuid`/`xgetbv`, ARM/AArch64 OS capability flags) |
| `std/path` | Slash and backslash path manipulation (`dirname`, `basename`, `extension`, `stem`, `join`, `has_ext`) |
| `std/fs` | 64-bit chunked/random-access `File` handles, whole-file text/byte helpers, directory listing, metadata, symlinks, temp dir, and recursive mkdir/remove |
| `std/io` | Growable `ByteBuf`, cursor-based `SliceReader`, buffered `BufReader` (with `read_line`), and `copy_chunked` |
| `std/binary` | `@[nogc]` little-endian and big-endian `U16`/`U32`/`U64` readers and writers over `Slice[U8]` and `Ptr[U8]` |
| `std/hex` | Hexadecimal encoding (lower/upper) and strict `Result`-returning decoding |
| `std/base64` | RFC 4648 standard and URL-safe Base64 encoding and decoding (buffered and allocating) |
| `std/utf16` | UTF-8 to/from UTF-16LE, UTF-16BE, and `U16` code-unit arrays with surrogate-pair support |
| `std/rand` | OS CSPRNG (`getrandom` on Linux, `arc4random_buf` on macOS/FreeBSD, `BCryptGenRandom` on Windows): `fill_bytes`, `bytes`, `u64`, `hex_token` |
| `std/process` | CLI args, shell-free `spawn_argv`/`run_argv`/`capture`, piped streaming `spawn_piped`, `exe_path`, `look_path`, `print`/`flush_stdout`, `exit`, and interrupt signal watching |
| `std/map` | FNV-1a string hash maps (`StrIntMap`, `StrMap`, `StrKeyMap[V]` with `all_keys`), small linear-scan generic `Map[K, V]` / `Set[T]`, and `fnv1a` |
| `std/result` | Generic `Result[T, E]` enum, `@[nogc]` helpers (`is_ok`, `is_err`, `unwrap_or`, `ok`, `err_val`, `ok_or`, `expect`), and closure combinators (`map`, `map_err`, `and_then`, `or_else`) |
| `std/test` | Native unit-test assertion library integrated with `hlc test` |
| `std/env` | Environment variables (`get`, `get_or`, `set`, `unset`), `cwd`, `args`, `os_name`, `arch_name`, and `home_dir` |
| `std/time` | `@[nogc]` wall-clock and monotonic timers, `sleep_ms`, `Stopwatch`, and UTC calendar `DateTime` |
| `std/args` | Command-line flag, option, strict unknown-arg, and positional argument parser (`ArgParser`) |
| `std/log` | Structured text and JSON logger (`LogLevel`, `LogField`, `Logger`) |
| `std/uuid` | RFC 4122 / 9562 UUID v4 and v7 (`Uuid`, `v4`, `v7`, `parse`) |
| `std/csv` | RFC 4180 CSV parser and serializer (`CsvDoc`, custom delimiters, quoted escaping) |
| `std/json` | Recursive-descent JSON parser (`JsonValue`, `parse`, `\uXXXX` + UTF-16 surrogates) and serializer (`stringify`) |
| `std/toml` | TOML parser and serializer (`TomlValue`, dotted tables, inline tables, arrays of tables) |
| `std/regex` | Linear-time Thompson NFA regular expressions (`compile`, `Regex`, `RegexMatch`, captures, replacement, splitting) |
| `std/net` | Dual-stack IPv4/IPv6 TCP, UDP, DNS `resolve()`, connect/socket timeouts, and POSIX/Winsock2 I/O (no TLS; see `std/tls`) |
| `std/tls` | Client-only TLS 1.2/1.3 over `TcpStream` with optional CNSA 2.0 profiles (`TlsProfile`, ML-KEM-1024 / AES-256-GCM-SHA384 on OpenSSL 3.5+, Schannel on Windows; no server TLS) |
| `std/url` | HTTP/HTTPS URL parser (`Url`), IPv6 bracket formatting, and redirect resolver |
| `std/http` | HTTP/1.1 server and HTTP/HTTPS client (`std/net` + `std/tls` + `std/url` + `std/compress/gzip`): chunked decoding, gzip decompression, redirects, and SSE (no HTTP/2) |
| `std/thread` | OS threads registered with the H collector (POSIX pthreads / Win32 threads), plus `Mutex`, `CondVar`, and generic `Channel[T]` |
| `std/sync` | `@[nogc]` hardware atomics (`AtomicI32`..`AtomicUsize`, `AtomicBool`), memory fences, `cpu_pause`, and `SpinLock` |
| `std/arena_util` | `@[nogc]` `FixedBuf` (freestanding-safe), `ArenaBuf`, double-buffered `HeapRingArena` (`PingPongScratch`), and GC <-> Arena promotion/copy helpers |
| `std/mem_profile` | `@[nogc]` runtime memory attribution snapshots (`MemStats`, `MemDelta`), tracing toggles, and fixed-buffer summary/delta formatters |
| `std/nogc_collections` | `@[nogc]` containers (`RawVec[T]`, `ArenaVec[T]`, `RingDeque[T]`, `U64Map[V]`, `ArenaU64Map[V]`, `BytesMap[V]`, `BinaryHeap[T]`, `SlabPool[T]`) and freestanding-safe slice algorithms (`sort_slice`, `binary_search_slice`) |
| `std/ffi` | Runtime shared-library loader (`DynLib` via `dlopen`/`LoadLibraryW`) |
| `std/hash/*` | Pure-H `@[nogc]` `crc32`, `adler32`, `sha1` (legacy/non-cryptographic), `sha256`, `sha384`, `sha512` (with HMAC-SHA-384/512), and `sha3` (SHA3-256/384/512, SHAKE128/256) |
| `std/crypto/*` | Pure-H `@[nogc]` CNSA 2.0 primitives: `aes256_gcm`, `ml_kem_1024` (FIPS 203), `ml_dsa_87` (FIPS 204), `lms` (SP 800-208 SHA-256/192), and `p384` (FIPS 186-5 ECDSA P-384 `ES384`) |
| `std/compress/*` | Pure-H `flate`, `gzip`, `bzip2` (decode), and `zip` (ZIP32/ZIP64 reader) codecs |
| `std/archive/tar` | Pure-H POSIX USTAR / PAX / GNU LongLink `.tar` reader and `.tar.gz` extractor |

---

## `std/math`

All functions in `std/math` are `@[nogc]`. Pure-H floating-point and trigonometric helpers require zero `libm` calls (working under `--freestanding`), while legacy `extern "C"` `libm` declarations (`sqrt`, `floor`, `ceil`, `sin`, `cos`) remain for compatibility. For hardware instructions, built-in primitive intrinsics also exist on integers (`.clz()`, `.ctz()`, `.popcount()`, `.bswap()`, `.bit_reverse()`, `.rotl(n)`, `.rotr(n)`) and floats (`.sqrt()`, `.fabs()`, `.abs()`, `.floor()`, `.ceil()`, `.trunc()`, `.round()`, `.copysign(s)`, `.min(b)`, `.max(b)`); see [Language Guide](Language-Guide.md#primitive-bit--float-math-intrinsics).

### Constants & IEEE-754 Predicates (`@[nogc]`)

- `const pi`, `tau`, `half_pi`, `euler`, `ln2`, `ln10`, `sqrt2: F64`
- `f64_pos_inf() -> F64`, `f64_nan() -> F64`
- `is_nan_f64(x: F64) -> Bool`, `is_inf_f64(x: F64) -> Bool`, `is_finite_f64(x: F64) -> Bool`
- `is_nan_f32(x: F32) -> Bool`, `is_inf_f32(x: F32) -> Bool`, `is_finite_f32(x: F32) -> Bool`

### Pure-H Integer & Float Helpers (`@[nogc]`)

- `abs_i64(x: I64) -> I64`, `abs_f64(x: F64) -> F64`, `abs_f32(x: F32) -> F32`
- `min_i64(a: I64, b: I64) -> I64`, `min_f64(a: F64, b: F64) -> F64`, `min_f32(a: F32, b: F32) -> F32`
- `max_i64(a: I64, b: I64) -> I64`, `max_f64(a: F64, b: F64) -> F64`, `max_f32(a: F32, b: F32) -> F32`
- `clamp_i64(x: I64, lo: I64, hi: I64) -> I64`, `clamp_f64(x: F64, lo: F64, hi: F64) -> F64`, `clamp_f32(x: F32, lo: F32, hi: F32) -> F32`
- `sqrt_f64`/`sqrt_f32`, `floor_f64`/`floor_f32`, `ceil_f64`/`ceil_f32`, `round_f64`/`round_f32`, `trunc_f64`/`trunc_f32`
- `lerp_f64`/`lerp_f32`, `smoothstep_f64`/`smoothstep_f32`, `deg_to_rad`/`deg_to_rad_f32`, `rad_to_deg`/`rad_to_deg_f32`, `fmod_f64`/`fmod_f32`
- `sin_f64`/`sin_f32`, `cos_f64`/`cos_f32`, `tan_f64`/`tan_f32`, `atan_f64`/`atan_f32`, `atan2_f64`/`atan2_f32`, `asin_f64`/`asin_f32`, `acos_f64`/`acos_f32`
- `exp_f64`/`exp_f32`, `ln_f64`/`ln_f32`, `pow_f64`/`pow_f32`
- `pow_i64(base: I64, exp: I64) -> I64` — binary exponentiation (returns `1` for `exp <= 0`)
- `gcd(a: I64, b: I64) -> I64` — Euclidean greatest common divisor
- `lcm(a: I64, b: I64) -> I64` — least common multiple (`0` if `gcd == 0`)

### Compatibility `libm` Externs

- `sqrt(x: F64) -> F64`, `floor(x: F64) -> F64`, `ceil(x: F64) -> F64`, `sin(x: F64) -> F64`, `cos(x: F64) -> F64`

---

## `std/str`

### `@[nogc]` Inspection & Parsing

- `is_space(c: U8) -> Bool` — matches `' '`, `'\t'`, `'\n'`, `'\r'`
- `starts_with(s: String, prefix: String) -> Bool`
- `ends_with(s: String, suffix: String) -> Bool`
- `index_of(s: String, needle: String) -> Usize?` — byte offset of first match or `nil`
- `contains(s: String, needle: String) -> Bool`
- `equal_fold(a: String, b: String) -> Bool` — ASCII case-insensitive equality
- `cmp(a: String, b: String) -> I32` — lexicographical byte comparison (`< 0`, `0`, `> 0`)
- `parse_i64(s: String) -> I64?` — parses optional leading `+`/`-` and decimal digits, returning `nil` on empty or invalid input
- `parse_u64(s: String) -> U64?` — parses unsigned decimal up to `18446744073709551615`, returning `nil` on overflow or invalid input

### Allocating Transformations

- `trim(s: String) -> String` — strips leading and trailing ASCII whitespace
- `trim_right(s: String, cutset: String) -> String` — strips trailing bytes belonging to `cutset`
- `split(s: String, sep: U8) -> Array[String]` — splits on single-byte delimiter
- `fields(s: String) -> Array[String]` — splits on runs of ASCII whitespace
- `join(parts: Array[String], sep: String) -> String`
- `replace_all(s: String, old: String, rep: String) -> String`
- `repeat(s: String, count: I64) -> String`
- `to_upper(s: String) -> String` — ASCII lowercase to uppercase
- `to_lower(s: String) -> String` — ASCII uppercase to lowercase

---

## `std/path`

Cross-platform `/` and `\` path utilities:

- `is_sep(ch: U8) -> Bool`
- `dirname(path: String) -> String` — parent directory (`"."` if no separator, `"/"` for POSIX root)
- `basename(path: String) -> String` — final path component
- `extension(path: String) -> String` — extension including leading `.` (e.g. `".hln"`, or `""` for dotfiles/no extension)
- `stem(path: String) -> String` — basename without extension
- `join(a: String, b: String) -> String` — joins without duplicating trailing separators
- `has_ext(path: String, ext: String) -> Bool`

---

## `std/fs`

Portable 64-bit file handles, whole-file convenience helpers, metadata queries, and filesystem manipulation backed by POSIX (`open`/`pread`/`pwrite`/`lseek`/`fsync`/`ftruncate`) on Linux and Win32 (`CreateFileW`/`ReadFile`/`WriteFile`/`SetFilePointerEx`/`FlushFileBuffers`/`SetEndOfFile`) on Windows.

### Seek Constants (`@[nogc]`)

- `seek_set() -> I32` (`0`), `seek_cur() -> I32` (`1`), `seek_end() -> I32` (`2`)

### 64-Bit Streaming & Random-Access `class File`

- Openers:
  - `open_read(p: String) -> Result[File, String]`
  - `open_write(p: String) -> Result[File, String]`
  - `open_rw(p: String) -> Result[File, String]`
  - `open_create(p: String, mode: I32 = 420) -> Result[File, String]` — creates or truncates
  - `open_append(p: String, mode: I32 = 420) -> Result[File, String]`
  - `open_flags(p: String, flags: I32, mode: I32 = 420) -> Result[File, String]`
  - `from_raw_handle(h: I64, owns: Bool = true) -> File`
  - `stdin_file() -> File`, `stdout_file() -> File`, `stderr_file() -> File` (non-owning wrappers around standard handles)
- Methods on `File`:
  - `raw_handle() -> I64`, `is_pipe() -> Bool`
  - `read(buf: Slice[U8]) -> Result[Usize, String]` — reads up to `buf.len` bytes (`0` at EOF)
  - `read_full(buf: Slice[U8]) -> Result[Usize, String]` — loops until `buf` is filled or EOF
  - `read_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]` — positional 64-bit read without disturbing sequential cursor
  - `read_exact_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]` — errors on short read
  - `write(buf: Slice[U8]) -> Result[Usize, String]`, `write_all(buf: Slice[U8]) -> Result[Usize, String]`, `write_str(s: String) -> Result[Usize, String]`
  - `write_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]`, `write_all_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]`
  - `seek(offset: I64, whence: I32 = 0) -> Result[I64, String]`
  - `sync() -> Result[Bool, String]`, `size() -> Result[I64, String]`, `truncate(new_size: I64) -> Result[Bool, String]`
  - `close() -> Void` (pair with `defer f.close()`)

### Whole-File, Metadata & Directory Operations

- `read_file(path: String) -> String?`, `write_file(path: String, content: String) -> Bool`
- `read_bytes(p: String) -> Result[Array[U8], String]`, `write_bytes(p: String, data: Slice[U8]) -> Bool`
- `exists(path: String) -> Bool`, `is_file(path: String) -> Bool`, `is_dir(path: String) -> Bool`, `is_symlink(path: String) -> Bool`, `is_executable(path: String) -> Bool`
- `file_size(path: String) -> I64?`
- `enum DirEntryKind` (`file`, `dir`, `symlink`, `other`), `struct DirEntry { name: String, kind: DirEntryKind }`
- `list_dir(path: String) -> Result[Array[DirEntry], String]`, `list_names(path: String) -> Result[Array[String], String]` (lexicographically sorted)
- `mkdir(path: String) -> Bool`, `mkdir_all(dir_path: String) -> Bool`
- `remove(path: String) -> Bool`, `rmdir(p: String) -> Bool`, `remove_all(target_path: String) -> Bool`
- `rename(old_path: String, new_path: String) -> Bool`, `chmod(p: String, mode: I32) -> Bool`
- `symlink(target: String, link_path: String) -> Bool`, `readlink(p: String) -> Result[String, String]`, `realpath(p: String) -> Result[String, String]`
- `temp_dir() -> String`

---

## `std/io`

Byte buffers, in-memory readers, buffered line reading, and chunked copying:

- `class ByteBuf`:
  - `ByteBuf.new()`, `len() -> Usize`, `is_empty() -> Bool`, `clear() -> Void`
  - `write_byte(b: U8)`, `write_slice(sl: Slice[U8])`, `write_str(s: String)`, `write_zeros(count: Usize)`
  - `as_slice() -> Slice[U8]`, `to_string() -> String`
- `class SliceReader`:
  - `SliceReader.new(data: Slice[U8])`
  - `remaining() -> Usize`, `read(dst: Slice[U8]) -> Usize`, `read_at(dst: Slice[U8], offset: Usize) -> Usize`
- `class BufReader`:
  - `BufReader.new(file: File, buf_size: Usize = 4096)` (uses an off-GC `Heap.alloc_slice[U8]` buffer; pair with `defer br.close()`)
  - `refill() -> Result[Usize, String]`
  - `read(dst: Slice[U8]) -> Result[Usize, String]`
  - `read_line() -> Result[String?, String]` — reads next line stripping `\n` and trailing `\r`, returning `nil` at EOF
  - `close() -> Void`
- `copy_chunked(src: File, dst: File, chunk_size: Usize = 65536) -> Result[U64, String]` — streams `src` into `dst` using an off-GC buffer without loading the whole file into memory

---

## `std/binary`

All functions in `std/binary` are `@[nogc]` and perform explicit byte-order encoding/decoding (no unaligned pointer casts):

- Bounds-checked `Slice[U8]` helpers:
  - `get_u16_le(buf, off) -> U16`, `get_u16_be(buf, off) -> U16`
  - `get_u32_le(buf, off) -> U32`, `get_u32_be(buf, off) -> U32`
  - `get_u64_le(buf, off) -> U64`, `get_u64_be(buf, off) -> U64`
  - `put_u16_le(buf, off, val)`, `put_u16_be(buf, off, val)`
  - `put_u32_le(buf, off, val)`, `put_u32_be(buf, off, val)`
  - `put_u64_le(buf, off, val)`, `put_u64_be(buf, off, val)`
- Unchecked `Ptr[U8]` helpers:
  - `ptr_get_u16_le`, `ptr_get_u32_le`, `ptr_get_u64_le`
  - `ptr_put_u16_le`, `ptr_put_u32_le`, `ptr_put_u64_le`

---

## `std/hex`

- `encode(data: Slice[U8]) -> String` — lowercase hex string
- `encode_upper(data: Slice[U8]) -> String` — uppercase hex string
- `decode(s: String) -> Result[Array[U8], String]` — rejects odd-length or non-hex input

---

## `std/utf16`

Full UTF-8 <-> UTF-16 conversion including BMP codepoints and 4-byte Unicode surrogate pairs (for Windows APIs, GPT partition names, Joliet/UDF descriptors, and FAT long filenames):

- `encode_units(s: String, nul_term: Bool = false) -> Array[U16]`
- `encode_le(s: String) -> Array[U8]`, `encode_be(s: String) -> Array[U8]`
- `decode_units(units: Slice[U16], stop_at_nul: Bool = false) -> String`
- `decode_le(data: Slice[U8]) -> String`, `decode_be(data: Slice[U8]) -> String`

---

## `std/rand`

OS cryptographic random bytes backed by `getrandom` (with `/dev/urandom` fallback) on Linux, `arc4random_buf` on macOS and FreeBSD, and `BCryptGenRandom` (with `SystemFunction036` fallback, serialized by `InitOnceExecuteOnce`) on Windows:

- `@[nogc] fill_bytes(buf: Slice[U8]) -> Bool`
- `bytes(n: Usize) -> Result[Array[U8], String]`
- `u64() -> Result[U64, String]`
- `hex_token(num_bytes: Usize) -> Result[String, String]`

---

## `std/process`

- CLI arguments & output:
  - `argc() -> I32`, `argv(idx: I32) -> String`, `args() -> Array[String]`
  - `print(msg: String) -> Void` (writes raw bytes without trailing newline), `flush_stdout() -> Void`, `eputs(msg: String) -> Void`
  - `pid() -> I32`, `exe_path() -> String`, `exit(code: I32) -> Void`
- PATH search & shell-free subprocesses:
- `look_path(name: String) -> String?`: searches `PATH` (handling `:` on POSIX and `;` + `.exe` on Windows)
- `run(cmd: String) -> I32`: shell execution via `hl_run_cmd`
- `struct ProcessOutput { status: I32, stdout: String, stderr: String }`
- `class ChildProcess` (`wait() -> Result[I32, String]`, `kill(sig: I32 = 15) -> Bool`)
- `spawn_argv(prog: String, argv_list: Array[String]) -> Result[ChildProcess, String]`
- `run_argv(prog: String, argv_list: Array[String]) -> Result[I32, String]`
- `capture(prog: String, argv_list: Array[String]) -> Result[ProcessOutput, String]`
- `class PipedProcess` (`pid: I32`, `stdin: File`, `stdout: File`, `stderr: File`, `close_pipes() -> Void`, `wait() -> Result[I32, String]`, `kill(sig: I32 = 15) -> Bool`)
- `spawn_piped(prog: String, argv_list: Array[String]) -> Result[PipedProcess, String]`: direct argv launch with streaming stdin/stdout/stderr `File` pipes
- Async-signal-safe interrupt handling (`SIGINT`/`SIGTERM` on POSIX, `SetConsoleCtrlHandler` on Windows):
  - `watch_interrupt() -> Void`
  - `interrupted() -> Bool`
  - `reset_interrupt() -> Void`

---

## `std/map`

### Hash Function

- `@[nogc] fnv1a(s: String) -> U64` — 64-bit FNV-1a hash over string bytes

### Open-Addressing Hash Tables

`StrIntMap`, `StrMap`, and generic `StrKeyMap[V]` are open-addressing hash tables backed by FNV-1a hashing, linear probing, tombstone deletion states (`0` empty, `1` occupied, `2` tombstone), initial capacity 16, and automatic 2x rehashing at 70% load factor:

- `class StrIntMap` — `String -> I64` (`new()`, `set(key, val)`, `get(key) -> I64?`, `get_or_put(key, default) -> I64`, `has(key) -> Bool`, `remove(key) -> Bool`, `len() -> Usize`, `all_keys() -> Array[String]`)
- `class StrMap` — `String -> String` (`new()`, `set(key, val)`, `get(key) -> String?`, `has(key) -> Bool`, `remove(key) -> Bool`, `len() -> Usize`, `all_keys() -> Array[String]`)
- `class StrKeyMap[V]` — `String -> V` (`new()`, `set(key, val)`, `get(key) -> V?`, `get_or_put(key, default) -> V`, `has(key) -> Bool`, `remove(key) -> Bool`, `len() -> Usize`, `all_keys() -> Array[String]`)

### Generic Equality-Based Collections

For arbitrary `==`-comparable types without requiring a hash interface (intended for small collections — lookups and removals are `O(n)` linear scans):

- `class Map[K, V]` — parallel-array associative map (`new()`, `len() -> Usize`, `is_empty() -> Bool`, `set(key, val)`, `get(key) -> V?`, `has(key) -> Bool`, `remove(key) -> Bool`)
- `class Set[T]` — unordered unique set with swap-remove (`new()`, `len() -> Usize`, `has(val) -> Bool`, `add(val) -> Bool`, `remove(val) -> Bool`)

---

## `std/result`

```ruby
enum Result[T, E]
  ok(T)
  err(E)
end
```

### `@[nogc]` Core Helpers

- `is_ok[T, E](r: Result[T, E]) -> Bool`
- `is_err[T, E](r: Result[T, E]) -> Bool`
- `unwrap_or[T, E](r: Result[T, E], fallback: T) -> T`
- `ok[T, E](r: Result[T, E]) -> T?`
- `err_val[T, E](r: Result[T, E]) -> E?`
- `ok_or[T, E](opt: T?, err: E) -> Result[T, E]`
- `expect[T, E](r: Result[T, E], msg: String) -> T` — panics with `msg` if `.err(_)`

### Combinators

- `unwrap_or_else[T, E](r: Result[T, E], f: Fn(E) -> T) -> T`
- `ok_or_else[T, E](opt: T?, f: Fn() -> E) -> Result[T, E]`
- `map[T, E, U](r: Result[T, E], f: Fn(T) -> U) -> Result[U, E]`
- `map_err[T, E, F](r: Result[T, E], f: Fn(E) -> F) -> Result[T, F]`
- `and_then[T, E, U](r: Result[T, E], f: Fn(T) -> Result[U, E]) -> Result[U, E]`
- `or_else[T, E, F](r: Result[T, E], f: Fn(E) -> Result[T, F]) -> Result[T, F]`

Integrates directly with postfix `?` propagation and automatic error conversion (`into`, `from`, `to_string`, enum wrap, `Interface`, `Result[T, E]?`, and `T?`). See [Generics and Interfaces](Generics-and-Interfaces.md).

---

## `std/test`

Used by `hlc test` harnesses and user test files (`*_test.hln`). Tracks global check and failure counters:

- `reset_counts() -> Void`, `fail_count() -> I64`, `check_count() -> I64`
- `fail(msg: String) -> Void`
- `assert(cond: Bool, msg: String) -> Void`
- `assert_eq[T](actual: T, expected: T, msg: String) -> Void`
- `assert_neq[T](actual: T, unexpected: T, msg: String) -> Void`
- `assert_eq_i64(actual: I64, expected: I64, msg: String) -> Void` — prints actual/expected values on failure
- `assert_eq_u64(actual: U64, expected: U64, msg: String) -> Void` — prints actual/expected `U64` values on failure
- `assert_eq_str(actual: String, expected: String, msg: String) -> Void` — prints actual/expected strings on failure
- `assert_eq_bool(actual: Bool, expected: Bool, msg: String) -> Void` — prints actual/expected booleans on failure

---

## `std/env`

Cross-platform environment and host identification helpers:

- `get(name: String) -> String?`
- `get_or(name: String, fallback: String) -> String`
- `set(name: String, val: String) -> Bool`
- `unset(name: String) -> Bool`
- `cwd() -> String`
- `args() -> Array[String]`
- `os_name() -> String`: `"linux"`, `"windows"`, `"macos"`, or `"freebsd"`
- `arch_name() -> String`: `"x86_64"`, `"aarch64"`, `"arm"`, or `"x86"`
- `home_dir() -> String?`: checks `HOME`, then `USERPROFILE`

---

## `std/time`

Portable clocks and UTC calendar math (`clock_gettime`/`nanosleep` on POSIX, `GetSystemTimeAsFileTime`/`QueryPerformanceCounter`/`Sleep` on Windows):

### `@[nogc]` Clock & Sleep Functions

- `now_ns() -> I64`, `now_ms() -> I64` — wall-clock time since Unix epoch
- `monotonic_ns() -> I64`, `monotonic_ms() -> I64` — monotonic elapsed clock
- `sleep_ms(ms: I64) -> Void` — sleeps for `ms` milliseconds (no-op if `ms <= 0`)

### `class Stopwatch`

- `Stopwatch.new()`, `elapsed_ns() -> I64`, `elapsed_ms() -> I64`, `reset() -> Void`

### UTC Calendar (`struct DateTime`)

- `struct DateTime { year: I32, month: I32, day: I32, hour: I32, minute: I32, second: I32 }`
- `@[nogc] utc_from_unix_sec(sec: I64) -> DateTime`
- `@[nogc] now_utc() -> DateTime`

---

## `std/args`

`class ArgParser` parses GNU-style long options (`--key=val`, `--key val`), short options (`-k val`), boolean flags (`--flag`, `-f`), and `--` positional terminators:

- `ArgParser.new()`
- `register_flag(name: String) -> Void`: marks `name` as a boolean flag so it does not consume the following argument
- `register_opt(name: String) -> Void`: marks `name` as an option taking a value
- `set_strict(enabled: Bool) -> Void`: records unrecognized flags/options so callers can inspect `first_unknown()`
- `first_unknown() -> String?`: returns the first unknown flag/option encountered when strict mode is enabled
- `parse(argv: Array[String], start_idx: Usize) -> Void`: parses arguments starting at `start_idx` (typically `1` to skip `argv[0]`)
- `has_flag(name: String) -> Bool`
- `get_opt(name: String) -> String?`
- `get_opt_or(name: String, fallback: String) -> String`
- Field `positionals: Array[String]`: remaining positional arguments (and everything after `--`)

---

## `std/json`

Recursive-descent JSON parser and compact serializer built on `Result[T, String]`. Numbers are stored as `F64`, `\uXXXX` escapes decode full Unicode (including UTF-16 surrogate pairs) into UTF-8 with `U+FFFD` replacement for unpaired surrogates, and unescaped control characters `< 0x20` are rejected:

### Data Model

```ruby
enum JsonValue
  jnull
  jbool(Bool)
  jnum(F64)
  jstr(String)
  jarr(Array[JsonValue])
  jobj(Array[JsonField])
end

class JsonField
  key: String
  val: JsonValue
  def initialize(@key: String, @val: JsonValue)
end
```

### Constructors, Parsing & Accessors

- `j_null()`, `j_bool(b)`, `j_num(n)`, `j_int(n)`, `j_str(s)`, `j_arr(xs)`, `j_obj(fields)`
- `parse(src: String) -> Result[JsonValue, String]` — parses strings (including escapes), numbers, booleans, `null`, arrays, and objects; rejects trailing garbage.
- `stringify(v: JsonValue) -> String`: emits compact JSON (rendering exact integer-valued `F64` numbers in `(-2^53, 2^53)` without decimal point, and rendering `NaN`/`Infinity` as `null`).
- `escape_json_str(s: String) -> String`: escapes quotes, backslashes, `\b`, `\f`, `\n`, `\r`, `\t`, and remaining control bytes `< 32` as `\u00XX`.
- Typed extractors: `as_bool`, `as_f64`, `as_i64`, `as_str`, `as_arr`, `as_obj` (all return `T?`).
- Object field lookups: `obj_get`, `obj_get_str`, `obj_get_i64`, `obj_get_bool`.

---

## `std/net`

Dual-stack IPv4/IPv6 TCP, UDP, and DNS resolution backed by the portable runtime C-ABI (`hl_net_*`: POSIX sockets on Linux/macOS/FreeBSD with `MSG_NOSIGNAL`/`SO_NOSIGPIPE`, Winsock2 on Windows). TLS encryption is handled separately by `std/tls`.

### DNS & TCP

- `resolve(host: String) -> Result[Array[String], String]`: resolves a hostname or numeric address to sorted unique IPv4/IPv6 address strings
- `tcp_listen(host: String, port: U16) -> Result[TcpListener, String]`: pass port `0` for an OS-assigned ephemeral port
- `tcp_connect(host: String, port: U16) -> Result[TcpStream, String]`
- `tcp_connect_timeout(host: String, port: U16, timeout_ms: I64) -> Result[TcpStream, String]`
- `class TcpListener`:
  - `local_port() -> U16`
  - `accept() -> Result[TcpStream, String]`
  - `set_timeout_ms(timeout_ms: I64) -> Bool`
  - `raw_handle() -> I64`, `detach() -> I64`
  - `close() -> Void`
- `class TcpStream`:
  - `write_str(data: String) -> Result[Usize, String]`: loops `send` until all bytes are written
  - `write_bytes(data: Slice[U8]) -> Result[Usize, String]`: binary-safe slice send
  - `read_str(max_bytes: Usize) -> Result[String, String]`: reads up to `max_bytes` into a scoped arena and copies to `String`
  - `read_bytes(buf: Slice[U8]) -> Result[Usize, String]`: binary-safe slice receive
  - `set_timeout_ms(timeout_ms: I64) -> Bool`
  - `raw_handle() -> I64`, `detach() -> I64`
  - `close() -> Void`

### UDP

- `udp_bind(host: String, port: U16) -> Result[UdpSocket, String]`
- `class UdpSocket`:
  - `local_port() -> U16`
  - `send_to(host: String, port: U16, data: String) -> Result[Usize, String]`
  - `recv(max_bytes: Usize) -> Result[String, String]`
  - `set_timeout_ms(timeout_ms: I64) -> Bool`
  - `raw_handle() -> I64`, `detach() -> I64`
  - `close() -> Void`

Pair open listeners, streams, and sockets with `defer conn.close()`.

---

## `std/tls`

Client-only TLS 1.2/1.3 wrapper backed by `runtime/hl_tls.c` (OpenSSL via `dlopen` on Linux, macOS, and FreeBSD; Schannel SSPI on Windows). Server-side TLS is not implemented.

- `enum TlsProfile`: `default` (TLS 1.2/1.3), `cnsa2` (prefers TLS 1.3 + `TLS_AES_256_GCM_SHA384` + `MLKEM1024:SecP384r1MLKEM1024` + `mldsa87:ecdsa_secp384r1_sha384:ecdsa_secp521r1_sha512`), `cnsa2_strict` (requires TLS 1.3 + CNSA 2.0 suites and rejects TLS 1.2 and legacy curves/ciphers). Environment variable `HL_TLS_PROFILE` (`cnsa2` or `cnsa2_strict`) overrides `default` process-wide.
- `connect(host: String, port: U16 = 443, timeout_ms: I64 = 15000) -> Result[TlsStream, String]`: connects over TCP and verifies hostname and certificate chain
- `connect_with_profile(host: String, port: U16 = 443, profile: TlsProfile = TlsProfile.cnsa2, timeout_ms: I64 = 15000) -> Result[TlsStream, String]`: connects with an explicit `TlsProfile`
- `connect_insecure(host: String, port: U16, timeout_ms: I64 = 15000) -> Result[TlsStream, String]`: skips certificate verification (testing only)
- `wrap_client(tcp: TcpStream, server_name: String, insecure_skip_verify: Bool = false) -> Result[TlsStream, String]`: upgrades an existing `TcpStream` (verification requires a non-empty `server_name`)
- `wrap_client_with_profile(tcp: TcpStream, server_name: String, profile: TlsProfile, insecure_skip_verify: Bool = false) -> Result[TlsStream, String]`: upgrades an existing `TcpStream` under an explicit `TlsProfile`
- `class TlsStream`:
  - `write_str(data: String) -> Result[Usize, String]`, `write_bytes(data: Slice[U8]) -> Result[Usize, String]`
  - `read_str(max_bytes: Usize) -> Result[String, String]`, `read_bytes(buf: Slice[U8]) -> Result[Usize, String]`
  - `info() -> String`: negotiated `<protocol>/<cipher>/<group>` description (e.g. `TLSv1.3/TLS_AES_256_GCM_SHA384/MLKEM1024`)
  - `set_timeout_ms(timeout_ms: I64) -> Bool`
  - `close() -> Void`

---

## `std/url`

HTTP and HTTPS URL parsing, IPv6 host bracketing, and relative redirect resolution:

- `struct Url { scheme: String, host: String, port: U16, path: String, query: String }` with `default_port()`, `request_target()`, `bracketed_host()`, `host_header()`, `origin()`, and `to_string()`
- `parse(raw: String) -> Result[Url, String]`: parses `http://` or `https://` URLs, rejects whitespace/control bytes, and strips `#fragment`
- `parse_port_str(s: String) -> U16?`
- `resolve_redirect(base: Url, location: String) -> Result[Url, String]`: resolves absolute, scheme-relative, root-relative, or directory-relative `Location` headers

---

## `std/http`

HTTP/1.1 client and server built on `std/net`, `std/tls`, `std/url`, `std/compress/gzip`, `std/json`, and `std/map`.

- **Client** (`request_url`, `get`, `get_bytes`, `post_json_url`): supports both HTTP and HTTPS via `std/tls`, `Transfer-Encoding: chunked` (`decode_chunked_bytes`), `Content-Encoding: gzip`, and `301`/`302`/`303`/`307`/`308` redirects (dropping `Authorization` across origin changes). HTTP/2 and HTTP/3 are not implemented.
- **Server** (`HttpServer`, `HttpConn`): supports custom headers, URL percent-decoded query parameters, binary payloads, concurrent multi-threaded connections via `accept_conn()`, `Content-Length` / `Connection: close` framing, and Server-Sent Events (`keep-alive`).

### Request, Response & Query Helpers

- `url_decode(s: String) -> String`: decodes `+` and `%HH` sequences
- `class HttpRequest`:
  - Fields: `method: String`, `path: String`, `query: String`, `headers: StrMap`, `body: String`
  - `header(name: String) -> String?`: case-insensitive header lookup
  - `query_param(key: String) -> String?`: parses and URL-decodes query key/value pairs
- `class HttpResponse`:
  - Fields: `status: I32`, `reason: String`, `content_type: String`, `body: String`, `body_bytes: Array[U8]`
  - `bytes() -> Slice[U8]`: returns `body_bytes` (binary-safe, including embedded `0x00` bytes)
  - `set_body_bytes(raw: Array[U8]) -> Void`
  - `set_header(name: String, val: String) -> Void`: sets or replaces a custom response header case-insensitively while preserving order
  - `header(name: String) -> String?`: case-insensitive lookup (including `Content-Type`)
- Response builders:
  - `ok_text(body: String) -> HttpResponse`
  - `ok_json(val: JsonValue) -> HttpResponse`
  - `ok_bytes(content_type: String, data: Slice[U8]) -> HttpResponse`
  - `bad_request(msg: String = "bad request") -> HttpResponse`
  - `not_found(msg: String = "not found") -> HttpResponse`

### Wire Framing, Concurrent Connections & SSE

- `parse_request(raw: String) -> Result[HttpRequest, String]`
- `parse_response(raw: String) -> Result[HttpResponse, String]`
- `format_response_headers(resp: HttpResponse) -> String`, `format_response(resp: HttpResponse) -> String`
- `read_http_stream(stream: TcpStream) -> Result[String, String]`
- `decode_chunked_bytes(buf: Slice[U8]) -> Result[Array[U8], String]`
- `class HttpConn`:
  - `read_request() -> Result[HttpRequest, String]`
  - `write_response(resp: HttpResponse) -> Result[Bool, String]`
  - `start_sse(extra_headers: StrMap? = nil) -> Result[Bool, String]`
  - `send_sse_event(data: String, event_name: String = "") -> Result[Bool, String]`
  - `send_sse_comment(text: String = "keepalive") -> Result[Bool, String]`
  - `close() -> Void`

### Server & Client Functions

- `http_listen(host: String = "127.0.0.1", port: U16 = 0) -> Result[HttpServer, String]`
- `class HttpServer`:
  - `local_port() -> U16`
  - `accept_conn() -> Result[HttpConn, String]`
  - `serve_one(handler: Fn(HttpRequest) -> HttpResponse) -> Result[Bool, String]`
  - `close() -> Void`
- `request_url(method: String, raw_url: String, body: Slice[U8], content_type: String = "application/octet-stream", extra_headers: StrMap? = nil, timeout_ms: I64 = 15000, max_redirects: I32 = 5, insecure_skip_verify: Bool = false) -> Result[HttpResponse, String]`
- `get(raw_url: String, timeout_ms: I64 = 15000) -> Result[HttpResponse, String]`
- `get_bytes(raw_url: String, timeout_ms: I64 = 30000) -> Result[Array[U8], String]`
- `post_json_url(raw_url: String, payload: JsonValue, timeout_ms: I64 = 15000) -> Result[HttpResponse, String]`
- `http_request(host: String, port: U16, method: String, path: String, body: String = "", content_type: String = "text/plain", extra_headers: StrMap? = nil) -> Result[HttpResponse, String]`
- `http_get(host: String, port: U16, path: String) -> Result[HttpResponse, String]`
- `http_post_json(host: String, port: U16, path: String, payload: JsonValue) -> Result[HttpResponse, String]`

---

## `std/thread`

Threads, mutexes, and condition variables go through `hl_thread_spawn`, `hl_mutex_*`, and `hl_cond_*` (POSIX pthreads on Linux, macOS, and FreeBSD; Win32 `CreateThread`/`CRITICAL_SECTION`/`CONDITION_VARIABLE` on Windows). Spawned threads are registered with the H collector so stop-the-world collections scan their stacks safely.

### Types & Functions

- `spawn(task: Fn() -> Void) -> Thread` — keeps the task alive until `join()`
- `class Thread`: `join() -> Bool`
- `class Mutex`: `Mutex.new()`, `@[nogc] lock()`, `@[nogc] unlock()`, `@[nogc] destroy()`
- `class CondVar`: `CondVar.new()`, `@[nogc] wait(mtx: Mutex)`, `@[nogc] signal()`, `@[nogc] broadcast()`, `@[nogc] destroy()`
- `class Channel[T]` — unbounded thread-safe MPSC/MPMC queue protected by `Mutex` + `CondVar`:
  - `Channel[T].new()`, `send(val: T) -> Bool`, `recv() -> T?`, `close() -> Void`, `destroy() -> Void`

---

## `std/sync`

Zero-GC (`@[nogc]`) hardware atomic value wrappers, memory ordering constants, fences, CPU pause hint, and TTAS `SpinLock` built directly on `Ptr[T].atomic_*` and `Atomic.*` intrinsics.

### Ordering Constants & Fences

- `const ord_monotonic = 0`, `ord_acquire = 1`, `ord_release = 2`, `ord_acq_rel = 3`, `ord_seq_cst = 4`
- `@[nogc] fence_acquire()`, `fence_release()`, `fence_acq_rel()`, `fence_seq_cst()`, `cpu_pause()`

### Atomic Structs & `SpinLock`

- `@[repr(C)] struct AtomicI32`, `AtomicU32`, `AtomicI64`, `AtomicU64`:
  - `new(v)` / `zero()`, `mut def load()`, `load_acquire()`, `load_monotonic()`, `mut def store(v)`, `store_release(v)`, `mut def swap(v)`, `mut def fetch_add(delta)`, `mut def fetch_sub(delta)`, `mut def fetch_and(mask)` / `fetch_or(mask)` / `fetch_xor(mask)`, `mut def cas(expected, desired) -> Bool`, `mut def cmpxchg(expected, desired)`
- `@[repr(C)] struct AtomicUsize`:
  - `new(v)` / `zero()`, `mut def load()`, `load_acquire()`, `mut def store(v)`, `store_release(v)`, `mut def swap(v)`, `mut def fetch_add(delta)`, `mut def fetch_sub(delta)`, `mut def cas(expected, desired) -> Bool`
- `@[repr(C)] struct AtomicBool` (backed by 1-byte `U8` storage so LLVM atomic loads/stores stay byte-sized): `new(v: U8)`, `mut def load() -> Bool`, `load_acquire() -> Bool`, `mut def store(v: Bool)`, `mut def swap(v: Bool) -> Bool`, `mut def cas(expected: Bool, desired: Bool) -> Bool`
- `@[repr(C)] struct SpinLock`: `SpinLock.zero()`, `@[nogc] mut def try_lock() -> Bool`, `@[nogc] mut def lock()`, `@[nogc] mut def unlock()`

---

## `std/ffi`

Runtime shared-library loading (`DynLib`) backed by `runtime/hl_ffi.c` (`dlopen`/`dlsym`/`dlclose`/`dlerror` on POSIX; `LoadLibraryW`/`GetModuleHandleW`/`GetProcAddress`/`FreeLibrary` on Windows with UTF-16 paths).

### Functions & `DynLib`

- `const rtld_now = 0`, `rtld_lazy = 1`, `rtld_global = 2`
- `@[nogc] open_cstr(path: Ptr[U8]?, flags: I32 = 0) -> DynLib?`, `@[nogc] open_self() -> DynLib?`, `@[nogc] last_error_cstr() -> Ptr[U8]` (usable under `--no-gc`)
- `@[nogc] open(path: String, flags: I32 = 0) -> DynLib?`, `last_error() -> String`
- `struct DynLib`:
  - `@[nogc] sym_cstr(name: Ptr[U8]) -> Ptr[Void]?`, `@[nogc] sym(name: String) -> Ptr[Void]?` (combine with `.as_fn[@[nogc] @[callconv("...")] Fn(...) -> R]()` or `.as_ptr[T]()`)
  - `@[nogc] mut def close() -> Bool`, `@[nogc] def is_open() -> Bool`

---

## `std/hash/*` & `std/crypto/*`

Pure-H checksum, cryptographic hash, and CNSA 2.0 post-quantum cryptography modules (zero OpenSSL or zlib link dependency; core functions are `@[nogc]`):

- `std/hash/crc32`: IEEE 802.3 CRC-32 (`0xEDB88320`): `@[nogc] crc32_byte_step(crc: U32, b: U8) -> U32`, `@[nogc] checksum(data: Slice[U8]) -> U32`, and `class Crc32` (`Crc32.new()`, `reset()`, `update(data: Slice[U8])`, `update_byte(b: U8)`, `finish() -> U32`).
- `std/hash/adler32`: RFC 1950 Adler-32 (`65521` modulus): `@[nogc] checksum(data: Slice[U8]) -> U32`, and `class Adler32` (`Adler32.new()`, `reset()`, `update(data: Slice[U8])`, `update_byte(byte_v: U8)`, `finish() -> U32`).
- `std/hash/sha1`: FIPS 180-4 SHA-1 (legacy/non-cryptographic only — do not use for signatures, integrity, or password hashing): streaming `class Sha1`, one-shot helpers (`sum`, `sum_hex`, `sum_str_hex`), and `@[nogc] digest(data: Slice[U8]) -> StaticArray[U8, 20]`.
- `std/hash/sha256`: FIPS 180-4 SHA-256: streaming `class Sha256`, one-shot helpers (`sum`, `sum_hex`, `sum_str_hex`), and `@[nogc] digest(data: Slice[U8]) -> StaticArray[U8, 32]`.
- `std/hash/sha384` & `std/hash/sha512`: FIPS 180-4 SHA-384 and SHA-512 (`@[nogc] Sha512State`, `digest`, `digest384`, `hmac_sha384`, `hmac_sha512`, and streaming `Sha384` / `Sha512` classes).
- `std/hash/sha3`: FIPS 202 Keccak-f[1600] (`@[nogc] KeccakState`, `sha3_256`, `sha3_384`, `sha3_512`, streaming `shake128` / `shake256`).
- `std/crypto/aes256_gcm`: FIPS 197 AES-256 + NIST SP 800-38D GCM AEAD (`@[nogc]` `seal`, `open` with constant-time tag verification and output zeroing on failure).
- `std/crypto/ml_kem_1024`: FIPS 203 ML-KEM-1024 (`@[nogc]` `keygen_internal`, `validate_ek`, `encaps_internal`, `decaps`; `ek=1568B`, `dk=3168B`, `ct=1568B`, `ss=32B`).
- `std/crypto/ml_dsa_87`: FIPS 204 ML-DSA-87 (`@[nogc]` `keygen_internal`, `sign_deterministic`, `sign_internal`, `verify`; `pk=2592B`, `sk=4896B`, `sig=4627B`).
- `std/crypto/lms`: NIST SP 800-208 / RFC 8554 stateful hash-based LMS (`@[nogc]` `LMS_SHA256_M24_H5..H25` SHA-256/192 and `M32`, `LMOTS_SHA256_N24/N32_W4/W8`, `keygen_m24_h5_w8`, `sign_m24_h5_w8`, `verify`).
- `std/crypto/p384`: FIPS 186-5 ECDSA P-384 (`secp384r1` + SHA-384 = `ES384`, `@[nogc]` `public_key`, `sign_digest_with_k`, `verify_raw`, `verify_der`).

---

## `std/compress/flate`, `std/compress/gzip`, `std/compress/bzip2`, & `std/compress/zip`

Pure-H archive and compression codecs (zero `libz` or `libbz2` link dependency):

- `std/compress/flate`: RFC 1951 raw DEFLATE decompressor (stored, fixed Huffman, and dynamic Huffman blocks via `class FlateReader`, `from_file`, `from_file_range`, `from_slice`, and `decompress_slice(data: Slice[U8]) -> Result[Array[U8], String]`) plus LZ77 + fixed-Huffman compressor `compress_fixed(data: Slice[U8]) -> Array[U8]` (no dynamic-tree encoder).
- `std/compress/gzip`: RFC 1952 multi-member gzip decompressor verifying CRC-32 and `ISIZE` (`class GzipReader`, `open_file`, `from_slice`, `decompress_slice`, `decompress`) and single-member gzip compressor `compress(data: Slice[U8]) -> Array[U8]`.
- `std/compress/bzip2`: `BZh1`–`BZh9` multi-stream decompressor (`class Bzip2Reader`, `open_file`, `from_slice`, `decompress_slice(data: Slice[U8]) -> Result[Array[U8], String]`; decompression only, no bzip2 encoder).
- `std/compress/zip`: Pure-H ZIP32 and ZIP64 archive reader (`open_file(path: String) -> Result[ZipArchive, String]`, `ZipArchive.find_entry(name)`, `ZipArchive.open_entry(entry)`, `ZipArchive.read_entry_bytes(entry)`, `ZipArchive.close()` supporting methods `0` Store and `8` Deflate). Reader only: ZIP writing and encrypted entries are not supported.

---

## `std/archive/tar`

Pure-H POSIX USTAR, PAX extended header, and GNU LongLink `.tar` reader and `.tar.gz` extractor built on `std/fs`, `std/path`, and `std/compress/gzip`:

- `struct TarEntry { name: String, size: U64, type_flag: U8, mode: U32, data_offset: Usize }`
- `read_tar(raw: Slice[U8]) -> Result[Array[TarEntry], String]`
- `sanitize_rel_archive_path(raw_name: String) -> Result[String, String]`: rejects NUL bytes, leading `/` or `\`, drive prefixes (`C:`), and `..` path traversal
- `extract_tar(raw: Slice[U8], dest_dir: String, strip_top_dir: Bool = true) -> Result[Usize, String]`: extracts regular files and directories while skipping symlinks (`'2'`) and hardlinks (`'1'`)
- `extract_tar_gz(gz_bytes: Slice[U8], dest_dir: String, strip_top_dir: Bool = true) -> Result[Usize, String]`

---

## `std/unicode`

Unicode 16.0.0 UTF-8 codec, General Category lookup, decimal digit queries, and case mappings/folding. All codepoint, buffer, and UTF-8 validation routines are `@[nogc]` (compatible with `--no-gc` and `--freestanding`); allocating `String`/`Array` convenience wrappers are gated behind `@[cfg(all(not(nogc), not(freestanding)))]`. Does not implement Unicode normalization (NFC/NFD) or locale-aware collation (UCA).

### `@[nogc]` UTF-8 & Codepoint Properties

- `const replacement_char: U32 = 0xFFFD`, `const max_rune: U32 = 0x10FFFF`
- `@[repr(U8)] enum Category` (`cn`..`zs`), `struct DecodeResult { cp: U32, size: Usize, ok: Bool }`, `struct ExpandedRune { c0: U32, c1: U32, c2: U32, len: U8 }`
- `is_valid_scalar(cp: U32) -> Bool`, `utf8_len(cp: U32) -> Usize`, `decode_utf8(s: String, offset: Usize) -> DecodeResult`, `decode_utf8_slice`, `decode_utf8_bytes`
- `encode_utf8(cp: U32, out: Ptr[U8], cap: Usize) -> Usize`, `encode_utf8_lossy`, `is_valid_utf8(s: String) -> Bool`, `is_char_boundary(s: String, idx: Usize) -> Bool`, `char_count(s: String) -> Usize`
- `category(cp: U32) -> Category`, `category_name(cat: Category) -> String`, `is_pua(cp: U32) -> Bool`
- `is_ascii`, `is_upper`, `is_lower`, `is_title`, `is_letter`, `is_mark`, `is_digit`, `digit_value(cp: U32) -> I32?`, `is_number`, `is_punct`, `is_symbol`, `is_separator`, `is_control`, `is_space`, `is_whitespace`, `is_alphanumeric`, `is_graphic`, `is_print`
- `to_lower_cp`, `to_upper_cp`, `to_title_cp`, `fold_cp`, `expand_lower_cp`, `expand_upper_cp`, `expand_title_cp`, `expand_fold_cp`
- `equal_fold(a: String, b: String) -> Bool`, `equal_fold_bytes(a: Slice[U8], b: Slice[U8]) -> Bool`
- `to_lower_buf(s: String, out: Ptr[U8], cap: Usize) -> Usize`, `to_upper_buf`, `casefold_buf`, `map_case_bytes`

### Allocating String & Rune Helpers (`!nogc` & `!freestanding`)

- `to_lower(s: String) -> String`, `to_upper(s: String) -> String`, `casefold(s: String) -> String`
- `encode_rune(cp: U32) -> String`, `runes(s: String) -> Array[U32]`, `from_runes(cps: Slice[U32]) -> String`

---

## `std/cpu`

`@[nogc]` CPU architecture, logical core count, and SIMD capability probing. Uses inline assembly `cpuid`/`xgetbv` (OS-gated via OSXSAVE + XCR0) on `x86`/`x86_64`, and OS capability queries (`getauxval` / `sysctlbyname` / `IsProcessorFeaturePresent` via `hl_cpu_count` and `hl_cpu_arm_caps`) on ARM/AArch64 targets; unsupported architectures return `false` feature flags and `simd_width() == 0`.

- `@[repr(U8)] enum CpuVendor` (`unknown`, `intel`, `amd`, `hygon`, `via`, `zhaoxin`, `arm`, `apple`, `qualcomm`, `hypervisor`)
- `struct CpuInfo` (vendor, `logical_cores`, `family`, `model`, `stepping`, `xcr0`, `simd_bytes`, x86 flags `sse`..`avx512_bf16`/`hybrid`/`hypervisor`, ARM flags `neon`..`bf16`)
- `probe() -> CpuInfo`, `from_x86_leaves(...) -> CpuInfo`, `from_arm_caps(caps: U64, cores: U32) -> CpuInfo`
- `arch() -> String`, `os() -> String`, `ptr_bits() -> Usize`, `logical_count() -> U32`, `vendor_name(info: CpuInfo) -> String`, `vendor_cstr(info: CpuInfo, buf: Ptr[U8], cap: Usize) -> Usize`, `vendor_id(info: CpuInfo) -> String` (GC `String`)
- `has_cpuid() -> Bool`, `cpuid(leaf: U32, subleaf: U32) -> CpuidRegs`, `xgetbv(index: U32) -> U64`, `rdtsc() -> U64`, `pause() -> Void`
- `has_sse2()`, `has_sse4_2()`, `has_avx()`, `has_avx2()`, `has_avx512f()`, `has_fma()`, `has_aes()`, `has_crc32()`, `has_neon()`, `has_sve()`, `simd_width() -> U32`

---

## `std/base64`, `std/csv`, `std/log`, `std/uuid`, `std/toml`, & `std/regex`

- `std/base64`: `@[nogc]` buffer APIs `encoded_len`, `decoded_max_len`, `encode_buf`, `decode_slice_buf`, `decode_buf` alongside allocating `encode`, `encode_url`, `encode_url_nopad`, `encode_str`, `decode`, `decode_url`, and `decode_to_str`.
- `std/csv`: `struct CsvDoc { headers, rows }` with `col_index`, `row_get`, `parse`, `parse_with_delim`, `parse_with_headers`, `parse_with_headers_delim`, `stringify`, `stringify_with_delim`, `stringify_row`, and `stringify_doc`.
- `std/log`: `enum LogLevel`, `struct LogField`, `field(key, val)`, and `class Logger` (`should_log`, `log`, `log_with`, `debug`, `info`, `warn`, `error`, `*_with`).
- `std/uuid`: `@[nogc]` `struct Uuid` (`to_buf`, `is_nil`, `version`, `variant`, `==`), `nil_uuid()`, `from_bytes`, `v4()`, `v7()`, `v7_at(unix_ms)`, `parse`, `.to_string`, and `.to_hex`.
- `std/toml`: `enum TomlValue`, `class TomlEntry`, `parse` (with 128-bit IEEE-754 decimal float scaling), `stringify`, typed extractors (`as_bool`, `as_i64`, `as_f64`, `as_str`, `as_arr`, `as_table`), and table lookups (`get`, `get_path`, `get_str`, `get_i64`, `get_f64`, `get_bool`, `get_arr`, `get_table`).
- `std/regex`: Linear-time UTF-8 Thompson NFA engine (no catastrophic backtracking; bounded nesting depth): `compile(pattern) -> Result[Regex, String]`, `Regex` (`is_match`, `find`, `find_all`, `replace`, `replace_all`, `split`), and `class RegexMatch` (`start`, `end_idx`, `text`, `groups`, `group`, `group_count`).

---

## `std/arena_util`

Zero-GC (`@[nogc]`) bump buffers, growable arena string builders, double-buffered manual-heap scratch allocators, and GC <-> Arena transfer helpers.

### Freestanding-Safe Fixed Buffer (`@[nogc]`, `--freestanding`-safe)

- `struct FixedBuf { backing: Slice[U8], pos: Usize }`:
  - `FixedBuf.from_slice(backing: Slice[U8]) -> FixedBuf`, `fixed_buf_from_slice(backing: Slice[U8]) -> FixedBuf`
  - `mut def reset() -> Void`, `def remaining() -> Usize`, `def mark() -> Usize`, `mut def rewind(mark_pos: Usize) -> Void`
  - `mut def alloc_bytes(n: Usize, align: Usize) -> Slice[U8]?`: aligns up to power-of-two boundary, zero-fills, and returns `nil` when capacity is insufficient
  - `mut def push_byte(b: U8) -> Bool`, `mut def append_slice(s: Slice[U8]) -> Bool`, `mut def append_str(s: String) -> Bool`, `mut def append_u64(v: U64) -> Bool`, `mut def append_i64(v: I64) -> Bool`
  - `def written() -> Slice[U8]`

### Arena Builder & Double-Buffered Scratch (`@[nogc]`, `@[cfg(not(freestanding))]`)

- `struct ArenaBuf { arena: Arena, buf: Slice[U8], len: Usize }`:
  - `ArenaBuf.init(a: Arena, initial_cap: Usize = 64) -> ArenaBuf` (clamped to `>= 8`), `arena_buf_init(a: Arena, initial_cap: Usize = 64) -> ArenaBuf`
  - `def cap() -> Usize`, `mut def clear() -> Void`, `mut def reserve(extra: Usize) -> Void`
  - `mut def push_byte(b: U8)`, `mut def append_slice(s: Slice[U8])`, `mut def append_cstr(p: Ptr[U8])`, `mut def append_str(s: String)`, `mut def append_u64(v: U64)`, `mut def append_i64(v: I64)`, `mut def append_f64(v: F64, precision: I32)` (precision clamped `0..18`), `mut def append_hex(s: Slice[U8])`
  - `def as_slice() -> Slice[U8]`, `mut def cstr() -> Ptr[U8]` (appends NUL terminator)
  - `def to_gc_string() -> String` (`@[cfg(not(no_gc))]`)
- `struct HeapRingArena` and `type PingPongScratch = HeapRingArena`:
  - Double-buffered front/back manual-heap bump scratch (`Heap.alloc` / `Heap.alloc_slice`); `flip()` swaps buffers and resets only the new front buffer while keeping back-buffer data intact. Pair with `defer buf.deinit()`.
  - `HeapRingArena.init(cap: Usize) -> HeapRingArena` (minimum `16` bytes per buffer), `heap_ring_arena_init(cap)`, `ping_pong_init(cap)`
  - `mut def deinit() -> Void`, `def is_active() -> Bool`, `def cap() -> Usize`, `def active_index() -> Usize`, `def front_used() -> Usize`, `def back_used() -> Usize`, `def front_written() -> Slice[U8]`, `def back_written() -> Slice[U8]`
  - `mut def flip() -> Void`, `mut def reset_all() -> Void`
  - `mut def try_alloc_bytes(n: Usize, align: Usize) -> Slice[U8]?`, `mut def alloc_bytes(n: Usize, align: Usize) -> Slice[U8]` (aborts if uninitialized or out of space)
  - Generic free functions: `alloc[T](s: HeapRingArena) -> Ptr[T]`, `alloc_slice[T](s: HeapRingArena, n: Usize) -> Slice[T]` (abort on failure or overflow)

### GC <-> Arena Bridge Helpers

- `@[nogc]` (`@[cfg(not(freestanding))]`): `copy_to_arena[T](a: Arena, src: Slice[T]) -> Slice[T]`, `copy_str_to_arena(a: Arena, s: String) -> Slice[U8]`, `copy_cstr_to_arena(a: Arena, s: String) -> Ptr[U8]`, `arena_concat(a: Arena, left: Slice[U8], right: Slice[U8]) -> Slice[U8]`, `arena_join(a: Arena, parts: Slice[Slice[U8]], sep: Slice[U8]) -> Slice[U8]`
- `@[cfg(not(no_gc))]`: `promote_to_gc_array[T](src: Slice[T]) -> Array[T]`, `promote_to_gc_string(src: Slice[U8]) -> String`

---

## `std/mem_profile`

Runtime memory attribution counters, GC pause tracking, and allocation tracing backed by `HlMemStats` (`hlc --mem-profile`, `hlc --mem-trace`, `HL_MEM_PROFILE=1`, `HL_MEM_TRACE=1`). All core snapshot, delta, control, and fixed-buffer formatting routines are `@[nogc]` and work in default GC builds and `--no-gc` builds (unavailable under `--freestanding`, which omits the OS/libc runtime and profiling counters).

### Stats & Delta Types (`@[repr(C)]`)

- `struct MemStats` (`104` bytes): `gc_alloc_bytes`, `gc_alloc_count`, `gc_live_bytes`, `gc_collections`, `gc_pause_ns_total`, `gc_pause_ns_max`, `gc_pause_ns_last`, `arena_alloc_bytes`, `arena_alloc_count`, `arena_blocks_created`, `heap_alloc_bytes`, `heap_alloc_count`, `heap_free_count` (`U64`); `@[nogc]` methods `total_alloc_bytes() -> U64`, `heap_live_count() -> U64`, `gc_byte_share() -> F64`, `arena_byte_share() -> F64`, `heap_byte_share() -> F64`
- `struct MemDelta` (`88` bytes): `gc_bytes`, `gc_count`, `gc_collections`, `gc_pause_ns`, `arena_bytes`, `arena_count`, `arena_blocks`, `heap_bytes`, `heap_count`, `heap_frees` (`U64`), `elapsed_ns: I64`; `@[nogc]` methods `total_bytes() -> U64`, `gc_time_fraction() -> F64`, `gc_byte_share() -> F64`, `arena_byte_share() -> F64`, `heap_byte_share() -> F64`

### Functions

- `@[nogc]` core & controls: `snapshot() -> MemStats`, `reset() -> Void`, `diff(before: MemStats, after: MemStats, elapsed_ns: I64 = 0) -> MemDelta`, `set_enabled(on: Bool)`, `is_enabled() -> Bool`, `set_trace(on: Bool)`, `is_trace() -> Bool`, `dump_stderr() -> Void`
- `@[nogc]` manual recording: `record_arena(bytes: Usize, count: Usize = 1)`, `record_heap_alloc(bytes: Usize)`, `record_heap_free()`
- `@[nogc]` buffer formatting: `format_summary_buf(s: MemStats, out: Ptr[U8], cap: Usize) -> Usize`, `format_delta_buf(d: MemDelta, out: Ptr[U8], cap: Usize) -> Usize`
- Allocating GC wrappers (`@[cfg(all(not(nogc), not(freestanding)))]`): `format_summary(s: MemStats) -> String`, `format_delta(d: MemDelta) -> String`

---

## `std/nogc_collections`

Zero-GC (`@[nogc]`) generic value-struct containers (`@[cfg(not(freestanding))]`) and zero-allocation, `--freestanding`-safe generic slice algorithms, hash functions, and comparators.

> **GC root caveat:** Backing buffers for `Heap`-backed `@[nogc]` containers (`RawVec[T]`, `RingDeque[T]`, `U64Map[V]`, `BytesMap[V]`, `BinaryHeap[T]`) are allocated with `Heap.alloc_slice` outside the garbage collector's root set (`ArenaVec[T]` and `ArenaU64Map[V]` likewise allocate inside a lexical `Arena`). In GC-enabled builds, store only scalars, POD value `struct`/`enum` types, or manually managed pointers in these containers; use `Array[T]` or `std/map` whenever elements hold GC `String`, `class`, or `Array` references. Pair `Heap`-backed containers with `defer c.deinit()`.

### Freestanding-Safe Hashes, Comparators & Slice Algorithms (`@[nogc]`)

- **Hashing & byte comparison:** `hash_u64(k: U64) -> U64`, `hash_bytes_fnv1a(s: Slice[U8]) -> U64`, `bytes_equal(a: Slice[U8], b: Slice[U8]) -> Bool`
- **Comparators & equality:** `cmp_i64`, `cmp_u64`, `cmp_i32`, `cmp_u32`, `cmp_u8`, `cmp_f64` (total order placing `NaN`s last), `cmp_bytes`, `eq_i64`, `eq_u64`, `eq_i32`, `eq_u32`, `eq_u8`, `eq_bytes`
- **Slice algorithms (`O(1)` stack, zero allocation):**
  - `sort_slice[T](s: Slice[T], cmp: @[nogc] Fn(T, T) -> I32) -> Void` — iterative introsort (median-of-three 3-way partition, insertion-sort cutoff `<= 16`, heapsort fallback, bounded 128-frame explicit stack)
  - `is_sorted_slice[T](s: Slice[T], cmp: @[nogc] Fn(T, T) -> I32) -> Bool`
  - `binary_search_slice[T](s: Slice[T], needle: T, cmp: @[nogc] Fn(T, T) -> I32) -> Isize` — returns index `>= 0` when found, or `-(insertion_point + 1)` otherwise
  - `lower_bound_slice[T](s: Slice[T], needle: T, cmp: @[nogc] Fn(T, T) -> I32) -> Usize`
  - `reverse_slice[T](s: Slice[T])`, `fill_slice[T](s: Slice[T], val: T)`, `copy_slice[T](dst: Slice[T], src: Slice[T]) -> Usize` (overlap-safe), `dedup_sorted_slice[T](s: Slice[T], eq: @[nogc] Fn(T, T) -> Bool) -> Usize`

### `@[nogc]` Containers (`@[cfg(not(freestanding))]`)

- `struct RawVec[T]` (`raw_vec_init[T]()`, `raw_vec_with_capacity[T](cap)`): `init()`, `with_capacity(cap)`, `deinit()`, `is_empty()`, `reserve(min_cap)`, `push(val)`, `pop() -> T?`, `clear()`, `truncate(new_len)`, `as_slice() -> Slice[T]`, `swap_remove(idx) -> T`, `get(idx) -> T`, `get_opt(idx) -> T?`, `get_ptr(idx) -> Ptr[T]`, `set(idx, val)`
- `struct ArenaVec[T]` (`arena_vec_init[T](a: Arena, initial_cap: Usize = 8)`): `init(a, initial_cap = 8)`, `cap()`, `is_empty()`, `reserve(min_cap)`, `push(val)`, `pop() -> T?`, `clear()`, `truncate(new_len)`, `as_slice() -> Slice[T]`, `swap_remove(idx) -> T`, `get(idx) -> T`, `get_ptr(idx) -> Ptr[T]`, `set(idx, val)`
- `struct RingDeque[T]` (`ring_deque_init[T]()`, `ring_deque_with_capacity[T](cap)`): power-of-two circular queue with `init()`, `with_capacity(cap)`, `deinit()`, `is_empty()`, `clear()`, `reserve(min_cap)`, `push_back(val)`, `push_front(val)`, `pop_front() -> T?`, `pop_back() -> T?`, `peek_front() -> T?`, `peek_back() -> T?`, `get(idx) -> T?`
- `struct U64Map[V]` (`u64_map_init[V]()`, `u64_map_with_capacity[V](cap)`) & `struct ArenaU64Map[V]` (`arena_u64_map_init[V](a: Arena, initial_cap: Usize = 16)`): open-addressed `U64 -> V` hash maps with tombstone reuse (`init`, `with_capacity` / `init(a, ...)`, `deinit`, `is_empty`, `clear`, `put(key, val) -> Bool`, `get(key) -> V?`, `get_ptr(key) -> Ptr[V]?`, `contains(key) -> Bool`, `remove(key) -> Bool`; `ArenaU64Map` also exposes `cap()`)
- `struct BytesMap[V]` (`bytes_map_init[V]()`, `bytes_map_with_capacity[V](cap)`): open-addressed `Slice[U8] -> V` hash map cloning inserted key bytes onto manual heap (`init`, `with_capacity`, `deinit`, `is_empty`, `clear`, `put`, `get`, `get_ptr`, `contains`, `remove`, plus `put_str`, `get_str`, `contains_str`, `remove_str`)
- `struct BinaryHeap[T]` (`binary_heap_init[T](cmp)`, `binary_heap_with_capacity[T](cap, cmp)`): binary min-heap parameterized by `cmp: @[nogc] Fn(T, T) -> I32` (`init`, `with_capacity`, `deinit`, `is_empty`, `clear`, `as_slice`, `reserve`, `push`, `peek() -> T?`, `pop() -> T?`)
- `struct SlabPool[T]` (`slab_pool_init[T](initial_chunk_cap: Usize = 256)`): geometric bump-slab pool with an intrusive O(1) free-list (`len`, `grow`, `alloc`, `free`, `deinit`) for `@[nogc]` node-heavy workloads (`SlabChunk`, `@[cfg(not(freestanding))]`)

---

Next: [Foreign Interop](Foreign-Interop.md)
