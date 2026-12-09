# H (`.hln`)

[![CI](https://github.com/buntatoes/h-lang/actions/workflows/ci.yml/badge.svg)](https://github.com/buntatoes/h-lang/actions/workflows/ci.yml)

<img src="logo.png" alt="H" width="128">

**The H Programming Language** — [h-lang.dev](https://h-lang.dev)

The language is **H**. `h-lang` is the name of this repository.

H was originally built for use in my own projects as a **Hybrid** compiled language designed to scale up to high-level application programming and down to low-level systems programming. Its syntax is Ruby-inspired, `nil` is checked before the program runs, and an H-written garbage collector pairs with compile-time `@[nogc]` verification, collector-free `--no-gc` builds, and `--freestanding` zero-libc output.

> [!NOTE]
> **Developer's Note:** I am currently in college for Computer Science and learning programming, with an understanding of the core concepts behind low-level languages and other programming languages. I personally designed H and bounced ideas off of AI (Google Gemini / Antigravity), which assisted in building this project.

## Key Features of H

- **Hybrid high-level & low-level design:** Write readable application code with classes, dynamic arrays, closures, generics, and string interpolation, or drop down to value `struct`/`union` layouts, raw `Ptr[T]`/`Slice[T]`, `@[packed]`/`@[align(N)]`, inline assembly, atomics, and volatile loads/stores in the same language.
- **Readable syntax:** Clean `def ... end` blocks, `for ... in` loops, string interpolation (`"hello #{name}"`), and UFCS dot-chaining (`value.step_one.step_two`) with uppercase-only type names so parsing stays unambiguous.
- **Compile-time `nil` safety:** Values cannot be `nil` unless their type ends in `?` (such as `User?`), enforced with flow narrowing, `??`, `&.`, exhaustive `match`, and `Result[T, E]` with `?`.
- **Flexible memory management:** H-written segregated slab mark-and-sweep GC (`runtime/hl_gc.hln`) by default, per-function `@[nogc]` compile-time verification, slab arenas (`with_arena`), manual `Heap` allocation, collector-free `--no-gc` builds, and zero-libc `--freestanding` builds.
- **Two backends (optional LLVM):** Compiles ahead of time through LLVM-C (`-O0` through `-O3`, LLVM 19+; developed with LLVM 23) with no VM at runtime, plus optional `--backend c` / `--emit-c` (covers the compiler bootstrap subset and rejects unsupported features).
- **Direct native object FFI & C headers:** Compile freestanding H modules to native `.o`/`.obj` files with `--symbol-prefix` isolation and `--emit-c-header` C11 headers (payload enums and classes are omitted from C headers).
- **Cross-compilation & native libraries:** Linux `x86_64` and Windows `x86_64` are verified on push/PR CI, release archives are built and tested on Linux `x86_64`/`AArch64`, macOS `arm64`, FreeBSD `x86_64`, and Windows `x86_64`, Linux `AArch64` is also tested under `qemu-aarch64`, and `hlc` emits objects for `armv7a`, `arm-none-eabi`, `i686`, and Windows `aarch64` (native ARM32 and Windows ARM64 execution are not run in CI). Supports executables, `--shared` libraries (`.so`/`.dll`, `--def`, `-e`/`--entry`), and `--static-lib` archives (`.a`/`.lib`).
- **C, C++, and V interop:** Target-aware C ABI struct lowering (`SysV64`, `Win64`, `AAPCS64`, `AAPCS32`, `x86`, `thiscall`), direct `extern "C"` calls, `@[export]` / `@[callconv(...)]` / `@[cfg(...)]` / `@[repr(...)]` integer enums, `utf16("...")` literals, inline/external assembly, runtime dynamic loading (`std/ffi`), C++ shim generation (`hl-bindgen-cpp`), and bidirectional V interop (`std/interop/v` and `hl-bindgen-v`).
- **Built-in standard library:** Filesystem, processes, threads, atomics/locks, JSON, hashing (`crc32`, `adler32`, `sha1`, `sha256`), compression/archives (`flate`, `gzip`, `bzip2`, `zip`, `tar`), DNS + dual-stack IPv4/IPv6 networking (`std/net`), outgoing OS-verified TLS 1.2/1.3 client (`std/tls`; server-side TLS is not included), and HTTP/1.1 client and server (`std/http`; no HTTP/2).
- **Self-hosted toolchain:** The compiler (`hlc`), standard library (`std/`), decentralized SHA-256 package manager (`hlpkg` with `h.toml` + `h.lock`), formatter (`hlfmt`), language server (`hl-lsp`), and test runner (`hlc test`) are written in H and verified via a two-stage bit-for-bit fixed-point bootstrap (requiring only C11 and optionally LLVM 19+, with zero Boehm `libgc` dependency).

**All features are subject to change depending on the needs and wants of myself and others.**

## Roadmap & Release Cadence

- **Path to 1.0:** H will be actively supported until a stable **1.0** release. What happens after **1.0** — including whether the language will enter a feature freeze like some other languages — is undetermined at this time.
- **Release cadence:** Main updates to H will ship **weekly** unless something critical occurs or is found, with **occasional pre-releases** to test new features early and catch bugs before main updates.
- **Upcoming Features** TBD, Expect alot of QOL features, Lots and lots of bug fixes in the short term. Long term i'm unsure. As this is a relatively new project, i don't have a community to hear an opinion from, so most features at the moment are at my whim (as it was originally designed for me, for Pisco.)

Release-by-release changes and current subsystem limits are tracked in [CHANGELOG.md](CHANGELOG.md) and [GitHub Releases](https://github.com/buntatoes/h-lang/releases).

## Quick Taste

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

**curl (Linux `x86_64`/`ARM64`, macOS `arm64`, FreeBSD `x86_64`):**
```bash
curl -fsSL https://h-lang.dev/install.sh | sh
```

**PowerShell (Windows `x86_64`):**
```powershell
irm https://h-lang.dev/install.ps1 | iex
```

**Manual Windows `.zip` setup:** Extract `h-<version>-windows-x86_64.zip` and add its `bin\` directory to your `PATH`. Note that compiling executables on Windows requires Visual Studio Build Tools (**Desktop development with C++**, providing `link.exe` and Windows SDK libraries) or MinGW-w64 (`--linker gnu`). Because release executables are not Authenticode code-signed yet, Windows SmartScreen or antivirus software may show an unrecognized-app warning on first run; verify downloads against `SHA256SUMS.txt`.

**Ubuntu 24.04+ (PPA):**
```bash
sudo add-apt-repository ppa:hlanguage/ppa
sudo apt update
sudo apt install h-lang
```

**Homebrew (Linux `x86_64`):**
```bash
brew install buntatoes/tap/h-lang
```

**Prebuilt archives:** Linux `x86_64`/`ARM64`, macOS `arm64`, FreeBSD `x86_64`, and Windows `x86_64` tarballs/zips are available on [GitHub Releases](https://github.com/buntatoes/h-lang/releases).

### Requirements

- **GCC or Clang** (C11), and **optionally LLVM 19 or newer** (`llvm-config` and shared `libLLVM`). The bootstrap script probes `llvm-config-23` down through `llvm-config-19` and falls back to the zero-LLVM C backend when `llvm-config` is absent (or when `NO_LLVM=1` is set). This tree is developed with LLVM 23.

### Build & Install

```bash
# Compile bootstrap/hlc_seed.c with C11, then build and fixed-point verify hlc and tools
make bootstrap

# Or bootstrap with zero LLVM dependency (C backend)
NO_LLVM=1 ./scripts/bootstrap.sh

# Install hlc, hlpkg, hlfmt, hl-lsp, hl-bindgen-cpp, hl-bindgen-v, hlcheck, and hlrun to ~/.local
./scripts/install.sh

# Run an H program or seed a new package
hlc run examples/hello.hln
hlpkg seed my_app
```

### Run Tests & Verification

```bash
make test
```

`make test` runs the self-hosted snapshot check, unit and runtime suites, example programs, negative specification gates, library/ABI/package-manager checks, and available foreign-interop suites. `make windows` cross-builds Windows x86_64 binaries via MinGW-w64 (executing them under Wine when installed), while GitHub Actions runs native MSVC `cl.exe`/`link.exe` verification on `windows-latest`.

## Microbenchmarks

Three synthetic workloads sampled from [BENCHMARKS.md](BENCHMARKS.md) (15-sample wall-clock medians across 3 passes × 5 timed runs with 1 warmup and 8-way checksum parity on one Linux `x86_64` machine, using `hlc 0.3.2 -O3` and each compiler's standard release flags; source and harness live in [buntatoes/hbench](https://github.com/buntatoes/hbench)). Wall-clock times include process startup (affecting C# `.NET 10` JIT startup), `08_binary_trees` compares H's `runtime/hl_gc.hln` and other GCs against manual allocation in C/C3 and `Box<Node>` in Rust, and synthetic kernels do not predict real-world application performance.

| Benchmark | C (`gcc`) | C3 (`c3c`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | **H (`hlc`)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` (bit-packed primes to 100M) | 70.22 ms | 77.48 ms | 67.15 ms | 69.45 ms | 71.32 ms | 112.26 ms | 123.01 ms | **69.86 ms** |
| `08_binary_trees` (heap tree churn, depth 16) | 181.67 ms | 257.12 ms | 260.21 ms | 303.90 ms | 117.95 ms | 209.07 ms | 172.37 ms | **164.23 ms** |
| `13_lz77` (16 MiB LZ77 compress + round-trip) | 45.42 ms | 56.43 ms | 43.58 ms | 42.51 ms | 58.76 ms | 56.09 ms | 90.15 ms | **43.80 ms** |

See [BENCHMARKS.md](BENCHMARKS.md) for all 15 workloads, compiler versions, flags, min–max ranges, and caveats (and [wiki/Benchmarks.md](wiki/Benchmarks.md) for the smaller in-repository smoke scripts).

## Documentation

- **Changelog & Releases ([CHANGELOG.md](CHANGELOG.md) / [GitHub Releases](https://github.com/buntatoes/h-lang/releases)):** Version-by-version additions, fixes, toolchain archives, and current subsystem limits.
- **Language Specification ([SPEC.md](SPEC.md)):** Core grammar, type rules, memory model, and ABI blueprint. A language change starts as a conversation, not a pull request.
- **Wiki ([wiki/Home.md](wiki/Home.md)) & Examples ([examples/](examples/)):** Guides and working sample programs across systems, networking, and foreign interop.
- **Contributing ([CONTRIBUTING.md](CONTRIBUTING.md)),** **security reports ([SECURITY.md](SECURITY.md)),** and **conduct ([CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)).** Be nice and respectful.

## License

Copyright 2026 buntatoes. Compiler, runtime, standard library, and tools are licensed under the Apache License, Version 2.0 ([LICENSE](LICENSE); see [NOTICE](NOTICE)).

The website (`site/`) is All Rights Reserved (`Copyright 2026 buntatoes`), and the **H** logo (`logo.png`) and marks are trademarks of **buntatoes** (`All rights reserved`).
