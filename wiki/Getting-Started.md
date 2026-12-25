# Getting Started

This guide covers installing prebuilt **H** toolchains (current release: `0.5.3`), building from source, running verification suites, and configuring projects with `h.toml`, `h.lock`, and `hlpkg`. To try H without installing anything locally, use the browser playground at [h-lang.dev/playground/](https://h-lang.dev/playground/).

Release archives are built and smoke-tested in GitHub Actions for **Linux** (`x86_64`, `aarch64`), **macOS** (`arm64`, Apple Silicon), **FreeBSD** (`x86_64`), and **Windows** (`x86_64`). CI verifies **Linux** `x86_64`, **macOS** `arm64`, and **Windows** `x86_64` (`cl.exe` / `link.exe`), while `make test` also runs **Linux** `aarch64` execution under `qemu-aarch64` when available and emits native objects for `wasm32-unknown-unknown` (freestanding `.wasm` modules linked via `wasm-ld`), `armv7a-linux-gnueabihf`, `arm-none-eabi`, `i686-linux-gnu`, `i686-pc-windows-msvc`, and `aarch64-pc-windows-msvc` (native ARM32 and Windows ARM64 execution are not run in CI).

## Installing a Prebuilt Release

On Linux (`x86_64` or `aarch64`), macOS (`arm64`), and FreeBSD (`x86_64`), install the latest release tarball (verified by SHA-256) with:

```bash
curl -fsSL https://h-lang.dev/install.sh | sh
```

The installer accepts `--version <tag>` and `--prefix <dir>` (default `$HOME/.local`) and unpacks `bin/` (`hlc`, `hlfmt`, `hl-lsp`, `hlproj`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, `hlrun`), `share/h/` (`std/` and runtime archives), and `share/man/` (UNIX man pages).

On **Windows** (`x86_64`), install with PowerShell (downloads the latest `.zip`, verifies SHA-256 against `SHA256SUMS.txt`, extracts into `%LOCALAPPDATA%\h`, and adds `bin\` to your user `PATH`):

```powershell
irm https://h-lang.dev/install.ps1 | iex
```

Or extract `h-<version>-windows-x86_64.zip` manually anywhere and add its `bin\` directory to `PATH` (`hlc.exe` bundles `LLVM-C.dll` and resolves `share\h\` relative to itself). Linking compiled Windows executables requires Visual Studio Build Tools (**Desktop development with C++**, providing `link.exe` and Windows SDK libraries) or MinGW-w64 (`--linker gnu`). Windows release binaries are not Authenticode code-signed yet, so Windows Defender SmartScreen or antivirus scanners may display an unrecognized-app warning on first run; verify checksums with `SHA256SUMS.txt` before running.

### Package Managers

**Ubuntu PPA** (`x86_64`):

```bash
sudo add-apt-repository ppa:hlanguage/ppa
sudo apt update
sudo apt install h-lang
```

**Homebrew** (Linux and macOS):

```bash
brew tap hlangdev/hlang
brew install hlangdev/hlang/h-lang
```

**FreeBSD Ports** (`x86_64`, `aarch64`, `lang/h`, pending commit in [PR 302037](https://bugs.freebsd.org/bugzilla/show_bug.cgi?id=302037)):

```bash
pkg install lang/h
# or from the ports tree:
make -C /usr/ports/lang/h install clean
```

Prebuilt `.tar.gz` and Windows `x86_64` `.zip` archives (bundling `LLVM-C.dll`, `libhl_runtime_win.lib`, and `libhl_runtime_nogc_win.lib`) are published on [GitHub Releases](https://github.com/hlangdev/h-lang/releases). Release archives and checksums include CycloneDX 1.5 (`.cdx.json`) and SPDX 2.3 (`.spdx.json`) SBOMs (`make sbom` generates them locally).

## Building from Source

### Prerequisites

#### Core Toolchain

- **GCC or Clang** (C11): compiles the decompressed `bootstrap/hlc_seed.c.gz` (or `bootstrap/hlc_seed_nollvm.c.gz`) snapshot and links object files emitted by `hlc`. (`scripts/bootstrap.sh` defaults to `gcc` on Linux and `clang` on macOS and FreeBSD.)
- **LLVM 14 or newer (optional)** (`llvm-config` and shared `libLLVM`, or `LLVM-C.dll` on Windows): used by the default LLVM backend for optimization passes (`LLVMRunPasses`), object emission, and `-g` DWARF debug info. `scripts/bootstrap.sh` probes `llvm-config-23` down through `llvm-config-14`, then `llvm-config` (plus Homebrew/FreeBSD prefix paths), enabling opaque pointers via `LLVMContextSetOpaquePointers` on LLVM 14 and falling back to `LLVMDIBuilderInsertDeclareAtEnd` for LLVM 14–18. This tree is developed with LLVM 22–23. When `llvm-config` is absent or `NO_LLVM=1` / `--no-llvm` is passed, `scripts/bootstrap.sh` falls back to the zero-LLVM C backend (`--backend c`).
- **pthread**, **libm**, and **libdl** (provided by standard system toolchains). On FreeBSD, invoke the `Makefile` with `gmake`.

Boehm `libgc` is not used. The collector is written in H (`runtime/hl_gc.hln`).

#### Optional Foreign-Interop Toolchains

Only required when building or running the corresponding interop examples or projects:

- **C++** (`g++` with C++17 & `libstdc++`, or MSVC `cl.exe` on Windows): compiles `hl-bindgen-cpp` shims (`examples/cpp_interop/`, `examples/cpp_real_header/`)
- **V** (`v` 0.5+, tested with 0.5.3): compiles and runs V shared libraries and `examples/v_interop/` (`hl-bindgen-v` itself runs without `v` installed)
- **WebAssembly** (`wasm-ld` from `lld`): links freestanding `wasm32-unknown-unknown` `.wasm` modules (`hlc --target wasm32-unknown-unknown mod.hln -o mod.wasm`; implies `--no-gc --freestanding` and rejects `hlc run`)

### Full Bootstrap & Verification

```bash
git clone https://github.com/hlangdev/h-lang.git
cd h-lang
make bootstrap
make test
```

`make bootstrap` runs `scripts/bootstrap.sh`, which performs five steps when LLVM is present:

1. Decompresses `bootstrap/hlc_seed.c.gz` and compiles it with the C bootstrap runtime into `build/seed/hlc-seed`.
2. Uses `hlc-seed` to compile `runtime/hl_gc.hln` and `runtime/hl_runtime.hln`, and compiles `runtime/hl_os.c`, `runtime/hl_tls.c`, `runtime/hl_ffi.c`, and `runtime/hl_nogc_rt.c` with `$CC`, archiving `build/lib/libhl_runtime_h.o` and `build/lib/libhl_runtime_nogc.a`.
3. Uses `hlc-seed` to compile `compiler/` into `build/bin/hlc`.
4. Compiles `compiler/` twice more to verify fixed-point reproducibility (`hlc` == `hlc2` == `hlc3` on Linux/FreeBSD, or matching compiler `.o` object files on macOS where ad-hoc Mach-O code signatures embed output paths) and checks that `hlc --emit-c compiler/` matches the decompressed `bootstrap/hlc_seed.c.gz`.
5. Builds `hlfmt`, `hl-lsp`, `hlproj`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, and `hlrun` in `build/bin/`, verifying none link `libgc` and none of the tools/apps link `libLLVM`.

To build `hlc` without LLVM (C backend, compiler bootstrap subset only):

```bash
NO_LLVM=1 ./scripts/bootstrap.sh
```

This decompresses and compiles `bootstrap/hlc_seed_nollvm.c.gz` and verifies fixed-point and `bootstrap/hlc_seed_nollvm.c.gz` reproducibility with zero `libLLVM` and zero `libgc`.

`make test` runs `scripts/test-all.sh`: snapshot reproducibility, shared-library audits, pure-H unit/runtime suites, examples, `hlcheck`/`hlrun`, negative `SPEC.md` checks, multi-module visibility, C/C++/V interop, systems ABI and `--no-gc`/`--freestanding` checks, TLS client and `hlpkg`/`hl-lsp` checks, ARM/x86 cross-compilation (`qemu-aarch64` when installed), and `NO_LLVM=1` C backend checks.

`make windows` cross-builds Windows `x86_64` executables and a `--no-gc` `.dll` with MinGW-w64 and runs them locally under Wine when installed. Native Windows `x86_64` verification with Microsoft `cl.exe` and `link.exe` runs in GitHub Actions.

## Standalone Installation

Use `scripts/install.sh` to install a locally built toolchain so all binaries work from any directory:

```bash
./scripts/install.sh [--prefix=<dir>] [--no-build]
```

By default `PREFIX` is `$HOME/.local`. Unless `--no-build` is passed, `scripts/install.sh` runs `scripts/bootstrap.sh` if any binary is missing, then installs:

- `$PREFIX/bin/hlc`, `hlfmt`, `hl-lsp`, `hlproj`, `hlpkg`, `hl-bindgen-cpp`, `hl-bindgen-v`, `hlcheck`, `hlrun`
- `$PREFIX/share/h/libhl_runtime_h.o`
- `$PREFIX/share/h/libhl_runtime_nogc.a` (when built)
- `$PREFIX/share/h/std/` (all 45 `std/` modules across `std/`, `std/hash/`, `std/compress/`, `std/archive/`, and `std/interop/`)

Ensure `$PREFIX/bin` is on your `PATH`.

### How `hlc` Finds `std/` and Runtime Archives Anywhere

At startup `hlc` resolves `H_HOME` in order:

1. `$H_HOME` environment variable (if it contains `std/math.hln`, `libhl_runtime_h.o`, `libhl_runtime_win.lib`, or `libhl_runtime_win.a`)
2. Relative to the running binary's executable path (`os.exe_path()`, backed by `/proc/self/exe` on Linux, `_NSGetExecutablePath` on macOS, `sysctl` on FreeBSD, and `GetModuleFileNameW` on Windows):
   - `<exe_dir>/../share/h` (installed layout)
   - `<exe_dir>/../..` (a `build/bin/hlc` checkout layout)
   - `<exe_dir>`
3. Current working directory (`.`)

Additional module search directories can always be passed with `-I <dir>`.

## Writing and Running Your First Program

Create `hello.hln`:

```ruby
def main() -> I32
  name = "H"
  puts("Hello from #{name}!")
  0
end
```

Compile and run immediately:

```bash
hlc run hello.hln
```

Compile to a standalone native binary:

```bash
hlc hello.hln -o hello
./hello
```

Inspect the generated unoptimized LLVM IR without linking:

```bash
hlc --emit-llvm hello.hln
```

Compile with DWARF debug information (defaults to `-O0` when `-g` is passed without an explicit `-O*` flag):

```bash
hlc -g hello.hln -o hello_dbg
```

Compile a multi-file directory containing `main.hln`:

```bash
hlc examples/modules/ -o modules_demo
```

When given a directory path, `hlc` checks for `<dir>/h.toml` first and otherwise resolves `<dir>/main.hln`.

Compile a freestanding WebAssembly module (requires `wasm-ld`, implicitly enables `--no-gc --freestanding`, and exports `@[export]` functions via `wasm-export-name`):

```bash
hlc --target wasm32-unknown-unknown mod.hln -o mod.wasm
```

Start the built-in compiler MCP server over stdio (read-only static/compile tools confined to a directory; see [Tooling and LSP](Tooling-and-LSP.md#4-built-in-compiler-mcp-server-hlc---mcp)):

```bash
hlc --mcp --mcp-root .
```

## Running Native Unit Tests

The `hlc test` subcommand discovers `*_test.hln` files in a directory (or compiles a single `.hln` test file), collects every zero-parameter non-generic function starting with `test_` matching active `@[cfg(...)]` rules, generates a temporary harness importing `std/test`, compiles and runs it, and reports per-test pass/fail status.

Example `math_test.hln`:

```ruby
import test
import math

def test_gcd_and_pow() -> Void
  test.assert_eq(math.gcd(84, 36), 12, "gcd(84, 36)")
  test.assert_eq(math.pow_i64(2, 10), 1024, "2^10")
end
```

Run it:

```bash
hlc test math_test.hln
hlc test tests/
```

## Project Manifests (`h.toml`), Lockfiles (`h.lock`), and `hlpkg`

When `hlc build`, `hlc run`, or `hlc test` is invoked without a file argument (or with a directory path containing `h.toml`), the compiler reads `h.toml` from that directory.

### Supported `h.toml` Keys & Sections

| Key / Section | Type | Description |
| :--- | :--- | :--- |
| `name` | String | Default output binary name for `hlc build` (ignored if `-o` is passed or during `hlc run`) |
| `version` | String | Package version string (defaults to `"0.1.0"`) |
| `entry` | String | Relative path to the entry `.hln` source file (resolved relative to the manifest directory) |
| `opt` | Integer (`0`–`3`) | Default optimization level (`-O0` through `-O3`) unless overridden on the CLI |
| `debug` | Boolean (`true` / `false`) | Enables `-g` DWARF debug emission when `true` |
| `nogc` | Boolean (`true` / `false`) | Enables whole-target `--no-gc` mode when `true` (omitting `runtime/hl_gc.hln` and rejecting `class`, `Array[T]`, and GC `String` allocations) |
| `freestanding` | Boolean (`true` / `false`) | Enables `--freestanding` mode when `true` (implies `nogc`, omits CRT startup and runtime archive) |
| `memory` | String | Shorthand memory model declaration: `"gc"`, `"nogc"`, or `"freestanding"` |
| `[memory]` | Section | Structured memory contract (`model = "gc" \| "nogc" \| "freestanding"`, `gc = "required" \| "optional" \| "forbidden"`, `arena = true \| false`, `heap = true \| false`, `max_stack_bytes`, `min_heap_bytes`) checked by `hlpkg memory`, `hlpkg verify`, and `hlc build` / `hlc test` (`--strict-memory`) |
| `libs` | String | Space-separated libraries or linker flags (bare names like `sqlite3` become `-lsqlite3`; flags starting with `-` such as `-L/opt/lib` are passed verbatim) |
| `[dependencies]` | Section | Maps package names to local directory paths (`mylib = "../mylib"` or `{ path = "../mylib" }`), GitHub archives (`{ github = "owner/repo", tag = "v0.1.0" }` or `rev = "<40-hex>"`), or direct archive URLs (`{ url = "https://.../pkg.tar.gz" }`) |
| `[dev-dependencies]` | Section | Test-only dependencies with the same syntax, resolved during `hlc test` (`hlpkg pin --dev`, `hlpkg sync --dev`) |
| `[patch]` | Section | Maps package names to local directory paths (`mylib = "../mylib-dev"`), overriding remote sources without altering `h.lock` |
| `[link]` / `[link.<os>]` | Section | Native linker inputs (`libs = ["sqlite3"]`, `flags = ["-Wl,-rpath,..."]`) merged transitively into `hlc build` and `hlc test` (`linux`, `windows`, `macos`, `freebsd`) |
| `[build]` | Section | Optional table holding `entry`, `opt`, `debug`, `nogc`, `freestanding`, or `libs` |

For a dependency `mylib`, `import mylib` checks `lib.hln`, `src/lib.hln`, `mylib.hln`, `src/mylib.hln`, `main.hln`, and `src/main.hln` inside the dependency directory; submodule imports such as `import "mylib/util" as util` resolve `util.hln` or `src/util.hln`.

Remote `.tar.gz`, `.tgz`, `.tar`, and `.zip` dependencies are SHA-256 verified against `h.lock` (`[[package]]` entries recording `name`, `url`, and 64-hex `sha256`) and cached in `$H_PKG_CACHE` (`~/.cache/h/pkg` or `$XDG_CACHE_HOME/h/pkg` on POSIX, `%LOCALAPPDATA%\h\pkg` on Windows). Local path dependencies stay offline and lockfile-free.

### Example `h.toml` & `hlpkg` Workflow

```toml
[package]
name = "myapp"
version = "0.1.0"
entry = "src/main.hln"
opt = 2
debug = false
libs = "z curl"

[dependencies]
mylib = "../mylib"
```

Manage projects and dependencies with `hlpkg`:

```bash
# Scaffold h.toml, src/main.hln (or src/main.hlv with --hv), and tests/ in my_app/
hlpkg seed my_app

# Pin an official hllib shorthand, GitHub repo (latest release/tag/HEAD unless --offline), archive URL, or local directory (--dev for test-only)
hlpkg pin hlwin
hlpkg pin owner/repo@v0.1.0

# Download and verify dependencies from h.toml / h.lock
hlpkg sync --locked

# Update pinned remote dependencies (--latest updates unpatched GitHub deps to newest release/tag/HEAD)
hlpkg update
hlpkg update --latest

# Inspect dependency graph, [patch] overrides, and SHA-256 prefixes offline
hlpkg tree --offline

# Verify h.lock checksums, cache markers, local paths, and memory requirements offline
hlpkg verify
hlpkg verify --strict-memory

# Audit declared memory models across the package and its dependencies
hlpkg memory
hlpkg memory --strict-memory

# Build and install a standalone H (or .hlv via hvc build) CLI binary into ~/.local/bin (or H_BIN_DIR)
# On Linux/FreeBSD, pass --desktop or --no-desktop to control desktop launcher registration
hlpkg install owner/repo@v0.1.0

# Remove a dependency from h.toml and h.lock
hlpkg drop repo
```

With `h.toml` in the current directory:

```bash
# Compiles src/main.hln at -O2, resolves [dependencies], links -lz -lcurl, outputs ./myapp
hlc build

# Enforce h.lock checksums, cached-only builds, or explicit dependency memory models
hlc build --locked --offline --strict-memory

# Compiles to a temporary binary and runs it immediately
hlc run

# CLI flags override manifest defaults
hlc build -g -O0 -o myapp_dbg
```

## Editor Setup

Editor configurations live under `editors/` for 11 integrations:

- **Vim** (`editors/vim/`): syntax, indentation, `matchit`, `:HFormat`, `:compiler hlc`, `:HProjView`/`:HProjEdit`/`:HProjApply`, and LSP client configs
- **Neovim** (`editors/neovim/h.lua`): filetype detection, `hl-lsp` (`vim.lsp.config` / `vim.lsp.start`), `:HFormat`, and `:HProj*` commands (pair with `editors/vim/` or `editors/tree-sitter-h/`)
- **Emacs** (`editors/emacs/h-mode.el`): font-lock, indentation, Imenu, `hlc` error matching, `hlfmt`, `hlproj` commands, and `eglot` hook
- **VS Code** (`editors/vscode/`): TextMate grammar, block folding, bracket pairs, and `hlproj` task/command definitions
- **Helix** (`editors/helix/`): Tree-sitter queries (`highlights`, `indents`, `folds`, `locals`) and `languages.toml` for `hl-lsp`
- **Zed** (`editors/zed/`): Tree-sitter dev extension with indentation, brackets, and outline queries (uses CLI `hlfmt`; no bundled WASM `hl-lsp` wrapper)
- **Kate** (`editors/kate/`): KSyntaxHighlighting `h.xml` and `lspclient.json` for `hl-lsp`
- **Sublime Text** (`editors/sublime/`): `.sublime-syntax`, 2-space settings, comment toggling, symbol list, and `LSP` config
- **Micro** (`editors/micro/h.yaml`), **GNU nano** (`editors/nano/h.nanorc`), and **Tree-sitter** (`editors/tree-sitter-h/`): shared grammar and queries for Helix, Zed, and Neovim

See [Tooling and LSP](Tooling-and-LSP.md#10-standalone-installation--editor-integrations) for installation steps.

## Related Dialect: HV ("H Vigil")

If you need a dual-plane hosted-userspace runtime with OS kernel sandboxing, see **HV ("H Vigil")** at [`hlangdev/hv-lang`](https://github.com/hlangdev/hv-lang) and [h-lang.dev/hv/](https://h-lang.dev/hv/). HV is a separate hosted-userspace dialect (not freestanding). It shares H's syntax, the `hlc` compiler, and `@[nogc]` drop-downs, and can import pure-H packages directly with `-I`.

---

Next: [Language Guide](Language-Guide.md)
