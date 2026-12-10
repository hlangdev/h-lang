# Compiler Architecture

**H** is an ahead-of-time compiler built in H with release builds targeting **Linux (`x86_64`, `aarch64`)**, **Windows (`x86_64`)**, **macOS (`arm64`)**, and **FreeBSD (`x86_64`)**, plus LLVM cross-compilation support for ARM targets (`armv7a-linux-gnueabihf`, `arm-none-eabi`) and 32-bit `i686`/Win32. It emits LLVM IR through LLVM-C (`--backend llvm`, optional via `NO_LLVM=1` / `--no-llvm`) or C11 via `compiler/c_emit.hln` (`--backend c` for the compiler subset), and links via `gcc`, `clang`, MinGW, `lld-link`, or MSVC `link.exe`. `scripts/bootstrap.sh` probes `llvm-config` from 23 down through 19 (falling back to `NO_LLVM=1` when `llvm-config` is absent). This tree is developed with LLVM 23.

`hlc` runs `compiler/typecheck.hln` (no LLVM) and then either `compiler/codegen.hln` (`--backend llvm`) or `compiler/c_emit.hln` (`--backend c`). `hl-lsp` uses the same `TypeChecker`. `compiler/codegen.hln` emits LLVM IR for a program the typechecker has accepted. The collector is `runtime/hl_gc.hln`. The runtime beside it is `runtime/hl_runtime.hln`. A machine with no `hlc` builds the first one from `bootstrap/hlc_seed.c` (or `bootstrap/hlc_seed_nollvm.c` under `NO_LLVM=1`).

---

## 1. C Snapshot vs. Self-Hosted Compiler

| Component | C snapshot (`bootstrap/hlc_seed.c`, `bootstrap/hlc_seed_nollvm.c`, `runtime/hl_runtime.c`) | Self-hosted toolchain (`compiler/`, `runtime/*.hln`) |
| :--- | :--- | :--- |
| Implementation language | C11 emitted by `hlc --emit-c` | H (`.hln`) |
| Role | Builds the first `hlc` on a machine with GCC or Clang (with LLVM, or zero-LLVM under `NO_LLVM=1`) and no `hlc` | The compiler, the collector, the runtime object, and the tools |
| Language coverage | The compiler bootstrap subset emitted by `compiler/c_emit.hln` | The full language, including generics, interfaces, inline `asm`, and cross-ABI interop |
| Semantic analysis | The emitted copy of `compiler/typecheck.hln` | `compiler/typecheck.hln`, followed by `compiler/codegen.hln` (`--backend llvm`) or `compiler/c_emit.hln` (`--backend c`) |
| LLVM integration | The same LLVM-C calls written out as C prototypes (omitted in `hlc_seed_nollvm.c`) | `compiler/llvm_c.hln` |

`scripts/bootstrap.sh` probes `llvm-config-23` through `llvm-config-19`, then `llvm-config` (plus Homebrew/ports prefixes on macOS and FreeBSD). `-g` uses LLVM debug info (`LLVMDIBuilderInsertDeclareRecordAtEnd`), and this tree treats LLVM 19 as the oldest supported LLVM version when LLVM is enabled.

---

## 2. Compilation Pipeline & Shared Typechecker Architecture

```mermaid
flowchart LR
    Src[".hln Source + h.toml / h.lock"] --> Loader["ModuleLoader (main.hln / LspLoader)"]
    Loader --> Lex["Lexer (compiler/lexer.hln)"]
    Lex --> Parse["Parser (compiler/parser.hln)"]
    Parse --> TC["Typechecker (compiler/typecheck.hln)<br/>H, no LLVM"]
    TC -->|"diagnostics, no libLLVM"| LSP["hl-lsp<br/>JSON-RPC 2.0 stdio"]
    TC -->|"--backend c / --emit-c / --emit-c-header"| CE["C Emitter (compiler/c_emit.hln)<br/>C11 snapshot or .h header"]
    TC -->|"accepted program"| CG["Codegen (compiler/codegen.hln)<br/>emits LLVM IR"]
    CG --> Opt["LLVMRunPasses<br/>default&lt;O1|O2|O3&gt;<br/>(skipped at -O0 / -g)"]
    Opt --> Obj["TargetMachine Emit (.o/.obj) + Driver Link"]
```

---

## 3. Self-Hosting & Fixed-Point Verification

```mermaid
flowchart LR
    Seed["C compiler + bootstrap/hlc_seed.c"] -->|"compile runtime and compiler/"| Hlc["build/bin/hlc"]
    Hlc -->|"compile compiler/ again"| Hlc2["hlc2"]
    Hlc2 -->|"compile compiler/ again"| Hlc3["hlc3"]
    Hlc --> Check{"cmp: binaries match (or .o objects on Darwin)"}
    Hlc2 --> Check
    Hlc3 --> Check
```

`make bootstrap` runs that comparison (`cmp` on linked binaries on Linux/FreeBSD, or `cmp` on compiler `-c` object files on macOS where ad-hoc Mach-O code signatures embed output filenames). It also verifies that `hlc --emit-c compiler/` writes byte-for-byte identical output to `bootstrap/hlc_seed.c` (or `bootstrap/hlc_seed_nollvm.c` when `NO_LLVM=1` is set). `make test` then runs `scripts/test-all.sh`.

---

## 4. Runtime (`runtime/hl_runtime.hln`, `runtime/hl_gc.hln` & OS Layer)

`runtime/hl_runtime.hln` and `runtime/hl_gc.hln` export the C ABI in `runtime/hl_runtime.h`, paired with the portable OS layer (`runtime/hl_os.c` on Linux/macOS/FreeBSD, `runtime/hl_os_win32.c` on Win32), TLS client (`runtime/hl_tls.c`), dynamic shared-library bridge (`runtime/hl_ffi.c`), and minimal no-GC shim (`runtime/hl_nogc_rt.c`). Allocation in normal builds goes through `hl_gc_alloc`, `hl_gc_alloc_atomic`, and `hl_gc_alloc_typed` in `runtime/hl_gc.hln`, backed by 64 KiB BIBOP slabs, per-thread TLAB bump/slot bins (`HL_GC_TLAB_CAP = 256`), atomic scalar slabs, and 64-word field pointer bitmasks alongside conservative stack/root scanning. `runtime/hl_runtime.c` remains for `bootstrap/hlc_seed.c` and `NO_LLVM=1` C bootstrap builds. Normal programs link `libhl_runtime_h.o` (POSIX) or `libhl_runtime_win.{a,lib}` (Windows) with zero `libgc`; `--no-gc` builds link `libhl_runtime_nogc.a` / `libhl_runtime_nogc_win.{a,lib}` (zero `hl_gc_*` symbols); `--freestanding` builds link no runtime archive or libc.

Exported symbol groups:

- **Initialization, CLI args & host ID:** `hl_init`, `hl_init_args` (calls `hl_gc_init`), `hl_nogc_set_args`, `hl_argc`, `hl_argv`, `hl_getpid`, `hl_exe_path`, `hl_os_name`, `hl_arch_name`, `hl_process_exit`.
- **GC allocation & TLAB/STW hooks:** `hl_gc_init`, `hl_gc_alloc`, `hl_gc_alloc_atomic`, `hl_gc_alloc_typed`, `hl_gc_notify_multithreaded`, `hl_gc_add_root`, `hl_gc_remove_root`, `hl_gc_collect`, `hl_gc_live_bytes`, `hl_gc_total_collections`, plus `hl_os_gc_stop_and_scan`, `hl_os_gc_stop_and_scan_ex`, `hl_os_gc_alloc_slab`, `hl_os_gc_free_slab`, and `hl_os_gc_tlab` in `hl_os.c` / `hl_os_win32.c`.
- **Growable `Array[T]` & traps:** `hl_array_new`, `hl_array_new_atomic`, `hl_array_push_slot`, `hl_array_push_slot_atomic`, `hl_array_pop_slot`, `hl_bounds_check`, and `hl_slice_check`.
- **Scoped bump arenas & manual heap:** `hl_arena_create`, `hl_arena_alloc`, `hl_arena_destroy`, `hl_manual_alloc` (`calloc`, backing `Heap.alloc` and `Heap.alloc_slice`), `hl_manual_free` (`free`).
- **String & formatting helpers:** `hl_cstr_len`, `hl_str_concat_len`, `hl_str_from_bytes`, `hl_str_eq_len`, `hl_i64_to_str_len`, `hl_u64_to_str_len`, `hl_f64_to_str_len`, `hl_bool_to_str_len`, `hl_puts`, `hl_puts_len`, `hl_eputs`, `hl_os_write_stdout`, `hl_os_write_stdout_line`, `hl_os_flush_stdout`, `hl_panic`.
- **64-bit File I/O, FS, Networking, TLS, Signals, CSPRNG & Processes:** `hl_file_*` (`open`/`close`/`read`/`read_at`/`write`/`write_at`/`seek`/`sync`/`handle_size`/`truncate`/`std_handle`/`is_pipe`), `hl_fs_*` (`rename`/`chmod`/`symlink`/`readlink`/`realpath`/`rmdir`/`temp_dir`), `hl_list_dir`, `hl_net_*` (`resolve`/`tcp_listen`/`tcp_connect`/`tcp_connect_ex`/`set_timeout`/`tcp_accept`/`tcp_send`/`tcp_recv`/`udp_bind`/`udp_send_to`/`udp_recv`/`local_port`/`close`), `hl_tls_*` (`connect`/`read`/`write`/`close`), `hl_os_random_bytes`, `hl_signal_*`, `hl_spawn_argv`, `hl_capture_argv`, and `hl_spawn_piped`.

---

## 5. Frontend Pipeline (`compiler/`)

### `main.hln`, `manifest.hln`, `pkg.hln`, `os.hln` & `ModuleLoader`

- Detects `H_HOME` via `$H_HOME`, `os.exe_path()`, or working directory so `hlc` runs cleanly from any directory across Linux, macOS, FreeBSD, and Windows.
- Resolves entry points (`.hln` file, `<dir>/main.hln`, `<dir>/lib.hln`, `<dir>/src/lib.hln`, or `h.toml` manifest including path, GitHub, and tarball/zip dependencies in `h.lock` / `$H_PKG_CACHE`).
- Loads the import graph via depth-first traversal (`load_file`), skipping imports filtered out by active `@[cfg(...)]` attributes, deduplicating via `loaded_paths`, detecting cycles via `visiting`, and searching `[dependencies]` -> relative dir -> CWD -> `-I` dirs -> `std/` -> `$H_HOME/std/`.
- Populates `ModuleAst` nodes in topological dependency order (imported modules precede importers).

### `lexer.hln` & `token.hln`

- Single-pass scanner classifying uppercase identifiers (`type_ident`), lowercase identifiers/keywords (`ident` / `kw_*`), range tokens (`..`, `..=`), `{`/`}` braces (used in named struct/union literals), `...` (`ellipsis`), and `@field` (`ivar`) vs `@[` (`attr_open`).
- Tracks nested string interpolation via `interp_depth` and `resume_string`, emitting `str_part`, embedded expression tokens, `interp_end`, and `str_end` while plain strings emit a single `string_lit`.
- Handles multi-line chaining by peeking ahead across whitespace/comments after `\n`: if the next token starts with `.` (not `..`) or `&.`, the newline token is suppressed.

### `parser.hln`, `ast.hln` & `diag.hln`

- Recursive-descent declaration/statement parser with precedence-climbing expression parsing.
- Parses operator overload method names (binary `+`, `-`, `*`, `/`, `%`, `&`, `|`, `^`, `<<`, `>>`, `==`, `!=`, `<`, `<=`, `>`, `>=`, unary `-`/`~`, and `[]`/`[]=`) into canonical internal names (`__op_add`, ..., `__op_neg`, `__op_bitnot`, `__op_index`, `__op_index_set`), records default parameter expressions on `Param.default_val`, parses contextual `priv` modifiers and `type Name[T] = Target` aliases (`type_aliases`), module-qualified types/patterns/constructors (`mod.TypeName`, `mod.GenType[T]`, `mod.EnumName.variant`, `when mod.EnumName.variant`), named/partial struct and union literals (`Type { field: val, ... }`), trailing `...` on top-level `def`s and `@[nogc] Fn(..., ...)` types, and indirect call expressions (`expr(args)`).
- Resolves `[...]` ambiguity with single-token lookahead (`looks_like_type_arg_list` recognizes `TypeIdent`, `mod.TypeIdent`, `@[...]`, or `(TypeIdent...)` after `[` in postfix position for generic type arguments; anything else parses element indexing).
- Represents types via `TypeRef` (`ast.hln`) with structural equality (`type_eql`), deterministic name mangling (`type_mangle`), and recursive generic type substitution (`type_subst`).
- `diag.hln` formats lexer, parser, and typechecker diagnostics with `file:line:col`, source-line extraction, aligned line-number gutter, and caret (`^`) indicator.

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

`hl-lsp` links `compiler/typecheck.hln` and does not link `compiler/codegen.hln` or `libLLVM`. Its diagnostics are the typechecker's across open unsaved overlays and imported project modules. `hlc` runs codegen after that, and codegen can still reject a program. Hover, go-to-definition, document symbols, and dot/prefix completions inspect the parsed ASTs across the open file and loaded imports.

---

## 7. LLVM backend (`compiler/codegen.hln`)

`compiler/codegen.hln` primarily handles LLVM IR lowering, DWARF debug info, optimization, and object emission, while also validating target-dependent checks (`sizeof`/`alignof`/`offsetof`/`static_assert`, target `bitcast` widths, `Embed` file resolution, and LLVM IR verification) on top of `compiler/typecheck.hln`.

### Multi-Pass IR Emission
1. **Target setup & Pass 1a:** Initializes `LLVMTargetMachine` and `LLVMTargetData` upfront (so `sizeof`/`alignof`/`offsetof`/`static_assert` and `@[align(N)]` tail padding match target ABI layout), emits module-level `global_asm` strings, and pre-registers interfaces, generic templates (`gen_enums`, `gen_aggs`, `gen_fns`), concrete enums, and concrete named LLVM structs (`LLVMStructCreateNamed`).
2. **Pass 1b / 1c:** Resolves concrete payload enum layouts (tagged storage aligned to the largest payload variant) and concrete `struct` / C-ABI `union` / C bitfield storage-unit packing (SysV GCC/Clang and MSVC rules) / `@[packed]` / `@[align(N)]` bodies (`LLVMStructSetBody`).
3. **Pass 1d:** Declares `extern` functions (applying explicit calling conventions and C ABI lowering in `classify_abi_type` with `zeroext` on `Bool`), runtime `Interface` vtable globals/dispatch stubs, and concrete methods/functions (applying `@[export]` unmangled names, Windows `dllexport`, `--symbol-prefix`, `@[visibility]`, `@[section]`, `@[used]`, `@[weak]` with `WeakAny` linkage, `@[callconv]`, and `noredzone` in `--freestanding` mode). Non-exported functions that are not `@[weak]` and have loop nesting depth `< 2` receive `internal` linkage so LLVM can inline or eliminate them cleanly; `@[weak]` functions stay non-internalized and deeper-loop functions receive `hidden` visibility (on non-Windows targets).
4. **Pass 1e:** Declares module globals (`extern`, `@[export]`, `@[weak]`, `@[thread_local]`, `@[section]`, `@[used]`, `@[align(N)]`), folding constant scalar/array/struct/`&fn` initializers (including named/partial `struct` literals with padding, nested structs, and `StaticArray` fields, plus empty `Union {}`; non-zero union `const` globals fall back to runtime init) directly into LLVM `constant` globals without runtime constructor code. Under `--freestanding` on Windows targets (`x86_64`, `i686`, `aarch64`), automatically emits a weak hidden `_fltused` global (`linkonce_odr hidden global i32 1` retained via `llvm.compiler.used`) if user code does not define `_fltused`.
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
- **DWARF `DIBuilder` (`-g`):** Sets `Debug Info Version = 3` and `Dwarf Version = 4`, creates per-module `DIFile`s, `DICompileUnit`, `DISubprogram`s, per-statement `DILocation`s, and `LLVMDIBuilderInsertDeclareRecordAtEnd` records for parameters and locals (temporarily clearing debug scope inside synthetic thunks/closures). Basic scalar and pointer types (`I64`, `I32`, `U8`, `F64`, `Bool`, `Ptr`) are emitted; composite struct/class DWARF types are not emitted yet.

### LLVM Optimization Passes (`LLVMRunPasses`) & Object Emission

Note that `hlc --emit-llvm` emits the verified, unoptimized LLVM IR (to `-o <path>` or stdout) before `LLVMRunPasses` runs.

In `emit_object_file_for_target(obj_path, opt_level, target_triple)`:

1. Calls `llvm_c.initialize_targets()` (initializing X86, AArch64, and ARM targets), queries the selected target triple (defaulting to `LLVMGetDefaultTargetTriple()` or `--target`), constructs an `LLVMTargetMachine` (honoring `--cpu`, `--pic`/`--no-pic`/`--reloc`, PIC by default on non-Windows, `default` on Windows), and sets module target triple and data layout.
2. Runs `LLVMVerifyModule`.
3. When `opt_level > 0`, runs LLVM's new pass manager via `LLVMRunPasses`:
   - `-O1` -> `"default<O1>"`
   - `-O2` -> `"default<O2>"` (default for `hlc build` / `hlc run`)
   - `-O3` -> `"default<O3>"`
   - `-O0` (and `-g` without explicit `-O*`) skips `LLVMRunPasses` to preserve unoptimized debug stepping.
4. Calls `LLVMTargetMachineEmitToFile` to write a native `.o` / `.obj` object file, then archives `--static-lib` outputs (`ar` / `llvm-lib` / `lib.exe`) or invokes the linker directly via shell-free `os.run_argv` (`gcc`, `clang`, MinGW `gcc`, `lld-link`, or MSVC `link.exe`, forwarding `--shared`, `--def`, `--cc`, `--sysroot`, `-e`/`--entry`, and `--freestanding` `/NODEFAULTLIB`). Compiled binaries never link `-lgc`; normal builds link `runtime/hl_gc.hln`, while `--no-gc` and `--freestanding` builds omit it completely.

---

## 8. C Backend & Header Emitter (`compiler/c_emit.hln`)

`compiler/c_emit.hln` serves three roles:

- **`--emit-c`:** Emits standalone ISO C11 for the compiler bootstrap subset (`bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`), emitting inline `static inline` runtime and bit-manipulation helpers when `--no-gc` or `--freestanding` is enabled, designated initializers for named struct/union literals, C `: width` bitfields, non-MSVC `@[weak]` (`__attribute__((weak))`), indirect callable expressions, and `<stdarg.h>` `va_list` / `va_*` calls.
- **`--backend c`:** Compiles the compiler bootstrap subset through the emitted C11 source and the host C compiler (default when built with `NO_LLVM=1`). Emits `<math.h>` calls for float math methods in non-freestanding mode (float intrinsics are omitted under `--backend c --freestanding`), and rejects unsupported features (`Simd[T, N]`, inline `asm`, `global_asm`, `naked` functions, cross-ABI `callconv`, hardware atomics, and runtime `Interface` dispatch).
- **`--emit-c-header <path.h>`:** Emits a C11 header matching native LLVM-compiled H object symbols (`typedef enum`, `typedef struct`/`union` with `: width` and `: 0` bitfields, `HlOpt_*`, scalar `#define` constants, `extern` prototypes, and `@[export]` aliases; `priv` top-level items, GC `class`es, and payload enums are omitted).

---

Return to [Wiki Home](Home.md)
