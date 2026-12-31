# Tooling and LSP

The **H** toolchain ships with the `hlc` compiler CLI (including a built-in test runner, DWARF debug support, LLVM and C backends via `--backend <llvm|c>`, `--emit-c-header`, `--freestanding`, `--mcp`, and SHA-256/SHA-384 + ML-DSA-87 / Ed25519 proof certificates), a canonical source formatter (`hlfmt`), a zero-LLVM semantic Language Server Protocol server (`hl-lsp`), a projectional AST editor (`hlproj`), a package manager (`hlpkg`), a C++ binding generator (`hl-bindgen-cpp`), a V binding generator (`hl-bindgen-v`), two standalone H applications (`hlcheck` and `hlrun`), a standalone install script (`scripts/install.sh`), CNSA 2.0 release signing tooling (`scripts/sign-release.sh`), and 11 editor integrations under `editors/`.

---

## 1. `hlc` Compiler CLI

```text
Usage: hlc [build|run|test|check|cert-keygen|verify-cert] [file.hln|dir|cert.hlcert.json]
           [--mcp] [--mcp-root <dir>] [--mcp-allow-exec] [--emit-cert <path.hlcert.json>]
           [--cert-alg <ml-dsa-87|ed25519>] [--cert-key <seed.key|hex>] [--pubkey <key.pub|hex>]
           [--require-sig] [--require-cnsa2] [--artifact <bin>] [--backend <llvm|c>] [--cfg <flag>] [--locked] [--offline]
           [--strict-memory] [-g] [-c] [--shared] [--static-lib] [--no-gc] [--freestanding]
           [--mem-profile] [--mem-trace] [--incremental] [--no-cache] [--clean-cache]
           [--cache-dir <dir>] [--def <file.def>] [-o <out>] [-O0|-O1|-O2|-O3] [-I <dir>]
           [--target <triple>] [--cpu <name>] [--pic|--no-pic|--reloc <mode>]
           [--visibility <viz>] [--symbol-prefix <pfx>] [--linker <gnu|msvc>] [--cc <bin>]
           [--sysroot <dir>] [--emit-llvm] [--emit-c] [--emit-c-header <path>] [--run]
           [-V|--version] [-l<lib>] [-L<dir>] [<extra.o|.obj|.s|.S|.a|.lib>] [--runtime <path>]
Experimental flags (opt-in, off by default): --incremental (or HL_INCREMENTAL=1), --cache-dir <dir>, --no-cache, --clean-cache
```

### Subcommands

| Subcommand | Behavior |
| :--- | :--- |
| `build` (default) | Compiles input `.hln` file, directory (`<dir>/main.hln`), or `h.toml` project into a native executable |
| `run` (or `--run` / `-r`) | Compiles to a temporary binary (or `-o <out>`), executes it, deletes the temporary binary, and propagates its exit code |
| `test` | Discovers `*_test.hln` files and `def test_*()` functions, compiles and runs a native test harness with `std/test` |
| `check` (or `--check`) | Runs module loading, parsing, typechecking, `@[nogc]`, lexical `with_arena` region checks, `static_assert`, and `match` exhaustiveness without emitting code (supports `--emit-cert`) |
| `cert-keygen` (or `--cert-keygen`) | Generates a signing keypair (`--cert-alg ml-dsa-87` for CNSA 2.0 ML-DSA-87 or default `ed25519`; writes `<prefix>.key` and `<prefix>.pub` via `-o <prefix>` or positional `<prefix>`) |
| `verify-cert` (or `--verify-cert`) | Verifies a `.hlcert.json` certificate's SHA-256/SHA-384 digests, optional/required ML-DSA-87 or Ed25519 signature (`--require-cnsa2` rejects unsigned and legacy Ed25519 certs), transitive source/lockfile Merkle hashes, optional artifact hash, and replayed frontend obligations |

### Flags

| Flag | Description |
| :--- | :--- |
| `--mcp` | Starts the built-in JSON-RPC 2.0 Model Context Protocol (MCP) server over stdio |
| `--mcp-root <dir>` | Confines `--mcp` file, output, key, and project path operations strictly inside `<dir>` (canonicalized via `realpath`) |
| `--mcp-allow-exec` | Enables the `hl_run_tests` MCP tool (target execution is disabled by default) |
| `--emit-cert <path.hlcert.json>` | Writes a `hlc.proof_certificate.v1` JSON certificate attesting frontend static safety, region non-escape, `static_assert`, and C-ABI layouts |
| `--cert-alg <ml-dsa-87\|ed25519>` | Selects the keypair algorithm for `cert-keygen` (`ml-dsa-87` writes `mldsa87:<seed>` / `mldsa87:<pub>` for CNSA 2.0; default `ed25519`) |
| `--cert-key <seed.key\|hex>` | Signs `--emit-cert` output with an ML-DSA-87 (`mldsa87:...`) or legacy Ed25519 private seed file/hex (falls back to `$HLC_CERT_KEY`) |
| `--pubkey <key.pub\|hex>` | Pins the expected ML-DSA-87 (`mldsa87:...`) or Ed25519 public key file/hex during `verify-cert` (falls back to `$HLC_CERT_PUBKEY`) |
| `--require-sig` | Fails `verify-cert` if the certificate is unsigned (requires `--pubkey` or `$HLC_CERT_PUBKEY`) |
| `--require-cnsa2` | Fails `verify-cert` unless signed with FIPS 204 ML-DSA-87 + SHA-384 (`ml-dsa-87-sha384`), rejecting unsigned and legacy Ed25519 certificates (also `HLC_REQUIRE_CNSA2=1`) |
| `--artifact <bin>` | Overrides the compiled artifact path hashed by `verify-cert` against `artifact.sha256` |
| `--backend <llvm\|c>` | Selects backend (`llvm` by default, or `c` when built with `NO_LLVM=1` / `--cfg no_llvm`) |
| `--cfg <flag>` | Enables a custom `@[cfg(<flag>)]` conditional compilation flag |
| `--locked`, `--offline` | Enforces `h.lock` SHA-256 verification / uses cached dependencies in `$H_PKG_CACHE` without network fetches |
| `--strict-memory` | Requires every dependency of a `nogc` or `freestanding` `h.toml` project to declare an explicit compatible memory model |
| `-o <path>` | Output executable, object, or IR path (defaults to stripping `.hln` from entry path, appending `.exe` on Windows targets, or using `name` from `h.toml`) |
| `-c` | Emit a native object file (`.o` / `.obj`) without invoking the linker |
| `--shared` | Emit and link a native shared library (`.so` on Linux/FreeBSD, `.dylib` on macOS, `.dll` on Windows; omits `main` entry trampoline and emits `llvm.global_ctors` only when non-constant global initializers exist) |
| `--static-lib` | Emit and archive a native static library (`.a` via `llvm-ar` `23`..`14` / `ar` / MinGW `ar`, or `.lib` via `llvm-lib` `23`..`14` / `lib.exe`), staging bare deterministic member basenames via `os.run_argv_dir` so zero local temp paths are embedded, and assembling any extra `.s` / `.S` files into the archive |
| `--no-gc` | Enforce `@[nogc]` across all functions and globals, reject `class` and GC allocations, omit `runtime/hl_gc.hln`, synthesize internal bounds/slice/manual-heap/arena helpers on demand, and link `libhl_runtime_nogc.a` / `libhl_runtime_nogc_win.{a,lib}` (also settable via `nogc = true` in `h.toml`) |
| `--freestanding` | Implies `--no-gc`, omits libc startup and runtime archives, rejects `with_arena`, `Heap.*`, and `puts`, lowers bounds/slice traps to `llvm.trap`, and automatically emits a weak hidden `_fltused` symbol on Windows targets (`x86_64`, `i686`, `aarch64`) when not defined by user code (also settable via `freestanding = true` in `h.toml`) |
| `--mem-profile` | Instruments `with_arena` / `Heap` sites and enables `HlMemStats` reporting on exit (`atexit`), compatible with default GC and `--no-gc` (rejected with `--freestanding`; runtime toggle `HL_MEM_PROFILE=1`) |
| `--mem-trace` | Implies `--mem-profile` and logs GC collections plus large (`>= 64 KiB` or 1 MiB boundary) arena/heap events to `stderr` (rejected with `--freestanding`; runtime toggle `HL_MEM_TRACE=1`) |
| `--incremental` | Experimental opt-in (off by default; also `HL_INCREMENTAL=1`): caches compiled `.o`/`.obj` artifacts keyed by a 256-bit digest of the `hlc` executable, build flags, and all loaded module sources (skipped if any module source contains `"Embed."`) |
| `--cache-dir <dir>` | Sets the `--incremental` object cache directory (defaults to `$HL_CACHE_DIR` or `<temp>/hlc-cache`) |
| `--no-cache` | Disables `--incremental` caching even when `HL_INCREMENTAL=1` is set (also `HL_NO_CACHE=1`) |
| `--clean-cache` | Deletes the resolved incremental cache directory before building (or exits `0` immediately when given no input) |
| `--def <file.def>` | Pass a module-definition `.def` file to MinGW or MSVC/`lld-link` when linking Windows PE DLLs (for ordinal exports or symbol aliases) |
| `-g` | Emit basic DWARF v4 debug info (compile unit, file/line tables, subprograms, and scalar/pointer locals) via LLVM `DIBuilder`, pass `-g` (and `-rdynamic` on non-freestanding Linux/FreeBSD links, `/PDBALTPATH:%_PDB%` on Windows, or `-ffile-prefix-map` on `--backend c`) to the driver; defaults optimization level to `-O0` unless `-O*` is explicitly supplied |
| `-O0`, `-O1`, `-O2`, `-O3` | Optimization level (default `-O2`, or `-O0` when `-g` is set without an explicit `-O*`). Runs LLVM's `LLVMRunPasses` with `default<O1>`, `default<O2>`, or `default<O3>` when `opt_level > 0`, and skips IR optimization passes at `-O0` |
| `--target <triple>` | Target triple (e.g. `x86_64-pc-windows-gnu`, `x86_64-pc-windows-msvc`, `aarch64-linux-gnu`, `aarch64-apple-darwin`, `x86_64-unknown-freebsd`, `arm-none-eabi`, `wasm32-unknown-unknown`). WebAssembly targets (`wasm32-*` / `wasm64-*`) implicitly enable `--no-gc --freestanding`, link via `wasm-ld` (`--no-entry --export-dynamic --gc-sections --allow-undefined --strip-debug`), default to a `.wasm` suffix, and reject `hlc run` |
| `--cpu <name>`, `-mcpu=<name>` | Target CPU passed to `LLVMCreateTargetMachine` |
| `--pic`, `--no-pic`, `--reloc <mode>` | Overrides relocation model (`default`, `static`, `pic`, or `dynamic-no-pic`; aliases `-fPIC`, `-fno-pic`, `--static-reloc`) |
| `--visibility <viz>`, `-fvisibility=<viz>` | Default ELF/Mach-O symbol visibility (`default`, `hidden`, or `protected`) |
| `--symbol-prefix <pfx>` | Prefixes non-`extern`, non-`@[export]` symbols (except `main` / `__hl_user_main`) to avoid symbol clashes across linked H objects |
| `--linker <gnu\|msvc>` | Selects linker driver (`gcc`/`clang`/MinGW vs `lld-link`/`link.exe`) |
| `--cc <bin>` | Explicit C compiler/linker driver path |
| `--sysroot <dir>`, `--sysroot=<dir>` | Passes `--sysroot` to GNU/Clang/cross compiler drivers |
| `-I <dir>` / `-I<dir>` | Adds an extra module import search directory (repeatable) |
| `--emit-llvm` | Verify the LLVM module and emit unoptimized LLVM IR (to `-o <path>` or stdout) without running `LLVMRunPasses` |
| `--emit-c` | Emit a standalone ISO C11 snapshot of the checked compiler subset (used to regenerate `bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`), including `StaticArray[T, N]`, tagged-union payload enums (`Result[T, E]`), and postfix `?` propagation; rejects `Simd[T, N]`, inline `asm`, `global_asm`, `naked` functions, cross-ABI `callconv`, hardware atomics, and runtime `Interface` dispatch |
| `--emit-c-header <path>` | Emit a C11 `.h` header matching emitted native object symbols (emits C `: width` / `: 0` bitfields; omits `priv` top-level items, payload enums, and `class`es) |
| `--runtime <path>` | Explicit path to the runtime object/archive (`libhl_runtime_h.o` / `libhl_runtime_nogc.a` on POSIX, `libhl_runtime_win.{a,lib}` / `libhl_runtime_nogc_win.{a,lib}` on Windows) |
| `-l<lib>`, `-L<dir>`, `-Wl,...`, `-T`, `-e`, `--entry`, `-static`, `-nostdlib`, `-pie`, `-no-pie`, `-m32`, `*.o`, `*.obj`, `*.a`, `*.lib`, `*.s`, `*.S` | Forwarded to the linker or archiver |
| `-V`, `--version` | Print `hlc 0.5.5` and exit `0` |
| `-h`, `--help` | Print usage text and exit `0` |

### Portable Path Resolution (`H_HOME` & `os.exe_path()`)

`hlc` works from any working directory by locating `std/` and runtime archives via `$H_HOME`, `os.exe_path()` (using OS-native executable path lookup on Linux, macOS, FreeBSD, and Windows: `<exe_dir>/../share/h` for installed binaries, `<exe_dir>/../..` for repo builds), or `-I <dir>`.

### Bootstrap C Seeds

`build/bin/hlc` is the self-hosted H compiler. `bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz` exist only to build the first compiler on machines without `hlc` (including zero-LLVM builds with `NO_LLVM=1` / `--no-llvm`).

---

## 2. DWARF Debugging (`-g`)

Passing `-g` activates `Codegen.enable_debug()`:

- Emits module metadata flags `Debug Info Version = 3` and `Dwarf Version = 4`.
- Creates a `DICompileUnit` (producer `"hlc"`) and a `DIFile` per loaded module.
- Attaches a `DISubprogram` to every emitted H function and method.
- Updates the builder's current `DILocation` (`LLVMSetCurrentDebugLocation2`) as statements are emitted.
- Registers function parameters (`LLVMDIBuilderCreateParameterVariable`) and local variables (`LLVMDIBuilderCreateAutoVariable`) via `LLVMDIBuilderInsertDeclareRecordAtEnd` on LLVM 19+ (falling back cleanly via `dlsym` to `LLVMDIBuilderInsertDeclareAtEnd` on LLVM 15–18). Currently emits basic scalar and pointer DWARF types (`I64`, `I32`, `U8`, `F64`, `Bool`, `Ptr`); composite struct/class DWARF types are not emitted yet.
- Defaults to `-O0` (skipping `LLVMRunPasses`) and passes `-g` to the linker (plus `-rdynamic` on non-freestanding Linux/FreeBSD `-g` builds, `/PDBALTPATH:%_PDB%` on Windows, and `-ffile-prefix-map` on `--backend c -g`) so `gdb`, `lldb`, and H's built-in panic/crash stack traces resolve source file names and line numbers. Runtime stack traces (`runtime/hl_stacktrace.h`) run automatically in both GC and `--no-gc` binaries on `hl_panic`, bounds/slice panics, `Result.expect`, and fatal crash signals: on Linux/FreeBSD, `_Unwind_Backtrace` and `_Unwind_GetIP` are lazy-loaded via `dlsym`/`dlopen("libgcc_s.so.1")` (avoiding eager `libgcc_s.so.1` startup loading) and `addr2line`/`atos` lookup is deferred until a crash/panic actually formats a trace (16 KiB capture buffer, `sigaction()` `SIG_DFL` resets); Windows uses `RtlCaptureStackBackTrace`, `dbghelp.dll` (`SYMBOL_INFO.SizeOfStruct = 88`), and `SetUnhandledExceptionFilter`. `HL_BACKTRACE=0` disables backtraces and `HL_BACKTRACE_ADDR2LINE=0` skips external line resolution:

```bash
hlc -g examples/chaining_fn.hln -o chaining_fn
gdb ./chaining_fn
```

---

## 3. Native Test Runner (`hlc test`)

`hlc test [path]` automates unit testing:

- Defaults to `tests` when `path` is omitted.
- Accepts either a single `.hln` file or a directory containing `*_test.hln` files.
- Parses each file with `Lexer` and `Parser` to collect all top-level functions matching `test_*` with zero parameters, zero type parameters, and matching active `@[cfg(...)]` predicates (`--target` and `--cfg`).
- Synthesizes a temporary H harness importing `std/test` and the test file, runs `TypeChecker` + `Codegen`, executes the compiled test binary, prints per-test `PASS` / `FAIL` and check counts, and exits `1` on failure.

```bash
hlc test tests/
hlc test tests/http_and_ergonomics_test.hln -g
```

---

## 4. Built-in Compiler MCP Server (`hlc --mcp`)

`compiler/mcp.hln`, `compiler/mcp_extra.hln`, and `compiler/mcp_json.hln` provide a built-in JSON-RPC 2.0 Model Context Protocol (MCP) server inside `hlc`. The stdio transport (`McpStdio`) auto-detects both `Content-Length` headers (bounded to `64 MiB`) and newline-delimited JSON, negotiates MCP protocol versions `2024-11-05`, `2025-03-26`, and `2025-06-18`, and exposes read-only resources (`hlc://compiler/info`, `hlc://targets`, `hlc://stdlib/modules`, plus resource template `hlc://stdlib/module/{relpath}` confined under the resolved `std/` directory) and built-in prompts (`audit_nogc_safety`, `verify_c_abi_layout`, `check_freestanding_compat`).

```bash
# Safe-by-default static/compile-only server confined to ./project
hlc --mcp --mcp-root ./project

# Opt in to executing unit tests via hl_run_tests
hlc --mcp --mcp-root ./project --mcp-allow-exec
```

- **Path confinement** (`--mcp-root <dir>`): Every file path, `include_dirs` entry, output path, key file, and certificate `entry_path`/`artifact.path` is canonicalized (resolving existing ancestor directories via `realpath`) and rejected if it escapes `<dir>`.
- **Safe-by-default execution policy:** Compiled user code is never executed unless `--mcp-allow-exec` is passed (`hl_build` runs `hlc build` without executing the target binary, and `hl_run_tests` is hidden from `tools/list` and rejected unless `--mcp-allow-exec` is active).

| MCP Tool | Purpose |
| :--- | :--- |
| `hl_check` | In-memory parse, typecheck, `@[nogc]`, `static_assert`, and `Pass 2d` region escape diagnostics (supports unsaved `source_text` overlay) |
| `hl_abi_layout` | Target-aware `struct`/`union`/`enum` byte sizes, alignments, bit/byte field offsets, and optional C11 header preview |
| `hl_diff_abi` | Cross-target `tc_compute_agg_layout` diff reporting differing aggregates, fields, sizes, offsets, and summary across two targets |
| `hl_check_manifest` | Read-only `h.toml` and offline `h.lock` inspection confined to `--mcp-root` |
| `hl_inspect_symbols` | Typed functions, methods, aggregates, enums, interfaces, globals, `@[nogc]`/`@[export]`/`callconv`/`priv`/`weak` metadata, and `Pass 2d` region escape summaries (`region_ret_param_mask`, `region_gc_param_mask`, `region_stores_escape`) |
| `hl_emit_ir` | In-memory C11 (`format='c'`), verified LLVM IR (`format='llvm'`), or C11 header (`format='c_header'`), with symbol filtering and UTF-8-safe byte pagination (`max_bytes`, default `65536`) |
| `hl_build` | Compiles a file or `h.toml` project (`-O0..3`, `-c`, `--shared`, `--static-lib`, `--no-gc`, `--freestanding`, `--target`, `backend`, `cpu`, `debug`, `pic`, `symbol_prefix`, `cfg`, `include_dirs`) returning `artifact_bytes` and `artifact_sha256`, with optional `cert_out` / `cert_key` |
| `hl_emit_cert` | Emits an on-disk or in-response `hlc.proof_certificate.v1` JSON certificate (requires on-disk `path`) |
| `hl_verify_cert` | Independently verifies canonical SHA-256, optional/required Ed25519 signature, source Merkle hashes, artifact SHA-256, and replayed frontend obligations |
| `hl_run_tests` | Runs `hlc test` on a test file or directory (advertised and permitted only when `--mcp-allow-exec` is enabled) |

---

## 5. Proof Certificates (`--emit-cert`, `hlc check`, `cert-keygen`, `verify-cert`)

`compiler/cert.hln`, `std/crypto/ml_dsa_87.hln`, `std/hash/sha384.hln`, and `compiler/ed25519.hln` generate and independently replay deterministic JSON proof certificates (schema `hlc.proof_certificate.v1`) bound with FIPS 180-4 SHA-256/SHA-384 and optional FIPS 204 ML-DSA-87 (CNSA 2.0) or legacy RFC 8032 Ed25519 signatures.

```bash
# 1. Generate a CNSA 2.0 ML-DSA-87 signing keypair (or omit --cert-alg for legacy Ed25519)
hlc cert-keygen --cert-alg ml-dsa-87 -o release

# 2. Check or build while emitting a signed proof certificate
hlc check --no-gc src/main.hln --emit-cert main.hlcert.json --cert-key release.key
hlc build src/main.hln -o app --emit-cert app.hlcert.json --cert-key release.key

# 3. Independently verify hashes, ML-DSA-87 signature, artifact, and replayed obligations
hlc verify-cert app.hlcert.json --pubkey release.pub --require-cnsa2 --artifact app
```

Environment variable fallbacks: `$HLC_CERT_KEY` supplies the private signing seed when `--cert-key` is omitted, `$HLC_CERT_PUBKEY` supplies the trusted public key when `--pubkey` is omitted, and `HLC_REQUIRE_CNSA2=1` enforces `--require-cnsa2`.

### Certificate Schema & Verification Steps

- **Recorded sections:** `schema`, `scope_statement`, `compiler` (version, backend, entry path, resolved target/ABI/flags/deps), `source_merkle` (sorted module paths, byte lengths, SHA-256 digests, optional `h.lock` SHA-256, and `merkle_root_sha256`), `artifact` (kind, path, bytes, SHA-256, or `check_only`), `obligations` (`type_and_nil_soundness`, `nogc_allocation_freedom`, `lexical_region_non_escape`, `pattern_and_type_well_foundedness`, `static_assertions`, `c_abi_layout_witnesses`), `certificate_sha256`, `certificate_sha384`, and optional `signature` (`ml-dsa-87-sha384` or legacy `ed25519-sha256`).
- **Verification checks** (`hlc verify-cert`): Recomputes canonical `certificate_sha256` and `certificate_sha384`, verifies the ML-DSA-87 or Ed25519 signature (failing if `--require-sig` / `--require-cnsa2` / `--pubkey` is unmet), re-hashes every referenced `.hln` module and `h.lock` on disk to verify `merkle_root_sha256`, hashes the compiled artifact (or `--artifact <bin>`) if present, and replays `ModuleLoader` + `TypeChecker` in full to confirm replayed module counts, canonical paths, SHA-256 digests, proof obligations, and C-ABI witnesses match `source_merkle.modules`.

> **Documented Scope & Limits** (`cert_scope_statement`): Proof certificates certify static type soundness, non-null `T?` flow-narrowing, transitive `@[nogc]` allocation freedom, lexical `with_arena` region non-escape, `match` exhaustiveness, acyclic value types, compile-time `static_assert` witnesses, and target C-ABI layouts discharged by the `hlc` frontend verifier, bound via FIPS 180-4 SHA-256/SHA-384 and optional FIPS 204 ML-DSA-87 (CNSA 2.0) or legacy RFC 8032 Ed25519 signatures to the transitive `.hln` source graph and emitted artifact. They do **not** prove arbitrary functional postconditions or formal verification of backend machine-code generation.

---

## 6. Canonical Source Formatter (`hlfmt`)

`tools/hlfmt.hln` (`hlfmt`) formats `.hln` and HV `.hlv` source files (including `meta` and `on` policy blocks) according to canonical H style:

```bash
# Format to stdout
hlfmt examples/vec2.hln

# Rewrite files in place
hlfmt --write src/main.hln src/util.hln

# CI check mode (exits 1 if any file differs from canonical formatting)
hlfmt --check compiler/*.hln std/*.hln
```

### Formatting Rules

- **Indentation:** 2 spaces per block level (`def`, `priv def`, `mut def`, `@[...] def`, `struct`, `union`, `class`, `enum`, `interface`, `if`/`elsif`/`else`, `unless`, `while`, `for`, `do ... end`); bodyless `def` signatures inside `interface` stay unindented.
- `match` alignment: `when` and `else` arms align with their enclosing `match`, while arm bodies indent one level deeper.
- **Multi-line continuation:** Lines starting with `.` or `&.` indent one extra level, trailing `\` continuations indent the next line, and open `( ... )`, `[ ... ]`, or `{ ... }` groups indent inner lines by bracket nesting depth.
- **String/comment awareness:** Token scanning ignores keywords inside strings, character literals, and `#` comments, preserves single-line closures (`fn(x: I64) -> I64 do x * 2 end`), and rejects unknown `--flags`.
- **Whitespace hygiene:** Strips trailing whitespace, collapses consecutive blank lines to at most one, and ensures a single trailing newline.

---

## 7. Package Manager (`hlpkg`)

`tools/hlpkg.hln` (`hlpkg 0.5.5`) manages `h.toml` projects and `h.lock` SHA-256 dependency locks in `$H_PKG_CACHE` using pure H (`std/http`, `std/tls`, `std/hash/sha256`, `std/archive/tar`, and `std/compress/zip`):

| Command | Behavior |
| :--- | :--- |
| `hlpkg seed [--hv] [name]` | Creates `h.toml`, `src/main.hln` (or `src/main.hlv` with `--hv`), and `tests/` |
| `hlpkg pin [--dev] [--offline] <hllib \| owner/repo[@tag] \| https://... \| ../path> [--name <alias>]` | Adds an official `hllibs` shorthand, GitHub repo (resolving latest release/tag or `HEAD` when omitted unless `--offline`), URL, or path dependency to `h.toml` and pins its SHA-256 checksum in `h.lock` |
| `hlpkg sync [--dev] [--locked] [--offline] [dir]` | Downloads missing archives, verifies SHA-256 hashes, and extracts `.tar.gz`/`.tgz`/`.tar`/`.zip` packages into `$H_PKG_CACHE` |
| `hlpkg update [name] [--tag <tag> \| --rev <sha> \| --latest]` | Refreshes or bumps pinned remote dependencies (`--latest` updates unpatched GitHub deps) and rewrites `h.lock` with rollback on failure |
| `hlpkg tree [--dev] [--offline] [dir]` | Displays direct and transitive dependencies, `[patch]` overrides, memory tags, and SHA-256 prefixes |
| `hlpkg verify [--dev] [--strict-memory] [dir]` | Verifies `h.lock` entries, `.hl_ok` cache markers, local path dependencies, and dependency memory requirements offline |
| `hlpkg memory [--dev] [--strict-memory] [--offline] [dir]` | Audits declared `memory` / `[memory]` contracts across the package and its dependency graph |
| `hlpkg install <hllib \| owner/repo[@tag] \| https://... \| ./path> [--name <bin>] [--opt <0-3>] [--bin-dir <dir>] [--desktop \| --no-desktop] [--runtime <obj>] [--locked] [--offline]` | Builds and installs a standalone H (or HV when `entry` ends in `.hlv`, dispatching to `hvc build`) CLI binary into `~/.local/bin` (or `$H_BIN_DIR`). On Linux/FreeBSD, installs matching `.desktop` entries and `.svg`/`.png` icons under `$XDG_DATA_HOME` (running `update-desktop-database` and `gtk-update-icon-cache` when present), quoting/escaping `Exec=` paths with spaces or special characters while keeping `TryExec=` unquoted; `--desktop` forces registration with `--bin-dir` and `--no-desktop` opts out |
| `hlpkg drop <name>` | Removes a dependency from `h.toml` and prunes `h.lock` |
| `-V`, `--version` | Prints `hlpkg 0.5.5` |

### Official `hllibs` Monorepo (45 Packages)

[`hlangdev/hllibs`](https://github.com/hlangdev/hllibs) ships 45 H packages (44 Apache-2.0 and `hlgpu` under BSD 3-Clause) that can be pinned as a whole (`hlpkg pin hllibs`), via `subdir = "<pkg>"` in `h.toml`, or via any of the 45 built-in `hlpkg pin <pkg>` package shorthands:

- **Windowing, Graphics, UI & Audio:** `hlwin` (Wayland, X11, Win32, Cocoa), `hlgpu` (Vulkan 1.1+ compute runtime & SPIR-V 1.3 builder, BSD 3-Clause), `hlgraphics` (2D SDF, FreeType sans/serif, Vulkan), `hlgui` (`@[nogc]` 2-pass layout engine, app runner, immediate-mode widgets, 17 theme presets, `ThemePack` TOML/JSON themes), `hlshaders` (SPIR-V PBR/ocean/cloth), `hlflock` (100k-bird CPU/GPU boids demo), `hl_gltf` (glTF 2.0/GLB), `hl_image` (PNG/JPEG/QOI/TGA/BMP/PPM), `hl_svg` (typed SVG builder/parser on `hl_xml`), `hl_pdf` (PDF 1.4 writer with Base-14 fonts & RGB XObjects), `hl_audio` (DSP, WAV/QOA/FLAC/HLAV, spatial audio), `hl_gamepad` (`evdev`/XInput/IOKit), `hl_prism` (82-language repo architecture analyzer with GUI/TUI/HTML/SVG/JSON outputs and optional HV worker)
- **Games, Math & ML:** `hl_linalg` (`@[nogc]` vectors/matrices/quaternions), `hl_math_big` (arbitrary-precision `BigInt` & exact scaled `Decimal`), `hl_physics` (2D/3D collision, BVH, rigid bodies), `hl_ecs` (generational ECS & scheduler), `hltensor` (quantized GEMV/GEMM, Vulkan `TensorGpu`, `GpuPrefill`, LoRA I/O, hybrid Mamba-2/Nemotron-H & Qwen3-MoE, `.safetensors`, BPE), `hlqlora` (Vulkan LoRA/QLoRA SFT trainer & CLI with `VK_KHR_cooperative_matrix` WMMA acceleration)
- **Networking, Web & Storage:** `hlev` (`epoll`/`kqueue`/IOCP event loop), `hl_web` (HTTP/1.1 router, middleware, SSE), `hl_ws` (RFC 6455 WebSockets), `hl_dns` (RFC 1035 wire codec, `resolv.conf`, UDP/TCP client), `hl_redis` (RESP2/RESP3 client & pub/sub), `hl_pg` (PostgreSQL v3 wire client, TLS, SCRAM-SHA-256), `hl_sqlite` (dynamic SQLite3 driver), `hl_nogc_io` (`@[nogc]`/`--no-gc` file I/O, IPv4 sockets & arena parsers)
- **Concurrency, Crypto, Auth & Compression:** `hl_pool` (thread pool, channels, locks, `TaskScope`), `hl_crypto` (SHA-3, Argon2id, BLAKE3, AEAD, X25519, Ed25519, ML-KEM, X-Wing, ML-DSA), `hl_auth` (JWT/JWS, JWKS, HOTP/TOTP, PKCE S256), `hl_zip` (HLZ1, LZ4, Zstd), `hl_zbench` (zip/tensor benchmarks)
- **Formats, Dev Tools, CLI & Terminal:** `hl_cli` (flags/subcommands/completions), `hl_tui` (cell-buffer TUI, dashboard widgets & charts), `hl_datetime` (RFC 3339, TZif & HTTP dates), `hl_cron` (5-field UTC cron parser & `next_fire`), `hl_glob` (glob matcher, `.gitignore`, recursive walker), `hl_diff` (Myers line diff, unified patch, 3-way merge), `hl_prop` (property-based testing PRNG & shrinking), `hl_metrics` (Prometheus exposition & W3C Trace Context), `hl_mime` (MIME headers, quoted-printable, multipart, RFC 5322), `hl_yaml` (YAML parser/emitter), `hl_markdown` (CommonMark/GFM), `hl_xml` (XML 1.0 tokenizer/DOM), `hl_wire` (MessagePack, CBOR, Protobuf)

---

## 8. Zero-LLVM Semantic Language Server (`hl-lsp`)

`tools/hl_lsp.hln` (`hl-lsp`) implements a JSON-RPC 2.0 Language Server over stdio (`Content-Length` framing bounded to `64 MiB`). Because `compiler/typecheck.hln` is written in pure H with **zero `libLLVM` dependency**, `hl-lsp` imports the exact same frontend and typechecker modules as `hlc` (`compiler/token.hln`, `compiler/lexer.hln`, `compiler/ast.hln`, `compiler/parser.hln`, and `compiler/typecheck.hln`) plus `tools/hlproj_core.hln` while linking **zero `libLLVM`**.

### Current Scope & Supported Requests

Diagnostics run the full multi-module typechecker (`TypeChecker.check_modules`) across unsaved canonical file overlays (`overlay_docs`) and imported project modules (including in-memory typed H synthesis for direct `.hpp`/`.hh`/`.hxx`/`.h` and `.v` imports), and also surface unresolved projectional hole warnings (`hlproj_core`). `LspLoader` discovers `h.toml`, `src/`, local `[patch]` overrides, and cached `h.lock` dependencies (`manifest.collect_cached_dep_dirs`), filters imports by `@[cfg]` predicates, decodes percent-encoded `file://` URIs (including `file://localhost/` and Windows drive paths), converts UTF-16 LSP character offsets into byte offsets, and returns JSON-RPC errors (`-32700`, `-32601`, `-32602`) for invalid payloads or requests. Go-to-definition, hover, outline symbols, selection ranges, `@[nogc]` and projectional code actions, and dot/prefix completions operate across the open overlay and loaded imports.

| Method | Behavior |
| :--- | :--- |
| `initialize` | Advertises `textDocumentSync: 1` (full sync), `documentSymbolProvider`, `definitionProvider`, `hoverProvider`, `completionProvider` (trigger character `.`), `selectionRangeProvider`, `codeActionProvider`, `executeCommandProvider` (`h.projectionalEdit`), and server info `hl-lsp 0.1.0` |
| `textDocument/didOpen`, `didChange`, `didClose` | Maintains a canonical-path unsaved overlay map, loads imported modules via `LspLoader` (supporting relative paths, `src/`, `[patch]` paths, cached `h.lock` deps, `std/`, and `$H_HOME/std/`), runs `TypeChecker.check_modules`, and publishes multi-diagnostic semantic/type errors, lexer/parser errors, import-line cross-file failures, and projectional hole warnings via `textDocument/publishDiagnostics`. For HV `.hlv` documents, runs `hvc check --explain-flow` and publishes compiler errors plus inline `hvc-flow` provenance diagnostics |
| `textDocument/documentSymbol` | Returns outline symbols for `interface`, `type` aliases, `enum`, `struct`, `union`, `class`, `Type.method`, `const`, module globals, `extern` declarations, and top-level `def` declarations in the open file |
| `textDocument/definition` | Jumps to declarations (including `type` aliases) across the open document and loaded imported modules (including dot-qualified `alias.sym` and `Type.member` targets) |
| `textDocument/hover` | Displays formatted Markdown signatures (`@[nogc]`, `mut def`, `type` aliases, generic type parameters & bounds, parameter/field/global/extern types, return types, variants) plus `Memory:` / `Strategy:` / `Allocation:` diagnostics across functions, types, and bindings |
| `textDocument/completion` | Suggests H keywords, built-in types, `type` aliases, local/imported declarations, and dot-qualified `alias.` / `Type.` members with prefix filtering |
| `textDocument/selectionRange` | Computes nested AST-guided selection ranges from `hlproj_core` for cursor positions |
| `textDocument/codeAction` | Offers `"Add @[nogc] attribute"` on GC-free `def`/`mut def` functions (or `"Add @[nogc] attribute to '<helper>'"` on calls to GC-free same-file helpers), plus projectional wrap/unwrap/hole-fill actions |
| `workspace/executeCommand` | Executes `h.projectionalEdit` (`[uri, op, node_id, arg?]`), returning the edit result and triggering `workspace/applyEdit` when supported by the client |
| `h/projectionalView`, `h/projectionalTree`, `h/projectionalHoles`, `h/projectionalEdit` | Custom LSP endpoints exposing projection rendering (`outline`, `tree`, `table`, `source`, `json`), JSON AST trees, hole locations, and structural AST edits |
| `shutdown`, `exit` | Clean protocol shutdown (`exit` returns `0` after `shutdown`, `1` otherwise) |

---

## 9. Projectional Editor (`hlproj`)

`tools/hlproj.hln` (`hlproj 0.1.0`) and `tools/hlproj_core.hln` implement a structural AST projection engine, terminal TUI, and JSON-RPC 2.0 server over `.hln` files (linking zero `libLLVM` and zero `libgc`).

```bash
# Render projection views and inspect typed holes
hlproj view src/main.hln --mode=outline --ids
hlproj view src/main.hln --mode=json --holes

# Apply structural AST edits
hlproj apply src/main.hln --op=wrap_arena --node=12 --in-place

# Verify zero syntax errors and zero unresolved holes
hlproj check src/main.hln

# Launch interactive terminal editor (or line REPL when non-TTY / on Windows)
hlproj edit src/main.hln

# Run JSON-RPC 2.0 server over stdio
hlproj serve
```

- **Projection views** (`--mode`): `source`, `outline`, `tree`, `table`, and `json` (with `--ids` node tags and `--holes` listing).
- **Typed structural holes:** `__hole_expr__`, `HoleType`, `__hole_stmt__`, and `__hole_pat__` (rendered visually as `⟨?Expr⟩`, `⟨?Type⟩`, `⟨?Stmt⟩`, `⟨?Pattern⟩`). `hlproj check` fails if any syntax error or unresolved hole remains.
- **Structural ops** (`--op`): `rename`, `fill_hole`, `delete`, `wrap_if`, `wrap_while`, `wrap_arena`, `wrap_match`, `unwrap`, `move_up`, `move_down`, `toggle_priv`, `toggle_mut`, `toggle_nogc`, `insert_before`, `insert_after`, `insert_child`, `extract_let`, `undo`, and `redo`.
- **Interactive TUI** (`hlproj edit`) & **RPC** (`hlproj serve`): On POSIX TTYs, `hlproj edit` runs a raw-mode terminal interface with view switching (`1`–`4`), tree navigation (`h`/`j`/`k`/`l`/arrows), hole jumping (`Tab`), and in-place structural edits (`w`, `u`, `r`, `i`, `o`, `a`, `x`, `p`, `g`, `t`, `d`, `z`/`y`, `s`), falling back to a line REPL on non-TTYs or Windows. `hlproj serve` handles `Content-Length` (up to `64 MiB`) and newline-delimited JSON-RPC (`load`, `view`, `apply`, `selectionRanges`, `codeActions`, `holes`, `undo`, `redo`, `shutdown`, `exit`).

---

## 10. Standalone Installation & Editor Integrations

### Standalone Install (`scripts/install.sh`)

```bash
./scripts/install.sh [--prefix=<dir>] [--no-build]
```

Installs all 9 binaries (`hlc`, `hlfmt`, `hl-lsp`, `hlproj`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, and `hlrun`) to `$PREFIX/bin` (default `$HOME/.local/bin`), installs `libhl_runtime_h.o`, `libhl_runtime_nogc.a` (if present), and `std/` (all 53 modules across `std/`, `std/interop/`, `std/hash/`, `std/crypto/`, `std/compress/`, and `std/archive/`) to `$PREFIX/share/h/`, and installs manual pages to `$PREFIX/share/man/man{1,3,7}/`.

### Editor Integrations (`editors/`)

| Editor / Tool | Directory | Highlights & Indent | LSP / Formatting / Projectional |
| :--- | :--- | :--- | :--- |
| **Vim** | `editors/vim/` | `syntax/h.vim`, `indent/h.vim`, `matchit` | `:HFormat`, `:compiler hlc`, `:HProjView`/`:HProjEdit`/`:HProjApply`, `vim-lsp`/`yegappan/lsp`/`coc.nvim` configs |
| **Neovim** | `editors/neovim/` | Pair with `editors/vim/` or `editors/tree-sitter-h/` | `h.lua` (`vim.lsp.config` / `vim.lsp.start` for `hl-lsp`), `:HFormat`, `:HProjView`, `:HProjEdit`, `:HProjWrap`, `:HProjUnwrap`, `:HProjNextHole` |
| **Emacs** | `editors/emacs/` | `h-mode.el` font-lock, `h-indent-line`, Imenu, `hlc` error regex | Automatic `eglot` hook, `M-x h-format-buffer`, `h-proj-view` (`C-c C-p v`), `h-proj-apply` (`C-c C-p a`), `h-proj-next-hole` (`C-c C-p h`) |
| **VS Code** | `editors/vscode/` | TextMate `h.tmLanguage.json`, `language-configuration.json` | Contributes `hlproj` task/command definitions; wire `hl-lsp` over stdio for language ID `h` with any generic LSP extension |
| **Helix** | `editors/helix/` | Tree-sitter `queries/h/` (`highlights`, `indents`, `folds`, `locals`) | `languages.toml` configures `hl-lsp` (`hx --grammar fetch && hx --grammar build`) |
| **Zed** | `editors/zed/` | Tree-sitter dev extension (`indents.scm`, `brackets.scm`, `outline.scm`) | Uses CLI `hlfmt`; no bundled WASM `hl-lsp` wrapper yet |
| **Kate / KDE** | `editors/kate/` | KSyntaxHighlighting `h.xml` | `lspclient.json` snippet for `hl-lsp` |
| **Sublime Text** | `editors/sublime/` | `H.sublime-syntax`, 2-space settings, Symbol List | `LSP` package config for `hl-lsp` |
| **GNU nano** | `editors/nano/` | `h.nanorc` (2-space `tabgives`, `#` comments) | CLI `hlfmt` |
| **Micro** | `editors/micro/` | `h.yaml` syntax & filetype detection | CLI `hlfmt` |
| **Tree-sitter** | `editors/tree-sitter-h/` | Shared `grammar.js` + `queries/*.scm` (`highlights`, `indents`, `folds`, `locals`) | Shared parser for Helix, Zed, and Neovim |

---

## 11. Binding Generators & Standalone Apps

### C++ Binding Generator (`hl-bindgen-cpp`)

`tools/hl_bindgen_cpp.hln` (`hl-bindgen-cpp`) generates `extern "C"` C++17 shims and H wrapper bindings (mapping POD C++ structs with `: width` and `: 0` bitfields to `@[repr(C)]` H structs):

```bash
hl-bindgen-cpp <header.hpp> \
  --out-cpp <shim.cpp> \
  --out-hl <bindings.hln> \
  [--abi <itanium|msvc>] [--dll] \
  [--inst <fn>:<cpp_type>]
```

### V Binding Generator (`hl-bindgen-v`)

`tools/hl_bindgen_v.hln` (`hl-bindgen-v`) generates bidirectional bindings between V and H (supporting single `.v` files or module directories, `--emit-v-shim` for regular `pub fn`/methods/`?T`/`!T`, and `--from-h` for generating V modules from freestanding H exports):

```bash
hl-bindgen-v <source.v|dir> --out-hl <bindings.hln> [--emit-v-shim <shim.v>] [--shim-prefix <pfx>]
hl-bindgen-v --from-h <lib.hln> --out-v <bindings.v> [--module <name>] [--header <lib.h>] [--obj <lib.o>] [--lib <name>]
```

See [Foreign Interop](Foreign-Interop.md) for details on both generators.

### Standalone Pure-H Applications (`hlcheck` & `hlrun`)

- **`apps/hlcheck/` (`hlcheck`):** Recursive directory/file checker validating dangling symlinks, UTF-8 hygiene, LF line endings, trailing newlines, optional `--trailing-ws`, `--all`, `--no-final-newline`, `--ext <exts>`, and `.json` syntax (`--json`).
- **`apps/hlrun/` (`hlrun`):** Directory executable and `tasks.json` runner (`--list`, `--check`, `--capture`, `--json` with `--capture`, and `-- <args...>`) using shell-free `std/process`. Both apps link zero `libLLVM` and zero `libgc`.

---

## 12. Makefile Targets & LLVM Detection

`scripts/bootstrap.sh` probes `llvm-config-23` down through `llvm-config-15`, then `llvm-config` (or builds with `NO_LLVM=1` / `--no-llvm` using `bootstrap/hlc_seed_nollvm.c.gz` and C backend mode when LLVM is absent, older than 15, or disabled). This tree is developed with LLVM 22–23.

| Command | What it does |
| :--- | :--- |
| `make bootstrap` | Decompresses and compiles `bootstrap/hlc_seed.c.gz` (or `bootstrap/hlc_seed_nollvm.c.gz` under `NO_LLVM=1`), builds `build/bin/hlc` and the tools, and checks the fixed point and the C snapshot |
| `make test` | Runs `scripts/test-all.sh`: H tests, examples, spec checks, and interop |
| `make self` | Rebuilds from an existing `build/bin/hlc` |
| `make snapshot` | Regenerates `bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz` with `hlc --emit-c` and `gzip -n -9` |
| `make windows` | Cross-builds Windows executables with MinGW |
| `make sbom` | Runs `scripts/generate-sbom.sh` to emit CycloneDX 1.5 and SPDX 2.3 JSON SBOMs under `build/sbom/` |
| `make install` | Runs `scripts/install.sh` |

---

Next: [Compiler Architecture](Compiler-Architecture.md)
