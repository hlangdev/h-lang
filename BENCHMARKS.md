# H Synthetic Benchmarks (`0.5.3`)

> **Disclaimer:** These are **synthetic microbenchmarks**, not real-world applications. They are published only to give a rough, reproducible picture of where the **H** compiler (`hlc`) sits on compute, parsing, compression, hashing, multi-threaded execution, heap allocation, and compile throughput compared to other compiled and JIT-compiled languages. Numbers come from one Linux `x86_64` machine and one toolchain snapshot; results will differ across CPUs, OSes, compiler versions, flags, and real application workloads.

The full cross-language source code and harness live in [`hlangdev/hbench`](https://github.com/hlangdev/hbench).

---

## Full 14-Language Interleaved Suite (`0.5.3`, H `--no-gc`, Cinema GUI Chart Style)

![hbench 0.5.3 Geometric Mean across 14 Languages (Cinema Theme)](assets/benchmarks/hbench_14lang_053_geomean.png)

![hbench 0.5.3 Per-Workload Heatmap across 14 Languages (Cinema Theme)](assets/benchmarks/hbench_14lang_053_heatmap.png)

### Methodology & Caveats

- **Suite:** 20 synthetic benchmarks across **C**, **C++**, **Zig**, **Rust**, **D**, **V**, **Go**, **C#**, **H**, **HV**, **Blood**, **Alien**, **Metal**, and **Sweat** (`01_sieve`–`15_regex_nfa` single-threaded; `16_mt_mandelbrot`–`20_mt_binary_trees` 16-worker parallel).
- **Parity check:** Every binary prints a deterministic `RESULT=...` checksum checked against `benchmarks/expected.json`. All 14 languages matched exactly across all 20 benchmarks (`20/20` exact parity, `1,400` timed samples).
- **Sampling:** `hlbench all --langs c,cpp,zig,rs,d,v,go,cs,h,hv,blood,aln,metl,swt --interleave --warmup 1 --runs 5 --compile-time --binary-size --chart charts --theme cinema` (`1` warmup + `5` round-robin interleaved timed runs per language per benchmark; wall-clock process execution time including startup and teardown). Charts are rendered with `hbench`'s built-in `hlgui` `Cinema` theme preset (`scripts/chart.py --theme cinema --png`).
- **Limits and implementation differences:**
  - **H build (`hlc 0.5.3 -O3 --no-gc`):** All 20 H workloads compile with `--no-gc` (zero garbage collector linked, `26.3–34.6 KiB` ELF binaries) using `@[nogc]` functions, raw `Ptr[T]` indexing, `std/arena_util` result formatting, and OS threads (`pthread_create`/`pthread_join`) for `16`–`20`.
  - **HV build (`hvc 0.0.4`):** Compiled with precompiled `@[nogc]` `libhv_runtime.a` (`--backend=llvm`, `89.6 ms` median compile time) running inside HV's Dual-Plane Broker/Target kernel sandbox (Linux default-deny `seccomp-bpf` allowlist + Landlock).
  - **Bounds checking & pointer style:** H, C, C++, and D (`-boundscheck=off`) use unchecked indexing on compute arrays; Rust, Go, C#, Blood, Alien, and Sweat keep safe bounds/ownership checks enabled.
  - **ISA / backend differences:** Alien emits AVX2/FMA3 by default on x86-64 (boosting tight `f64` loops such as `02_nbody`, `03_matmul`, `04_mandelbrot`, `11_fft`), whereas `gcc -O3`, `g++ -O3`, `hlc -O3 --no-gc`, `hvc build`, `rustc -C opt-level=3`, and `ldc2 -O3` target baseline `x86_64` without `-march=native`.
  - **C# (.NET 10):** Timing includes .NET host startup and tiered JIT compilation; reported binary size (`4.5–8.5 KiB`) is the managed IL `.dll` only and excludes the .NET runtime.
  - **Memory management (`08_binary_trees`, `20_mt_binary_trees`):** H (`--no-gc`) uses `Heap.alloc[Node]()`/`Heap.free` (zero-initializing `calloc`/`free`), C uses `malloc`/`free`, C++ uses `new`/`delete`, Zig uses its allocator, Rust, Blood, and Sweat use `Box`, Metal uses static arenas/free-lists without heap `malloc` or recursion, while HV, Alien, D, V, Go, and C# rely on garbage collection.
  - **Platform & Hardware:** Linux `7.3.4+deb13-amd64` `x86_64`, `AMD Ryzen 9 7950X 16-Core Processor`.

### Toolchain Versions (`0.5.3` 14-Language Run)

| Language | Compiler & Flags | Version |
| :--- | :--- | :--- |
| **C** | `gcc -O3 -std=c11 -pthread -lm` | `gcc (Debian 14.2.0-19) 14.2.0` |
| **C++** | `g++ -O3 -std=c++20 -pthread -lm` | `g++ (Debian 14.2.0-19) 14.2.0` |
| **Zig** | `zig build-exe -O ReleaseFast` | `0.17.1` |
| **Rust** | `rustc -C opt-level=3` | `rustc 1.100.1 (20ddd0171 2026-11-25)` |
| **D** | `ldc2 -O3 -release -boundscheck=off` | `LDC 1.43.0` |
| **V** | `v -prod` | `V 0.5.3 c5e0272` |
| **Go** | `go build` | `go1.27.5 linux/amd64` |
| **C#** | `csc.dll -optimize+` / `dotnet` | `.NET 10.0.405` |
| **H** | `hlc -O3 --no-gc` | `hlc 0.5.3` |
| **HV** | `hvc build` | `hvc 0.0.4` |
| **Blood** | `blood build --release --opt 3` | `blood 0.0.19 (#5e13f0cd, store vintage #c0ae8ad1)` |
| **Alien** | `alien --file bench.aln -O2 --out-elf <out>` | `Alien -- Agent Language: Immutable, Effect-safe, Native` |
| **Metal** | `metal build <src> --io [--workers] --opt -o <out>` | `metal x86_64 (no --version flag)` |
| **Sweat** | `sweat build <src> --release -o <out>` | `sweat 1.1.2 (self-hosted, Tase Technologies)` |

### Overall Geometric Mean vs C (`gcc -O3` = `1.000x`, Lower Is Faster)

| Rank | Language | All 20 vs C | vs Fastest (Chart) | ST (`01`–`15`) | MT (`16`–`20`) | Fastest in Row | Median Compile | Median Size |
| ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Zig (`zig`) | `0.988x` | `1.215x` | `1.025x` | `0.884x` | 5 | `8226.6 ms` | `3972.9 KiB` |
| 2 | **HV (`hvc`)** | **`0.996x`** | **`1.225x`** | `0.960x` | `1.113x` | 0 | `89.6 ms` | `247.4 KiB` |
| 3 | C (`gcc`) | `1.000x` | `1.230x` | `1.000x` | `1.000x` | 3 | `59.4 ms` | `15.9 KiB` |
| 4 | **H (`hlc --no-gc`)** | **`1.003x`** | **`1.234x`** | `1.006x` | `0.996x` | 2 | `96.5 ms` | `26.4 KiB` |
| 5 | Rust (`rustc`) | `1.044x` | `1.284x` | `1.032x` | `1.080x` | 0 | `89.6 ms` | `4391.4 KiB` |
| 6 | C++ (`g++`) | `1.059x` | `1.302x` | `1.064x` | `1.043x` | 0 | `205.9 ms` | `16.9 KiB` |
| 7 | Blood (`blood`) | `1.078x` | `1.325x` | `1.044x` | `1.187x` | 1 | `129.0 ms` | `123.6 KiB` |
| 8 | D (`ldc2`) | `1.314x` | `1.615x` | `1.035x` | `2.683x` | 2 | `106.2 ms` | `627.9 KiB` |
| 9 | V (`v -prod`) | `1.316x` | `1.619x` | `1.248x` | `1.546x` | 0 | `213.7 ms` | `792.8 KiB` |
| 10 | Go (`go`) | `1.484x` | `1.825x` | `1.430x` | `1.658x` | 0 | `136.3 ms` | `2310.6 KiB` |
| 11 | Alien (`alien`) | `1.574x` | `1.936x` | `1.537x` | `1.692x` | 6 | `54.5 ms` | `89.1 KiB` |
| 12 | C# (`.NET`) | `2.624x` | `3.226x` | `2.236x` | `4.240x` | 0 | `381.2 ms` | `5.5 KiB` |
| 13 | Sweat (`sweat`) | `3.543x` | `4.357x` | `2.822x` | `7.008x` | 0 | `10.3 ms` | `17.5 KiB` |
| 14 | Metal (`metal`) | `3.704x` | `4.555x` | `3.519x` | `4.320x` | 1 | `1.1 ms` | `6.4 KiB` |

### 14-Language Interleaved Results (5-Sample Medians, Lower Is Faster)

| Benchmark | C (`gcc`) | C++ (`g++`) | Zig (`zig`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | **H (`hlc`)** | **HV (`hvc`)** | Blood (`blood`) | Alien (`alien`) | Metal (`metal`) | Sweat (`sweat`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` | 83.54 ms | 86.45 ms | 72.60 ms | 72.24 ms | 68.52 ms | 85.44 ms | 108.12 ms | 123.98 ms | **70.26 ms** | 68.82 ms | 61.85 ms | 111.38 ms | 203.84 ms | 158.66 ms |
| `02_nbody` | 765.91 ms | 745.21 ms | 842.78 ms | 880.07 ms | 757.86 ms | 3236.91 ms | 1919.44 ms | 1042.89 ms | **913.30 ms** | 758.41 ms | 810.79 ms | 508.52 ms | 5803.39 ms | 2150.98 ms |
| `03_matmul` | 18.48 ms | 20.28 ms | 28.29 ms | 18.94 ms | 19.85 ms | 18.96 ms | 53.91 ms | 57.09 ms | **18.68 ms** | 19.27 ms | 15.45 ms | 14.83 ms | 253.70 ms | 182.97 ms |
| `04_mandelbrot` | 772.70 ms | 775.71 ms | 781.14 ms | 822.50 ms | 829.88 ms | 773.04 ms | 775.93 ms | 843.88 ms | **822.88 ms** | 825.23 ms | 822.59 ms | 751.24 ms | 3526.28 ms | 1135.23 ms |
| `05_quicksort` | 89.59 ms | 90.76 ms | 88.88 ms | 91.62 ms | 87.98 ms | 91.11 ms | 92.60 ms | 149.15 ms | **87.49 ms** | 89.34 ms | 89.00 ms | 215.43 ms | 117.80 ms | 166.09 ms |
| `06_sha256` | 281.68 ms | 351.62 ms | 396.55 ms | 315.96 ms | 332.95 ms | 298.25 ms | 330.94 ms | 399.80 ms | **332.53 ms** | 335.89 ms | 309.21 ms | 1081.72 ms | 4251.44 ms | 877.90 ms |
| `07_hashmap` | 125.62 ms | 121.43 ms | 118.25 ms | 136.29 ms | 118.87 ms | 119.57 ms | 145.33 ms | 158.62 ms | **124.33 ms** | 122.09 ms | 140.30 ms | 503.22 ms | 242.41 ms | 259.24 ms |
| `08_binary_trees` | 137.74 ms | 167.69 ms | 100.44 ms | 160.74 ms | 282.62 ms | 138.08 ms | 246.38 ms | 168.24 ms | **160.80 ms** | 82.77 ms | 279.61 ms | 47.60 ms | 93.92 ms | 404.56 ms |
| `09_json_parse` | 9.74 ms | 11.92 ms | 8.68 ms | 9.65 ms | 9.28 ms | 9.74 ms | 13.48 ms | 103.40 ms | **8.80 ms** | 9.77 ms | 11.47 ms | 32.05 ms | 28.36 ms | 40.26 ms |
| `10_dijkstra` | 87.26 ms | 90.37 ms | 88.80 ms | 87.66 ms | 85.13 ms | 256.36 ms | 97.41 ms | 134.52 ms | **87.68 ms** | 89.26 ms | 89.89 ms | 96.99 ms | 143.74 ms | 201.09 ms |
| `11_fft` | 80.06 ms | 81.74 ms | 77.97 ms | 72.56 ms | 71.94 ms | 81.08 ms | 84.01 ms | 106.16 ms | **72.24 ms** | 71.19 ms | 81.52 ms | 62.47 ms | 370.23 ms | 137.64 ms |
| `12_raytrace` | 16.75 ms | 17.86 ms | 13.74 ms | 15.59 ms | 20.71 ms | 23.56 ms | 20.27 ms | 200.15 ms | **16.38 ms** | 16.60 ms | 14.67 ms | 26.88 ms | 96.45 ms | 71.81 ms |
| `13_lz77` | 34.32 ms | 36.58 ms | 45.12 ms | 35.47 ms | 35.13 ms | 47.71 ms | 45.61 ms | 81.30 ms | **36.06 ms** | 34.66 ms | 41.68 ms | 59.02 ms | 88.91 ms | 150.19 ms |
| `14_blake3` | 126.13 ms | 126.43 ms | 130.37 ms | 154.62 ms | 146.94 ms | 129.78 ms | 384.52 ms | 1274.50 ms | **140.78 ms** | 140.84 ms | 152.29 ms | 563.20 ms | 1825.52 ms | 376.95 ms |
| `15_regex_nfa` | 384.34 ms | 403.18 ms | 398.48 ms | 370.20 ms | 248.86 ms | 389.72 ms | 432.72 ms | 434.44 ms | **309.83 ms** | 322.57 ms | 266.58 ms | 780.13 ms | 417.76 ms | 885.24 ms |
| `16_mt_mandelbrot` | 207.88 ms | 209.13 ms | 208.46 ms | 221.82 ms | 221.61 ms | 210.34 ms | 211.88 ms | 245.95 ms | **219.42 ms** | 220.62 ms | 220.23 ms | 206.97 ms | 963.56 ms | 566.85 ms |
| `17_mt_matmul` | 19.34 ms | 18.70 ms | 20.47 ms | 18.16 ms | 23.13 ms | 18.56 ms | 29.18 ms | 77.90 ms | **15.09 ms** | 16.85 ms | 16.73 ms | 24.49 ms | 137.48 ms | 131.97 ms |
| `18_mt_raytrace` | 69.72 ms | 73.66 ms | 61.29 ms | 65.58 ms | 89.81 ms | 104.86 ms | 94.41 ms | 280.05 ms | **66.63 ms** | 71.14 ms | 66.21 ms | 291.12 ms | 449.24 ms | 326.14 ms |
| `19_mt_blake3` | 23.01 ms | 24.45 ms | 20.36 ms | 32.32 ms | 29.61 ms | 22.36 ms | 64.45 ms | 216.10 ms | **25.08 ms** | 24.80 ms | 26.17 ms | 89.52 ms | 270.56 ms | 61.46 ms |
| `20_mt_binary_trees` | 50.79 ms | 57.49 ms | 33.27 ms | 56.29 ms | 3345.22 ms | 315.94 ms | 108.99 ms | 387.30 ms | **58.00 ms** | 85.38 ms | 120.77 ms | 34.36 ms | 30.62 ms | 3693.48 ms |

### H (`0.5.3`, `-O3 --no-gc`) Per-Benchmark Stats

| Benchmark | Median | Min – Max | SD | p95 | Ratio vs C | Compile | Size | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | **70.26 ms** | 68.95 – 72.39 ms | 1.24 ms | 72.01 ms | `0.84x` | `75.5 ms` | `26.3 KiB` | `RESULT=5761455:17422162` |
| `02_nbody` | **913.30 ms** | 912.59 – 917.59 ms | 2.15 ms | 917.25 ms | `1.19x` | `97.2 ms` | `30.3 KiB` | `RESULT=-169031665` |
| `03_matmul` | **18.68 ms** | 17.95 – 19.46 ms | 0.54 ms | 19.31 ms | `1.01x` | `81.2 ms` | `26.3 KiB` | `RESULT=26242188:15750000` |
| `04_mandelbrot` | **822.88 ms** | 821.86 – 830.56 ms | 4.03 ms | 830.14 ms | `1.06x` | `80.4 ms` | `26.3 KiB` | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | **87.49 ms** | 86.19 – 88.66 ms | 1.07 ms | 88.57 ms | `0.98x` | `95.3 ms` | `26.3 KiB` | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | **332.53 ms** | 328.73 – 335.49 ms | 3.04 ms | 335.41 ms | `1.18x` | `100.6 ms` | `26.3 KiB` | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | **124.33 ms** | 116.32 – 131.47 ms | 5.74 ms | 130.65 ms | `0.99x` | `99.9 ms` | `26.3 KiB` | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | **160.80 ms** | 159.54 – 166.71 ms | 2.81 ms | 165.62 ms | `1.17x` | `75.8 ms` | `26.4 KiB` | `RESULT=262143:14592688:131071` |
| `09_json_parse` | **8.80 ms** | 8.51 – 9.69 ms | 0.47 ms | 9.56 ms | `0.90x` | `120.8 ms` | `30.3 KiB` | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | **87.68 ms** | 85.02 – 110.97 ms | 11.01 ms | 106.41 ms | `1.00x` | `95.8 ms` | `30.2 KiB` | `RESULT=1301433947 4191` |
| `11_fft` | **72.24 ms** | 71.47 – 72.92 ms | 0.55 ms | 72.80 ms | `0.90x` | `86.3 ms` | `26.4 KiB` | `RESULT=3998720:789757` |
| `12_raytrace` | **16.38 ms** | 15.96 – 16.76 ms | 0.38 ms | 16.75 ms | `0.98x` | `108.0 ms` | `34.3 KiB` | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | **36.06 ms** | 35.57 – 37.11 ms | 0.63 ms | 36.91 ms | `1.05x` | `103.7 ms` | `26.4 KiB` | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | **140.78 ms** | 139.74 – 144.78 ms | 2.12 ms | 144.32 ms | `1.12x` | `106.5 ms` | `30.4 KiB` | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | **309.83 ms** | 308.69 – 312.22 ms | 1.55 ms | 312.15 ms | `0.81x` | `107.1 ms` | `26.3 KiB` | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | **219.42 ms** | 218.18 – 220.64 ms | 0.89 ms | 220.43 ms | `1.06x` | `90.8 ms` | `30.4 KiB` | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | **15.09 ms** | 13.61 – 16.80 ms | 1.24 ms | 16.61 ms | `0.78x` | `87.2 ms` | `26.5 KiB` | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | **66.63 ms** | 65.91 – 77.90 ms | 5.97 ms | 77.57 ms | `0.96x` | `123.6 ms` | `34.5 KiB` | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | **25.08 ms** | 22.53 – 26.18 ms | 1.52 ms | 26.16 ms | `1.09x` | `122.5 ms` | `34.6 KiB` | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | **58.00 ms** | 55.16 – 60.14 ms | 1.98 ms | 59.99 ms | `1.14x` | `83.0 ms` | `26.5 KiB` | `RESULT=262143:29185376:131071` |

```bash
git clone https://github.com/hlangdev/hbench.git
cd hbench
hlbench all --langs c,cpp,zig,rs,d,v,go,cs,h,hv,blood,aln,metl,swt --interleave --warmup 1 --runs 5 --compile-time --binary-size --json results.json --chart charts --theme cinema
python3 scripts/chart.py results.json --out-dir charts --title "hbench 0.5.3 (14 Languages, H --no-gc)" --theme cinema --png
```

---

## Full 11-Language Interleaved Suite (`0.5.0`, Historical Baseline)

![hbench Full 11-Language Interleaved Suite (H 0.5.0, post-GC-tuning)](assets/benchmarks/hbench_11lang_050.png)

### Methodology & Caveats

- **Suite:** 20 synthetic benchmarks across **C**, **Zig**, **Rust**, **D**, **V**, **Go**, **C#**, **H**, **Alien**, **Metal**, and **Sweat** (`01_sieve`–`15_regex_nfa` single-threaded; `16_mt_mandelbrot`–`20_mt_binary_trees` 16-worker parallel).
- **Parity check:** Every binary prints a deterministic `RESULT=...` checksum. All 11 languages matched exactly across all 20 benchmarks (`20/20` exact parity, `1,100` timed samples).
- **Sampling:** `./build/hlbench all --langs c,zig,rs,d,v,go,cs,h,aln,metl,swt --interleave --warmup 1 --runs 5 --compile-time --binary-size` (`1` warmup + `5` round-robin interleaved timed runs per language per benchmark; wall-clock process execution time including startup and teardown).
- **Limits and implementation differences:**
  - **H build:** Local `hlc 0.5.0` rebuilt from commit `ce653bf` (includes the GC slab/TLAB tuning in `68a6fe4`: single-threaded `max_free_slabs` `64 -> 512`, `bump_cap` `16384 / slot_size` ST and `65536 / slot_size` MT with the `>= 64` slab disable removed, and MT `skip_dense` `surv_count * 4 > slot_count`).
  - **Bounds checking & pointer style:** H compute workloads (`01`–`07`, `09`–`19`) use `@[nogc]` and raw `Ptr[T]` indexing (matching C and D's `-boundscheck=off`); Rust, Go, C#, Alien, and Sweat keep safe bounds/ownership checks.
  - **ISA / backend differences:** Alien emits AVX2/FMA3 by default on x86-64 (boosting tight `f64` loops such as `02_nbody`, `03_matmul`, `04_mandelbrot`, `11_fft`), whereas `gcc -O3`, `hlc -O3`, `rustc -C opt-level=3`, and `ldc2 -O3` target baseline `x86_64` without `-march=native`.
  - **C# (.NET 10):** Timing includes .NET host startup and tiered JIT compilation; reported binary size (`4.5–8.5 KiB`) is the managed IL `.dll` only and excludes the .NET runtime.
  - **Memory management (`08_binary_trees`, `20_mt_binary_trees`):** C uses `malloc`/`free`, Zig uses its allocator, Rust and Sweat use `Box`, Metal uses static arenas/free-lists without heap `malloc` or recursion, while H, Alien, D, V, Go, and C# rely on garbage collection.
  - **Platform & Hardware:** Linux `7.3.4+deb13-amd64` `x86_64`, `AMD Ryzen 9 7950X 16-Core Processor`.

### Toolchain Versions (`0.5.0` 11-Language Run)

| Language | Compiler & Flags | Version |
| :--- | :--- | :--- |
| **C** | `gcc -O3 -std=c11 -pthread -lm` | `gcc (Debian 14.2.0-19) 14.2.0` |
| **Zig** | `zig build-exe -O ReleaseFast` | `0.17.1` |
| **Rust** | `rustc -C opt-level=3` | `rustc 1.100.1 (20ddd0171 2026-11-25)` |
| **D** | `ldc2 -O3 -release -boundscheck=off` | `LDC 1.43.0` |
| **V** | `v -prod` | `V 0.5.3 c5e0272` |
| **Go** | `go build` | `go1.27.5 linux/amd64` |
| **C#** | `csc.dll -optimize+` / `dotnet` | `.NET 10.0.405` |
| **H** | `hlc -O3` | `hlc 0.5.0` (`ce653bf`, post-GC-tuning) |
| **Alien** | `alien --file bench.aln -O2 --out-elf <out>` | `alien` (`bdce9247`) |
| **Metal** | `metal build <src> --io [--workers] --opt -o <out>` | `metal x86_64` (no `--version` flag) |
| **Sweat** | `sweat build <src> --release -o <out>` | `sweat 1.1.2 (self-hosted, Tase Technologies)` |

### Overall Geometric Mean vs C (`gcc -O3` = `1.000x`, Lower Is Faster)

| Rank | Language | All 20 Geomean | ST (`01`–`15`) | MT (`16`–`20`) | Fastest in Row | Median Compile | Median Size |
| ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Zig (`zig`) | `0.987x` | `1.024x` | `0.882x` | 4 | `8094.9 ms` | `3972.9 KiB` |
| 2 | **H (`hlc`)** | **`0.990x`** | `0.956x` | `1.100x` | 1 | `55.0 ms` | `120.2 KiB` |
| 3 | C (`gcc`) | `1.000x` | `1.000x` | `1.000x` | 3 | `56.9 ms` | `15.9 KiB` |
| 4 | Rust (`rustc`) | `1.043x` | `1.029x` | `1.085x` | 1 | `82.6 ms` | `4391.4 KiB` |
| 5 | D (`ldc2`) | `1.301x` | `1.042x` | `2.530x` | 2 | `98.1 ms` | `627.9 KiB` |
| 6 | V (`v -prod`) | `1.302x` | `1.230x` | `1.544x` | 2 | `146.1 ms` | `792.8 KiB` |
| 7 | Go (`go`) | `1.497x` | `1.437x` | `1.694x` | 0 | `73.6 ms` | `2310.6 KiB` |
| 8 | Alien (`alien`) | `1.548x` | `1.511x` | `1.663x` | 6 | `48.4 ms` | `89.1 KiB` |
| 9 | C# (`.NET`) | `2.640x` | `2.237x` | `4.338x` | 0 | `357.1 ms` | `5.5 KiB` |
| 10 | Sweat (`sweat`) | `3.554x` | `2.818x` | `7.133x` | 0 | `7.9 ms` | `17.5 KiB` |
| 11 | Metal (`metal`) | `3.739x` | `3.531x` | `4.439x` | 1 | `1.1 ms` | `6.4 KiB` |

### 11-Language Interleaved Results (5-Sample Medians, Lower Is Faster)

| Benchmark | C (`gcc`) | Zig (`zig`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | **H (`hlc`)** | Alien (`alien`) | Metal (`metal`) | Sweat (`sweat`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` | 86.69 ms | 72.35 ms | 66.98 ms | 68.48 ms | 84.71 ms | 108.55 ms | 124.13 ms | **68.28 ms** | 111.45 ms | 210.23 ms | 160.08 ms |
| `02_nbody` | 761.78 ms | 846.36 ms | 877.46 ms | 754.78 ms | 3224.95 ms | 1912.39 ms | 1036.07 ms | **754.03 ms** | 504.88 ms | 5773.61 ms | 2145.39 ms |
| `03_matmul` | 18.16 ms | 27.44 ms | 19.09 ms | 19.69 ms | 18.04 ms | 54.48 ms | 56.55 ms | **18.83 ms** | 14.58 ms | 254.62 ms | 182.37 ms |
| `04_mandelbrot` | 772.12 ms | 773.55 ms | 819.91 ms | 821.59 ms | 772.72 ms | 775.52 ms | 841.19 ms | **821.74 ms** | 744.85 ms | 3538.57 ms | 1132.56 ms |
| `05_quicksort` | 89.03 ms | 88.63 ms | 90.07 ms | 88.32 ms | 90.93 ms | 91.70 ms | 148.33 ms | **89.08 ms** | 216.87 ms | 117.50 ms | 164.79 ms |
| `06_sha256` | 280.23 ms | 398.02 ms | 316.05 ms | 333.68 ms | 297.66 ms | 332.45 ms | 401.18 ms | **331.45 ms** | 1085.37 ms | 4247.10 ms | 877.05 ms |
| `07_hashmap` | 119.68 ms | 112.63 ms | 125.46 ms | 113.47 ms | 112.50 ms | 131.36 ms | 151.03 ms | **116.91 ms** | 432.93 ms | 219.79 ms | 233.70 ms |
| `08_binary_trees` | 136.13 ms | 104.90 ms | 159.06 ms | 288.36 ms | 134.64 ms | 229.52 ms | 167.90 ms | **84.28 ms** | 44.86 ms | 94.76 ms | 401.39 ms |
| `09_json_parse` | 9.63 ms | 8.95 ms | 10.00 ms | 9.37 ms | 9.14 ms | 12.57 ms | 103.45 ms | **9.30 ms** | 28.76 ms | 28.99 ms | 41.21 ms |
| `10_dijkstra` | 87.94 ms | 85.94 ms | 90.99 ms | 88.74 ms | 259.55 ms | 113.44 ms | 143.33 ms | **94.42 ms** | 98.02 ms | 147.46 ms | 205.41 ms |
| `11_fft` | 79.47 ms | 77.19 ms | 71.69 ms | 71.25 ms | 76.42 ms | 90.17 ms | 103.76 ms | **71.92 ms** | 61.23 ms | 365.11 ms | 135.79 ms |
| `12_raytrace` | 16.76 ms | 13.50 ms | 15.33 ms | 21.07 ms | 22.68 ms | 20.00 ms | 196.16 ms | **16.05 ms** | 26.45 ms | 94.11 ms | 70.34 ms |
| `13_lz77` | 32.96 ms | 43.78 ms | 34.78 ms | 34.67 ms | 46.70 ms | 46.07 ms | 77.79 ms | **33.72 ms** | 58.30 ms | 88.73 ms | 145.79 ms |
| `14_blake3` | 125.90 ms | 128.50 ms | 153.23 ms | 144.23 ms | 129.66 ms | 378.71 ms | 1274.80 ms | **141.01 ms** | 562.18 ms | 1820.57 ms | 376.12 ms |
| `15_regex_nfa` | 383.31 ms | 397.49 ms | 371.76 ms | 248.18 ms | 386.12 ms | 430.39 ms | 430.77 ms | **308.59 ms** | 789.89 ms | 414.38 ms | 888.99 ms |
| `16_mt_mandelbrot` | 206.67 ms | 207.44 ms | 223.34 ms | 222.55 ms | 207.80 ms | 211.71 ms | 244.20 ms | **220.07 ms** | 205.70 ms | 943.94 ms | 566.49 ms |
| `17_mt_matmul` | 17.54 ms | 18.15 ms | 17.65 ms | 18.85 ms | 18.19 ms | 26.59 ms | 75.18 ms | **14.92 ms** | 23.23 ms | 147.16 ms | 133.57 ms |
| `18_mt_raytrace` | 69.60 ms | 57.64 ms | 64.60 ms | 83.53 ms | 102.15 ms | 92.54 ms | 278.01 ms | **74.86 ms** | 265.69 ms | 435.55 ms | 319.89 ms |
| `19_mt_blake3` | 21.31 ms | 20.83 ms | 28.32 ms | 24.33 ms | 20.11 ms | 68.77 ms | 213.94 ms | **23.66 ms** | 94.51 ms | 273.73 ms | 57.93 ms |
| `20_mt_binary_trees` | 50.85 ms | 32.37 ms | 56.95 ms | 3322.59 ms | 308.88 ms | 106.40 ms | 384.41 ms | **75.72 ms** | 28.94 ms | 28.44 ms | 3600.06 ms |

### H (`0.5.0`, `ce653bf`) Per-Benchmark Stats

| Benchmark | Median | Min – Max | SD | p95 | Ratio vs C | Compile | Size | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | **68.28 ms** | 66.93 – 74.70 ms | 3.45 ms | 74.23 ms | `0.79x` | `38.7 ms` | `120.1 KiB` | `RESULT=5761455:17422162` |
| `02_nbody` | **754.03 ms** | 752.39 – 754.37 ms | 0.93 ms | 754.36 ms | `0.99x` | `52.5 ms` | `120.1 KiB` | `RESULT=-169031665` |
| `03_matmul` | **18.83 ms** | 17.96 – 18.98 ms | 0.42 ms | 18.96 ms | `1.04x` | `43.3 ms` | `120.1 KiB` | `RESULT=26242188:15750000` |
| `04_mandelbrot` | **821.74 ms** | 821.34 – 823.03 ms | 0.69 ms | 822.92 ms | `1.06x` | `41.0 ms` | `120.1 KiB` | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | **89.08 ms** | 88.43 – 89.77 ms | 0.60 ms | 89.74 ms | `1.00x` | `48.5 ms` | `120.1 KiB` | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | **331.45 ms** | 329.30 – 333.83 ms | 1.90 ms | 333.60 ms | `1.18x` | `74.3 ms` | `120.1 KiB` | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | **116.91 ms** | 115.05 – 118.03 ms | 1.16 ms | 117.85 ms | `0.98x` | `54.5 ms` | `120.1 KiB` | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | **84.28 ms** | 81.61 – 84.93 ms | 1.30 ms | 84.84 ms | `0.62x` | `37.6 ms` | `120.1 KiB` | `RESULT=262143:14592688:131071` |
| `09_json_parse` | **9.30 ms** | 8.71 – 9.88 ms | 0.49 ms | 9.78 ms | `0.97x` | `83.0 ms` | `124.1 KiB` | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | **94.42 ms** | 88.70 – 99.40 ms | 4.36 ms | 98.42 ms | `1.07x` | `53.9 ms` | `120.1 KiB` | `RESULT=1301433947 4191` |
| `11_fft` | **71.92 ms** | 70.43 – 72.92 ms | 1.01 ms | 72.78 ms | `0.91x` | `41.5 ms` | `120.2 KiB` | `RESULT=3998720:789757` |
| `12_raytrace` | **16.05 ms** | 15.93 – 16.46 ms | 0.22 ms | 16.42 ms | `0.96x` | `72.3 ms` | `128.2 KiB` | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | **33.72 ms** | 33.32 – 33.89 ms | 0.21 ms | 33.86 ms | `1.02x` | `65.2 ms` | `120.1 KiB` | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | **141.01 ms** | 136.54 – 143.66 ms | 3.24 ms | 143.43 ms | `1.12x` | `78.2 ms` | `124.2 KiB` | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | **308.59 ms** | 307.37 – 312.92 ms | 2.14 ms | 312.33 ms | `0.81x` | `69.4 ms` | `124.1 KiB` | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | **220.07 ms** | 219.75 – 221.26 ms | 0.73 ms | 221.23 ms | `1.06x` | `55.5 ms` | `120.2 KiB` | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | **14.92 ms** | 14.41 – 19.80 ms | 2.22 ms | 18.99 ms | `0.85x` | `61.0 ms` | `124.2 KiB` | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | **74.86 ms** | 64.71 – 80.64 ms | 6.15 ms | 79.55 ms | `1.08x` | `97.6 ms` | `128.3 KiB` | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | **23.66 ms** | 23.40 – 26.53 ms | 1.34 ms | 25.96 ms | `1.11x` | `96.4 ms` | `128.3 KiB` | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | **75.72 ms** | 64.27 – 90.02 ms | 9.75 ms | 88.48 ms | `1.49x` | `53.2 ms` | `120.2 KiB` | `RESULT=262143:29185376:131071` |

```bash
git clone https://github.com/hlangdev/hbench.git
cd hbench
hlbench all --langs c,zig,rs,d,v,go,cs,h,aln,metl,swt --interleave --warmup 1 --runs 5 --compile-time --binary-size
```

---

## Full 9-Language Suite (`0.5.0`, Two-Pass Results)

![hbench Full 9-Language Benchmark Suite (H 0.5.0)](assets/benchmarks/hbench_9lang_050.png)

### Methodology & Caveats

- **Suite:** 20 synthetic benchmarks implemented with equivalent algorithms and data structures across **C**, **C3**, **Rust**, **D**, **V**, **Go**, **C#**, **Alien**, and **H**:
  - `01_sieve` through `15_regex_nfa` (single-threaded)
  - `16_mt_mandelbrot` through `20_mt_binary_trees` (16-worker parallel workloads)
- **Parity check:** Every binary prints a deterministic `RESULT=...` checksum. The harness verifies 9-way exact output parity before timing and on every timed sample (`20/20` exact parity across all `1,800` timed samples).
- **Sampling:** 2 independent full-suite passes of `python3 scripts/run.py --langs c,c3,rs,d,v,go,cs,h,aln --warmup 1 --runs 5` (`1` warmup + `5` timed runs per pass = **10 timed samples** per language per benchmark; table values are combined 10-sample medians in milliseconds).
- **Measurement:** Wall-clock process execution time, so startup and teardown are included for every binary.
- **Important limits and differences between languages:**
  - **Bounds checking & pointer style:** H's compute workloads (`01`–`07`, `09`–`19`) use `@[nogc]` and raw `Ptr[T]` indexing (matching C, C3, and D's `-boundscheck=off`), whereas Rust, Go, C#, and Alien keep safe bounds checks enabled on slice/vector indexing.
  - **ISA / backend differences:** Alien emits AVX2/FMA3 instructions by default on x86-64 (boosting tight `f64` loops such as `02_nbody`, `03_matmul`, `04_mandelbrot`, `11_fft`, `16_mt_mandelbrot`), whereas `gcc -O3`, `hlc -O3`, `c3c -O3`, `rustc -C opt-level=3`, and `ldc2 -O3` target baseline `x86_64` without `-march=native`. Where H edges out `gcc 14.2 -O3`, LLVM's optimizer vs GCC 14 accounts for much of the difference.
  - **C# (.NET 10):** Process wall-clock time includes .NET host startup and tiered JIT compilation on every invocation; short-running benchmarks (`03_matmul`, `09_json_parse`, `12_raytrace`, `17_mt_matmul`) are heavily affected by cold-process JIT/startup overhead compared to AOT binaries.
  - **Memory management (`08_binary_trees`, `20_mt_binary_trees`):** C and C3 use manual `malloc`/`free`, Rust uses `Box<Node>`, while H (`runtime/hl_gc.hln` BIBOP slabs + per-thread TLAB bump allocator), Alien (per-thread 32 MiB generational bump-pointer nursery), D, V, Go, and C# rely on garbage collection.
  - **Platform & Hardware:** Linux `7.3.4+deb13-amd64` `x86_64`, AMD Ryzen 9 7950X 16-Core / 32-Thread Processor, Gen5 NVMe SSD.

### Toolchain Versions (`0.5.0` Full Run)

| Language | Compiler & Flags | Version |
| :--- | :--- | :--- |
| **C** | `gcc -O3 -std=c11 -pthread -lm` | `gcc (Debian 14.2.0-19) 14.2.0` |
| **C3** | `c3c compile -O3` | `c3c 0.8.7` |
| **Rust** | `rustc -C opt-level=3` | `rustc 1.100.1 (20ddd0171 2026-11-25)` |
| **D** | `ldc2 -O3 -release -boundscheck=off` | `LDC 1.43.0` |
| **V** | `v -prod` | `V 0.5.3 c5e0272` |
| **Go** | `go build` | `go1.27.5 linux/amd64` |
| **C#** | `csc.dll -optimize+` / `dotnet` | `.NET 10.0.405` |
| **Alien** | `alien --file bench.aln -O2 --out-elf <out>` | `alien` git `bdce9247` |
| **H** | `hlc -O3` | `hlc 0.5.0` |

### Overall Geometric Mean vs C (`gcc -O3` = `1.00x`, Lower Is Faster)

| Rank | Language | All 20 Geomean | ST (`01`–`15`) | MT (`16`–`20`) | Fastest in Row |
| ---: | :--- | ---: | ---: | ---: | ---: |
| 1 | **C (`gcc`)** | `1.00x` | `1.00x` | `1.00x` | 5 |
| 2 | **H (`hlc`)** | **`1.03x`** | **`0.97x`** | **`1.24x`** | **1** |
| 3 | **Rust (`rustc`)** | `1.03x` | `1.02x` | `1.06x` | 3 |
| 4 | **C3 (`c3c`)** | `1.14x` | `1.13x` | `1.20x` | 2 |
| 5 | **V (`v -prod`)** | `1.30x` | `1.24x` | `1.52x` | 1 |
| 6 | **D (`ldc2`)** | `1.30x` | `1.03x` | `2.63x` | 2 |
| 7 | **Go (`go`)** | `1.46x` | `1.40x` | `1.66x` | 0 |
| 8 | **Alien (`alien`)** | `1.53x` | `1.50x` | `1.62x` | 6 |
| 9 | **C# (`.NET`)** | `2.61x` | `2.21x` | `4.31x` | 0 |

### 9-Language Two-Pass Results (10-Sample Medians, Lower Is Faster)

| Benchmark | C (`gcc`) | C3 (`c3c`) | Rust (`rustc`) | D (`ldc2`) | V (`v -prod`) | Go (`go`) | C# (`.NET`) | Alien (`alien`) | **H (`hlc`)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_sieve` | 83.95 ms | 76.09 ms | 67.49 ms | 68.77 ms | 83.78 ms | 108.56 ms | 120.72 ms | 110.99 ms | **68.77 ms** |
| `02_nbody` | 765.87 ms | 752.47 ms | 877.28 ms | 755.66 ms | 3231.93 ms | 1881.25 ms | 1025.82 ms | 502.36 ms | **742.79 ms** |
| `03_matmul` | 17.82 ms | 19.90 ms | 18.61 ms | 19.81 ms | 18.06 ms | 53.16 ms | 55.16 ms | 14.45 ms | **18.56 ms** |
| `04_mandelbrot` | 769.13 ms | 815.58 ms | 816.83 ms | 821.15 ms | 771.98 ms | 773.93 ms | 836.91 ms | 742.84 ms | **820.44 ms** |
| `05_quicksort` | 88.84 ms | 86.48 ms | 89.42 ms | 85.98 ms | 90.07 ms | 91.74 ms | 145.22 ms | 210.87 ms | **87.45 ms** |
| `06_sha256` | 282.80 ms | 630.42 ms | 316.29 ms | 331.07 ms | 298.28 ms | 331.77 ms | 400.00 ms | 1078.22 ms | **329.51 ms** |
| `07_hashmap` | 125.35 ms | 118.49 ms | 128.99 ms | 112.60 ms | 109.92 ms | 126.84 ms | 144.76 ms | 428.74 ms | **110.95 ms** |
| `08_binary_trees` | 137.37 ms | 202.38 ms | 161.23 ms | 284.48 ms | 142.18 ms | 204.94 ms | 167.97 ms | 44.06 ms | **130.41 ms** |
| `09_json_parse` | 9.71 ms | 9.05 ms | 9.58 ms | 9.17 ms | 9.35 ms | 12.33 ms | 101.14 ms | 28.51 ms | **8.75 ms** |
| `10_dijkstra` | 89.10 ms | 73.01 ms | 85.16 ms | 85.69 ms | 257.02 ms | 94.68 ms | 142.19 ms | 97.72 ms | **87.21 ms** |
| `11_fft` | 80.07 ms | 71.15 ms | 72.45 ms | 71.78 ms | 81.86 ms | 97.04 ms | 103.77 ms | 62.34 ms | **71.59 ms** |
| `12_raytrace` | 16.67 ms | 21.91 ms | 15.70 ms | 20.68 ms | 23.49 ms | 19.93 ms | 198.34 ms | 27.17 ms | **16.27 ms** |
| `13_lz77` | 33.62 ms | 48.25 ms | 34.87 ms | 34.79 ms | 47.21 ms | 46.03 ms | 77.86 ms | 59.26 ms | **33.71 ms** |
| `14_blake3` | 125.78 ms | 242.54 ms | 153.70 ms | 144.67 ms | 130.21 ms | 379.87 ms | 1275.29 ms | 563.59 ms | **140.64 ms** |
| `15_regex_nfa` | 380.15 ms | 285.77 ms | 366.33 ms | 246.92 ms | 382.73 ms | 429.15 ms | 430.78 ms | 781.30 ms | **309.01 ms** |
| `16_mt_mandelbrot` | 205.86 ms | 217.68 ms | 219.57 ms | 220.18 ms | 209.78 ms | 209.79 ms | 242.46 ms | 206.38 ms | **220.99 ms** |
| `17_mt_matmul` | 16.89 ms | 15.01 ms | 16.10 ms | 20.22 ms | 16.49 ms | 25.89 ms | 74.81 ms | 20.51 ms | **16.03 ms** |
| `18_mt_raytrace` | 72.11 ms | 88.59 ms | 67.42 ms | 83.08 ms | 102.19 ms | 87.47 ms | 275.49 ms | 268.17 ms | **67.64 ms** |
| `19_mt_blake3` | 20.87 ms | 39.54 ms | 27.78 ms | 28.21 ms | 22.06 ms | 68.55 ms | 216.23 ms | 91.88 ms | **25.02 ms** |
| `20_mt_binary_trees` | 52.63 ms | 59.20 ms | 55.60 ms | 3344.28 ms | 289.35 ms | 107.87 ms | 378.98 ms | 29.17 ms | **133.15 ms** |

### H (`0.5.0`) Stability Across Both Passes

| Benchmark | Pass 1 | Pass 2 | 10-Sample Median | Min – Max | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | 68.54 ms | 69.31 ms | **68.77 ms** | 66.98 – 72.29 ms | `RESULT=5761455:17422162` |
| `02_nbody` | 738.87 ms | 746.05 ms | **742.79 ms** | 733.38 – 748.57 ms | `RESULT=-169031665` |
| `03_matmul` | 18.57 ms | 18.54 ms | **18.56 ms** | 17.49 – 19.23 ms | `RESULT=26242188:15750000` |
| `04_mandelbrot` | 822.81 ms | 817.34 ms | **820.44 ms** | 814.62 – 823.02 ms | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | 87.54 ms | 86.30 ms | **87.45 ms** | 85.91 – 88.01 ms | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | 329.44 ms | 329.58 ms | **329.51 ms** | 323.71 – 332.25 ms | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | 111.08 ms | 110.82 ms | **110.95 ms** | 108.22 – 117.50 ms | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | 123.84 ms | 137.81 ms | **130.41 ms** | 121.36 – 138.38 ms | `RESULT=262143:14592688:131071` |
| `09_json_parse` | 8.48 ms | 8.89 ms | **8.75 ms** | 8.30 – 9.24 ms | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | 86.12 ms | 91.59 ms | **87.21 ms** | 82.27 – 99.80 ms | `RESULT=1301433947 4191` |
| `11_fft` | 71.52 ms | 72.10 ms | **71.59 ms** | 69.84 – 74.62 ms | `RESULT=3998720:789757` |
| `12_raytrace` | 16.24 ms | 16.29 ms | **16.27 ms** | 15.67 – 16.89 ms | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | 33.61 ms | 33.80 ms | **33.71 ms** | 33.05 – 35.62 ms | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | 136.88 ms | 142.04 ms | **140.64 ms** | 135.67 – 144.98 ms | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | 306.76 ms | 312.12 ms | **309.01 ms** | 306.08 – 313.28 ms | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | 221.56 ms | 220.00 ms | **220.99 ms** | 219.11 – 222.20 ms | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | 15.71 ms | 16.84 ms | **16.03 ms** | 14.48 – 21.36 ms | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | 67.28 ms | 67.99 ms | **67.64 ms** | 64.09 – 72.58 ms | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | 24.94 ms | 25.09 ms | **25.02 ms** | 22.84 – 29.04 ms | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | 132.72 ms | 133.57 ms | **133.15 ms** | 122.83 – 138.90 ms | `RESULT=262143:29185376:131071` |

```bash
git clone https://github.com/hlangdev/hbench.git
cd hbench
python3 scripts/run.py --langs c,c3,rs,d,v,go,cs,h,aln --warmup 1 --runs 5
```

---

## H (`0.5.0`) vs Alien vs C (Two-Pass Head-to-Head)

![H (hlc 0.5.0) vs Alien vs C across 20 hbench workloads](assets/benchmarks/h_vs_alien_050.png)

- **Sampling:** 2 independent full-suite passes of `python3 scripts/run.py --langs c,h,aln --warmup 1 --runs 5` (`1` warmup + `5` timed runs per pass = **10 timed samples** per language per benchmark; table values are combined 10-sample medians in ms alongside each pass's median).
- **Parity:** `20/20` exact `RESULT=` checksum parity verified before timing and on every timed sample across C, H, and Alien.
- **Hardware & OS:** Linux `7.3.4+deb13-amd64` `x86_64`, AMD Ryzen 9 7950X (16 cores / 32 threads).
- **Compilers & flags:**
  - **C:** `gcc (Debian 14.2.0-19) 14.2.0` (`-O3 -std=c11 -pthread -lm`)
  - **H:** `hlc 0.5.0` (`-O3`)
  - **Alien:** `alien` git `bdce9247` (`--file bench.aln -O2 --out-elf ...`, zero-libc ELF64)
- **Summary & caveats:**
  - **Scorecard:** H wins **13/20** workloads; Alien wins **7/20**. Geometric mean across all 20 workloads: **H is `1.50x` faster than Alien** (`1.57x` on single-threaded `01`–`15`, `1.33x` on multi-threaded `16`–`20`), sitting at **`1.04x` of `gcc -O3`** (Alien `1.56x` of `gcc -O3`).
  - **Codegen target difference:** Alien emits AVX2/FMA3 instructions by default on x86-64, which gives it an advantage on tight floating-point loops (`02_nbody`, `03_matmul`, `04_mandelbrot`, `11_fft`, `16_mt_mandelbrot`), whereas `gcc -O3` and `hlc -O3` target baseline `x86_64` without `-march=native`.
  - **Allocator difference (`08_binary_trees`, `20_mt_binary_trees`):** Alien uses a per-thread 32 MiB generational bump-pointer nursery GC on cons cells; H uses its BIBOP Stop-The-World mark-sweep GC (`runtime/hl_gc.hln`); C uses glibc `malloc`/`free`.

| Benchmark | C (`gcc`) | H (`hlc`) | Alien (`alien`) | Alien / H | H Pass 1 / Pass 2 | Alien Pass 1 / Pass 2 | Parity Checksum |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `01_sieve` | 83.55 ms | **70.14 ms** | 112.00 ms | 1.60x | 69.30 / 70.35 ms | 112.33 / 111.53 ms | `RESULT=5761455:17422162` |
| `02_nbody` | 761.74 ms | 742.37 ms | **503.75 ms** | 0.68x | 745.98 / 739.27 ms | 504.81 / 499.32 ms | `RESULT=-169031665` |
| `03_matmul` | 17.66 ms | 18.58 ms | **14.48 ms** | 0.78x | 18.60 / 18.53 ms | 14.49 / 14.48 ms | `RESULT=26242188:15750000` |
| `04_mandelbrot` | 771.30 ms | 821.61 ms | **745.04 ms** | 0.91x | 821.28 / 822.50 ms | 745.34 / 744.42 ms | `RESULT=1594960:14681621457362101993` |
| `05_quicksort` | 89.83 ms | **88.13 ms** | 217.08 ms | 2.46x | 88.15 / 87.56 ms | 217.90 / 216.40 ms | `RESULT=1:19606741146561:9231308693830019223:18446737634249660920` |
| `06_sha256` | 280.97 ms | **332.85 ms** | 1084.28 ms | 3.26x | 330.50 / 333.36 ms | 1082.37 / 1085.96 ms | `RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53` |
| `07_hashmap` | 120.69 ms | **121.80 ms** | 444.19 ms | 3.65x | 122.11 / 121.51 ms | 444.84 / 443.55 ms | `RESULT=1500000:1500000:5625008250000` |
| `08_binary_trees` | 136.15 ms | 126.87 ms | **47.01 ms** | 0.37x | 124.45 / 131.66 ms | 45.01 / 47.60 ms | `RESULT=262143:14592688:131071` |
| `09_json_parse` | 9.78 ms | **8.52 ms** | 29.79 ms | 3.50x | 8.38 / 8.78 ms | 32.34 / 28.02 ms | `RESULT=200000:3250000:4999950000:4999950000:66666` |
| `10_dijkstra` | 87.17 ms | **89.17 ms** | 98.51 ms | 1.10x | 83.48 / 91.05 ms | 96.21 / 99.24 ms | `RESULT=1301433947 4191` |
| `11_fft` | 81.00 ms | 71.68 ms | **62.25 ms** | 0.87x | 71.42 / 72.08 ms | 61.25 / 62.38 ms | `RESULT=3998720:789757` |
| `12_raytrace` | 16.69 ms | **16.36 ms** | 27.13 ms | 1.66x | 16.45 / 16.18 ms | 26.51 / 27.22 ms | `RESULT=9817260:12124669:15460613` |
| `13_lz77` | 33.27 ms | **33.63 ms** | 61.44 ms | 1.83x | 33.12 / 33.72 ms | 60.32 / 63.26 ms | `RESULT=1843973:6235489784869813101` |
| `14_blake3` | 126.94 ms | **140.50 ms** | 561.19 ms | 3.99x | 136.79 / 141.69 ms | 557.11 / 566.08 ms | `RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7` |
| `15_regex_nfa` | 384.12 ms | **309.14 ms** | 782.53 ms | 2.53x | 309.19 / 308.88 ms | 781.23 / 785.70 ms | `RESULT=99806:12534607399846086761` |
| `16_mt_mandelbrot` | 206.10 ms | 219.97 ms | **206.01 ms** | 0.94x | 219.94 / 220.48 ms | 205.82 / 206.51 ms | `RESULT=6380124:1738002543:16431120539883852268` |
| `17_mt_matmul` | 18.33 ms | **16.38 ms** | 22.09 ms | 1.35x | 17.29 / 16.00 ms | 20.70 / 24.30 ms | `RESULT=2000000:148533203` |
| `18_mt_raytrace` | 70.54 ms | **64.27 ms** | 266.91 ms | 4.15x | 65.07 / 63.83 ms | 264.81 / 269.66 ms | `RESULT=39265129:48494499:61838188` |
| `19_mt_blake3` | 19.91 ms | **25.55 ms** | 93.26 ms | 3.65x | 24.20 / 26.32 ms | 87.76 / 95.76 ms | `RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230` |
| `20_mt_binary_trees` | 51.98 ms | 135.88 ms | **29.17 ms** | 0.21x | 138.34 / 135.80 ms | 28.44 / 29.53 ms | `RESULT=262143:29185376:131071` |

```bash
git clone https://github.com/hlangdev/hbench.git
cd hbench
python3 scripts/run.py --langs c,h,aln --warmup 1 --runs 5
```

---

## 8-Language Baseline (`0.4.0`) — Methodology & Caveats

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
git clone https://github.com/hlangdev/hbench.git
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
