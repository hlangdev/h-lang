# H Synthetic Benchmarks (`0.4.0`)

> **Disclaimer:** These are **synthetic microbenchmarks**, not real-world applications. They are published only to give a rough, reproducible picture of where the **H** compiler (`hlc`) sits on compute, parsing, compression, hashing, multi-threaded execution, heap allocation, and compile throughput compared to other compiled and JIT-compiled languages. Numbers come from one Linux `x86_64` machine and one toolchain snapshot; results will differ across CPUs, OSes, compiler versions, flags, and real application workloads.

The full cross-language source code and harness live in [`buntatoes/hbench`](https://github.com/buntatoes/hbench).

---

## Methodology & Caveats

- **Suite:** 20 synthetic benchmarks implemented with equivalent algorithms and data structures across **C**, **C3**, **Rust**, **D**, **V**, **Go**, **C#**, and **H**:
  - `01_sieve` through `15_regex_nfa` (single-threaded)
  - `16_mt_mandelbrot` through `20_mt_binary_trees` (16-thread parallel workloads)
- **Parity check:** Every binary prints a deterministic `RESULT=...` checksum. The harness verifies 8-way exact output parity before timing and on every timed sample.
- **Sampling (`hlbench`):** 2 independent full-suite passes on Linux `x86_64`, each running `hlbench all --warmup 1 --runs 5` (1 warmup + 5 timed runs per pass = **10 timed samples** per language per benchmark).
- **Measurement:** Wall-clock process execution time (`std/time.monotonic_ns()`), so startup and teardown are included for every binary.
- **Important limits and differences between languages:**
  - **C# (.NET 10):** Process wall-clock time includes .NET host startup and tiered JIT compilation on every invocation; short-running benchmarks (`03_matmul`, `09_json_parse`, `12_raytrace`) are heavily affected by cold-process JIT/startup overhead compared to AOT binaries.
  - **Memory management (`08_binary_trees`, `20_mt_binary_trees`):** C and C3 use manual `malloc`/`free`, Rust uses `Box<Node>` with deterministic drop, while H (`runtime/hl_gc.hln` BIBOP slabs + per-thread TLAB bump allocator), D, V, Go, and C# rely on garbage collection.
  - **Bounds checking & compiler flags:** Each compiler uses its standard release optimization flags (`gcc -O3 -std=c11 -pthread -lm`, `c3c compile -O3`, `rustc -C opt-level=3`, `ldc2 -O3 -release -boundscheck=off`, `v -prod`, `go build`, `dotnet csc.dll -optimize+`, `hlc -O3`). Rust, Go, and C# keep runtime bounds checks on slice/array indexing; D disables them via `-boundscheck=off`; H inserts `hl_bounds_check` on `Array`/`Slice`/`StaticArray` indexing and does not insert it on raw `Ptr` indexing.
  - **Platform & Hardware:** Linux `x86_64` on an AMD Ryzen 9 7950X 16-Core Processor with a Gen5 NVMe SSD.

### Toolchain Versions

| Language | Compiler & Flags | Version |
| :--- | :--- | :--- |
| **C** | `gcc -O3 -std=c11 -pthread -lm` | `gcc 16.2.1` |
| **C3** | `c3c compile -O3` | `c3c 0.8.6` |
| **Rust** | `rustc -C opt-level=3` | `rustc 1.100.1` |
| **D** | `ldc2 -O3 -release -boundscheck=off` | `ldc2 1.43.0` |
| **V** | `v -prod` | `V 0.5.3` |
| **Go** | `go build` | `go 1.27.4` |
| **C#** | `csc.dll -optimize+` / `dotnet` | `.NET 10.0.114` |
| **H** | `hlc -O3` | `hlc 0.4.0` (measured on the `0.4.0` build; comparison languages verified at identical versions above) |

---

## Two-Pass Results (2 Passes × 5 Timed Runs, Lower Is Faster)

All values are the average of the two per-pass medians in **milliseconds (ms)** across both full-suite `hlbench` passes (`10` timed samples per language per benchmark).

| Benchmark | C (`gcc`) | C3 (`c3c`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | **H (`hlc`)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` | 69.67 ms | 76.56 ms | 66.81 ms | 68.83 ms | 71.12 ms | 112.28 ms | 122.12 ms | **69.45 ms** |
| `02_nbody` | 745.56 ms | 752.09 ms | 876.44 ms | 746.12 ms | 1855.49 ms | 1880.17 ms | 1024.99 ms | **755.87 ms** |
| `03_matmul` | 17.46 ms | 19.71 ms | 18.48 ms | 19.13 ms | 19.56 ms | 56.86 ms | 59.02 ms | **18.07 ms** |
| `04_mandelbrot` | 767.83 ms | 817.34 ms | 817.88 ms | 820.67 ms | 770.27 ms | 768.95 ms | 836.72 ms | **820.87 ms** |
| `05_quicksort` | 91.53 ms | 91.53 ms | 95.53 ms | 91.03 ms | 93.30 ms | 96.52 ms | 151.33 ms | **88.98 ms** |
| `06_sha256` | 293.42 ms | 618.53 ms | 311.67 ms | 328.73 ms | 292.24 ms | 331.19 ms | 396.78 ms | **330.60 ms** |
| `07_hashmap` | 148.76 ms | 149.11 ms | 158.49 ms | 149.50 ms | 153.07 ms | 175.68 ms | 188.05 ms | **150.35 ms** |
| `08_binary_trees` | 180.10 ms | 255.92 ms | 256.94 ms | 280.64 ms | 114.94 ms | 196.28 ms | 172.57 ms | **135.16 ms** |
| `09_json_parse` | 11.35 ms | 11.50 ms | 11.27 ms | 11.03 ms | 11.90 ms | 14.38 ms | 105.99 ms | **11.21 ms** |
| `10_dijkstra` | 84.84 ms | 74.19 ms | 87.97 ms | 93.68 ms | 215.62 ms | 106.73 ms | 144.29 ms | **75.39 ms** |
| `11_fft` | 80.24 ms | 69.72 ms | 70.31 ms | 69.39 ms | 87.75 ms | 89.15 ms | 93.88 ms | **70.44 ms** |
| `12_raytrace` | 16.32 ms | 21.70 ms | 15.55 ms | 20.56 ms | 22.49 ms | 20.12 ms | 198.00 ms | **15.10 ms** |
| `13_lz77` | 45.06 ms | 54.91 ms | 41.55 ms | 41.64 ms | 56.98 ms | 55.63 ms | 88.43 ms | **43.06 ms** |
| `14_blake3` | 130.88 ms | 240.58 ms | 152.90 ms | 144.31 ms | 130.94 ms | 379.20 ms | 1253.37 ms | **137.49 ms** |
| `15_regex_nfa` | 370.68 ms | 285.23 ms | 366.43 ms | 247.59 ms | 371.56 ms | 428.76 ms | 426.89 ms | **307.57 ms** |
| `16_mt_mandelbrot` | 205.85 ms | 217.16 ms | 219.13 ms | 220.50 ms | 222.71 ms | 210.89 ms | 242.54 ms | **220.38 ms** |
| `17_mt_matmul` | 20.45 ms | 17.95 ms | 20.56 ms | 21.20 ms | 22.10 ms | 30.84 ms | 88.43 ms | **18.77 ms** |
| `18_mt_raytrace` | 72.62 ms | 89.88 ms | 64.43 ms | 81.86 ms | 99.08 ms | 94.25 ms | 278.13 ms | **64.81 ms** |
| `19_mt_blake3` | 23.04 ms | 37.83 ms | 29.56 ms | 28.22 ms | 23.21 ms | 68.47 ms | 213.28 ms | **24.71 ms** |
| `20_mt_binary_trees` | 62.58 ms | 77.06 ms | 72.97 ms | 2970.32 ms | 319.04 ms | 103.20 ms | 379.95 ms | **72.12 ms** |

---

## H Stability Across Both Passes

Per-pass medians (`Pass 1`, `Pass 2`) and full min–max range across all 10 samples for `hlc 0.4.0`:

| Benchmark | Pass 1 | Pass 2 | 2-Pass Avg | Min – Max | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | 68.62 ms | 70.28 ms | 69.45 ms | 66.95 – 74.05 ms | `RESULT=5761455:17422162` |
| `02_nbody` | 755.56 ms | 756.18 ms | 755.87 ms | 743.02 – 757.79 ms | `RESULT=-169031665` |
| `03_matmul` | 18.33 ms | 17.82 ms | 18.07 ms | 17.65 – 18.92 ms | `RESULT=26242188:15750000` |
| `04_mandelbrot` | 818.45 ms | 823.29 ms | 820.87 ms | 817.38 – 825.13 ms | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | 86.99 ms | 90.98 ms | 88.98 ms | 86.67 – 92.39 ms | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | 328.77 ms | 332.43 ms | 330.60 ms | 325.93 – 332.81 ms | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | 148.87 ms | 151.83 ms | 150.35 ms | 143.82 – 156.37 ms | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | 131.43 ms | 138.89 ms | 135.16 ms | 131.04 – 140.97 ms | `RESULT=262143:14592688:131071` |
| `09_json_parse` | 11.30 ms | 11.13 ms | 11.21 ms | 10.97 – 11.45 ms | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | 73.55 ms | 77.24 ms | 75.39 ms | 70.32 – 82.36 ms | `RESULT=1301433947 4191` |
| `11_fft` | 70.07 ms | 70.81 ms | 70.44 ms | 68.70 – 72.43 ms | `RESULT=3998720:789757` |
| `12_raytrace` | 15.17 ms | 15.03 ms | 15.10 ms | 14.83 – 15.38 ms | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | 42.32 ms | 43.81 ms | 43.06 ms | 41.05 – 44.95 ms | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | 137.99 ms | 136.99 ms | 137.49 ms | 135.56 – 143.42 ms | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | 307.39 ms | 307.76 ms | 307.57 ms | 305.63 – 335.79 ms | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | 220.65 ms | 220.12 ms | 220.38 ms | 219.43 – 221.01 ms | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | 18.40 ms | 19.15 ms | 18.77 ms | 18.02 – 25.40 ms | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | 64.81 ms | 64.82 ms | 64.81 ms | 64.56 – 67.75 ms | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | 24.53 ms | 24.89 ms | 24.71 ms | 23.66 – 27.58 ms | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | 72.92 ms | 71.32 ms | 72.12 ms | 67.27 – 91.74 ms | `RESULT=262143:29185376:131071` |

---

## Workload Descriptions

- `01_sieve` — Odd-only bit-packed Sieve of Eratosthenes up to `100,000,000`.
- `02_nbody` — 5-body gravitational N-body integration over `20,000,000` steps.
- `03_matmul` — Dense `512 × 512` `f64` `i-k-j` matrix multiplication.
- `04_mandelbrot` — `2048 × 2048` Mandelbrot fractal (`max_iter = 256`) with FNV-1a checksum.
- `05_quicksort` — Iterative median-of-3 Hoare quicksort + insertion-sort cutoff over `2,000,000` `u64` values.
- `06_sha256` — Pure-language streaming SHA-256 over `128 MiB`.
- `07_hashmap` — Open-addressing linear-probing hash table (`1.5M` inserts, `500k` deletes, `500k` inserts, `2M` lookups).
- `08_binary_trees` — Heap-allocated binary tree churn up to depth `16` (stretch depth `17`).
- `09_json_parse` — Recursive-descent byte-level JSON parser over `100,000` generated records (`~15 MiB`).
- `10_dijkstra` — Sparse directed graph shortest paths (`200,000` nodes, `1,200,000` edges, 3 sources, binary min-heap).
- `11_fft` — In-place radix-2 Cooley-Tukey 1D FFT (`N = 262,144`, `12` passes).
- `12_raytrace` — `512 × 512` 3D ray tracer (6 spheres + checkerboard plane, shadow rays, up to 4 reflection bounces).
- `13_lz77` — Hash-table LZ77 compression + full round-trip decompression and FNV-1a check over a `16 MiB` corpus.
- `14_blake3` — Pure-language streaming BLAKE3 Merkle-tree hashing over `128 MiB`.
- `15_regex_nfa` — 29-state Thompson NFA bytecode VM (`.*(err|warn)[0-9]+:[a-z]+(dx|vk)[0-9a-f]+`) across `400,000` 64-byte lines.
- `16_mt_mandelbrot` — `16`-thread `4096 × 4096` Mandelbrot fractal (`max_iter = 256`).
- `17_mt_matmul` — `16`-thread dense `1024 × 1024` `f64` `i-k-j` matrix multiplication.
- `18_mt_raytrace` — `16`-thread `1024 × 1024` 3D ray tracer with `4×` anti-aliasing.
- `19_mt_blake3` — `16`-thread parallel BLAKE3 hashing across `64` chunks (`4 MiB` each, `256 MiB` total).
- `20_mt_binary_trees` — `16`-thread parallel binary tree allocation churn up to depth `16` (`2` rounds).

---

## Reproducing Locally

```bash
git clone https://github.com/buntatoes/hbench.git
cd hbench
make build
./build/hlbench all --warmup 1 --runs 5
# Or launch the native H desktop Levenshtein distance graph GUI:
./build/hlbench gui
```

---

## Compile-Time Scaling (C, V, Go, Rust, and H)

Recorded across 1 full ascending sweep (`--warmup 1 --runs 1`, `200` to `20,000` C-equivalent units scale: `10` to `1,000` units, `170`–`16,010` C LOC / `231`–`22,011` H LOC) on the same Linux `x86_64` machine (`AMD Ryzen 9 7950X 16-Core Processor`, Gen5 NVMe) with `gcc 16.2.1`, `clang 23.1.5`, `V 0.5.3`, `go 1.27.4`, `rustc 1.100.1`, and `hlc 0.4.0` (both LLVM with `check_regions` enabled and `--backend c`). Each unit generates one distinct 3-field `u64` struct, one 4-iteration branching bitwise function, and one call in `main` folded into a verified `RESULT=` checksum.

- **Fairness notes:** Every language seeds the accumulator from runtime `argc` / `os.Args` / `hl_argc()` so `-O3` cannot constant-fold the call chain away. Go's stdlib (`fmt`/`os`/runtime) was pre-warmed once before timing (matching precompiled `libc`, `libstd.rlib`, and H's runtime), while a unique per-run source comment forced a full recompile of the benchmark file each iteration. V was run with `-nocache` to avoid reusing cached builds, which also rebuilds its C builtin layer each run (incremental TCC builds on small edits are faster in daily V use). `hlc --backend c` emits C and invokes `gcc`. In Release at scale, `hlc -O3` tracks right beside `clang -O3` because both run LLVM 23 `-O3`, while Go is much faster thanks to its non-LLVM SSA compiler.

### Debug Compile Time (`--warmup 1 --runs 1`, Lower Is Faster)

Flags: `gcc -O0`, `clang -O0`, `v -nocache`, `go build -gcflags=all=-N -l`, `rustc -C opt-level=0`, `hlc -O0`, `hlc --backend c -O0`

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H (`hlc`)** | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 28.7 ms | 39.0 ms | 284.0 ms | 92.6 ms | 46.1 ms | **29.8 ms** | 59.4 ms | 7,748 LOC/s |
| `1k LOC` | 50 | 49.7 ms | 44.3 ms | 305.7 ms | 99.7 ms | 68.2 ms | **37.5 ms** | 96.8 ms | 29,625 LOC/s |
| `2.5k LOC` | 125 | 86.8 ms | 56.9 ms | 345.0 ms | 109.8 ms | 102.1 ms | **54.4 ms** | 170.3 ms | 50,742 LOC/s |
| `5k LOC` | 250 | 151.0 ms | 72.0 ms | 420.0 ms | 129.3 ms | 155.4 ms | **84.2 ms** | 304.7 ms | 65,446 LOC/s |
| `10k LOC` | 500 | 271.5 ms | 107.9 ms | 571.8 ms | 165.5 ms | 269.1 ms | **159.2 ms** | 585.9 ms | 69,153 LOC/s |
| `20k LOC` | 1000 | 516.6 ms | 178.7 ms | 868.8 ms | 243.2 ms | 489.4 ms | **332.2 ms** | 1167.5 ms | 66,252 LOC/s |

### Release Compile Time (`--warmup 1 --runs 1`, Lower Is Faster)

Flags: `gcc -O3`, `clang -O3`, `v -nocache -prod`, `go build`, `rustc -C opt-level=3`, `hlc -O3`, `hlc --backend c -O3`

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H (`hlc`)** | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 53.5 ms | 57.0 ms | 931.5 ms | 94.8 ms | 81.4 ms | **49.0 ms** | 80.1 ms | 4,710 LOC/s |
| `1k LOC` | 50 | 169.4 ms | 128.7 ms | 1077.6 ms | 106.0 ms | 183.8 ms | **131.1 ms** | 204.4 ms | 8,474 LOC/s |
| `2.5k LOC` | 125 | 391.5 ms | 276.8 ms | 1387.7 ms | 129.9 ms | 398.5 ms | **265.4 ms** | 447.9 ms | 10,403 LOC/s |
| `5k LOC` | 250 | 894.5 ms | 589.1 ms | 1950.7 ms | 178.6 ms | 858.8 ms | **573.8 ms** | 994.8 ms | 9,604 LOC/s |
| `10k LOC` | 500 | 1804.7 ms | 1365.6 ms | 3045.8 ms | 296.6 ms | 2313.1 ms | **1424.1 ms** | 2019.5 ms | 7,731 LOC/s |
| `20k LOC` | 1000 | 3762.0 ms | 3933.8 ms | 5360.0 ms | 255.6 ms | 7769.9 ms | **4178.0 ms** | 4233.8 ms | 5,268 LOC/s |

```bash
python3 scripts/bench_compile.py --langs c,clang,v,go,rs,h,h_c --mode both --suite scale --scales 10,50,125,250,500,1000 --warmup 1 --runs 1
```

For the smaller in-repository smoke benchmarks (`benchmarks/sieve.hln`, `benchmarks/nbody.hln`, `benchmarks/json_bench.hln`), see [`benchmarks/run.sh`](benchmarks/run.sh) and [`wiki/Benchmarks.md`](wiki/Benchmarks.md).
