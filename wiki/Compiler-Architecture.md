# Compiler Architecture

**H** is an ahead-of-time compiler built in H with release builds targeting **Linux** (`x86_64`, `aarch64`), **Windows** (`x86_64`), **macOS** (`arm64`), and **FreeBSD** (`x86_64`), plus freestanding **WebAssembly** (`wasm32-unknown-unknown`) and LLVM cross-compilation support for ARM targets (`armv7a-linux-gnueabihf`, `arm-none-eabi`) and 32-bit `i686`/Win32. It emits LLVM IR through LLVM-C (`--backend llvm`, optional via `NO_LLVM=1` / `--no-llvm`) or C11 via `compiler/c_emit.hln` (`--backend c` for the compiler subset), and links via `gcc`, `clang`, MinGW, `lld-link`, MSVC `link.exe`, or `wasm-ld`. `scripts/bootstrap.sh` probes `llvm-config` from 23 down through 14 (falling back to `NO_LLVM=1` when `llvm-config` is absent). This tree is developed with LLVM 22–23.

`hlc` runs `compiler/loader.hln` (`ModuleLoader`), `compiler/typecheck.hln` (with `compiler/region.hln`, no LLVM), and then either `compiler/codegen.hln` (`--backend llvm`) or `compiler/c_emit.hln` (`--backend c`). `hl-lsp` uses the same `TypeChecker` alongside `tools/hlproj_core.hln`. `compiler/mcp.hln`, `compiler/mcp_extra.hln`, and `compiler/mcp_json.hln` expose the built-in MCP server (`hlc --mcp`), and `compiler/cert.hln` + `compiler/ed25519.hln` emit and independently replay proof certificates (`--emit-cert`, `verify-cert`). The collector is `runtime/hl_gc.hln`. The runtime beside it is `runtime/hl_runtime.hln` (with `runtime/hl_nogc_rt.c` for `--no-gc`). A machine with no `hlc` builds the first one from `bootstrap/hlc_seed.c.gz` (or `bootstrap/hlc_seed_nollvm.c.gz` under `NO_LLVM=1`).

---

## 1. C Snapshot vs. Self-Hosted Compiler

| Component | C snapshot (`bootstrap/hlc_seed.c.gz`, `bootstrap/hlc_seed_nollvm.c.gz`, `runtime/hl_runtime.c`) | Self-hosted toolchain (`compiler/`, `runtime/*.hln`) |
| :--- | :--- | :--- |
| Implementation language | Gzip-compressed C11 emitted by `hlc --emit-c` | H (`.hln`) |
| Role | Builds the first `hlc` on a machine with GCC or Clang (with LLVM, or zero-LLVM under `NO_LLVM=1`) and no `hlc` | The compiler, the collector, the runtime object, and the tools |
| Language coverage | The compiler bootstrap subset emitted by `compiler/c_emit.hln` | The full language, including generics, interfaces, inline `asm`, and cross-ABI interop |
| Semantic analysis | The emitted copy of `compiler/typecheck.hln` | `compiler/typecheck.hln`, followed by `compiler/codegen.hln` (`--backend llvm`) or `compiler/c_emit.hln` (`--backend c`) |
| LLVM integration | The same LLVM-C calls written out as C prototypes (omitted in `hlc_seed_nollvm.c.gz`) | `compiler/llvm_c.hln` |

`scripts/bootstrap.sh` probes `llvm-config-23` through `llvm-config-15`, then `llvm-config` (plus Homebrew/ports prefixes on macOS and FreeBSD). Codegen uses opaque pointers (LLVM 15+) and `-g` resolves `LLVMDIBuilderInsertDeclareRecordAtEnd` on LLVM 19+ with a runtime fallback to `LLVMDIBuilderInsertDeclareAtEnd` on LLVM 15–18; LLVM 15 is the oldest supported LLVM version when LLVM is enabled.

---

## 2. Compilation Pipeline & Shared Typechecker Architecture

```mermaid
flowchart LR
    Src[".hln Source + h.toml / h.lock"] --> Loader["ModuleLoader (compiler/loader.hln / LspLoader)"]
    Loader --> Lex["Lexer (compiler/lexer.hln)"]
    Lex --> Parse["Parser (compiler/parser.hln)"]
    Parse --> TC["Typechecker (compiler/typecheck.hln + region.hln)<br/>H, no LLVM"]
    TC -->|"diagnostics + hlproj_core"| LSP["hl-lsp / hlproj<br/>JSON-RPC 2.0 stdio"]
    TC -->|"--emit-cert / verify-cert"| Cert["Proof Certs (compiler/cert.hln + ed25519.hln)<br/>SHA-256 + Ed25519"]
    TC -->|"--backend c / --emit-c / --emit-c-header"| CE["C Emitter (compiler/c_emit.hln)<br/>C11 snapshot or .h header"]
    TC -->|"accepted program"| CG["Codegen (compiler/codegen.hln)<br/>emits LLVM IR"]
    CG --> Opt["LLVMRunPasses<br/>default&lt;O1|O2|O3&gt;<br/>(skipped at -O0 / -g)"]
    Opt --> Obj["TargetMachine Emit (.o/.obj) + Cache / Link"]
```

---

## 3. Self-Hosting & Fixed-Point Verification

```mermaid
flowchart LR
    Seed["C compiler + bootstrap/hlc_seed.c.gz"] -->|"compile runtime and compiler/"| Hlc["build/bin/hlc"]
    Hlc -->|"compile compiler/ again"| Hlc2["hlc2"]
    Hlc2 -->|"compile compiler/ again"| Hlc3["hlc3"]
    Hlc --> Check{"cmp: binaries match (or .o objects on Darwin)"}
    Hlc2 --> Check
    Hlc3 --> Check
```

`make bootstrap` (`scripts/bootstrap.sh`) runs that comparison (`cmp` on linked binaries on Linux/FreeBSD, or `cmp` on compiler `-c` object files on macOS where ad-hoc Mach-O code signatures embed output filenames). It also verifies that `hlc --emit-c compiler/` writes byte-for-byte identical output to the decompressed `bootstrap/hlc_seed.c.gz` (or `bootstrap/hlc_seed_nollvm.c.gz` when `NO_LLVM=1` is set), and builds the 8 pure-H tools and apps (`hlfmt`, `hl-lsp`, `hlproj`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, and `hlrun`), checking that none link `libgc` and none of the tools/apps link `libLLVM`. `make self` (`scripts/build-self.sh`) runs the same runtime, fixed-point, tool (`hlproj` included), and H test steps from an existing `hlc` binary. `make test` then runs `scripts/test-all.sh`.

---

## 4. Runtime (`runtime/hl_runtime.hln`, `runtime/hl_gc.hln` & `runtime/hl_nogc_rt.c`)

`runtime/hl_runtime.hln` and `runtime/hl_gc.hln` export the C ABI in `runtime/hl_runtime.h`, paired with the portable OS layer (`runtime/hl_os.c` on Linux/macOS/FreeBSD, `runtime/hl_os_win32.c` on Win32), TLS client (`runtime/hl_tls.c`), dynamic shared-library bridge (`runtime/hl_ffi.c`), and standalone no-GC runtime (`runtime/hl_nogc_rt.c`). Allocation in normal builds goes through `hl_gc_alloc`, `hl_gc_alloc_atomic`, `hl_gc_alloc_small`, and `hl_gc_alloc_typed` in `runtime/hl_gc.hln`, backed by 64 KiB BIBOP slabs, per-thread TLAB bump/slot bins (`HL_GC_TLAB_CAP = 256`), single-threaded `.bss` TLAB state (`g_hl_gc_st_*` flushed on multithreaded transition), atomic scalar slabs, and 64-word field pointer bitmasks alongside conservative stack/root scanning. `runtime/hl_runtime.c` remains for `bootstrap/hlc_seed.c.gz` and `NO_LLVM=1` C bootstrap builds. Normal programs link `libhl_runtime_h.o` (POSIX) or `libhl_runtime_win.{a,lib}` (Windows) with zero `libgc`; `--no-gc` builds link `libhl_runtime_nogc.a` / `libhl_runtime_nogc_win.{a,lib}` (`hl_nogc_rt.c` + `hl_ffi.c`, providing `hl_nogc_set_args`, `hl_argc`/`hl_argv`, `hl_cpu_count`, `hl_cpu_arm_caps`, `hl_time_monotonic_ns`, `hl_time_sleep_ms`, `hl_manual_alloc`/`hl_manual_free`, `hl_arena_create`/`hl_arena_alloc`/`hl_arena_destroy`, and `HlMemStats` counters with zero `hl_gc_*` symbols); `--freestanding` builds link no runtime archive or libc.

Exported symbol groups:

- **Initialization, CLI args & host ID:** `hl_init`, `hl_init_args` (calls `hl_gc_init`), `hl_nogc_set_args`, `hl_argc`, `hl_argv`, `hl_getpid`, `hl_exe_path`, `hl_os_name`, `hl_arch_name`, `hl_process_exit`.
- **GC allocation & TLAB/STW hooks:** `hl_gc_init`, `hl_gc_alloc`, `hl_gc_alloc_atomic`, `hl_gc_alloc_small`, `hl_gc_alloc_typed`, `hl_gc_set_thread_tlab`, `hl_gc_notify_multithreaded`, `hl_gc_add_root`, `hl_gc_remove_root`, `hl_gc_collect`, `hl_gc_live_bytes`, `hl_gc_total_collections`, `hl_gc_stats_snapshot`, `hl_gc_stats_reset`, plus `hl_os_gc_stop_and_scan`, `hl_os_gc_stop_and_scan_ex`, `hl_os_gc_alloc_slab`, `hl_os_gc_free_slab`, and `hl_os_gc_tlab` in `hl_os.c` / `hl_os_win32.c`.
- **Memory profiling & `HlMemStats`** (`--mem-profile` / `--mem-trace`): `HlMemStats` (104-byte C struct in `hl_runtime.h` matching `MemStats` in `std/mem_profile.hln`), `hl_mem_stats_snapshot`, `hl_mem_stats_reset`, `hl_mem_profile_set_enabled`, `hl_mem_profile_is_enabled`, `hl_mem_profile_set_trace`, `hl_mem_profile_is_trace`, `hl_mem_profile_record_arena`, `hl_mem_profile_record_heap_alloc`, `hl_mem_profile_record_heap_free`, `hl_mem_profile_dump_stderr`, and `hl_rt_trace_gc_collect`. `hl_runtime.hln` inspects `HL_MEM_PROFILE=1` / `HL_MEM_TRACE=1` at startup, while `hl_nogc_rt.c` defers profile initialization lazily to allocator/profile entry points (avoiding an eager constructor in `--no-gc` binaries) and registers an `atexit` summary dump when enabled.
- **Growable `Array[T]` & traps:** `hl_array_new`, `hl_array_new_atomic`, `hl_array_push_slot`, `hl_array_push_slot_atomic`, `hl_array_pop_slot`, `hl_bounds_check`, and `hl_slice_check`.
- **Scoped bump arenas & manual heap:** `hl_arena_create`, `hl_arena_alloc`, `hl_arena_destroy`, `hl_manual_alloc` (`calloc`, backing `Heap.alloc` and `Heap.alloc_slice`), `hl_manual_free` (`free`).
- **String & formatting helpers:** `hl_cstr_len`, `hl_str_concat_len`, `hl_str_from_bytes`, `hl_str_eq_len`, `hl_i64_to_str_len`, `hl_u64_to_str_len`, `hl_f64_to_str_len`, `hl_bool_to_str_len`, `hl_puts`, `hl_puts_len`, `hl_eputs`, `hl_os_write_stdout`, `hl_os_write_stdout_line`, `hl_os_flush_stdout`, `hl_panic`.
- **64-bit File I/O, FS, Networking, TLS, Signals, CSPRNG & Processes:** `hl_file_*` (`open`/`close`/`read`/`read_at`/`write`/`write_at`/`seek`/`sync`/`handle_size`/`truncate`/`std_handle`/`is_pipe`), `hl_fs_*` (`rename`/`chmod`/`symlink`/`readlink`/`realpath`/`rmdir`/`temp_dir`), `hl_list_dir`, `hl_net_*` (`resolve`/`tcp_listen`/`tcp_connect`/`tcp_connect_ex`/`set_timeout`/`tcp_accept`/`tcp_send`/`tcp_recv`/`udp_bind`/`udp_send_to`/`udp_recv`/`local_port`/`close`), `hl_tls_*` (`connect`/`read`/`write`/`close`), `hl_os_random_bytes`, `hl_signal_*`, `hl_spawn_argv`, `hl_spawn_argv_dir`, `hl_capture_argv`, and `hl_spawn_piped`.
- **Runtime Stack Traces** (`runtime/hl_stacktrace.h`): Installed via `hl_st_install_crash_handler` for both GC and `--no-gc` binaries (`HL_BACKTRACE=0` disables traces, `HL_BACKTRACE_ADDR2LINE=0` skips external line resolution). On Linux and FreeBSD, `_Unwind_Backtrace` and `_Unwind_GetIP` are lazy-loaded via `dlsym`/`dlopen("libgcc_s.so.1")` (avoiding eager `libgcc_s.so.1` `DT_NEEDED` loading at process startup), `addr2line`/`atos` lookup is deferred until a crash/panic actually formats a trace (16 KiB buffer, `sigaction()` `SIG_DFL` resets), and `-rdynamic` is limited to `-g` builds while `-ffunction-sections -fdata-sections -Wl,--as-needed -Wl,--gc-sections` strip unused sections; Windows uses `RtlCaptureStackBackTrace`, `dbghelp.dll` (`SYMBOL_INFO.SizeOfStruct = 88`), and `SetUnhandledExceptionFilter`.

---

## 5. Frontend Pipeline (`compiler/`)

### `main.hln`, `loader.hln`, `manifest.hln`, `pkg.hln`, `os.hln` & Experimental `--incremental` Cache

- `compiler/loader.hln` (`ModuleLoader`): detects `H_HOME` via `$H_HOME`, `os.exe_path()`, or working directory (`ml_detect_h_home`), resolves entry points (`ml_resolve_entry_path`), loads the import graph via depth-first traversal (`load_file`), synthesizes typed H modules in memory for direct `.hpp`/`.hh`/`.hxx`/`.h` and `.v` imports via `compiler/{interop_str,interop_cpp,interop_v}.hln`, skips imports filtered out by active `@[cfg(...)]` attributes, deduplicates via `loaded_paths`, detects cycles via `visiting`, searches `[dependencies]` -> relative dir -> CWD -> `-I` dirs -> `std/` -> `$H_HOME/std/`, supports in-memory source overlays (`set_overlay`) for `hlc --mcp`, and populates `ModuleAst` nodes in topological dependency order.
- `compiler/interop_build.hln`: builds and caches content-addressed C++ (`hlcpp_<hash>_*`) and combined V glue objects under `LOCALAPPDATA\h\interop`, `XDG_CACHE_HOME/h/interop`, or `~/.cache/h/interop` (PID-scoped temp fallback), validates V staging names against `[A-Za-z_][A-Za-z0-9_]*`, and links `-lgc` for opt-in non-MSVC `v_gc = "boehm"`.
- `compiler/main.hln` + `manifest.hln` + `pkg.hln`: parses CLI flags and subcommands (`build`, `run`, `test`, `check`, `cert-keygen`, `verify-cert`), resolves `h.toml` (`[memory]`, `[interop]`, scoped via `path_is_under_dir` on cwd fallback with parse-error reporting) / `h.lock` dependencies and transitive `[link]` flags, and invokes compilation/linking.
- **Opt-in experimental `--incremental` cache** (`compiler/main.hln`): Disabled by default and enabled via `--incremental` or `HL_INCREMENTAL=1` (overridden by `--no-cache` / `HL_NO_CACHE=1`, cleared with `--clean-cache`). `compute_obj_cache_key` computes a 256-bit (64-hex-char) `CacheHasher` digest over the `hlc` executable bytes (`os.exe_path()`), backend, target/CPU/reloc/visibility/symbol-prefix, `--no-gc`/`--freestanding`/`--shared`/`--mem-profile`/`--mem-trace`/`-g`/`-O*`/`--cfg` flags, entry path, and all loaded module AST sources. Cached `.o`/`.obj` artifacts are stored under `--cache-dir <dir>` / `$HL_CACHE_DIR` / `<temp>/hlc-cache` (`compile_checked_to_obj`). Caching is skipped whenever any loaded module source contains `"Embed."`.

### `lexer.hln` & `token.hln`

- Single-pass scanner classifying uppercase identifiers (`type_ident`), lowercase identifiers/keywords (`ident` / `kw_*`), range tokens (`..`, `..=`), `{`/`}` braces (used in named struct/union literals), `...` (`ellipsis`), and `@field` (`ivar`) vs `@[` (`attr_open`).
- Tracks nested string interpolation via `interp_depth` and `resume_string`, emitting `str_part`, embedded expression tokens, `interp_end`, and `str_end` while plain strings emit a single `string_lit`.
- Handles multi-line chaining by peeking ahead across whitespace/comments after `\n`: if the next token starts with `.` (not `..`) or `&.`, the newline token is suppressed.

### `parser.hln`, `ast.hln` & `diag.hln`

- Recursive-descent declaration/statement parser with precedence-climbing expression parsing.
- Parses operator overload method names (binary `+`, `-`, `*`, `/`, `%`, `&`, `|`, `^`, `<<`, `>>`, `==`, `!=`, `<`, `<=`, `>`, `>=`, unary `-`/`~`, and `[]`/`[]=`) into canonical internal names (`__op_add`, ..., `__op_neg`, `__op_bitnot`, `__op_index`, `__op_index_set`), records default parameter expressions on `Param.default_val`, parses contextual `priv` modifiers and `type Name[T] = Target` aliases (`type_aliases`), module-qualified types/patterns/constructors (`mod.TypeName`, `mod.GenType[T]`, `mod.EnumName.variant`, `when mod.EnumName.variant`), named/partial struct and union literals (`Type { field: val, ... }`), trailing `...` on top-level `def`s and `@[nogc] Fn(..., ...)` types, and indirect call expressions (`expr(args)`).
- Resolves `[...]` ambiguity with single-token lookahead (`looks_like_type_arg_list` recognizes `TypeIdent`, `mod.TypeIdent`, `@[...]`, or `(TypeIdent...)` after `[` in postfix position for generic type arguments; anything else parses element indexing).
- Represents types via `TypeRef` (`ast.hln`) with structural equality (`type_eql`), deterministic name mangling (`type_mangle`), and recursive generic type substitution (`type_subst`).
- `compiler/diag.hln`: formats lexer, parser, and typechecker diagnostics (`format_error`, `format_error_detail`) with `file:line:col` headers, source-line extraction (`extract_source_line`), aligned line-number gutters, construct span highlighting with `^~~~` underlines (`diag_locate_construct`), and contextual `= note:` / `= help:` hints (`diag_help_for`).

---

## 6. Single Zero-LLVM Typechecker (`compiler/typecheck.hln`)

`compiler/typecheck.hln` is the single source of truth for static semantics and has **zero dependency on `llvm_c.hln` or `libLLVM`**. Both `hlc` (`compiler/main.hln`) and `hl-lsp` (`tools/hl_lsp.hln`) invoke `TypeChecker.check_modules(mods)` directly.

Key responsibilities:

- **Multi-diagnostic collection:** Records every error in `diags: Array[TcDiag]` (with `file_path`, `line`, `msg`, and source-formatted output) and uses an internal poison `@err_ty` to recover cleanly without cascading noise.
- **Full semantic enforcement:**
  - Type inference, literal adaptation, explicit numeric casts, and call/default-argument arity validation
  - Compile-time nil safety, strict `Bool?` rejection on branch/logical ops, `??` and `&.` typing, and flow-sensitive narrowing across `if`/`else`/`unless`/`while`/`and`/`or` and post-early-exit statements
  - `@[nogc]` call-graph, stack-allocated non-escaping `fn(...)` closure, and value-to-`Interface` boxing verification
  - Lexical `with_arena` and `@[nogc]` stack-closure lifetime verification (`compiler/region.hln`, interprocedural escape & GC/global/loop boundary checks)
  - `priv` module/aggregate visibility enforcement and transparent `type Name[T] = Target` alias resolution (with cycle and built-in-shadowing rejection)
  - Compile-time constant evaluation (`sizeof`, `alignof`, `offsetof`, `bitcast`, `Target.*`, `.to_*` casts, `const`s, enums, `match`, operators) across `StaticArray`, `Simd`, bitfields, `@[align]`, enum discriminants, atomic orderings, and `static_assert`
  - `const` immutability, `mut def` lvalue checks, and C/C++ bitfield validation (`struct`/`union` `: width` / `: 0`, rejecting `&s.bf`, `offsetof`, and `field_parent_ptr`)
  - Built-in `Simd[T, N]` type, element, power-of-two lane count (`1..=64`), operator, reduction, shuffle, cast, and equal-width `bitcast` verification
  - `for ... in` range and collection typing, plus arithmetic, bitwise, shift, unary (`-`, `~`), indexing (`[]`/`[]=`), and comparison operator overloading (including auto-derived `!=` from `==`)
  - Exhaustive and non-duplicate `enum` `match` verification
  - Generic template instantiation, structural type argument unification, explicit `< Interface` conformance, `[T: Bound]` bounds, and runtime `Interface` vtable conformance (member + UFCS)
  - Postfix `?` validation on `Result[T, E]` (with `.into()`, `from()`, `.to_string()`, enum wrap, and `Interface` conversions), `Result[T, E]?`, and `T?` optionals

`hl-lsp` links `compiler/typecheck.hln`, `compiler/region.hln`, and `tools/hlproj_core.hln`, and does not link `compiler/codegen.hln` or `libLLVM`. Its diagnostics are the typechecker's across open unsaved overlays and imported project modules (plus unresolved projectional hole warnings). `hlc` runs codegen after that, and codegen can still reject a program. Hover, go-to-definition, document symbols, selection ranges, `@[nogc]` code actions, projectional LSP endpoints, and dot/prefix completions inspect the parsed ASTs across the open file and loaded imports.

### MCP Server, Proof Certificates & Projectional Engine

- **Built-in MCP Server** (`compiler/mcp.hln`, `compiler/mcp_extra.hln`, `compiler/mcp_json.hln`): `McpJson` implements a pure-H JSON parser and canonical serializer (`mcp_json_canonical`), and `McpStdio` auto-detects `Content-Length` framing (bounded to `64 MiB`) and newline-delimited JSON over stdio. `mcp_extra.hln` implements `hl_diff_abi`, `hl_check_manifest`, enriched symbol metadata, `hlc://targets`, `hlc://stdlib/modules`, `hlc://stdlib/module/{relpath}`, and the three built-in prompts. `mcp_resolve_root_confined` enforces `--mcp-root` directory confinement via `realpath`, and `hl_run_tests` stays disabled unless `--mcp-allow-exec` is passed.
- **Proof Certificates** (`compiler/cert.hln` & `compiler/ed25519.hln`): `ed25519.hln` implements pure-H RFC 8032 Ed25519 keygen, signing, and verification alongside SHA-512 primitives. `cert.hln` builds `hlc.proof_certificate.v1` JSON documents recording frontend obligations (`cert_build_obligations_json`, fed by `TypeChecker`'s `cert_static_asserts`, `cert_exhaustive_matches`, `cert_arena_scopes`, `cert_region_passes`, and `cert_region_checked_fns`), target C-ABI layouts, sorted source/lockfile SHA-256 Merkle trees (`cert_build_merkle_json`), compiled artifact SHA-256 digests, canonical `certificate_sha256`, and optional `ed25519-sha256` signatures; `verify_proof_certificate` checks every hash/signature and replays `ModuleLoader` + `TypeChecker` from disk, confirming replayed module counts, canonical paths, and SHA-256 digests match `source_merkle.modules`.
- **Projectional AST Engine** (`tools/hlproj_core.hln` & `tools/hlproj.hln`): Builds an indexed `ProjDoc` / `ProjNode` AST with typed structural holes (`__hole_expr__`, `HoleType`, `__hole_stmt__`, `__hole_pat__`), projection view renderers (`source`, `outline`, `tree`, `table`, `json`), and undo/redo AST rewrite operations (`proj_apply_op`), consumed directly by the `hlproj` CLI/TUI/RPC binary and by `hl-lsp`.

---

## 7. LLVM backend (`compiler/codegen.hln`)

`compiler/codegen.hln` primarily handles LLVM IR lowering, DWARF debug info, optimization, and object emission, while also validating target-dependent checks (`sizeof`/`alignof`/`offsetof`/`static_assert`, target `bitcast` widths, `Embed` file resolution, and LLVM IR verification) on top of `compiler/typecheck.hln`.

### Multi-Pass IR Emission
1. **Target setup & Pass 1a:** Initializes `LLVMTargetMachine` and `LLVMTargetData` upfront (so `sizeof`/`alignof`/`offsetof`/`static_assert` and `@[align(N)]` tail padding match target ABI layout), emits module-level `global_asm` strings, and pre-registers interfaces, generic templates (`gen_enums`, `gen_aggs`, `gen_fns`), concrete enums, and concrete named LLVM structs (`LLVMStructCreateNamed`).
2. **Pass 1b / 1c:** Resolves concrete payload enum layouts (tagged storage aligned to the largest payload variant) and concrete `struct` / C-ABI `union` / C bitfield storage-unit packing (SysV GCC/Clang and MSVC rules) / `@[packed]` / `@[align(N)]` bodies (`LLVMStructSetBody`).
3. **Pass 1d:** Declares `extern` functions (applying explicit calling conventions and C ABI lowering in `classify_abi_type` with `zeroext` on `Bool` and `wasm_single_leaf_type` single-field aggregate unwrapping on `wasm32`/`wasm64`), runtime `Interface` vtable globals/dispatch stubs, and concrete methods/functions (applying `@[export]` unmangled names, Windows `dllexport`, `wasm-export-name` on WebAssembly, `--symbol-prefix`, `@[visibility]`, `@[section]`, `@[used]` via `llvm.used`, `@[weak]` with `WeakAny` linkage, `@[callconv]`, and `noredzone` in `--freestanding` mode). Non-exported functions that are not `@[weak]` and have loop nesting depth `< 2` receive `internal` linkage so LLVM can inline or eliminate them cleanly; `@[weak]` functions stay non-internalized and deeper-loop functions receive `hidden` visibility (on non-Windows targets).
4. **Pass 1e:** Declares module globals (`extern`, `@[export]`, `@[weak]`, `@[thread_local]`, `@[section]`, `@[used]`, `@[align(N)]`), folding constant scalar/array/struct/`&fn` initializers (including named/partial `struct` literals with padding, nested structs, and `StaticArray` fields, plus empty `Union {}`; non-zero union `const` globals fall back to runtime init) directly into LLVM `constant` globals without runtime constructor code. Under `--freestanding` on Windows targets (`x86_64`, `i686`, `aarch64`), automatically emits a weak hidden `_fltused` global (`linkonce_odr hidden global i32 1` retained via `llvm.used`) if user code does not define `_fltused`.
5. **Pass 2 & 2b:** Emits concrete and pre-monomorphized (`TypeChecker` `@pending_monos`) non-`yield` method/function bodies (including `Simd[T, N]` `<N x T>` vector operations/intrinsics/shuffles, read-modify-write bitfield accessors, `naked` assembly functions, inline `asm`/`asm_intel`/`asm_pure`, `inbounds` GEP2 indexing, `> 1024`-byte zero-initialization `memset`, `noreturn`/`cold` runtime trap calls or `llvm.trap` in `--freestanding`, volatile/atomic instructions, target-aware `VaList` / `va_start` / `va_arg` / `va_copy` / `va_end` with C variadic promotions, indirect `expr(args)` calls, hardware integer bit intrinsics, and float math intrinsics using inline IEEE-754 bit math on targets without guaranteed SSE4.1 or `aarch64` and inline `fcmp`+`select` `min`/`max` on 32-bit `x86`).
6. **Entry / library init & DWARF finalization:** Emits `main(argc, argv)` for executables (`hl_init_args` in normal mode, `hl_nogc_set_args` + global inits in `--no-gc`), emits `llvm.global_ctors` for `--shared` libraries only when non-constant runtime global initializers exist, omits entry trampolines for `-c`/`--static-lib`/`--freestanding`, and calls `LLVMDIBuilderFinalize`.

### Dual-Builder Stack Slot Allocation

Every function and closure body initializes two basic blocks (`entry` and `body`) with two LLVM builders:

- `@alloca_builder` stays positioned at `entry` so every `alloca` emitted anywhere inside a function is hoisted to the function prologue, guaranteeing SSA dominance and avoiding stack growth inside loops.
- `@builder` emits instructions starting at `body`, and `@alloca_builder` terminates `entry` with a branch to `body` when the function completes.

### Lowering Mechanics

- **Scoped cleanup stack (`@cleanups` with `@scope_depth`):** Tracks `defer` expressions and `with_arena` allocations so normal exits (`pop_and_emit_cleanups`) and early exits (`return`, `break`, `next`, `?` via `emit_cleanups_down_to`) execute cleanups in strict LIFO order.
- **`for ... in` lowering:** Lowers range loops (`start..stop`, `start..=stop`) and collection loops (`Array`, `Slice`, `StaticArray`, `String`) into zero-allocation indexed basic blocks supporting `break`, `next`, and `defer`.
- **`yield` inlining & closure lowering:** Functions containing `yield` inline their AST directly into callers via `@active_yield`. First-class `fn(...)` closures run free-variable analysis (`scan_stmts_free` / `scan_expr_free`): zero-capture closures emit raw LLVM functions (`__hl_fn_N`), while capturing closures allocate either a stack environment (`alloca`) in `@[nogc]`/`--no-gc` functions (validated not to escape) or a GC environment struct otherwise, and emit `{ ptr __hl_closure_N, ptr env }` (with `__hl_raw_thunk_N` auto-boxing when coercing raw functions to fat `Fn`).
- **Inline TLAB fast path (`ensure_fast_gc_small_fn` & `ensure_fast_gc_typed_small_fn`):** For small GC objects (`<= 256` bytes) when neither `--no-gc` nor `--mem-profile` is active, emits `alwaysinline` IR helpers (`__hl_fast_gc_small_c*`, `__hl_fast_gc_typed_c*`) that check `g_hl_gc_mt == 0`, pop directly from the single-threaded `.bss` bump cursors (`g_hl_gc_st_bump_cur_buf`, `g_hl_gc_st_bump_end_buf`) or slot bins (`g_hl_gc_st_counts_buf`, `g_hl_gc_st_slots_buf`), record `slot_masks` for typed classes, and fall back to `hl_gc_alloc_small` / `hl_gc_alloc_typed` when multithreaded or refilling.
- **Branch-weight metadata (`MD_prof`):** `ensure_prof_branch_md`, `build_cond_br_likely`, and `build_cond_br_unlikely` attach LLVM `"prof"` `"branch_weights"` metadata (`2000:1` / `1:2000`) to hot/cold branches including inline TLAB checks, inline stack-arena checks, bounds/null/overflow traps, and `?` propagation paths.
- **Conservative devirtualization (`emit_iface_method_call`):** Replaces indirect vtable loads with direct calls when `recv.concrete_ty` preserves the concrete type (`resolve_concrete_iface_target_cg`), or in closed whole-program executable builds (`!@lib_mode`, `@has_user_main`, `!@has_global_asm_flag`, and no `extern` function returning an `Interface` / `Interface?`) when a single unique aggregate or enum implementation satisfies the interface method across the program (`find_unique_iface_impl_cg`).
- **Memory profiling instrumentation (`--mem-profile` / `--mem-trace`):** Emits `hl_mem_profile_set_enabled(1)` (and `hl_mem_profile_set_trace(1)` for `--mem-trace`) at `main` entry (both `codegen.hln` and `c_emit.hln`), plus `hl_mem_profile_record_arena`, `hl_mem_profile_record_heap_alloc`, and `hl_mem_profile_record_heap_free` around arena and manual-heap sites (bypassing inline TLAB helpers so GC allocation counters remain exact).
- **DWARF `DIBuilder` (`-g`):** Sets `Debug Info Version = 3` and `Dwarf Version = 4`, creates per-module `DIFile`s, `DICompileUnit`, `DISubprogram`s, per-statement `DILocation`s, and `LLVMDIBuilderInsertDeclareRecordAtEnd` records on LLVM 19+ (falling back dynamically via `dlsym` to `LLVMDIBuilderInsertDeclareAtEnd` on LLVM 15–18) for parameters and locals (temporarily clearing debug scope inside synthetic thunks/closures). Basic scalar and pointer types (`I64`, `I32`, `U8`, `F64`, `Bool`, `Ptr`) are emitted; composite struct/class DWARF types are not emitted yet.

### LLVM Optimization Passes (`LLVMRunPasses`) & Object Emission

Note that `hlc --emit-llvm` emits the verified, unoptimized LLVM IR (to `-o <path>` or stdout) before `LLVMRunPasses` runs.

In `emit_object_file_for_target(obj_path, opt_level, target_triple)`:

1. Calls `llvm_c.initialize_targets()` (initializing X86, AArch64, ARM, and WebAssembly targets), queries the selected target triple (defaulting to `LLVMGetDefaultTargetTriple()` or `--target`), constructs an `LLVMTargetMachine` (honoring `--cpu`, `--pic`/`--no-pic`/`--reloc`, PIC by default on non-Windows/non-WebAssembly, `default` on Windows and WebAssembly), and sets module target triple and data layout.
2. Runs `LLVMVerifyModule`.
3. When `opt_level > 0`, runs LLVM's new pass manager via `LLVMRunPasses`:
   - `-O1` -> `"default<O1>"`
   - `-O2` -> `"default<O2>"` (default for `hlc build` / `hlc run`)
   - `-O3` -> `"default<O3>"`
   - `-O0` (and `-g` without explicit `-O*`) skips `LLVMRunPasses` to preserve unoptimized debug stepping.
4. Calls `LLVMTargetMachineEmitToFile` to write a native `.o` / `.obj` object file, then archives `--static-lib` outputs via `os.run_argv_dir` staging bare deterministic member basenames (`llvm-ar`/`llvm-lib` `23`..`14`, `ar`, or `lib.exe`), links freestanding WebAssembly modules via `wasm-ld` (`--no-entry --export-dynamic --gc-sections --allow-undefined --strip-debug`), or invokes the native linker directly via shell-free `os.run_argv` (`gcc`, `clang`, MinGW `gcc`, `lld-link`, or MSVC `link.exe`, forwarding `--shared`, `--def`, `--cc`, `--sysroot`, `-e`/`--entry`, `--freestanding` `/NODEFAULTLIB`, `/PDBALTPATH:%_PDB%` on Windows `-g`, `-Wl,--as-needed -Wl,--gc-sections` on ELF targets, and standard `LC_UUID` on macOS). Compiled binaries never link `-lgc`; normal builds link `runtime/hl_gc.hln`, while `--no-gc` and `--freestanding` builds omit it completely.

---

## 8. C Backend & Header Emitter (`compiler/c_emit.hln`)

`compiler/c_emit.hln` serves three roles:

- `--emit-c`: Emits standalone ISO C11 (`bootstrap/hlc_seed.c.gz` and `bootstrap/hlc_seed_nollvm.c.gz`), including `StaticArray[T, N]` wrapper structs (`.zero()`, `.len`, `.as_slice`, bounds-checked indexing), tagged-union payload enums (`Result[T, E]` constructors, `match` payload binding, and postfix `?` propagation with `defer`/`with_arena` cleanup), inline `static inline` runtime and bit-manipulation helpers when `--no-gc` or `--freestanding` is enabled, designated initializers for named struct/union literals, C `: width` bitfields, non-MSVC `@[weak]` (`__attribute__((weak))`), `@[used]` (`__attribute__((used, retain))` / `__attribute__((used))`), `@[section(...)]`, indirect callable expressions, and `<stdarg.h>` `va_list` / `va_*` calls.
- `--backend c`: Compiles H (and HV `--backend=c11`) programs through the emitted C11 source and the host C compiler (default when built with `NO_LLVM=1`). Emits `<math.h>` calls for float math methods in non-freestanding mode (float intrinsics are omitted under `--backend c --freestanding`), and rejects unsupported features (`Simd[T, N]`, inline `asm`, `global_asm`, `naked` functions, cross-ABI `callconv`, hardware atomics, and runtime `Interface` dispatch).
- `--emit-c-header <path.h>`: Emits a C11 header matching native LLVM-compiled H object symbols (`typedef enum`, `typedef struct`/`union` with `: width` and `: 0` bitfields, `HlOpt_*`, scalar `#define` constants, `extern` prototypes, and `@[export]` aliases; `priv` top-level items, GC `class`es, and payload enums are omitted).

---

Return to [Wiki Home](Home.md)
