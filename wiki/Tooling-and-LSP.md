# Tooling and LSP

The **H** toolchain ships with the `hlc` compiler CLI (including a built-in test runner, DWARF debug support, LLVM and C backends via `--backend <llvm|c>`, `--emit-c-header`, and `--freestanding`), a canonical source formatter (`hlfmt`), a zero-LLVM semantic Language Server Protocol server (`hl-lsp`), a package manager (`hlpkg`), a C++ binding generator (`hl-bindgen-cpp`), a V binding generator (`hl-bindgen-v`), two standalone H applications (`hlcheck` and `hlrun`), a standalone install script (`scripts/install.sh`), and VS Code / Neovim editor integrations under `editors/`.

---

## 1. `hlc` Compiler CLI

```text
Usage: hlc [build|run|test] [file.hln|dir] [--backend <llvm|c>] [--cfg <flag>] [--locked] [--offline]
           [-g] [-c] [--shared] [--static-lib] [--no-gc] [--freestanding] [--def <file.def>]
           [-o <out>] [-O0|-O1|-O2|-O3] [-I <dir>] [--target <triple>] [--cpu <name>]
           [--pic|--no-pic|--reloc <mode>] [--visibility <viz>] [--symbol-prefix <pfx>]
           [--linker <gnu|msvc>] [--cc <bin>] [--sysroot <dir>] [--emit-llvm] [--emit-c]
           [--emit-c-header <path>] [--run] [-V|--version] [-l<lib>] [-L<dir>]
           [<extra.o|.obj|.s|.S|.a|.lib>] [--runtime <path>]
```

### Subcommands

| Subcommand | Behavior |
| :--- | :--- |
| `build` (default) | Compiles input `.hln` file, directory (`<dir>/main.hln`), or `h.toml` project into a native executable |
| `run` (or `--run` / `-r`) | Compiles to a temporary binary (or `-o <out>`), executes it, deletes the temporary binary, and propagates its exit code |
| `test` | Discovers `*_test.hln` files and `def test_*()` functions, compiles and runs a native test harness with `std/test` |

### Flags

| Flag | Description |
| :--- | :--- |
| `--backend <llvm\|c>` | Selects backend (`llvm` by default, or `c` when built with `NO_LLVM=1` / `--cfg no_llvm`) |
| `--cfg <flag>` | Enables a custom `@[cfg(<flag>)]` conditional compilation flag |
| `--locked`, `--offline` | Enforces `h.lock` SHA-256 verification / uses cached dependencies in `$H_PKG_CACHE` without network fetches |
| `-o <path>` | Output executable, object, or IR path (defaults to stripping `.hln` from entry path, appending `.exe` on Windows targets, or using `name` from `h.toml`) |
| `-c` | Emit a native object file (`.o` / `.obj`) without invoking the linker |
| `--shared` | Emit and link a native shared library (`.so` on Linux/FreeBSD, `.dylib` on macOS, `.dll` on Windows; omits `main` entry trampoline and emits `llvm.global_ctors` only when non-constant global initializers exist) |
| `--static-lib` | Emit and archive a native static library (`.a` via `ar` / MinGW `ar`, or `.lib` via `llvm-lib` / `lib.exe`), assembling any extra `.s` / `.S` files into the archive |
| `--no-gc` | Enforce `@[nogc]` across all functions and globals, reject `class` and GC allocations, omit `runtime/hl_gc.hln`, synthesize internal bounds/slice/manual-heap/arena helpers on demand, and link `libhl_runtime_nogc.a` / `libhl_runtime_nogc_win.{a,lib}` (also settable via `nogc = true` in `h.toml`) |
| `--freestanding` | Implies `--no-gc`, omits libc startup and runtime archives, rejects `with_arena`, `Heap.*`, and `puts`, lowers bounds/slice traps to `llvm.trap`, and automatically emits a weak hidden `_fltused` symbol on Windows targets (`x86_64`, `i686`, `aarch64`) when not defined by user code (also settable via `freestanding = true` in `h.toml`) |
| `--def <file.def>` | Pass a module-definition `.def` file to MinGW or MSVC/`lld-link` when linking Windows PE DLLs (for ordinal exports or symbol aliases) |
| `-g` | Emit basic DWARF v4 debug info (compile unit, file/line tables, subprograms, and scalar/pointer locals) via LLVM `DIBuilder` and pass `-g` to the linker; defaults optimization level to `-O0` unless `-O*` is explicitly supplied |
| `-O0`, `-O1`, `-O2`, `-O3` | Optimization level (default `-O2`, or `-O0` when `-g` is set without an explicit `-O*`). Runs LLVM's `LLVMRunPasses` with `default<O1>`, `default<O2>`, or `default<O3>` when `opt_level > 0`, and skips IR optimization passes at `-O0` |
| `--target <triple>` | Target triple (e.g. `x86_64-pc-windows-gnu`, `x86_64-pc-windows-msvc`, `aarch64-linux-gnu`, `aarch64-apple-darwin`, `x86_64-unknown-freebsd`, `arm-none-eabi`) |
| `--cpu <name>`, `-mcpu=<name>` | Target CPU passed to `LLVMCreateTargetMachine` |
| `--pic`, `--no-pic`, `--reloc <mode>` | Overrides relocation model (`default`, `static`, `pic`, or `dynamic-no-pic`; aliases `-fPIC`, `-fno-pic`, `--static-reloc`) |
| `--visibility <viz>`, `-fvisibility=<viz>` | Default ELF/Mach-O symbol visibility (`default`, `hidden`, or `protected`) |
| `--symbol-prefix <pfx>` | Prefixes non-`extern`, non-`@[export]` symbols (except `main` / `__hl_user_main`) to avoid symbol clashes across linked H objects |
| `--linker <gnu\|msvc>` | Selects linker driver (`gcc`/`clang`/MinGW vs `lld-link`/`link.exe`) |
| `--cc <bin>` | Explicit C compiler/linker driver path |
| `--sysroot <dir>`, `--sysroot=<dir>` | Passes `--sysroot` to GNU/Clang/cross compiler drivers |
| `-I <dir>` / `-I<dir>` | Adds an extra module import search directory (repeatable) |
| `--emit-llvm` | Verify the LLVM module and emit unoptimized LLVM IR (to `-o <path>` or stdout) without running `LLVMRunPasses` |
| `--emit-c` | Emit a standalone ISO C11 snapshot of the checked compiler subset (used to regenerate `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c`; rejects `Simd[T, N]`, inline `asm`, `global_asm`, `naked` functions, cross-ABI `callconv`, hardware atomics, and runtime `Interface` dispatch) |
| `--emit-c-header <path>` | Emit a C11 `.h` header matching emitted native object symbols (emits C `: width` / `: 0` bitfields; omits `priv` top-level items, payload enums, and `class`es) |
| `--runtime <path>` | Explicit path to the runtime object/archive (`libhl_runtime_h.o` / `libhl_runtime_nogc.a` on POSIX, `libhl_runtime_win.{a,lib}` / `libhl_runtime_nogc_win.{a,lib}` on Windows) |
| `-l<lib>`, `-L<dir>`, `-Wl,...`, `-e`, `--entry`, `*.o`, `*.obj`, `*.a`, `*.lib`, `*.s`, `*.S` | Forwarded to the linker or archiver |
| `-V`, `--version` | Print `hlc 0.4.1` and exit `0` |
| `-h`, `--help` | Print usage text and exit `0` |

### Portable Path Resolution (`H_HOME` & `os.exe_path()`)

`hlc` works from any working directory by locating `std/` and runtime archives via `$H_HOME`, `os.exe_path()` (using OS-native executable path lookup on Linux, macOS, FreeBSD, and Windows: `<exe_dir>/../share/h` for installed binaries, `<exe_dir>/../..` for repo builds), or `-I <dir>`.

### Bootstrap C Seeds

`build/bin/hlc` is the self-hosted H compiler. `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c` exist only to build the first compiler on machines without `hlc` (including zero-LLVM builds with `NO_LLVM=1` / `--no-llvm`).

---

## 2. DWARF Debugging (`-g`)

Passing `-g` activates `Codegen.enable_debug()`:

- Emits module metadata flags `Debug Info Version = 3` and `Dwarf Version = 4`.
- Creates a `DICompileUnit` (producer `"hlc"`) and a `DIFile` per loaded module.
- Attaches a `DISubprogram` to every emitted H function and method.
- Updates the builder's current `DILocation` (`LLVMSetCurrentDebugLocation2`) as statements are emitted.
- Registers function parameters (`LLVMDIBuilderCreateParameterVariable`) and local variables (`LLVMDIBuilderCreateAutoVariable`) via `LLVMDIBuilderInsertDeclareRecordAtEnd` (requires LLVM 19+). Currently emits basic scalar and pointer DWARF types (`I64`, `I32`, `U8`, `F64`, `Bool`, `Ptr`); composite struct/class DWARF types are not emitted yet.
- Defaults to `-O0` (skipping `LLVMRunPasses`) and passes `-g` to `gcc` when linking so `gdb` and `lldb` resolve source file names, line numbers, stack frames, and basic local variables:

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

## 4. Canonical Source Formatter (`hlfmt`)

`tools/hlfmt.hln` (`hlfmt`) formats `.hln` source files according to canonical H style:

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
- **`match` alignment:** `when` and `else` arms align with their enclosing `match`, while arm bodies indent one level deeper.
- **Multi-line continuation:** Lines starting with `.` or `&.` indent one extra level, trailing `\` continuations indent the next line, and open `( ... )`, `[ ... ]`, or `{ ... }` groups indent inner lines by bracket nesting depth.
- **String/comment awareness:** Token scanning ignores keywords inside strings, character literals, and `#` comments, preserves single-line closures (`fn(x: I64) -> I64 do x * 2 end`), and rejects unknown `--flags`.
- **Whitespace hygiene:** Strips trailing whitespace, collapses consecutive blank lines to at most one, and ensures a single trailing newline.

---

## 5. Package Manager (`hlpkg`)

`tools/hlpkg.hln` (`hlpkg 0.4.1`) manages `h.toml` projects and `h.lock` SHA-256 dependency locks in `$H_PKG_CACHE` using pure H (`std/http`, `std/tls`, `std/hash/sha256`, `std/archive/tar`, and `std/compress/zip`):

| Command | Behavior |
| :--- | :--- |
| `hlpkg seed [name]` | Creates `h.toml`, `src/main.hln`, and `tests/` |
| `hlpkg pin [--dev] [--offline] <hllib \| owner/repo[@tag] \| https://... \| ../path> [--name <alias>]` | Adds an official `hllibs` shorthand, GitHub repo (resolving latest release/tag or `HEAD` when omitted unless `--offline`), URL, or path dependency to `h.toml` and pins its SHA-256 checksum in `h.lock` |
| `hlpkg sync [--dev] [--locked] [--offline] [dir]` | Downloads missing archives, verifies SHA-256 hashes, and extracts `.tar.gz`/`.tgz`/`.tar`/`.zip` packages into `$H_PKG_CACHE` |
| `hlpkg update [name] [--tag <tag> \| --rev <sha> \| --latest]` | Refreshes or bumps pinned remote dependencies (`--latest` updates unpatched GitHub deps) and rewrites `h.lock` with rollback on failure |
| `hlpkg tree [--dev] [--offline] [dir]` | Displays direct and transitive dependencies, `[patch]` overrides, and SHA-256 prefixes |
| `hlpkg verify [--dev] [dir]` | Verifies `h.lock` entries, `.hl_ok` cache markers, and local path dependencies offline |
| `hlpkg install <hllib \| owner/repo[@tag] \| https://... \| ./path> [--name <bin>] [--opt <0-3>] [--bin-dir <dir>] [--runtime <obj>] [--locked] [--offline]` | Builds and installs a standalone H CLI binary into `~/.local/bin` (or `$H_BIN_DIR`) |
| `hlpkg drop <name>` | Removes a dependency from `h.toml` and prunes `h.lock` |
| `-V`, `--version` | Prints `hlpkg 0.4.1` |

### Official `hllibs` Monorepo (28 Packages)

[`buntatoes/hllibs`](https://github.com/buntatoes/hllibs) ships 28 Apache-2.0 H packages that can be pinned as a whole (`hlpkg pin hllibs`) or per-package via registered shorthands (`hlpkg pin <pkg>`) or `subdir = "<pkg>"` in `h.toml`:

- **Windowing, Graphics, UI & Audio:** `hlwin` (Wayland, X11, Win32), `hlgraphics` (2D SDF, FreeType, Vulkan), `hlgui` (immediate-mode widgets), `hlshaders` (SPIR-V PBR/ocean/cloth), `hl_gltf` (glTF 2.0/GLB), `hl_image` (PNG/JPEG/QOI/TGA/BMP/PPM), `hl_audio` (DSP, WAV/QOA/FLAC, spatial audio), `hl_gamepad` (`evdev`/XInput)
- **Games, Math & ML:** `hl_linalg` (`@[nogc]` vectors/matrices/quaternions), `hl_physics` (2D/3D collision, BVH, rigid bodies), `hl_ecs` (generational ECS & scheduler), `hltensor` (quantized GEMV/GEMM, `.safetensors`, BPE)
- **Networking, Web & Storage:** `hlev` (`epoll`/`kqueue`/IOCP event loop), `hl_web` (HTTP/1.1 router, middleware, SSE), `hl_ws` (RFC 6455 WebSockets), `hl_redis` (RESP2/RESP3 client & pub/sub), `hl_sqlite` (dynamic SQLite3 driver)
- **Concurrency, Crypto & Compression:** `hl_pool` (thread pool, channels, locks, `TaskScope`), `hl_crypto` (SHA-3, Argon2id, BLAKE3, AEAD, X25519, Ed25519), `hl_zip` (HLZ1, LZ4, Zstd), `hl_zbench` (zip/tensor benchmarks)
- **Formats, CLI & Terminal:** `hl_cli` (flags/subcommands/completions), `hl_tui` (cell-buffer TUI & widgets), `hl_datetime` (RFC 3339 & HTTP dates), `hl_yaml` (YAML parser/emitter), `hl_markdown` (CommonMark/GFM), `hl_xml` (XML 1.0 tokenizer/DOM), `hl_wire` (MessagePack, CBOR, Protobuf)

---

## 6. Zero-LLVM Semantic Language Server (`hl-lsp`)

`tools/hl_lsp.hln` (`hl-lsp`) implements a JSON-RPC 2.0 Language Server over stdio (`Content-Length` framing bounded to `64 MiB`). Because `compiler/typecheck.hln` is written in pure H with **zero `libLLVM` dependency**, `hl-lsp` imports the exact same frontend and typechecker modules as `hlc` (`compiler/token.hln`, `compiler/lexer.hln`, `compiler/ast.hln`, `compiler/parser.hln`, and `compiler/typecheck.hln`) while linking **zero `libLLVM`**.

### Current Scope & Supported Requests

Diagnostics run the full multi-module typechecker (`TypeChecker.check_modules`) across unsaved canonical file overlays (`overlay_docs`) and imported project modules. `LspLoader` discovers `h.toml`, `src/`, local `[patch]` overrides, and cached `h.lock` dependencies (`manifest.collect_cached_dep_dirs`), filters imports by `@[cfg]` predicates, decodes percent-encoded `file://` URIs (including `file://localhost/` and Windows drive paths), converts UTF-16 LSP character offsets into byte offsets, and returns JSON-RPC errors (`-32700`, `-32601`, `-32602`) for invalid payloads or requests. Go-to-definition, hover, outline symbols, and dot/prefix completions operate across the open overlay and loaded imports.

| Method | Behavior |
| :--- | :--- |
| `initialize` | Advertises `textDocumentSync: 1` (full sync), `documentSymbolProvider`, `definitionProvider`, `hoverProvider`, `completionProvider` (trigger character `.`), and server info `hl-lsp 0.1.0` |
| `textDocument/didOpen`, `didChange`, `didClose` | Maintains a canonical-path unsaved overlay map, loads imported modules via `LspLoader` (supporting relative paths, `src/`, `[patch]` paths, cached `h.lock` deps, `std/`, and `$H_HOME/std/`), runs `TypeChecker.check_modules`, and publishes multi-diagnostic semantic/type errors alongside lexer/parser errors and import-line cross-file failures via `textDocument/publishDiagnostics` |
| `textDocument/documentSymbol` | Returns outline symbols for `interface`, `type` aliases, `enum`, `struct`, `union`, `class`, `Type.method`, `const`, module globals, `extern` declarations, and top-level `def` declarations in the open file |
| `textDocument/definition` | Jumps to declarations (including `type` aliases) across the open document and loaded imported modules (including dot-qualified `alias.sym` and `Type.member` targets) |
| `textDocument/hover` | Displays formatted Markdown signatures (`@[nogc]`, `mut def`, `type` aliases, generic type parameters & bounds, parameter/field/global/extern types, return types, variants) across the open document and loaded imports |
| `textDocument/completion` | Suggests H keywords, built-in types, `type` aliases, local/imported declarations, and dot-qualified `alias.` / `Type.` members with prefix filtering |
| `shutdown`, `exit` | Clean protocol shutdown (`exit` returns `0` after `shutdown`, `1` otherwise) |

---

## 7. Standalone Installation & Editor Integrations

### Standalone Install (`scripts/install.sh`)

```bash
./scripts/install.sh [--prefix=<dir>] [--no-build]
```

Installs `hlc`, `hlfmt`, `hl-lsp`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, and `hlrun` to `$PREFIX/bin` (default `$HOME/.local/bin`), installs `libhl_runtime_h.o`, `libhl_runtime_nogc.a` (if present), and `std/` (including `std/interop/`, `std/hash/`, `std/compress/`, and `std/archive/`) to `$PREFIX/share/h/`, and installs manual pages to `$PREFIX/share/man/man{1,3,7}/`.

### VS Code (`editors/vscode/`)

Contains a TextMate grammar (`syntaxes/h.tmLanguage.json`), `language-configuration.json` (comment toggling, bracket/quote pairs, `do`/`end` block folding), and `package.json`:

1. Copy or symlink `editors/vscode` into `~/.vscode/extensions/h-language/`.
2. Reload VS Code for `.hln` syntax highlighting and block folding.
3. Install `hl-lsp` via `./scripts/install.sh` and connect it with any generic stdio LSP extension for language ID `h`.

### Neovim (`editors/neovim/h.lua`)

Drop `editors/neovim/h.lua` into `~/.config/nvim/after/plugin/h.lua` (or `require()` it from `init.lua`). It automatically configures:

- `.hln` -> `h` filetype detection
- 2-space indentation (`shiftwidth = 2`, `tabstop = 2`, `expandtab = true`) and `# %s` comments
- Automatic `hl-lsp` attachment via `vim.lsp.start` rooted at `h.toml` or `.git`
- `:HFormat` user command running `hlfmt --write` and reloading the buffer

---

## 8. Binding Generators & Standalone Apps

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

## 9. Makefile Targets & LLVM Detection

`scripts/bootstrap.sh` probes `llvm-config-23` down through `llvm-config-19`, then `llvm-config` (or builds with `NO_LLVM=1` / `--no-llvm` using `bootstrap/hlc_seed_nollvm.c` and C backend mode when LLVM is absent or disabled). This tree is developed with LLVM 23.

| Command | What it does |
| :--- | :--- |
| `make bootstrap` | Compiles `bootstrap/hlc_seed.c` (or `bootstrap/hlc_seed_nollvm.c` under `NO_LLVM=1`), builds `build/bin/hlc` and the tools, and checks the fixed point and the C snapshot |
| `make test` | Runs `scripts/test-all.sh`: H tests, examples, spec checks, and interop |
| `make self` | Rebuilds from an existing `build/bin/hlc` |
| `make snapshot` | Regenerates `bootstrap/hlc_seed.c` and `bootstrap/hlc_seed_nollvm.c` with `hlc --emit-c` |
| `make windows` | Cross-builds Windows executables with MinGW |
| `make install` | Runs `scripts/install.sh` |

---

Next: [Compiler Architecture](Compiler-Architecture.md)
