# H Synthetic Benchmarks (`0.4.0` Pre-Release Snapshot)

> **Disclaimer:** These are **synthetic microbenchmarks**, not real-world applications. They are published only to give a rough, reproducible picture of where the **H** compiler (`hlc`) sits on compute, parsing, compression, hashing, multi-threaded execution, heap allocation, and compile throughput compared to other compiled and JIT-compiled languages. Numbers come from one Linux `x86_64` machine and one toolchain snapshot; results will differ across CPUs, OSes, compiler versions, flags, and real application workloads.

The full cross-language source code and harness live in [`buntatoes/hbench`](https://github.com/buntatoes/hbench).

---

## Methodology & Caveats

- **Suite:** 20 synthetic benchmarks implemented with equivalent algorithms and data structures across **C**, **C3**, **Rust**, **D**, **V**, **Go**, **C#**, and **H**:
  - `01_sieve` through `15_regex_nfa` (single-threaded)
  - `16_mt_mandelbrot` through `20_mt_binary_trees` (16-thread parallel workloads)
- **Parity check:** Every binary prints a deterministic `RESULT=...` checksum. The harness verifies 8-way exact output parity before timing and on every timed sample.
- **Sampling (`scripts/run.py`):** 2 independent full-suite passes on Linux `x86_64`, each running `python3 scripts/run.py --langs c,c3,rs,d,v,go,cs,h --warmup 1 --runs 5` (1 warmup + 5 timed runs per pass = **10 timed samples** per language per benchmark).
- **Measurement:** Wall-clock process execution time (`time.perf_counter()`), so startup and teardown are included for every binary.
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
| **H** | `hlc -O3` | `0.4.0` pre-release snapshot (measured on `testing` just prior to `hlc 0.4.0` banner bump; identical codegen/runtime) |

---

## Combined 10-Sample Medians (2 Passes × 5 Timed Runs, Lower Is Faster)

All values are medians in **milliseconds (ms)** across all 10 timed samples from the 2 passes.

| Benchmark | C (`gcc`) | C3 (`c3c`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | **H (`hlc`)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` | 68.37 ms | 73.97 ms | 66.57 ms | 67.82 ms | 68.29 ms | 110.96 ms | 119.52 ms | **68.19 ms** |
| `02_nbody` | 745.28 ms | 742.28 ms | 874.31 ms | 742.52 ms | 1852.58 ms | 1872.39 ms | 1020.42 ms | **738.52 ms** |
| `03_matmul` | 17.26 ms | 19.50 ms | 18.25 ms | 19.06 ms | 18.73 ms | 55.74 ms | 55.30 ms | **18.96 ms** |
| `04_mandelbrot` | 767.13 ms | 816.04 ms | 815.92 ms | 819.71 ms | 768.11 ms | 757.09 ms | 834.41 ms | **818.22 ms** |
| `05_quicksort` | 91.29 ms | 90.47 ms | 93.19 ms | 89.50 ms | 91.87 ms | 95.04 ms | 147.77 ms | **89.99 ms** |
| `06_sha256` | 292.70 ms | 617.68 ms | 311.42 ms | 325.87 ms | 292.13 ms | 330.81 ms | 395.27 ms | **329.69 ms** |
| `07_hashmap` | 144.11 ms | 146.32 ms | 155.13 ms | 146.23 ms | 150.18 ms | 174.99 ms | 182.25 ms | **147.00 ms** |
| `08_binary_trees` | 181.06 ms | 258.63 ms | 256.30 ms | 287.75 ms | 115.91 ms | 238.82 ms | 167.11 ms | **137.90 ms** |
| `09_json_parse` | 11.25 ms | 11.17 ms | 11.16 ms | 11.29 ms | 11.58 ms | 13.96 ms | 104.16 ms | **11.83 ms** |
| `10_dijkstra` | 85.28 ms | 72.39 ms | 83.02 ms | 85.97 ms | 199.19 ms | 102.43 ms | 132.59 ms | **79.19 ms** |
| `11_fft` | 78.56 ms | 69.63 ms | 70.89 ms | 69.87 ms | 86.42 ms | 85.83 ms | 91.48 ms | **70.93 ms** |
| `12_raytrace` | 15.28 ms | 21.39 ms | 14.97 ms | 20.51 ms | 22.65 ms | 19.88 ms | 196.70 ms | **14.86 ms** |
| `13_lz77` | 45.12 ms | 54.25 ms | 42.08 ms | 40.91 ms | 58.54 ms | 55.17 ms | 86.31 ms | **42.97 ms** |
| `14_blake3` | 130.51 ms | 239.84 ms | 151.35 ms | 143.27 ms | 130.38 ms | 378.90 ms | 1258.17 ms | **139.44 ms** |
| `15_regex_nfa` | 377.68 ms | 283.79 ms | 373.13 ms | 248.20 ms | 377.15 ms | 431.87 ms | 428.09 ms | **293.88 ms** |
| `16_mt_mandelbrot` | 205.66 ms | 217.50 ms | 219.82 ms | 221.20 ms | 208.72 ms | 212.64 ms | 240.76 ms | **220.35 ms** |
| `17_mt_matmul` | 20.14 ms | 18.23 ms | 18.67 ms | 20.94 ms | 23.25 ms | 32.24 ms | 81.44 ms | **20.07 ms** |
| `18_mt_raytrace` | 72.61 ms | 87.97 ms | 67.33 ms | 82.40 ms | 99.48 ms | 90.62 ms | 275.47 ms | **66.00 ms** |
| `19_mt_blake3` | 21.88 ms | 41.04 ms | 27.95 ms | 26.48 ms | 23.33 ms | 63.64 ms | 212.65 ms | **24.04 ms** |
| `20_mt_binary_trees` | 65.02 ms | 79.25 ms | 74.08 ms | 3018.95 ms | 284.25 ms | 105.39 ms | 361.81 ms | **76.33 ms** |

---

## H Stability Across Both Passes

Per-pass medians (`Pass 1`, `Pass 2`) and full min–max range across all 10 samples for this `0.4.0` pre-release toolchain snapshot:

| Benchmark | Pass 1 | Pass 2 | 10-Sample Median | Min – Max | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | 69.56 ms | 67.08 ms | 68.19 ms | 66.61 – 74.80 ms | `RESULT=5761455:17422162` |
| `02_nbody` | 740.77 ms | 735.55 ms | 738.52 ms | 733.61 – 744.28 ms | `RESULT=-169031665` |
| `03_matmul` | 18.90 ms | 19.17 ms | 18.96 ms | 18.11 – 19.55 ms | `RESULT=26242188:15750000` |
| `04_mandelbrot` | 820.62 ms | 818.01 ms | 818.22 ms | 816.75 – 821.80 ms | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | 91.08 ms | 88.53 ms | 89.99 ms | 86.56 – 92.78 ms | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | 332.41 ms | 326.70 ms | 329.69 ms | 325.48 – 333.63 ms | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | 150.99 ms | 145.42 ms | 147.00 ms | 143.50 – 153.80 ms | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | 138.36 ms | 136.76 ms | 137.90 ms | 133.26 – 142.40 ms | `RESULT=262143:14592688:131071` |
| `09_json_parse` | 11.69 ms | 11.96 ms | 11.83 ms | 11.35 – 12.46 ms | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | 79.40 ms | 75.34 ms | 79.19 ms | 75.00 – 83.24 ms | `RESULT=1301433947 4191` |
| `11_fft` | 71.19 ms | 68.04 ms | 70.93 ms | 67.73 – 72.00 ms | `RESULT=3998720:789757` |
| `12_raytrace` | 14.92 ms | 14.85 ms | 14.86 ms | 14.59 – 15.19 ms | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | 43.55 ms | 42.89 ms | 42.97 ms | 42.19 – 43.91 ms | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | 137.26 ms | 139.78 ms | 139.44 ms | 137.10 – 141.29 ms | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | 294.22 ms | 293.26 ms | 293.88 ms | 286.84 – 325.57 ms | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | 220.50 ms | 219.91 ms | 220.35 ms | 219.48 – 221.64 ms | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | 20.96 ms | 19.78 ms | 20.07 ms | 17.09 – 24.00 ms | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | 71.94 ms | 64.85 ms | 66.00 ms | 64.04 – 74.50 ms | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | 24.08 ms | 23.91 ms | 24.04 ms | 23.06 – 30.90 ms | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | 82.08 ms | 71.17 ms | 76.33 ms | 66.22 – 87.52 ms | `RESULT=262143:29185376:131071` |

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
python3 scripts/run.py --langs c,c3,rs,d,v,go,cs,h --warmup 1 --runs 5
```

---

## Compile-Time Scaling (C, V, Go, Rust, and H)

Recorded across 1 full ascending sweep (`--warmup 1 --runs 1`, `200` to `20,000` C-equivalent units scale: `10` to `1,000` units, `170`–`16,010` C LOC / `231`–`22,011` H LOC) on the same Linux `x86_64` machine (`AMD Ryzen 9 7950X 16-Core Processor`, Gen5 NVMe) with `gcc 16.2.1`, `clang 23.1.5`, `V 0.5.3`, `go 1.27.4`, `rustc 1.100.1`, and the pre-`0.4.0` `testing` `hlc` build (both LLVM with `check_regions` enabled and `--backend c`). Each unit generates one distinct 3-field `u64` struct, one 4-iteration branching bitwise function, and one call in `main` folded into a verified `RESULT=` checksum.

- **Fairness notes:** Every language seeds the accumulator from runtime `argc` / `os.Args` / `hl_argc()` so `-O3` cannot constant-fold the call chain away. Go's stdlib (`fmt`/`os`/runtime) was pre-warmed once before timing (matching precompiled `libc`, `libstd.rlib`, and H's runtime), while a unique per-run source comment forced a full recompile of the benchmark file each iteration. V was run with `-nocache` to avoid reusing cached builds, which also rebuilds its C builtin layer each run (incremental TCC builds on small edits are faster in daily V use). `hlc --backend c` emits C and invokes `gcc`. In Release at scale, `hlc -O3` tracks right beside `clang -O3` because both run LLVM 23 `-O3`, while Go is much faster thanks to its non-LLVM SSA compiler.

### Debug Compile Time (`--warmup 1 --runs 1`, Lower Is Faster)

Flags: `gcc -O0`, `clang -O0`, `v -nocache`, `go build -gcflags=all=-N -l`, `rustc -C opt-level=0`, `hlc -O0`, `hlc --backend c -O0`

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H (`hlc`)** | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 28.7 ms | 39.0 ms | 284.0 ms | 92.6 ms | 46.1 ms | **25.2 ms** | 48.2 ms | 9,172 LOC/s |
| `1k LOC` | 50 | 49.7 ms | 44.3 ms | 305.7 ms | 99.7 ms | 68.2 ms | **32.2 ms** | 87.0 ms | 34,494 LOC/s |
| `2.5k LOC` | 125 | 86.8 ms | 56.9 ms | 345.0 ms | 109.8 ms | 102.1 ms | **48.0 ms** | 160.2 ms | 57,508 LOC/s |
| `5k LOC` | 250 | 151.0 ms | 72.0 ms | 420.0 ms | 129.3 ms | 155.4 ms | **76.0 ms** | 289.9 ms | 72,491 LOC/s |
| `10k LOC` | 500 | 271.5 ms | 107.9 ms | 571.8 ms | 165.5 ms | 269.1 ms | **145.4 ms** | 547.3 ms | 75,730 LOC/s |
| `20k LOC` | 1000 | 516.6 ms | 178.7 ms | 868.8 ms | 243.2 ms | 489.4 ms | **299.0 ms** | 1101.9 ms | 73,623 LOC/s |

### Release Compile Time (`--warmup 1 --runs 1`, Lower Is Faster)

Flags: `gcc -O3`, `clang -O3`, `v -nocache -prod`, `go build`, `rustc -C opt-level=3`, `hlc -O3`, `hlc --backend c -O3`

| Scale | Units | C (`gcc`) | C (`clang`) | V (`v`) | Go (`go`) | Rust (`rustc`) | **H (`hlc`)** | H (`--backend c`) | H Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `200 LOC` | 10 | 53.5 ms | 57.0 ms | 931.5 ms | 94.8 ms | 81.4 ms | **43.5 ms** | 72.0 ms | 5,310 LOC/s |
| `1k LOC` | 50 | 169.4 ms | 128.7 ms | 1077.6 ms | 106.0 ms | 183.8 ms | **125.4 ms** | 191.4 ms | 8,860 LOC/s |
| `2.5k LOC` | 125 | 391.5 ms | 276.8 ms | 1387.7 ms | 129.9 ms | 398.5 ms | **258.0 ms** | 424.4 ms | 10,701 LOC/s |
| `5k LOC` | 250 | 894.5 ms | 589.1 ms | 1950.7 ms | 178.6 ms | 858.8 ms | **550.0 ms** | 958.9 ms | 10,020 LOC/s |
| `10k LOC` | 500 | 1804.7 ms | 1365.6 ms | 3045.8 ms | 296.6 ms | 2313.1 ms | **1339.8 ms** | 1921.1 ms | 8,218 LOC/s |
| `20k LOC` | 1000 | 3762.0 ms | 3933.8 ms | 5360.0 ms | 255.6 ms | 7769.9 ms | **4000.9 ms** | 4037.0 ms | 5,502 LOC/s |

```bash
python3 scripts/bench_compile.py --langs c,clang,v,go,rs,h,h_c --mode both --suite scale --scales 10,50,125,250,500,1000 --warmup 1 --runs 1
```

For the smaller in-repository smoke benchmarks (`benchmarks/sieve.hln`, `benchmarks/nbody.hln`, `benchmarks/json_bench.hln`), see [`benchmarks/run.sh`](benchmarks/run.sh) and [`wiki/Benchmarks.md`](wiki/Benchmarks.md).
