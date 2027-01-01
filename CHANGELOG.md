# Changelog

All notable changes to the H compiler (`hlc`), runtime, standard library, and developer tools are documented in this file and in [GitHub Releases](https://github.com/hlangdev/h-lang/releases).

## [Unreleased]

### Added
- **`std/fs` Exclusive No-Follow File & Mode Helpers (`runtime/hl_os.c`, `runtime/hl_os_win32.c`, `std/fs.hln`):**
  - Added `open_flag_nofollow` (`O_NOFOLLOW` on POSIX; `FILE_FLAG_OPEN_REPARSE_POINT`, `FILE_READ_ATTRIBUTES`, and handle reparse checks on Win32), `fs.mkdir_mode`, `fs.open_create_new`, and `fs.write_file_new`.
- **`hlfmt` Standard Input Support (`tools/hlfmt.hln`, `man/man1/hlfmt.1`, `scripts/test-all.sh`):**
  - Added `hlfmt -` and `hlfmt --check -` to read H source from standard input, rejecting `--write -`, duplicate `-`, and mixed file arguments, with a regression test in `scripts/test-all.sh` (closes #6).
- **Parser Edge-Case Coverage (`tests/stdlib_parsers_edge_test.hln`):**
  - Added regression tests covering CSV record endings, nested TOML arrays, and Base64 tail padding (#23, closes #19).

### Fixed
- **`std/http` Strict `Transfer-Encoding` Validation (`std/http.hln`, `tests/http_te_strict_test.hln`):**
  - Added strict RFC 9110 OWS trimming (`http_trim_ows`) and rejected any unsupported `Transfer-Encoding` coding token other than `chunked` in `http_te_parse_final_chunked` across client, server, single-header, multi-header, and 1xx paths, with regression tests (closes #50).
- **`hlproj_core` Receiver-Aware Field & Method Rename (`tools/hlproj_core.hln`, `tests/hlproj_receiver_rename_test.hln`):**
  - Resolved receiver types via non-mutating `TypeChecker` lockstep analysis plus AST fallback for unvisited subtrees and generic templates before rewriting `.field`, `field_assign`, `.method`, `offsetof`, and `field_parent_ptr` nodes, keeping unrelated types intact while keeping `hlproj` and `hl-lsp` zero-LLVM/zero-`libgc` (closes #45).
- **`hlfmt_core` Unified Indent Stack & Multi-Closer Alignment (`tools/hlfmt_core.hln`, `tests/hlfmt_multiline_indent_test.hln`):**
  - Replaced separate `indent`/`paren_depth` counters with a unified `IndentFrame` stack so `do..end` inside multiline calls does not double-indent, lines starting with multiple closing delimiters (`)]`, `})]`) align accurately, multiline `@[cfg(...)]` closing into declarations opens blocks properly, and formatting remains idempotent across H and HV sources (closes #40).
- **Integer Literal Narrowing Range Validation (`compiler/{parser,typecheck,codegen,c_emit}.hln`, `tests/int_literal_range_test.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Validated integer literal and negated integer literal ranges against `I8`..`I64`, `U8`..`U64`, target-width `Isize`/`Usize`, and enum discriminants instead of silently truncating out-of-range values, while preserving signed minimums, high `U64` explicit `.to_*` casts, `U64` binary operator overloads, and UB-free C11/header emission for float and optional-min coercions (closes #29).
- **`SlabPool[T]` Over-Alignment & Overflow Guards (`std/nogc_collections.hln`, `tests/arena_and_nogc_collections_test.hln`):**
  - Preserved the raw backing slice in `SlabChunk` for `Heap.free_slice`, reserved `alignof[T]() - 1` padding when `T` needs stricter alignment than pointer size, guarded chunk-size and slot-rounding arithmetic against `Usize` overflow, and added `@[align(32)]`/`@[align(64)]` regression coverage (closes #52).
- **`std/json` `F64` Precision & `DBL_MAX` Scaling (`std/json.hln`, `tests/json_number_precision_test.hln`):**
  - Replaced repeated-`F64` `pow10_f64` scaling with 128-bit normalized fixed-point scaling plus an exact base-`2^32` midpoint fallback for ambiguous intervals, preserving `-0.0` and RFC 8259 syntax checks, with bit-exact regression coverage for `DBL_MAX`, `DBL_MIN`, subnormals, powers of 10, and midpoints (closes #48).
- **`hl-lsp` HV Diagnostics Temp-File Hardening (`tools/hl_lsp.hln`, `tests/lsp_hv_temp_security_test.hln`):**
  - Replaced the predictable PID-only temp path in `publish_hv_diagnostics` with a per-run CSPRNG `0700` temp directory, exclusive `0600` `fs.write_file_new` writes, `defer` cleanup, and warning diagnostics on temp/write failures (closes #42).
- **POSIX Crash Handler Async-Signal Safety (`runtime/hl_stacktrace.h`, `scripts/test-all.sh`):**
  - Pre-resolved `_Unwind_Backtrace`, `_Unwind_GetIP`, and `HL_BACKTRACE_ADDR2LINE` once in `hl_st_install_crash_handler()` so POSIX crash signal handlers never invoke async-signal-unsafe `dlopen`, `dlsym`, or `getenv`, waited on concurrent non-signal init, and added `-Wl,--wrap` signal-handler regression tests (closes #34).
- **`std/args` Negative Option Values & `hlcheck` Missing-Argument Reporting (`std/args.hln`, `apps/hlcheck/main.hln`, `tests/stdlib_full_test.hln`, `scripts/test-all.sh`):**
  - Accepted negative numeric values for registered short and long options, kept a following flag or `--` available to the parser, added `first_missing_value()`, and reported missing option values in `hlcheck` with exit status 2 (#61, closes #57).
- **`std/csv` Headerless `stringify_doc` Leading Blank Line (`std/csv.hln`, `tests/stdlib_parsers_edge_test.hln`):**
  - Omitted the leading blank header line in `csv.stringify_doc` when `headers` is empty while keeping the configured delimiter (closes #58).
- **C Backend `for .. in` Over `StaticArray[T, N]` (`compiler/c_emit.hln`, `scripts/test-all.sh`, `bootstrap/hlc_seed*.c.gz`):**
  - Added `StaticArray[T, N]` iteration support to `--backend c` / `--emit-c` (matching `SPEC.md` and LLVM snapshot semantics by copying the array into a local C temp and indexing `.data[idx]` with `arr_len`), closing #27.
  - Added regression coverage for mutation snapshot semantics, nested `StaticArray` loops, and single evaluation of rvalue helper calls across `-O0`/`-O2` `--no-gc` and `-O2` GC runs.
- **Embedded NUL Handling in Fuzz Entry Point (`tests/fuzz/driver.c`, `tests/fuzz/hlc_fuzz.hln`, `tests/fuzz_entry_test.hln`):**
  - Handled embedded NUL bytes safely in the front-end fuzz harness and added `tests/fuzz_entry_test.hln` (#24, closes #8).

### Changed
- **Benchmark Docs & Wiki Refresh (`README.md`, `wiki/`, `.github/workflows/{ci,ci-macos}.yml`):**
  - Removed static `BENCHMARKS.md`, `wiki/Benchmarks.md`, and `assets/benchmarks/*.png` in favor of `langbench.org`, and refreshed the compiler architecture and tooling wiki pages.
- **Workflow Permissions (`.github/workflows/{ci,ci-freebsd,ci-macos,fuzz-nightly,release}.yml`):**
  - Set least-privilege `permissions: { contents: read }` across all five workflows.
- **Documentation (`SPEC.md`, `CONTRIBUTING.md`, `README.md`):**
  - Clarified LLVM backend version, linker, and `NO_LLVM` wording in `SPEC.md`, noted local build/test expectations for pull requests in `CONTRIBUTING.md`, and updated the warning, foreign interop, and Windows MSI notes in `README.md`.

## [0.5.6] - 2026-12-31

> **Security & Guidance Disclaimer:** This release keeps only pure-H integrity/checksum modules in `std/hash/` (`crc32`, `adler32`, legacy `sha1`, `sha256`, `sha384`, `sha512`, `sha3`) and delegates all asymmetric, certificate-signing, and TLS cryptography to the host system OpenSSL 3+ runtime (`libcrypto` / `libssl` on POSIX; `libcrypto-3-x64.dll` for certificates and Schannel for TLS on Windows). **H remains pre-1.0 software and has not been independently audited or FIPS 140-3 validated.** Do not rely on custom code for critical production secrets; for application cryptography use `hllibs/hl_openssl` (dynamic OpenSSL 3+ `libcrypto` `EVP_*` wrapper).

### Changed
- **Removed Custom Asymmetric/AEAD/ECC/PQC Crypto & Switched to OpenSSL 3+ `libcrypto` (`runtime/hl_tls.c`, `compiler/{cert_crypto,cert,mcp,main}.hln`, `scripts/{release_sign.hln,install.sh,test-all.sh}`, `tests/{cert_test,hash_ext_test}.hln`, `SECURITY.md`, `THIRD_PARTY_NOTICES.txt`, `wiki/`):**
  - Deleted `std/crypto/` (`aes256_gcm.hln`, `ml_kem_1024.hln`, `ml_dsa_87.hln`, `lms.hln`, `p384.hln`), `compiler/ed25519.hln`, `tests/cnsa2_primitives_test.hln`, and `tests/pqc_openssl_interop.sh`, leaving only pure-H integrity/checksum modules under `std/hash/` (vectors preserved in `tests/hash_ext_test.hln`).
  - Added dynamic OpenSSL 3+ `libcrypto` (`EVP_*`) helpers (`hl_ossl_available`, `hl_ossl_has_mldsa87`, `hl_ossl_rand_bytes`, `hl_ossl_ct_eq`, `hl_ossl_ed25519_*`, and OpenSSL 3.5+ `hl_ossl_mldsa87_*`) inside `runtime/hl_tls.c` (`dlopen` on POSIX, `LoadLibraryA` on Win32, zero `-lcrypto` link flag).
  - Replaced `compiler/ed25519.hln` with pure-hex + `hl_ossl_*` wrapper `compiler/cert_crypto.hln`, updated `compiler/cert.hln`, `compiler/mcp.hln`, `compiler/main.hln`, and `scripts/release_sign.hln` (OpenSSL 3.5+ ML-DSA-87 + `std/hash/{sha384,sha512}`), removed `std/crypto` installation from `scripts/install.sh`, and regenerated `bootstrap/hlc_seed*.c.gz`.
  - Verified `tests/cert_test.hln` (RFC 8032 Ed25519 vectors + ML-DSA-87 proof certs) and `scripts/release_sign.hln` live against OpenSSL 3.5.10.

### Fixed
- **Windows MSI Smoke Test (`.github/workflows/build-windows-msi.yml`):**
  - Fixed PowerShell `"${zipName}:"` string interpolation and added `ilammy/msvc-dev-cmd@v1` (`arch: x64`) before the MSI smoke test so MSVC `link.exe` precedes Git Bash's GNU `link.exe`.
- **Windows TLS Duplicate Definitions (`runtime/hl_tls.c`):**
  - Removed stray duplicate OpenSSL `hl_tls_connect` / `hl_tls_info` definitions inside the `#ifdef _WIN32` block that broke MSVC builds.
- **Parser Nesting Limits, `StaticArray` Size Guard & Constant Div/Mod-by-Zero Checks (`compiler/{parser,typecheck}.hln`, `tests/parser_limits_and_const_checks_test.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Added a `512`-level recursion-depth guard (`max_parse_depth`) across `parse_type`, `parse_stmt`, `parse_expr`, and `parse_unary` so deeply nested input emits a parse error instead of crashing with a stack overflow (`SIGSEGV`).
  - Added a `1 GiB` maximum-size and overflow check for `StaticArray[T, N]` in `compiler/typecheck.hln` (rejecting inputs like `StaticArray[I32, 999999999999]` without risking recursive struct cycles).
  - Added short-circuit-aware compile-time checks rejecting division or modulo by zero in top-level `const` initializers while preserving `false and (1 / 0 == 0)` and `true or (1 % 0 == 0)`.

### Added
- **Typo Suggestions in Diagnostics (`compiler/{diag,typecheck}.hln`, `tests/diag_suggest_and_lsp_fmt_test.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Added Levenshtein `diag_edit_distance` and `diag_best_suggestion` helpers in `compiler/diag.hln` and wired `= help: did you mean '...'?` suggestions for undefined variables, functions, `&` function references, and module members in `compiler/typecheck.hln` (preserving existing keyword hints).
- **`hl-lsp` Document Formatting & Zero-Dependency VS Code Client (`tools/{hlfmt_core,hlfmt,hl_lsp}.hln`, `editors/vscode/{extension.js,package.json,README.md}`, `editors/README.md`):**
  - Factored the pure formatter engine into `tools/hlfmt_core.hln` (keeping `hlfmt.format_source` and `hlfmt.has_trailing_backslash` re-exported in `tools/hlfmt.hln`) and added `documentFormattingProvider` / `textDocument/formatting` to `hl-lsp`.
  - Added a zero-dependency Node.js stdio `hl-lsp` client in `editors/vscode/extension.js` wired into `package.json` (`diagnostics`, `hover`, `definition`, `completion`, `documentSymbol`, `formatting`, `selectionRange`, `codeAction`, and `h.projectional*` commands — no `npm install` required).
- **Nightly Fuzzing & Weekly FreeBSD CI (`.github/workflows/{fuzz-nightly,ci-freebsd}.yml`, `scripts/fuzz-ci.sh`, `tests/fuzz/`):**
  - Added a self-contained single-module front-end `libFuzzer` + `ASan` + `UBSan` harness (`tests/fuzz/{hlc_fuzz.hln,driver.c,corpus/basic.hln}` + `scripts/fuzz-ci.sh` copying seeds into a temp directory so the working tree stays clean) run nightly by `.github/workflows/fuzz-nightly.yml`.
  - Added a scheduled weekly FreeBSD 14.2 VM workflow (`.github/workflows/ci-freebsd.yml`) running `gmake bootstrap`, `hlc test`, and `examples/hello.hln`.
- **TTY-Aware Compilation Progress Bar (`runtime/hl_runtime.h`, `runtime/hl_os.c`, `runtime/hl_os_win32.c`, `compiler/{os,codegen,main}.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Added `hl_os_is_tty` in the POSIX and Win32 OS shims and a single-line ASCII progress bar on `stderr` across `parse`, `check`, `codegen`, `verify`, `opt`, `emit obj`, `emit c`/`cc`, `cached`, `interop`, `archive`, and `link` stages for builds and `hlc test` (rate-limited, cleared cleanly before diagnostics or program execution, and automatically disabled on non-TTY stderr, `CI`, or `TERM=dumb`; override with `HL_NO_PROGRESS=1` or `HL_PROGRESS=1`).
- **Post-Quantum Cryptography & CNSA 2.0 Compliance Suite (`std/hash/{sha384,sha512,sha3}.hln`, `std/crypto/{aes256_gcm,ml_kem_1024,ml_dsa_87,lms,p384}.hln`, `runtime/hl_tls.c`, `std/tls.hln`, `compiler/{cert,main}.hln`, `scripts/{release_sign.hln,sign-release.sh,package-*.sh,install.sh}`, `tests/{cnsa2_primitives_test,cert_test}.hln`):**
  - *Guidance Note:* Implemented in response to the December 2026 NSA/CISA/ODNI/ONCD/NIST post-quantum cryptography joint statement and NSA CNSA 2.0 transition guidance.
  - Added from-scratch pure-H `@[nogc]` CNSA 2.0 cryptographic primitives (cross-verified byte-for-byte against OpenSSL 3.5.10 and NIST test vectors):
    - `std/hash/sha384` and `std/hash/sha512` (FIPS 180-4 SHA-384, SHA-512, HMAC-SHA-384, HMAC-SHA-512) and `std/hash/sha3` (FIPS 202 Keccak-f[1600], SHA3-256/384/512, streaming SHAKE128/SHAKE256).
    - `std/crypto/aes256_gcm` (FIPS 197 AES-256 + NIST SP 800-38D GCM AEAD with constant-time tag verification and output zeroing on failure).
    - `std/crypto/ml_kem_1024` (FIPS 203 ML-KEM-1024 key encapsulation with §7.2 encapsulation key validation and §7.3 implicit rejection).
    - `std/crypto/ml_dsa_87` (FIPS 204 ML-DSA-87 digital signatures, 2592B public key / 4627B signature).
    - `std/crypto/lms` (NIST SP 800-208 / RFC 8554 stateful hash-based LMS SHA-256/192 `LMS_SHA256_M24_H5..H25` + `LMOTS_SHA256_N24_W8` and M32 variants).
    - `std/crypto/p384` (FIPS 186-5 ECDSA P-384 / `secp384r1` with SHA-384 `ES384`, supporting ASN.1 DER and raw 96-byte signatures).
  - Added CNSA 2.0 TLS 1.3 profiles (`TlsProfile.default`, `TlsProfile.cnsa2`, `TlsProfile.cnsa2_strict`, `tls.connect_with_profile`, `tls.wrap_client_with_profile`, `TlsStream.info()`, and `HL_TLS_PROFILE` env support) in `runtime/hl_tls.c` and `std/tls.hln`, negotiating TLS 1.3 with `TLS_AES_256_GCM_SHA384`, `MLKEM1024:SecP384r1MLKEM1024`, and `mldsa87:ecdsa_secp384r1_sha384:ecdsa_secp521r1_sha512` on OpenSSL 3.5+ (and `SP_PROT_TLS1_3_CLIENT` on Windows Schannel) while rejecting TLS 1.2 and legacy suites under strict mode.
  - Extended `hlc` proof certificates (`compiler/cert.hln`, `compiler/main.hln`) with FIPS 204 ML-DSA-87 + SHA-384 signing (`hlc cert-keygen --cert-alg ml-dsa-87`, automatic `mldsa87:` key detection in `hlc --emit-cert`, and `hlc verify-cert --require-cnsa2` / `HLC_REQUIRE_CNSA2=1` rejecting unsigned and legacy Ed25519 certificates).
  - Added pure-H CNSA 2.0 release signing and verification tooling (`scripts/release_sign.hln`, `scripts/sign-release.sh`) supporting SHA-384/SHA-512 digests and detached ML-DSA-87 / LMS signatures, updated Unix packaging scripts to emit `SHA384SUMS` and `SHA512SUMS` alongside `SHA256SUMS`, updated `scripts/install.sh` to install `std/crypto/`, marked `std/hash/sha1.hln` as legacy/non-cryptographic in its header comment, and regenerated bootstrap seeds (`bootstrap/hlc_seed*.c.gz`).
- Added a compact TTY-only crimson H banner (`#E62429`) to `scripts/install.sh` (suppressed when stdout is not a terminal or when `NO_COLOR` is set).

### Changed
- **Constant-Time Hardening, C-Backend Volatile Ops & Interop Verification (`std/crypto/{ml_kem_1024,ml_dsa_87,aes256_gcm,p384}.hln`, `compiler/c_emit.hln`, `tests/{cnsa2_primitives_test.hln,pqc_openssl_interop.sh}`, `scripts/test-all.sh`, `THIRD_PARTY_NOTICES.txt`, `SECURITY.md`):**
  - Replaced secret-path divisions, `%`, and branches in `ml_kem_1024.hln` (Barrett reduction/division mod 3329), `ml_dsa_87.hln` (Montgomery multiplication and Barrett reduction mod 8380417, branchless `center_q`/`abs_i32`/`decompose`/`make_hint`/`use_hint`, and non-early-exit norm/hint checks in `sign_internal`), and `p384.hln` (branchless carry/borrow, `mod_add`/`mod_sub`/`mont_mul`, constant-time `mont_pow`, complete branchless `jac_double`/`jac_add`, and Montgomery ladder `jac_scalar_mul`).
  - Replaced the 256-byte AES S-box lookup table in `aes256_gcm.hln` with an algebraic constant-time GF(2^8) inverse (`x^254`) and affine transform (zero secret-indexed table lookups), and added `volatile_store` zeroization of sensitive scratch buffers across all four modules.
  - Added `volatile_load` and `volatile_store` emission for `Ptr[T]` in `compiler/c_emit.hln` so `std/crypto/` zeroization compiles cleanly under both LLVM and `--backend c` / `NO_LLVM=1` (regenerated `bootstrap/hlc_seed*.c.gz`).
  - Added `tests/pqc_openssl_interop.sh` (bidirectional OpenSSL 3.5+ checks for ML-DSA-87, ML-KEM-1024, and P-384 ES384, gracefully skipping algorithms absent on the host OpenSSL) wired into `scripts/test-all.sh`, plus the FIPS 197 Appendix C.3 AES-256 block vector in `tests/cnsa2_primitives_test.hln`.
  - Documented pure-H cryptography provenance in `THIRD_PARTY_NOTICES.txt` and added non-FIPS/audit/side-channel/TLS scope notes to `SECURITY.md`.
- **LLVM Codegen Optimizations (`compiler/codegen.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Lowered `if` and `while` conditions containing short-circuit `and`, `or`, and `!` directly through `emit_cond_br` instead of funneling through `alloca i1` / `phi i1` (eliminating `freeze i1` in optimized loops while preserving flow-narrowing snapshots and `assign_gen` mutation checks).
  - Lowered small constant-size `Heap.alloc[T]()` calls under `--no-gc` (guarded strictly by `@no_gc_mode`, `!@freestanding_mode`, `!@mem_profile_mode`, `1 <= sizeof(T) <= 256`, and `align <= 16` on 64-bit / `<= 8` on 32-bit) to inline `malloc` + cold `noreturn` `abort()` + `llvm.memset(..., 0)`, allowing LLVM dead-store elimination to drop redundant zeroing when all fields are immediately overwritten while keeping zero-initialization intact otherwise (`Heap.alloc_slice[T]` remains on `calloc`).
  - Regenerated compressed cold-start bootstrap seeds (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`).

## [0.5.5] - 2026-12-30

### Added
- **String, Map, and `@[nogc]` Pool Helpers (`std/str.hln`, `std/map.hln`, `std/nogc_collections.hln`, `tests/str_map_helpers_test.hln`, `tests/arena_and_nogc_collections_test.hln`):**
  - Added `@[nogc] str.cmp(a: String, b: String) -> I32` for lexicographical byte ordering across strings.
  - Added `get_or_put` on `StrIntMap` and `StrKeyMap[V]` to insert a default entry on miss and return the stored value in a single lookup path.
  - Added `@[cfg(not(freestanding))]` `SlabPool[T]` (`SlabChunk`, `slab_pool_init[T](initial_chunk_cap: Usize = 256)`) with an intrusive O(1) free-list, geometric bump slabs, and leak-free `deinit()` for `@[nogc]` node-heavy workloads.
  - Added unit tests covering `str.cmp`, `get_or_put`, and `SlabPool[T]` allocation, reuse, growth, and cleanup.
- **Compiler-Integrated `.hpp`/`.h` and `.v` Imports (`compiler/{interop_str,interop_cpp,interop_v,interop_build,loader,manifest,main}.hln`, `tools/{hl_lsp,hl_bindgen_cpp,hl_bindgen_v}.hln`, `scripts/test-all.sh`, `bootstrap/hlc_seed*.c.gz`):**
  - Factored the pure-H C/C++ header and V source parsers/binding generators out of `tools/hl_bindgen_cpp.hln` and `tools/hl_bindgen_v.hln` into self-contained `compiler/interop_cpp.hln`, `compiler/interop_v.hln`, and `compiler/interop_str.hln` modules (keeping `tools/hl_bindgen_cpp.hln` and `tools/hl_bindgen_v.hln` as thin CLI wrappers with full flag backwards compatibility and zero `std/` or `libclang` dependencies in `compiler/`).
  - Enabled direct `import "header.hpp" as mod` (also `.hh`, `.hxx`, `.h`) and `import "module.v" as mod` in `compiler/loader.hln` and `tools/hl_lsp.hln` using H's existing `import` syntax (zero grammar or `SPEC.md` changes), synthesizing typed H modules in memory for compile-time checking, hover, and dot-completion.
  - Added content-addressed automatic glue compilation and linking in `compiler/interop_build.hln` and `compiler/main.hln` (for `hlc build`, `hlc run`, `hlc test`, and direct compilation): compiles collision-free prefixed C++ glue objects (`hlcpp_<hash>_*`) and combines multiple imported `.v` modules into a single V glue object (`-gc none -d no_segfault_handler` by default, zero duplicate V runtime symbols).
  - Added optional `[interop]` section in `h.toml` (`cxx`, `cpp_std`, `cpp_include`, `cpp_sources`, `cpp_flags`, `cpp_templates`, `auto_sibling_cpp`, `v_bin`, `v_gc`, `v_flags`).
  - Regenerated compressed cold-start bootstrap seeds (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`).

### Fixed
- **Interop Cache Isolation, V Module Validation, and `h.toml` Scoping (`compiler/{interop_build,main}.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Resolved the default interop glue cache via `LOCALAPPDATA\h\interop` (Windows), `XDG_CACHE_HOME/h/interop`, or `~/.cache/h/interop` (with a PID-scoped temp fallback) instead of shared `/tmp/hl_interop_cache`, and checked `os.mkdir_all` return values.
  - Validated multi-module V staging directory names against `[A-Za-z_][A-Za-z0-9_]*` before creating directories, and linked `-lgc` for opt-in non-MSVC `v_gc = "boehm"`.
  - Restricted cwd `h.toml` fallback loading via `path_is_under_dir` so standalone files outside cwd do not inherit unrelated `[interop]` settings, and reported manifest parse errors instead of ignoring them.

## [0.5.4] - 2026-12-28

### Added
- **Expanded `hlpkg` Shorthands (`compiler/pkg.hln`, `wiki/Home.md`, `wiki/Tooling-and-LSP.md`):**
  - Added built-in `hllibs` package shorthands in `pk_resolve_hllib_spec` for `hl_prism`, `hlqlora`, `hl_math_big`, `hl_diff`, `hl_cron`, `hl_glob`, `hl_prop`, `hl_metrics`, `hl_mime`, `hl_svg`, `hl_pdf`, `hl_auth`, `hl_dns`, and `hl_pg` (with hyphenated aliases where applicable), covering all 45 packages in `hlangdev/hllibs`.
  - Updated `wiki/Home.md` and `wiki/Tooling-and-LSP.md` package counts and listings from 32 to 45.

### Fixed
- **LLVM `-O2` Large-Aggregate Compile-Time Blowup, `main()` Signature Validation, and `-O3` Nested-Loop Spill (`compiler/{codegen,typecheck,c_emit}.hln`, `runtime/{hl_runtime.h,hl_runtime.hln}`, `tests/issue3_regression_test.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Emitted `llvm.memcpy` instead of first-class aggregate `load`/`store` for indirect/`byval` parameter prologues and addressable call arguments, added read-only `emit_place_addr` for immutable `StaticArray` indexing (eliminating `%satmp` whole-array copies on `@field[i]` reads), and lowered `emit_store_zero_mem`'s `llvm.memset` threshold to `> 64` bytes, fixing LLVM `-O2` `SROA`/`InstCombine` stalls on large struct/array code such as `corbel`'s `blake3.hln` + `abi_test.hln` (`>20s` timeout reduced to `0.26s`).
  - Added entry-point `main` signature validation in `compiler/typecheck.hln`, rejecting parameterized or variadic `main` definitions and non-`Void`/non-`Bool`/non-integer return types (`String`, `F64`, aggregates, etc.) before LLVM or C codegen.
  - Marked non-trivial nested-loop functions (`loop_depth >= 2` and `>= 12` statements) `noinline` alongside `hide_fns` in `compiler/codegen.hln` so `-O3` no longer over-inlines kernels such as `02_nbody`'s `advance` into register-spilling unrolled loops (`925.4 ms` reduced to `753.6 ms` at `-O3 --no-gc`), and padded `HlArenaBlock` to 16-byte alignment across the runtime and both backends.
  - Added regression tests in `tests/issue3_regression_test.hln` and regenerated compressed bootstrap seeds (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`).
- **C Backend Standard Library Prototype Collisions & `StaticArray` Indexing (`compiler/c_emit.hln`, `tests/c_backend_hv_tools_test.hln`, `bootstrap/hlc_seed*.c.gz`):**
  - Expanded `ce_is_header_extern` to cover `atexit` (used by `runtime/hl_runtime.hln`) and the remaining standard C11 functions declared by `<stdio.h>`, `<stdlib.h>`, `<string.h>`, and `<math.h>` (guarded by `!@freestanding_mode`) so `--backend c` and `--emit-c` do not emit conflicting prototypes after those headers on strict compilers such as GCC 14.
  - Added `ce_is_addressable_place` in `compiler/c_emit.hln` so addressable `StaticArray[T, N]` reads index through a `const T *_ix_ptr` pointer instead of copying the entire array by value into `_ix_base`, and guarded `.as_slice` to avoid double-evaluating side-effecting expressions (`06_sha256`: `3,176.62 ms` -> `299.41 ms`; `15_regex_nfa`: `1,208.79 ms` -> `296.51 ms` at `--backend c --no-gc -O3`).
  - Added regression tests `test_c_backend_skips_libc_header_redecl` and `test_c_backend_static_array_ptr_index_no_copy_and_atexit` in `tests/c_backend_hv_tools_test.hln` and regenerated compressed bootstrap seeds (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`).
- **Duplicate Indirect Method Receiver Evaluation & OS-Aware LLVM Hints (`compiler/codegen.hln`, `scripts/{bootstrap,build-self}.sh`, `tests/codegen_bugfix_test.hln`, `wiki/`, `packaging/debian/README.source`, `bootstrap/hlc_seed*.c.gz`):**
  - Collapsed the duplicate read-only `emit_place_addr` dispatch branch for indirect/`byval` struct methods in `compiler/codegen.hln` into a single path and added regression test `test_large_struct_const_method_no_double_eval` in `tests/codegen_bugfix_test.hln`.
  - Updated `LLVM_MISSING_LIB` and `LLVM_TOO_OLD` diagnostics in `scripts/bootstrap.sh` and `scripts/build-self.sh` for Linux, macOS, and FreeBSD, restored LLVM 14 prefix probes so LLVM-14-only hosts report the version-floor message cleanly, updated stale `LLVM 14+` references in `wiki/` to `LLVM 15+`, and documented `bootstrap/hlc_seed_nollvm.c.gz` in `packaging/debian/README.source`.
- **Debian 12 & Ubuntu Compilation, Packaging, and LLVM 15–17 Compatibility (`compiler/{llvm_c,codegen}.hln`, `scripts/{bootstrap,build-self,test-all,build-deb,package-*,generate-sbom}.sh`, `packaging/debian/`, `.github/workflows/{ci,release}.yml`, `bootstrap/hlc_seed*.c.gz`):**
  - Raised the LLVM backend minimum from LLVM 14 to LLVM 15+ across bootstrap, self-host, test, packaging, SBOM, and CI scripts (LLVM 14 lacks `LLVMAddAlias2` and C-API `LLVMContextSetOpaquePointers`, causing link and typed-pointer failures on Debian 12 and Ubuntu 22.04 defaults), falling back cleanly to `NO_LLVM=1` when only LLVM 14 or runtime-only `llvm-config` without `libLLVM-*.so` is present.
  - Verified linkable `libLLVM` availability per `llvm-config` candidate (preferring multiarch `/usr/lib/{x86_64,aarch64}-linux-gnu/libLLVM-<ver>.so` without redundant rpath when `LLVM_RPATH` is unset, removing the now-obsolete `01-ubuntu-system-llvm-no-rpath.patch` quilt patch) and checked `libLLVMCore.a` before static LLVM packaging.
  - Checked `LLVMIntrinsicIsOverloaded` in `Codegen.emit_intrinsic_decl` so non-overloaded `llvm.va_start`/`llvm.va_end`/`llvm.va_copy` intrinsics compile cleanly on LLVM 15–17 as well as LLVM 18–23.
  - Updated `packaging/debian/control` `Build-Depends` to put `llvm-dev (>= 1:15)` first (with `scripts/build-deb.sh` pinning `llvm-15-dev` for `bookworm` and `jammy` and supporting `--llvm-dep`) so `sbuild` and Launchpad PPA resolvers no longer fail on unavailable `llvm-23-dev`.
  - Added a `linux-compat` CI matrix covering `debian:bookworm` (`llvm-15-dev`), `ubuntu:22.04` (`llvm-15-dev`), and `ubuntu:24.04` (`llvm-18-dev`) plus `NO_LLVM=1` / LLVM 14 fallback verification, and moved portable Linux `release.yml` packaging jobs into `ubuntu:22.04` containers for glibc 2.35+ compatibility on Debian 12 and Ubuntu 22.04+.
  - Regenerated compressed cold-start seeds (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`).

## [0.5.3] - 2026-12-24

### Added
- **WebAssembly (`wasm32-unknown-unknown`) Target (`compiler/{llvm_c,ast,codegen,main}.hln`, `scripts/package-*.sh`, `tests/codegen_opt_driver_test.hln`):**
  - Registered LLVM WebAssembly target initialization, added `wasm32`/`wasm64`/`wasi` triple and `cfg(arch)` parsing, implemented WebAssembly Basic C ABI single-field aggregate unwrapping (`struct`, 1-field `union`, and 1-element `StaticArray` wrapping a single same-sized scalar/pointer/`Simd` leaf passed directly by value, with multi-field and over-aligned aggregates lowered via `sret`/`byval`), set `wasm-export-name` attributes on `@[export]` functions, and wired freestanding `wasm-ld` linking (`--no-entry --export-dynamic --gc-sections --allow-undefined --strip-debug`) with implicit `--no-gc --freestanding` (applied before `h.toml` manifest memory checks), `.wasm` output suffixes, no `-fPIC` on `--backend c`, and explicit rejection of `hlc run` on WebAssembly targets.

### Changed
- **Lower Binary Startup Overhead and RSS (`runtime/{hl_stacktrace.h,hl_nogc_rt.c}`, `compiler/main.hln`, `scripts/{build-self,bootstrap}.sh`, `bootstrap/hlc_seed*.c.gz`):**
  - Lazy-loaded `_Unwind_Backtrace` and `_Unwind_GetIP` via `dlsym`/`dlopen("libgcc_s.so.1")` on Linux/FreeBSD (avoiding eager `libgcc_s.so.1` `DT_NEEDED` loading at process startup), deferred `addr2line` lookup until a crash/panic actually formats a trace, replaced the eager `__attribute__((constructor))` memory-profile check in `hl_nogc_rt.c` with lazy initialization on allocator/profile entry points, and enabled `-ffunction-sections -fdata-sections` with `-Wl,--as-needed` and `-Wl,--gc-sections` (limiting `-rdynamic` to `-g` builds).
- **Compressed Cold-Start Bootstrap Seeds (`bootstrap/hlc_seed*.c.gz`, `Makefile`, `scripts/{bootstrap,test-all}.sh`, `.gitattributes`):**
  - Stored the deterministic C11 bootstrap snapshots as gzipped archives (`gzip -n -9`) and decompressed them on the fly during `make bootstrap` and `make test`, cutting tracked seed size by ~90% and keeping git commit diff stats focused on `.hln` source changes.

### Fixed
- **macOS 26 `LC_UUID` & `NO_LLVM=1` Bootstrap Compatibility (`compiler/main.hln`, `scripts/{bootstrap,build-self,package-macos}.sh`, `bootstrap/hlc_seed*.c.gz`):**
  - Removed `-Wl,-no_uuid` from macOS link invocations so compiled executables include the `LC_UUID` load command required by macOS 26 `dyld`, and built Stage 2 `NO_LLVM=1` Darwin compilers under a matching `hlc` basename while comparing emitted compiler objects so ad-hoc Mach-O code signatures do not break fixed-point verification.
- **Deterministic Static Archives, Windows Path Hygiene & Release Scanning (`runtime/{hl_runtime.h,hl_os.c,hl_os_win32.c}`, `compiler/{os,main}.hln`, `.github/workflows/release.yml`):**
  - Added `hl_spawn_argv_dir` / `os.run_argv_dir`, versioned `llvm-lib` and `llvm-ar` (`23`..`14`) probes, and temporary staging directories in `build_static_archive` so `.a` and Windows COFF `.lib` archives record bare deterministic member names without leaking temporary `.obj`/`.o` paths.
  - Passed `/PDBALTPATH:%_PDB%` on MSVC/`lld-link` `-g` links, passed `-ffile-prefix-map` on `--backend c -g` compiles, cleaned up `.lib`/`.exp`/`.pdb`/`.ilk` siblings after temporary Windows `hlc run` and `hlc test` executables, and added a Windows `.zip` secret/IP/path scan step in `release.yml`.
- **`@[used]` Linker Garbage-Collection Retention (`compiler/{codegen,c_emit}.hln`, `scripts/test-all.sh`):**
  - Switched LLVM `@[used]` metadata from `llvm.compiler.used` to `llvm.used` and emitted `__attribute__((used, retain))` (falling back to `__attribute__((used))`) plus `__attribute__((section(...)))` in `--backend c` so unreferenced `@[used]` globals and functions survive `-Wl,--gc-sections` and `wasm-ld --gc-sections`.
- **Compiler, Proof Certificate, Package Archive, Stdlib & Tooling Fixes (`compiler/{cert,pkg_archive,typecheck,codegen}.hln`, `std/{map,nogc_collections,archive/tar}.hln`, `tools/{hlfmt,hl_bindgen_cpp,hl_bindgen_v}.hln`, `tests/release_053_fixes_test.hln`):**
  - Verified in `verify_proof_certificate` that replayed module counts, canonical paths, and SHA-256 digests match `source_merkle.modules`.
  - Skipped POSIX symlink entries when extracting ZIP archives and treated 0-byte trailing-slash v7 tar (`typeflag == '0'`) entries as directories in `compiler/pkg_archive.hln`; stripped trailing slashes from `base_dir` before checking destination symlinks in `std/archive/tar.hln`.
  - Popped block-scoped `@reg_locals` entries on block exit in `TypeChecker.reg_check_stmt_list_impl` so `with_arena` region tags do not leak into sibling branches.
  - Short-circuited constant `and`/`or` evaluation in `TypeChecker` and `Codegen`, and aligned stack/heap closure environment accesses when capturing `> 8`-byte aligned types (`Simd` and `@[align(N)]` structs).
  - Bounded `StrKeyMap.get` and `StrKeyMap.remove` probes in `std/map.hln` so empty or all-tombstone tables terminate, and made `copy_slice` overlap detection overflow-safe in `std/nogc_collections.hln`.
  - Handled bracket characters inside quoted attribute strings in `hlfmt`, nested template instantiations (`Foo<Bar<...>>`) and `inline namespace` blocks in `hl-bindgen-cpp`, and escaped quotes, generic V structs/receivers, `interface` blocks, `priv` declarations, and `@[nogc]` struct methods in `hl-bindgen-v`.

## [0.5.2] - 2026-12-22

### Added
- **C Backend `StaticArray`, Payload Enums, and `?` Propagation (`compiler/c_emit.hln`, `tests/c_backend_hv_tools_test.hln`, `tests/mcp_test.hln`):**
  - Added full `--backend c` lowering for `StaticArray[T, N]` (wrapper typedefs, constant literals, `.zero()`, `.len`, `.as_slice`, bounds-checked element reads/writes/lvalues), tagged-union payload enums (`Result[T, E]`, constructors, `match` payload bindings, accurate size/align/zero-init), postfix `?` propagation with `defer`/`with_arena` cleanup emission, and topological typedef ordering.
- **HV (`.hlv`) Companion Tooling Support (`tools/hlfmt.hln`, `tools/hl_lsp.hln`, `compiler/pkg.hln`, `tools/hlpkg.hln`, `tests/c_backend_hv_tools_test.hln`):**
  - `hlfmt` recognizes and indents HV `meta` and `on ...` policy blocks in `.hlv` files.
  - `hl-lsp` supports `.hlv` documents by running `hvc check --explain-flow` and publishing both compiler errors and inline `hvc-flow` provenance diagnostics.
  - `hlpkg seed --hv [name]` scaffolds `.hlv` packages (`entry = "src/main.hlv"`), and `hlpkg install` automatically invokes `hvc build` for packages whose entry point ends in `.hlv`.
- **Runtime Stack Traces (`runtime/{hl_stacktrace.h,hl_runtime.h,hl_runtime.c,hl_runtime.hln,hl_nogc_rt.c,hl_os.c,hl_os_win32.c}`, `compiler/main.hln`):**
  - Added automatic runtime stack trace unwinding and symbol/location reporting on `hl_panic`, bounds/slice panics, `Result.expect`, and fatal crash signals (`SIGSEGV`, `SIGABRT`, `SIGFPE`, `SIGILL`, `SIGBUS` on POSIX via `_Unwind_Backtrace`, `dladdr`, and batched `addr2line`/`atos`; Win32 `RtlCaptureStackBackTrace`, `dbghelp.dll`, and `SetUnhandledExceptionFilter`), supporting both GC and `--no-gc` binaries.
  - Added `-rdynamic` when linking non-freestanding dynamic Linux and FreeBSD executables so exported symbols remain visible to runtime symbolication, plus `HL_BACKTRACE=0` (disable traces) and `HL_BACKTRACE_ADDR2LINE=0` (skip external symbolizer) environment overrides.
- **CycloneDX 1.5 & SPDX 2.3 SBOM Generation (`scripts/generate-sbom.sh`, `Makefile`, `scripts/package-*.sh`, `.github/workflows/release.yml`):**
  - Added portable `scripts/generate-sbom.sh` (and `make sbom`) emitting `<prefix>.cdx.json` (CycloneDX 1.5) and `<prefix>.spdx.json` (SPDX 2.3) with SHA-256 digests for toolchain binaries, runtime archives, `std/`, and conditional LLVM/zstd/libxml2 dependencies.
  - Bundled SBOMs inside Linux, FreeBSD, macOS, and Windows release archives and checksums.
- **`hlpkg install` Desktop Launcher Registration (`compiler/pkg.hln`, `tools/hlpkg.hln`, `tests/pkg_manifest_test.hln`):**
  - On Linux and FreeBSD, installs matching `.desktop` entries (with absolute `TryExec=`/`Exec=` paths) and `.svg`/`.png` icons under `$XDG_DATA_HOME`, running `update-desktop-database` and `gtk-update-icon-cache` when present.
  - Added `--desktop` (force registration when `--bin-dir` is specified) and `--no-desktop` (opt out).

### Changed
- **LLVM 14–18 Compatibility (`compiler/{llvm_c,codegen,main}.hln`, `runtime/{hl_runtime.h,hl_ffi.c}`, `scripts/{bootstrap,build-self,package-*,test-all}.sh`, `packaging/debian/control`, `.github/workflows/`):**
  - Extended LLVM-C support to LLVM 14–23 (replacing LLVM 19+ exclusive pointer/array helpers with `LLVMPointerType`, `LLVMArrayType`, `LLVMConstArray`, and `LLVMConstStringInContext`, enabling opaque pointers on LLVM 14 via `LLVMContextSetOpaquePointers`, and resolving `LLVMDIBuilderInsertDeclareRecordAtEnd` vs `LLVMDIBuilderInsertDeclareAtEnd` dynamically via `dlsym` so Debian 12 and older distros build and run `-g` debug info with LLVM).
  - Updated LLVM and `lld-link` probes across build, test, Debian packaging, CI, and release scripts to check versions 23 down through 14.

### Fixed
- **Runtime Stack Trace & Release Packaging Hardening (`runtime/hl_stacktrace.h`, `compiler/pkg.hln`, `.github/workflows/release.yml`):**
  - Fixed Windows `SYMBOL_INFO.SizeOfStruct` (`89` -> `88`) so `dbghelp!SymFromAddr` resolves symbols and line numbers on Windows crashes and panics.
  - Pre-cached `HL_BACKTRACE` and symbolizer path lookups during `hl_st_install_crash_handler()`, switched `SIG_DFL` resets in `hl_st_sig_handler` from `signal()` to `sigaction()`, and enlarged the `addr2line`/`atos` capture buffer from 4 KiB to 16 KiB.
  - Quoted and escaped `Exec=` paths containing spaces or desktop-entry special characters in `pk_rewrite_desktop_exec` (while keeping `TryExec=` unquoted), and normalized Windows staging paths to forward slashes before invoking `scripts/generate-sbom.sh` in `release.yml`.

### Removed
- Removed the redundant `site/` directory from the compiler repository; the project website and install scripts are maintained exclusively in `hlangdev/h-lang-site`.

## [0.5.1] - 2026-12-20

### Added
- **C Backend `for .. in` Loops (`compiler/c_emit.hln`, `scripts/test-all.sh`):**
  - Lowered exclusive (`..`) and overflow-safe inclusive (`..=`) integer ranges as well as `Array`, `Slice`, and `String` collection loops (with snapshot iteration, `break`, `next`, `defer`, `with_arena`, loop-variable shadowing, `_`, and `invalidate_narrowings_for_loop_ce`). Unsupported iterables (such as `StaticArray` in C emitter mode) return an explicit `--emit-c` diagnostic.
  - Replaced the obsolete `--emit-c` `for`-loop rejection fixture in `scripts/test-all.sh` with a `yield` generator and added `c_backend_for.hln` and `c_backend_for_gc.hln` regression tests.
- **Built-In MCP Server Expansion (`compiler/{mcp,mcp_extra,cert}.hln`, `tests/mcp_test.hln`):**
  - Added `hl_diff_abi` (cross-target `tc_compute_agg_layout` diff returning differing aggregates/fields and summary), `hl_check_manifest` (read-only `h.toml` and offline `h.lock` inspection confined to `--mcp-root`), `format: "c_header"` plus symbol filtering and UTF-8-safe byte pagination in `hl_emit_ir`, and additive `aggregates`/`enums`/`interfaces`/`globals` and function metadata (`is_mut`, `is_priv`, `callconv`, `is_weak`, `export_aliases`) in `hl_inspect_symbols`.
  - Added read-only resources `hlc://targets`, `hlc://stdlib/modules`, and `hlc://stdlib/module/<path>` (plus `resources/templates/list`, strictly confined under the resolved `std/` directory with symlink rejection) and `prompts/list` / `prompts/get` (`audit_nogc_safety`, `verify_c_abi_layout`, `check_freestanding_compat`).

### Changed
- Recorded the post-GC-tuning 11-language interleaved `hbench` run (`hlc 0.5.0` local build `ce653bf`: `0.990x` geomean vs C, `55.0 ms` median compile time, `120.2 KiB` median binary size, `20/20` exact parity) in `BENCHMARKS.md`, `wiki/Benchmarks.md`, `site/`, and `assets/benchmarks/hbench_11lang_050.png`.
- **Repository Migration & Contributor Policy:**
  - Removed `CLA.md` and the CLA checkbox from `.github/PULL_REQUEST_TEMPLATE.md`; contributions are submitted under Apache License 2.0 Section 5 (`CONTRIBUTING.md`).
  - Updated repository URLs from `buntatoes/*` to `hlangdev/*` across `compiler/pkg.hln`, `tests/pkg_manifest_test.hln`, documentation, editor manifests, man pages, packaging files, and `site/`.
- **GC TLAB & Slab Cache Tuning (`runtime/hl_gc.hln`):**
  - Raised single-threaded `max_free_slabs` from `64` to `512` (keeping multi-threaded at `2048`).
  - Raised TLAB `bump_cap` targets from `4096 / slot_size` to `16384 / slot_size` (single-threaded) and `65536 / slot_size` (multi-threaded), removing the multi-threaded `g_hl_gc_slabs_len >= 64` cap that disabled bump refill.
  - Changed the multi-threaded `skip_dense` threshold (when `g_hl_gc_slabs_len > 32` and `s.bump_idx >= s.slot_count`) from `surv_count * 2 > s.slot_count` to `surv_count * 4 > s.slot_count`.
- **Benchmarks & Website Mirror:**
  - Updated `BENCHMARKS.md` with two-pass `0.5.0` 9-language `hbench` results (adding Alien) and head-to-head H vs. Alien vs. C charts (`assets/benchmarks/hbench_9lang_050.png`, `assets/benchmarks/h_vs_alien_050.png`).
  - Synced `site/` pages, wiki HTML mirror (including `site/wiki/gc-and-systems-guide/index.html`), blog, sitemap, `site/benchmarks.js` (9-language `0.5.0` runtime suite), and `site/hllib/catalog.js` (all 31 `hllibs` packages, 170 modules) for H `0.5.0`.
  - Registered `hlgpu`, `hlflock`, and `hl-nogc-io`/`hl_nogc_io` package shorthands in `compiler/pkg.hln` (`pk_resolve_hllib_spec`) with coverage in `tests/pkg_manifest_test.hln`, updated `wiki/Tooling-and-LSP.md` and `wiki/Home.md`, and updated `SPEC.md` tooling/manifest lists (`memory`/`[memory]`, `hlpkg memory`, `--strict-memory`, `hlproj`, and all 11 `editors/` configs).

### Fixed
- **Compiler Frontend & Parser (`compiler/{ast,lexer,parser,diag,typecheck}.hln`):**
  - Preserved `mod_alias` alongside `resolved_mod` when substituting generic named types (`type_subst` in `compiler/ast.hln`).
  - Replaced decimal float accumulation in `parse_float_lexeme` with `U64`-mantissa scaling (22-digit steps) to preserve IEEE-754 `F64` rounding accuracy for decimal literals.
  - Rejected empty and unterminated char literals and trailing backslashes at EOF or newline in strings and chars (`compiler/lexer.hln`), reporting token locations through `set_err_at`.
  - Added validation in `compiler/parser.hln`: `cfg(k = int)` 64-bit unsigned overflow checks, non-empty `@[export]`, `@[section]`, and `extern` symbol names, `@[callconv("naked")]` restricted to `def`, non-empty generic type parameter and argument lists, arity checks for `[]` (1 parameter) and `[]=` (2 parameters), contextual `type` global names followed by `:`, and removed the 512-token scan limit in `looks_like_type_arg_list`.
  - Tracked single-quoted char literals in `compiler/diag.hln` (`diag_has_ident_token`, `diag_find_interp_span`, `diag_find_op_span`) so characters like `}` or keywords inside char literals do not skew diagnostic spans.
  - In `compiler/typecheck.hln`: added `tc_type_call_is_pure` (`Target`, `Embed`, `Atomic.pause`, `*.zero`, `*.from_raw`) so pure type calls preserve address-taken optional narrowings; inspected `st.target` and `st.index_expr` in `tc_stmts_have_yield`; removed the generic variadic rejection check; allowed plain string literal coercion to `Ptr[U8]` in inferred generic calls and limited unary re-checking to `-`/`~`; passed argument ASTs to `check_assignable_ex`; rejected `Array[Void].new()`; rejected `release` success with `acq_rel` failure on `atomic_cas`/`atomic_rmw`; skipped non-generic UFCS candidates when explicit type arguments are provided; and handled nested diverging `match` expressions in inferred `match` and `if`/`else` arms.
- **Compiler Codegen & C Backend (`compiler/{codegen,c_emit}.hln`):**
  - In `compiler/codegen.hln`: checked `blk_hdr_sz + cap` overflow before `malloc` in inline arena creation; switched `for`, `StaticArray`, `self`, and parameter allocas to `emit_alloca_ty` to keep declared alignment; snapshotted `else_gens` after emitting `then` so `then`-branch mutations do not leak into `else` narrowing restores; initialized `Interface` null `data_ptr` with `llvm_c.const_null(@ptr_ty)`; used `tc_type_call_is_pure` for address-taken invalidation; invoked value `struct` `mut def initialize` after zero-initializing the stack slot; and passed `type_align_bytes(targ)` directly to inline/heap arena `alloc` and `alloc_slice`.
  - In `compiler/c_emit.hln`: formatted `F64` literals as exact IEEE-754 hex floats (`ce_fmt_f64`, covering `-0.0`, subnormals, `Inf`, and `NaN`); deferred `else_gens` snapshotting to match `codegen.hln`; used `tc_type_call_is_pure`; resolved `mod_call` by `resolved_sym` before module lookup; saved `Array.push` RHS expressions into a temporary before growing the buffer; and preserved `nil` vs. `Some` in `Array[T?].pop()`.
- **Runtime & OS Layer (`runtime/{hl_gc.hln,hl_runtime.hln,hl_runtime.c,hl_runtime.h,hl_nogc_rt.c,hl_os.c,hl_os_win32.c,hl_tls.c}`):**
  - Added `hl_gc_unregister_tlab` (clearing `t_hl_gc_tlab` and unregistering only entries present in `g_hl_gc_tlabs`, preventing stats underflow for unknown TLABs), called on thread exit in `hl_os.c` and `hl_os_win32.c`.
  - Added overflow guards in `hl_gc__mark_range`, `hl_gc__ensure_scratch`, `hl_gc__collect_locked`, `hl_gc__alloc_small_slow`, `hl_gc__alloc_small_fast`, `hl_gc_add_root`, and `hl_os_gc_stop_and_scan_ex`.
  - Rejected `len > 0` with `nil` data in `hl_write_file`, guarded `hl_read_file` buffer growth overflow, clamped `snprintf` truncation in `hl_*_to_str_len`, and hardened `hl_arena_alloc` against null `current` blocks and alignment/address overflow.
  - Guarded Windows QPC `hl_time_monotonic_ns` against overflow, clamped 32-bit `time_t` in `hl_time_sleep_ms` and `hl_net_set_timeout`, fixed root `"/"` joining and length overflow in `hl_list_dir`, cleared `FD_CLOEXEC` when `src_fd == target_fd` in `hl_dup2_stdio_no_cloexec`, guarded `INT64_MAX` in Win32 `hl_file_size`, passed `MB_ERR_INVALID_CHARS` in `hl_win_utf8_to_wide`, aligned the `raw` buffer to 8 bytes and validated `WCHAR`-aligned offsets in Win32 `hl_fs_readlink`, rejected zero `cbMaximumMessage` in Schannel, and guarded `tv_sec` overflow in OpenSSL `hl_ssl_wait_io`.
- **Standard Library (`std/{arena_util,http,url}.hln`):**
  - Guarded `fmt_f64_prec_into` against small buffer underflow (`cap < 2` for negative sign, `pos + 20 > cap` for out-of-`U64` clamping) in `std/arena_util.hln`.
  - Stripped `Transfer-Encoding` headers after dechunking in `read_http_stream`, let `extra_headers` `Content-Type` override the default `content_type` parameter in `http_request` without emitting duplicate headers, and lowercased host comparison before stripping `Authorization` on cross-origin redirects in `std/http.hln`.
  - Added `normalize_dot_segments` for `resolve_redirect` in `std/url.hln` to resolve `.`/`..` while preserving dotfiles and trailing slashes.
- **CLI, Package Manager & Tools (`compiler/{loader,main,manifest,mcp_json,os,pkg,pkg_archive}.hln`, `tools/{hl_bindgen_cpp,hl_lsp}.hln`):**
  - Collapsed repeated and trailing separators in `ml_strip_trailing_slash`, `strip_trailing_slash`, `path_dirname`, `parent_dir_os`, and `path_dir_lsp` while preserving POSIX `/` and Windows drive roots, and added `find_project_dir_for_test` to walk up to `h.toml` during `hlc test`.
  - Looped `_m<id>` suffixes in `ModuleLoader` until the module name does not collide with any loaded module.
  - Accepted separated `-l <lib>` and `-L <dir>` arguments in `compiler/main.hln` and `link_windows_msvc`, and fixed combined `--emit-c` + `--emit-c-header` runs so header output and `--emit-cert` complete instead of returning early.
  - Fixed `mf_join_dir` on Windows drive roots and resolved relative legacy `mf.libs` entries in `collect_link_flags_for_os`.
  - Fixed `pk_parse_uint_slice` overflow checking (`(U64_MAX - d) / 10`), `pk_parse_git_upload_pack_refs` exact 42-byte line handling (`>= 42`), and `pa_normalize_url_target` dotfile preservation (`/.hidden`).
  - Replaced lone UTF-16 surrogates with `U+FFFD` and skipped leading whitespace before `Content-Length:` in `compiler/mcp_json.hln`.
  - Shared `cert.hlc_version()` across `compiler/{cert,main,mcp}.hln`, fixed `mj_u64` wrapping above `I64_MAX`, rejected duplicate JSON object keys, preserved embedded raw `\r` for strict JSON validation, accepted `Content-Type:` before `Content-Length:` and rejected conflicting/missing `Content-Length`, and removed slice copies on partial `McpStdio.write_raw` writes.
  - Hardened `--mcp-root` confinement across `compiler/{mcp,mcp_extra}.hln` (NUL bytes, Windows drive-relative paths, `mproj/src`, default `hl_build` outputs, and `hl_verify_cert` `source_merkle.modules`, `h_lock_path`, `include_dirs`, `dependencies`, and CWD-relative paths).
  - Updated `mcp_load_and_check` to use `mcfg.effective_nogc()` / `effective_freestanding()` and enforce `strict_memory`, forwarded `cfg`/`include_dirs`/`backend`/`cpu`/`debug`/`pic`/`symbol_prefix` in `hl_build` (returning `artifact_bytes` and `artifact_sha256` on success) and `hl_run_tests`, matched `hl_emit_cert` `opt_level` and `backend` to `h.toml`, added UTF-8-safe truncation in `hl_emit_ir`, and completed `inputSchema` across MCP tools.
  - Added signed `I64` overflow checks in `cpp_parse_uint_dec` (`tools/hl_bindgen_cpp.hln`).
- **Regression Tests & Bootstrap Snapshots (`tests/`, `bootstrap/`):**
  - Added 5 new test suites (`tests/{codegen_bugfix,frontend_bugfix,runtime_bugfix,stdlib_tools_bugfix,typecheck_bugfix}_test.hln`, bringing `tests/*.hln` to 38 files) and regenerated `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`.

## [0.5.0] - 2026-12-17

> With `0.5.0`, **H** is frozen completely across language features, syntax, and grammar. Subsequent updates will focus on bug fixes.

### Added
- **Built-In Compiler MCP Server (`hlc --mcp`, `compiler/{mcp,mcp_json,loader,os,main}.hln`):**
  - Added a self-contained Model Context Protocol server (`JSON-RPC 2.0` over single-line `stdio`, with `Content-Length` framing auto-detection capped at 64 MiB and a 128-level JSON nesting depth guard) directly inside the `hlc` compiler binary (both LLVM and `NO_LLVM=1` C11 bootstrap builds), requiring zero external runtime wrappers.
  - Defaults to static analysis and compilation only (`hl_check` with optional in-memory `source_text` overlays, `hl_abi_layout` cross-target struct/union/enum layout and `--emit-c-header` inspection, `hl_inspect_symbols`, `hl_emit_ir` for C11 and LLVM IR, `hl_build`, `hl_emit_cert`, and `hl_verify_cert`). Enforces `realpath`-verified symlink confinement (including ancestor resolution, broken-symlink rejection, and certificate `entry_path`/`artifact.path` checks) when `--mcp-root <dir>` is set, captures child processes over anonymous pipes (`os.capture_argv`), and gates test execution (`hl_run_tests`) behind `--mcp-allow-exec`.
- **Static Safety, Region & C-ABI Proof Certificates (`--emit-cert`, `hlc check`, `hlc cert-keygen`, `hlc verify-cert`, `compiler/{cert,ed25519,typecheck,main}.hln`):**
  - Added `.hlcert.json` (`hlc.proof_certificate.v1`) proof certificate generation and independent replay verification attesting `hlc` frontend type and non-null `T?` flow-narrowing soundness, transitive `@[nogc]` allocation freedom, lexical `with_arena` region non-escape fixed-point summaries, `match` exhaustiveness, acyclic value types, `static_assert` witnesses, and target C-ABI struct/union layouts, bound via FIPS 180-4 SHA-256 Merkle digests to the transitive `.hln` source graph, `h.lock`, and emitted artifact (without claiming formal verification of backend machine-code generation or arbitrary functional postconditions).
  - Added pure-H RFC 8032 Ed25519 key generation (`hlc cert-keygen -o <prefix>` using the OS CSPRNG and `0600` private-key permissions), domain-separated certificate signing (`--cert-key` / `HLC_CERT_KEY`), and pinned signature verification (`hlc verify-cert --pubkey <pub> --require-sig` / `HLC_CERT_PUBKEY`, `--artifact <bin>`) with canonical `S < L` scalar checks and constant-time key/signature comparisons (`ed_ct_eq`), backed by `tests/cert_test.hln` and `tests/mcp_test.hln`.
- **Hybrid Memory Diagnostics, Region Provenance & CLI Mode Guidance (`compiler/{diag,typecheck,region,main}.hln`, `tests/hybrid_diagnostics_test.hln`):**
  - Added construct-precise `:line:col:` caret underlining (`^` / `^~~~`) and tailored `= note:` / `= help:` alternatives for `@[nogc]` rejections (string interpolation/concatenation, array literals, `class` construction, value-to-`Interface` boxing, escaping closures, and non-`@[nogc]` callees, detecting whether the callee can add `@[nogc]` or naming its first inner GC site).
  - Tracked arena open line, allocation origin line, and local provenance through `compiler/region.hln` so arena and stack escape errors identify the owning `with_arena` scope or local and suggest concrete fixes while keeping primary error messages unchanged.
  - Added `--no-gc` / `--freestanding` / `--mem-profile` / `--mem-trace` / `--shared` flag validation, typo suggestions (`suggest_cli_flag`), and tier-boundary diagnostics in `compiler/main.hln` and `compiler/typecheck.hln`.
- **LLVM Codegen Optimizations, Inline TLAB, Devirtualization & Incremental Build Cache (`compiler/{llvm_c,codegen,c_emit,main}.hln`, `tests/codegen_opt_driver_test.hln`):**
  - Added `MD_prof` `branch_weights` metadata on bounds checks, slice checks, checked multiplies, `?` error paths, `with_arena`, and inline TLAB/Arena fast paths, marked panic/trap paths `cold` + `noreturn`, and annotated read-only string helpers (`readonly`/`nofree`/`nosync`/`willreturn`) and fresh allocators (`noalias`/`nonnull`/`noundef`).
  - Extended inline single-thread TLAB fast paths to small `class`, value-to-`Interface` box, closure-env, and empty `Array[T].new()` 24-byte header allocations, and streamlined `__hl_fast_arena_alloc` alignment math.
  - Added automatic `inlinehint` on small non-recursive helpers/operators/thunks and conservative concrete-origin and unique-implementor `Interface` devirtualization (preserving full dynamic vtable dispatch for polymorphic values).
  - Added an experimental, opt-in content-addressed object build cache (`--incremental`, `HL_INCREMENTAL=1`, `--cache-dir`, `--no-cache`, `--clean-cache`, off by default) keyed by the compiler executable hash, compilation flags, and transitive `.hln` sources.
- **Runtime GC / Arena / Heap Profiler & Pause Tracing (`runtime/{hl_runtime.h,hl_gc.hln,hl_runtime.hln,hl_runtime.c,hl_nogc_rt.c}`, `std/mem_profile.hln`, `tests/mem_profile_test.hln`):**
  - Added `HlMemStats` and 10 C-ABI profiling functions across the LLVM H GC runtime, C11 fallback runtime, and `--no-gc` archive runtime tracking GC bytes/objects/collections/nanosecond pause times (`total`/`max`/`last`), arena bytes/blocks, and `Heap` allocations/frees, alongside streamlined contiguous slab refill in `runtime/hl_gc.hln`.
  - Added `hlc --mem-profile`, `hlc --mem-trace`, `HL_MEM_PROFILE=1`, `HL_MEM_TRACE=1`, and `@[nogc]`-safe `std/mem_profile` (`snapshot`, `reset`, `diff`, `dump_stderr`, `format_summary`, `format_delta`).
- **Hybrid Arena & `@[nogc]` Collections Stdlib (`std/{arena_util,nogc_collections}.hln`, `tests/arena_and_nogc_collections_test.hln`):**
  - Added `std/arena_util` (`ArenaBuf`, freestanding `FixedBuf`, `HeapRingArena`/`PingPongScratch`, and GC/Arena bridge helpers) and `std/nogc_collections` (`RawVec`, `ArenaVec`, `RingDeque`, `U64Map`, `ArenaU64Map`, `BytesMap`, `BinaryHeap`, plus freestanding-safe iterative introsort `sort_slice`, `binary_search_slice`, `lower_bound_slice`, `dedup_sorted_slice`, and slice utilities), expanding `std/` (together with `std/mem_profile`) from 42 to 45 modules.
- **LSP `@[nogc]` Hover, Quick-Fix & Hybrid Examples (`tools/hl_lsp.hln`, `tests/lsp_nogc_hybrid_test.hln`, `examples/hybrid/`):**
  - Enhanced `hl-lsp` `textDocument/hover` with `@[nogc]` status, allocation-strategy analysis (`Stack-only`, `Scoped Arena`, `Manual Heap`, `GC-managed` with concrete GC sites), and type/binding allocation notes.
  - Added `"Add @[nogc] attribute"` (and call-site `"Add @[nogc] attribute to '...'"`) `textDocument/codeAction` quick-fixes verified through `TypeChecker`.
  - Added three end-to-end hybrid arena examples in `examples/hybrid/` (log analytics, HTTP frame parsing, and per-tick game simulation scratch).
- **Projectional Editing (`tools/{hlproj_core,hlproj,hl_lsp}.hln`, `editors/`, `scripts/`, `tests/{projectional,lsp_projectional}_test.hln`):**
  - Added pure-H projectional engine (`tools/hlproj_core.hln`) and CLI/server/TUI binary (`tools/hlproj.hln`) using the existing H frontend with zero grammar changes, representing typed holes via valid H tokens (`__hole_expr__`, `HoleType`, `__hole_stmt__()`, `__hole_pat__`).
  - Supports five synchronized views (`source`, `outline`, `tree`, `table`, `json`), AST-aware structural edits with transactional undo/redo (`rename`, `delete`, `fill_hole`, `wrap_if`/`wrap_while`/`wrap_arena`/`wrap_match`, `unwrap`, `move_up`/`move_down`, `insert_before`/`insert_after`/`insert_child`, `toggle_priv`/`toggle_mut`/`toggle_nogc`, `extract_let`), `hlproj check`, dual-framed JSON-RPC `hlproj serve`, and cross-platform interactive `hlproj edit` (POSIX raw-mode ANSI TUI + Windows/non-TTY line-mode fallback).
  - Integrated projectional editing into `hl-lsp` (`textDocument/selectionRange`, `textDocument/codeAction`, `workspace/executeCommand` with `h.projectionalEdit` / `workspace/applyEdit`, `h/projectionalView`, `h/projectionalTree`, `h/projectionalHoles`, `h/projectionalEdit`, and `proj-hole` diagnostics), editor plugins (`editors/{neovim,vim,emacs,vscode,README.md}`), and all build/install/package scripts (`scripts/{bootstrap,build-self,install,build-win,package-*}.sh`).
- **Package Manager Library Memory Requirements (`compiler/{manifest,pkg,main}.hln`, `tools/hlpkg.hln`, `tests/pkg_memory_req_test.hln`):**
  - Added optional `memory = "gc" | "nogc" | "freestanding"` shorthand and `[memory]` section (`model`/`mode`, `gc = "required" | "optional" | "forbidden"`, `arena`, `heap`, `max_stack_bytes`, `min_heap_bytes`) to `h.toml` with self-consistency and duplicate-key validation, plus backwards-compatible `memory` metadata in `h.lock`.
  - Enforced the `freestanding <= nogc <= gc` compatibility lattice and stack/heap/arena constraints transitively across local, `[patch]`, and cached remote dependencies in `hlc build`, `hlc test`, `hlpkg verify`, and the new `hlpkg memory` command (plus `[mem: ...]` tags in `hlpkg tree` and opt-in `--strict-memory` enforcement for undeclared legacy dependencies).
- **Memory Tiers Guide & Runnable Tutorials (`wiki/GC-and-Systems-Guide.md`, `examples/memory_tiers/`):**
  - Added [GC-and-Systems-Guide.md](wiki/GC-and-Systems-Guide.md) covering when to stay on H's GC vs. dropping down selectively to `@[nogc]` + `with_arena`, target-wide `--no-gc`, or `--freestanding`, backed by 4 verified runnable tutorials in `examples/memory_tiers/` solving the same telemetry batch scoring task across all 4 tiers.
- **Editor & IDE Support (`editors/`):**
  - Added a standalone Vim 8/9 and Neovim runtime plugin (`editors/vim/`: `ftdetect/h.vim`, `syntax/h.vim`, `indent/h.vim`, `ftplugin/h.vim`, `compiler/hlc.vim`) with syntax highlighting, block indentation, `matchit` navigation, `:HFormat` via `hlfmt`, `:compiler hlc` quickfix diagnostics, and LSP setup guides.
  - Added a shared Tree-sitter grammar and query suite (`editors/tree-sitter-h/`: `grammar.js`, generated `src/parser.c`, `queries/{highlights,indents,folds,locals}.scm`, corpus tests).
  - Added Helix (`editors/helix/languages.toml`, `queries/h/*.scm`), Zed Dev Extension (`editors/zed/extension.toml`, `languages/h/*`), Emacs major mode (`editors/emacs/h-mode.el` with font-lock, indentation, Imenu, `hlc` compile error matching, `hlfmt`, and `eglot`), Sublime Text (`editors/sublime/H.sublime-syntax`, settings, comments, Symbol List), GNU nano (`editors/nano/h.nanorc`), Kate/KDE (`editors/kate/h.xml`, `lspclient.json`), Micro (`editors/micro/h.yaml`), and top-level `editors/README.md`.
  - Updated Neovim integration (`editors/neovim/h.lua`, `README.md`) to support Neovim 0.11+ `vim.lsp.config` / `vim.lsp.enable` with automatic fallback to `vim.lsp.start` and cursor-preserving `:HFormat`.
- **macOS Homebrew Build & CI Support (`scripts/{bootstrap,build-self}.sh`, `.github/workflows/ci.yml`):**
  - Added `LLVM_CONFIG` and `LLVM_RPATH` overrides and Homebrew LLVM 19–23 discovery in `scripts/bootstrap.sh` and `scripts/build-self.sh` so Homebrew macOS and Linux builds link against Homebrew `llvm` without shadowing the system `clang` driver.
  - Added a `macos-arm64` (`macos-15`) Homebrew LLVM bootstrap, test, install, and self-host verification job to `.github/workflows/ci.yml`.

### Fixed
- **Compiler Narrowing, Codegen & C Backend (`compiler/{typecheck,codegen,c_emit}.hln`, `tests/testing_bugs_compiler_test.hln`):**
  - Tightened optional narrowing, target layout, and `fn_is_nogc` tracking in `compiler/typecheck.hln`: invalidated narrowings on loop-mutated, address-taken, and operator-mutated bindings, cleared `while`-condition narrowings when reassigned inside the body, checked `saved_gen` in `restore_narrowings`, preserved and restored `match` arm and pattern-expression narrowings, treated exhaustive enum `match` expressions as terminating, fixed `defer` post-`if` narrowing, closure capture, and `addr_taken` loop/self-mutation handling, checked cross-module `priv` visibility on operator overloads, masked mixed-width sub-64-bit constant expressions consistently, and returned `sizeof[VaList]() == 24` and `alignof[VaList]() == 8` on macOS `x86_64`.
  - Fixed LLVM IR generation in `compiler/codegen.hln` for diverging expressions (preventing double-terminator verifier crashes), over-aligned `alloca` in `yield`/`.each` lowering, `defer` closure captures and loop/address-taken narrowing, `match` arm narrowing cleanup, and mixed-width sub-64-bit constant folding.
  - Fixed C backend and header emission in `compiler/c_emit.hln`: collected `!`/`or` optional narrowings, skipped dead `Target.*` branches without bypassing runtime LHS side-effects in `and`/`or` or folding non-`Target.*` comparisons, lowered non-constant integer and string `match` patterns, handled signed constants, `I64_MIN`, sub-64-bit integer promotion, and negative shifts cleanly in `--emit-c-header` and `--backend c`, and matched mixed-width sub-64-bit constant masking to the typechecker.
- **Runtime, Standard Library & Tooling (`runtime/{hl_os,hl_os_win32}.c`, `std/{base64,http,math,path,toml,url}.hln`, `std/compress/{bzip2,gzip,zip}.hln`, `tools/{hlfmt,hl_bindgen_cpp,hl_lsp}.hln`, `tests/testing_bugs_rt_std_test.hln`):**
  - Returned `-EINVAL` for invalid seek `whence` values and handled exact-fit buffers in `hl_fs_readlink` and `hl_exe_path` (`runtime/hl_os.c`), and clamped `hl_fs_temp_dir` length to `INT_MAX` (`runtime/hl_os_win32.c`).
  - Upgraded `std/toml` floating-point parsing to 128-bit IEEE-754 decimal scaling (handling `DBL_MAX`, `DBL_MIN`, subnormals, 20th-digit rounding, and >20 fractional digits) and fixed serialization of subtables containing only `tnull` values.
  - Fixed `std/base64` `decoded_max_len` `Usize` overflow, `std/math` signed-zero and IEEE-754 edge cases (`abs_f64(-0.0)`, `atan2_f64(-0.0, -1.0)`, `pow_f64`, `lcm` unsigned saturation, `pow_i64` trailing square), and `std/path` extension/stem handling for `".."`.
  - Fixed `std/compress/zip` sticky `@verified` state on CRC or size failures, `std/compress/bzip2` Huffman Kraft checks, delta range (`1..20`), and `alpha_size` bounds (`1..258`), and `std/compress/gzip` reserved `FLG` bit (`0xE0`) rejection and `FHCRC` header checksum verification.
  - Bracketed IPv6 `Host` headers and preserved `HEAD` on `303` redirects in `std/http`, and rejected non-HTTP schemes and leading/trailing CRLF in `std/url`.
  - Fixed `hlfmt` indentation for `@[nogc] priv def` / `priv mut def`, multiline string close/reopen lines, and `match` block tracking; fixed unterminated block-comment leaks and shift bounds in `hl-bindgen-cpp`; and percent-encoded URIs in `hl-lsp`.
- **Regression Tests & Bootstrap Snapshots (`tests/`, `bootstrap/`):**
  - Added 12 new test suites (`tests/{arena_and_nogc_collections,cert,codegen_opt_driver,hybrid_diagnostics,lsp_nogc_hybrid,lsp_projectional,mcp,mem_profile,pkg_memory_req,projectional,testing_bugs_compiler,testing_bugs_rt_std}_test.hln`) and regenerated `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`.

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
  - Added four new regression test suites covering compiler frontend (`tests/audit_frontend_test.hln`), LLVM and C backend codegen (`tests/audit_codegen_test.hln`), runtime/GC/OS (`tests/audit_runtime_test.hln`), and standard library, package archive, and developer tool fixes (`tests/audit_stdlib_tools_test.hln`), updated TAR fixture headers in `tests/bugfix_regression_test.hln` with valid USTAR checksums, and refreshed `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`.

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
