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

H was originally built for use in my own projects as a **Hybrid** compiled language designed to scale up to high-level application programming and down to low-level systems programming. Its syntax is Ruby-inspired, `nil` is checked before the program runs, and an H-written garbage collector pairs with compile-time `@[nogc]` checks, region-checked `with_arena` scopes, collector-free `--no-gc` builds, and `--freestanding` zero-libc output.

> [!NOTE]
> **Developer's Note:** Syntax of the "H" Language will be frozen after update 0.4.0, nothing will change from the actual grammar for a very long time going forward. AI was used throughout this project for coding/development.

## Key Features of H

- **Hybrid high-level & low-level design:** Write readable application code with classes, dynamic arrays, closures, generics, and string interpolation, or drop down to value `struct`/`union` layouts, raw `Ptr[T]`/`Slice[T]`, `@[packed]`/`@[align(N)]`, inline assembly, atomics, and volatile loads/stores in the same language.
- **Readable syntax:** Clean `def ... end` blocks, `for ... in` loops, string interpolation (`"hello #{name}"`), and UFCS dot-chaining (`value.step_one.step_two`) with uppercase-only type names so parsing stays unambiguous.
- **Compile-time `nil` safety:** Values cannot be `nil` unless their type ends in `?` (such as `User?`), enforced with flow narrowing, `??`, `&.`, exhaustive `match`, and `Result[T, E]` with `?`.
- **Flexible memory management:** H-written segregated slab mark-and-sweep GC (`runtime/hl_gc.hln`) by default, compile-time `@[nogc]` verification, scoped bump arenas (`with_arena`) with lexical lifetime and GC-boundary checking, non-escaping `@[nogc]` stack closures (LLVM backend), manual `Heap` allocation, collector-free `--no-gc` builds, and zero-libc `--freestanding` builds.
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

## Memory Safety & Scoped Arenas

Most languages commit to one memory strategy everywhere: trace every allocation with a GC, manage pointers by hand, or write lifetime and borrow annotations across function signatures. H separates application state from temporary or systems buffers instead.

- **Garbage-collected application objects:** `class` instances, `Array[T]`, dynamic `String` buffers, and escaping closures are managed by H's own stop-the-world mark-and-sweep collector (`64 KiB` BIBOP slabs, per-thread TLAB bins, atomic scalar slabs, and field pointer bitmasks up to 64 words alongside conservative stack and root scanning, with no Boehm `libgc` dependency).
- **Scoped bump arenas (`with_arena`):** `with_arena(cap) do |scratch| ... end` provides bump allocation (`scratch.alloc[T]()` and `scratch.alloc_slice[T](n)`) in both GC and `@[nogc]` or `--no-gc` code. Capacities up to 512 bytes start in a 512-byte stack buffer and skip teardown calls when they do not spill; larger capacities or spills allocate `malloc` blocks that double up to `1 MiB` slabs (or larger for a single oversized request) and free on any exit from the block (`end`, `return`, `break`, `next`, or `?`).
- **Compile-time lifetime and GC-boundary checks:** Before code generation, the typechecker tracks `Arena` handles, arena allocations, derived slices, `StaticArray.as_slice` views, and value aggregates containing them using lexical scope depth and inferred interprocedural summaries, with no lifetime annotations required in user code. It rejects returning arena values or handles past `with_arena`, propagating them via `?`, assigning them to outer variables, storing inner-arena references into outer slots or `mut def` receivers, leaking them across loops, or moving them into `class` fields, `Array[T]`, module globals, GC closures, boxed value interfaces, or `Heap.free` / `Heap.free_slice` calls. Returning scalars or explicit heap copies (`Slice[U8].to_string`, `String.from_bytes`) stays valid.
- **Non-escaping `@[nogc]` stack closures and opt-out modes:** Under LLVM codegen, capturing `fn(...)` closures inside `@[nogc]`, `--no-gc`, or `--freestanding` functions allocate their capture environment on the stack and are checked not to return, escape into GC or global storage, or outlive enclosing loops (`@[nogc] fn(...)` closures cannot capture outer variables; `--backend c` targets the compiler bootstrap subset and omits closures). Manual `Heap.alloc` / `Heap.free` handles long-lived non-GC buffers, while `--freestanding` drops libc and CRT startup and rejects `with_arena`, `Heap`, and `puts`.
- **Scope and limits:** H's region pass checks lexical arena containment, stack-closure escape, and the GC boundary rather than enforcing full Rust-style ownership or mutable-aliasing rules. It does not track move or alias lifetimes for `Heap` pointers, raw `Ptr[T]` indexing and `.offset` are unchecked pointer arithmetic (unlike bounds-checked `Array[T]`, `Slice[T]`, `StaticArray[T, N]`, and `String`), integer casts such as `to_usize` strip region tracking, and opaque `extern "C"` returns are not tracked as arena-owned pointers.

```ruby
@[nogc]
def sum_scratch(n: Usize) -> I64
  if n == 0
    return 0
  end
  with_arena(512) do |scratch|
    buf = scratch.alloc_slice[I64](n)
    for i in 0..n
      buf[i] = (i + 1).to_i64
    end
    return buf[0] + buf[n - 1]
    # return buf  # compile error: arena slices cannot leave with_arena
  end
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

### Third-Party Trademarks

Windows® is a registered trademark of Microsoft Corporation. Apple® and macOS® are registered trademarks of Apple Inc. Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries (Tux penguin originally created by Larry Ewing). FreeBSD® and the FreeBSD Logo are registered trademarks of The FreeBSD Foundation. Platform badges are used solely to indicate OS target compatibility; H is an independent open-source project and is not affiliated with or endorsed by Microsoft Corporation, Apple Inc., The Linux Foundation, or The FreeBSD Foundation (see [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)).

## Other projects by buntatoes

<a href="https://github.com/buntatoes/pisco"><img src="https://raw.githubusercontent.com/buntatoes/pisco/Pisco_Stable/assets/pisco-logo.png" alt="Pisco" width="64" /></a>

**[Pisco](https://github.com/buntatoes/pisco)** ([pisco.lol](https://pisco.lol)) is a FreeBSD Windows and Steam Play compatibility tool built from scratch in H and Assembly.
