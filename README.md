# H (`.hln`)

[![CI](https://github.com/hlangdev/h-lang/actions/workflows/ci.yml/badge.svg)](https://github.com/hlangdev/h-lang/actions/workflows/ci.yml) [![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

<p>
  <img alt="OS: Windows" src="assets/badges/os-windows.svg" />
  <img alt="OS: macOS" src="assets/badges/os-macos.svg" />
  <img alt="OS: Linux" src="assets/badges/os-linux.svg" />
  <img alt="OS: FreeBSD" src="assets/badges/os-freebsd.svg" />
</p>

<img src="logo.png" alt="H" width="128">

The **H** programming language ([h-lang.dev](https://h-lang.dev)). `h-lang` is the name of this repository.

H is a statically typed language that compiles ahead of time to native code through LLVM or C (`--backend c`). It uses Ruby-style block syntax, enforces compile-time `nil` checking, and combines default garbage collection with opt-in `@[nogc]`, scoped arena, `--no-gc`, and `--freestanding` modes.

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

> [!NOTE]
> The **H** language features, syntax, and grammar are frozen. No major features will be added,  Ongoing work focuses on bug fixes and improving existing features without trying to break existing codebases. AI was used throughout development of this project.

## Overview

- **Syntax:** `def ... end` blocks, string interpolation, `for ... in` loops, and method chaining.
- **Nil safety:** Types are non-nullable unless written with `?`, verified at compile time.
- **Memory options:** Uses a garbage collector written in H by default, with `@[nogc]` checking, `with_arena` blocks, `--no-gc`, and `--freestanding` builds when manual or zero-GC control is required.
- **Native outputs:** Compiles executables, shared libraries (`--shared`), and static libraries (`--static-lib`) for Linux, Windows, macOS, and FreeBSD.
- **Foreign interop:** Calls C directly, emits C11 headers (`--emit-c-header`), and includes binding generators for C++ (`hl-bindgen-cpp`) and V (`hl-bindgen-v`).
- **Toolchain:** Includes the `hlc` compiler, `hlpkg` package manager, `hlfmt` formatter, `hl-lsp` language server, `hlproj` projectional editor, `hlcheck` static checker, `hlrun` runner, `hlc test`, and the standard library (`std/`).
- **MCP server:** Ships a built-in Model Context Protocol server (`hlc mcp`) over stdio for diagnostics, symbol and ABI inspection, IR and C-header emission, manifest checks, builds, and tests.

## Installation

### Prebuilt Releases

**Linux (`x86_64`, `aarch64`), macOS (`arm64`), FreeBSD (`x86_64`):**
```bash
curl -fsSL https://h-lang.dev/install.sh | sh
```

**Windows (`x86_64`):**
```powershell
irm https://h-lang.dev/install.ps1 | iex
```

**Homebrew (Linux `x86_64`):**
```bash
brew tap hlangdev/hlang
brew install hlangdev/hlang/h-lang
```

Release archives and checksums are published on [GitHub Releases](https://github.com/hlangdev/h-lang/releases). See [Getting Started](wiki/Getting-Started.md) for manual Windows setup and linker prerequisites.

### Build from Source

Building from source requires a C11 compiler (GCC or Clang) and optionally LLVM 19 or newer (`NO_LLVM=1 ./scripts/bootstrap.sh` builds without LLVM using the C backend).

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

## Documentation

- **[h-lang.dev](https://h-lang.dev):** Project website, documentation mirror, and library catalog.
- **[Wiki](wiki/Home.md):** Guides for [Getting Started](wiki/Getting-Started.md), [Language Guide](wiki/Language-Guide.md), [Memory Model](wiki/Memory-Model.md), [GC and Systems Guide](wiki/GC-and-Systems-Guide.md), [Standard Library](wiki/Standard-Library.md), [Foreign Interop](wiki/Foreign-Interop.md), [Tooling and LSP](wiki/Tooling-and-LSP.md), and [Compiler Architecture](wiki/Compiler-Architecture.md).
- **[SPEC.md](SPEC.md):** Language grammar, type rules, memory model, and ABI specification.
- **[CHANGELOG.md](CHANGELOG.md) and [GitHub Releases](https://github.com/hlangdev/h-lang/releases):** Release history and version changes.
- **[BENCHMARKS.md](BENCHMARKS.md):** Microbenchmark methodology and results (source harness in [hlangdev/hbench](https://github.com/hlangdev/hbench)).
- **[hlangdev/hllibs](https://github.com/hlangdev/hllibs):** Official H library collection.
- **[examples/](examples/):** Sample programs.
- **[CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).**

## License

Copyright 2026 buntatoes. The compiler, runtime, standard library, and tools are licensed under the Apache License, Version 2.0 ([LICENSE](LICENSE); see [NOTICE](NOTICE)).

The website (`site/`) is All Rights Reserved (`Copyright 2026 buntatoes`), and the **H** logo (`logo.png`) and marks are trademarks of **buntatoes** (`All rights reserved`).

Windows® is a registered trademark of Microsoft Corporation. Apple® and macOS® are registered trademarks of Apple Inc. Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries (Tux penguin originally created by Larry Ewing). FreeBSD® and the FreeBSD Logo are registered trademarks of The FreeBSD Foundation. Platform badges indicate OS target compatibility; H is an independent open-source project and is not affiliated with or endorsed by Microsoft Corporation, Apple Inc., The Linux Foundation, or The FreeBSD Foundation (see [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)).
