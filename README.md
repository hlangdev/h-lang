# H (`.hln`)

[![CI](https://github.com/buntatoes/h-lang/actions/workflows/ci.yml/badge.svg)](https://github.com/buntatoes/h-lang/actions/workflows/ci.yml)

<p>
  <img alt="OS: Windows" src="assets/badges/os-windows.svg" />
  <img alt="OS: macOS" src="assets/badges/os-macos.svg" />
  <img alt="OS: Linux" src="assets/badges/os-linux.svg" />
  <img alt="OS: FreeBSD" src="assets/badges/os-freebsd.svg" />
</p>

<img src="logo.png" alt="H" width="128">

**The H Programming Language** — [h-lang.dev](https://h-lang.dev)

The language is **H**. `h-lang` is the name of this repository.

H is a compiled language with Ruby-inspired syntax, compile-time `nil` safety, and flexible memory control. It compiles ahead of time through LLVM (or C with `--backend c`) and supports garbage-collected application code alongside `@[nogc]` functions, scoped arenas, `--no-gc`, and `--freestanding` builds.

> [!NOTE]
> Language syntax is frozen as of `0.4.0`. Main updates ship weekly alongside occasional pre-releases. Also, AI was used throughout development of this project.

## Why H

- **Readable syntax:** Clean `def ... end` blocks, string interpolation, `for ... in` loops, and dot-chaining.
- **Compile-time `nil` safety:** Values cannot be `nil` unless their type ends in `?`, checked before the program runs.
- **Memory control:** Uses an H-written garbage collector by default, with `@[nogc]` checks, scoped `with_arena` blocks, `--no-gc`, and `--freestanding` modes.
- **Native binaries and libraries:** Builds executables, shared libraries (`--shared`), and static libraries (`--static-lib`) across Linux, Windows, macOS, and FreeBSD.
- **Direct interop:** Calls C directly, generates C11 headers (`--emit-c-header`), and includes binding generators for C++ (`hl-bindgen-cpp`) and V (`hl-bindgen-v`).
- **Batteries included:** Ships with the `hlc` compiler, `hlpkg` package manager, `hlfmt` formatter, `hl-lsp` language server, `hlc test` runner, and a 42-module standard library.

## Quick Example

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

def main() -> I32
  pos = Vec2.new(3.0, 4.0) + Vec2.new(1.0, -1.0)
  total = 0
  for i in 1..=5
    total += i
  end
  puts("pos=(#{pos.x}, #{pos.y}) len2=#{pos.length_sq} sum=#{total}")
  0
end
```

## Getting Started

### Install

**Linux (`x86_64`/`ARM64`), macOS (`arm64`), FreeBSD (`x86_64`):**
```bash
curl -fsSL https://h-lang.dev/install.sh | sh
```

**Windows (`x86_64`):**
```powershell
irm https://h-lang.dev/install.ps1 | iex
```

**Homebrew (Linux `x86_64`):**
```bash
brew install buntatoes/tap/h-lang
```

Prebuilt archives are on [GitHub Releases](https://github.com/buntatoes/h-lang/releases). See [Getting Started](wiki/Getting-Started.md) for manual Windows setup and linker requirements.

### Build from Source

Requires a C11 compiler (GCC or Clang) and optionally LLVM 19+ (`NO_LLVM=1 ./scripts/bootstrap.sh` builds without LLVM using the C backend).

```bash
make bootstrap
./scripts/install.sh
make test
```

Run an example program:

```bash
hlc run examples/hello.hln
```

## Documentation

- **[Wiki](wiki/Home.md):** Guides for [Getting Started](wiki/Getting-Started.md), [Language Guide](wiki/Language-Guide.md), [Memory Model](wiki/Memory-Model.md), [Standard Library](wiki/Standard-Library.md), [Foreign Interop](wiki/Foreign-Interop.md), [Tooling and LSP](wiki/Tooling-and-LSP.md), and [Compiler Architecture](wiki/Compiler-Architecture.md).
- **[SPEC.md](SPEC.md):** Language grammar, type rules, memory model, and ABI specification.
- **[CHANGELOG.md](CHANGELOG.md) & [GitHub Releases](https://github.com/buntatoes/h-lang/releases):** Release history and current subsystem limits.
- **[BENCHMARKS.md](BENCHMARKS.md):** Synthetic microbenchmark results and methodology (harness in [buntatoes/hbench](https://github.com/buntatoes/hbench)).
- **[examples/](examples/):** Working sample programs.
- **[CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).**

## License

Copyright 2026 buntatoes. Compiler, runtime, standard library, and tools are licensed under the Apache License, Version 2.0 ([LICENSE](LICENSE); see [NOTICE](NOTICE)).

The website (`site/`) is All Rights Reserved (`Copyright 2026 buntatoes`), and the **H** logo (`logo.png`) and marks are trademarks of **buntatoes** (`All rights reserved`).

Windows® is a registered trademark of Microsoft Corporation. Apple® and macOS® are registered trademarks of Apple Inc. Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries (Tux penguin originally created by Larry Ewing). FreeBSD® and the FreeBSD Logo are registered trademarks of The FreeBSD Foundation. Platform badges indicate OS target compatibility; H is an independent open-source project and is not affiliated with or endorsed by Microsoft Corporation, Apple Inc., The Linux Foundation, or The FreeBSD Foundation (see [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)).

## Other projects by buntatoes

<a href="https://github.com/buntatoes/pisco"><img src="https://raw.githubusercontent.com/buntatoes/pisco/Pisco_Stable/assets/pisco-logo.png" alt="Pisco" width="64" /></a>

**[Pisco](https://github.com/buntatoes/pisco)** ([pisco.lol](https://pisco.lol)) is a FreeBSD Windows and Steam Play compatibility tool built from scratch in H and Assembly.
