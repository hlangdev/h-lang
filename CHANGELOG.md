# Changelog

All notable changes to the H compiler (`hlc`), runtime, standard library, and developer tools are documented in this file and in [GitHub Releases](https://github.com/buntatoes/h-lang/releases).

## [0.4.2] - 2026-12-15

### Fixed
- **Compiler Frontend & Parser (`compiler/{parser,typecheck,main,manifest}.hln`):**
  - Hoisted side-effecting place subexpressions (pointer dereferences, indexed targets and indices, and field receivers, including nested places and rvalue receivers such as calls, `??`, `match`, and `?`) into temporaries so compound assignments evaluate each subexpression once.
  - Enabled `Bool? == Bool` and `Bool? != Bool` equality comparisons in both operand orders.
  - Rejected `Void` in non-pointer value positions (`Array[Void]`, `Slice[Void]`, `StaticArray[Void, N]`, `Void?`, `Heap.alloc[Void]`, `Heap.alloc_slice[Void]`, `Arena.alloc[Void]`, `Arena.alloc_slice[Void]`, aggregate fields, enum payloads, parameters, globals, and local bindings) while keeping `Ptr[Void]` and `Ptr[Void]?` valid.
  - Added `@[repr(...)]` discriminant range and overflow validation for enums, and evaluated generic enum discriminant expressions (`disc_expr`) during monomorphization.
  - Propagated integer unsignedness recursively, checked shift bounds (`0 <= n < 64`), and masked sub-64-bit unary `-`/`~` results during compile-time constant evaluation.
  - Fixed `@[nogc]` callback tracking across default arguments, regular and generic UFCS receivers, `if`/`match` branch merges, loops, and address-taken locals, and blocked widening `@[nogc] Fn` values whose parameters include unmarked non-`@[nogc]` `Fn` types.
  - Invalidated optional narrowings and `fn_is_nogc` tracking on address-taken locals and across pointer dereference writes (`p.* = ...`), rejected writes through `&` to immutable bindings, rejected `.as_slice` on immutable or temporary `StaticArray` values, and ran region/interface-boxing checks on enum variant payloads, `StaticArray` literals, pointer dereference writes, and indexed assignments.
  - Matched compile-time `sizeof`/`alignof` calculations for over-aligned payload enums and `@[packed]` + `@[align(N)]` structs to codegen layout.
  - Escaped test file paths in generated `hlc test` runner sources (`escape_h_str`) and tightened `mf_is_safe_pkg_name` to reject leading dots, `..`, quotes, whitespace, and control characters in `h.toml` package names.
- **Compiler Codegen & C Backend (`compiler/{codegen,c_emit}.hln`):**
  - Lowered `Bool? == Bool` / `!=` comparisons in both LLVM and C backends, and coerced `@ivar` parameters on store (handling `T -> T?`, interface boxing, bitfields, and packed structs).
  - Updated payload enum LLVM layout, alignment, and allocas so enums containing `Simd` vectors or `@[align(N)]` structs maintain their required alignment across construction, `match`, `?`, and `??`.
  - Applied 1-byte alignment to loads and stores on packed `StaticArray`/`Simd` fields and `@[packed]` pointer dereferences, padded `@[packed]` + `@[align(N)]` structs (including bitfield structs) to their declared alignment, and sign-extended default `I32` enum bitfields on read.
  - Tightened `StaticArray` index upper-bound proofs to verify integer types and narrowed cast widths, guarded `StaticArray` zero-initialization elision against existing, global, or address-taken counters, and excluded `const` globals from mutable place lookups.
  - Updated LLVM constant folding for recursive unsignedness, shift bounds, and integer-width masking, looked up `?` error-conversion helpers by `fn_id` instead of raw array index, and enabled SysV64 `VaList` layout and `va_arg` lowering on macOS `x86_64`.
  - In `--backend c` and `--emit-c-header`, narrowed sub-32-bit unary `-`/`~` and unsigned `U8`/`U16` arithmetic to prevent C integer-promotion discrepancies, passed variadic string literals as `(const char *)`, supported derived integer constants and constant/variable strings in `match` arms, fixed signed bounds checks in `__hl_chk_sz`, and wrapped `StaticArray` parameters, returns, and optional payloads in `HlStaticArray_*` structs in generated C headers.
  - Emitted C11 static constant initializers (`static const ... = ...;`) in `compiler/c_emit.hln` for compile-time constant top-level bindings (`Int`, `Float`, `Bool`, `Char`, `String`, `Ptr`, unary/binary constant expressions, and prior `const` references) so `--no-gc --freestanding --emit-c` libraries without `main()` or constructors do not leave top-level constants zero-initialized.
  - Lowered user-defined operator overloads (`+`, `-`, `*`, `/`, `%`, `<<`, `>>`, `&`, `|`, `^`, `==`, `!=` including fallback to `!(__op_eq)`, `<`, `<=`, `>`, `>=`, unary `-`/`~`, `[]`, and `[]=` including `mut def []=` on value places) on value structs, generic structs, and classes in `compiler/c_emit.hln`, with regression tests in `scripts/test-all.sh`.
- **Runtime, GC, OS & TLS (`runtime/{hl_gc.hln,hl_runtime.hln,hl_runtime.c,hl_os.c,hl_os_win32.c,hl_tls.c}`):**
  - Aligned `HlGcHdr` to 16 bytes (`@[align(16)]` with a `static_assert` size check) so large GC allocations keep 16-byte payload alignment on both 64-bit and 32-bit targets.
  - Always acquired the GC mutex/critical section in `hl_os_gc_lock` / `hl_os_gc_unlock`, separated main-thread and worker-thread stack bound queries on POSIX, and captured suspended thread SIMD/FP registers across Linux (`x86_64`, `aarch64`), macOS (`x86_64`, `aarch64`), FreeBSD (`x86_64`, `aarch64`), and Windows (`arm64`).
  - Handled zero-sized array elements safely in `hl_array_new`, `hl_array_new_atomic`, `hl_array_push_slot`, `hl_array_push_slot_atomic`, and `hl_array_pop_slot`, and added alignment and size overflow checks to `hl_arena_alloc` in both the H and C runtimes.
  - Validated POSIX file descriptors against `INT_MAX` in `hl_net_tcp_accept`, `hl_net_tcp_send`, `hl_net_tcp_recv`, `hl_net_set_timeout`, `hl_file_truncate`, and `hl_file_is_pipe`, set `FD_CLOEXEC` and `SO_NOSIGPIPE` on created and accepted sockets, and checked `argc` multiplication overflow in `build_exec_argv` and `hl_spawn_piped`.
  - On Windows, rejected `cmd.exe` metacharacters when spawning `.bat`/`.cmd` files, closed failed pipe-reader handles immediately in `hl_capture_argv` to prevent child deadlocks, marked sockets non-inheritable, preserved atomic append semantics when opening files with both append and truncate flags in `hl_file_open`, and loaded `bcrypt.dll` and `advapi32.dll` exclusively from System32.
  - Enforced TLS 1.2+ on Schannel (trying TLS 1.2/1.3 with TLS 1.2 fallback) and OpenSSL (failing if setting the minimum version fails), capped Schannel encrypted receive buffers at 1 MiB, freed `server_name` on credential error, rejected unauthenticated TCP EOF before TLS `close_notify` on both backends, and honored socket `SO_RCVTIMEO`/`SO_SNDTIMEO` timeouts in OpenSSL `poll` waits.
- **Standard Library, Package Manager & Tools (`std/{http,json,regex}.hln`, `std/archive/tar.hln`, `std/compress/zip.hln`, `compiler/{pkg,pkg_archive}.hln`, `tools/{hlfmt,hl_bindgen_cpp,hl_lsp}.hln`):**
  - Validated control bytes in whitespace-prefixed chunk extensions and enforced chunked trailer header syntax in `std/http`, and kept `HttpResponse.content_type` in sync when `Content-Type` is updated via `set_header`.
  - Fixed `std/json` floating-point number parsing to accumulate a 19-digit integer significand and scale by the combined exponent in bounded steps so numbers like `0.00001e310` and `1e310 * 1e-300` parse accurately while still rejecting true `F64` overflow.
  - Prevented integer overflow when parsing braced and unbraced capture-group indices in `std/regex` replacement templates.
  - Verified USTAR header checksums (unsigned and historical signed-byte sums) and reported errors on malformed or overflowing PAX records in `std/archive/tar`.
  - Validated ZIP64 sentinels (`0xFFFFFFFF`/`0xFFFF`) and truncated `0x0001` extra fields in `std/compress/zip`, and bounded EOCD scanning to the actual bytes read.
  - Fixed `hlpkg update` to read from `dev_deps` when updating a dev dependency (`compiler/pkg.hln`).
  - Updated `compiler/pkg_archive.hln` ZIP extraction to verify EOCD comment lengths, reject ZIP64 sentinels and overlapping local file headers, and enforce a 512 MiB cumulative extracted size cap; updated package HTTP framing to parse responses incrementally (`PaWireState`), require CRLF line endings, validate chunked trailers, reject `Transfer-Encoding` + `Content-Length` conflicts, and enforce a 256 MiB response cap.
  - Fixed `hlfmt` scanning of character literals inside `#{...}` string interpolations, single-line `if`/`def` block balancing, and trailing backslashes inside `#` comments.
  - Fixed C/C++ operator precedence in `hl-bindgen-cpp` enum constant evaluation so `+`/`-` bind tighter than `<<`/`>>`.
  - Converted outgoing `hl-lsp` diagnostic, document-symbol, and definition columns from UTF-8 byte offsets to UTF-16 code units.
- **Regression Tests & Bootstrap Snapshots (`tests/audit_*_test.hln`, `tests/bugfix_regression_test.hln`, `bootstrap/`):**
  - Added regression test suites covering compiler frontend (`tests/audit_frontend_test.hln`), LLVM and C backend codegen (`tests/audit_codegen_test.hln`), runtime/GC/OS (`tests/audit_runtime_test.hln`), and standard library, package archive, and developer tool fixes (`tests/audit_stdlib_tools_test.hln`), updated TAR fixture headers in `tests/bugfix_regression_test.hln` with valid USTAR checksums, and refreshed `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`.

## [0.4.1] - 2026-12-13

### Fixed
- **Package Shorthands (`compiler/pkg.hln`, `tests/pkg_manifest_test.hln`):**
  - Added the remaining 12 `buntatoes/hllibs` shorthand mappings (`hl_pool`, `hl_audio`, `hl_ecs`, `hl_gamepad`, `hl_markdown`, `hl_physics`, `hl_wire`, `hl_xml`, `hl_gltf`, `hl_tui`, `hl_web`, `hl_redis` and their hyphenated aliases) to `pk_resolve_hllib_spec`.
- **Toolchain Scripts & Build Detection (`scripts/bootstrap.sh`, `scripts/build-self.sh`, `scripts/package-freebsd.sh`, `scripts/test-all.sh`):**
  - Added `llvm-config23`, `llvm-config22`, and `llvm-config21` candidates (including `/usr/local/bin/` paths) for FreeBSD LLVM detection.
  - Added `OBJDUMP` probing across `objdump`, `/usr/local/bin/objdump`, and `llvm-objdump` in `scripts/test-all.sh`.
- **Version Bump & Packaging:**
  - Updated `hlc`, `hlpkg`, man pages, release workflow defaults, Debian changelog, and packaging scripts to `0.4.1`, and refreshed bootstrap C snapshots.

## [0.4.0] - 2026-12-10

### Added
- **Compile-Time Constant Expressions (`compiler/{ast,parser,typecheck,codegen,c_emit}.hln`, `tests/pre_freeze_features_test.hln`):**
  - Expanded compile-time evaluation across `StaticArray[T, expr]`, `Simd[T, expr]`, bitfield `: expr` widths, `@[align(expr)]`, `const`, enum discriminants, atomic orderings, and `static_assert(cond, "msg")`, supporting `sizeof[T]()`, `alignof[T]()`, `offsetof[T](field)`, `bitcast[T](val)`, `Target.*`, `.to_*` numeric casts, cross-module `const` bindings, enums, `match`, and arithmetic/bitwise/shift/comparison/logical operators (runtime/extern calls in mandatory constant positions are rejected).
- **Module & Aggregate Visibility (`priv`) (`compiler/{ast,parser,typecheck,c_emit}.hln`, `tests/fixtures/vis_mod.hln`):**
  - Added contextual `priv` visibility on top-level `def`, `struct`, `union`, `class`, `enum`, `interface`, `const`, globals, and `extern` declarations, plus aggregate fields and methods (`priv` stays valid as a local or parameter identifier). Enforced across modules (including `struct` literals, `.zero()`, `.new(...)`, `match`, interface conformance, `offsetof`, and `field_parent_ptr`), and omitted top-level `priv` items from `--emit-c-header`.
- **Runtime `Interface` Dispatch (`compiler/{ast,typecheck,codegen,region,c_emit}.hln`):**
  - Added dynamic dispatch through bare `Interface` fat pointers (`{ data_ptr, vtable_ptr }`, non-NPO `Interface?`) alongside monomorphized `[T: Bound]` static generics and structural UFCS conformance (including on `enum`s).
  - Coercing a `class` or `&val` pointer (`Ptr[Struct|Union|Enum]`) uses zero heap allocation and works inside `@[nogc]`; coercing a value `struct`, `union`, or `enum` allocates a GC box outside `@[nogc]` and is rejected in `@[nogc]` with a suggestion to pass `&val`.
- **Non-GC Stack Closures (`compiler/{ast,typecheck,region,codegen}.hln`):**
  - Enabled stack-allocated `fn(...) -> R do ... end` capture environments (`alloca`) inside `@[nogc]`, `--no-gc`, and `--freestanding` functions, verified in `compiler/region.hln` not to return, enter globals/heap storage, or outlive loops/outer scopes, with call-site `@[nogc]` body enforcement on `@[nogc]` `Fn` callback arguments.
- **`?` Error Conversion Ergonomics & `std/result` (`compiler/{typecheck,codegen}.hln`, `std/result.hln`):**
  - Extended postfix `?` on `Result[T, LowErr]` to convert compatible errors automatically via `.into()`, single-parameter `from(e)` (`@[nogc]` checked), `.to_string()`, unambiguous single-payload enum variant wrapping, or `Interface` coercion, alongside `Result[T, E]? -> U?` and `T? -> Result[U, String]` (`"unexpected nil"`).
  - Added `@[nogc]` helpers (`ok`, `err_val`, `ok_or`, `expect`) and closure combinators (`unwrap_or_else`, `ok_or_else`, `map`, `map_err`, `and_then`, `or_else`) to `std/result`.
- **C/C++ Bitfields (`compiler/{ast,parser,typecheck,codegen,c_emit}.hln`, `tools/hl_bindgen_cpp.hln`):**
  - Added C-compatible `: width` bitfields on `struct` and `union` (`Bool : 1`, signed/unsigned integers, `@[repr(...)]` enums), unnamed padding (`_: T : w` / `: T : w`), and `: T : 0` storage-unit alignment resets in structs, lowering under SysV GCC/Clang and MSVC packing rules (including `@[packed]`), emitting `: width` / `: 0` in `--emit-c-header` and `--backend c`, rejecting `class` bitfields, `&s.bf`, `offsetof`, and `field_parent_ptr`, and generating `@[repr(C)]` POD bitfield structs in `hl-bindgen-cpp`.
- **Built-in `Simd[T, N]` Vectors (`compiler/{ast,parser,typecheck,codegen,c_emit,llvm_c}.hln`, `tools/{hlfmt,hl_lsp}.hln`):**
  - Added first-class `<N x T>` SIMD vectors (`Bool`, integers `I8..I64`/`Isize`/`U8..U64`/`Usize`, `F32`, `F64`; power-of-two `1 <= N <= 64`; `@[nogc]` and `--freestanding` safe on LLVM, rejected in `--backend c`) with `.zero()`, `.splat()`, `.new()`, `.load()`/`.load_aligned()` (numeric/scalar elements), `.store()`/`.store_aligned()`, `.to_array()`, `v[i]`/`v[i] = x`, `.len`, unary `-`/`~`/`!`, arithmetic/bitwise/shift/comparison ops (`Simd[Bool, N]`), `.reduce_{add,mul,min,max,and,or,xor}()`, `.any()`, `.all()`, `.bitmask()`, `.min()`, `.max()`, `.abs()`, `.sqrt()`, `.fma()`, `.select()`, 1- and 2-vector `.shuffle()`, `.cast[U]()`, and equal-width `bitcast`.
- **Weak Symbol Linkage (`@[weak]`) (`compiler/{ast,parser,typecheck,codegen,c_emit}.hln`):**
  - Added `@[weak]` for top-level non-`priv`, non-`extern`, non-generic, non-`yield` functions and mutable module globals, emitting LLVM `WeakAny` linkage (`LLVMWeakAnyLinkage`) while skipping internalization/inlining so link-time strong definitions override defaults across `-O0..O3`, plus non-MSVC `__attribute__((weak))` in `--emit-c`; rejected on `const` and `priv`.
- **Bitwise & Unary Operator Overloading (`compiler/{parser,typecheck,codegen}.hln`):**
  - Added `def &`, `def |`, `def ^`, `def <<`, `def >>`, zero-parameter unary `def -()`, and zero-parameter unary `def ~()` on `struct` and `class` types (plus `interface` method signatures and `&=`, `|=`, `^=`, `<<=`, `>>=` compound assignments), with arity validation, `@[nogc]`/region escape checking, and definition-time rejection of `mut def` on non-indexing value-`struct` operators.
- **Contextual Type Aliases (`type Name = Target` / `type Name[T] = Target`) (`compiler/{ast,parser,typecheck,codegen}.hln`, `tools/hl_lsp.hln`):**
  - Added top-level `type` aliases (supporting `priv`, `@[cfg(...)]`, generic parameters/bounds, module-qualified `mod.Alias`, constructors/`.zero()`/`.new()`/`{ ... }`, `enum` patterns, and `interface` targets) with cycle detection and `hl-lsp` symbol/definition/hover/completion support, while leaving lowercase `type` identifiers valid.
- **Lexical Arena / Region Lifetimes & GC-Boundary Safety (`compiler/region.hln`, `compiler/typecheck.hln`, `SPEC.md`, `tests/arena_region_test.hln`, `scripts/test-all.sh`):**
  - Added pure-H lexical lifetime checking (`check_regions`) for `with_arena` allocations, derived slices, `StaticArray.as_slice`, struct/enum wrappers, `@ivar` fields, indirect `@[nogc] Fn` calls, globals, and `while`/`for` loop convergence across both GC and `@[nogc]` / `--no-gc` builds without full Rust-style borrow annotations.
  - Enforces lexical containment and strict GC/global isolation at compile time: rejects returning arena values or handles across `with_arena` boundaries, propagating arena values via `?`, escaping arena references into `class` instances, `Array[T]`, closures, or module globals, storing inner-arena references into outer slots (`Ptr`, fields, or `mut` methods), passing arena pointers to `Heap.free` / `Heap.free_slice`, and escaping loaded pointers from arena-allocated pointer slots.
- **CPU Topology & SIMD Probing (`std/cpu.hln`, `runtime/hl_runtime.h`, `runtime/hl_os.c`, `runtime/hl_os_win32.c`, `runtime/hl_nogc_rt.c`):**
  - Added `std/cpu` (`CpuVendor`, `CpuidRegs`, `CpuInfo`, `probe`, `logical_count`, `arch`, `os`, `ptr_bits`, `vendor_name`, `vendor_cstr`, `vendor_id`, `simd_width`, and `has_*` helpers; core probing and query functions are `@[nogc]`).
  - Added x86 / x86_64 inline-assembly `cpuid`, `xgetbv`, `rdtsc`, and `pause` probes with `OSXSAVE` + `XCR0` OS-state gating for SSE/AVX/AVX-512 features, alongside `hl_cpu_count` and `hl_cpu_arm_caps` C runtime shims using `getauxval` / `elf_aux_info` on Linux and FreeBSD ARM, `sysctlbyname` on Apple Silicon, `IsProcessorFeaturePresent` on Windows ARM/ARM64, and `sysconf` / `GetActiveProcessorCount` + `GetSystemInfo` for logical processor counts.
- **Unicode 16.0.0 Core (`std/unicode.hln`):**
  - Added `std/unicode` with UTF-8 decoding, encoding, validation, and boundary helpers (`DecodeResult`, `is_valid_scalar`, `utf8_len`, `decode_utf8*`, `encode_utf8*`, `is_valid_utf8*`, `is_char_boundary`, `char_count*`), Unicode 16.0.0 General Category and decimal-digit lookups (`Category`, `category`, `category_name`, `digit_value`, and `is_*` predicates), and 1-to-1 / multi-codepoint case mapping and full case folding (`ExpandedRune`, `to_lower_cp`, `to_upper_cp`, `to_title_cp`, `fold_cp`, `expand_*_cp`, zero-allocation `equal_fold*`, and `*_buf` buffer mappers).
  - Core codepoint, UTF-8, category, digit, case-folding, and buffer functions are `@[nogc]` and work under `--no-gc` and `--freestanding`; GC-backed `String` and `Array[U32]` wrappers (`to_lower`, `to_upper`, `casefold`, `encode_rune`, `runes`, `from_runes`) are gated with `@[cfg(all(not(nogc), not(freestanding)))]`.
- **Freestanding Float & Transcendental Math (`std/math.hln`):**
  - Added `@[nogc]` constants (`pi`, `tau`, `half_pi`, `euler`, `ln2`, `ln10`, `sqrt2`), IEEE-754 special-value and classification helpers (`f64_pos_inf`, `f64_nan`, `is_nan_f64`/`f32`, `is_inf_f64`/`f32`, `is_finite_f64`/`f32`), `F32`/`F64` arithmetic and intrinsic wrappers (`abs_f32`, `min_f32`, `max_f32`, `clamp_f32`, `sqrt_f64`/`f32`, `floor_f64`/`f32`, `ceil_f64`/`f32`, `round_f64`/`f32`, `trunc_f64`/`f32`, `lerp_f64`/`f32`, `smoothstep_f64`/`f32`, `deg_to_rad`/`_f32`, `rad_to_deg`/`_f32`, `fmod_f64`/`f32`), and pure-H `@[nogc]` transcendental functions (`sin_f64`/`f32`, `cos_f64`/`f32`, `tan_f64`/`f32`, `atan_f64`/`f32`, `atan2_f64`/`f32`, `asin_f64`/`f32`, `acos_f64`/`f32`, `exp_f64`/`f32`, `ln_f64`/`f32`, `pow_f64`/`f32`).
- **`hlpkg` `hllibs` Shorthand & Latest Ref Resolution (`compiler/pkg.hln`, `compiler/pkg_archive.hln`, `tools/hlpkg.hln`):**
  - Added bare `hllibs` package shorthands in `hlpkg pin` and `hlpkg install` for `hlev`, `hlgraphics`, `hlgui`, `hlshaders`, `hltensor`, `hlwin`, `hl-zip` / `hl_zip`, and `hl-zbench` / `hl_zbench` (`buntatoes/<repo>`).
  - Added omitted `@tag` and `@latest` resolution for `hlpkg pin` and `hlpkg install` via GitHub `/releases/latest` redirect header inspection (`pkg_fetch_once_url`) with Git smart HTTP `info/refs?service=git-upload-pack` pkt-line parsing (semver tag ordering and `HEAD` commit SHA fallback) and GitHub slug/ref validation.
  - Added `--offline` to `hlpkg pin` (rejecting omitted `@tag` / `@latest` specs when offline) and `--latest` to `hlpkg update` (updating one or all unpatched GitHub dependencies in `h.toml` and `h.lock` with rollback on failure).
- **Additional Standard Library Modules (`std/{base64,csv,log,regex,toml,uuid}.hln`, `tests/stdlib_ext_test.hln`):**
  - Added `std/base64` (`encode`, `encode_url`, `decode`, `decode_url` with `@[nogc]` buffer helpers), `std/csv` (RFC 4180 streaming/slice parsing and encoding), `std/log` (text and JSON logger), `std/uuid` (UUID v4/v7 generation, formatting, and parsing), `std/toml` (TOML parser and serializer), and `std/regex` (NFA/UTF-8 regular expression matcher, search/capture/replace/split with bounded recursion/step guards), expanding `std/` to 42 modules.
- **`hllibs` Monorepo Subdirectory & `hlinfer` Resolution (`compiler/{main,manifest,pkg}.hln`, `tools/hl_lsp.hln`, `tests/pkg_manifest_test.hln`):**
  - Added optional `subdir` metadata and shared archive caching for `hlpkg` dependencies and `hl-lsp` import resolution across the 16-package `hllibs` monorepo shorthands (`hlev`, `hlwin`, `hlgraphics`, `hlgui`, `hlshaders`, `hltensor`, `hl_zip`/`hl-zip`, `hl_zbench`/`hl-zbench`, `hl_crypto`, `hl_cli`, `hl_datetime`, `hl_yaml`, `hl_image`, `hl_sqlite`, `hl_ws`, `hl_linalg`), plus the standalone `hlinfer` shorthand (`buntatoes/hlinfer`), alongside `--subdir` safety checks and lockfile roundtrip tests.
- **Documentation, Manual Pages & Website (`wiki/`, `man/`, `site/`):**
  - Updated `wiki/`, `man/man{1,3,7}/*`, `editors/vscode/syntaxes/h.tmLanguage.json`, `site/wiki/`, `site/hllib/`, and `site/` docs for 42 `std/` modules, the 16-package `hllibs` monorepo, lexical arena lifetimes, `type` aliases, `@[weak]` linkage, unary/bitwise operator overloading, `Simd[T, N]`, C/C++ bitfields, and runtime `Interface` dispatch (including escaped GFM table pipes in `Language-Guide.md` / `Memory-Model.md`, rebuilt `site/wiki/wiki-index.js`, multi-size favicons, `robots.txt`, `sitemap.xml`, `site.webmanifest`, and `Organization` JSON-LD logo metadata).
- **Tests, Benchmarks & Bootstrap Snapshots (`tests/cpu_unicode_test.hln`, `tests/pkg_manifest_test.hln`, `tests/arena_region_test.hln`, `tests/stdlib_ext_test.hln`, `tests/pre_freeze_features_test.hln`, `BENCHMARKS.md`, `wiki/Benchmarks.md`, `.github/workflows/ci.yml`, `scripts/build-win.sh`, `bootstrap/`):**
  - Added unit and negative soundness suites covering `std/cpu`, `std/unicode`, `std/math`, `std/{base64,csv,log,uuid,toml,regex}`, `hlpkg` `subdir`/shorthand/latest-ref parsing, arena lifetimes, `@[weak]` linkage, unary/bitwise operator overloading, contextual `type` aliases, and pre-freeze language checks in `scripts/test-all.sh`, and regenerated `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`.
  - Updated `BENCHMARKS.md` and `site/index.html` with `0.4.0-RC` `hbench` runtime medians (2 passes × 5 runs across 20 workloads) and `wiki/Benchmarks.md` / `site/wiki/benchmarks/` with 10–1,000 unit compile-time scaling measurements on Linux `x86_64` (`AMD Ryzen 9 7950X 16-Core Processor`).
  - Updated `compiler/main.hln` and `tools/hlpkg.hln` `--version` banners, man pages, packaging scripts, and release workflow defaults to `0.4.0`.

### Changed & Optimized
- **Arena Runtime Small-Buffer Backing & Geometric Growth (`runtime/{hl_runtime.h,hl_runtime.hln,hl_runtime.c}`, `compiler/{codegen,c_emit}.hln`, `wiki/Memory-Model.md`):**
  - Added 512-byte stack inline backing (`inline_blk` in `HlArena`) for `with_arena(n)` scopes with `n <= 512` across both LLVM (`--backend llvm`, `--no-gc`) and C (`--backend c`, `--emit-c`) codegen, alongside inline cleanup checks (`__hl_fast_arena_destroy` / C guard) that skip calling `hl_arena_destroy` when no heap spill occurred.
  - Updated arena overflow allocation across `hl_arena_alloc` and `__hl_nogc_arena_grow` to double block capacity (`2x`, capped at `1 MiB` slabs unless a larger single allocation is requested) instead of repeating fixed `default_block_size` blocks.

### Fixed
- **Global C++ Free-Function Wrapper Linkage (`tools/hl_bindgen_cpp.hln`):**
  - Prefixed unnamespaced C++ free-function `extern "C"` shims (`hlcpp_<name>`) so global non-templated C++ declarations (such as functions returning or taking POD bitfield structs) do not collide with the C++ header prototype at shim compile time.
- **V Interop Wrapper Stack Allocation (`tools/hl_bindgen_v.hln`):**
  - Replaced temporary `with_arena` scratch blocks in generated `?T` and `!T` wrappers with stack zero-initialized locals (`&_hl_val` / `&_hl_err`), avoiding unnecessary arena allocation and satisfying arena return checks for `?voidptr`.

## [0.3.4] - 2026-12-09

### Added
- **C Variadic Function Definitions & `VaList` (`compiler/{ast,parser,typecheck,codegen,c_emit,llvm_c}.hln`):**
  - Added trailing `...` parameter syntax on top-level, non-generic `def` declarations (requiring at least one fixed parameter; rejected on methods and generic functions) and `@[nogc] Fn(fixed..., ...) -> R` variadic function pointer types (with optional `@[callconv("...")]`).
  - Added the opaque builtin `VaList` type (`VaList.zero()`) and `va_start(ap)`, `va_arg[T](ap)`, `va_copy(dst, src)`, and `va_end(ap)` intrinsics. `va_start` requires a mutable local/place inside a variadic function, and `va_arg[T]` rejects `Void`, `Bool`, `I8`/`I16`/`U8`/`U16`/`F32` (C default promotions promote `F32` to `F64` and sub-32-bit integers/booleans to `I32`/`U32`), `String`, `Array`, `Slice`, `VaList`, and `class` types.
  - Added target ABI lowering across Windows (`x86_64`/`i686`/`aarch64` `char*`), `x86_64` SysV64 (24-byte `[1 x __va_list_tag]` with parameter pointer decay), and Linux `aarch64` (32-byte AAPCS64 `struct.__va_list` with inline register/stack `va_arg` lowering); `--backend c` / `--emit-c` emits `<stdarg.h>` `va_list` and `va_*` calls.
  - Applied C default variadic argument promotions across direct and indirect variadic calls (`F32` -> `F64`, `Bool`/`U8`/`U16` -> zero-extended `I32`, `I8`/`I16` -> sign-extended `I32`, and plain string literals -> C `Ptr[U8]`).
- **Module-Qualified Types, Enum Patterns & Constructors (`compiler/{ast,parser,typecheck,codegen}.hln`):**
  - Added `mod.TypeName`, `mod.GenType[T]`, `mod.EnumName.variant`, `mod.TypeName.zero()` / `.new(...)`, `mod.TypeName { field: val, ... }`, `mod.GenType[T] { ... }`, and `when mod.EnumName.variant` (including payload bindings) in `match` arms so colliding type and enum names across imported modules resolve without ambiguity.
- **Named & Partial Struct/Union Initialization (`compiler/{lexer,token,parser,ast,typecheck,codegen,c_emit}.hln`):**
  - Added `Type { field: val, ... }` and empty `Type {}` literal initialization for value `struct` and `union` types with arbitrary field order, zero-initialized omitted fields, single-field enforcement on `union` literals, duplicate/unknown field rejection, and `class` literal rejection.
  - Added compile-time constant folding for struct `const` globals (including padded/aligned structs, nested structs, and `StaticArray` fields) and empty `Union {}` globals; non-zero union `const` globals fall back to runtime global initialization. `--backend c` emits designated initializers (`.f_field = val`) or `{0}`.
- **Freestanding Hardware Bit & Float Math Intrinsics (`compiler/{typecheck,codegen,c_emit}.hln`):**
  - Added integer bit methods across `I8..I64`, `U8..U64`, `Isize`, and `Usize`: `.clz()`, `.ctz()`, `.popcount()`, `.bswap()`, `.bit_reverse()`, `.rotl(n)`, and `.rotr(n)` (`0.clz()` and `0.ctz()` return the integer's bit width; `.bswap()` on `I8`/`U8` is identity; `--backend c` emits `static inline` helpers).
  - Added float methods on `F32` and `F64`: `.sqrt()`, `.fabs()`, `.abs()`, `.floor()`, `.ceil()`, `.trunc()`, `.round()`, `.copysign(s)`, `.min(b)`, and `.max(b)`. In LLVM codegen, `.floor`/`.ceil`/`.trunc`/`.round` emit LLVM intrinsics on `aarch64` and SSE4.1+ `x86_64` CPUs and lower inline via IEEE-754 bit manipulation with zero `libm` calls on baseline `x86_64`, `i686`, and `arm`; `.min`/`.max` lower inline via `fcmp`+`select` on 32-bit `x86`. Non-freestanding `--backend c` emits `<math.h>` calls (not emitted under `--backend c --freestanding`).
- **Indirect Callable Expressions & Freestanding Windows `_fltused` (`compiler/{parser,ast,typecheck,codegen,c_emit}.hln`):**
  - Added direct call expressions (`expr(args)`) on arbitrary values of `Fn(...) -> R` type (such as `arr[i](args)`, `get_fn()(args)`, and `(&fn_name)(args)`, including variadic `@[nogc] Fn(..., ...)` pointers).
  - Automatically emits a weak hidden `_fltused` global (`linkonce_odr hidden global i32 1` retained via `llvm.compiler.used`) under `--freestanding` on Windows targets (`x86_64`, `i686`, `aarch64`) when user code does not define `_fltused`.
- Added unit and cross-target regression cases in `tests/systems_vodka_features_test.hln`, `tests/fixtures/qual_{left,right}.hln`, and `scripts/test-all.sh` (freestanding Windows PE DLL emission for `x86_64`, `i686`, and `aarch64`, plus Linux `aarch64` `VaList` C ABI interop).
- **`hlpkg` Lifecycle Commands & Manifest Extensions (`compiler/pkg.hln`, `compiler/manifest.hln`, `tools/hlpkg.hln`, `compiler/main.hln`):**
  - Added `hlpkg update [name] [--tag <tag> | --rev <sha>]` (refresh/bump pinned remote dependencies and rewrite `h.lock` with rollback on failure), `hlpkg tree [--dev] [--offline] [dir]` (inspect direct and transitive dependency trees, local `[patch]` overrides, and SHA-256 prefixes), `hlpkg verify [--dev] [dir]` (verify `h.lock` entries, `.hl_ok` markers, and local path dependencies offline), and `hlpkg install <owner/repo@tag | https://... | ./path> [--name <bin>] [--opt <0-3>] [--bin-dir <dir>] [--runtime <obj>] [--locked] [--offline]` (build and install standalone H binaries atomically).
  - Added `--dev` support to `hlpkg pin` and `hlpkg sync`, plus `[build]`, `[dev-dependencies]` (resolved during `hlc test`), `[patch]` local path overrides (applied without altering `h.lock`), and OS-specific `[link]` / `[link.<os>]` native library metadata merged transitively into `hlc build` and `hlc test`.
- **UNIX Manual Pages (`man/man{1,3,7}/*`, `scripts/install.sh`, `packaging/debian/`):**
  - Added man pages for `h-lang(7)`, `hlc(1)`, `hlpkg(1)`, `hlfmt(1)`, `hl-lsp(1)`, `hl-bindgen-cpp(1)`, `hl-bindgen-v(1)`, `hlcheck(1)`, `hlrun(1)`, `hllibs(3)`, and the `hllibs` ecosystem libraries, wired into `scripts/install.sh` (`make install`) and Debian packaging.
- **Windows PowerShell Installer & Setup Docs (`site/install.ps1`, `wiki/Getting-Started.md`, `README.md`, `site/`):**
  - Added `site/install.ps1` (`irm https://h-lang.dev/install.ps1 | iex`) with SHA-256 verification against `SHA256SUMS.txt` and User `PATH` setup, plus Windows installation, Visual Studio Build Tools / `--linker gnu`, and unsigned binary SmartScreen notes.

### Changed & Optimized
- **Multi-Threaded GC & Bump-Pointer TLAB Allocator (`runtime/hl_gc.hln`, `runtime/hl_runtime.h`, `runtime/hl_os.c`, `runtime/hl_os_win32.c`):**
  - Added an inline lock-free bump-pointer fast path in `hl_gc__alloc_small_fast` (`bump_cur`/`bump_end` cached per-thread alongside `tlab_slots`), skipping slot bit-scan/pop loops on fresh slabs during multi-threaded tree allocation.
  - Raised `HL_GC_TLAB_CAP` (`64` -> `256`), moved slab `posix_memalign` and 64 KiB `memset` initialization out of `hl_os_gc_lock`, and issued whole-slab bump chunks once `slabs_len >= 64` (keeping 4 KiB warmup chunks below 64 slabs so small-heap workloads reclaim promptly).
  - Updated Stop-The-World scanning (`hl_os_gc_stop_and_scan_ex`) to pass exact active TLAB counts (`tlab_cnt`) plus active `bump_cur`/`bump_end` ranges so unused TLAB/bump slots are not cleared or scanned conservatively, and bypassed redundant typed pointer bitmask application in `hl_gc_alloc_typed` when all allocated words are pointers (`(mask & full_mask) == full_mask`).
  - Added SWAR popcount (`hl_gc__popcount64`) during sweeping, sparse-first partial-slab list ordering (deferring `>50%` full partial slabs during multi-threaded allocation), a larger recycled slab cache ceiling (`max_free_slabs = 2048` when `mt_threads > 1`) to eliminate cross-core `munmap`/`mmap` TLB-shootdown stalls, and a per-thread multi-threaded collection floor (`4 MiB * mt_threads`, clamped to `16-128 MiB`).
- Added 16-thread allocation churn coverage in `tests/gc_test.hln` (`test_gc_16thread_tree_churn_and_bump_tlab`: `10 passed, 0 failed (81 checks)` in `gc_test.hln`; full `make self`, `make bootstrap`, `make install`, and `make test` suite passed).

### Fixed
- **Runtime, GC & TLS (`runtime/hl_gc.hln`, `runtime/hl_runtime.h`, `runtime/hl_os.c`, `runtime/hl_os_win32.c`, `runtime/hl_tls.c`):**
  - Fixed multi-threaded TLAB refill lock/unlock ordering in `hl_gc__alloc_small_fast` / `hl_gc__alloc_small_slow` so an unfilled local TLAB slot table (`tv.counts[cls] == 0`) never stays exposed across `hl_os_gc_unlock()` before `hl_gc__new_slab()`.
  - Synced `hl_gc_notify_multithreaded()` into the OS lock state (`hl_os_gc_set_multithreaded`) with acquire semantics in `hl_os_gc_lock()`/`hl_os_gc_unlock()`, and moved Windows TLAB snapshot capture (`hl_win_scan_thread_tlab`) in `hl_os_gc_stop_and_scan_ex` to run after `GetThreadContext()` confirms suspension.
  - Fixed OpenSSL handshake timeout loops (`hl_ssl_should_retry`) to stop retrying on socket `EAGAIN`/`EWOULDBLOCK`/`ETIMEDOUT` instead of ignoring `SO_RCVTIMEO`, clear stale OpenSSL error queue entries before I/O calls, report `"TLS handshake timed out"`, and check `WSAGetLastError()` (`WSAETIMEDOUT`/`WSAEWOULDBLOCK`) in Win32 Schannel `hl_schannel_handshake_loop`.
- **Compiler Frontend & Typechecker (`compiler/ast.hln`, `compiler/typecheck.hln`):**
  - Accepted `@[cfg(no_gc)]` alongside `nogc`, recursed `tc_expr_assigns_name` through compound subexpressions in loop narrowing validation, emitted an explicit diagnostic instead of propagating `@err_ty` on cyclic/forward unannotated globals, used `type_bit_width_for` for mixed integer ops on 32-bit targets, and finished `match` `else_body` `Void`/termination parity.
  - Rejected `?` and non-local control flow inside `defer` plus later reassignments to narrowed variables captured inside an active `defer`; deferred `nil` argument checking in generic calls until after type unification; checked uncalled `yield` functions/methods (`@in_yield_def`) and global/`mod.` `Fn(...)` value calls (`global_fn`/`mod_global_fn`).
- **Compiler Backends (`compiler/codegen.hln`, `compiler/c_emit.hln`):**
  - Fixed LLVM ABI lowering for SysV64 `{ F64, F32 }` eightbytes (`sysv_eb_ll_type`), `win32`/`sysv32` aggregate alignment metadata, variadic C default promotions (`F32 -> double`, sub-`I32` ints -> `i32`), masked narrow/signed typed `const` globals, aligned payload enum sizing, 32-bit pre-truncation bounds checks on 64-bit array/slice indices (`coerce_checked_index`), `mod_global` place checks, `global_fn`/`mod_global_fn` calls, `var_assign` `Void` guards, `defer` local snapshots, branch narrowing isolation, terminated-block guards in `??`/`and`/`or`/`&.` and diverging `abort`/`exit`/`hl_panic` calls.
  - Fixed `--backend c` / `--emit-c` mixed-width integer binary promotions, `bitcast` byte-size validation, optional narrowing branch/merge isolation (`emit_raw_ident` + generation tracking), `mod_global` / `field_assign` / `Fn` value calls, `defer` local scope preservation, `HlOpt_*` `type_mangle_unique` lookup, diverging call termination, and inline `static inline` C runtime helpers for `--no-gc` and `--freestanding`.
- **Stdlib, Package Manager & Tooling (`std/*`, `compiler/{pkg,manifest,pkg_archive,os}.hln`, `tools/*`, `apps/*`, `runtime/hl_{ffi,os_win32}.c`):**
  - Switched Win32 dynamic library loading (`std/ffi` / `runtime/hl_ffi.c`) and `os.exe_path()` (`runtime/hl_os_win32.c`) from ANSI `LoadLibraryA`/`GetModuleHandleA`/`GetModuleFileNameA` to wide UTF-16 `LoadLibraryW`/`GetModuleHandleW`/`GetModuleFileNameW`, and rejected PE `IMAGE_FILE_DLL` binaries in `hl_is_executable`.
  - Hardened archive/HTTP/manifest handling (`pkg_inflate_from` 512 MiB cap, checked tar octal/base-256/checksums and PAX errors, ZIP overflow/compression/permissions and empty archive handling, per-segment/post-strip path traversal and `https -> http` redirect downgrade guards, TOML unquoting/multiline arrays/unknown-key validation, atomic temp staging for package installs, and `[patch]` preservation).
  - Upgraded `hl-lsp` to buffered JSON-RPC stdio, canonical multi-file unsaved overlays, cross-file go-to-definition, hover, symbol outline, and dot-member/prefix completion; fixed `hlfmt` `interface` method indentation, `@[...]` `mut`/`pub` modifiers, bracket tracking, and unknown flag errors; improved `hl-bindgen-cpp` (keyword sanitization, East-const, value/ref classes, enum bit/shift expressions, namespace disambiguation) and `hl-bindgen-v` (comment escapes, `int -> I32`, `?T` suppression, `--from-h` `match`/`const`/`String`); hardened `hlrun` and `hlcheck`.
- **Regression Verification:** Added coverage across `tests/bugfix_regression_test.hln`, `tests/pkg_manifest_test.hln`, `tests/systems_vodka_features_test.hln` (portable `Ptr[VaList]` helper parameter across AAPCS64/Win64/macOS), `tests/gc_test.hln`, `tests/net_url_tar_test.hln`, and `scripts/test-all.sh`.

## [0.3.3] - 2026-12-07

> **Note:** Removed support for C#/F# (`.NET` / `hostfxr`), Objective-C, D, and the Zig backend/emitter due to maintainability, and pivoted to focus on optimizing H for C, C++, and V interop going forward.

### Added
- **Expanded Platform Release Builds (Linux ARM64, macOS Apple Silicon, FreeBSD x86_64):**
  - Added Darwin (`aarch64-apple-darwin`) and FreeBSD (`x86_64-unknown-freebsd`) OS/GC/TLS shims in `runtime/hl_os.c`, `runtime/hl_nogc_rt.c`, `runtime/hl_tls.c`, and `compiler/{ast,main}.hln`.
  - Added native release packaging scripts (`scripts/package-linux.sh` arch-aware, `scripts/package-macos.sh`, `scripts/package-freebsd.sh`) and GitHub Actions release jobs for Linux `aarch64`, macOS `arm64`, and FreeBSD `x86_64` alongside Linux `x86_64` and Windows `x86_64` (shipping going forward).
- **Bidirectional V Interop (`std/interop/v.hln`, `hl-bindgen-v`, `examples/v_interop/`):**
  - Added `std/interop/v.hln` with V 0.5.3 C-ABI struct layouts (`VString`, `VArray`, `VDenseArray`, `VMapData`, `VMap`), zero-copy borrow/copy helpers, bounds-checked typed array accessors, tombstone-aware `VMap` lookup helpers, and dynamic library loading (`open_lib`, `init_v_gc`).
  - Added `hl-bindgen-v` (`tools/hl_bindgen_v.hln`) to scan single `.v` files or V package directories, emit H bindings and `--emit-v-shim` wrappers (including `pub fn`, struct methods, `?T` optionals, `!T` results, fixed arrays, callbacks, `map[K]V`, `pub enum ... as <repr>`, and `mut` pointer parameters), and generate V bindings from H modules via `--from-h <file.hln> --out-v <bind.v>`.
- **Direct Native Object FFI & Symbol Prefixing (`--symbol-prefix`, `--emit-c-header`):**
  - Added `--symbol-prefix <pfx>` to `hlc` (`compiler/codegen.hln`, `compiler/main.hln`) to prefix non-`extern`, non-`@[export]` LLVM function and global symbols so multiple freestanding H `.o`/`.obj` object files can be linked into one binary or DLL without helper symbol collisions.
  - Added `--emit-c-header <path.h>` (`compiler/c_emit.hln`) to emit C11 headers (`typedef enum`, `typedef struct`/`union`, and `extern` prototypes) matching emitted native object symbols (payload enums and classes are omitted from the C header).
- **Per-Thread TLABs, 64 KiB BIBOP Slabs, Atomic Scalar Arrays & Bitmask GC Marking:**
  - Upgraded `runtime/hl_gc.hln`, `runtime/hl_os.c`, and `runtime/hl_os_win32.c` with `64 KiB`-aligned inline BIBOP slabs (`posix_memalign` on POSIX, `VirtualAlloc` on Windows), open-addressed $O(1)$ chunk-table lookup, division-free slot indexing, partial-only slab lists, a bounded 64-slab recycled block cache, and lock-free per-thread TLAB bins scanned during Stop-The-World (marking remains Stop-The-World; sweeping runs after resuming mutator threads).
  - Added `hl_gc_alloc_typed`, `hl_array_new_atomic`, and `hl_array_push_slot_atomic` across `runtime/` and `compiler/{codegen,c_emit}.hln` so scalar-only `Array[T]` buffers and scalar classes/closures allocate in atomic slabs without payload scanning, and pointer-bearing classes/closures up to 64 words pass exact field pointer bitmasks (`hlc` LLVM backend; stack and root scanning remain conservative).

### Removed
- Removed the Zig source emitter and backend (`compiler/zig_emit.hln`, `--emit-zig`, `--emit-zig-abi`, `--backend zig`). `hlc` now targets LLVM and C (`--backend <llvm|c>`), with LLVM remaining optional (`NO_LLVM=1` / `--no-llvm`).
- Removed C#/F# (`.NET` / `hostfxr`), Objective-C, and D interop modules, tools, runtime bridge, and examples (`std/interop/{dotnet,objc,druntime}.hln`, `runtime/hl_hostfxr.c`, `tools/hl_bindgen_dotnet.hln`, `examples/{dotnet_interop,dotnet_bindgen,objc_interop,d_interop}/`).

### Fixed
- **Runtime, GC, TLS & OS Layer:**
  - Fixed GC stop-the-world thread registration, TLAB draining, XMM/SIMD register scanning on Linux x86_64 and Win64, Win32 TLAB slot capture after `GetThreadContext`, and thread-spawn closure argument rooting (`runtime/hl_gc.hln`, `runtime/hl_runtime.hln`, `runtime/hl_os.c`, `runtime/hl_os_win32.c`, `std/thread.hln`).
  - Added integer-overflow and power-of-two alignment checks across arena, string, and 32-bit large GC allocations (`runtime/hl_runtime.hln`, `runtime/hl_runtime.c`, `runtime/hl_gc.hln`).
  - Hardened TLS certificate verification and record handling (`runtime/hl_tls.c`, `std/tls.hln`), including rejecting empty `server_name` when verification is enabled, guarding against truncated/malformed records, pairing POSIX OpenSSL SONAMEs, ignoring `SIGPIPE`, handling `EINTR` / `SSL_ERROR_ZERO_RETURN`, and fixing a Windows `hl_tls_connect` socket double-close.
  - Hardened `runtime/hl_os.c` and `runtime/hl_nogc_rt.c` (`pipe2(..., O_CLOEXEC)` child capture, `NULL` arg and buffer overflow guards, monotonic `CLOCK_MONOTONIC` connect timeouts, POSIX `connect`/`nanosleep` `EINTR` handling, removing `close()` retry on `EINTR`, `readlink` truncation checks, and macOS/BSD stack-bound queries).
  - Upgraded Win32 filesystem/directory helpers in `runtime/hl_os_win32.c` to UTF-8 `*W` APIs, fixed `OVERLAPPED` `read_at`/`write_at` and `APPEND`+`TRUNC` access flags, clamped socket connect timeouts, implemented `hl_fs_readlink` / `hl_fs_realpath` with reparse buffer bounds checks, and serialized RNG initialization with `InitOnceExecuteOnce`.
- **Compiler Frontend, Typechecker & CLI:**
  - Fixed flow-sensitive optional narrowing invalidation and `break` detection across reassignments, branches, loops, `times`/`each`/`each_with_index`, and `match` arms; enforced immutability for `@field` parameters, `&` address-of, `&.` mutating calls, and `mut def` operators on value structs (`compiler/typecheck.hln`).
  - Tightened lexer, parser, and typechecker checks for 64-bit integer literal overflow, bare `0x` literals, attributes on aggregate fields, bare generic type arguments without `(`/`do`, interface method mutability matching, unary/binary operand types, index/slice/`Ptr.offset`/`with_arena`/`Heap.*`/`Arena.*`/`String.from_*` argument checks, `bitcast` bit widths, aggregate `==`/`!=`, non-scalar `match` patterns, qualified generic enum patterns, diverging nested `match` arms, `yield` expression parsing and recursive `yield` guards, cyclic/`I64_MIN / -1` constant folding, `--no-gc` enforcement inside closures, `offsetof`/`field_parent_ptr` capture isolation, and linear-time value-type cycle detection (`compiler/{lexer,parser,typecheck}.hln`).
  - Canonicalized module import paths, fixed `windows-gnu` vs `windows-msvc` entry flags, honored `-o` with `--emit-llvm`, filtered `hlc test` functions by `@[cfg]`, and translated `-e`/`--entry` for MSVC/`lld-link` (`compiler/main.hln`).
- **Compiler Backends (LLVM & C):**
  - Optimized LLVM IR generation in `compiler/{codegen,llvm_c}.hln`: call-site `noreturn`/`cold` attributes and `unreachable` terminators on bounds/slice trap paths, whole-program loop-depth-gated linkage in executable builds (`internal` linkage for non-exported helpers with loop depth `< 2`, `hidden` visibility on nested-loop kernels for non-Windows targets), `inbounds` GEPs (`LLVMBuildInBoundsGEP2`), and raised inline zero-initialization `memset` threshold (`64` -> `1024` bytes).
  - Attached LLVM `zeroext` attributes to `Bool` (`i1`) return values and parameters across SysV64, Win64, i386, and AAPCS64; fixed in-place `StaticArray` and struct field indexing, large `.zero()` `memset` lowering, freestanding `const` global folding (`bitcast`, casts, floats, NPO pointers, unsigned ops, `I64_MIN / -1`), integer width coercion and `F32` to `F64` promotion, IEEE-754 float `!=` (`LLVMRealUNE`), embedded `\0` string literals, unsigned `Ptr.offset` zero-extension, global `const Slice[U16] = utf16("...")`, 32-bit `String` concat/interpolation, `yield` with `?` and `defer`, diverging nested `match` arms, nested payload enum layout ordering, union `@ivar` access, large `sret` struct/closure ABI lowering, non-`I32` `main()` returns, inclusive `..=` loops at integer max, float `match`, nested `@[align(N)]` struct layout sizing, and `--lib` GC root constructor emission (`compiler/{codegen,llvm_c}.hln`).
  - Fixed `bitcast[T]`, topological value-struct and `HlOpt_*` ordering, forward `class` declarations, `match` on `Bool`, `field_assign` / `mut` method double-evaluation and NPO class unwrapping, `Ptr[Struct]` auto-deref, `@[packed]`/`@[align(N)]`/`@[thread_local]`, `INT64_MIN` literals, explicit enum discriminants, float `match`, `@[export]` names, `--lib` constructor init, and `--emit-c-header` typedefs/alignment/`export_aliases` in `compiler/c_emit.hln`.
- **Standard Library & Package Manager:**
  - Hardened `std/http.hln`, `std/url.hln`, `std/archive/tar.hln`, `std/compress/{zip,bzip2}.hln`, `std/path.hln`, and `compiler/{pkg,pkg_archive,manifest}.hln` against CRLF/header injection, missing header terminators, truncated `Content-Length` responses, chunk-size/PAX/ZIP64 integer overflows, truncated ZIP central directories, and path traversal.
  - Fixed `BufReader` post-close read rejection (`std/io.hln`), JSON `\uXXXX`/surrogate-pair decoding, control-char escaping, NaN/Inf serialization, and exponent bounds (`std/json.hln`), `std/map.hln` edge cases, `parse_i64` overflow and `I64_MIN` handling (`std/str.hln`, `std/math.hln`), query-only redirect resolution (`std/url.hln`), and UTF-8 validation in `std/utf16.hln`.
- **Tools & Apps:**
  - Improved `hl-lsp` (`H_HOME` exe-relative discovery, transitive/lex/parse/cycle diagnostics, `@[cfg]` import filtering, case-insensitive/bounded `Content-Length`, percent-decoded `file://` URIs, UTF-16 column conversion, and JSON-RPC error responses).
  - Fixed `hlfmt` match-arm and multi-line string formatting, `hl-bindgen-cpp` qualifier/unnamed-param/CRLF/namespace-collision handling, strict unknown-option rejection in `hlcheck`, and `--json` without `--capture` validation in `hlrun`.

---

## [0.3.2] - 2026-12-06

### Added
- **ARM & 32-Bit Target Support (`aarch64`, `armv7a`, `arm-none-eabi`, `i686`):**
  - Added LLVM AArch64 and ARM32 target registration, pointer-width-clean codegen and GC/runtime sizing (`sizeof[...]()`, target `Usize`), cross-toolchain GCC/Clang/MinGW/MSVC linking, and `std/env.arch_name()` architecture reporting (`x86_64`, `aarch64`, `arm`, `x86`).
  - Verified Linux AArch64 cross-compiled executables and full GC runtime execution under `qemu-aarch64`, plus object emission for `armv7a-linux-gnueabihf`, `arm-none-eabi`, `i686-linux-gnu`, `i686-pc-windows-msvc`, and `aarch64-pc-windows-msvc` (native ARM32/Windows ARM64 execution is not run in CI).
- **C ABI Struct Lowering & Systems Language Features:**
  - Added target-aware C ABI struct-by-value parameter and return lowering (`SysV64`, `Win64`, `AAPCS64`, `AAPCS32`, `x86`, and `thiscall`) verified against GCC on x86_64 and AArch64 (`qemu-aarch64`).
  - Added `@[cfg(...)]` conditional compilation (including conditional `import`s and custom `--cfg <flag>` flags), compile-time `Target.*` target introspection (`os`, `arch`, `abi`, `ptr_bits`, `is_windows`, `is_linux`, `is_64bit`, `is_freestanding`, `is_nogc`), `Isize`, bitwise/remainder compound assignments (`%=`, `&=`, `|=`, `^=`, `<<=`, `>>=`), `utf16("...")` compile-time UTF-16LE `Slice[U16]` literals, `@[repr(U8..Isize)]` integer-backed enums with explicit discriminants, `from_raw`, and integer casts, `@[section("...")]`, `@[used]`, `@[visibility("hidden" | "default" | "protected")]`, and multiple `@[export("...")]` symbol aliases.
  - Added `--freestanding` (inline zero-libc string/memory helpers and omitted CRT startup), `--cpu` / `-mcpu=`, `--pic` / `--no-pic` / `--reloc`, `--visibility`, `--cc`, `--sysroot`, and linker pass-through flags (`-static`, `-nostdlib`, `-T`, `-e`, `-pie`, `-no-pie`, `-m32`).
- **Zig Source Emitter & Backend (`compiler/zig_emit.hln`, `--emit-zig`, `--backend zig`):**
  - Added a standalone Zig source emitter producing `.zig` files with zero `@import("std")` dependency so H modules can be directly `@import`ed from Zig code or compiled to native/cross-target objects via `zig build-obj` (verified with Zig 0.17.1 on x86_64 and AArch64; closures and full stdlib GC apps are not yet supported on `--backend zig`).
- **Optional LLVM (`--backend <llvm|c|zig>`, `NO_LLVM=1` / `--no-llvm`):**
  - Made LLVM optional at both compile time (`--backend c` and `--backend zig`) and compiler build time (`--cfg no_llvm`, `NO_LLVM=1` / `--no-llvm` in `scripts/bootstrap.sh` and `scripts/build-self.sh`, with automatic fallback when `llvm-config` is absent).
  - Added `bootstrap/hlc_seed_nollvm.c` alongside `bootstrap/hlc_seed.c`; verified cold-start zero-LLVM `hlc` self-hosting reproducibility (`cmp hlc hlc2`) with zero `libLLVM` and zero `libgc` (`--backend c` supports the compiler bootstrap subset and rejects unsupported language features with a diagnostic).

### Fixed
- Routed class constructor (`Class.new`) and operator overload calls through ABI-aware call lowering in `compiler/codegen.hln`.
- Masked narrow signed/unsigned integer constants and `@[repr(...)]` enum discriminants before passing them to `LLVMConstInt` so release LLVM builds do not observe dirty upper `APInt` bits.
- Placed temporary `--backend c` / `--backend zig` compilation units (`hl_unit.c` / `hl_unit.zig`) inside PID-scoped temp directories so emitted ELF `STT_FILE` symbols remain bit-for-bit reproducible across builds.
- Added the `arm` LLVM target component to `scripts/package-linux.sh` static-LLVM release links (`LLVM_STATIC=1`).

---

## [0.3.1] - 2026-12-06

### Fixed & Optimized
- **Segregated Slab Garbage Collector (`runtime/hl_gc.hln`):**
  - Replaced per-object `calloc`/`free` and O(N log N) range sorting for small objects (`<= 256` bytes) with segregated `64 KiB` slabs (`16`..`256` bytes, atomic and non-atomic), bump + per-slab free-list allocation, compact `alloc_bits`/`mark_bits` bitmaps, sorted slab binary search (preserving interior-pointer slice survival), and full reclamation of empty slabs.
  - Added a single-threaded fast-path lock bypass in `runtime/hl_os.c` and `runtime/hl_os_win32.c` that switches monotonically to mutex/critical-section locking before the first spawned thread.
- **Win32 Stop-The-World Stack Scanning (`runtime/hl_os_win32.c`):**
  - Enforced 16-byte `CONTEXT` alignment, used `CONTEXT_FULL`, and added a `VirtualQuery`-backed `MEM_COMMIT` readable-page fallback when a suspended thread's `ctx.Rsp` falls outside `[stack_lo, stack_hi)` or `GetThreadContext` fails.
- **Duplicate `extern "C"` Symbol Aliasing (`compiler/ast.hln`, `compiler/typecheck.hln`, `compiler/codegen.hln`):**
  - Tracked unique `fn_id` / `resolved_fn_id` indices so multiple `extern "C"` declarations targeting the same C symbol (such as `"malloc"` with different pointer return types) retain their own H types in LLVM codegen.

---

## [0.3.0] - 2026-12-06

### Breaking Change — `.hln` Source File Extension Cutover
- **Migrated H source files from `.hl` to `.hln` (legacy `.hl` support removed):**
  - The `.hl` extension collided across GitHub with HashLink, Hyperlambda, Hyprlang, HOL Light, and existing GitHub Linguist entries (originally misread as unoccupied). H now uses `.hln` exclusively across `hlc`, `hlfmt`, `hl-lsp`, `hlpkg`, `hlcheck`, `hlrun`, standard library modules, tests, editor integrations, and regenerated `bootstrap/hlc_seed.c`.
  - Earlier pre-`0.3.0` `.hl` releases are superseded by this cutover while retaining all `0.3.0` compiler, runtime, networking, TLS, and package-manager features.

### Added
- **DNS, Dual-Stack IPv4/IPv6, & Socket Timeouts (`std/net`):**
  - `net.resolve(host)` via OS `getaddrinfo` returning IPv4 and IPv6 literal addresses.
  - Dual-stack IPv4/IPv6 support across `tcp_listen`, `tcp_connect`, `udp_bind`, `udp_send_to`, and `local_port`.
  - Connection and stream/listener timeouts via `net.tcp_connect_timeout` and `set_timeout_ms` (`SO_RCVTIMEO` / `SO_SNDTIMEO`).
- **OS-Verified TLS 1.2/1.3 Client (`std/tls`, `runtime/hl_tls.c`):**
  - Outgoing client TLS (`tls.connect`, `tls.wrap_client`, and `tls.connect_insecure` for local testing; server-side TLS is not included in `0.3.0`).
  - POSIX backend dynamically loads system `libssl.so.3` / `libssl.so.1.1` / `libssl.dylib` via `dlopen` (zero `-lssl` build/link dependency) with system CA store verification, SNI, and `SSL_set1_host` X.509 SAN hostname verification.
  - Windows backend uses native Win32 Schannel (`secur32.lib`) against the Windows Root Certificate Store with SNI and TLS 1.3 post-handshake session-ticket (`SEC_I_RENEGOTIATE`) handling.
- **URL Parser, Binary-Safe HTTPS/1.1 Client, `gzip.compress`, & `.tar` Extractor (`std/url`, `std/http`, `std/compress/gzip`, `std/archive/tar`):**
  - `std/url` (`parse` and `resolve_redirect`) for `http://` and `https://` URLs including bracketed IPv6 authorities.
  - Binary-safe `HttpResponse.body_bytes`, `Transfer-Encoding: chunked` decoding, transparent `Content-Encoding: gzip` decompression, `301/302/303/307/308` redirect following (stripping `Authorization` across origin changes; HTTP/1.1 only, no HTTP/2), and `http.get` / `http.get_bytes` / `http.request_url` / `http.post_json_url`.
  - Pure-H `gzip.compress` / `gzip.decompress` helpers in `std/compress/gzip`.
  - Pure-H POSIX USTAR, PAX (`x`/`g` extended headers), and GNU `LongLink` `.tar` / `.tar.gz` reader and extractor (`std/archive/tar`) with path-traversal (`..`), absolute-path, and link-escape guards.
- **Decentralized SHA-256 Package Manager (`hlpkg`, `hlc`, & `hl-lsp`):**
  - Standalone zero-`libLLVM` `hlpkg` CLI with `hlpkg seed [name]`, `hlpkg pin <owner/repo@tag | https://... | ../path> [--name <alias>]`, `hlpkg sync [--locked] [--offline] [dir]`, and `hlpkg drop <name>`, plus `--locked` and `--offline` flags on `hlc build`, `hlc run`, and `hlc test`.
  - Local path dependencies (`mylib = "../mylib"`) remain offline and lockfile-free; remote GitHub/URL `.tar.gz` and `.zip` archives are pinned by 64-hex SHA-256 digest in `h.lock` and cached in `$H_PKG_CACHE` / `~/.cache/h/pkg` / `%LOCALAPPDATA%\h\pkg`.
  - Offline dependency resolution in `hl-lsp` for both local path and cached `h.lock` packages.

### Changed & Fixed
- **Inline Bounds/Slice Fast-Paths & Slab Arenas (`compiler/codegen.hl`, `runtime/hl_runtime.hl`):**
  - Normal builds now emit `alwaysinline` internal bounds-check, slice-check, and arena bump-allocation fast-paths matching `--no-gc`, calling into runtime helpers only on out-of-bounds panics or slab refills.
  - Upgraded `--no-gc` arenas from per-allocation `calloc` nodes to contiguous `HlArenaBlock` bump slabs.
- **Multi-Module & Generic Symbol Isolation (`compiler/ast.hl`, `compiler/typecheck.hl`, `compiler/c_emit.hl`, `compiler/main.hl`, `tools/hl_lsp.hl`):**
  - Disambiguated linker prefixes when multiple modules share a filename stem (such as `src/lib.hl`) and included resolved owner-module IDs in internal generic monomorphization keys so identically named types in separate modules never collide.

---

## [0.2.0] - 2026-12-06

### Added
- **Collector-Free `--no-gc` Mode & Native Library Targets:**
  - `--no-gc` flag (and `nogc = true` in `h.toml`) omitting `runtime/hl_gc.hl` across executables, `--shared` libraries (`.so`/`.dll`, plus `--def <file.def>` ordinal/data exports on Windows), and `--static-lib` archives (`.a`/`.lib`), plus `.s`/`.S` external assembly inputs.
- **Systems Layout, Cross-ABI `callconv`, Inline Assembly, & Atomics:**
  - `@[export]` / `@[export("name")]`, `extern` globals, `@[callconv("win64" | "sysv64" | "winapi" | "stdcall" | "vectorcall" | "c" | "naked")]`, and constant `.rodata` / `.data.rel.ro` struct/vtable folding.
  - C-ABI `union`, `@[packed]`, `@[align(N)]` (no C bitfields), `sizeof`, `alignof`, `offsetof`, `static_assert`, `bitcast`, `field_parent_ptr`, general `&expr` address-of, and `StructOrUnion.zero()`.
  - LLVM inline and module assembly (`asm`, `asm_intel`, `asm_pure`, `global_asm`, `naked`), hardware atomics and `SpinLock` (`std/sync`), `volatile_load`/`volatile_store`, and `@[thread_local]` globals (`--emit-c` covers only the compiler bootstrap subset).
- **Dynamic FFI, Hashing, & Compression (`std/ffi`, `std/hash/*`, `std/compress/*`):**
  - `@[nogc]` `std/ffi` (`dlopen` / `LoadLibraryA`), pure-H `crc32`, `adler32`, `sha1`, `sha256`, and pure-H `flate`, `gzip`, `bzip2`, and `zip` readers.

### Fixed
- Linux virtual filesystem reads (`/proc`, `/sys`) where `st_size == 0` in `hl_read_file`, and compile-time rejection of non-`nil` binary operators on nullable `T?` values.

---

## [0.1.0] - 2026-12-05

### Added
- Initial self-hosted release of the H compiler (`hlc`), C11 cold-start bootstrap snapshot (`bootstrap/hlc_seed.c`), conservative mark-and-sweep collector in H (`runtime/hl_gc.hl`), Linux and Windows x86_64 runtimes, core standard library (`std/`), formatter (`hlfmt`), language server (`hl-lsp`), C++ and .NET binding generators (`hl-bindgen-cpp`, `hl-bindgen-dotnet`), `hlcheck`, and `hlrun`.
