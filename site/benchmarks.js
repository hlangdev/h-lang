(function () {
  "use strict";

  const RT_LANGS = [
    { id: "h", name: "H", label: "H (hlc)", color: "#c91843", isH: true },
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

  // Exact 5-sample interleaved medians (ms) from BENCHMARKS.md (hlc 0.5.0 ce653bf, post-GC-tuning)
  const RT_BENCHMARKS = [
    {
      id: "01_sieve", suite: "st",
      desc: "Odd-only bit-packed Sieve of Eratosthenes up to 100,000,000.",
      ms: { c: 86.69, zig: 72.35, rs: 66.98, d: 68.48, v: 84.71, go: 108.55, cs: 124.13, aln: 111.45, metl: 210.23, swt: 160.08, h: 68.28 },
      hSd: 3.45, hP95: 74.23, hCc: 38.7, hKb: 120.1,
      hRange: [66.93, 74.70], checksum: "RESULT=5761455:17422162"
    },
    {
      id: "02_nbody", suite: "st",
      desc: "5-body gravitational N-body integration over 20,000,000 steps.",
      ms: { c: 761.78, zig: 846.36, rs: 877.46, d: 754.78, v: 3224.95, go: 1912.39, cs: 1036.07, aln: 504.88, metl: 5773.61, swt: 2145.39, h: 754.03 },
      hSd: 0.93, hP95: 754.36, hCc: 52.5, hKb: 120.1,
      hRange: [752.39, 754.37], checksum: "RESULT=-169031665"
    },
    {
      id: "03_matmul", suite: "st",
      desc: "Dense 512 x 512 f64 matrix multiplication (i-k-j).",
      ms: { c: 18.16, zig: 27.44, rs: 19.09, d: 19.69, v: 18.04, go: 54.48, cs: 56.55, aln: 14.58, metl: 254.62, swt: 182.37, h: 18.83 },
      hSd: 0.42, hP95: 18.96, hCc: 43.3, hKb: 120.1,
      hRange: [17.96, 18.98], checksum: "RESULT=26242188:15750000"
    },
    {
      id: "04_mandelbrot", suite: "st",
      desc: "2048 x 2048 Mandelbrot fractal (max_iter = 256) with FNV-1a checksum.",
      ms: { c: 772.12, zig: 773.55, rs: 819.91, d: 821.59, v: 772.72, go: 775.52, cs: 841.19, aln: 744.85, metl: 3538.57, swt: 1132.56, h: 821.74 },
      hSd: 0.69, hP95: 822.92, hCc: 41.0, hKb: 120.1,
      hRange: [821.34, 823.03], checksum: "RESULT=1594960:14681621457362101993"
    },
    {
      id: "05_quicksort", suite: "st",
      desc: "Iterative median-of-3 Hoare quicksort + insertion cutoff over 2,000,000 u64 values.",
      ms: { c: 89.03, zig: 88.63, rs: 90.07, d: 88.32, v: 90.93, go: 91.70, cs: 148.33, aln: 216.87, metl: 117.50, swt: 164.79, h: 89.08 },
      hSd: 0.60, hP95: 89.74, hCc: 48.5, hKb: 120.1,
      hRange: [88.43, 89.77], checksum: "RESULT=1:19606741146561:9231308693830019223:18446737634249660920"
    },
    {
      id: "06_sha256", suite: "st",
      desc: "Pure-language streaming SHA-256 over 128 MiB.",
      ms: { c: 280.23, zig: 398.02, rs: 316.05, d: 333.68, v: 297.66, go: 332.45, cs: 401.18, aln: 1085.37, metl: 4247.10, swt: 877.05, h: 331.45 },
      hSd: 1.90, hP95: 333.60, hCc: 74.3, hKb: 120.1,
      hRange: [329.30, 333.83], checksum: "RESULT=52bc53846995fd9be5576e1806b9aa336ed6c8a7ca6dba6ee19ca791617d1a53"
    },
    {
      id: "07_hashmap", suite: "st",
      desc: "Open-addressing linear-probing hash table (1.5M inserts, 500k deletes, 2M lookups).",
      ms: { c: 119.68, zig: 112.63, rs: 125.46, d: 113.47, v: 112.50, go: 131.36, cs: 151.03, aln: 432.93, metl: 219.79, swt: 233.70, h: 116.91 },
      hSd: 1.16, hP95: 117.85, hCc: 54.5, hKb: 120.1,
      hRange: [115.05, 118.03], checksum: "RESULT=1500000:1500000:5625008250000"
    },
    {
      id: "08_binary_trees", suite: "st",
      desc: "Heap-allocated binary tree churn up to depth 16 (GC in H/Alien/D/V/Go/C# vs manual/RAII in C/C3/Rust).",
      ms: { c: 136.13, zig: 104.90, rs: 159.06, d: 288.36, v: 134.64, go: 229.52, cs: 167.90, aln: 44.86, metl: 94.76, swt: 401.39, h: 84.28 },
      hSd: 1.30, hP95: 84.84, hCc: 37.6, hKb: 120.1,
      hRange: [81.61, 84.93], checksum: "RESULT=262143:14592688:131071"
    },
    {
      id: "09_json_parse", suite: "st",
      desc: "Recursive-descent byte-level JSON parser over 100,000 generated records (~15 MiB).",
      ms: { c: 9.63, zig: 8.95, rs: 10.00, d: 9.37, v: 9.14, go: 12.57, cs: 103.45, aln: 28.76, metl: 28.99, swt: 41.21, h: 9.30 },
      hSd: 0.49, hP95: 9.78, hCc: 83.0, hKb: 124.1,
      hRange: [8.71, 9.88], checksum: "RESULT=200000:3250000:4999950000:4999950000:66666"
    },
    {
      id: "10_dijkstra", suite: "st",
      desc: "Sparse directed graph shortest paths (200,000 nodes, 1,200,000 edges, binary min-heap).",
      ms: { c: 87.94, zig: 85.94, rs: 90.99, d: 88.74, v: 259.55, go: 113.44, cs: 143.33, aln: 98.02, metl: 147.46, swt: 205.41, h: 94.42 },
      hSd: 4.36, hP95: 98.42, hCc: 53.9, hKb: 120.1,
      hRange: [88.70, 99.40], checksum: "RESULT=1301433947 4191"
    },
    {
      id: "11_fft", suite: "st",
      desc: "In-place radix-2 Cooley-Tukey 1D FFT (N = 262,144, 12 passes).",
      ms: { c: 79.47, zig: 77.19, rs: 71.69, d: 71.25, v: 76.42, go: 90.17, cs: 103.76, aln: 61.23, metl: 365.11, swt: 135.79, h: 71.92 },
      hSd: 1.01, hP95: 72.78, hCc: 41.5, hKb: 120.2,
      hRange: [70.43, 72.92], checksum: "RESULT=3998720:789757"
    },
    {
      id: "12_raytrace", suite: "st",
      desc: "512 x 512 3D sphere + checkerboard plane ray tracer (shadow rays, 4 reflection bounces).",
      ms: { c: 16.76, zig: 13.50, rs: 15.33, d: 21.07, v: 22.68, go: 20.00, cs: 196.16, aln: 26.45, metl: 94.11, swt: 70.34, h: 16.05 },
      hSd: 0.22, hP95: 16.42, hCc: 72.3, hKb: 128.2,
      hRange: [15.93, 16.46], checksum: "RESULT=9817260:12124669:15460613"
    },
    {
      id: "13_lz77", suite: "st",
      desc: "Hash-table LZ77 compression + round-trip decompression and FNV-1a check over 16 MiB.",
      ms: { c: 32.96, zig: 43.78, rs: 34.78, d: 34.67, v: 46.70, go: 46.07, cs: 77.79, aln: 58.30, metl: 88.73, swt: 145.79, h: 33.72 },
      hSd: 0.21, hP95: 33.86, hCc: 65.2, hKb: 120.1,
      hRange: [33.32, 33.89], checksum: "RESULT=1843973:6235489784869813101"
    },
    {
      id: "14_blake3", suite: "st",
      desc: "Pure-language streaming BLAKE3 Merkle-tree hashing over 128 MiB.",
      ms: { c: 125.90, zig: 128.50, rs: 153.23, d: 144.23, v: 129.66, go: 378.71, cs: 1274.80, aln: 562.18, metl: 1820.57, swt: 376.12, h: 141.01 },
      hSd: 3.24, hP95: 143.43, hCc: 78.2, hKb: 124.2,
      hRange: [136.54, 143.66], checksum: "RESULT=4ec337e3aad2c0aaa15e0b62f2e7d10c41aba0c3a4fa48f439e41c686e797ca7"
    },
    {
      id: "15_regex_nfa", suite: "st",
      desc: "29-state Thompson NFA bytecode VM across 400,000 64-byte lines.",
      ms: { c: 383.31, zig: 397.49, rs: 371.76, d: 248.18, v: 386.12, go: 430.39, cs: 430.77, aln: 789.89, metl: 414.38, swt: 888.99, h: 308.59 },
      hSd: 2.14, hP95: 312.33, hCc: 69.4, hKb: 124.1,
      hRange: [307.37, 312.92], checksum: "RESULT=99806:12534607399846086761"
    },
    {
      id: "16_mt_mandelbrot", suite: "mt",
      desc: "16-thread row-striped 4096 x 4096 Mandelbrot fractal (max_iter = 256).",
      ms: { c: 206.67, zig: 207.44, rs: 223.34, d: 222.55, v: 207.80, go: 211.71, cs: 244.20, aln: 205.70, metl: 943.94, swt: 566.49, h: 220.07 },
      hSd: 0.73, hP95: 221.23, hCc: 55.5, hKb: 120.2,
      hRange: [219.75, 221.26], checksum: "RESULT=6380124:1738002543:16431120539883852268"
    },
    {
      id: "17_mt_matmul", suite: "mt",
      desc: "16-thread dense 1024 x 1024 f64 matrix multiplication (64-row blocks).",
      ms: { c: 17.54, zig: 18.15, rs: 17.65, d: 18.85, v: 18.19, go: 26.59, cs: 75.18, aln: 23.23, metl: 147.16, swt: 133.57, h: 14.92 },
      hSd: 2.22, hP95: 18.99, hCc: 61.0, hKb: 124.2,
      hRange: [14.41, 19.80], checksum: "RESULT=2000000:148533203"
    },
    {
      id: "18_mt_raytrace", suite: "mt",
      desc: "16-thread 1024 x 1024 3D ray tracer with 4x4 subpixel sampling (4 bounces).",
      ms: { c: 69.60, zig: 57.64, rs: 64.60, d: 83.53, v: 102.15, go: 92.54, cs: 278.01, aln: 265.69, metl: 435.55, swt: 319.89, h: 74.86 },
      hSd: 6.15, hP95: 79.55, hCc: 97.6, hKb: 128.3,
      hRange: [64.71, 80.64], checksum: "RESULT=39265129:48494499:61838188"
    },
    {
      id: "19_mt_blake3", suite: "mt",
      desc: "16-thread parallel BLAKE3 hashing across 64 chunks (256 MiB total).",
      ms: { c: 21.31, zig: 20.83, rs: 28.32, d: 24.33, v: 20.11, go: 68.77, cs: 213.94, aln: 94.51, metl: 273.73, swt: 57.93, h: 23.66 },
      hSd: 1.34, hP95: 25.96, hCc: 96.4, hKb: 128.3,
      hRange: [23.40, 26.53], checksum: "RESULT=7e55f4b606e0aa92765d4bddc23eedee246c3007f5f09ea69c06433f806f1d2c:4276244280556121230"
    },
    {
      id: "20_mt_binary_trees", suite: "mt",
      desc: "16-thread parallel binary tree allocation churn up to depth 16 (2 rounds; GC vs manual/RAII).",
      ms: { c: 50.85, zig: 32.37, rs: 56.95, d: 3322.59, v: 308.88, go: 106.40, cs: 384.41, aln: 28.94, metl: 28.44, swt: 3600.06, h: 75.72 },
      hSd: 9.75, hP95: 88.48, hCc: 53.2, hKb: 120.2,
      hRange: [64.27, 90.02], checksum: "RESULT=262143:29185376:131071"
    }
  ];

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

  function fmtMs(v) {
    if (v >= 1000) return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " ms";
    return v.toFixed(2) + " ms";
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

  function barPct(val, maxVal, isLog) {
    if (maxVal <= 0) return 0;
    if (isLog) {
      const lo = Math.log10(Math.max(val, 1) + 1);
      const hi = Math.log10(Math.max(maxVal, 1) + 1);
      return Math.max(4, Math.min(100, (lo / hi) * 100));
    }
    return Math.max(2.5, Math.min(100, (val / maxVal) * 100));
  }

  document.addEventListener("DOMContentLoaded", function () {
    const benchSection = document.getElementById("benchmarks");
    if (!benchSection) return;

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
    if (reproCopy && reproCmd && window.HDocsUtils) {
      reproCopy.addEventListener("click", function () {
        window.HDocsUtils.copyWithFlash(reproCopy, reproCmd.textContent);
      });
    }

    // ==================== 1. RUNTIME EXPLORER ====================
    const rtState = {
      suite: "all",
      baseline: "c",
      scale: "linear",
      view: "chart",
      activeId: "08_binary_trees",
      enabled: new Set(RT_LANGS.map(function (l) { return l.id; }))
    };

    const rtLangBar = document.getElementById("rt-lang-toggles");
    const rtKpis = document.getElementById("rt-kpis");
    const rtList = document.getElementById("rt-workload-list");
    const rtBars = document.getElementById("rt-bars");
    const rtStability = document.getElementById("rt-stability");
    const rtTable = document.getElementById("rt-full-table");
    const rtChartView = document.getElementById("rt-chart-view");
    const rtTableView = document.getElementById("rt-table-view");
    const rtBaselineSel = document.getElementById("rt-baseline");

    function getFilteredRuntime() {
      if (rtState.suite === "all") return RT_BENCHMARKS;
      return RT_BENCHMARKS.filter(function (b) { return b.suite === rtState.suite; });
    }

    function renderRtLangToggles() {
      rtLangBar.innerHTML = "";
      RT_LANGS.forEach(function (lang) {
        const btn = document.createElement("button");
        btn.type = "button";
        const on = rtState.enabled.has(lang.id);
        btn.className = "ib-lang-chip" + (on ? " is-on" : "") + (lang.isH ? " is-h" : "");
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

    function renderRuntime() {
      renderRtLangToggles();
      const items = getFilteredRuntime();
      let active = items.find(function (b) { return b.id === rtState.activeId; });
      if (!active) {
        active = items[0];
        rtState.activeId = active.id;
      }

      const baseLang = RT_LANGS.find(function (l) { return l.id === rtState.baseline; }) || RT_LANGS[1];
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

      rtKpis.innerHTML =
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Geomean vs ' + baseLang.name + '</span><strong class="ib-kpi-val">' + gmText + '</strong><span class="ib-kpi-sub">' + items.length + ' workloads in view</span></div>' +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">H faster than ' + baseLang.name + '</span><strong class="ib-kpi-val">' + fasterCount + ' / ' + items.length + '</strong><span class="ib-kpi-sub">' + within10 + ' / ' + items.length + ' within 10%</span></div>' +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Selected: ' + active.id + '</span><strong class="ib-kpi-val">' + fmtMs(active.ms.h) + '</strong><span class="ib-kpi-sub">' + fmtRatio(active.ms.h, active.ms[baseLang.id]) + ' vs ' + baseLang.name + '</span></div>' +
        '<div class="ib-kpi"><span class="ib-kpi-lbl">Output Parity</span><strong class="ib-kpi-val">11 / 11 exact</strong><span class="ib-kpi-sub">5 interleaved runs (1 warmup)</span></div>';

      // Workload list
      rtList.innerHTML = "";
      items.forEach(function (b) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ib-workload-item" + (b.id === active.id ? " is-active" : "");
        const badge = fmtCompactRatio(b.ms.h, b.ms[baseLang.id]);
        const dirWord = b.ms.h < b.ms[baseLang.id] ? "faster" : (b.ms.h > b.ms[baseLang.id] ? "slower" : "");
        btn.innerHTML =
          '<span class="ib-w-name"><code>' + b.id + '</code></span>' +
          '<span class="ib-w-meta"><span class="ib-w-ms">' + fmtMs(b.ms.h) + '</span>' +
          (baseLang.id !== "h" ? '<span class="ib-delta ' + badge.cls + '" title="H vs ' + baseLang.name + ': ' + badge.text + ' ' + dirWord + '">' + badge.text + '</span>' : '') +
          '</span>';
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

      const visibleLangs = RT_LANGS.filter(function (l) { return rtState.enabled.has(l.id); });
      const ranked = visibleLangs.map(function (l) {
        return { lang: l, val: active.ms[l.id] };
      }).sort(function (a, b) { return a.val - b.val; });

      const maxVal = Math.max.apply(null, ranked.map(function (r) { return r.val; }));
      const baseVal = active.ms[baseLang.id];

      rtBars.innerHTML = "";
      ranked.forEach(function (r, idx) {
        const pct = barPct(r.val, maxVal, rtState.scale === "log");
        const rel = r.lang.id === baseLang.id ? "baseline" : fmtRatio(r.val, baseVal);
        const relCls = r.lang.id === baseLang.id ? "is-even" : (r.val < baseVal ? "is-fast" : "is-slow");
        const row = document.createElement("div");
        row.className = "ib-bar-row" + (r.lang.isH ? " is-h-row" : "");
        row.innerHTML =
          '<div class="ib-bar-head">' +
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (idx + 1) + '</span><span class="ib-dot" style="background:' + r.lang.color + '"></span>' + r.lang.label + '</span>' +
            '<span class="ib-bar-vals"><strong>' + fmtMs(r.val) + '</strong><span class="ib-delta ' + relCls + '">' + rel + '</span></span>' +
          '</div>' +
          '<div class="ib-bar-track"><div class="ib-bar-fill" style="width:' + pct.toFixed(1) + '%;background:' + r.lang.color + '"></div></div>';
        rtBars.appendChild(row);
      });

      rtStability.innerHTML =
        '<span><strong>H stats:</strong> SD ' + active.hSd.toFixed(2) + ' ms &middot; p95 ' + active.hP95.toFixed(2) + ' ms &middot; Range ' + active.hRange[0].toFixed(2) + '&ndash;' + active.hRange[1].toFixed(2) + ' ms &middot; ' + active.hCc.toFixed(1) + ' ms compile &middot; ' + active.hKb.toFixed(1) + ' KiB</span>' +
        '<code class="ib-checksum" title="' + active.checksum + '">' + active.checksum + '</code>';

      // Full table view
      const visCols = RT_LANGS.filter(function (l) { return rtState.enabled.has(l.id); });
      let thHtml = "<thead><tr><th>Benchmark</th>";
      visCols.forEach(function (l) {
        thHtml += '<th class="' + (l.isH ? "col-h" : "") + '">' + l.label + "</th>";
      });
      thHtml += "</tr></thead><tbody>";
      items.forEach(function (b) {
        const fastest = Math.min.apply(null, visCols.map(function (l) { return b.ms[l.id]; }));
        thHtml += '<tr data-bid="' + b.id + '"><td><code>' + b.id + '</code></td>';
        visCols.forEach(function (l) {
          const v = b.ms[l.id];
          const isBest = Math.abs(v - fastest) < 0.005;
          const cls = (l.isH ? "col-h " : "") + (isBest ? "is-best-cell" : "");
          thHtml += '<td class="' + cls.trim() + '">' + fmtMs(v) + "</td>";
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

    bindPills("#rt-suite-pills", "data-suite", function (v) { rtState.suite = v; renderRuntime(); });
    bindPills("#rt-scale-pills", "data-scale", function (v) { rtState.scale = v; renderRuntime(); });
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
      // Horizontal grid lines
      const ticks = ctState.axis === "log"
        ? [30, 100, 300, 1000, 3000, 8000].filter(function (v) { return v <= maxY * 1.15; })
        : [0, 0.25, 0.5, 0.75, 1.0].map(function (f) { return Math.round(maxY * f); });

      ticks.forEach(function (tv) {
        const y = yPos(tv);
        svg += '<line class="ct-grid" x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '"/>';
        const lbl = tv >= 1000 ? (tv / 1000).toFixed(1) + "s" : tv + "ms";
        svg += '<text class="ct-axis-lbl" x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end">' + lbl + "</text>";
      });

      // Selected scale vertical highlight
      const sx = xPos(ctState.scaleIdx);
      svg += '<line class="ct-focus-line" x1="' + sx.toFixed(1) + '" y1="' + padT + '" x2="' + sx.toFixed(1) + '" y2="' + (H - padB) + '"/>';

      // X-axis labels & clickable columns
      CT_SCALES.forEach(function (s, idx) {
        const x = xPos(idx);
        const cls = idx === ctState.scaleIdx ? "ct-axis-lbl is-active" : "ct-axis-lbl";
        svg += '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + s.label + "</text>";
      });

      // Series lines & dots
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

      // Invisible clickable hit bands per scale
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

      // Right-hand horizontal bars at selected scale
      const ranked = CT_COMPILERS.map(function (c) {
        return { comp: c, val: row[c.id] };
      }).sort(function (a, b) { return a.val - b.val; });
      const barMax = Math.max.apply(null, ranked.map(function (r) { return r.val; }));

      ctBars.innerHTML = "";
      ranked.forEach(function (r, idx) {
        const pct = barPct(r.val, barMax, ctState.axis === "log");
        const rel = r.comp.isH ? "H baseline" : fmtRatio(row.h, r.val);
        const relCls = r.comp.isH ? "is-even" : (row.h < r.val ? "is-fast" : "is-slow");
        const div = document.createElement("div");
        div.className = "ib-bar-row" + (r.comp.isH ? " is-h-row" : "");
        div.innerHTML =
          '<div class="ib-bar-head">' +
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (idx + 1) + '</span><span class="ib-dot" style="background:' + r.comp.color + '"></span>' + r.comp.label + '</span>' +
            '<span class="ib-bar-vals"><strong>' + r.val.toFixed(1) + ' ms</strong>' +
            (!r.comp.isH ? '<span class="ib-delta ' + relCls + '" title="H vs ' + r.comp.label + '">H ' + rel + '</span>' : '') +
            '</span>' +
          '</div>' +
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
            '<span class="ib-bar-lang"><span class="ib-rank">#' + (rank + 1) + '</span><span class="ib-dot" style="background:' + p.lang.color + '"></span>' + p.lang.name + '</span>' +
            '<span class="ib-bar-vals"><strong>' + p.dist.toFixed(3) + '</strong><span class="ib-delta is-even">' + sim + '% sim</span></span>' +
          '</div>' +
          '<div class="ib-bar-track"><div class="ib-bar-fill" style="width:' + (p.dist * 100).toFixed(1) + '%;background:' + p.lang.color + '"></div></div>';
        div.style.cursor = "pointer";
        div.addEventListener("click", function () {
          lvState.focusIdx = p.idx;
          syncPillActive("#lv-lang-pills", "data-lidx", String(p.idx));
          renderSimilarity();
        });
        lvBars.appendChild(div);
      });

      // 8x8 matrix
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
            const alpha = (0.28 - t * 0.16).toFixed(2);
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
