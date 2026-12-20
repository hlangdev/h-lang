(function () {
  "use strict";

  const WORKLOAD_META = {
    "01_sieve": {
      suite: "st",
      desc: "Odd-only bit-packed Sieve of Eratosthenes up to 100,000,000."
    },
    "02_nbody": {
      suite: "st",
      desc: "5-body gravitational N-body integration over 20,000,000 steps."
    },
    "03_matmul": {
      suite: "st",
      desc: "Dense 512 x 512 f64 matrix multiplication (i-k-j)."
    },
    "04_mandelbrot": {
      suite: "st",
      desc: "2048 x 2048 Mandelbrot fractal (max_iter = 256) with FNV-1a checksum."
    },
    "05_quicksort": {
      suite: "st",
      desc: "Iterative median-of-3 Hoare quicksort + insertion cutoff over 2,000,000 u64 values."
    },
    "06_sha256": {
      suite: "st",
      desc: "Pure-language streaming SHA-256 over 128 MiB."
    },
    "07_hashmap": {
      suite: "st",
      desc: "Open-addressing linear-probing hash table (1.5M inserts, 500k deletes, 2M lookups)."
    },
    "08_binary_trees": {
      suite: "st",
      desc: "Heap-allocated binary tree churn up to depth 16 (GC in H/Alien/D/V/Go/C# vs manual/RAII in C/Zig/Rust/Sweat)."
    },
    "09_json_parse": {
      suite: "st",
      desc: "Recursive-descent byte-level JSON parser over 100,000 generated records (~15 MiB)."
    },
    "10_dijkstra": {
      suite: "st",
      desc: "Sparse directed graph shortest paths (200,000 nodes, 1,200,000 edges, binary min-heap)."
    },
    "11_fft": {
      suite: "st",
      desc: "In-place radix-2 Cooley-Tukey 1D FFT (N = 262,144, 12 passes)."
    },
    "12_raytrace": {
      suite: "st",
      desc: "512 x 512 3D sphere + checkerboard plane ray tracer (shadow rays, 4 reflection bounces)."
    },
    "13_lz77": {
      suite: "st",
      desc: "Hash-table LZ77 compression + round-trip decompression and FNV-1a check over 16 MiB."
    },
    "14_blake3": {
      suite: "st",
      desc: "Pure-language streaming BLAKE3 Merkle-tree hashing over 128 MiB."
    },
    "15_regex_nfa": {
      suite: "st",
      desc: "29-state Thompson NFA bytecode VM across 400,000 64-byte lines."
    },
    "16_mt_mandelbrot": {
      suite: "mt",
      desc: "16-thread row-striped 4096 x 4096 Mandelbrot fractal (max_iter = 256)."
    },
    "17_mt_matmul": {
      suite: "mt",
      desc: "16-thread dense 1024 x 1024 f64 matrix multiplication (64-row blocks)."
    },
    "18_mt_raytrace": {
      suite: "mt",
      desc: "16-thread 1024 x 1024 3D ray tracer with 4x4 subpixel sampling (4 bounces)."
    },
    "19_mt_blake3": {
      suite: "mt",
      desc: "16-thread parallel BLAKE3 hashing across 64 chunks (256 MiB total)."
    },
    "20_mt_binary_trees": {
      suite: "mt",
      desc: "16-thread parallel binary tree allocation churn up to depth 16 (2 rounds; GC vs manual/RAII)."
    }
  };

  function sampleSd(arr) {
    if (!arr || arr.length < 2) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    const mean = sum / arr.length;
    let sq = 0;
    for (let i = 0; i < arr.length; i++) {
      const d = arr[i] - mean;
      sq += d * d;
    }
    return Math.sqrt(sq / (arr.length - 1));
  }

  function buildV051Benchmarks(rawRows) {
    return rawRows.map(function (r) {
      const meta = WORKLOAD_META[r.id];
      const ms = {};
      const stats = {};
      Object.keys(r.timings).forEach(function (lid) {
        const t = r.timings[lid];
        ms[lid] = t.median;
        stats[lid] = {
          median: t.median,
          min: t.min,
          max: t.max,
          samples: t.samples,
          sd: sampleSd(t.samples)
        };
      });
      return {
        id: r.id,
        suite: meta.suite,
        desc: meta.desc,
        ms: ms,
        stats: stats,
        hSd: stats.h.sd,
        hRange: [stats.h.min, stats.h.max],
        checksum: r.checksum
      };
    });
  }

  // Exact verified hlc 0.5.1 benchmark run (Linux x86_64, AMD Ryzen 9 7950X, mode=cold, warmup=1, runs=5, 20/20 parity)
  const RT_LANGS_051 = [
    { id: "h", name: "H", label: "H (hlc 0.5.1)", color: "#c91843", isH: true },
    { id: "c", name: "C", label: "C (gcc 14.2.0)", color: "#3b82f6" },
    { id: "aln", name: "Alien", label: "Alien (alien)", color: "#65a30d" },
    { id: "swt", name: "Sweat", label: "Sweat (1.1.2)", color: "#84cc16" }
  ];

  const RT_BENCHMARKS_051 = buildV051Benchmarks([
    {
      id: "01_sieve",
      checksum: "RESULT=5761455:17422162",
      timings: {
        c: { median: 89.793, min: 87.39, max: 92.753, samples: [87.39, 89.793, 91.396, 88.691, 92.753] },
        h: { median: 72.259, min: 71.73, max: 75.618, samples: [75.618, 71.73, 72.724, 71.989, 72.259] },
        aln: { median: 120.763, min: 116.633, max: 122.486, samples: [120.763, 116.633, 121.155, 117.238, 122.486] },
        swt: { median: 167.354, min: 165.505, max: 178.845, samples: [167.354, 178.845, 172.122, 165.953, 165.505] }
      }
    },
    {
      id: "02_nbody",
      checksum: "RESULT=-169031665",
      timings: {
        c: { median: 784.204, min: 779.628, max: 784.936, samples: [784.383, 784.204, 784.936, 782.009, 779.628] },
        h: { median: 775.466, min: 771.023, max: 780.698, samples: [775.466, 771.023, 780.698, 775.448, 778.292] },
        aln: { median: 520.722, min: 513.755, max: 526.877, samples: [523.229, 520.722, 520.274, 526.877, 513.755] },
        swt: { median: 2256.71, min: 2241.277, max: 2287.375, samples: [2241.277, 2287.375, 2256.71, 2255.666, 2279.967] }
      }
    },
    {
      id: "03_matmul",
      checksum: "RESULT=26242188:15750000",
      timings: {
        c: { median: 19.58, min: 18.497, max: 20.523, samples: [19.531, 20.523, 19.682, 18.497, 19.58] },
        h: { median: 20.807, min: 19.722, max: 21.568, samples: [19.722, 21.568, 19.889, 20.807, 21.148] },
        aln: { median: 15.136, min: 14.722, max: 16.007, samples: [16.007, 14.722, 15.136, 15.091, 15.367] },
        swt: { median: 190.651, min: 189.591, max: 199.566, samples: [199.566, 190.651, 190.225, 195.975, 189.591] }
      }
    },
    {
      id: "04_mandelbrot",
      checksum: "RESULT=1594960:14681621457362101993",
      timings: {
        c: { median: 782.084, min: 781.021, max: 795.929, samples: [795.929, 781.139, 781.021, 782.084, 783.265] },
        h: { median: 830.41, min: 829.738, max: 831.458, samples: [829.738, 831.458, 831.207, 830.41, 830.319] },
        aln: { median: 756.921, min: 754.075, max: 759.289, samples: [754.075, 756.921, 759.06, 759.289, 756.09] },
        swt: { median: 1149.798, min: 1148.279, max: 1154.447, samples: [1151.683, 1148.578, 1148.279, 1149.798, 1154.447] }
      }
    },
    {
      id: "05_quicksort",
      checksum: "RESULT=1:19606741146561:9231308693830019223:18446737634249660920",
      timings: {
        c: { median: 91.479, min: 90.174, max: 92.176, samples: [91.479, 92.176, 90.174, 90.408, 91.795] },
        h: { median: 90.584, min: 89.976, max: 91.405, samples: [90.933, 89.976, 90.502, 91.405, 90.584] },
        aln: { median: 221.956, min: 217.962, max: 229.019, samples: [221.956, 217.962, 229.019, 222.147, 221.115] },
        swt: { median: 169.628, min: 168.335, max: 170.868, samples: [168.335, 169.628, 170.614, 168.762, 170.868] }
      }
    },
    {
      id: "06_sha256",
      checksum: "RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53",
      timings: {
        c: { median: 288.807, min: 286.962, max: 295.862, samples: [289.176, 287.971, 295.862, 286.962, 288.807] },
        h: { median: 336.893, min: 336.8, max: 345.369, samples: [336.893, 337.217, 345.369, 336.8, 336.887] },
        aln: { median: 1120.983, min: 1115.12, max: 1127.785, samples: [1127.785, 1118.976, 1120.983, 1115.12, 1124.956] },
        swt: { median: 908.629, min: 905.791, max: 914.28, samples: [906.323, 914.28, 908.629, 905.791, 910.876] }
      }
    },
    {
      id: "07_hashmap",
      checksum: "RESULT=1500000:1500000:5625008250000",
      timings: {
        c: { median: 139.015, min: 137.028, max: 150.905, samples: [137.4, 139.015, 150.905, 139.374, 137.028] },
        h: { median: 137.298, min: 133.879, max: 149.517, samples: [136.165, 137.813, 149.517, 133.879, 137.298] },
        aln: { median: 527.335, min: 517.361, max: 543.456, samples: [527.335, 522.868, 543.456, 517.361, 529.882] },
        swt: { median: 284.986, min: 277.567, max: 312.944, samples: [281.623, 277.567, 284.986, 300.208, 312.944] }
      }
    },
    {
      id: "08_binary_trees",
      checksum: "RESULT=262143:14592688:131071",
      timings: {
        c: { median: 142.383, min: 138.817, max: 153.457, samples: [138.817, 142.383, 141.643, 153.457, 147.291] },
        h: { median: 96.071, min: 91.354, max: 119.314, samples: [91.354, 93.463, 119.314, 97.453, 96.071] },
        aln: { median: 46.792, min: 41.995, max: 55.211, samples: [55.211, 46.792, 41.995, 43.168, 47.498] },
        swt: { median: 418.867, min: 410.709, max: 423.079, samples: [414.618, 410.709, 420.852, 423.079, 418.867] }
      }
    },
    {
      id: "09_json_parse",
      checksum: "RESULT=200000:3250000:4999950000:4999950000:66666",
      timings: {
        c: { median: 10.283, min: 9.817, max: 12.215, samples: [9.817, 12.215, 10.142, 10.283, 10.363] },
        h: { median: 9.047, min: 8.7, max: 9.6, samples: [8.73, 9.299, 9.047, 8.7, 9.6] },
        aln: { median: 31.021, min: 28.883, max: 34.946, samples: [30.357, 34.383, 28.883, 34.946, 31.021] },
        swt: { median: 41.502, min: 40.905, max: 42.565, samples: [41.502, 42.565, 41.993, 40.905, 41.121] }
      }
    },
    {
      id: "10_dijkstra",
      checksum: "RESULT=1301433947 4191",
      timings: {
        c: { median: 118.816, min: 113.167, max: 124.939, samples: [113.167, 118.816, 115.302, 122.422, 124.939] },
        h: { median: 126.202, min: 117.48, max: 130.189, samples: [130.189, 117.48, 127.418, 126.202, 124.374] },
        aln: { median: 126.087, min: 122.461, max: 144.082, samples: [124.435, 122.461, 126.087, 126.812, 144.082] },
        swt: { median: 262.605, min: 255.215, max: 277.493, samples: [266.367, 257.364, 277.493, 255.215, 262.605] }
      }
    },
    {
      id: "11_fft",
      checksum: "RESULT=3998720:789757",
      timings: {
        c: { median: 81.791, min: 80.443, max: 84.77, samples: [84.77, 81.896, 80.842, 80.443, 81.791] },
        h: { median: 74.463, min: 69.072, max: 75.871, samples: [75.823, 74.463, 70.682, 75.871, 69.072] },
        aln: { median: 69.316, min: 62.655, max: 71.806, samples: [71.806, 69.718, 63.093, 69.316, 62.655] },
        swt: { median: 146.101, min: 144.21, max: 155.919, samples: [152.315, 144.21, 146.101, 145.833, 155.919] }
      }
    },
    {
      id: "12_raytrace",
      checksum: "RESULT=9817260:12124669:15460613",
      timings: {
        c: { median: 16.663, min: 16.199, max: 17.581, samples: [16.199, 16.663, 16.643, 17.1, 17.581] },
        h: { median: 16.753, min: 16.191, max: 16.953, samples: [16.47, 16.953, 16.191, 16.868, 16.753] },
        aln: { median: 27.731, min: 27.241, max: 29.489, samples: [27.383, 29.489, 27.241, 28.375, 27.731] },
        swt: { median: 74.731, min: 72.866, max: 75.353, samples: [75.353, 72.866, 75.15, 72.924, 74.731] }
      }
    },
    {
      id: "13_lz77",
      checksum: "RESULT=1843973:6235489784869813101",
      timings: {
        c: { median: 33.416, min: 33.084, max: 35.406, samples: [33.339, 33.416, 33.084, 35.406, 34.135] },
        h: { median: 34.452, min: 33.713, max: 36.765, samples: [34.452, 36.765, 33.713, 33.983, 35.642] },
        aln: { median: 62.944, min: 58.704, max: 66.593, samples: [65.567, 66.593, 58.704, 60.606, 62.944] },
        swt: { median: 149.607, min: 146.367, max: 150.844, samples: [147.081, 150.844, 149.607, 146.367, 150.772] }
      }
    },
    {
      id: "14_blake3",
      checksum: "RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7",
      timings: {
        c: { median: 131.004, min: 128.549, max: 136.581, samples: [131.004, 128.549, 131.386, 129.114, 136.581] },
        h: { median: 142.689, min: 140.338, max: 147.045, samples: [140.408, 147.045, 142.689, 144.049, 140.338] },
        aln: { median: 579.971, min: 577.952, max: 583.408, samples: [577.952, 579.971, 581.452, 583.408, 579.602] },
        swt: { median: 396.04, min: 386.328, max: 398.386, samples: [390.882, 398.386, 396.04, 386.328, 396.301] }
      }
    },
    {
      id: "15_regex_nfa",
      checksum: "RESULT=99806:12534607399846086761",
      timings: {
        c: { median: 390.285, min: 389.726, max: 394.936, samples: [389.865, 392.407, 394.936, 390.285, 389.726] },
        h: { median: 316.85, min: 315.531, max: 322.156, samples: [320.953, 322.156, 316.701, 316.85, 315.531] },
        aln: { median: 813.365, min: 807.638, max: 832.873, samples: [817.201, 807.96, 807.638, 832.873, 813.365] },
        swt: { median: 919.451, min: 911.026, max: 931.821, samples: [919.392, 931.821, 911.026, 923.561, 919.451] }
      }
    },
    {
      id: "16_mt_mandelbrot",
      checksum: "RESULT=6380124:1738002543:16431120539883852268",
      timings: {
        c: { median: 211.913, min: 211.451, max: 213.549, samples: [213.549, 211.913, 211.451, 211.585, 211.986] },
        h: { median: 224.114, min: 222.902, max: 225.197, samples: [224.114, 222.902, 225.197, 224.186, 223.66] },
        aln: { median: 215.613, min: 214.13, max: 217.482, samples: [214.219, 215.613, 217.379, 214.13, 217.482] },
        swt: { median: 579.577, min: 577.339, max: 580.512, samples: [577.339, 579.836, 579.577, 580.512, 578.383] }
      }
    },
    {
      id: "17_mt_matmul",
      checksum: "RESULT=2000000:148533203",
      timings: {
        c: { median: 21.795, min: 20.352, max: 22.671, samples: [21.51, 20.352, 21.795, 22.671, 22.191] },
        h: { median: 20.542, min: 20.06, max: 22.002, samples: [20.728, 22.002, 20.524, 20.06, 20.542] },
        aln: { median: 23.077, min: 20.771, max: 24.323, samples: [23.077, 20.771, 23.49, 21.953, 24.323] },
        swt: { median: 149.529, min: 145.217, max: 154.15, samples: [145.217, 145.341, 149.529, 154.15, 152.626] }
      }
    },
    {
      id: "18_mt_raytrace",
      checksum: "RESULT=39265129:48494499:61838188",
      timings: {
        c: { median: 89.776, min: 78.29, max: 91.963, samples: [91.963, 78.891, 91.309, 89.776, 78.29] },
        h: { median: 78.954, min: 74.771, max: 84.41, samples: [74.771, 76.989, 83.194, 84.41, 78.954] },
        aln: { median: 301.851, min: 295.524, max: 307.203, samples: [307.203, 300.24, 295.524, 301.851, 303.149] },
        swt: { median: 368.691, min: 360.93, max: 380.322, samples: [380.322, 366.411, 368.691, 360.93, 372.488] }
      }
    },
    {
      id: "19_mt_blake3",
      checksum: "RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230",
      timings: {
        c: { median: 27.546, min: 26.387, max: 29.842, samples: [26.387, 26.726, 27.546, 28.856, 29.842] },
        h: { median: 31.47, min: 30.94, max: 31.853, samples: [31.327, 30.94, 31.564, 31.47, 31.853] },
        aln: { median: 105.901, min: 100.008, max: 116.671, samples: [116.671, 104.116, 111.891, 100.008, 105.901] },
        swt: { median: 79.622, min: 70.696, max: 83.926, samples: [83.926, 80.0, 70.696, 79.622, 74.457] }
      }
    },
    {
      id: "20_mt_binary_trees",
      checksum: "RESULT=262143:29185376:131071",
      timings: {
        c: { median: 58.649, min: 54.711, max: 61.433, samples: [61.433, 59.963, 58.649, 54.711, 55.693] },
        h: { median: 95.208, min: 74.878, max: 108.705, samples: [104.953, 108.705, 84.542, 95.208, 74.878] },
        aln: { median: 31.523, min: 30.157, max: 34.801, samples: [34.801, 30.157, 31.406, 32.046, 31.523] },
        swt: { median: 3858.098, min: 3800.761, max: 4038.907, samples: [3847.785, 4038.907, 3800.761, 3913.4, 3858.098] }
      }
    }
  ]);

  // Exact 5-sample interleaved medians (ms) from BENCHMARKS.md (hlc 0.5.0 ce653bf, 11-language full suite)
  const RT_LANGS_050 = [
    { id: "h", name: "H", label: "H (hlc 0.5.0)", color: "#c91843", isH: true },
    { id: "c", name: "C", label: "C (gcc)", color: "#3b82f6" },
    { id: "zig", name: "Zig", label: "Zig (zig)", color: "#f59e0b" },
    { id: "rs", name: "Rust", label: "Rust (rustc)", color: "#ea580c" },
    { id: "d", name: "D", label: "D (ldc2)", color: "#dc2626" },
    { id: "v", name: "V", label: "V (v -prod)", color: "#6366f1" },
    { id: "go", name: "Go", label: "Go (go)", color: "#0d9488" },
    { id: "aln", name: "Alien", label: "Alien (alien)", color: "#65a30d" },
    { id: "cs", name: "C#", label: "C# (.NET)", color: "#9333ea" },
    { id: "metl", name: "Metal", label: "Metal (metal)", color: "#d946ef" },
    { id: "swt", name: "Sweat", label: "Sweat (sweat)", color: "#84cc16" }
  ];

  const RT_BENCHMARKS_050 = [
    {
      id: "01_sieve", suite: "st",
      desc: WORKLOAD_META["01_sieve"].desc,
      ms: { c: 86.69, zig: 72.35, rs: 66.98, d: 68.48, v: 84.71, go: 108.55, cs: 124.13, aln: 111.45, metl: 210.23, swt: 160.08, h: 68.28 },
      hSd: 3.45, hP95: 74.23, hCc: 38.7, hKb: 120.1,
      hRange: [66.93, 74.70], checksum: "RESULT=5761455:17422162"
    },
    {
      id: "02_nbody", suite: "st",
      desc: WORKLOAD_META["02_nbody"].desc,
      ms: { c: 761.78, zig: 846.36, rs: 877.46, d: 754.78, v: 3224.95, go: 1912.39, cs: 1036.07, aln: 504.88, metl: 5773.61, swt: 2145.39, h: 754.03 },
      hSd: 0.93, hP95: 754.36, hCc: 52.5, hKb: 120.1,
      hRange: [752.39, 754.37], checksum: "RESULT=-169031665"
    },
    {
      id: "03_matmul", suite: "st",
      desc: WORKLOAD_META["03_matmul"].desc,
      ms: { c: 18.16, zig: 27.44, rs: 19.09, d: 19.69, v: 18.04, go: 54.48, cs: 56.55, aln: 14.58, metl: 254.62, swt: 182.37, h: 18.83 },
      hSd: 0.42, hP95: 18.96, hCc: 43.3, hKb: 120.1,
      hRange: [17.96, 18.98], checksum: "RESULT=26242188:15750000"
    },
    {
      id: "04_mandelbrot", suite: "st",
      desc: WORKLOAD_META["04_mandelbrot"].desc,
      ms: { c: 772.12, zig: 773.55, rs: 819.91, d: 821.59, v: 772.72, go: 775.52, cs: 841.19, aln: 744.85, metl: 3538.57, swt: 1132.56, h: 821.74 },
      hSd: 0.69, hP95: 822.92, hCc: 41.0, hKb: 120.1,
      hRange: [821.34, 823.03], checksum: "RESULT=1594960:14681621457362101993"
    },
    {
      id: "05_quicksort", suite: "st",
      desc: WORKLOAD_META["05_quicksort"].desc,
      ms: { c: 89.03, zig: 88.63, rs: 90.07, d: 88.32, v: 90.93, go: 91.70, cs: 148.33, aln: 216.87, metl: 117.50, swt: 164.79, h: 89.08 },
      hSd: 0.60, hP95: 89.74, hCc: 48.5, hKb: 120.1,
      hRange: [88.43, 89.77], checksum: "RESULT=1:19606741146561:9231308693830019223:18446737634249660920"
    },
    {
      id: "06_sha256", suite: "st",
      desc: WORKLOAD_META["06_sha256"].desc,
      ms: { c: 280.23, zig: 398.02, rs: 316.05, d: 333.68, v: 297.66, go: 332.45, cs: 401.18, aln: 1085.37, metl: 4247.10, swt: 877.05, h: 331.45 },
      hSd: 1.90, hP95: 333.60, hCc: 74.3, hKb: 120.1,
      hRange: [329.30, 333.83], checksum: "RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53"
    },
    {
      id: "07_hashmap", suite: "st",
      desc: WORKLOAD_META["07_hashmap"].desc,
      ms: { c: 119.68, zig: 112.63, rs: 125.46, d: 113.47, v: 112.50, go: 131.36, cs: 151.03, aln: 432.93, metl: 219.79, swt: 233.70, h: 116.91 },
      hSd: 1.16, hP95: 117.85, hCc: 54.5, hKb: 120.1,
      hRange: [115.05, 118.03], checksum: "RESULT=1500000:1500000:5625008250000"
    },
    {
      id: "08_binary_trees", suite: "st",
      desc: WORKLOAD_META["08_binary_trees"].desc,
      ms: { c: 136.13, zig: 104.90, rs: 159.06, d: 288.36, v: 134.64, go: 229.52, cs: 167.90, aln: 44.86, metl: 94.76, swt: 401.39, h: 84.28 },
      hSd: 1.30, hP95: 84.84, hCc: 37.6, hKb: 120.1,
      hRange: [81.61, 84.93], checksum: "RESULT=262143:14592688:131071"
    },
    {
      id: "09_json_parse", suite: "st",
      desc: WORKLOAD_META["09_json_parse"].desc,
      ms: { c: 9.63, zig: 8.95, rs: 10.00, d: 9.37, v: 9.14, go: 12.57, cs: 103.45, aln: 28.76, metl: 28.99, swt: 41.21, h: 9.30 },
      hSd: 0.49, hP95: 9.78, hCc: 83.0, hKb: 124.1,
      hRange: [8.71, 9.88], checksum: "RESULT=200000:3250000:4999950000:4999950000:66666"
    },
    {
      id: "10_dijkstra", suite: "st",
      desc: WORKLOAD_META["10_dijkstra"].desc,
      ms: { c: 87.94, zig: 85.94, rs: 90.99, d: 88.74, v: 259.55, go: 113.44, cs: 143.33, aln: 98.02, metl: 147.46, swt: 205.41, h: 94.42 },
      hSd: 4.36, hP95: 98.42, hCc: 53.9, hKb: 120.1,
      hRange: [88.70, 99.40], checksum: "RESULT=1301433947 4191"
    },
    {
      id: "11_fft", suite: "st",
      desc: WORKLOAD_META["11_fft"].desc,
      ms: { c: 79.47, zig: 77.19, rs: 71.69, d: 71.25, v: 76.42, go: 90.17, cs: 103.76, aln: 61.23, metl: 365.11, swt: 135.79, h: 71.92 },
      hSd: 1.01, hP95: 72.78, hCc: 41.5, hKb: 120.2,
      hRange: [70.43, 72.92], checksum: "RESULT=3998720:789757"
    },
    {
      id: "12_raytrace", suite: "st",
      desc: WORKLOAD_META["12_raytrace"].desc,
      ms: { c: 16.76, zig: 13.50, rs: 15.33, d: 21.07, v: 22.68, go: 20.00, cs: 196.16, aln: 26.45, metl: 94.11, swt: 70.34, h: 16.05 },
      hSd: 0.22, hP95: 16.42, hCc: 72.3, hKb: 128.2,
      hRange: [15.93, 16.46], checksum: "RESULT=9817260:12124669:15460613"
    },
    {
      id: "13_lz77", suite: "st",
      desc: WORKLOAD_META["13_lz77"].desc,
      ms: { c: 32.96, zig: 43.78, rs: 34.78, d: 34.67, v: 46.70, go: 46.07, cs: 77.79, aln: 58.30, metl: 88.73, swt: 145.79, h: 33.72 },
      hSd: 0.21, hP95: 33.86, hCc: 65.2, hKb: 120.1,
      hRange: [33.32, 33.89], checksum: "RESULT=1843973:6235489784869813101"
    },
    {
      id: "14_blake3", suite: "st",
      desc: WORKLOAD_META["14_blake3"].desc,
      ms: { c: 125.90, zig: 128.50, rs: 153.23, d: 144.23, v: 129.66, go: 378.71, cs: 1274.80, aln: 562.18, metl: 1820.57, swt: 376.12, h: 141.01 },
      hSd: 3.24, hP95: 143.43, hCc: 78.2, hKb: 124.2,
      hRange: [136.54, 143.66], checksum: "RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7"
    },
    {
      id: "15_regex_nfa", suite: "st",
      desc: WORKLOAD_META["15_regex_nfa"].desc,
      ms: { c: 383.31, zig: 397.49, rs: 371.76, d: 248.18, v: 386.12, go: 430.39, cs: 430.77, aln: 789.89, metl: 414.38, swt: 888.99, h: 308.59 },
      hSd: 2.14, hP95: 312.33, hCc: 69.4, hKb: 124.1,
      hRange: [307.37, 312.92], checksum: "RESULT=99806:12534607399846086761"
    },
    {
      id: "16_mt_mandelbrot", suite: "mt",
      desc: WORKLOAD_META["16_mt_mandelbrot"].desc,
      ms: { c: 206.67, zig: 207.44, rs: 223.34, d: 222.55, v: 207.80, go: 211.71, cs: 244.20, aln: 205.70, metl: 943.94, swt: 566.49, h: 220.07 },
      hSd: 0.73, hP95: 221.23, hCc: 55.5, hKb: 120.2,
      hRange: [219.75, 221.26], checksum: "RESULT=6380124:1738002543:16431120539883852268"
    },
    {
      id: "17_mt_matmul", suite: "mt",
      desc: WORKLOAD_META["17_mt_matmul"].desc,
      ms: { c: 17.54, zig: 18.15, rs: 17.65, d: 18.85, v: 18.19, go: 26.59, cs: 75.18, aln: 23.23, metl: 147.16, swt: 133.57, h: 14.92 },
      hSd: 2.22, hP95: 18.99, hCc: 61.0, hKb: 124.2,
      hRange: [14.41, 19.80], checksum: "RESULT=2000000:148533203"
    },
    {
      id: "18_mt_raytrace", suite: "mt",
      desc: WORKLOAD_META["18_mt_raytrace"].desc,
      ms: { c: 69.60, zig: 57.64, rs: 64.60, d: 83.53, v: 102.15, go: 92.54, cs: 278.01, aln: 265.69, metl: 435.55, swt: 319.89, h: 74.86 },
      hSd: 6.15, hP95: 79.55, hCc: 97.6, hKb: 128.3,
      hRange: [64.71, 80.64], checksum: "RESULT=39265129:48494499:61838188"
    },
    {
      id: "19_mt_blake3", suite: "mt",
      desc: WORKLOAD_META["19_mt_blake3"].desc,
      ms: { c: 21.31, zig: 20.83, rs: 28.32, d: 24.33, v: 20.11, go: 68.77, cs: 213.94, aln: 94.51, metl: 273.73, swt: 57.93, h: 23.66 },
      hSd: 1.34, hP95: 25.96, hCc: 96.4, hKb: 128.3,
      hRange: [23.40, 26.53], checksum: "RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230"
    },
    {
      id: "20_mt_binary_trees", suite: "mt",
      desc: WORKLOAD_META["20_mt_binary_trees"].desc,
      ms: { c: 50.85, zig: 32.37, rs: 56.95, d: 3322.59, v: 308.88, go: 106.40, cs: 384.41, aln: 28.94, metl: 28.44, swt: 3600.06, h: 75.72 },
      hSd: 9.75, hP95: 88.48, hCc: 53.2, hKb: 120.2,
      hRange: [64.27, 90.02], checksum: "RESULT=262143:29185376:131071"
    }
  ];

  const RT_DATASETS = {
    "0.5.1": {
      id: "0.5.1",
      shortTitle: "hlc 0.5.1 (Latest — vs C, Alien, Sweat)",
      metaBadge: "Linux x86_64 · Ryzen 9 7950X · cold · 1 warmup · 5 runs · 20/20 parity",
      parityLabel: "4 / 4 exact",
      runsSub: "5 cold runs (1 warmup)",
      langs: RT_LANGS_051,
      benchmarks: RT_BENCHMARKS_051,
      footnoteHtml:
        'Measured on Linux <code>x86_64</code> (<code>AMD Ryzen 9 7950X 16-Core Processor</code>) in <code>cold</code> mode (<code>warmup 1</code>, <code>runs 5</code>, <code>20/20</code> exact output parity) with <code>hlc 0.5.1</code>, <code>gcc (Debian 14.2.0-19) 14.2.0</code>, <code>Alien</code>, and <code>sweat 1.1.2</code>. Every workload stores all 5 raw sample timings, min/median/max, and sample standard deviation. Alien emits AVX2/FMA3 by default while H, C, and Sweat target baseline <code>x86_64</code>; on <code>08_binary_trees</code> and <code>20_mt_binary_trees</code>, C and Sweat use manual allocation versus GC in H and Alien. Full benchmark source in <a href="https://github.com/hlangdev/hbench">hbench</a>.'
    },
    "0.5.0": {
      id: "0.5.0",
      shortTitle: "hlc 0.5.0 (11-Language Full Suite)",
      metaBadge: "Linux x86_64 · Ryzen 9 7950X · interleaved · 1 warmup · 5 runs · 20/20 parity",
      parityLabel: "11 / 11 exact",
      runsSub: "5 interleaved runs (1 warmup)",
      langs: RT_LANGS_050,
      benchmarks: RT_BENCHMARKS_050,
      footnoteHtml:
        'Measured on Linux <code>7.3.4+deb13-amd64</code> <code>x86_64</code> (<code>AMD Ryzen 9 7950X 16-Core Processor</code>) via <code>hlbench all --langs c,zig,rs,d,v,go,cs,h,aln,metl,swt --interleave --warmup 1 --runs 5 --compile-time --binary-size</code> (5 interleaved samples, 1 warmup, <code>20/20</code> exact parity) with <code>gcc 14.2.0</code>, <code>zig 0.17.1</code>, <code>rustc 1.100.1</code>, <code>LDC 1.43.0</code>, <code>V 0.5.3</code>, <code>go 1.27.5</code>, <code>.NET 10.0.405</code>, <code>alien bdce9247</code>, <code>metal x86_64</code>, <code>sweat 1.1.2</code>, and <code>hlc 0.5.0 -O3</code> (<code>ce653bf</code>, post-GC-tuning). Wall-clock timing includes startup (affecting C# JIT on short kernels); Alien emits AVX2/FMA3 by default while the others target baseline <code>x86_64</code>; on <code>08_binary_trees</code> and <code>20_mt_binary_trees</code>, Metal uses static arenas/free-lists and C/Zig/Rust/Sweat use manual/RAII allocation versus GC in H/Alien/D/V/Go/C#. Full details in <a href="https://github.com/hlangdev/h-lang/blob/main/BENCHMARKS.md">BENCHMARKS.md</a>.'
    }
  };

  // Exact compile-time scaling sweeps from BENCHMARKS.md (hlc 0.4.0)
  const CT_COMPILERS = [
    { id: "h", label: "H (hlc)", color: "#c91843", isH: true },
    { id: "clang", label: "C (clang)", color: "#0ea5e9" },
    { id: "go", label: "Go (go)", color: "#0d9488" },
    { id: "c", label: "C (gcc)", color: "#3b82f6" },
    { id: "rs", label: "Rust (rustc)", color: "#ea580c" },
    { id: "h_c", label: "H (--backend c)", color: "#9f1239", dashed: true },
    { id: "v", label: "V (v -nocache)", color: "#6366f1" }
  ];

  const CT_SCALES = [
    { id: "200", label: "200 LOC", units: 10 },
    { id: "1k", label: "1k LOC", units: 50 },
    { id: "2.5k", label: "2.5k LOC", units: 125 },
    { id: "5k", label: "5k LOC", units: 250 },
    { id: "10k", label: "10k LOC", units: 500 },
    { id: "20k", label: "20k LOC", units: 1000 }
  ];

  const CT_DATA = {
    debug: {
      title: "Debug (-O0)",
      rows: [
        { c: 28.7, clang: 39.0, v: 284.0, go: 92.6, rs: 46.1, h: 29.8, h_c: 59.4, hLocS: "7,748 LOC/s" },
        { c: 49.7, clang: 44.3, v: 305.7, go: 99.7, rs: 68.2, h: 37.5, h_c: 96.8, hLocS: "29,625 LOC/s" },
        { c: 86.8, clang: 56.9, v: 345.0, go: 109.8, rs: 102.1, h: 54.4, h_c: 170.3, hLocS: "50,742 LOC/s" },
        { c: 151.0, clang: 72.0, v: 420.0, go: 129.3, rs: 155.4, h: 84.2, h_c: 304.7, hLocS: "65,446 LOC/s" },
        { c: 271.5, clang: 107.9, v: 571.8, go: 165.5, rs: 269.1, h: 159.2, h_c: 585.9, hLocS: "69,153 LOC/s" },
        { c: 516.6, clang: 178.7, v: 868.8, go: 243.2, rs: 489.4, h: 332.2, h_c: 1167.5, hLocS: "66,252 LOC/s" }
      ]
    },
    release: {
      title: "Release (-O3)",
      rows: [
        { c: 53.5, clang: 57.0, v: 931.5, go: 94.8, rs: 81.4, h: 49.0, h_c: 80.1, hLocS: "4,710 LOC/s" },
        { c: 169.4, clang: 128.7, v: 1077.6, go: 106.0, rs: 183.8, h: 131.1, h_c: 204.4, hLocS: "8,474 LOC/s" },
        { c: 391.5, clang: 276.8, v: 1387.7, go: 129.9, rs: 398.5, h: 265.4, h_c: 447.9, hLocS: "10,403 LOC/s" },
        { c: 894.5, clang: 589.1, v: 1950.7, go: 178.6, rs: 858.8, h: 573.8, h_c: 994.8, hLocS: "9,604 LOC/s" },
        { c: 1804.7, clang: 1365.6, v: 3045.8, go: 296.6, rs: 2313.1, h: 1424.1, h_c: 2019.5, hLocS: "7,731 LOC/s" },
        { c: 3762.0, clang: 3933.8, v: 5360.0, go: 255.6, rs: 7769.9, h: 4178.0, h_c: 4233.8, hLocS: "5,268 LOC/s" }
      ]
    }
  };

  // Exact Levenshtein distance matrices from hbench (20 benchmarks x 8 languages)
  const LV_LANGS = [
    { id: "c", name: "C", color: "#3b82f6" },
    { id: "c3", name: "C3", color: "#0ea5e9" },
    { id: "rs", name: "Rust", color: "#ea580c" },
    { id: "d", name: "D", color: "#dc2626" },
    { id: "v", name: "V", color: "#6366f1" },
    { id: "go", name: "Go", color: "#0d9488" },
    { id: "cs", name: "C#", color: "#9333ea" },
    { id: "h", name: "H", color: "#c91843", isH: true }
  ];

  const LV_MATRICES = {
    token: {
      label: "Token Levenshtein",
      mds: "2D MDS: 59.5% var · stress 0.400",
      mat: [
        [0, 0.223, 0.570, 0.268, 0.588, 0.537, 0.384, 0.691],
        [0.223, 0, 0.533, 0.279, 0.559, 0.512, 0.348, 0.687],
        [0.570, 0.533, 0, 0.577, 0.592, 0.566, 0.604, 0.689],
        [0.268, 0.279, 0.577, 0, 0.582, 0.523, 0.345, 0.689],
        [0.588, 0.559, 0.592, 0.582, 0, 0.465, 0.617, 0.617],
        [0.537, 0.512, 0.566, 0.523, 0.465, 0, 0.547, 0.675],
        [0.384, 0.348, 0.604, 0.345, 0.617, 0.547, 0, 0.715],
        [0.691, 0.687, 0.689, 0.689, 0.617, 0.675, 0.715, 0]
      ]
    },
    norm: {
      label: "Normalized Char Levenshtein",
      mds: "2D MDS: 57.3% var · stress 0.395",
      mat: [
        [0, 0.242, 0.509, 0.267, 0.500, 0.481, 0.376, 0.625],
        [0.242, 0, 0.472, 0.271, 0.469, 0.462, 0.358, 0.617],
        [0.509, 0.472, 0, 0.511, 0.480, 0.512, 0.546, 0.597],
        [0.267, 0.271, 0.511, 0, 0.494, 0.469, 0.345, 0.621],
        [0.500, 0.469, 0.480, 0.494, 0, 0.401, 0.514, 0.511],
        [0.481, 0.462, 0.512, 0.469, 0.401, 0, 0.487, 0.587],
        [0.376, 0.358, 0.546, 0.345, 0.514, 0.487, 0, 0.634],
        [0.625, 0.617, 0.597, 0.621, 0.511, 0.587, 0.634, 0]
      ]
    },
    raw: {
      label: "Raw Char Levenshtein",
      mds: "2D MDS: 60.5% var · stress 0.321",
      mat: [
        [0, 0.396, 0.463, 0.249, 0.602, 0.582, 0.418, 0.613],
        [0.396, 0, 0.602, 0.433, 0.486, 0.469, 0.553, 0.664],
        [0.463, 0.602, 0, 0.457, 0.595, 0.616, 0.510, 0.608],
        [0.249, 0.433, 0.457, 0, 0.600, 0.578, 0.387, 0.612],
        [0.602, 0.486, 0.595, 0.600, 0, 0.406, 0.653, 0.575],
        [0.582, 0.469, 0.616, 0.578, 0.406, 0, 0.643, 0.643],
        [0.418, 0.553, 0.510, 0.387, 0.653, 0.643, 0, 0.635],
        [0.613, 0.664, 0.608, 0.612, 0.575, 0.643, 0.635, 0]
      ]
    }
  };

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtMs(v) {
    if (v >= 1000) return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " ms";
    return v.toFixed(2) + " ms";
  }

  function fmtRelC(val, cVal) {
    if (!cVal) return "1.00x";
    return (val / cVal).toFixed(2) + "x";
  }

  function fmtRatio(val, base) {
    if (!base || !val) return "1.00x";
    if (Math.abs(val - base) / base < 0.005) return "1.00x";
    if (val < base) {
      return (base / val).toFixed(2) + "x faster";
    }
    return (val / base).toFixed(2) + "x slower";
  }

  function fmtCompactRatio(hVal, baseVal) {
    if (!baseVal) return { text: "1.00x", cls: "is-even" };
    if (Math.abs(hVal - baseVal) / baseVal < 0.005) return { text: "1.00x", cls: "is-even" };
    if (hVal < baseVal) return { text: (baseVal / hVal).toFixed(2) + "x", cls: "is-fast" };
    return { text: (hVal / baseVal).toFixed(2) + "x", cls: "is-slow" };
  }

  function geoMean(arr) {
    if (!arr.length) return 1;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += Math.log(arr[i]);
    return Math.exp(sum / arr.length);
  }

  function barPct(val, maxVal, isLog, isRelative) {
    if (maxVal <= 0) return 0;
    if (isLog) {
      const offset = isRelative ? 0.5 : 1;
      const floor = isRelative ? 0.05 : 1;
      const lo = Math.log10(Math.max(val, floor) + offset);
      const hi = Math.log10(Math.max(maxVal, floor) + offset);
      const minL = Math.log10(offset);
      return Math.max(4, Math.min(100, ((lo - minL) / Math.max(hi - minL, 0.01)) * 100));
    }
    return Math.max(2.5, Math.min(100, (val / maxVal) * 100));
  }

  function injectLabStyles() {
    if (document.getElementById("ib-lab-styles")) return;
    const style = document.createElement("style");
    style.id = "ib-lab-styles";
    style.textContent = [
      ".ib-dataset-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:10px 14px;margin-bottom:12px;background:var(--surface);border:1px solid var(--crimson-border);border-radius:var(--radius);box-shadow:0 2px 10px rgba(150,16,50,0.05);}",
      ".ib-dataset-left{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}",
      ".ib-dataset-meta{font-family:var(--mono);font-size:11.5px;color:var(--muted);}",
      ".ib-h2h{display:grid;grid-template-columns:auto minmax(180px,1fr) auto;align-items:center;gap:12px 18px;padding:12px 15px;margin-bottom:12px;background:linear-gradient(135deg,var(--crimson-soft) 0%,var(--surface) 58%);border:1px solid var(--crimson-border);border-radius:var(--radius);}",
      ".ib-h2h-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".ib-h2h-vs{font-family:var(--mono);font-size:12px;font-weight:700;padding:3px 8px;border-radius:6px;background:var(--crimson);color:#ffffff;letter-spacing:0.03em;}",
      ".ib-h2h-select{background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:7px;padding:4px 9px;font-family:var(--sans);font-size:12.5px;font-weight:600;cursor:pointer;}",
      ".ib-h2h-mid{display:flex;flex-direction:column;gap:5px;min-width:0;}",
      ".ib-h2h-stats{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;font-size:12.5px;}",
      ".ib-h2h-gm{font-family:var(--mono);font-size:15px;font-weight:700;color:var(--ink);}",
      ".ib-h2h-gm.is-fast{color:#047857;}",
      '[data-theme="dark"] .ib-h2h-gm.is-fast{color:#6ee7b7;}',
      ".ib-h2h-gm.is-slow{color:var(--crimson-deep);}",
      '[data-theme="dark"] .ib-h2h-gm.is-slow{color:#fda4af;}',
      ".ib-h2h-wtl-txt{font-family:var(--mono);font-size:12px;color:var(--muted);}",
      ".ib-wtl-bar{display:flex;height:7px;border-radius:999px;overflow:hidden;background:var(--line);gap:1px;}",
      ".ib-wtl-seg{height:100%;transition:width 260ms cubic-bezier(0.22,1,0.36,1);}",
      ".ib-wtl-win{background:#10b981;}",
      ".ib-wtl-tie{background:#94a3b8;}",
      ".ib-wtl-loss{background:var(--crimson);}",
      ".ib-h2h-best{display:inline-flex;flex-direction:column;align-items:flex-end;gap:2px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:8px;padding:6px 11px;cursor:pointer;text-align:right;transition:border-color 0.14s ease,transform 0.14s ease;}",
      ".ib-h2h-best:hover{border-color:var(--crimson);transform:translateY(-1px);}",
      ".ib-h2h-best-lbl{font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted);}",
      ".ib-h2h-best-val{font-family:var(--mono);font-size:12.5px;font-weight:700;color:var(--crimson-deep);}",
      '[data-theme="dark"] .ib-h2h-best-val{color:#ffd4df;}',
      ".ib-search-wrap{position:relative;margin-bottom:8px;}",
      ".ib-search-input{width:100%;padding:7px 28px 7px 10px;border-radius:7px;border:1px solid var(--line-strong);background:var(--surface-soft);color:var(--ink);font-family:var(--sans);font-size:12.5px;outline:none;transition:border-color 0.14s ease,box-shadow 0.14s ease;}",
      ".ib-search-input:focus{border-color:var(--crimson);box-shadow:0 0 0 2px var(--crimson-soft);}",
      ".ib-search-clear{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--muted);font-size:14px;line-height:1;padding:2px 5px;cursor:pointer;border-radius:4px;}",
      ".ib-search-clear:hover{color:var(--ink);background:var(--line);}",
      ".ib-empty{padding:18px 10px;text-align:center;font-size:12.5px;color:var(--muted);}",
      ".ib-bar-row{transition:border-color 0.14s ease,background 0.14s ease,transform 0.14s ease;}",
      ".ib-bar-row:hover{border-color:var(--line-strong);}",
      ".ib-bar-track{position:relative;}",
      ".ib-bar-fill{transition:width 320ms cubic-bezier(0.22,1,0.36,1);}",
      ".ib-ref-line{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--ink);opacity:0.42;pointer-events:none;z-index:2;}",
      ".ib-bar-sec{font-size:11.5px;color:var(--muted);font-weight:500;}",
      ".ib-detail-inspect{display:flex;flex-direction:column;gap:11px;width:100%;}",
      ".ib-range-box{background:var(--surface-soft);border:1px solid var(--line);border-radius:8px;padding:10px 12px;}",
      ".ib-range-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;font-size:11.5px;font-weight:700;color:var(--ink);}",
      ".ib-range-rows{display:flex;flex-direction:column;gap:8px;}",
      ".ib-range-row{display:grid;grid-template-columns:76px minmax(0,1fr) auto;align-items:center;gap:8px;font-size:11.5px;}",
      ".ib-range-lbl{font-weight:600;color:var(--ink);display:inline-flex;align-items:center;gap:5px;white-space:nowrap;}",
      ".ib-range-track{position:relative;height:14px;background:var(--surface);border:1px solid var(--line);border-radius:999px;}",
      ".ib-range-span{position:absolute;top:4px;height:4px;border-radius:999px;opacity:0.45;}",
      ".ib-range-med{position:absolute;top:1px;width:10px;height:10px;border-radius:50%;transform:translateX(-50%);border:2px solid var(--surface);box-shadow:0 0 0 1px rgba(0,0,0,0.18);}",
      ".ib-range-dot{position:absolute;top:3px;width:6px;height:6px;border-radius:50%;transform:translateX(-50%);opacity:0.75;}",
      ".ib-range-nums{font-family:var(--mono);font-size:11px;color:var(--muted);white-space:nowrap;}",
      ".ib-samples-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;}",
      ".ib-sample-card{background:var(--surface-soft);border:1px solid var(--line);border-radius:8px;padding:8px 10px;}",
      ".ib-sample-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;font-size:11.5px;font-weight:700;color:var(--ink);}",
      ".ib-sample-pills{display:flex;flex-wrap:wrap;gap:4px;}",
      ".ib-sample-pill{font-family:var(--mono);font-size:11px;padding:2px 6px;border-radius:5px;background:var(--surface);border:1px solid var(--line);color:var(--ink);}",
      ".ib-sample-pill.is-med{border-color:var(--crimson);background:var(--crimson-soft);color:var(--crimson-deep);font-weight:700;}",
      '[data-theme="dark"] .ib-sample-pill.is-med{color:#ffd4df;}',
      ".ib-checksum-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid var(--line);}",
      ".ib-copy-mini{border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);font-family:var(--mono);font-size:11px;padding:2px 8px;border-radius:5px;cursor:pointer;}",
      ".ib-copy-mini:hover{border-color:var(--crimson);color:var(--crimson);}",
      ".ib-table-filter-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:12px;color:var(--muted);}",
      ".ib-tooltip{position:fixed;z-index:9999;pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity 120ms ease,transform 120ms ease;background:var(--surface);color:var(--ink);border:1px solid var(--crimson-border);border-radius:9px;padding:9px 11px;box-shadow:0 10px 28px rgba(30,10,18,0.22);font-size:12px;max-width:270px;}",
      ".ib-tooltip.is-show{opacity:1;transform:translateY(0);}",
      ".ib-tt-title{display:flex;align-items:center;gap:6px;font-weight:700;margin-bottom:4px;font-size:12.5px;}",
      ".ib-tt-grid{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-family:var(--mono);font-size:11.5px;}",
      ".ib-tt-k{color:var(--muted);}",
      ".ib-tt-v{text-align:right;font-weight:600;}",
      "@media (max-width:780px){.ib-h2h{grid-template-columns:1fr;gap:10px;}.ib-h2h-best{align-items:flex-start;text-align:left;}.ib-range-row{grid-template-columns:64px minmax(0,1fr);}.ib-range-nums{grid-column:1 / -1;}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const benchSection = document.getElementById("benchmarks");
    if (!benchSection) return;

    injectLabStyles();

    // Floating interactive tooltip
    let tooltipEl = document.getElementById("ib-tooltip");
    if (!tooltipEl) {
      tooltipEl = document.createElement("div");
      tooltipEl.id = "ib-tooltip";
      tooltipEl.className = "ib-tooltip";
      tooltipEl.setAttribute("role", "tooltip");
      document.body.appendChild(tooltipEl);
    }

    function positionTooltip(ev) {
      const pad = 14;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = tooltipEl.getBoundingClientRect();
      let left = ev.clientX + pad;
      let top = ev.clientY + pad;
      if (left + rect.width > vw - 10) left = ev.clientX - rect.width - pad;
      if (top + rect.height > vh - 10) top = ev.clientY - rect.height - pad;
      tooltipEl.style.left = Math.max(8, left) + "px";
      tooltipEl.style.top = Math.max(8, top) + "px";
    }

    function bindTooltip(el, htmlFn) {
      el.addEventListener("mouseenter", function (ev) {
        tooltipEl.innerHTML = htmlFn();
        tooltipEl.classList.add("is-show");
        positionTooltip(ev);
      });
      el.addEventListener("mousemove", function (ev) {
        positionTooltip(ev);
      });
      el.addEventListener("mouseleave", function () {
        tooltipEl.classList.remove("is-show");
      });
    }

    function copyText(btn, text) {
      if (window.HDocsUtils && window.HDocsUtils.copyWithFlash) {
        window.HDocsUtils.copyWithFlash(btn, text);
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          const prev = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = prev; }, 1200);
        });
      }
    }

    // Top-level benchmark category tabs
    const panels = {
      runtime: document.getElementById("bench-runtime"),
      compile: document.getElementById("bench-compile"),
      similarity: document.getElementById("bench-similarity")
    };
    const topTabs = Array.from(document.querySelectorAll("#bench-tabs [data-bench]"));
    topTabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-bench");
        topTabs.forEach(function (t) { t.setAttribute("aria-selected", t === btn ? "true" : "false"); });
        Object.keys(panels).forEach(function (k) {
          if (panels[k]) panels[k].classList.toggle("is-active", k === key);
        });
      });
    });

    // Reproduce copy button
    const reproCopy = document.getElementById("bench-repro-copy");
    const reproCmd = document.getElementById("bench-repro-cmd");
    if (reproCopy && reproCmd) {
      reproCopy.addEventListener("click", function () {
        copyText(reproCopy, reproCmd.textContent);
      });
    }

    // ==================== 1. RUNTIME EXPLORER ====================
    const rtState = {
      datasetId: "0.5.1",
      suite: "all",
      baseline: "c",
      scale: "linear",
      metric: "raw", // "raw" | "relative"
      view: "chart",
      query: "",
      activeId: "08_binary_trees",
      enabled: new Set(RT_DATASETS["0.5.1"].langs.map(function (l) { return l.id; }))
    };

    const rtPanel = document.getElementById("bench-runtime");
    const rtToolbar = rtPanel ? rtPanel.querySelector(".ib-toolbar") : null;
    const rtLangBar = document.getElementById("rt-lang-toggles");
    const rtKpis = document.getElementById("rt-kpis");
    const rtList = document.getElementById("rt-workload-list");
    const rtBars = document.getElementById("rt-bars");
    const rtStability = document.getElementById("rt-stability");
    const rtTable = document.getElementById("rt-full-table");
    const rtChartView = document.getElementById("rt-chart-view");
    const rtTableView = document.getElementById("rt-table-view");
    const rtBaselineSel = document.getElementById("rt-baseline");
    const rtFineNote = rtPanel ? rtPanel.querySelector("p.fine") : null;

    // Inject Dataset Switcher above toolbar
    let rtDatasetBar = document.getElementById("rt-dataset-bar");
    if (rtPanel && rtToolbar && !rtDatasetBar) {
      rtDatasetBar = document.createElement("div");
      rtDatasetBar.id = "rt-dataset-bar";
      rtDatasetBar.className = "ib-dataset-bar";
      rtDatasetBar.innerHTML =
        '<div class="ib-dataset-left">' +
          '<span class="ib-label">Dataset</span>' +
          '<div class="ib-pills" id="rt-dataset-pills">' +
            '<button type="button" class="ib-pill is-active" data-dataset="0.5.1">' + RT_DATASETS["0.5.1"].shortTitle + "</button>" +
            '<button type="button" class="ib-pill" data-dataset="0.5.0">' + RT_DATASETS["0.5.0"].shortTitle + "</button>" +
          "</div>" +
        "</div>" +
        '<span class="ib-dataset-meta" id="rt-dataset-meta"></span>';
      rtPanel.insertBefore(rtDatasetBar, rtToolbar);
    }

    // Inject Metric mode toggle ("Relative to C (1.00x)" vs "Raw Time (ms)") into toolbar
    if (rtToolbar && !document.getElementById("rt-metric-pills")) {
      const metricGroup = document.createElement("div");
      metricGroup.className = "ib-group";
      metricGroup.innerHTML =
        '<span class="ib-label">Metric</span>' +
        '<div class="ib-pills" id="rt-metric-pills">' +
          '<button type="button" class="ib-pill is-active" data-metric="raw">Raw Time (ms)</button>' +
          '<button type="button" class="ib-pill" data-metric="relative">Relative to C (1.00x)</button>' +
        "</div>";
      rtToolbar.appendChild(metricGroup);
    }

    // Inject Head-to-Head Versus Bar above KPI row
    let rtH2H = document.getElementById("rt-h2h-bar");
    if (rtPanel && rtKpis && !rtH2H) {
      rtH2H = document.createElement("div");
      rtH2H.id = "rt-h2h-bar";
      rtH2H.className = "ib-h2h";
      rtPanel.insertBefore(rtH2H, rtKpis);
    }

    // Inject Live Search input into workload column
    let rtSearchInput = document.getElementById("rt-search-input");
    let rtSearchClear = document.getElementById("rt-search-clear");
    if (rtList && rtList.parentNode && !rtSearchInput) {
      const searchWrap = document.createElement("div");
      searchWrap.className = "ib-search-wrap";
      searchWrap.innerHTML =
        '<input type="search" id="rt-search-input" class="ib-search-input" placeholder="Filter benchmarks..." aria-label="Filter benchmarks">' +
        '<button type="button" id="rt-search-clear" class="ib-search-clear" title="Clear filter" hidden>&times;</button>';
      rtList.parentNode.insertBefore(searchWrap, rtList);
      rtSearchInput = document.getElementById("rt-search-input");
      rtSearchClear = document.getElementById("rt-search-clear");
      rtSearchInput.addEventListener("input", function () {
        rtState.query = rtSearchInput.value.trim();
        rtSearchClear.hidden = !rtState.query;
        renderRuntime();
      });
      rtSearchClear.addEventListener("click", function () {
        rtState.query = "";
        rtSearchInput.value = "";
        rtSearchClear.hidden = true;
        renderRuntime();
        rtSearchInput.focus();
      });
    }

    // Inject subtle search notice inside table view when query is active
    let rtTableFilterBar = document.getElementById("rt-table-filter-bar");
    if (rtTableView && rtTable && !rtTableFilterBar) {
      rtTableFilterBar = document.createElement("div");
      rtTableFilterBar.id = "rt-table-filter-bar";
      rtTableFilterBar.className = "ib-table-filter-bar";
      rtTableFilterBar.hidden = true;
      rtTableView.insertBefore(rtTableFilterBar, rtTable);
    }

    function getActiveDataset() {
      return RT_DATASETS[rtState.datasetId] || RT_DATASETS["0.5.1"];
    }

    function syncBaselineSelectOptions() {
      const ds = getActiveDataset();
      const validIds = ds.langs.map(function (l) { return l.id; });
      if (validIds.indexOf(rtState.baseline) === -1) {
        rtState.baseline = "c";
      }
      if (rtBaselineSel) {
        rtBaselineSel.innerHTML = "";
        ds.langs.forEach(function (l) {
          const opt = document.createElement("option");
          opt.value = l.id;
          opt.textContent = l.label;
          if (l.id === rtState.baseline) opt.selected = true;
          rtBaselineSel.appendChild(opt);
        });
      }
    }

    function getFilteredRuntime() {
      const ds = getActiveDataset();
      const q = rtState.query.toLowerCase();
      return ds.benchmarks.filter(function (b) {
        if (rtState.suite !== "all" && b.suite !== rtState.suite) return false;
        if (!q) return true;
        const suiteText = b.suite === "mt" ? "multi-threaded mt 16-thread" : "single-threaded st";
        return (
          b.id.toLowerCase().indexOf(q) !== -1 ||
          b.desc.toLowerCase().indexOf(q) !== -1 ||
          suiteText.indexOf(q) !== -1
        );
      });
    }

    function renderRtLangToggles() {
      const ds = getActiveDataset();
      rtLangBar.innerHTML = "";
      ds.langs.forEach(function (lang) {
        const btn = document.createElement("button");
        btn.type = "button";
        const on = rtState.enabled.has(lang.id);
        btn.className = "ib-lang-chip" + (on ? " is-on" : "") + (lang.isH ? " is-h" : "");
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.innerHTML = '<span class="ib-dot" style="background:' + lang.color + '"></span>' + lang.name;
        btn.addEventListener("click", function () {
          if (lang.id === "h") return; // Keep H visible as reference subject
          if (rtState.enabled.has(lang.id) && rtState.enabled.size > 2) {
            rtState.enabled.delete(lang.id);
          } else {
            rtState.enabled.add(lang.id);
          }
          renderRuntime();
        });
        rtLangBar.appendChild(btn);
      });
    }

    function renderHeadToHead(ds, items, baseLang) {
      if (!rtH2H) return;
      const oppLang = baseLang.id === "h"
        ? (ds.langs.find(function (l) { return l.id === "c"; }) || ds.langs[1])
        : baseLang;

      let wins = 0;
      let ties = 0;
      let losses = 0;
      let bestItem = null;
      let bestRatio = 0;
      const ratios = [];

      items.forEach(function (b) {
        const hVal = b.ms.h;
        const oVal = b.ms[oppLang.id];
        const r = oVal / hVal;
        ratios.push(r);
        if (Math.abs(hVal - oVal) / oVal < 0.005) ties++;
        else if (hVal < oVal) wins++;
        else losses++;
        if (r > bestRatio) {
          bestRatio = r;
          bestItem = b;
        }
      });

      const gm = geoMean(ratios);
      const gmLabel = Math.abs(gm - 1) < 0.005
        ? "1.00x (even)"
        : (gm > 1 ? gm.toFixed(2) + "x faster" : (1 / gm).toFixed(2) + "x slower");
      const gmCls = Math.abs(gm - 1) < 0.005 ? "" : (gm > 1 ? "is-fast" : "is-slow");
      const total = Math.max(items.length, 1);
      const winPct = (wins / total) * 100;
      const tiePct = (ties / total) * 100;
      const lossPct = (losses / total) * 100;

      const oppOptions = ds.langs
        .filter(function (l) { return l.id !== "h"; })
        .map(function (l) {
          return '<option value="' + l.id + '"' + (l.id === oppLang.id ? " selected" : "") + ">" + escapeHtml(l.label) + "</option>";
        })
        .join("");

      const bestText = bestItem
        ? (bestRatio >= 1
          ? bestItem.id + " (" + bestRatio.toFixed(2) + "x faster)"
          : bestItem.id + " (" + (1 / bestRatio).toFixed(2) + "x)")
        : "—";

      rtH2H.innerHTML =
        '<div class="ib-h2h-head">' +
          '<span class="ib-h2h-vs">H vs</span>' +
          '<select class="ib-h2h-select" id="rt-h2h-select" aria-label="Head-to-head opponent">' + oppOptions + "</select>" +
        "</div>" +
        '<div class="ib-h2h-mid">' +
          '<div class="ib-h2h-stats">' +
            '<span class="ib-h2h-gm ' + gmCls + '">Geomean: ' + gmLabel + "</span>" +
            '<span class="ib-h2h-wtl-txt">' + wins + "W &middot; " + ties + "T &middot; " + losses + "L (" + items.length + " workloads)</span>" +
          "</div>" +
          '<div class="ib-wtl-bar" title="Wins: ' + wins + ', Ties: ' + ties + ', Losses: ' + losses + '">' +
            '<span class="ib-wtl-seg ib-wtl-win" style="width:' + winPct.toFixed(1) + '%"></span>' +
            '<span class="ib-wtl-seg ib-wtl-tie" style="width:' + tiePct.toFixed(1) + '%"></span>' +
            '<span class="ib-wtl-seg ib-wtl-loss" style="width:' + lossPct.toFixed(1) + '%"></span>' +
          "</div>" +
        "</div>" +
        '<button type="button" class="ib-h2h-best" id="rt-h2h-best" title="Jump to this benchmark">' +
          '<span class="ib-h2h-best-lbl">Best Speedup vs ' + escapeHtml(oppLang.name) + "</span>" +
          '<span class="ib-h2h-best-val">' + escapeHtml(bestText) + "</span>" +
        "</button>";

      const h2hSel = document.getElementById("rt-h2h-select");
      if (h2hSel) {
        h2hSel.addEventListener("change", function () {
          rtState.baseline = h2hSel.value;
          if (rtBaselineSel) rtBaselineSel.value = rtState.baseline;
          renderRuntime();
        });
      }
      const bestBtn = document.getElementById("rt-h2h-best");
      if (bestBtn && bestItem) {
        bestBtn.addEventListener("click", function () {
          rtState.activeId = bestItem.id;
          rtState.view = "chart";
          syncPillActive("#rt-view-pills", "data-view", "chart");
          renderRuntime();
        });
      }
    }

    function renderDetailInspectPanel(ds, active, baseLang) {
      const oppLang = baseLang.id === "h"
        ? (ds.langs.find(function (l) { return l.id === "c"; }) || ds.langs[1])
        : baseLang;

      let html = '<div class="ib-detail-inspect">';

      if (active.stats) {
        // 0.5.1 rich visual range bar + per-sample breakdown for H and compared opponent
        const compareIds = ["h", oppLang.id];
        const langsToPlot = compareIds.map(function (id) {
          return {
            lang: ds.langs.find(function (l) { return l.id === id; }),
            st: active.stats[id]
          };
        }).filter(function (entry) { return entry.lang && entry.st; });

        let axisMin = Infinity;
        let axisMax = -Infinity;
        langsToPlot.forEach(function (entry) {
          if (entry.st.min < axisMin) axisMin = entry.st.min;
          if (entry.st.max > axisMax) axisMax = entry.st.max;
        });
        const span = Math.max(axisMax - axisMin, 0.001);
        const padAxis = span * 0.08;
        const lo = Math.max(0, axisMin - padAxis);
        const hi = axisMax + padAxis;
        const rangeSpan = Math.max(hi - lo, 0.001);

        html += '<div class="ib-range-box">';
        html += '<div class="ib-range-head"><span>Min / Median / Max Spread (5 Cold Runs)</span><span class="ib-hint">H vs ' + escapeHtml(oppLang.name) + "</span></div>";
        html += '<div class="ib-range-rows">';
        langsToPlot.forEach(function (entry) {
          const st = entry.st;
          const minPct = ((st.min - lo) / rangeSpan) * 100;
          const maxPct = ((st.max - lo) / rangeSpan) * 100;
          const medPct = ((st.median - lo) / rangeSpan) * 100;
          let dotsHtml = "";
          st.samples.forEach(function (sv, i) {
            const dp = ((sv - lo) / rangeSpan) * 100;
            dotsHtml += '<span class="ib-range-dot" style="left:' + dp.toFixed(1) + '%;background:' + entry.lang.color + '" title="Run ' + (i + 1) + ": " + sv.toFixed(3) + ' ms"></span>';
          });
          html +=
            '<div class="ib-range-row">' +
              '<span class="ib-range-lbl"><span class="ib-dot" style="background:' + entry.lang.color + '"></span>' + escapeHtml(entry.lang.name) + "</span>" +
              '<div class="ib-range-track">' +
                '<span class="ib-range-span" style="left:' + minPct.toFixed(1) + '%;width:' + Math.max(1.5, maxPct - minPct).toFixed(1) + '%;background:' + entry.lang.color + '"></span>' +
                dotsHtml +
                '<span class="ib-range-med" style="left:' + medPct.toFixed(1) + '%;background:' + entry.lang.color + '" title="Median: ' + st.median.toFixed(3) + ' ms"></span>' +
              "</div>" +
              '<span class="ib-range-nums">' + st.min.toFixed(2) + " / <strong>" + st.median.toFixed(2) + "</strong> / " + st.max.toFixed(2) + " ms (SD " + st.sd.toFixed(2) + ")</span>" +
            "</div>";
        });
        html += "</div></div>";

        // Per-sample cards
        html += '<div class="ib-samples-grid">';
        langsToPlot.forEach(function (entry) {
          const st = entry.st;
          const cv = st.median > 0 ? ((st.sd / st.median) * 100).toFixed(1) : "0.0";
          const pills = st.samples.map(function (sv, idx) {
            const isMed = Math.abs(sv - st.median) < 0.0005;
            return '<span class="ib-sample-pill' + (isMed ? " is-med" : "") + '" title="Run ' + (idx + 1) + (isMed ? " (median)" : "") + '">' + sv.toFixed(2) + "</span>";
          }).join("");
          html +=
            '<div class="ib-sample-card">' +
              '<div class="ib-sample-card-head">' +
                '<span><span class="ib-dot" style="background:' + entry.lang.color + ';margin-right:5px;"></span>' + escapeHtml(entry.lang.label) + " samples (ms)</span>" +
                '<span class="ib-hint">SD ' + st.sd.toFixed(2) + " · CV " + cv + "%</span>" +
              "</div>" +
              '<div class="ib-sample-pills">' + pills + "</div>" +
            "</div>";
        });
        html += "</div>";
      } else {
        // 0.5.0 H range & compile/size stats
        const lo = active.hRange[0];
        const hi = active.hRange[1];
        const med = active.ms.h;
        const rSpan = Math.max(hi - lo, 0.01);
        const medPct = Math.max(5, Math.min(95, ((med - lo) / rSpan) * 100));
        html +=
          '<div class="ib-range-box">' +
            '<div class="ib-range-head"><span>H Interleaved Spread &amp; Build Stats</span><span class="ib-hint">Compile ' + active.hCc.toFixed(1) + " ms · Binary " + active.hKb.toFixed(1) + " KiB</span></div>" +
            '<div class="ib-range-row">' +
              '<span class="ib-range-lbl"><span class="ib-dot" style="background:#c91843"></span>H</span>' +
              '<div class="ib-range-track">' +
                '<span class="ib-range-span" style="left:6%;width:88%;background:#c91843"></span>' +
                '<span class="ib-range-med" style="left:' + (6 + medPct * 0.88).toFixed(1) + '%;background:#c91843" title="Median: ' + med.toFixed(2) + ' ms"></span>' +
              "</div>" +
              '<span class="ib-range-nums">' + lo.toFixed(2) + " / <strong>" + med.toFixed(2) + "</strong> / " + hi.toFixed(2) + " ms (SD " + active.hSd.toFixed(2) + " · p95 " + active.hP95.toFixed(2) + ")</span>" +
            "</div>" +
          "</div>";
      }

      html +=
        '<div class="ib-checksum-row">' +
          '<code class="ib-checksum" title="' + escapeHtml(active.checksum) + '">Parity: ' + escapeHtml(active.checksum) + "</code>" +
          '<button type="button" class="ib-copy-mini" id="rt-copy-checksum">Copy checksum</button>' +
        "</div>";
      html += "</div>";

      rtStability.innerHTML = html;

      const copyCheckBtn = document.getElementById("rt-copy-checksum");
      if (copyCheckBtn) {
        copyCheckBtn.addEventListener("click", function () {
          copyText(copyCheckBtn, active.checksum);
        });
      }
    }

    function renderRuntime() {
      const ds = getActiveDataset();
      syncBaselineSelectOptions();
      renderRtLangToggles();

      const metaEl = document.getElementById("rt-dataset-meta");
      if (metaEl) metaEl.textContent = ds.metaBadge;
      if (rtFineNote) rtFineNote.innerHTML = ds.footnoteHtml;

      const items = getFilteredRuntime();
      const baseLang = ds.langs.find(function (l) { return l.id === rtState.baseline; }) || ds.langs[1];

      if (rtTableFilterBar) {
        if (rtState.query) {
          rtTableFilterBar.hidden = false;
          rtTableFilterBar.innerHTML =
            '<span>Filtered by <code>' + escapeHtml(rtState.query) + "</code> &mdash; showing " + items.length + " of " + ds.benchmarks.length + " workloads</span>" +
            '<button type="button" class="ib-copy-mini" id="rt-table-clear-q">Clear filter</button>';
          const clrBtn = document.getElementById("rt-table-clear-q");
          if (clrBtn) {
            clrBtn.addEventListener("click", function () {
              rtState.query = "";
              if (rtSearchInput) rtSearchInput.value = "";
              if (rtSearchClear) rtSearchClear.hidden = true;
              renderRuntime();
            });
          }
        } else {
          rtTableFilterBar.hidden = true;
        }
      }

      if (!items.length) {
        renderHeadToHead(ds, ds.benchmarks, baseLang);
        rtKpis.innerHTML =
          '<div class="ib-kpi"><span class="ib-kpi-lbl">No Matches</span><strong class="ib-kpi-val">0 workloads</strong><span class="ib-kpi-sub">Clear search or switch suite</span></div>';
        rtList.innerHTML = '<div class="ib-empty">No benchmarks match "' + escapeHtml(rtState.query) + '".</div>';
        rtBars.innerHTML = '<div class="ib-empty">Select a benchmark or clear the filter to inspect timings.</div>';
        rtStability.innerHTML = "";
        rtTable.innerHTML = '<tbody><tr><td class="ib-empty">No matching benchmarks.</td></tr></tbody>';
        rtChartView.hidden = rtState.view !== "chart";
        rtTableView.hidden = rtState.view !== "table";
        return;
      }

      let active = items.find(function (b) { return b.id === rtState.activeId; });
      if (!active) {
        active = items[0];
        rtState.activeId = active.id;
      }

      renderHeadToHead(ds, items, baseLang);

      const ratios = items.map(function (b) { return b.ms[baseLang.id] / b.ms.h; });
      const gm = geoMean(ratios);
      let fasterCount = 0;
      let within10 = 0;
      items.forEach(function (b) {
        if (b.ms.h < b.ms[baseLang.id]) fasterCount++;
        if (b.ms.h <= b.ms[baseLang.id] * 1.10) within10++;
      });

      const gmText = baseLang.id === "h"
        ? "1.00x (self)"
        : (gm >= 1 ? gm.toFixed(2) + "x faster" : (1 / gm).toFixed(2) + "x slower");

      const selectedValText = rtState.metric === "relative"
        ? fmtRelC(active.ms.h, active.ms.c) + " C"
        : fmtMs(active.ms.h);

      rtKpis.innerHTML =
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Geomean vs ' + escapeHtml(baseLang.name) + '</span><strong class="ib-kpi-val">' + gmText + '</strong><span class="ib-kpi-sub">' + items.length + " workloads in view</span></div>" +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">H faster than ' + escapeHtml(baseLang.name) + '</span><strong class="ib-kpi-val">' + fasterCount + " / " + items.length + '</strong><span class="ib-kpi-sub">' + within10 + " / " + items.length + " within 10%</span></div>" +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Selected: ' + escapeHtml(active.id) + '</span><strong class="ib-kpi-val">' + selectedValText + '</strong><span class="ib-kpi-sub">' + fmtRatio(active.ms.h, active.ms[baseLang.id]) + " vs " + escapeHtml(baseLang.name) + "</span></div>" +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Output Parity</span><strong class="ib-kpi-val">' + ds.parityLabel + '</strong><span class="ib-kpi-sub">' + ds.runsSub + "</span></div>";

      // Workload list
      rtList.innerHTML = "";
      items.forEach(function (b) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ib-workload-item" + (b.id === active.id ? " is-active" : "");
        const badge = fmtCompactRatio(b.ms.h, b.ms[baseLang.id]);
        const dirWord = b.ms.h < b.ms[baseLang.id] ? "faster" : (b.ms.h > b.ms[baseLang.id] ? "slower" : "");
        const primaryMeta = rtState.metric === "relative" ? fmtRelC(b.ms.h, b.ms.c) : fmtMs(b.ms.h);
        btn.innerHTML =
          '<span class="ib-w-name"><code>' + escapeHtml(b.id) + "</code></span>" +
          '<span class="ib-w-meta"><span class="ib-w-ms">' + primaryMeta + "</span>" +
          (baseLang.id !== "h" ? '<span class="ib-delta ' + badge.cls + '" title="H vs ' + escapeHtml(baseLang.name) + ": " + badge.text + " " + dirWord + '">' + badge.text + "</span>" : "") +
          "</span>";
        btn.addEventListener("click", function () {
          rtState.activeId = b.id;
          renderRuntime();
        });
        rtList.appendChild(btn);
      });

      // Active detail bars
      document.getElementById("rt-active-title").textContent = active.id;
      document.getElementById("rt-active-desc").textContent = active.desc;
      document.getElementById("rt-active-badge").textContent = active.suite === "mt" ? "16 Threads" : "Single-Threaded";

      const isRel = rtState.metric === "relative";
      const cVal = active.ms.c;
      const hVal = active.ms.h;
      const baseVal = active.ms[baseLang.id];

      const visibleLangs = ds.langs.filter(function (l) { return rtState.enabled.has(l.id); });
      const ranked = visibleLangs.map(function (l) {
        const raw = active.ms[l.id];
        return { lang: l, val: raw, plotVal: isRel ? (raw / cVal) : raw };
      }).sort(function (a, b) { return a.val - b.val; });

      const maxPlotVal = Math.max.apply(null, ranked.map(function (r) { return r.plotVal; }));
      const refLinePct = isRel ? barPct(1.0, Math.max(maxPlotVal, 1.0), rtState.scale === "log", true) : null;

      rtBars.innerHTML = "";
      ranked.forEach(function (r, idx) {
        const pct = barPct(r.plotVal, isRel ? Math.max(maxPlotVal, 1.0) : maxPlotVal, rtState.scale === "log", isRel);
        const rel = r.lang.id === baseLang.id ? "baseline" : fmtRatio(r.val, baseVal);
        const relCls = r.lang.id === baseLang.id ? "is-even" : (r.val < baseVal ? "is-fast" : "is-slow");
        const primaryStr = isRel ? fmtRelC(r.val, cVal) : fmtMs(r.val);
        const secondaryStr = isRel ? fmtMs(r.val) : fmtRelC(r.val, cVal) + " C";

        const row = document.createElement("div");
        row.className = "ib-bar-row" + (r.lang.isH ? " is-h-row" : "");
        row.innerHTML =
          '<div class="ib-bar-head">' +
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (idx + 1) + '</span><span class="ib-dot" style="background:' + r.lang.color + '"></span>' + escapeHtml(r.lang.label) + "</span>" +
            '<span class="ib-bar-vals"><strong>' + primaryStr + '</strong><span class="ib-bar-sec">(' + secondaryStr + ')</span><span class="ib-delta ' + relCls + '">' + rel + "</span></span>" +
          "</div>" +
          '<div class="ib-bar-track">' +
            (refLinePct !== null ? '<span class="ib-ref-line" style="left:' + refLinePct.toFixed(1) + '%" title="C baseline (1.00x)"></span>' : "") +
            '<div class="ib-bar-fill" style="width:0%;background:' + r.lang.color + '" data-target-w="' + pct.toFixed(1) + '"></div>' +
          "</div>";

        bindTooltip(row, function () {
          const vsH = r.lang.id === "h" ? "Reference (H)" : ("H is " + fmtRatio(hVal, r.val));
          const st = active.stats ? active.stats[r.lang.id] : null;
          let extra = "";
          if (st) {
            extra =
              '<span class="ib-tt-k">Range</span><span class="ib-tt-v">' + st.min.toFixed(2) + "–" + st.max.toFixed(2) + " ms</span>" +
              '<span class="ib-tt-k">Sample SD</span><span class="ib-tt-v">' + st.sd.toFixed(2) + " ms</span>";
          } else if (r.lang.id === "h" && active.hRange) {
            extra =
              '<span class="ib-tt-k">Range</span><span class="ib-tt-v">' + active.hRange[0].toFixed(2) + "–" + active.hRange[1].toFixed(2) + " ms</span>" +
              '<span class="ib-tt-k">Sample SD</span><span class="ib-tt-v">' + active.hSd.toFixed(2) + " ms</span>";
          }
          return (
            '<div class="ib-tt-title"><span class="ib-dot" style="background:' + r.lang.color + '"></span>' + escapeHtml(r.lang.label) + "</div>" +
            '<div class="ib-tt-grid">' +
              '<span class="ib-tt-k">Median</span><span class="ib-tt-v">' + fmtMs(r.val) + "</span>" +
              '<span class="ib-tt-k">vs C (1.00x)</span><span class="ib-tt-v">' + fmtRelC(r.val, cVal) + "</span>" +
              '<span class="ib-tt-k">Speedup vs H</span><span class="ib-tt-v">' + vsH + "</span>" +
              extra +
            "</div>"
          );
        });

        rtBars.appendChild(row);
      });

      // Trigger smooth width transition on next frame
      requestAnimationFrame(function () {
        rtBars.querySelectorAll(".ib-bar-fill[data-target-w]").forEach(function (el) {
          el.style.width = el.getAttribute("data-target-w") + "%";
        });
      });

      renderDetailInspectPanel(ds, active, baseLang);

      // Full table view
      const visCols = ds.langs.filter(function (l) { return rtState.enabled.has(l.id); });
      let thHtml = "<thead><tr><th>Benchmark</th>";
      visCols.forEach(function (l) {
        thHtml += '<th class="' + (l.isH ? "col-h" : "") + '">' + escapeHtml(l.label) + "</th>";
      });
      thHtml += "</tr></thead><tbody>";
      items.forEach(function (b) {
        const fastest = Math.min.apply(null, visCols.map(function (l) { return b.ms[l.id]; }));
        thHtml += '<tr data-bid="' + escapeHtml(b.id) + '"><td><code>' + escapeHtml(b.id) + "</code></td>";
        visCols.forEach(function (l) {
          const v = b.ms[l.id];
          const isBest = Math.abs(v - fastest) < 0.005;
          const cls = (l.isH ? "col-h " : "") + (isBest ? "is-best-cell" : "");
          const cellText = isRel ? fmtRelC(v, b.ms.c) : fmtMs(v);
          const cellTitle = l.label + " on " + b.id + ": " + fmtMs(v) + " (" + fmtRelC(v, b.ms.c) + " vs C)";
          thHtml += '<td class="' + cls.trim() + '" title="' + escapeHtml(cellTitle) + '">' + cellText + "</td>";
        });
        thHtml += "</tr>";
      });
      thHtml += "</tbody>";
      rtTable.innerHTML = thHtml;
      rtTable.querySelectorAll("tbody tr").forEach(function (tr) {
        tr.addEventListener("click", function () {
          rtState.activeId = tr.getAttribute("data-bid");
          rtState.view = "chart";
          syncPillActive("#rt-view-pills", "data-view", "chart");
          renderRuntime();
        });
      });

      rtChartView.hidden = rtState.view !== "chart";
      rtTableView.hidden = rtState.view !== "table";
    }

    function syncPillActive(containerSel, attr, val) {
      document.querySelectorAll(containerSel + " [" + attr + "]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute(attr) === val);
      });
    }

    function bindPills(containerSel, attr, onChange) {
      const wrap = document.querySelector(containerSel);
      if (!wrap) return;
      wrap.addEventListener("click", function (ev) {
        const btn = ev.target.closest("[" + attr + "]");
        if (!btn) return;
        const val = btn.getAttribute(attr);
        syncPillActive(containerSel, attr, val);
        onChange(val);
      });
    }

    bindPills("#rt-dataset-pills", "data-dataset", function (v) {
      if (!RT_DATASETS[v]) return;
      rtState.datasetId = v;
      rtState.enabled = new Set(RT_DATASETS[v].langs.map(function (l) { return l.id; }));
      renderRuntime();
    });
    bindPills("#rt-suite-pills", "data-suite", function (v) { rtState.suite = v; renderRuntime(); });
    bindPills("#rt-scale-pills", "data-scale", function (v) { rtState.scale = v; renderRuntime(); });
    bindPills("#rt-metric-pills", "data-metric", function (v) { rtState.metric = v; renderRuntime(); });
    bindPills("#rt-view-pills", "data-view", function (v) { rtState.view = v; renderRuntime(); });
    if (rtBaselineSel) {
      rtBaselineSel.addEventListener("change", function () {
        rtState.baseline = rtBaselineSel.value;
        renderRuntime();
      });
    }

    // ==================== 2. COMPILE-TIME SCALING ====================
    const ctState = {
      mode: "debug",
      scaleIdx: 4, // 10k LOC
      axis: "linear"
    };

    const ctScalePills = document.getElementById("ct-scale-pills");
    const ctSvgWrap = document.getElementById("ct-svg-wrap");
    const ctLegend = document.getElementById("ct-legend");
    const ctBars = document.getElementById("ct-bars");

    if (ctScalePills) {
      CT_SCALES.forEach(function (sc, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ib-pill" + (idx === ctState.scaleIdx ? " is-active" : "");
        btn.setAttribute("data-sidx", String(idx));
        btn.textContent = sc.label;
        ctScalePills.appendChild(btn);
      });
      bindPills("#ct-scale-pills", "data-sidx", function (v) {
        ctState.scaleIdx = Number(v);
        renderCompile();
      });
    }
    bindPills("#ct-mode-pills", "data-mode", function (v) { ctState.mode = v; renderCompile(); });
    bindPills("#ct-axis-pills", "data-axis", function (v) { ctState.axis = v; renderCompile(); });

    function renderCompile() {
      const ds = CT_DATA[ctState.mode];
      const sc = CT_SCALES[ctState.scaleIdx];
      const row = ds.rows[ctState.scaleIdx];

      document.getElementById("ct-chart-title").textContent = "Compile Time Scaling — " + ds.title;
      document.getElementById("ct-bar-title").textContent = sc.label + " (" + sc.units + " units) — " + ds.title;
      document.getElementById("ct-bar-sub").textContent = "Clean compile time from source to native binary (lower is faster).";
      document.getElementById("ct-throughput-badge").textContent = "H: " + row.hLocS;

      // Build SVG line chart
      const W = 540, H = 290, padL = 54, padR = 18, padT = 18, padB = 34;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      let maxY = 0;
      ds.rows.forEach(function (r) {
        CT_COMPILERS.forEach(function (c) {
          if (r[c.id] > maxY) maxY = r[c.id];
        });
      });

      function yPos(val) {
        if (ctState.axis === "log") {
          const lo = Math.log10(20);
          const hi = Math.log10(maxY * 1.15);
          const t = (Math.log10(Math.max(val, 20)) - lo) / Math.max(hi - lo, 0.01);
          return padT + plotH * (1 - Math.max(0, Math.min(1, t)));
        }
        return padT + plotH * (1 - val / (maxY * 1.08));
      }

      function xPos(idx) {
        return padL + (idx / (CT_SCALES.length - 1)) * plotW;
      }

      let svg = '<svg class="ct-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Compile time scaling chart">';
      const ticks = ctState.axis === "log"
        ? [30, 100, 300, 1000, 3000, 8000].filter(function (v) { return v <= maxY * 1.15; })
        : [0, 0.25, 0.5, 0.75, 1.0].map(function (f) { return Math.round(maxY * f); });

      ticks.forEach(function (tv) {
        const y = yPos(tv);
        svg += '<line class="ct-grid" x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '"/>';
        const lbl = tv >= 1000 ? (tv / 1000).toFixed(1) + "s" : tv + "ms";
        svg += '<text class="ct-axis-lbl" x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end">' + lbl + "</text>";
      });

      const sx = xPos(ctState.scaleIdx);
      svg += '<line class="ct-focus-line" x1="' + sx.toFixed(1) + '" y1="' + padT + '" x2="' + sx.toFixed(1) + '" y2="' + (H - padB) + '"/>';

      CT_SCALES.forEach(function (s, idx) {
        const x = xPos(idx);
        const cls = idx === ctState.scaleIdx ? "ct-axis-lbl is-active" : "ct-axis-lbl";
        svg += '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + s.label + "</text>";
      });

      CT_COMPILERS.slice().reverse().forEach(function (comp) {
        const pts = ds.rows.map(function (r, idx) {
          return xPos(idx).toFixed(1) + "," + yPos(r[comp.id]).toFixed(1);
        }).join(" ");
        svg += '<polyline fill="none" stroke="' + comp.color + '" stroke-width="' + (comp.isH ? 3 : 1.9) + '"' +
          (comp.dashed ? ' stroke-dasharray="5 3"' : "") +
          ' stroke-opacity="' + (comp.isH ? "1" : "0.78") + '" points="' + pts + '"/>';
        ds.rows.forEach(function (r, idx) {
          const cx = xPos(idx), cy = yPos(r[comp.id]);
          const rad = idx === ctState.scaleIdx ? (comp.isH ? 5.2 : 4.2) : (comp.isH ? 3.4 : 2.5);
          svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + rad + '" fill="' + comp.color + '"><title>' +
            comp.label + " @ " + CT_SCALES[idx].label + ": " + r[comp.id].toFixed(1) + " ms</title></circle>";
        });
      });

      CT_SCALES.forEach(function (s, idx) {
        const x = xPos(idx);
        const bw = plotW / CT_SCALES.length;
        svg += '<rect class="ct-hit" data-sidx="' + idx + '" x="' + (x - bw / 2).toFixed(1) + '" y="' + padT + '" width="' + bw.toFixed(1) + '" height="' + plotH + '" fill="transparent"/>';
      });
      svg += "</svg>";
      ctSvgWrap.innerHTML = svg;

      ctSvgWrap.querySelectorAll(".ct-hit").forEach(function (rect) {
        rect.addEventListener("click", function () {
          ctState.scaleIdx = Number(rect.getAttribute("data-sidx"));
          syncPillActive("#ct-scale-pills", "data-sidx", String(ctState.scaleIdx));
          renderCompile();
        });
      });

      ctLegend.innerHTML = CT_COMPILERS.map(function (c) {
        return '<span class="ib-leg-item"><span class="ib-dot" style="background:' + c.color + '"></span>' + c.label + "</span>";
      }).join("");

      const ranked = CT_COMPILERS.map(function (c) {
        return { comp: c, val: row[c.id] };
      }).sort(function (a, b) { return a.val - b.val; });
      const barMax = Math.max.apply(null, ranked.map(function (r) { return r.val; }));

      ctBars.innerHTML = "";
      ranked.forEach(function (r, idx) {
        const pct = barPct(r.val, barMax, ctState.axis === "log", false);
        const rel = r.comp.isH ? "H baseline" : fmtRatio(row.h, r.val);
        const relCls = r.comp.isH ? "is-even" : (row.h < r.val ? "is-fast" : "is-slow");
        const div = document.createElement("div");
        div.className = "ib-bar-row" + (r.comp.isH ? " is-h-row" : "");
        div.innerHTML =
          '<div class="ib-bar-head">' +
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (idx + 1) + '</span><span class="ib-dot" style="background:' + r.comp.color + '"></span>' + r.comp.label + "</span>" +
            '<span class="ib-bar-vals"><strong>' + r.val.toFixed(1) + " ms</strong>" +
            (!r.comp.isH ? '<span class="ib-delta ' + relCls + '" title="H vs ' + r.comp.label + '">H ' + rel + "</span>" : "") +
            "</span>" +
          "</div>" +
          '<div class="ib-bar-track"><div class="ib-bar-fill" style="width:' + pct.toFixed(1) + '%;background:' + r.comp.color + '"></div></div>';
        ctBars.appendChild(div);
      });
    }

    // ==================== 3. SOURCE SIMILARITY (LEVENSHTEIN) ====================
    const lvState = {
      metric: "token",
      focusIdx: 7 // H
    };

    const lvLangPills = document.getElementById("lv-lang-pills");
    const lvBars = document.getElementById("lv-bars");
    const lvMatrix = document.getElementById("lv-matrix");

    if (lvLangPills) {
      LV_LANGS.forEach(function (l, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ib-pill" + (idx === lvState.focusIdx ? " is-active" : "");
        btn.setAttribute("data-lidx", String(idx));
        btn.textContent = l.name;
        lvLangPills.appendChild(btn);
      });
      bindPills("#lv-lang-pills", "data-lidx", function (v) {
        lvState.focusIdx = Number(v);
        renderSimilarity();
      });
    }
    bindPills("#lv-metric-pills", "data-metric", function (v) {
      lvState.metric = v;
      renderSimilarity();
    });

    function renderSimilarity() {
      const m = LV_MATRICES[lvState.metric];
      const focus = LV_LANGS[lvState.focusIdx];
      document.getElementById("lv-focus-title").textContent = m.label + " — Distance from " + focus.name;
      document.getElementById("lv-mds-meta").textContent = m.mds;

      const peers = [];
      for (let j = 0; j < LV_LANGS.length; j++) {
        if (j === lvState.focusIdx) continue;
        peers.push({ lang: LV_LANGS[j], idx: j, dist: m.mat[lvState.focusIdx][j] });
      }
      peers.sort(function (a, b) { return a.dist - b.dist; });

      lvBars.innerHTML = "";
      peers.forEach(function (p, rank) {
        const sim = ((1 - p.dist) * 100).toFixed(1);
        const div = document.createElement("div");
        div.className = "ib-bar-row" + (p.lang.isH ? " is-h-row" : "");
        div.innerHTML =
          '<div class="ib-bar-head">' +
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (rank + 1) + '</span><span class="ib-dot" style="background:' + p.lang.color + '"></span>' + p.lang.name + "</span>" +
            '<span class="ib-bar-vals"><strong>' + p.dist.toFixed(3) + '</strong><span class="ib-delta is-even">' + sim + "% sim</span></span>" +
          "</div>" +
          '<div class="ib-bar-track"><div class="ib-bar-fill" style="width:' + (p.dist * 100).toFixed(1) + '%;background:' + p.lang.color + '"></div></div>';
        div.style.cursor = "pointer";
        div.addEventListener("click", function () {
          lvState.focusIdx = p.idx;
          syncPillActive("#lv-lang-pills", "data-lidx", String(p.idx));
          renderSimilarity();
        });
        lvBars.appendChild(div);
      });

      let minD = 1, maxD = 0;
      for (let i = 0; i < LV_LANGS.length; i++) {
        for (let j = i + 1; j < LV_LANGS.length; j++) {
          if (m.mat[i][j] < minD) minD = m.mat[i][j];
          if (m.mat[i][j] > maxD) maxD = m.mat[i][j];
        }
      }
      let html = "<thead><tr><th></th>";
      LV_LANGS.forEach(function (l) { html += "<th>" + l.name + "</th>"; });
      html += "</tr></thead><tbody>";
      LV_LANGS.forEach(function (li, i) {
        html += '<tr class="' + (i === lvState.focusIdx ? "is-focus-row" : "") + '"><th>' + li.name + "</th>";
        LV_LANGS.forEach(function (lj, j) {
          if (i === j) {
            html += '<td class="lv-diag">&mdash;</td>';
          } else {
            const d = m.mat[i][j];
            const t = (d - minD) / Math.max(maxD - minD, 0.05);
            const bg = t < 0.5
              ? "rgba(14, 165, 233, " + (0.26 - t * 0.14).toFixed(2) + ")"
              : "rgba(201, 24, 67, " + (0.08 + (t - 0.5) * 0.28).toFixed(2) + ")";
            html += '<td data-li="' + i + '" style="background:' + bg + '" title="' + li.name + " vs " + lj.name + ": " + d.toFixed(3) + " (" + ((1 - d) * 100).toFixed(1) + '% similar)">' + d.toFixed(3) + "</td>";
          }
        });
        html += "</tr>";
      });
      html += "</tbody>";
      lvMatrix.innerHTML = html;
      lvMatrix.querySelectorAll("td[data-li]").forEach(function (td) {
        td.addEventListener("click", function () {
          lvState.focusIdx = Number(td.getAttribute("data-li"));
          syncPillActive("#lv-lang-pills", "data-lidx", String(lvState.focusIdx));
          renderSimilarity();
        });
      });
    }

    renderRuntime();
    renderCompile();
    renderSimilarity();
  });
})();
