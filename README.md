<div align="center">
<p>
  <a href="https://h-lang.dev"><img src="logo.png" alt="H" width="96" /></a>
</p>
<h1><strong>The H Programming Language</strong></h1>

[h-lang.dev](https://h-lang.dev)
| [Docs](wiki/Home.md)
| [Spec](SPEC.md)
| [Changelog](CHANGELOG.md)
| [Benchmarks](https://langbench.org)
| [Contributing](CONTRIBUTING.md)

<p>
  <a href="https://github.com/hlangdev/h-lang/actions/workflows/ci.yml"><img src="https://github.com/hlangdev/h-lang/actions/workflows/ci.yml/badge.svg" alt="CI" height="18" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg" alt="License: Apache-2.0" height="18" /></a>
  <img alt="Views" src="https://raw.githubusercontent.com/hlangdev/.github/main/badges/views-h-lang.svg" height="18" />
  <img alt="OS: Windows" src="assets/badges/os-windows.svg" height="18" />
  <img alt="OS: macOS" src="assets/badges/os-macos.svg" height="18" />
  <img alt="OS: Linux" src="assets/badges/os-linux.svg" height="18" />
  <img alt="OS: FreeBSD" src="assets/badges/os-freebsd.svg" height="18" />
</p>

</div>

`h-lang` is the repository for the **H** programming language (`.hln`).

> [!WARNING]
> **H** is pre-1.0, early software and has **not** been thoroughly security-tested or independently audited. Its syntax, grammar, and features are frozen, but do not treat the compiler, runtime, or TLS/certificate verification as hardened for security-critical production workloads yet. See [SECURITY.md](SECURITY.md) for current scope and limitations.

## Key Features of H
- **Readable syntax:** `def ... end` blocks, `for ... in` loops, string interpolation, and method chaining
- **Static typing & nil safety:** Non-nullable types by default, verified at compile time with `?`
- **Native compilation:** Compiles ahead of time via LLVM or C (`--backend c`) to executables, `--shared`, and `--static-lib` for Linux, Windows, macOS, and FreeBSD, plus freestanding WebAssembly (`wasm32-unknown-unknown`) via LLVM and `wasm-ld`
- **Flexible memory options:** Pure-H GC by default, plus `@[nogc]`, `with_arena` blocks, `--no-gc`, and `--freestanding`
- **Foreign interop:** Direct C calls, direct `import` of C/C++ headers (`.hpp`/`.h`) and V modules (`.v`), `--emit-c-header`, and binding generators for C++ (`hl-bindgen-cpp`) and V (`hl-bindgen-v`)
- **Integrated toolchain:** `hlc`, `hlpkg`, `hlfmt`, `hl-lsp`, `hlproj`, `hlcheck`, `hlrun`, `hlc test`, and `std/`
- **Built-in MCP server:** `hlc --mcp` (stdio) for diagnostics, symbol and ABI inspection, IR and C-header emission, manifest checks, builds, and tests

## Example

```ruby
struct Vec2
  x: F64
  y: F64

  @[nogc]
  def +(other: Vec2) -> Vec2
    Vec2.new(@x + other.x, @y + other.y)
  end

  @[nogc]
  def length_sq() -> F64
    @x * @x + @y * @y
  end
end

def find_label(id: I32) -> String?
  if id == 1
    return "player"
  end
  nil
end

def main() -> I32
  pos = Vec2.new(3.0, 4.0) + Vec2.new(1.0, -1.0)
  label = find_label(1) ?? "unknown"

  total = 0
  for i in 1..=5
    total += i
  end

  puts("#{label}: pos=(#{pos.x}, #{pos.y}) len2=#{pos.length_sq} sum=#{total}")
  0
end
```

Run it with `hlc run sample.hln` (output: `player: pos=(4, 3) len2=25 sum=15`).

## Installing H

**Linux (`x86_64`, `aarch64`), macOS (`arm64`), FreeBSD (`x86_64`):**
```bash
curl -fsSL https://h-lang.dev/install.sh | sh
```

**Windows (`x86_64`) via WinGet:**
```powershell
winget install buntatoes.h-lang
```
A per-user `.msi` installer is also available on [GitHub Releases](https://github.com/hlangdev/h-lang/releases).

**Ubuntu PPA (`x86_64`):**
```bash
sudo add-apt-repository ppa:hlanguage/ppa
sudo apt update
sudo apt install h-lang
```

**Homebrew (Linux and macOS):**
```bash
brew tap hlangdev/hlang
brew install hlangdev/hlang/h-lang
```

Release archives and checksums are published on [GitHub Releases](https://github.com/hlangdev/h-lang/releases).

### Building from source

Requires a C11 compiler (GCC or Clang) and optionally LLVM 15 or newer (`NO_LLVM=1 ./scripts/bootstrap.sh` builds without LLVM using the C backend). See [Getting Started](wiki/Getting-Started.md) for platform prerequisites.

```bash
git clone https://github.com/hlangdev/h-lang.git
cd h-lang
make bootstrap
./scripts/install.sh
make test
```

Run an example program:
```bash
hlc run examples/hello.hln
```

## Editors & Documentation

- **Editor plugins:** Support for VS Code, Neovim, Vim, Zed, Helix, Emacs, Sublime, Kate, Micro, and Nano in [editors/](editors/README.md)
- **Docs & ecosystem:** [Wiki](wiki/Home.md), [SPEC.md](SPEC.md), [CHANGELOG.md](CHANGELOG.md), [Benchmarks](https://langbench.org) ([hlangdev/hbench](https://github.com/hlangdev/hbench)), [hlangdev/hllibs](https://github.com/hlangdev/hllibs), and [examples/](examples/)
- **Project policies:** [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## License

Copyright 2026 The H Project Contributors. The compiler, runtime, standard library, and tools are licensed under the Apache License, Version 2.0 ([LICENSE](LICENSE); see [NOTICE](NOTICE)).

The **H** logo (`logo.png`) and marks are trademarks of **buntatoes** (`All rights reserved`).

Windows® is a registered trademark of Microsoft Corporation. Apple® and macOS® are registered trademarks of Apple Inc. Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries (Tux penguin originally created by Larry Ewing). FreeBSD® and the FreeBSD Logo are registered trademarks of The FreeBSD Foundation. Platform badges indicate OS target compatibility; H is an independent open-source project and is not affiliated with or endorsed by Microsoft Corporation, Apple Inc., The Linux Foundation, or The FreeBSD Foundation (see [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)).
