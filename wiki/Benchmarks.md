# Benchmarks

Cross-language runtime and compile-time benchmarks live in [`BENCHMARKS.md`](../BENCHMARKS.md) and the standalone [`hlangdev/hbench`](https://github.com/hlangdev/hbench) repository. This page summarizes the compile-time scaling results, links to the 20-benchmark runtime suite, and documents the smaller in-repository smoke scripts under `benchmarks/`.

---

## Compile-Time Scaling (`hbench`, `0.4.0`)

Recorded on Linux `x86_64` (`AMD Ryzen 9 7950X 16-Core Processor`) using [`scripts/bench_compile.py`](https://github.com/hlangdev/hbench/blob/main/scripts/bench_compile.py) (`--warmup 1 --runs 1`, `10` to `1,000` generated units: `170`–`16,010` C LOC / `231`–`22,011` H LOC). Every language generates identical 3-field `u64` structs, 4-iteration branching bitwise functions, and a dispatch loop in `main`, seeded from runtime `argc` / `os.Args` / `hl_argc()` so `-O3` cannot constant-fold the call chain. Every iteration adds a unique comment nonce, disables compiler caches (`v -nocache`, pre-warmed Go stdlib only), and verifies exact `RESULT=` checksum parity.

Compilers: `gcc 16.2.1`, `clang 23.1.5`, `V 0.5.3`, `go 1.27.4`, `rustc 1.100.1`, and `hlc 0.4.0` (LLVM with lexical `check_regions` enabled, and `--backend c`).

### Debug (`-O0` / `v -nocache` / `go -gcflags=all=-N -l`)

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H** (`hlc`) | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 28.7 ms | 39.0 ms | 284.0 ms | 92.6 ms | 46.1 ms | **29.8 ms** | 59.4 ms | 7,748 LOC/s |
| `1k LOC` | 50 | 49.7 ms | 44.3 ms | 305.7 ms | 99.7 ms | 68.2 ms | **37.5 ms** | 96.8 ms | 29,625 LOC/s |
| `2.5k LOC` | 125 | 86.8 ms | 56.9 ms | 345.0 ms | 109.8 ms | 102.1 ms | **54.4 ms** | 170.3 ms | 50,742 LOC/s |
| `5k LOC` | 250 | 151.0 ms | 72.0 ms | 420.0 ms | 129.3 ms | 155.4 ms | **84.2 ms** | 304.7 ms | 65,446 LOC/s |
| `10k LOC` | 500 | 271.5 ms | 107.9 ms | 571.8 ms | 165.5 ms | 269.1 ms | **159.2 ms** | 585.9 ms | 69,153 LOC/s |
| `20k LOC` | 1000 | 516.6 ms | 178.7 ms | 868.8 ms | 243.2 ms | 489.4 ms | **332.2 ms** | 1167.5 ms | 66,252 LOC/s |

### Release (`-O3` / `v -nocache -prod` / `go build`)

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H** (`hlc`) | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 53.5 ms | 57.0 ms | 931.5 ms | 94.8 ms | 81.4 ms | **49.0 ms** | 80.1 ms | 4,710 LOC/s |
| `1k LOC` | 50 | 169.4 ms | 128.7 ms | 1077.6 ms | 106.0 ms | 183.8 ms | **131.1 ms** | 204.4 ms | 8,474 LOC/s |
| `2.5k LOC` | 125 | 391.5 ms | 276.8 ms | 1387.7 ms | 129.9 ms | 398.5 ms | **265.4 ms** | 447.9 ms | 10,403 LOC/s |
| `5k LOC` | 250 | 894.5 ms | 589.1 ms | 1950.7 ms | 178.6 ms | 858.8 ms | **573.8 ms** | 994.8 ms | 9,604 LOC/s |
| `10k LOC` | 500 | 1804.7 ms | 1365.6 ms | 3045.8 ms | 296.6 ms | 2313.1 ms | **1424.1 ms** | 2019.5 ms | 7,731 LOC/s |
| `20k LOC` | 1000 | 3762.0 ms | 3933.8 ms | 5360.0 ms | 255.6 ms | 7769.9 ms | **4178.0 ms** | 4233.8 ms | 5,268 LOC/s |

The current toolchain release is `0.5.3`. The latest runtime suite on [`BENCHMARKS.md`](../BENCHMARKS.md) was measured with `hlc 0.5.3` (`-O3 --no-gc`) and `hvc 0.0.4`, while the compile-time scaling table above is from `0.4.0`.

See [`BENCHMARKS.md`](../BENCHMARKS.md) and the interactive charts at [h-lang.dev/#benchmarks](https://h-lang.dev/#benchmarks) for the `0.5.3` 14-language interleaved run (H `-O3 --no-gc`: `1.003x` geomean vs C, `0.996x` MT, `26.4 KiB` median binary size, `20/20` exact parity; HV `0.0.4`: `0.996x` vs C, `89.6 ms` median compile time; rendered with `hbench`'s `Cinema` GUI chart theme), the prior `0.5.0` 11-language and 9-language baselines, the `0.4.0` 8-language baseline, compile-time scaling, and cross-language Levenshtein source distance. [`hlangdev/hbench`](https://github.com/hlangdev/hbench) covers 18 full 20-benchmark languages plus optional Fire workloads. Run `hlbench` (or `hlbench gui` for the native H desktop Levenshtein graph) to reproduce locally.

---

## In-Repository Smoke Benchmarks (`benchmarks/run.sh`)

`benchmarks/` has three small programs. `benchmarks/run.sh` compiles them at `-O3` against `runtime/hl_gc.hln` and runs each binary once. The times below are one `CLOCK_MONOTONIC` sample. The script does not warm up, repeat, or take a median.

Sieve and n-body are `@[nogc]` loops. JSON allocates classes, arrays, and strings through `runtime/hl_gc.hln` (the standalone stop-the-world conservative mark-and-sweep collector written in H), and it has no C or Ruby program next to it. The JSON time below was measured on the earlier collector before 64 KiB BIBOP slabs, per-thread TLABs, atomic scalar arrays, and field pointer bitmasks were added.

---

## Running the Benchmarks

From the repository root (after `make bootstrap`):

```bash
./benchmarks/run.sh
```

`benchmarks/run.sh` compiles with `build/bin/hlc -O3` and the H runtime object, and with `gcc -O3`. It runs the binaries in order, prints each program's own timing line, and deletes the binaries.

---

## Measured Results (Linux x86_64, Single Sample)

| Benchmark | Workload & check | H (`hlc -O3`) | C (`gcc -O3`) | Ruby |
| :--- | :--- | :--- | :--- | :--- |
| **Sieve of Eratosthenes** | `N = 10,000,000`, `count = 664579` | 14.74 ms | 11.63 ms | 605.91 ms |
| **N-body** | 5 bodies, `2,000,000` steps, `energy = -0.169026286` | 76.53 ms | 74.66 ms | — |
| **JSON parse + stringify** | `20,000` roundtrips of `std/json` (`runtime/hl_gc.hln`) | 194.85 ms | — | — |

---

## What the programs do

### 1. N-body

`benchmarks/nbody.hln` uses value structs and operator methods:

```ruby
@[repr(C)]
struct Vec3
  x: F64
  y: F64
  z: F64

  @[nogc]
  def +(o: Vec3) -> Vec3
    Vec3.new(@x + o.x, @y + o.y, @z + o.z)
  end

  @[nogc]
  def -(o: Vec3) -> Vec3
    Vec3.new(@x - o.x, @y - o.y, @z - o.z)
  end

  @[nogc]
  def *(s: F64) -> Vec3
    Vec3.new(@x * s, @y * s, @z * s)
  end

  @[nogc]
  def norm2() -> F64
    @x * @x + @y * @y + @z * @z
  end
end
```

`nbody.hln` and `nbody.c` are the same algorithm: five bodies, the same arithmetic, and `sqrt` from libm. The H side uses unboxed `struct` values and `@[nogc]` methods. The C side uses `static inline` helpers. One sample of that loop landed at 76.53 ms for H and 74.66 ms for gcc. That is one sample of this kernel. The repo has no IR or assembly diff, so it does not show that LLVM inlined the operators or that the machine code matches.

### 2. Sieve

`sieve.hln` runs inside `@[nogc]` `with_arena`, takes `p = is_comp.ptr`, and indexes a `Ptr[U8]`. `compiler/codegen.hln` inserts `hl_bounds_check` for `Array`, `Slice`, and `StaticArray`. It does not insert that check for `Ptr`, so bounds checks are not in this loop.

The setup is different. H allocates with `malloc`, zeroes the block, then walks it again to store zeros. `sieve.c` uses `calloc` and does not do that second pass. On this sample that showed up as 14.74 ms against gcc's 11.63 ms.

The Ruby program is MRI walking a 10-million-element `Array`. It printed 605.91 ms on the same run. That compares an LLVM loop over a byte buffer with an interpreter and a Ruby array. It is not a comparison with another compiled language.

### 3. JSON

`json_bench.hln` parses one nested object and stringifies it 20,000 times through `std/json`, which allocates `class`, `Array[T]`, and `String` values. On that earlier pre-TLAB/pre-BIBOP run of `runtime/hl_gc.hln`, it printed 194.85 ms (still a non-generational stop-the-world conservative collector). There is no C or Ruby twin.

---

Return to [Wiki Home](Home.md)
