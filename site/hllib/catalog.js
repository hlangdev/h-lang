/* Auto-generated from H std/*.hln and hllibs package sources. */
window.HLLIB_CATALOG = {
  "version": "v0.3.4",
  "packages": [
    {
      "pkg": "hlwin",
      "alias": "hlwin",
      "repo": "buntatoes/hlwin",
      "repoUrl": "https://github.com/buntatoes/hlwin",
      "version": "v0.1.0",
      "license": "MIT",
      "category": "Windowing & Input",
      "tagline": "Linux @[nogc] Wayland wire-protocol client and dynamic X11 / XWayland windowing library.",
      "pinCmd": "hlpkg pin buntatoes/hlwin@v0.1.0",
      "rootId": "hllibs/hlwin",
      "moduleIds": [
        "hllibs/hlwin",
        "hllibs/hlwin/events",
        "hllibs/hlwin/window",
        "hllibs/hlwin/wayland",
        "hllibs/hlwin/x11"
      ]
    },
    {
      "pkg": "hlgraphics",
      "alias": "hlgraphics",
      "repo": "buntatoes/hlgraphics",
      "repoUrl": "https://github.com/buntatoes/hlgraphics",
      "version": "v0.1.0",
      "license": "MIT",
      "category": "Graphics & GPU",
      "tagline": "@[nogc] ARGB8888 2D SDF canvas, FreeType text rasterizer, and Vulkan driver/3D renderer.",
      "pinCmd": "hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "rootId": "hllibs/hlgraphics",
      "moduleIds": [
        "hllibs/hlgraphics",
        "hllibs/hlgraphics/color",
        "hllibs/hlgraphics/canvas",
        "hllibs/hlgraphics/font",
        "hllibs/hlgraphics/font8x8",
        "hllibs/hlgraphics/gpu",
        "hllibs/hlgraphics/render3d",
        "hllibs/hlgraphics/vk",
        "hllibs/hlgraphics/vk_shaders"
      ]
    },
    {
      "pkg": "hlgui",
      "alias": "hlgui",
      "repo": "buntatoes/hlgui",
      "repoUrl": "https://github.com/buntatoes/hlgui",
      "version": "v0.2.0",
      "license": "MIT",
      "category": "GUI Toolkit",
      "tagline": "Immediate-mode GUI library built on hlwin, hlgraphics, and hlshaders.",
      "pinCmd": "hlpkg pin buntatoes/hlgui@v0.2.0",
      "rootId": "hllibs/hlgui",
      "moduleIds": [
        "hllibs/hlgui"
      ]
    },
    {
      "pkg": "hlshaders",
      "alias": "hlshaders",
      "repo": "buntatoes/hlshaders",
      "repoUrl": "https://github.com/buntatoes/hlshaders",
      "version": "v0.1.0",
      "license": "BSL-1.0",
      "category": "Graphics & GPU",
      "tagline": "Validated SPIR-V 1.0 shader packs, pure-H SPIR-V assembler, PBR materials, ocean grids, and @[nogc] Verlet cloth physics.",
      "pinCmd": "hlpkg pin buntatoes/hlshaders@v0.1.0",
      "rootId": "hllibs/hlshaders",
      "moduleIds": [
        "hllibs/hlshaders",
        "hllibs/hlshaders/spv_pack",
        "hllibs/hlshaders/spv_builder",
        "hllibs/hlshaders/custom_shaders",
        "hllibs/hlshaders/types",
        "hllibs/hlshaders/materials",
        "hllibs/hlshaders/ocean",
        "hllibs/hlshaders/cloth"
      ]
    },
    {
      "pkg": "hltensor",
      "alias": "hltensor",
      "repo": "buntatoes/hltensor",
      "repoUrl": "https://github.com/buntatoes/hltensor",
      "version": "v0.2.0",
      "license": "MIT",
      "category": "Tensor & Quantization",
      "tagline": "BF16/FP16/FP32 plane transforms, HLT1 packing, Q8/Q4 quantization & GEMV/GEMM kernels, and streaming .safetensors I/O.",
      "pinCmd": "hlpkg pin buntatoes/hltensor@v0.2.0",
      "rootId": "hllibs/hltensor",
      "moduleIds": [
        "hllibs/hltensor",
        "hllibs/hltensor/plane",
        "hllibs/hltensor/quant",
        "hllibs/hltensor/safetensors",
        "hllibs/hltensor/model",
        "hllibs/hltensor/tans"
      ]
    },
    {
      "pkg": "hl-zip",
      "alias": "hl_zip",
      "repo": "buntatoes/hl-zip",
      "repoUrl": "https://github.com/buntatoes/hl-zip",
      "version": "v0.1.0",
      "license": "MIT",
      "category": "Archives & Compression",
      "tagline": "Lossless parallel block compression (HLZ1 container, BCJ/Delta filters, LZ77 + 4-way tANS, CRC-32) and hlz CLI.",
      "pinCmd": "hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "rootId": "hllibs/hl-zip",
      "moduleIds": [
        "hllibs/hl-zip",
        "hllibs/hl-zip/codec",
        "hllibs/hl-zip/lz",
        "hllibs/hl-zip/tans",
        "hllibs/hl-zip/filter"
      ]
    },
    {
      "pkg": "hl-zbench",
      "alias": "hl_zbench",
      "repo": "buntatoes/hl-zbench",
      "repoUrl": "https://github.com/buntatoes/hl-zbench",
      "version": "v0.2.0",
      "license": "MIT-CMU",
      "category": "Testing & Benchmarks",
      "tagline": "Corpus generators and benchmark runners for hl-zip, hltensor quantization/GEMV/GEMM, and .safetensors files.",
      "pinCmd": "hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench",
      "rootId": "hllibs/hl-zbench",
      "moduleIds": [
        "hllibs/hl-zbench",
        "hllibs/hl-zbench/fmt",
        "hllibs/hl-zbench/tensor_bench"
      ]
    },
    {
      "pkg": "hlev",
      "alias": "hlev",
      "repo": "buntatoes/hlev",
      "repoUrl": "https://github.com/buntatoes/hlev",
      "version": "v0.1.0",
      "license": "BSD-3-Clause-Open-MPI",
      "category": "Async I/O & Event Loop",
      "tagline": "Cross-platform event loop (epoll on Linux, IOCP/WSAPoll on Windows) with H closure wrappers and freestanding C11 ABI.",
      "pinCmd": "hlpkg pin buntatoes/hlev@v0.1.0",
      "rootId": "hllibs/hlev",
      "moduleIds": [
        "hllibs/hlev",
        "hllibs/hlev/h_api",
        "hllibs/hlev/types",
        "hllibs/hlev/core",
        "hllibs/hlev/capi"
      ]
    }
  ],
  "modules": [
    {
      "id": "std/archive/tar",
      "scope": "std",
      "title": "std/archive/tar",
      "shortName": "archive/tar",
      "pkg": "std",
      "group": "Archives & Compression",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/archive/tar.hln",
      "nogcModule": false,
      "summary": "POSIX USTAR, PAX, and GNU LongLink tar archive reader and .tar.gz extractor.",
      "note": "Read and extraction only; does not construct new .tar archives.",
      "importCode": "import \"std/archive/tar\" as tar",
      "example": "import \"std/fs\" as fs\nimport \"std/archive/tar\" as tar\n\nraw = fs.read_bytes(\"release.tar.gz\")?\nres = tar.extract_tar_gz(raw.as_slice, \"out_dir\", true)",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "TarEntry",
          "header": "struct TarEntry",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "size: U64",
            "type_flag: U8",
            "mode: U32",
            "data_offset: Usize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "PaxOverrides",
          "header": "struct PaxOverrides",
          "attrs": [],
          "doc": "",
          "fields": [
            "has_path: Bool",
            "path: String",
            "has_size: Bool",
            "size: U64"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def is_zero_block(blk: Slice[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def trim_tar_str(sl: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_octal_u64(sl: Slice[U8]) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def parse_pax_records(data: Slice[U8]) -> PaxOverrides",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_tar(raw: Slice[U8]) -> Result[Array[TarEntry], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sanitize_rel_archive_path(raw_name: String) -> Result[String, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def detect_single_top_prefix(entries: Array[TarEntry]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def extract_tar(raw: Slice[U8], dest_dir: String, strip_top_dir: Bool = true) -> Result[Usize, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def extract_tar_gz(gz_bytes: Slice[U8], dest_dir: String, strip_top_dir: Bool = true) -> Result[Usize, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/args",
      "scope": "std",
      "title": "std/args",
      "shortName": "args",
      "pkg": "std",
      "group": "OS & CLI",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/args.hln",
      "nogcModule": false,
      "summary": "Command-line flag, key-value option, and positional argument parser (ArgParser).",
      "note": "Supports --flag, --opt=val, -n val, optional strict unknown-flag tracking, and -- end-of-flags.",
      "importCode": "import \"std/args\" as args\n# or short form:\nimport args",
      "example": "import \"std/args\" as args\nimport \"std/process\" as proc\n\nap = ArgParser.new()\nap.register_flag(\"verbose\")\nap.register_opt(\"out\")\nap.parse(proc.args(), 1)\nif ap.has_flag(\"verbose\")\n  puts(\"out=#{ap.get_opt_or(\"out\", \"a.out\")}\")\nend",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "ArgParser",
          "header": "class ArgParser",
          "attrs": [],
          "doc": "",
          "fields": [
            "flags: Set[String]",
            "opts: StrMap",
            "positionals: Array[String]",
            "bool_flags: Set[String]",
            "value_opts: Set[String]",
            "unknown_flags: Array[String]",
            "strict_mode: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def register_flag(name: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def register_opt(name: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_strict(enabled: Bool) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def first_unknown() -> String?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parse(argv: Array[String], start_idx: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has_flag(name: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get_opt(name: String) -> String?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get_opt_or(name: String, fallback: String) -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": []
    },
    {
      "id": "std/binary",
      "scope": "std",
      "title": "std/binary",
      "shortName": "binary",
      "pkg": "std",
      "group": "Encoding & Data",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/binary.hln",
      "nogcModule": true,
      "summary": "@[nogc] little-endian and big-endian fixed-width U16, U32, and U64 readers and writers over Slice[U8] and Ptr[U8].",
      "note": "",
      "importCode": "import \"std/binary\" as binary\n# or short form:\nimport binary",
      "example": "import \"std/binary\" as bin\n\nbuf: StaticArray[U8, 4] = [0, 0, 0, 0]\nbin.put_u32_le(buf.as_slice, 0, 0x484C5A31)\nmagic = bin.get_u32_le(buf.as_slice, 0)",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def get_u16_le(buf: Slice[U8], off: Usize) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def get_u16_be(buf: Slice[U8], off: Usize) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def get_u32_le(buf: Slice[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def get_u32_be(buf: Slice[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def get_u64_le(buf: Slice[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def get_u64_be(buf: Slice[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u16_le(buf: Slice[U8], off: Usize, val: U16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u16_be(buf: Slice[U8], off: Usize, val: U16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u32_le(buf: Slice[U8], off: Usize, val: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u32_be(buf: Slice[U8], off: Usize, val: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u64_le(buf: Slice[U8], off: Usize, val: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def put_u64_be(buf: Slice[U8], off: Usize, val: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_get_u16_le(p: Ptr[U8], off: Usize) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_get_u32_le(p: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_get_u64_le(p: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_put_u16_le(p: Ptr[U8], off: Usize, val: U16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_put_u32_le(p: Ptr[U8], off: Usize, val: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_put_u64_le(p: Ptr[U8], off: Usize, val: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/compress/bzip2",
      "scope": "std",
      "title": "std/compress/bzip2",
      "shortName": "compress/bzip2",
      "pkg": "std",
      "group": "Archives & Compression",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/compress/bzip2.hln",
      "nogcModule": false,
      "summary": "Streaming bzip2 decompressor supporting 100k to 900k block sizes and concatenated streams.",
      "note": "Decompression only; bzip2 encoding is not provided.",
      "importCode": "import \"std/compress/bzip2\" as bzip2",
      "example": "import \"std/fs\" as fs\nimport \"std/compress/bzip2\" as bz2\n\ncompressed = fs.read_bytes(\"archive.tar.bz2\")?\nplain = bz2.decompress_slice(compressed.as_slice)?",
      "consts": [
        {
          "sig": "const bz_in_cap: Usize = 16384",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const bz_max_alpha: Usize = 258",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const bz_max_code_len: Usize = 20",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "BzCrc32",
          "header": "class BzCrc32",
          "attrs": [],
          "doc": "",
          "fields": [
            "table: StaticArray[U32, 256]",
            "state: U32"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update_byte(b: U8) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "BzHuffTree",
          "header": "class BzHuffTree",
          "attrs": [],
          "doc": "",
          "fields": [
            "min_len: U32",
            "max_len: U32",
            "limit: StaticArray[I32, 22]",
            "base: StaticArray[I32, 22]",
            "perm: StaticArray[U16, 258]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def build(lens: Slice[U8], alpha_size: Usize) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Bzip2Reader",
          "header": "class Bzip2Reader",
          "attrs": [],
          "doc": "",
          "fields": [
            "file: File?",
            "src_slice: Slice[U8]",
            "src_pos: Usize",
            "has_slice: Bool",
            "in_buf: Slice[U8]",
            "in_pos: Usize",
            "in_len: Usize",
            "in_eof: Bool",
            "bit_buf: U64",
            "bit_cnt: U32",
            "block_size: Usize",
            "tt: Slice[U32]",
            "tt_cap: Usize",
            "freed: Bool",
            "header_read: Bool",
            "eof: Bool",
            "in_block: Bool",
            "bwt_pos: Usize",
            "bwt_rem: Usize",
            "rle_prev: I32",
            "rle_run: I32",
            "rle_rem: I32",
            "rle_byte: U8",
            "crc: BzCrc32",
            "want_block_crc: U32",
            "combined_crc: U32",
            "trees: Array[BzHuffTree]"
          ],
          "methods": [
            {
              "sig": "def initialize(@file: File?, @src_slice: Slice[U8], @has_slice: Bool)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_tt_cap(need: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def refill_input() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def next_in_byte() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bits_opt(n: U32) -> Result[I64, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bits(n: U32) -> Result[U32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bit() -> Result[U32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def align_byte() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def decode_huff(tree: BzHuffTree) -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_stream_header(allow_eof: Bool) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def load_next_block() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(out: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def open_file(file: File) -> Bzip2Reader",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_slice(data: Slice[U8]) -> Bzip2Reader",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress_slice(data: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/compress/flate",
      "scope": "std",
      "title": "std/compress/flate",
      "shortName": "compress/flate",
      "pkg": "std",
      "group": "Archives & Compression",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/compress/flate.hln",
      "nogcModule": false,
      "summary": "RFC 1951 streaming DEFLATE inflate (stored, fixed Huffman, dynamic Huffman) and fixed-Huffman LZ77 encoder.",
      "note": "",
      "importCode": "import \"std/compress/flate\" as flate",
      "example": "import \"std/compress/flate\" as flate\n\nraw = \"hello flate hello flate\"\nencoded = flate.compress_fixed(raw.slice(0, raw.len))\ndecoded = flate.decompress_slice(encoded.as_slice)?",
      "consts": [
        {
          "sig": "const flate_win_size: Usize = 32768",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const flate_win_mask: Usize = 32767",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const flate_in_cap: Usize = 16384",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const flate_fast_bits: U32 = 9",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const flate_fast_size: Usize = 512",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "HuffTree",
          "header": "class HuffTree",
          "attrs": [],
          "doc": "",
          "fields": [
            "counts: StaticArray[I32, 16]",
            "symbols: StaticArray[U16, 288]",
            "fast_sym: StaticArray[U16, 512]",
            "fast_len: StaticArray[U8, 512]",
            "max_bits: I32",
            "num_syms: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def build(lengths: Slice[U8], count: Usize) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "FlateReader",
          "header": "class FlateReader",
          "attrs": [],
          "doc": "",
          "fields": [
            "file: File?",
            "use_read_at: Bool",
            "file_off: I64",
            "file_rem: I64",
            "src_slice: Slice[U8]",
            "src_pos: Usize",
            "has_slice: Bool",
            "in_buf: Slice[U8]",
            "in_pos: Usize",
            "in_len: Usize",
            "in_eof: Bool",
            "bit_buf: U64",
            "bit_cnt: U32",
            "win: Slice[U8]",
            "win_pos: Usize",
            "win_total: U64",
            "freed: Bool",
            "state: I32",
            "bfinal: Bool",
            "stored_rem: Usize",
            "copy_rem: Usize",
            "copy_dist: Usize",
            "lit_tree: HuffTree",
            "dist_tree: HuffTree",
            "len_base: StaticArray[U16, 29]",
            "len_extra: StaticArray[U8, 29]",
            "dist_base: StaticArray[U16, 30]",
            "dist_extra: StaticArray[U8, 30]"
          ],
          "methods": [
            {
              "sig": "def initialize( @file: File?, @use_read_at: Bool, @file_off: I64, @file_rem: I64, @src_slice: Slice[U8], @has_slice: Bool )",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def init_tables() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def reset_stream() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def refill_input() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def next_in_byte() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_bits(need: U32) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bits(n: U32) -> Result[U32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def align_byte() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def pull_aligned_byte() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def decode_huff(tree: HuffTree) -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def setup_fixed_trees() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def setup_dynamic_trees() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_block_header() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(out: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def is_done() -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "BitWriter",
          "header": "class BitWriter",
          "attrs": [],
          "doc": "Fixed-Huffman LZ77 DEFLATE compressor (RFC 1951 block type 1).",
          "fields": [
            "out: Array[U8]",
            "buf: U64",
            "cnt: U32"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def put_bits(val: U32, n: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def put_fixed_lit(sym: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def flush() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def reverse_bits(code: U32, bits: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def from_file(file: File) -> FlateReader",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_file_range(file: File, offset: I64, length: I64) -> FlateReader",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_slice(data: Slice[U8]) -> FlateReader",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress_slice(data: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def lz_hash3(b0: U8, b1: U8, b2: U8) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def compress_fixed(data: Slice[U8]) -> Array[U8]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/compress/gzip",
      "scope": "std",
      "title": "std/compress/gzip",
      "shortName": "compress/gzip",
      "pkg": "std",
      "group": "Archives & Compression",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/compress/gzip.hln",
      "nogcModule": false,
      "summary": "RFC 1952 streaming gzip reader and slice compression/decompression with CRC-32 and ISIZE checks.",
      "note": "",
      "importCode": "import \"std/compress/gzip\" as gzip",
      "example": "import \"std/compress/gzip\" as gzip\n\nraw = \"payload\"\ngz = gzip.compress(raw.slice(0, raw.len))\nplain = gzip.decompress(gz.as_slice)?",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "GzipReader",
          "header": "class GzipReader",
          "attrs": [],
          "doc": "",
          "fields": [
            "fl: FlateReader",
            "crc: Crc32",
            "isize: U32",
            "eof: Bool",
            "closed: Bool",
            "has_pushed: Bool",
            "pushed_byte: U8"
          ],
          "methods": [
            {
              "sig": "def initialize(@fl: FlateReader)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def pull_byte() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_header(allow_eof: Bool) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def verify_trailer() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(out: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def open_file(file: File) -> Result[GzipReader, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_slice(data: Slice[U8]) -> Result[GzipReader, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress_slice(data: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress(data: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def compress(data: Slice[U8]) -> Array[U8]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/compress/zip",
      "scope": "std",
      "title": "std/compress/zip",
      "shortName": "compress/zip",
      "pkg": "std",
      "group": "Archives & Compression",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/compress/zip.hln",
      "nogcModule": false,
      "summary": "Streaming ZIP archive reader supporting Store and Deflate methods for ZIP32 and ZIP64 files.",
      "note": "Archive reader only; ZIP creation is not provided in std/compress/zip.",
      "importCode": "import \"std/compress/zip\" as zip",
      "example": "import \"std/compress/zip\" as zip\n\nar = zip.open_file(\"bundle.zip\")?\ndefer ar.close()\nentry = ar.find_entry(\"README.md\")\nif entry != nil\n  data = ar.read_entry_bytes(entry)?\nend",
      "consts": [
        {
          "sig": "const zip_sig_local: U32 = 0x04034B50",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zip_sig_cd: U32 = 0x02014B50",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zip_sig_eocd: U32 = 0x06054B50",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zip_sig_z64_loc: U32 = 0x07064B50",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zip_sig_z64_eocd: U32 = 0x06064B50",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "ZipEntry",
          "header": "class ZipEntry",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "method: U16",
            "crc32: U32",
            "comp_size: U64",
            "uncomp_size: U64",
            "local_offset: U64",
            "is_dir: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize( @name: String, @method: U16, @crc32: U32, @comp_size: U64, @uncomp_size: U64, @local_offset: U64, @is_dir: Bool )",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "ZipEntryReader",
          "header": "class ZipEntryReader",
          "attrs": [],
          "doc": "",
          "fields": [
            "file: File",
            "method: U16",
            "want_crc: U32",
            "want_size: U64",
            "crc: Crc32",
            "read_total: U64",
            "verified: Bool",
            "closed: Bool",
            "store_off: I64",
            "store_rem: U64",
            "fl: FlateReader?"
          ],
          "methods": [
            {
              "sig": "def initialize( @file: File, @method: U16, @want_crc: U32, @want_size: U64, @store_off: I64, @store_rem: U64, @fl: FlateReader? )",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def verify_eof() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(out: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "ZipArchive",
          "header": "class ZipArchive",
          "attrs": [],
          "doc": "",
          "fields": [
            "file: File",
            "entries: Array[ZipEntry]",
            "closed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@file: File, @entries: Array[ZipEntry])",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def open_entry(entry: ZipEntry) -> Result[ZipEntryReader, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def find_entry(name: String) -> ZipEntry?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_entry_bytes(entry: ZipEntry) -> Result[Array[U8], String]",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def parse_zip64_extra( extra: Slice[U8], need_uncomp: Bool, need_comp: Bool, need_off: Bool, uncomp_in: U64, comp_in: U64, off_in: U64 ) -> StaticArray[U64, 3]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_file(path: String) -> Result[ZipArchive, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/cpu",
      "scope": "std",
      "title": "std/cpu",
      "shortName": "cpu",
      "pkg": "std",
      "group": "OS & CLI",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/cpu.hln",
      "nogcModule": false,
      "summary": "@[nogc] CPU vendor, logical core count, and OS-gated SIMD capability probing (x86 cpuid/xgetbv and ARM OS flags).",
      "note": "Unsupported architectures return false feature flags and simd_width() == 0; vendor_id() returns a GC String.",
      "importCode": "import \"std/cpu\" as cpu\n# or short form:\nimport cpu",
      "example": "import \"std/cpu\" as cpu\n\ninfo = cpu.probe()\nputs(\"arch=#{cpu.arch()} cores=#{info.logical_cores} simd=#{info.simd_bytes}\")",
      "consts": [
        {
          "sig": "const arm_cap_neon: U64 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_aes: U64 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_pmull: U64 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sha1: U64 = 8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sha2: U64 = 16",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_crc32: U64 = 32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_lse: U64 = 64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_fp16: U64 = 128",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_dotprod: U64 = 256",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sha512: U64 = 512",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sha3: U64 = 1024",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_rdm: U64 = 2048",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sve: U64 = 4096",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_sve2: U64 = 8192",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_i8mm: U64 = 16384",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const arm_cap_bf16: U64 = 32768",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "CpuidRegs",
          "header": "struct CpuidRegs",
          "attrs": [],
          "doc": "",
          "fields": [
            "eax: U32",
            "ebx: U32",
            "ecx: U32",
            "edx: U32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "SplitU64",
          "header": "struct SplitU64",
          "attrs": [],
          "doc": "",
          "fields": [
            "lo: U32",
            "hi: U32"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "CpuVendor",
          "header": "enum CpuVendor",
          "attrs": [
            "@[repr(U8)]"
          ],
          "doc": "",
          "fields": [
            "unknown = 0",
            "intel = 1",
            "amd = 2",
            "hygon = 3",
            "via = 4",
            "zhaoxin = 5",
            "arm = 6",
            "apple = 7",
            "qualcomm = 8",
            "hypervisor = 9"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "CpuInfo",
          "header": "struct CpuInfo",
          "attrs": [],
          "doc": "",
          "fields": [
            "vendor: CpuVendor",
            "vendor_ebx: U32",
            "vendor_edx: U32",
            "vendor_ecx: U32",
            "logical_cores: U32",
            "family: U32",
            "model: U32",
            "stepping: U32",
            "max_cpuid_leaf: U32",
            "max_ext_leaf: U32",
            "xcr0: U64",
            "simd_bytes: U32",
            "sse: Bool",
            "sse2: Bool",
            "sse3: Bool",
            "ssse3: Bool",
            "sse4_1: Bool",
            "sse4_2: Bool",
            "popcnt: Bool",
            "lzcnt: Bool",
            "bmi1: Bool",
            "bmi2: Bool",
            "aes: Bool",
            "pclmul: Bool",
            "sha: Bool",
            "rdrand: Bool",
            "rdseed: Bool",
            "osxsave: Bool",
            "avx: Bool",
            "fma: Bool",
            "f16c: Bool",
            "avx2: Bool",
            "avx_vnni: Bool",
            "avx512f: Bool",
            "avx512dq: Bool",
            "avx512cd: Bool",
            "avx512bw: Bool",
            "avx512vl: Bool",
            "avx512vnni: Bool",
            "avx512_bf16: Bool",
            "hybrid: Bool",
            "hypervisor: Bool",
            "neon: Bool",
            "arm_aes: Bool",
            "arm_pmull: Bool",
            "arm_sha1: Bool",
            "arm_sha2: Bool",
            "arm_sha3: Bool",
            "arm_sha512: Bool",
            "crc32: Bool",
            "lse: Bool",
            "fp16: Bool",
            "dotprod: Bool",
            "rdm: Bool",
            "sve: Bool",
            "sve2: Bool",
            "i8mm: Bool",
            "bf16: Bool"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "extern \"C\" def c_cpu_count() -> U32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "extern \"C\" def c_cpu_arm_caps() -> U64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bit_u32(val: U32, bit: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pack_vendor_le(a: U8, b: U8, c: U8, d: U8) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def classify_x86_vendor(ebx: U32, edx: U32, ecx: U32) -> CpuVendor",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def arch() -> String",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def os() -> String",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ptr_bits() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def logical_count() -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_cpuid() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpuid(leaf: U32, subleaf: U32) -> CpuidRegs",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def xgetbv(index: U32) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rdtsc() -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pause() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def clamp_cores(cores: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def from_x86_leaves(l0: CpuidRegs, l1: CpuidRegs, l7: CpuidRegs, l7_1: CpuidRegs, l81: CpuidRegs, xcr0_val: U64, cores: U32) -> CpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def from_arm_caps(caps: U64, cores: U32) -> CpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def probe_x86_isa(cores: U32) -> CpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def probe() -> CpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vendor_name(info: CpuInfo) -> String",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_le32(dst: Ptr[U8], off: Usize, val: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vendor_cstr(info: CpuInfo, buf: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vendor_id(info: CpuInfo) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def has_sse2() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_sse4_2() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_avx() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_avx2() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_avx512f() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_fma() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_aes() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_crc32() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_neon() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def has_sve() -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def simd_width() -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/env",
      "scope": "std",
      "title": "std/env",
      "shortName": "env",
      "pkg": "std",
      "group": "OS & CLI",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/env.hln",
      "nogcModule": false,
      "summary": "Process environment variables, current working directory, argv, OS/arch names, and home directory lookup.",
      "note": "",
      "importCode": "import \"std/env\" as env\n# or short form:\nimport env",
      "example": "import \"std/env\" as env\n\nmode = env.get_or(\"H_MODE\", \"release\")\nputs(\"os=#{env.os_name()} arch=#{env.arch_name()} cwd=#{env.cwd()} mode=#{mode}\")",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def get(name: String) -> String?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def get_or(name: String, fallback: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def set(name: String, val: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def unset(name: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def cwd() -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def args() -> Array[String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def os_name() -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def arch_name() -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def home_dir() -> String?",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/ffi",
      "scope": "std",
      "title": "std/ffi",
      "shortName": "ffi",
      "pkg": "std",
      "group": "Interop & Memory",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/ffi.hln",
      "nogcModule": false,
      "summary": "Cross-platform runtime dynamic library loader backed by dlopen/dlsym on POSIX and LoadLibraryW/GetProcAddress on Windows.",
      "note": "Core DynLib operations and open helpers are @[nogc] and work in both GC and --no-gc builds.",
      "importCode": "import \"std/ffi\" as ffi\n# or short form:\nimport ffi",
      "example": "import \"std/ffi\" as ffi\n\nlib = ffi.open(\"libm.so.6\", ffi.rtld_lazy)\nif lib != nil\n  sym = lib.sym(\"cos\")\n  _ = lib.close()\nend",
      "consts": [
        {
          "sig": "const rtld_now: I32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const rtld_lazy: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const rtld_global: I32 = 2",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "DynLib",
          "header": "struct DynLib",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "handle: Ptr[Void]?"
          ],
          "methods": [
            {
              "sig": "def is_open() -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def sym_cstr(symbol: Ptr[U8]) -> Ptr[Void]?",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def sym(symbol: String) -> Ptr[Void]?",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def close() -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def open_cstr(path: Ptr[U8]?, flags: I32 = 0) -> DynLib?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def open(path: String, flags: I32 = 0) -> DynLib?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def open_self() -> DynLib?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def last_error_cstr() -> Ptr[U8]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def last_error() -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/fs",
      "scope": "std",
      "title": "std/fs",
      "shortName": "fs",
      "pkg": "std",
      "group": "Files & I/O",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/fs.hln",
      "nogcModule": false,
      "summary": "File handles with sequential and offset I/O, whole-file text and byte helpers, directory listing, symlinks, temp dir, and recursive mkdir/remove.",
      "note": "",
      "importCode": "import \"std/fs\" as fs\n# or short form:\nimport fs",
      "example": "import \"std/fs\" as fs\n\n_ = fs.write_file(\"/tmp/note.txt\", \"hello\")\ntext = fs.read_file(\"/tmp/note.txt\") ?? \"\"\nentries = fs.list_dir(\"/tmp\")?",
      "consts": [
        {
          "sig": "const open_flag_read: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const open_flag_write: I32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const open_flag_create: I32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const open_flag_trunc: I32 = 8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const open_flag_append: I32 = 16",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const open_flag_excl: I32 = 32",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "enum",
          "name": "DirEntryKind",
          "header": "enum DirEntryKind",
          "attrs": [],
          "doc": "",
          "fields": [
            "file",
            "dir",
            "symlink",
            "other"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "DirEntry",
          "header": "struct DirEntry",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "kind: DirEntryKind"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "File",
          "header": "class File",
          "attrs": [],
          "doc": "",
          "fields": [
            "handle: I64",
            "closed: Bool",
            "owns_handle: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@handle: I64, @owns_handle: Bool = true)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_handle() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def is_pipe() -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_full(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_exact_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_all(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_str(s: String) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_all_at(buf: Slice[U8], offset: I64) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def seek(offset: I64, whence: I32 = 0) -> Result[I64, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def sync() -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def size() -> Result[I64, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def truncate(new_size: I64) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def seek_set() -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def seek_cur() -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def seek_end() -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def str_less_fs(a: String, b: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_file(path: String) -> String?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def write_file(path: String, content: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def exists(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_file(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_dir(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_symlink(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_executable(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def file_size(path: String) -> I64?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def mkdir(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def remove(path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_entry_kind(raw: U8) -> DirEntryKind",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def list_dir(path: String) -> Result[Array[DirEntry], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def list_names(path: String) -> Result[Array[String], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_flags(p: String, flags: I32, mode: I32 = 420) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_read(p: String) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_write(p: String) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_rw(p: String) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_create(p: String, mode: I32 = 420) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_append(p: String, mode: I32 = 420) -> Result[File, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_raw_handle(h: I64, owns: Bool = true) -> File",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def stdin_file() -> File",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def stdout_file() -> File",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def stderr_file() -> File",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_bytes(p: String) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def write_bytes(p: String, data: Slice[U8]) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def rename(old_path: String, new_path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def chmod(p: String, mode: I32) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def symlink(target: String, link_path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def readlink(p: String) -> Result[String, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def realpath(p: String) -> Result[String, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def rmdir(p: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def temp_dir() -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def mkdir_all(dir_path: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def remove_all(target_path: String) -> Bool",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/hash/adler32",
      "scope": "std",
      "title": "std/hash/adler32",
      "shortName": "hash/adler32",
      "pkg": "std",
      "group": "Hashing & Checksums",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/hash/adler32.hln",
      "nogcModule": false,
      "summary": "@[nogc] RFC 1950 Adler-32 rolling and one-shot checksum.",
      "note": "",
      "importCode": "import \"std/hash/adler32\" as adler32",
      "example": "import \"std/hash/adler32\" as adler\n\nmsg = \"hello\"\nsum = adler.checksum(msg.slice(0, msg.len))\nputs(sum.to_string)",
      "consts": [
        {
          "sig": "const adler_mod: U32 = 65521",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "Adler32",
          "header": "class Adler32",
          "attrs": [],
          "doc": "",
          "fields": [
            "s1: U32",
            "s2: U32"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update(data: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update_byte(byte_v: U8) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def checksum(data: Slice[U8]) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/hash/crc32",
      "scope": "std",
      "title": "std/hash/crc32",
      "shortName": "hash/crc32",
      "pkg": "std",
      "group": "Hashing & Checksums",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/hash/crc32.hln",
      "nogcModule": false,
      "summary": "@[nogc] IEEE 802.3 CRC-32 checksum (polynomial 0xEDB88320, reflected) with streaming and one-shot APIs.",
      "note": "",
      "importCode": "import \"std/hash/crc32\" as crc32",
      "example": "import \"std/hash/crc32\" as crc32\n\nmsg = \"123456789\"\nsum = crc32.checksum(msg.slice(0, msg.len))",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "Crc32",
          "header": "class Crc32",
          "attrs": [],
          "doc": "",
          "fields": [
            "table: StaticArray[U32, 256]",
            "state: U32"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update(data: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update_byte(b: U8) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def crc32_byte_step(crc: U32, b: U8) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def checksum(data: Slice[U8]) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/hash/sha1",
      "scope": "std",
      "title": "std/hash/sha1",
      "shortName": "hash/sha1",
      "pkg": "std",
      "group": "Hashing & Checksums",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/hash/sha1.hln",
      "nogcModule": false,
      "summary": "FIPS 180-4 SHA-1 hash with streaming updates and @[nogc] digest computation.",
      "note": "",
      "importCode": "import \"std/hash/sha1\" as sha1",
      "example": "import \"std/hash/sha1\" as sha1\n\nhex_digest = sha1.sum_str_hex(\"abc\")",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "Sha1",
          "header": "class Sha1",
          "attrs": [],
          "doc": "",
          "fields": [
            "h: StaticArray[U32, 5]",
            "buf: StaticArray[U8, 64]",
            "buf_len: Usize",
            "total_len: U64"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def compress_block(blk: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update(data: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update_str(s: String) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish() -> StaticArray[U8, 20]",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish_hex() -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def rotl32(x: U32, n: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sum(data: Slice[U8]) -> StaticArray[U8, 20]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sum_hex(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sum_str_hex(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sha1_block_nogc(h: Ptr[U32], blk: Slice[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def digest(data: Slice[U8]) -> StaticArray[U8, 20]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/hash/sha256",
      "scope": "std",
      "title": "std/hash/sha256",
      "shortName": "hash/sha256",
      "pkg": "std",
      "group": "Hashing & Checksums",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/hash/sha256.hln",
      "nogcModule": false,
      "summary": "FIPS 180-4 SHA-256 cryptographic hash with streaming updates and @[nogc] 32-byte digest computation.",
      "note": "",
      "importCode": "import \"std/hash/sha256\" as sha256",
      "example": "import \"std/hash/sha256\" as sha256\n\nhex_digest = sha256.sum_str_hex(\"hello\")\nputs(\"sha256=#{hex_digest}\")",
      "consts": [
        {
          "sig": "const sha256_round_k: StaticArray[U32, 64] = [...]",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "Sha256",
          "header": "class Sha256",
          "attrs": [],
          "doc": "",
          "fields": [
            "h: StaticArray[U32, 8]",
            "k: StaticArray[U32, 64]",
            "buf: StaticArray[U8, 64]",
            "buf_len: Usize",
            "total_len: U64"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def compress_block(blk: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update(data: Slice[U8]) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def update_str(s: String) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish() -> StaticArray[U8, 32]",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def finish_hex() -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def rotr32(x: U32, n: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sum(data: Slice[U8]) -> StaticArray[U8, 32]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sum_hex(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sum_str_hex(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sha256_block_nogc(h: Ptr[U32], blk: Slice[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def digest(data: Slice[U8]) -> StaticArray[U8, 32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/hex",
      "scope": "std",
      "title": "std/hex",
      "shortName": "hex",
      "pkg": "std",
      "group": "Encoding & Data",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/hex.hln",
      "nogcModule": false,
      "summary": "Lowercase and uppercase hexadecimal encoding plus Result-returning strict decoding.",
      "note": "",
      "importCode": "import \"std/hex\" as hex\n# or short form:\nimport hex",
      "example": "import \"std/hex\" as hex\n\nmsg = \"hi\"\nencoded = hex.encode(msg.slice(0, msg.len))\ndecoded = hex.decode(encoded)?",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def nibble_lower(n: U8) -> U8",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def nibble_upper(n: U8) -> U8",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hex_digit_val(c: U8) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def encode(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def encode_upper(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode(s: String) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/http",
      "scope": "std",
      "title": "std/http",
      "shortName": "http",
      "pkg": "std",
      "group": "Networking & Web",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/http.hln",
      "nogcModule": false,
      "summary": "Binary-safe HTTP/1.1 client and server with HTTPS via std/tls, chunked decoding, gzip decompression, redirects, and SSE helpers.",
      "note": "HTTP/1.1 only; HTTP/2 is not implemented. HTTPS server mode is not implemented (client HTTPS uses std/tls).",
      "importCode": "import \"std/http\" as http\n# or short form:\nimport http",
      "example": "import \"std/http\" as http\n\nresp = http.get(\"https://example.com\")?\nputs(\"status=#{resp.status} len=#{resp.body.len}\")",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "HttpRequest",
          "header": "class HttpRequest",
          "attrs": [],
          "doc": "",
          "fields": [
            "method: String",
            "path: String",
            "query: String",
            "headers: StrMap",
            "body: String"
          ],
          "methods": [
            {
              "sig": "def initialize(@method: String, @path: String, @query: String, @headers: StrMap, @body: String)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def header(name: String) -> String?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def query_param(key: String) -> String?",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "HttpResponse",
          "header": "class HttpResponse",
          "attrs": [],
          "doc": "",
          "fields": [
            "status: I32",
            "reason: String",
            "content_type: String",
            "body: String",
            "body_bytes: Array[U8]",
            "header_names: Array[String]",
            "header_vals: Array[String]"
          ],
          "methods": [
            {
              "sig": "def initialize(@status: I32, @reason: String, @content_type: String, @body: String)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bytes() -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_body_bytes(raw: Array[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_header(name: String, val: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def header(name: String) -> String?",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "HttpConn",
          "header": "class HttpConn",
          "attrs": [],
          "doc": "",
          "fields": [
            "stream: TcpStream",
            "closed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@stream: TcpStream)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_request() -> Result[HttpRequest, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_response(resp: HttpResponse) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def start_sse(extra_headers: StrMap? = nil) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send_sse_event(data: String, event_name: String = \"\") -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send_sse_comment(text: String = \"keepalive\") -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "HttpServer",
          "header": "class HttpServer",
          "attrs": [],
          "doc": "",
          "fields": [
            "listener: TcpListener"
          ],
          "methods": [
            {
              "sig": "def initialize(@listener: TcpListener)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def local_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def accept_conn() -> Result[HttpConn, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def serve_one(handler: Fn(HttpRequest) -> HttpResponse) -> Result[Bool, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "WireHeadInfo",
          "header": "struct WireHeadInfo",
          "attrs": [],
          "doc": "",
          "fields": [
            "has_clen: Bool",
            "clen: Usize",
            "is_chunked: Bool",
            "status_code: I32",
            "err_msg: String"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def hex_nibble(b: U8) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def url_decode(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def ok_text(body: String) -> HttpResponse",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def ok_json(val: JsonValue) -> HttpResponse",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def ok_bytes(content_type: String, data: Slice[U8]) -> HttpResponse",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bad_request(msg: String = \"bad request\") -> HttpResponse",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def not_found(msg: String = \"not found\") -> HttpResponse",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def find_crlf_crlf(s: String) -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_has_crlf_or_nul(s: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_has_ctl_or_space(s: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_valid_header_name(s: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_strip_crlf_nul(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_request(raw: String) -> Result[HttpRequest, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def format_response_headers(resp: HttpResponse) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def format_response(resp: HttpResponse) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_response(raw: String) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_http_stream(stream: TcpStream) -> Result[String, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_listen(host: String = \"127.0.0.1\", port: U16 = 0) -> Result[HttpServer, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_request( host: String, port: U16, method: String, path: String, body: String = \"\", content_type: String = \"text/plain\", extra_headers: StrMap? = nil ) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_get(host: String, port: U16, path: String) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def http_post_json(host: String, port: U16, path: String, payload: JsonValue) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def find_crlf_crlf_bytes(buf: Slice[U8]) -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def find_crlf_at(buf: Slice[U8], start: Usize) -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_hex_chunk_size(line: Slice[U8]) -> Result[Usize, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def try_decode_chunked(buf: Slice[U8]) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_chunked_bytes(buf: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def inspect_wire_headers(head_sl: Slice[U8]) -> WireHeadInfo",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def finalize_wire_response(raw_bytes: Slice[U8], method: String) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def wire_buffer_complete(acc: Slice[U8], method: String) -> Result[Bool, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def exchange_tcp_http( u: Url, method: String, req_head: String, body: Slice[U8], timeout_ms: I64 ) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_tls_conn(u: Url, timeout_ms: I64, insecure_skip_verify: Bool) -> Result[TlsStream, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def exchange_tls_http( u: Url, method: String, req_head: String, body: Slice[U8], timeout_ms: I64, insecure_skip_verify: Bool ) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def dispatch_http_exchange( u: Url, method: String, req_head: String, body: Slice[U8], timeout_ms: I64, insecure_skip_verify: Bool ) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_redirect_status(code: I32) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def request_url( method: String, raw_url: String, body: Slice[U8], content_type: String = \"application/octet-stream\", extra_headers: StrMap? = nil, timeout_ms: I64 = 15000, max_redirects: I32 = 5, insecure_skip_verify: Bool = false ) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def get(raw_url: String, timeout_ms: I64 = 15000) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def get_bytes(raw_url: String, timeout_ms: I64 = 30000) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def post_json_url(raw_url: String, payload: JsonValue, timeout_ms: I64 = 15000) -> Result[HttpResponse, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/interop/v",
      "scope": "std",
      "title": "std/interop/v",
      "shortName": "interop/v",
      "pkg": "std",
      "group": "Interop & Memory",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/interop/v.hln",
      "nogcModule": false,
      "summary": "V 0.5+ C-ABI structs (VString, VArray, VDenseArray, VMapData, VMap) and shared-library loader helpers for H <-> V interop.",
      "note": "Typed wrappers for calling across the V C ABI in both GC and --no-gc V binaries.",
      "importCode": "import \"std/interop/v\" as v",
      "example": "import \"std/interop/v\" as v\n\nvs = v.string_from_h(\"hello from H\")\nputs(\"len=#{v.string_len(vs)}\")",
      "consts": [
        {
          "sig": "const v_flag_noslices: U32 = 0x01",
          "attrs": [],
          "doc": "V ArrayFlags bitmask constants (from vlib/builtin/array.v)"
        },
        {
          "sig": "const v_flag_noshrink: U32 = 0x02",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_nogrow: U32 = 0x04",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_nofree: U32 = 0x08",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_managed: U32 = 0x10",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_noscan_data: U32 = 0x20",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_is_slice: U32 = 0x40",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const v_flag_borrowed: U32 = 0x0C",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "VString",
          "header": "struct VString",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "V `string` ABI layout (`struct string { u8* str; isize len; isize is_lit; }`) is_lit == 1 marks borrowed/literal memory so V's autofree/GC never frees it.",
          "fields": [
            "str: Ptr[U8]?",
            "len: Isize",
            "is_lit: Isize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "VArray",
          "header": "struct VArray",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "V `array` ABI layout (`struct array { void* data; isize offset; isize len; isize cap; u32 flags; isize element_size; }`)",
          "fields": [
            "data: Ptr[Void]?",
            "offset: Isize",
            "len: Isize",
            "cap: Isize",
            "flags: U32",
            "element_size: Isize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "VDenseArray",
          "header": "struct VDenseArray",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "V `DenseArray` ABI layout (vlib/builtin/map.v, V 0.5+)",
          "fields": [
            "key_bytes: Isize",
            "value_bytes: Isize",
            "cap: Isize",
            "len: Isize",
            "deletes: U32",
            "key_alignment: U8",
            "value_alignment: U8",
            "all_deleted: Ptr[U8]?",
            "keys: Ptr[U8]?",
            "values: Ptr[U8]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "VMapData",
          "header": "struct VMapData",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "V `VMapData` ABI layout (vlib/builtin/map.v, V 0.5+)",
          "fields": [
            "key_bytes: Isize",
            "value_bytes: Isize",
            "even_index: U32",
            "cached_hashbits: U8",
            "shift: U8",
            "hash_kind: U8",
            "eq_kind: U8",
            "key_values: VDenseArray",
            "metas: Ptr[U32]?",
            "extra_metas: U32",
            "hash_fn: Ptr[Void]?",
            "key_eq_fn: Ptr[Void]?",
            "clone_fn: Ptr[Void]?",
            "free_fn: Ptr[Void]?",
            "count: Isize",
            "string_length_bits: U64",
            "string_first_bits: U64"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "VMap",
          "header": "struct VMap",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "V `map` ABI layout (`struct map { VMapData* data; }`)",
          "fields": [
            "data: Ptr[VMapData]?"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def string_from_cstr(ptr: Ptr[U8], len: Usize) -> VString",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Wraps a NUL-terminated C byte pointer + length as a borrowed V `string` (is_lit = 1)."
        },
        {
          "sig": "def string_from_h(s: String) -> VString",
          "attrs": [],
          "doc": "Borrows an H String as a V `string` (zero-copy; V will not free is_lit == 1 strings)."
        },
        {
          "sig": "def string_len(vs: VString) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns the byte length of a V `string`."
        },
        {
          "sig": "def string_is_empty(vs: VString) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns true if the V `string` is empty or null."
        },
        {
          "sig": "def string_is_literal(vs: VString) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns true if V marked the string as a literal / borrowed buffer."
        },
        {
          "sig": "def string_ptr(vs: VString) -> Ptr[U8]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Zero-copy raw byte pointer view over a V `string` (usable in @[nogc] code)."
        },
        {
          "sig": "def string_eq(a: VString, b: VString) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Byte-wise equality check between two V `string` values (zero allocations)."
        },
        {
          "sig": "def string_eq_h(vs: VString, s: String) -> Bool",
          "attrs": [],
          "doc": "Byte-wise equality check between a V `string` and an H `String` (zero allocations)."
        },
        {
          "sig": "def string_to_h(vs: VString) -> String",
          "attrs": [],
          "doc": "Copies a V `string` into a managed H String."
        },
        {
          "sig": "def array_from_raw(ptr: Ptr[Void]?, count: Usize, elem_size: Usize) -> VArray",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Wraps a raw element pointer + count + element byte size as a borrowed V `array`."
        },
        {
          "sig": "def array_from_ptr[T](ptr: Ptr[T], count: Usize) -> VArray",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Wraps a typed pointer + count as a borrowed V `[]T` view."
        },
        {
          "sig": "def array_from_slice[T](sl: Slice[T]) -> VArray",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Wraps an H `Slice[T]` as a borrowed V `[]T` view."
        },
        {
          "sig": "def array_len(a: VArray) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns the element count of a V `array`."
        },
        {
          "sig": "def array_elem_ptr(a: VArray, index: Usize) -> Ptr[Void]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns a bounds-checked pointer to element `index` of a V `array`. In V's `array` ABI, `a.data` is already shifted by `a.offset` for slices."
        },
        {
          "sig": "def array_get_i64(a: VArray, index: Usize) -> I64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Bounds-checked typed reads from V `[]T` arrays."
        },
        {
          "sig": "def array_get_i32(a: VArray, index: Usize) -> I32?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_u64(a: VArray, index: Usize) -> U64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_u32(a: VArray, index: Usize) -> U32?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_f64(a: VArray, index: Usize) -> F64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_f32(a: VArray, index: Usize) -> F32?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_u8(a: VArray, index: Usize) -> U8?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_bool(a: VArray, index: Usize) -> Bool?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_get_string(a: VArray, index: Usize) -> VString?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_set_i64(a: VArray, index: Usize, val: I64) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Bounds-checked typed writes into mutable V `[]T` arrays."
        },
        {
          "sig": "def array_set_f64(a: VArray, index: Usize, val: F64) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_set_u8(a: VArray, index: Usize, val: U8) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def array_to_h_i64(a: VArray) -> Array[I64]",
          "attrs": [],
          "doc": "Copies a V `[]i64` into a GC-managed H `Array[I64]`."
        },
        {
          "sig": "def array_to_h_f64(a: VArray) -> Array[F64]",
          "attrs": [],
          "doc": "Copies a V `[]f64` into a GC-managed H `Array[F64]`."
        },
        {
          "sig": "def array_to_h_strings(a: VArray) -> Array[String]",
          "attrs": [],
          "doc": "Copies a V `[]string` into a GC-managed H `Array[String]`."
        },
        {
          "sig": "def map_len(m: VMap) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns the live entry count of a V `map[K]V`."
        },
        {
          "sig": "def map_slot_count(m: VMap) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns the DenseArray slot count (including tombstones; filter with map_slot_alive)."
        },
        {
          "sig": "def map_slot_alive(m: VMap, slot: Usize) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns true if DenseArray slot `slot` holds a live (non-deleted) key-value pair."
        },
        {
          "sig": "def map_slot_key_ptr(m: VMap, slot: Usize) -> Ptr[Void]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns a raw pointer to the key stored in live DenseArray slot `slot`."
        },
        {
          "sig": "def map_slot_val_ptr(m: VMap, slot: Usize) -> Ptr[Void]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Returns a raw pointer to the value stored in live DenseArray slot `slot`."
        },
        {
          "sig": "def map_find_string_slot(m: VMap, key: VString) -> Usize?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Finds the DenseArray slot matching a VString key in a `map[string]V`."
        },
        {
          "sig": "def map_has_string(m: VMap, key: String) -> Bool",
          "attrs": [],
          "doc": "Returns true if a V `map[string]V` contains `key`."
        },
        {
          "sig": "def map_get_string_i64(m: VMap, key: String) -> I64?",
          "attrs": [],
          "doc": "Looks up an `i64` value in a V `map[string]i64`."
        },
        {
          "sig": "def map_get_string_f64(m: VMap, key: String) -> F64?",
          "attrs": [],
          "doc": "Looks up an `f64` value in a V `map[string]f64`."
        },
        {
          "sig": "def map_get_string_string(m: VMap, key: String) -> String?",
          "attrs": [],
          "doc": "Looks up a `string` value in a V `map[string]string`."
        },
        {
          "sig": "def map_get_i64_i64(m: VMap, key: I64) -> I64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Looks up an `i64` value in a V `map[i64]i64`."
        },
        {
          "sig": "def open_lib(path: String) -> DynLib?",
          "attrs": [],
          "doc": "Loads a compiled V shared library (`v -shared -o libfoo foo.v`) via `std/ffi`."
        },
        {
          "sig": "def open_lib_cstr(path: Ptr[U8]) -> DynLib?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def init_v_gc(lib: DynLib) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Initializes V's GC runtime inside a loaded V shared library if `GC_init` is exported."
        }
      ]
    },
    {
      "id": "std/io",
      "scope": "std",
      "title": "std/io",
      "shortName": "io",
      "pkg": "std",
      "group": "Files & I/O",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/io.hln",
      "nogcModule": false,
      "summary": "Growable ByteBuf builder, cursor-based SliceReader, buffered File line reader (BufReader), and copy_chunked.",
      "note": "",
      "importCode": "import \"std/io\" as io\n# or short form:\nimport io",
      "example": "import \"std/io\" as io\n\nbb = ByteBuf.new()\nbb.write_str(\"header:\")\nbb.write_byte(10)\nraw = bb.as_slice()",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "ByteBuf",
          "header": "class ByteBuf",
          "attrs": [],
          "doc": "",
          "fields": [
            "data: Array[U8]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def is_empty() -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def clear() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_byte(b: U8) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_slice(sl: Slice[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_str(s: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_zeros(count: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def as_slice() -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def to_string() -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "SliceReader",
          "header": "class SliceReader",
          "attrs": [],
          "doc": "",
          "fields": [
            "data: Slice[U8]",
            "pos: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize(@data: Slice[U8])",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remaining() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(dst: Slice[U8]) -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_at(dst: Slice[U8], offset: Usize) -> Usize",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "BufReader",
          "header": "class BufReader",
          "attrs": [],
          "doc": "",
          "fields": [
            "file: File",
            "buf: Slice[U8]",
            "pos: Usize",
            "filled: Usize",
            "eof: Bool",
            "freed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@file: File, buf_size: Usize = 4096)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def refill() -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read(dst: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_line() -> Result[String?, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def copy_chunked(src: File, dst: File, chunk_size: Usize = 65536) -> Result[U64, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/json",
      "scope": "std",
      "title": "std/json",
      "shortName": "json",
      "pkg": "std",
      "group": "Encoding & Data",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/json.hln",
      "nogcModule": false,
      "summary": "Recursive-descent JSON parser (JsonValue / JsonParser) and compact serializer (stringify).",
      "note": "",
      "importCode": "import \"std/json\" as json\n# or short form:\nimport json",
      "example": "import \"std/json\" as json\n\nval = json.parse(\"{\\\"ok\\\":true,\\\"count\\\":3}\")?\nn = json.obj_get_i64(val, \"count\") ?? 0\nout = json.stringify(val)",
      "consts": [],
      "types": [
        {
          "kind": "enum",
          "name": "JsonValue",
          "header": "enum JsonValue",
          "attrs": [],
          "doc": "",
          "fields": [
            "jnull",
            "jbool(Bool)",
            "jnum(F64)",
            "jstr(String)",
            "jarr(Array[JsonValue])",
            "jobj(Array[JsonField])"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "JsonField",
          "header": "class JsonField",
          "attrs": [],
          "doc": "",
          "fields": [
            "key: String",
            "val: JsonValue"
          ],
          "methods": [
            {
              "sig": "def initialize(@key: String, @val: JsonValue)",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "JsonParser",
          "header": "class JsonParser",
          "attrs": [],
          "doc": "",
          "fields": [
            "src: String",
            "pos: Usize",
            "depth: I32"
          ],
          "methods": [
            {
              "sig": "def initialize(@src: String)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def skip_ws() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def peek() -> U8",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def match_kw(kw: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parse_string() -> Result[String, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parse_number() -> Result[F64, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parse_value() -> Result[JsonValue, String]",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def j_null() -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_bool(b: Bool) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_num(n: F64) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_int(n: I64) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_str(s: String) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_arr(xs: Array[JsonValue]) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def j_obj(fields: Array[JsonField]) -> JsonValue",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_bool(v: JsonValue) -> Bool?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_f64(v: JsonValue) -> F64?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_i64(v: JsonValue) -> I64?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_str(v: JsonValue) -> String?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_arr(v: JsonValue) -> Array[JsonValue]?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def as_obj(v: JsonValue) -> Array[JsonField]?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def obj_get(v: JsonValue, key: String) -> JsonValue?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def obj_get_str(v: JsonValue, key: String) -> String?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def obj_get_i64(v: JsonValue, key: String) -> I64?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def obj_get_bool(v: JsonValue, key: String) -> Bool?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hex_digit_lower(v: U8) -> U8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def push_utf8_cp_json(out: Array[U8], cp: U32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def escape_json_str(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def stringify(v: JsonValue) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse(src: String) -> Result[JsonValue, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/map",
      "scope": "std",
      "title": "std/map",
      "shortName": "map",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/map.hln",
      "nogcModule": false,
      "summary": "Open-addressed FNV-1a string maps (StrMap, StrIntMap, StrKeyMap[V]) plus linear-scan generic Map[K, V] and Set[T].",
      "note": "StrMap, StrIntMap, and StrKeyMap[V] hash keys with fnv1a; generic Map[K, V] and Set[T] use linear scan.",
      "importCode": "import \"std/map\" as map\n# or short form:\nimport map",
      "example": "import \"std/map\" as map\n\ncounts = StrIntMap.new()\ncounts.set(\"apples\", 3)\nputs(\"apples=#{counts.get(\"apples\") ?? 0}\")",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "StrIntMap",
          "header": "class StrIntMap",
          "attrs": [],
          "doc": "",
          "fields": [
            "keys: Array[String]",
            "vals: Array[I64]",
            "states: Array[U8]",
            "count: Usize",
            "used: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def alloc_table(cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def rehash(new_cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set(key: String, val: I64) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get(key: String) -> I64?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remove(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def all_keys() -> Array[String]",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "StrMap",
          "header": "class StrMap",
          "attrs": [],
          "doc": "",
          "fields": [
            "keys: Array[String]",
            "vals: Array[String]",
            "states: Array[U8]",
            "count: Usize",
            "used: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def alloc_table(cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def rehash(new_cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set(key: String, val: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get(key: String) -> String?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remove(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def all_keys() -> Array[String]",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Map[K, V]",
          "header": "class Map[K, V]",
          "attrs": [],
          "doc": "Generic associative map for any ==-comparable key K and value V.",
          "fields": [
            "keys: Array[K]",
            "vals: Array[V]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def is_empty() -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set(key: K, val: V) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get(key: K) -> V?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has(key: K) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remove(key: K) -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "StrKeyMap[V]",
          "header": "class StrKeyMap[V]",
          "attrs": [],
          "doc": "Generic O(1) FNV-1a hash map with String keys and arbitrary value type V.",
          "fields": [
            "keys: Array[String]",
            "vals: Array[V?]",
            "states: Array[U8]",
            "count: Usize",
            "used: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def alloc_table(cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def rehash(new_cap: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set(key: String, val: V) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def get(key: String) -> V?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remove(key: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def all_keys() -> Array[String]",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Set[T]",
          "header": "class Set[T]",
          "attrs": [],
          "doc": "Generic set for any ==-comparable element type T.",
          "fields": [
            "items: Array[T]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def len() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def has(val: T) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def add(val: T) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def remove(val: T) -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def fnv1a(s: String) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/math",
      "scope": "std",
      "title": "std/math",
      "shortName": "math",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/math.hln",
      "nogcModule": true,
      "summary": "@[nogc] pure-H integer, float, and trigonometric math helpers plus compatibility libm externs.",
      "note": "Pure-H helpers (*_f64, *_f32) need zero libm; legacy sqrt/floor/ceil/sin/cos externs stay for compatibility.",
      "importCode": "import \"std/math\" as math\n# or short form:\nimport math",
      "example": "import \"std/math\" as math\n\nroot = math.sqrt_f64(81.0)\ns = math.sin_f64(math.half_pi)\ng = math.gcd(48, 18)",
      "consts": [
        {
          "sig": "const pi: F64 = 3.14159265358979323846",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tau: F64 = 6.28318530717958647692",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const half_pi: F64 = 1.57079632679489661923",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const euler: F64 = 2.71828182845904523536",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ln2: F64 = 0.69314718055994530942",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ln10: F64 = 2.30258509299404568402",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const sqrt2: F64 = 1.41421356237309504880",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "extern \"C\" def sqrt(x: F64) -> F64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "extern \"C\" def floor(x: F64) -> F64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "extern \"C\" def ceil(x: F64) -> F64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "extern \"C\" def sin(x: F64) -> F64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "extern \"C\" def cos(x: F64) -> F64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def abs_i64(x: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def min_i64(a: I64, b: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def max_i64(a: I64, b: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def clamp_i64(x: I64, lo: I64, hi: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def abs_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def min_f64(a: F64, b: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def max_f64(a: F64, b: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def clamp_f64(x: F64, lo: F64, hi: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pow_i64(base: I64, exp: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gcd(a: I64, b: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lcm(a: I64, b: I64) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f64_pos_inf() -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f64_nan() -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_nan_f64(x: F64) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_inf_f64(x: F64) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_finite_f64(x: F64) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_nan_f32(x: F32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_inf_f32(x: F32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_finite_f32(x: F32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def abs_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def min_f32(a: F32, b: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def max_f32(a: F32, b: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def clamp_f32(x: F32, lo: F32, hi: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sqrt_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sqrt_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def floor_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def floor_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ceil_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ceil_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def round_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def round_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def trunc_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def trunc_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lerp_f64(a: F64, b: F64, t: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lerp_f32(a: F32, b: F32, t: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def smoothstep_f64(edge0: F64, edge1: F64, x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def smoothstep_f32(edge0: F32, edge1: F32, x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def deg_to_rad(deg: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rad_to_deg(rad: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def deg_to_rad_f32(deg: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rad_to_deg_f32(rad: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fmod_f64(x: F64, y: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fmod_f32(x: F32, y: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def kernel_sin_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def kernel_cos_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def reduce_pio2_f64(x_in: F64, out_r: Ptr[F64]) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sin_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cos_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def tan_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def atan_small_f64(z: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def atan_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def atan2_f64(y: F64, x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def asin_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def acos_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def exp_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ln_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pow_f64(base: F64, exp: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sin_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cos_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def tan_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def atan_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def atan2_f32(y: F32, x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def asin_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def acos_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def exp_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ln_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pow_f32(base: F32, exp: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/net",
      "scope": "std",
      "title": "std/net",
      "shortName": "net",
      "pkg": "std",
      "group": "Networking & Web",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/net.hln",
      "nogcModule": false,
      "summary": "DNS resolution (resolve) and dual-stack IPv4/IPv6 TCP and UDP sockets with timeouts.",
      "note": "Raw TCP and UDP sockets; wrap TcpStream with std/tls for encrypted connections.",
      "importCode": "import \"std/net\" as net\n# or short form:\nimport net",
      "example": "import \"std/net\" as net\n\naddrs = net.resolve(\"example.com\")?\nsock = net.tcp_connect_timeout(\"127.0.0.1\", 8080, 5000)?\ndefer sock.close()\n_ = sock.write_str(\"PING\\n\")?",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "TcpStream",
          "header": "class TcpStream",
          "attrs": [],
          "doc": "",
          "fields": [
            "handle: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@handle: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_str(data: String) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_bytes(data: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_str(max_bytes: Usize) -> Result[String, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bytes(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_timeout_ms(timeout_ms: I64) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_handle() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def detach() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TcpListener",
          "header": "class TcpListener",
          "attrs": [],
          "doc": "",
          "fields": [
            "handle: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@handle: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def local_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def accept() -> Result[TcpStream, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_timeout_ms(timeout_ms: I64) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_handle() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def detach() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "UdpSocket",
          "header": "class UdpSocket",
          "attrs": [],
          "doc": "",
          "fields": [
            "handle: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@handle: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def local_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send_to(host: String, port: U16, data: String) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def recv(max_bytes: Usize) -> Result[String, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_timeout_ms(timeout_ms: I64) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_handle() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def detach() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def resolve(host: String) -> Result[Array[String], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def tcp_listen(host: String, port: U16) -> Result[TcpListener, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def tcp_connect_timeout(host: String, port: U16, timeout_ms: I64) -> Result[TcpStream, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def tcp_connect(host: String, port: U16) -> Result[TcpStream, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def udp_bind(host: String, port: U16) -> Result[UdpSocket, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/path",
      "scope": "std",
      "title": "std/path",
      "shortName": "path",
      "pkg": "std",
      "group": "Files & I/O",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/path.hln",
      "nogcModule": false,
      "summary": "Cross-platform slash and backslash path inspection and manipulation (dirname, basename, extension, stem, join).",
      "note": "",
      "importCode": "import \"std/path\" as path\n# or short form:\nimport path",
      "example": "import \"std/path\" as path\n\np = path.join(\"src\", \"main.hln\")\nputs(\"base=#{path.basename(p)} ext=#{path.extension(p)}\")",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def is_sep(ch: U8) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def strip_trailing_seps(path: String) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_abs_path(p: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def dirname(path: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def basename(path: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def extension(path: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def stem(path: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def join(a: String, b: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def has_ext(path: String, ext: String) -> Bool",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/process",
      "scope": "std",
      "title": "std/process",
      "shortName": "process",
      "pkg": "std",
      "group": "OS & CLI",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/process.hln",
      "nogcModule": false,
      "summary": "Child process execution (spawn_argv, run_argv, capture, spawn_piped), argv helpers, look_path, stdout/stderr, and signal interruption.",
      "note": "",
      "importCode": "import \"std/process\" as process\n# or short form:\nimport process",
      "example": "import \"std/process\" as proc\n\nout = proc.capture(\"uname\", [\"-s\"])?\nputs(\"status=#{out.status} out=#{out.stdout}\")",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "ProcessOutput",
          "header": "struct ProcessOutput",
          "attrs": [],
          "doc": "",
          "fields": [
            "status: I32",
            "stdout: String",
            "stderr: String"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "ChildProcess",
          "header": "class ChildProcess",
          "attrs": [],
          "doc": "",
          "fields": [
            "pid: I32",
            "waited: Bool",
            "exit_code: I32"
          ],
          "methods": [
            {
              "sig": "def initialize(@pid: I32)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def wait() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def kill(sig: I32 = 15) -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "PipedProcess",
          "header": "class PipedProcess",
          "attrs": [],
          "doc": "",
          "fields": [
            "pid: I32",
            "stdin: File",
            "stdout: File",
            "stderr: File",
            "waited: Bool",
            "exit_code: I32"
          ],
          "methods": [
            {
              "sig": "def initialize(@pid: I32, @stdin: File, @stdout: File, @stderr: File)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close_pipes() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def wait() -> Result[I32, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def kill(sig: I32 = 15) -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def argc() -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def argv(idx: I32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def args() -> Array[String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run(cmd: String) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pid() -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def eputs(msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def spawn_argv(prog: String, argv_list: Array[String]) -> Result[ChildProcess, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_argv(prog: String, argv_list: Array[String]) -> Result[I32, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def capture(prog: String, argv_list: Array[String]) -> Result[ProcessOutput, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def exe_path() -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def print(msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def flush_stdout() -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def exit(code: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def watch_interrupt() -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def interrupted() -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def reset_interrupt() -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def look_path(name: String) -> String?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def spawn_piped(prog: String, argv_list: Array[String]) -> Result[PipedProcess, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/rand",
      "scope": "std",
      "title": "std/rand",
      "shortName": "rand",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/rand.hln",
      "nogcModule": false,
      "summary": "OS cryptographic randomness backed by getrandom on Linux and BCryptGenRandom on Windows.",
      "note": "",
      "importCode": "import \"std/rand\" as rand\n# or short form:\nimport rand",
      "example": "import \"std/rand\" as rand\n\ntoken = rand.hex_token(16)?\nn = rand.u64()?",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def fill_bytes(buf: Slice[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bytes(n: Usize) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def u64() -> Result[U64, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hex_token(num_bytes: Usize) -> Result[String, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/result",
      "scope": "std",
      "title": "std/result",
      "shortName": "result",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/result.hln",
      "nogcModule": false,
      "summary": "Generic Result[T, E] tagged enum and combinators supporting postfix ? propagation.",
      "note": "",
      "importCode": "import \"std/result\" as result\n# or short form:\nimport result",
      "example": "import \"std/result\" as result\n\ndef safe_div(a: I64, b: I64) -> Result[I64, String]\n  if b == 0\n    return Result[I64, String].err(\"zero divisor\")\n  end\n  Result[I64, String].ok(a / b)\nend",
      "consts": [],
      "types": [
        {
          "kind": "enum",
          "name": "Result[T, E]",
          "header": "enum Result[T, E]",
          "attrs": [],
          "doc": "",
          "fields": [
            "ok(T)",
            "err(E)"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def is_ok[T, E](r: Result[T, E]) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def is_err[T, E](r: Result[T, E]) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def unwrap_or[T, E](r: Result[T, E], fallback: T) -> T",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/str",
      "scope": "std",
      "title": "std/str",
      "shortName": "str",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/str.hln",
      "nogcModule": false,
      "summary": "@[nogc] ASCII search/parsing (starts_with, ends_with, index_of, parse_i64, parse_u64) and string splitting/trimming/case helpers.",
      "note": "",
      "importCode": "import \"std/str\" as str\n# or short form:\nimport str",
      "example": "import \"std/str\" as str\n\nparts = str.split(\"a,b,c\", ',')\nclean = str.trim(\"  hello  \")\nn = str.parse_i64(\"42\") ?? 0",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def is_space(c: U8) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def starts_with(s: String, prefix: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ends_with(s: String, suffix: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def index_of(s: String, needle: String) -> Usize?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def contains(s: String, needle: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def trim(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def split(s: String, sep: U8) -> Array[String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def join(parts: Array[String], sep: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def repeat(s: String, count: I64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def to_upper(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def to_lower(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_i64(s: String) -> I64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def parse_u64(s: String) -> U64?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def equal_fold(a: String, b: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def replace_all(s: String, old: String, rep: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def trim_right(s: String, cutset: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fields(s: String) -> Array[String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/sync",
      "scope": "std",
      "title": "std/sync",
      "shortName": "sync",
      "pkg": "std",
      "group": "Concurrency",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/sync.hln",
      "nogcModule": false,
      "summary": "@[nogc] hardware atomic types (AtomicI32, AtomicU32, AtomicI64, AtomicU64, AtomicUsize, AtomicBool), fences, and SpinLock.",
      "note": "Operations lower directly to LLVM atomic instructions.",
      "importCode": "import \"std/sync\" as sync\n# or short form:\nimport sync",
      "example": "import \"std/sync\" as sync\n\ncounter = AtomicI64.new(0)\n_ = counter.fetch_add(1)\nval = counter.load_acquire()",
      "consts": [
        {
          "sig": "const ord_monotonic: I32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ord_acquire: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ord_release: I32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ord_acq_rel: I32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ord_seq_cst: I32 = 4",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "AtomicI32",
          "header": "struct AtomicI32",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "val: I32"
          ],
          "methods": [
            {
              "sig": "mut def load() -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_monotonic() -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: I32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: I32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_monotonic(v: I32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_add(delta: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_sub(delta: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_and(mask: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_or(mask: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_xor(mask: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: I32, desired: I32) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cmpxchg(expected: I32, desired: I32) -> I32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "AtomicU32",
          "header": "struct AtomicU32",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "val: U32"
          ],
          "methods": [
            {
              "sig": "mut def load() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_monotonic() -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: U32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: U32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_monotonic(v: U32) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_add(delta: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_sub(delta: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_and(mask: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_or(mask: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_xor(mask: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: U32, desired: U32) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cmpxchg(expected: U32, desired: U32) -> U32",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "AtomicI64",
          "header": "struct AtomicI64",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "val: I64"
          ],
          "methods": [
            {
              "sig": "mut def load() -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_monotonic() -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: I64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: I64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_monotonic(v: I64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_add(delta: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_sub(delta: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_and(mask: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_or(mask: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_xor(mask: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: I64, desired: I64) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cmpxchg(expected: I64, desired: I64) -> I64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "AtomicU64",
          "header": "struct AtomicU64",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "val: U64"
          ],
          "methods": [
            {
              "sig": "mut def load() -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_monotonic() -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: U64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: U64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_monotonic(v: U64) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_add(delta: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_sub(delta: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_and(mask: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_or(mask: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_xor(mask: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: U64, desired: U64) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cmpxchg(expected: U64, desired: U64) -> U64",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "AtomicUsize",
          "header": "struct AtomicUsize",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "val: Usize"
          ],
          "methods": [
            {
              "sig": "mut def load() -> Usize",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> Usize",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: Usize) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: Usize) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: Usize) -> Usize",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_add(delta: Usize) -> Usize",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def fetch_sub(delta: Usize) -> Usize",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: Usize, desired: Usize) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "AtomicBool",
          "header": "struct AtomicBool",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "raw: U8"
          ],
          "methods": [
            {
              "sig": "mut def load() -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def load_acquire() -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store(v: Bool) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def store_release(v: Bool) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def swap(v: Bool) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def cas(expected: Bool, desired: Bool) -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "SpinLock",
          "header": "struct SpinLock",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "state: U32"
          ],
          "methods": [
            {
              "sig": "mut def try_lock() -> Bool",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def lock() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "mut def unlock() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def fence_seq_cst() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fence_acquire() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fence_release() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fence_acq_rel() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu_pause() -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/test",
      "scope": "std",
      "title": "std/test",
      "shortName": "test",
      "pkg": "std",
      "group": "Testing & Diagnostics",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/test.hln",
      "nogcModule": false,
      "summary": "Native assertion helpers integrated with hlc test runner output.",
      "note": "",
      "importCode": "import \"std/test\" as test\n# or short form:\nimport test",
      "example": "import \"std/test\" as test\n\ndef test_addition() -> Void\n  test.assert_eq_i64(2 + 2, 4, \"math check\")\nend",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def reset_counts() -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fail_count() -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def check_count() -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fail(msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert(cond: Bool, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_eq[T](actual: T, expected: T, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_neq[T](actual: T, unexpected: T, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_eq_i64(actual: I64, expected: I64, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_eq_u64(actual: U64, expected: U64, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_eq_str(actual: String, expected: String, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def assert_eq_bool(actual: Bool, expected: Bool, msg: String) -> Void",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/thread",
      "scope": "std",
      "title": "std/thread",
      "shortName": "thread",
      "pkg": "std",
      "group": "Concurrency",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/thread.hln",
      "nogcModule": false,
      "summary": "GC-registered OS threads (POSIX pthreads / Win32 threads), Mutex, CondVar, and typed Channel[T].",
      "note": "",
      "importCode": "import \"std/thread\" as thread\n# or short form:\nimport thread",
      "example": "import \"std/thread\" as thread\n\nch = Channel[I64].new()\ndefer ch.destroy()\nt = thread.spawn(fn() -> Void do\n  _ = ch.send(99)\nend)\nval = ch.recv() ?? 0\n_ = t.join()",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "RawClosurePair",
          "header": "struct RawClosurePair",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fn_ptr: Ptr[Void]",
            "env_ptr: Ptr[Void]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "TaskSlot",
          "header": "struct TaskSlot",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "task: Fn() -> Void"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "Thread",
          "header": "class Thread",
          "attrs": [],
          "doc": "",
          "fields": [
            "handle: U64",
            "slot_keepalive: Ptr[Void]?",
            "joined: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@handle: U64, @slot_keepalive: Ptr[Void]?)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def join() -> Bool",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Mutex",
          "header": "class Mutex",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[Void]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def lock() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def unlock() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "CondVar",
          "header": "class CondVar",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[Void]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def wait(mtx: Mutex) -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def signal() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def broadcast() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [
                "@[nogc]"
              ],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Channel[T]",
          "header": "class Channel[T]",
          "attrs": [],
          "doc": "",
          "fields": [
            "mtx: Mutex",
            "cv: CondVar",
            "items: Array[T]",
            "head: Usize",
            "closed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send(val: T) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def recv() -> T?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def spawn(task: Fn() -> Void) -> Thread",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/time",
      "scope": "std",
      "title": "std/time",
      "shortName": "time",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/time.hln",
      "nogcModule": false,
      "summary": "@[nogc] wall-clock and monotonic nanosecond timers, sleep_ms, Stopwatch, and UTC DateTime decomposition.",
      "note": "",
      "importCode": "import \"std/time\" as time\n# or short form:\nimport time",
      "example": "import \"std/time\" as time\n\nsw = Stopwatch.new()\ntime.sleep_ms(10)\nputs(\"elapsed=#{sw.elapsed_ms()}ms\")",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "Stopwatch",
          "header": "class Stopwatch",
          "attrs": [],
          "doc": "",
          "fields": [
            "start_ns: I64"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def elapsed_ns() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def elapsed_ms() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def reset() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "struct",
          "name": "DateTime",
          "header": "struct DateTime",
          "attrs": [],
          "doc": "",
          "fields": [
            "year: I32",
            "month: I32",
            "day: I32",
            "hour: I32",
            "minute: I32",
            "second: I32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def now_ns() -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def now_ms() -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def monotonic_ns() -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def monotonic_ms() -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sleep_ms(ms: I64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def utc_from_unix_sec(sec: I64) -> DateTime",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def now_utc() -> DateTime",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/tls",
      "scope": "std",
      "title": "std/tls",
      "shortName": "tls",
      "pkg": "std",
      "group": "Networking & Web",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/tls.hln",
      "nogcModule": false,
      "summary": "OS-verified client TLS 1.2/1.3 streams using OpenSSL via dlopen on POSIX and Schannel on Windows.",
      "note": "Client-side TLS only; TLS server acceptors are not supported.",
      "importCode": "import \"std/tls\" as tls\n# or short form:\nimport tls",
      "example": "import \"std/tls\" as tls\n\nstream = tls.connect(\"example.com\", 443, 5000)?\ndefer stream.close()\n_ = stream.write_str(\"GET / HTTP/1.0\\r\\nHost: example.com\\r\\n\\r\\n\")?",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "TlsStream",
          "header": "class TlsStream",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[Void]?",
            "sock_handle: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[Void]?, @sock_handle: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_timeout_ms(timeout_ms: I64) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_bytes(data: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_str(data: String) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_bytes(buf: Slice[U8]) -> Result[Usize, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_str(max_bytes: Usize) -> Result[String, String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def wrap_client(tcp: TcpStream, server_name: String, insecure_skip_verify: Bool = false) -> Result[TlsStream, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def connect(host: String, port: U16 = 443, timeout_ms: I64 = 15000) -> Result[TlsStream, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def connect_insecure(host: String, port: U16, timeout_ms: I64 = 15000) -> Result[TlsStream, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/unicode",
      "scope": "std",
      "title": "std/unicode",
      "shortName": "unicode",
      "pkg": "std",
      "group": "Core & Collections",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/unicode.hln",
      "nogcModule": false,
      "summary": "Unicode 16.0.0 UTF-8 codec, General Category lookup, digit queries, and case mappings/folding.",
      "note": "Core codepoint, UTF-8, and buffer routines are @[nogc]; to_lower/to_upper/casefold/runes/from_runes require GC and libc (no UCA collation or NFC/NFD normalization).",
      "importCode": "import \"std/unicode\" as unicode\n# or short form:\nimport unicode",
      "example": "import \"std/unicode\" as unicode\n\nstep = unicode.decode_utf8(\"λ\", 0)\nis_let = unicode.is_letter(step.cp)\nfolded = unicode.casefold(\"Straße\")",
      "consts": [
        {
          "sig": "const replacement_char: U32 = 0xFFFD",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const max_rune: U32 = 0x10FFFF",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ascii_cats: StaticArray[U8, 128] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const cat_ranges: StaticArray[U64, 3336] = [...]",
          "attrs": [],
          "doc": "Packed Unicode 16.0.0 General Category runs (non-ASCII, non-surrogate, non-PUA, assigned): bits 0..20 = hi, bits 21..41 = lo, bits 42..46 = Category"
        },
        {
          "sig": "const case_delta_bias: I64 = 0x20000",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lower_1to1: StaticArray[U64, 186] = [...]",
          "attrs": [],
          "doc": "Packed 1-to-1 case delta runs (stride 1 or 2, strictly disjoint): bits 0..20 = hi, bits 21..41 = lo, bit 42 = stride_2, bits 43..60 = delta + 0x20000"
        },
        {
          "sig": "const upper_1to1: StaticArray[U64, 199] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const title_1to1: StaticArray[U64, 201] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const fold_1to1: StaticArray[U64, 200] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lower_multi: StaticArray[U64, 1] = [...]",
          "attrs": [],
          "doc": "Packed 1-to-N special case mappings (up to 3 scalars): bits 0..13 = c0, bits 14..27 = c1, bits 28..41 = c2 (0 if len==2), bits 42..57 = src"
        },
        {
          "sig": "const upper_multi: StaticArray[U64, 102] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const title_multi: StaticArray[U64, 48] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const fold_multi: StaticArray[U64, 104] = [...]",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "enum",
          "name": "Category",
          "header": "enum Category",
          "attrs": [
            "@[repr(U8)]"
          ],
          "doc": "",
          "fields": [
            "cn = 0",
            "cc = 1",
            "cf = 2",
            "co = 3",
            "cs = 4",
            "ll = 5",
            "lm = 6",
            "lo = 7",
            "lt = 8",
            "lu = 9",
            "mc = 10",
            "me = 11",
            "mn = 12",
            "nd = 13",
            "nl = 14",
            "no = 15",
            "pc = 16",
            "pd = 17",
            "pe = 18",
            "pf = 19",
            "pi = 20",
            "po = 21",
            "ps = 22",
            "sc = 23",
            "sk = 24",
            "sm = 25",
            "so = 26",
            "zl = 27",
            "zp = 28",
            "zs = 29"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "DecodeResult",
          "header": "struct DecodeResult",
          "attrs": [],
          "doc": "",
          "fields": [
            "cp: U32",
            "size: Usize",
            "ok: Bool"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "ExpandedRune",
          "header": "struct ExpandedRune",
          "attrs": [],
          "doc": "",
          "fields": [
            "c0: U32",
            "c1: U32",
            "c2: U32",
            "len: U8"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def is_valid_scalar(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def utf8_len(cp: U32) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_cont(b: U8) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def decode_utf8_bytes(data: Ptr[U8], len: Usize, offset: Usize) -> DecodeResult",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def decode_utf8_slice(data: Slice[U8], offset: Usize) -> DecodeResult",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def decode_utf8(s: String, offset: Usize) -> DecodeResult",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def encode_utf8(cp: U32, out: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def encode_utf8_lossy(cp: U32, out: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_valid_utf8_bytes(data: Slice[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_valid_utf8(s: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_char_boundary(s: String, idx: Usize) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def char_count_bytes(data: Slice[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def char_count(s: String) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def find_cat_entry(cp: U32) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_pua(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def category(cp: U32) -> Category",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def category_name(cat: Category) -> String",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_ascii(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_upper(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_lower(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_title(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_letter(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_mark(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_digit(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def digit_value(cp: U32) -> I32?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_number(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_punct(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_symbol(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_separator(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_control(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_space(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_whitespace(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_alphanumeric(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_graphic(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_print(cp: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lookup_case_1to1(tbl: Ptr[U64], len: Usize, cp: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lookup_case_multi(tbl: Ptr[U64], len: Usize, cp: U32) -> ExpandedRune",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def to_lower_cp(cp: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def to_upper_cp(cp: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def to_title_cp(cp: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fold_cp(cp: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def expand_lower_cp(cp: U32) -> ExpandedRune",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def expand_upper_cp(cp: U32) -> ExpandedRune",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def expand_title_cp(cp: U32) -> ExpandedRune",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def expand_fold_cp(cp: U32) -> ExpandedRune",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def equal_fold_bytes(a: Slice[U8], b: Slice[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def equal_fold(a: String, b: String) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def map_case_bytes(src: Slice[U8], out: Ptr[U8]?, cap: Usize, mode: U8) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def to_lower_buf(s: String, out: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def to_upper_buf(s: String, out: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def casefold_buf(s: String, out: Ptr[U8], cap: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def map_case_string(s: String, mode: U8) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def to_lower(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def to_upper(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def casefold(s: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def encode_rune(cp: U32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def runes(s: String) -> Array[U32]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def from_runes(cps: Slice[U32]) -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/url",
      "scope": "std",
      "title": "std/url",
      "shortName": "url",
      "pkg": "std",
      "group": "Networking & Web",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/url.hln",
      "nogcModule": false,
      "summary": "URL parser, Host header formatter, and relative redirect resolver supporting IPv6 bracketed hosts.",
      "note": "",
      "importCode": "import \"std/url\" as url\n# or short form:\nimport url",
      "example": "import \"std/url\" as url\n\nu = url.parse(\"https://example.com:8443/api?v=1\")?\nputs(\"origin=#{u.origin()} target=#{u.request_target()}\")",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "Url",
          "header": "struct Url",
          "attrs": [],
          "doc": "",
          "fields": [
            "scheme: String",
            "host: String",
            "port: U16",
            "path: String",
            "query: String"
          ],
          "methods": [
            {
              "sig": "def default_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def request_target() -> String",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bracketed_host() -> String",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def host_header() -> String",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def origin() -> String",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def to_string() -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def parse_port_str(s: String) -> U16?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse(raw: String) -> Result[Url, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def base_dir_path(p: String) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def resolve_redirect(base: Url, location: String) -> Result[Url, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "std/utf16",
      "scope": "std",
      "title": "std/utf16",
      "shortName": "utf16",
      "pkg": "std",
      "group": "Encoding & Data",
      "license": "Apache-2.0",
      "version": "v0.3.4",
      "sourceUrl": "https://github.com/buntatoes/h-lang/blob/main/std/utf16.hln",
      "nogcModule": false,
      "summary": "UTF-8 to and from UTF-16LE, UTF-16BE, and Array[U16] code-unit conversions with surrogate-pair handling.",
      "note": "",
      "importCode": "import \"std/utf16\" as utf16\n# or short form:\nimport utf16",
      "example": "import \"std/utf16\" as utf16\n\nle = utf16.encode_le(\"Hello\")\ntext = utf16.decode_le(le.as_slice)",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def push_utf8_cp(out: Array[U8], cp: U32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_utf8_step(s: String, pos: Usize, out_cp: Ptr[U32]) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def encode_units(s: String, nul_term: Bool = false) -> Array[U16]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def encode_le(s: String) -> Array[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def encode_be(s: String) -> Array[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_units(units: Slice[U16], stop_at_nul: Bool = false) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_le(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decode_be(data: Slice[U8]) -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlwin",
      "scope": "hllibs",
      "title": "hlwin",
      "shortName": "hlwin",
      "pkg": "hlwin",
      "pkgRepo": "buntatoes/hlwin",
      "isRoot": true,
      "group": "Windowing & Input",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlwin/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "Linux @[nogc] windowing and input package re-exporting events, window, wayland, and x11 submodules.",
      "note": "Targets Linux; Wayland runs natively over AF_UNIX and wl_shm, with dynamic libX11.so.6 fallback.",
      "importCode": "import \"hlwin\"\n# hlpkg pin buntatoes/hlwin@v0.1.0",
      "example": "import \"hlwin/events\"\nimport \"hlwin/window\"\n\nwin = window_empty()\nif window_open(&win, \"Hello H\".cstr, 800, 600, DisplayBackend.auto)\n  while !window_is_closed(&win)\n    _ = window_pump_events(&win, 16)\n    _ = window_present(&win)\n  end\n  window_close(&win)\nend",
      "consts": [],
      "types": [],
      "funcs": []
    },
    {
      "id": "hllibs/hlwin/events",
      "scope": "hllibs",
      "title": "hlwin/events",
      "shortName": "hlwin/events",
      "pkg": "hlwin",
      "pkgRepo": "buntatoes/hlwin",
      "isRoot": false,
      "group": "Windowing & Input",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlwin/blob/main/src/events.hln",
      "nogcModule": false,
      "summary": "Shared @[nogc] input state (WinInput), cursor shapes, DisplayBackend selector, and framebuffer descriptor.",
      "note": "Part of hlwin (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlwin@v0.1.0`.",
      "importCode": "import \"hlwin/events\"\n# hlpkg pin buntatoes/hlwin@v0.1.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "enum",
          "name": "DisplayBackend",
          "header": "enum DisplayBackend",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "auto = 0",
            "wayland = 1",
            "x11 = 2"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "CursorShape",
          "header": "enum CursorShape",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "default = 0",
            "pointer = 1",
            "text = 2"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "WinPixelBuffer",
          "header": "struct WinPixelBuffer",
          "attrs": [],
          "doc": "",
          "fields": [
            "pixels: Ptr[U32]?",
            "width: I32",
            "height: I32",
            "scale_x120: I32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "WinInput",
          "header": "struct WinInput",
          "attrs": [],
          "doc": "",
          "fields": [
            "mouse_x: I32",
            "mouse_y: I32",
            "mouse_down: Bool",
            "mouse_pressed: Bool",
            "mouse_released: Bool",
            "scroll_y: I32",
            "shift_down: Bool",
            "key_chars: StaticArray[U8, 32]",
            "key_char_count: Usize",
            "backspace_count: U32",
            "enter_pressed: Bool",
            "escape_pressed: Bool",
            "tab_pressed: Bool"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def win_input_empty() -> WinInput",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def win_input_clear_edges(inp: Ptr[WinInput]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def win_input_push_char(inp: Ptr[WinInput], ch: U8) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def win_cursor_wayland_shape(shape: CursorShape) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def win_cursor_x11_glyph(shape: CursorShape) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlwin/window",
      "scope": "hllibs",
      "title": "hlwin/window",
      "shortName": "hlwin/window",
      "pkg": "hlwin",
      "pkgRepo": "buntatoes/hlwin",
      "isRoot": false,
      "group": "Windowing & Input",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlwin/blob/main/src/window.hln",
      "nogcModule": false,
      "summary": "Unified @[nogc] Window API automatically selecting Wayland or X11 / XWayland from environment state.",
      "note": "Part of hlwin (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlwin@v0.1.0`.",
      "importCode": "import \"hlwin/window\"\n# hlpkg pin buntatoes/hlwin@v0.1.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "Window",
          "header": "struct Window",
          "attrs": [],
          "doc": "",
          "fields": [
            "active_backend: DisplayBackend",
            "wl: WlWindow",
            "x11: X11Window"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def choose_display_backend(requested: DisplayBackend, has_wayland: Bool, has_display: Bool) -> DisplayBackend",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Deterministic backend selection helper."
        },
        {
          "sig": "def parse_backend_name(name: String) -> DisplayBackend",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def win_env_nonempty(name: Ptr[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_empty() -> Window",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_open(w: Ptr[Window], title: Ptr[U8], width: I32, height: I32, requested: DisplayBackend) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_is_closed(w: Ptr[Window]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_needs_redraw(w: Ptr[Window]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_width(w: Ptr[Window]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_height(w: Ptr[Window]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_has_explicit_sync(w: Ptr[Window]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_scale_percent(w: Ptr[Window]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_pixel_buffer(w: Ptr[Window]) -> WinPixelBuffer",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_input(w: Ptr[Window]) -> WinInput",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_set_cursor(w: Ptr[Window], shape: CursorShape) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_present(w: Ptr[Window]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_begin_frame_input(w: Ptr[Window]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_pump_events(w: Ptr[Window], timeout_ms: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_close(w: Ptr[Window]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def window_backend_label(w: Ptr[Window]) -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlwin/wayland",
      "scope": "hllibs",
      "title": "hlwin/wayland",
      "shortName": "hlwin/wayland",
      "pkg": "hlwin",
      "pkgRepo": "buntatoes/hlwin",
      "isRoot": false,
      "group": "Windowing & Input",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlwin/blob/main/src/wayland.hln",
      "nogcModule": false,
      "summary": "Direct AF_UNIX Wayland binary wire client with double-buffered wl_shm, xdg-shell, cursor shape, fractional scale, and syncobj probing.",
      "note": "Part of hlwin (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlwin@v0.1.0`.",
      "importCode": "import \"hlwin/wayland\"\n# hlpkg pin buntatoes/hlwin@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const af_unix: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const sock_stream: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const sock_cloexec: I32 = 0x80000",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const sol_socket: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const scm_rights: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const msg_nosignal: I32 = 0x4000",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const msg_dontwait: I32 = 0x40",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const prot_read_write: I32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const map_shared: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mfd_cloexec: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const pollin: I16 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const wl_display_id: U32 = 1",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "SockAddrUn",
          "header": "struct SockAddrUn",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "sun_family: U16",
            "sun_path: StaticArray[U8, 108]"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Iovec",
          "header": "struct Iovec",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "iov_base: Ptr[U8]",
            "iov_len: Usize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Msghdr",
          "header": "struct Msghdr",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "msg_name: Ptr[U8]?",
            "msg_namelen: U32",
            "pad0: U32",
            "msg_iov: Ptr[Iovec]?",
            "msg_iovlen: Usize",
            "msg_control: Ptr[U8]?",
            "msg_controllen: Usize",
            "msg_flags: I32",
            "pad1: I32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Pollfd",
          "header": "struct Pollfd",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fd: I32",
            "events: I16",
            "revents: I16"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "WlMsgBuf",
          "header": "struct WlMsgBuf",
          "attrs": [],
          "doc": "",
          "fields": [
            "data: StaticArray[U8, 4096]",
            "len: Usize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "WlWindow",
          "header": "struct WlWindow",
          "attrs": [],
          "doc": "",
          "fields": [
            "fd: I32",
            "connected: Bool",
            "closed: Bool",
            "configured: Bool",
            "needs_redraw: Bool",
            "next_id: U32",
            "registry_id: U32",
            "compositor_id: U32",
            "shm_id: U32",
            "xdg_wm_base_id: U32",
            "seat_id: U32",
            "pointer_id: U32",
            "keyboard_id: U32",
            "cursor_shape_mgr_id: U32",
            "cursor_shape_dev_id: U32",
            "frac_scale_mgr_id: U32",
            "frac_scale_id: U32",
            "has_explicit_sync: Bool",
            "surface_id: U32",
            "xdg_surface_id: U32",
            "xdg_toplevel_id: U32",
            "frame_cb_id: U32",
            "frame_pending: Bool",
            "shm_pool_id: U32",
            "buf_ids: StaticArray[U32, 2]",
            "buf_busy: StaticArray[Bool, 2]",
            "back_idx: Usize",
            "shm_fd: I32",
            "shm_size: Usize",
            "shm_slot_bytes: Usize",
            "shm_ptr: Ptr[U8]?",
            "width: I32",
            "height: I32",
            "pending_width: I32",
            "pending_height: I32",
            "scale_x120: I32",
            "pointer_enter_serial: U32",
            "current_cursor: CursorShape",
            "recv_buf: StaticArray[U8, 16384]",
            "recv_len: Usize",
            "input: WinInput"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def wl_cstr_len(p: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_bytes_eq_cstr(buf: Ptr[U8], len: Usize, lit: Ptr[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_put_u32(buf: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_get_u32(buf: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_align4(n: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_msg_init() -> WlMsgBuf",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_msg_u32(m: Ptr[WlMsgBuf], v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_msg_str(m: Ptr[WlMsgBuf], s: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_msg_begin(m: Ptr[WlMsgBuf], obj_id: U32, opcode: U16) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_msg_end(m: Ptr[WlMsgBuf], start: Usize, opcode: U16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_send_raw(fd: I32, data: Ptr[U8], len: Usize, attach_fd: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_window_empty() -> WlWindow",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_alloc_id(w: Ptr[WlWindow]) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_evdev_to_ascii(code: U32, shift: Bool) -> U8",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_destroy_shm(w: Ptr[WlWindow]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_recreate_shm(w: Ptr[WlWindow], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_begin_frame_input(w: Ptr[WlWindow]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_apply_cursor_shape(w: Ptr[WlWindow], shape: CursorShape) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_set_cursor(w: Ptr[WlWindow], shape: CursorShape) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_handle_event(w: Ptr[WlWindow], obj_id: U32, opcode: U16, payload: Ptr[U8], plen: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_pump_events(w: Ptr[WlWindow], timeout_ms: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_window_open(w: Ptr[WlWindow], title: Ptr[U8], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_window_pixel_buffer(w: Ptr[WlWindow]) -> WinPixelBuffer",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_window_present(w: Ptr[WlWindow]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def wl_window_close(w: Ptr[WlWindow]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlwin/x11",
      "scope": "hllibs",
      "title": "hlwin/x11",
      "shortName": "hlwin/x11",
      "pkg": "hlwin",
      "pkgRepo": "buntatoes/hlwin",
      "isRoot": false,
      "group": "Windowing & Input",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlwin/blob/main/src/x11.hln",
      "nogcModule": false,
      "summary": "Dynamic libX11.so.6 client supporting X11 and XWayland software presentation.",
      "note": "Part of hlwin (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlwin@v0.1.0`.",
      "importCode": "import \"hlwin/x11\"\n# hlpkg pin buntatoes/hlwin@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const x11_rtld_lazy: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_zpixmap: I32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_pollin: I16 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_key_press: I32 = 2",
          "attrs": [],
          "doc": "Xlib event types & masks (verified against <X11/Xlib.h>)"
        },
        {
          "sig": "const x11_ev_key_release: I32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_button_press: I32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_button_release: I32 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_motion_notify: I32 = 6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_expose: I32 = 12",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_configure_notify: I32 = 22",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_ev_client_message: I32 = 33",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const x11_event_mask: I64 = 0x1 | 0x2 | 0x4 | 0x8 | 0x40 | 0x8000 | 0x20000",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "X11Pollfd",
          "header": "struct X11Pollfd",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fd: I32",
            "events: I16",
            "revents: I16"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "X11Window",
          "header": "struct X11Window",
          "attrs": [],
          "doc": "",
          "fields": [
            "connected: Bool",
            "closed: Bool",
            "needs_redraw: Bool",
            "dl_handle: Ptr[U8]?",
            "display: Ptr[U8]?",
            "visual: Ptr[U8]?",
            "gc: Ptr[U8]?",
            "ximage: Ptr[U8]?",
            "pixels: Ptr[U8]?",
            "win_id: U64",
            "wm_delete_atom: U64",
            "depth: I32",
            "conn_fd: I32",
            "width: I32",
            "height: I32",
            "current_cursor: CursorShape",
            "active_xcursor: U64",
            "fn_open_display: Ptr[U8]?",
            "fn_close_display: Ptr[U8]?",
            "fn_default_screen: Ptr[U8]?",
            "fn_root_window: Ptr[U8]?",
            "fn_default_visual: Ptr[U8]?",
            "fn_default_depth: Ptr[U8]?",
            "fn_create_simple_window: Ptr[U8]?",
            "fn_destroy_window: Ptr[U8]?",
            "fn_store_name: Ptr[U8]?",
            "fn_intern_atom: Ptr[U8]?",
            "fn_set_wm_protocols: Ptr[U8]?",
            "fn_select_input: Ptr[U8]?",
            "fn_map_window: Ptr[U8]?",
            "fn_create_gc: Ptr[U8]?",
            "fn_free_gc: Ptr[U8]?",
            "fn_create_image: Ptr[U8]?",
            "fn_destroy_image: Ptr[U8]?",
            "fn_put_image: Ptr[U8]?",
            "fn_flush: Ptr[U8]?",
            "fn_conn_number: Ptr[U8]?",
            "fn_pending: Ptr[U8]?",
            "fn_next_event: Ptr[U8]?",
            "fn_lookup_string: Ptr[U8]?",
            "fn_create_font_cursor: Ptr[U8]?",
            "fn_define_cursor: Ptr[U8]?",
            "fn_free_cursor: Ptr[U8]?",
            "fn_xfree: Ptr[U8]?",
            "input: WinInput"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def x11_window_empty() -> X11Window",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_read_i32(buf: Ptr[U8], off: Usize) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_read_u32(buf: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_read_u64(buf: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_destroy_buffer(w: Ptr[X11Window]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_recreate_buffer(w: Ptr[X11Window], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_set_cursor(w: Ptr[X11Window], shape: CursorShape) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_window_open(w: Ptr[X11Window], title: Ptr[U8], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_window_pixel_buffer(w: Ptr[X11Window]) -> WinPixelBuffer",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_window_present(w: Ptr[X11Window]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_begin_frame_input(w: Ptr[X11Window]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_pump_events(w: Ptr[X11Window], timeout_ms: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def x11_window_close(w: Ptr[X11Window]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics",
      "scope": "hllibs",
      "title": "hlgraphics",
      "shortName": "hlgraphics",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": true,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "2D software canvas, FreeType typography, and Vulkan hardware/3D rendering package.",
      "note": "Loads libfreetype.so.6 and libvulkan.so.1 dynamically at runtime with an 8x8 bitmap font and CPU 3D fallback.",
      "importCode": "import \"hlgraphics\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "import \"hlgraphics/color\"\nimport \"hlgraphics/canvas\"\n\nbg = rgba(24, 24, 30, 255)\naccent = rgb(201, 24, 67)\nbox_rect = rect_new(16, 16, 120, 48)",
      "consts": [],
      "types": [],
      "funcs": []
    },
    {
      "id": "hllibs/hlgraphics/color",
      "scope": "hllibs",
      "title": "hlgraphics/color",
      "shortName": "hlgraphics/color",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/color.hln",
      "nogcModule": false,
      "summary": "ARGB8888 Color type, alpha blending, interpolation, and built-in dark/light UI themes.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/color\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "Color",
          "header": "struct Color",
          "attrs": [],
          "doc": "",
          "fields": [
            "r: U8",
            "g: U8",
            "b: U8",
            "a: U8"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Theme",
          "header": "struct Theme",
          "attrs": [],
          "doc": "",
          "fields": [
            "bg: Color",
            "bg_bottom: Color",
            "panel_bg: Color",
            "panel_header_bg: Color",
            "panel_border: Color",
            "panel_highlight: Color",
            "text: Color",
            "text_muted: Color",
            "accent: Color",
            "accent_end: Color",
            "accent_hover: Color",
            "accent_active: Color",
            "accent_text: Color",
            "surface: Color",
            "surface_hover: Color",
            "surface_active: Color",
            "input_bg: Color",
            "input_focus_border: Color",
            "success: Color",
            "warning: Color",
            "danger: Color",
            "shadow: Color",
            "corner_radius: I32",
            "is_dark: Bool"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def rgba(r: U8, g: U8, b: U8, a: U8) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rgb(r: U8, g: U8, b: U8) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def color_from_hex(hex_rgb: U32) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def color_with_alpha(c: Color, a: U8) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def color_to_argb(c: Color) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def argb_to_color(px: U32) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def color_lerp(a: Color, b: Color, t: F32) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def blend_argb_over(dst: U32, src: Color, alpha_override: U8) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def theme_dark() -> Theme",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def theme_light() -> Theme",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/canvas",
      "scope": "hllibs",
      "title": "hlgraphics/canvas",
      "shortName": "hlgraphics/canvas",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/canvas.hln",
      "nogcModule": false,
      "summary": "@[nogc] ARGB8888 software framebuffer renderer with clip stack, rounded SDF shapes, gradients, shadows, and PPM export.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/canvas\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const max_clip_depth: Usize = 16",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "Rect",
          "header": "struct Rect",
          "attrs": [],
          "doc": "",
          "fields": [
            "x: I32",
            "y: I32",
            "w: I32",
            "h: I32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Canvas",
          "header": "struct Canvas",
          "attrs": [],
          "doc": "",
          "fields": [
            "pixels: Ptr[U32]",
            "width: I32",
            "height: I32",
            "stride: I32",
            "clip_stack: StaticArray[Rect, 16]",
            "clip_depth: Usize",
            "font: Ptr[FontEngine]?"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def rect_new(x: I32, y: I32, w: I32, h: I32) -> Rect",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rect_contains(r: Rect, px: I32, py: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def rect_intersect(a: Rect, b: Rect) -> Rect",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fast_sqrt_f32(v: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_init(pixels: Ptr[U32], width: I32, height: I32) -> Canvas",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_set_font(c: Ptr[Canvas], fe: Ptr[FontEngine]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_clip(c: Ptr[Canvas]) -> Rect",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_push_clip(c: Ptr[Canvas], r: Rect) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_pop_clip(c: Ptr[Canvas]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_clear(c: Ptr[Canvas], col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_clear_gradient(c: Ptr[Canvas], top_col: Color, bottom_col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_get_pixel(c: Ptr[Canvas], x: I32, y: I32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_blend_pixel(c: Ptr[Canvas], x: I32, y: I32, col: Color, alpha: U8) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_fill_rect(c: Ptr[Canvas], r: Rect, col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sdf_rounded_box(px: F32, py: F32, cx: F32, cy: F32, hx: F32, hy: F32, rad: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_fill_rounded_rect( c: Ptr[Canvas], r: Rect, radius: I32, fill: Color, border_w: I32, border_col: Color ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_fill_rounded_gradient( c: Ptr[Canvas], r: Rect, radius: I32, col_a: Color, col_b: Color, horizontal: Bool, border_w: I32, border_col: Color, top_highlight: Color ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Rounded rectangle with linear gradient fill (horizontal=true for left->right, false for top->bottom), optional outer border, and optional crisp 1px top highlight."
        },
        {
          "sig": "def canvas_fill_shadow(c: Ptr[Canvas], r: Rect, radius: I32, blur: I32, offset_y: I32, col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Soft feathered SDF drop shadow behind a rounded card."
        },
        {
          "sig": "def canvas_fill_circle(c: Ptr[Canvas], cx: I32, cy: I32, radius: I32, col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_draw_line_aa(c: Ptr[Canvas], x0: I32, y0: I32, x1: I32, y1: I32, thickness: F32, col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Anti-aliased line segment using distance-to-segment SDF."
        },
        {
          "sig": "def canvas_draw_checkmark(c: Ptr[Canvas], box: Rect, col: Color) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_draw_text_raw_px( c: Ptr[Canvas], x: I32, y: I32, ptr: Ptr[U8], len: Usize, px_size: I32, bold: Bool, col: Color ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def canvas_draw_text_px(c: Ptr[Canvas], x: I32, y: I32, text: String, px_size: I32, bold: Bool, col: Color) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def canvas_measure_text_px(c: Ptr[Canvas], text: String, px_size: I32, bold: Bool) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def canvas_text_height_px(c: Ptr[Canvas], px_size: I32, bold: Bool) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def canvas_draw_text(c: Ptr[Canvas], x: I32, y: I32, text: String, scale: I32, col: Color) -> Void",
          "attrs": [],
          "doc": "Legacy scale-based helpers (scale 1/2/3 map cleanly onto 12/15/24px TrueType or 8x8 fallback)."
        },
        {
          "sig": "def canvas_measure_text(text: String, scale: I32) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def canvas_save_ppm(c: Ptr[Canvas], path: String) -> Bool",
          "attrs": [],
          "doc": "Write the framebuffer as a binary PPM (P6) image for headless verification."
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/font",
      "scope": "hllibs",
      "title": "hlgraphics/font",
      "shortName": "hlgraphics/font",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/font.hln",
      "nogcModule": false,
      "summary": "Dynamic libfreetype.so.6 glyph rasterizer and alpha bitmap glyph cache with fallback to font8x8.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/font\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const ft_rtld_lazy: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_load_render_light: I32 = 0x10004",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_ascii_start: U32 = 32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_ascii_count: Usize = 95",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_size_buckets: Usize = 8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_total_slots: Usize = 760",
          "attrs": [],
          "doc": "8 buckets: 4 regular + 4 bold sizes (12, 14, 17, 24 px)"
        },
        {
          "sig": "const ft_alpha_pool_cap: Usize = 524288",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_face_glyph: Usize = 152",
          "attrs": [],
          "doc": "x86_64 Linux FreeType2 ABI offsets verified against <freetype/freetype.h>"
        },
        {
          "sig": "const ft_off_face_size: Usize = 160",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_slot_advance: Usize = 128",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_slot_bitmap: Usize = 152",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_slot_left: Usize = 192",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_slot_top: Usize = 196",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const ft_off_size_ascender: Usize = 48",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "CachedGlyph",
          "header": "struct CachedGlyph",
          "attrs": [],
          "doc": "",
          "fields": [
            "loaded: Bool",
            "width: I32",
            "rows: I32",
            "left: I32",
            "top: I32",
            "advance: I32",
            "pool_off: Usize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "FontEngine",
          "header": "struct FontEngine",
          "attrs": [],
          "doc": "",
          "fields": [
            "ready: Bool",
            "has_truetype: Bool",
            "dl_handle: Ptr[U8]?",
            "ft_lib: Ptr[U8]?",
            "face_regular: Ptr[U8]?",
            "face_bold: Ptr[U8]?",
            "fn_init: Ptr[U8]?",
            "fn_done: Ptr[U8]?",
            "fn_new_face: Ptr[U8]?",
            "fn_done_face: Ptr[U8]?",
            "fn_set_pixel_sizes: Ptr[U8]?",
            "fn_load_char: Ptr[U8]?",
            "alpha_pool: Ptr[U8]?",
            "alpha_used: Usize",
            "glyphs: Ptr[CachedGlyph]?",
            "ascenders: StaticArray[I32, 8]",
            "font_label: StaticArray[U8, 64]",
            "font_label_len: Usize"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def ft_read_ptr(base: Ptr[U8], off: Usize) -> Ptr[U8]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_read_i32(base: Ptr[U8], off: Usize) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_read_u32(base: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_read_i64(base: Ptr[U8], off: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_copy_label(fe: Ptr[FontEngine], src: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_bucket_px(bucket: Usize) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_choose_bucket(px_size: I32, bold: Bool) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_try_open_face(fe: Ptr[FontEngine], path: Ptr[U8], out_face: Ptr[Ptr[U8]?]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_engine_empty() -> FontEngine",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_engine_init(fe: Ptr[FontEngine]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_engine_close(fe: Ptr[FontEngine]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ft_ensure_glyph(fe: Ptr[FontEngine], bucket: Usize, ch: U8) -> Ptr[CachedGlyph]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_measure_raw(fe: Ptr[FontEngine]?, ptr: Ptr[U8], len: Usize, px_size: I32, bold: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_line_height_px(fe: Ptr[FontEngine]?, px_size: I32, bold: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_draw_raw( fe: Ptr[FontEngine]?, pixels: Ptr[U32], stride: I32, clip_x: I32, clip_y: I32, clip_w: I32, clip_h: I32, x: I32, y: I32, ptr: Ptr[U8], len: Usize, px_size: I32, bold: Bool, col: Color ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_engine_label(fe: Ptr[FontEngine]) -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/font8x8",
      "scope": "hllibs",
      "title": "hlgraphics/font8x8",
      "shortName": "hlgraphics/font8x8",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/font8x8.hln",
      "nogcModule": false,
      "summary": "Embedded 8x8 ASCII fallback bitmap font metrics and glyph drawing.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/font8x8\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def glyph_bits_for(ch: U8) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def glyph_pixel(ch: U8, gx: I32, gy: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_char_advance(scale: I32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def font_line_height(scale: I32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/gpu",
      "scope": "hllibs",
      "title": "hlgraphics/gpu",
      "shortName": "hlgraphics/gpu",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/gpu.hln",
      "nogcModule": false,
      "summary": "Dynamic libvulkan.so.1 probe identifying vendor/driver (AMD RADV/AMDVLK, NVIDIA prop/NVK, Intel ANV, Apple, CPU) and WSI quirks.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/gpu\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const vk_rtld_lazy: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const pci_vendor_amd: U32 = 0x1002",
          "attrs": [],
          "doc": "PCI vendor IDs"
        },
        {
          "sig": "const pci_vendor_nvidia: U32 = 0x10DE",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const pci_vendor_intel: U32 = 0x8086",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const pci_vendor_apple: U32 = 0x106B",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_amd_open: U32 = 2",
          "attrs": [],
          "doc": "VkDriverId constants (vulkan_core.h)"
        },
        {
          "sig": "const vk_driver_mesa_radv: U32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_nvidia_prop: U32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_intel_mesa: U32 = 6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_mesa_llvmpipe: U32 = 13",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_moltenvk: U32 = 14",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_mesa_nvk: U32 = 24",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_driver_mesa_honeykrisp: U32 = 26",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_stype_app_info: U32 = 0",
          "attrs": [],
          "doc": "VkStructureType constants"
        },
        {
          "sig": "const vk_stype_inst_create: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_stype_phys_props2: U32 = 1000059001",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vk_stype_driver_props: U32 = 1000196000",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "enum",
          "name": "GpuVendor",
          "header": "enum GpuVendor",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "unknown = 0",
            "amd = 1",
            "nvidia = 2",
            "intel = 3",
            "apple = 4",
            "software = 5"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "GpuDriver",
          "header": "enum GpuDriver",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "unknown = 0",
            "radv = 1",
            "amdvlk = 2",
            "nvidia_proprietary = 3",
            "nvidia_nvk = 4",
            "intel_anv = 5",
            "moltenvk = 6",
            "honeykrisp = 7",
            "llvmpipe = 8",
            "software_shm = 9"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "PresentModeHint",
          "header": "enum PresentModeHint",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "fifo = 0",
            "mailbox = 1",
            "immediate = 2"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "GpuWsiQuirks",
          "header": "struct GpuWsiQuirks",
          "attrs": [],
          "doc": "",
          "fields": [
            "prefer_explicit_sync: Bool",
            "recommend_xwayland_without_syncobj: Bool",
            "swapchain_image_count: U32",
            "preferred_present_mode: PresentModeHint",
            "require_full_damage: Bool",
            "supports_wayland_wsi: Bool",
            "supports_xlib_wsi: Bool",
            "requires_portability_subset: Bool"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "GpuInfo",
          "header": "struct GpuInfo",
          "attrs": [],
          "doc": "",
          "fields": [
            "vulkan_available: Bool",
            "vendor: GpuVendor",
            "driver: GpuDriver",
            "vendor_id: U32",
            "device_id: U32",
            "device_type: U32",
            "api_major: U32",
            "api_minor: U32",
            "api_patch: U32",
            "device_name: StaticArray[U8, 256]",
            "device_name_len: Usize",
            "arch_label: StaticArray[U8, 64]",
            "arch_label_len: Usize",
            "quirks: GpuWsiQuirks"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def gpu_copy_cstr_256(dst: Ptr[U8], src: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_copy_cstr_64(dst: Ptr[U8], src: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_cstr_eq(a: Ptr[U8], b: Ptr[U8]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_put_u32(buf: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_put_ptr(buf: Ptr[U8], off: Usize, v: Ptr[U8]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_get_u32(buf: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_classify_device( vendor_id: U32, device_id: U32, device_type: U32, driver_id: U32, wayland_has_syncobj: Bool ) -> GpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Deterministic GPU vendor, driver, architecture, and WSI quirk classification."
        },
        {
          "sig": "def gpu_open_vulkan_lib() -> Ptr[U8]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_probe_system(wayland_has_syncobj: Bool) -> GpuInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gpu_vendor_name(v: GpuVendor) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gpu_driver_name(d: GpuDriver) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gpu_present_mode_name(m: PresentModeHint) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gpu_device_name_str(info: Ptr[GpuInfo]) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gpu_arch_label_str(info: Ptr[GpuInfo]) -> String",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/render3d",
      "scope": "hllibs",
      "title": "hlgraphics/render3d",
      "shortName": "hlgraphics/render3d",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/render3d.hln",
      "nogcModule": false,
      "summary": "3D vectors, 4x4 matrices, mesh generation, particle systems, and software CPU rasterizer.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/render3d\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const r3d_pi: F32 = 3.14159265",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const r3d_two_pi: F32 = 6.28318530",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const r3d_half_pi: F32 = 1.57079632",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "Vec3",
          "header": "struct Vec3",
          "attrs": [],
          "doc": "",
          "fields": [
            "x: F32",
            "y: F32",
            "z: F32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Mat4",
          "header": "struct Mat4",
          "attrs": [],
          "doc": "Column-major 4x4 matrix (matches GLSL / Vulkan mat4 layout directly).",
          "fields": [
            "m: StaticArray[F32, 16]"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Vertex3D",
          "header": "struct Vertex3D",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "Shared C-ABI 36-byte vertex layout used by both Vulkan GPU and CPU Z-buffer renderers.",
          "fields": [
            "px: F32",
            "py: F32",
            "pz: F32",
            "nx: F32",
            "ny: F32",
            "nz: F32",
            "cr: F32",
            "cg: F32",
            "cb: F32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "PushConstants3D",
          "header": "struct PushConstants3D",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "Shared C-ABI 128-byte push constant block matching hl3d.vert / hl3d.frag.",
          "fields": [
            "mvp: StaticArray[F32, 16]",
            "r0: StaticArray[F32, 4]",
            "r1: StaticArray[F32, 4]",
            "r2: StaticArray[F32, 4]",
            "params: StaticArray[F32, 4]"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "MeshKind",
          "header": "enum MeshKind",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "torus = 0",
            "crystal = 1",
            "cube = 2",
            "sphere = 3"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Mesh3D",
          "header": "struct Mesh3D",
          "attrs": [],
          "doc": "",
          "fields": [
            "kind: MeshKind",
            "tri_verts: Ptr[Vertex3D]?",
            "tri_count: U32",
            "tri_cap: U32",
            "line_verts: Ptr[Vertex3D]?",
            "line_count: U32",
            "line_cap: U32",
            "revision: U32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "Particle",
          "header": "struct Particle",
          "attrs": [],
          "doc": "",
          "fields": [
            "alive: Bool",
            "x: F32",
            "y: F32",
            "vx: F32",
            "vy: F32",
            "life: F32",
            "max_life: F32",
            "size: F32",
            "col: Color"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "ParticleSystem",
          "header": "struct ParticleSystem",
          "attrs": [],
          "doc": "",
          "fields": [
            "items: StaticArray[Particle, 96]",
            "rng: U32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "CpuRenderer3D",
          "header": "struct CpuRenderer3D",
          "attrs": [],
          "doc": "",
          "fields": [
            "zbuf: Ptr[F32]?",
            "cap_pixels: Usize"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def r3d_sin(x_in: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def r3d_cos(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def r3d_clamp01(v: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3(x: F32, y: F32, z: F32) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_add(a: Vec3, b: Vec3) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_sub(a: Vec3, b: Vec3) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_scale(a: Vec3, s: F32) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_dot(a: Vec3, b: Vec3) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_cross(a: Vec3, b: Vec3) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec3_normalize(v: Vec3) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_identity() -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_mul(a: Mat4, b: Mat4) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_translate(tx: F32, ty: F32, tz: F32) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_rot_x(rad: F32) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_rot_y(rad: F32) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_rot_z(rad: F32) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mat4_perspective_vk(fov_rad: F32, aspect: F32, znear: F32, zfar: F32) -> Mat4",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Vulkan-convention right-handed perspective matrix (Y-down clip space, Z in [0, 1])."
        },
        {
          "sig": "def build_push_constants_3d( yaw: F32, pitch: F32, roll: F32, cam_dist: F32, aspect: F32, light_angle: F32, ambient: F32, specular: F32, rim: F32, wire_mode: F32 ) -> PushConstants3D",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_empty() -> Mesh3D",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_init(m: Ptr[Mesh3D], max_tri_verts: U32, max_line_verts: U32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_destroy(m: Ptr[Mesh3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_push_tri_vert(m: Ptr[Mesh3D], p: Vec3, n: Vec3, c: Vec3) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_push_line(m: Ptr[Mesh3D], a: Vec3, b: Vec3, c: Vec3) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_push_flat_tri(m: Ptr[Mesh3D], a: Vec3, b: Vec3, c: Vec3, col: Vec3, wire_col: Vec3) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_iridescent(u: F32, v: F32) -> Vec3",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_build_torus(m: Ptr[Mesh3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_build_cube(m: Ptr[Mesh3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_build_crystal(m: Ptr[Mesh3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_build_sphere(m: Ptr[Mesh3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def mesh3d_build(m: Ptr[Mesh3D], kind: MeshKind) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def particles_init() -> ParticleSystem",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def particles_rand_f32(ps: Ptr[ParticleSystem]) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def particles_burst(ps: Ptr[ParticleSystem], cx: F32, cy: F32, count: I32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def particles_step_and_draw(ps: Ptr[ParticleSystem], c: Ptr[Canvas], vp: Rect) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_empty() -> CpuRenderer3D",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_destroy(r: Ptr[CpuRenderer3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_ensure_zbuf(r: Ptr[CpuRenderer3D], n: Usize) -> Ptr[F32]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_xform_mvp(pc: Ptr[PushConstants3D], px: F32, py: F32, pz: F32, out_x: Ptr[F32], out_y: Ptr[F32], out_z: Ptr[F32], out_w: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_shade_vertex(pc: Ptr[PushConstants3D], v: Vertex3D) -> Color",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cpu3d_render( r: Ptr[CpuRenderer3D], mesh: Ptr[Mesh3D], pc: Ptr[PushConstants3D], bg_top: Color, bg_bot: Color, draw_wireframe: Bool, c: Ptr[Canvas], vp: Rect ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/vk",
      "scope": "hllibs",
      "title": "hlgraphics/vk",
      "shortName": "hlgraphics/vk",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/vk.hln",
      "nogcModule": false,
      "summary": "Vulkan 3D offscreen/WSI pipeline wrapper (VkRenderer3D) for shaders, vertex buffers, push constants, and pixel readback.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/vk\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const vkr_rtld_lazy: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_max_verts: U32 = 32768",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_vert_stride: U32 = 36",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_vb_bytes: U64 = 1179648",
          "attrs": [],
          "doc": "32768 * 36"
        },
        {
          "sig": "const vkr_fmt_b8g8r8a8: U32 = 44",
          "attrs": [],
          "doc": "Core Vulkan constants verified against <vulkan/vulkan_core.h>"
        },
        {
          "sig": "const vkr_fmt_d32_sfloat: U32 = 126",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_fmt_r32g32b32_sfloat: U32 = 106",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_layout_undef: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_layout_color: U32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_layout_depth: U32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_layout_transfer_src: U32 = 6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_mem_device_local: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_mem_host_vis_coh: U32 = 6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const vkr_mem_host_cached_coh: U32 = 14",
          "attrs": [],
          "doc": "HOST_VISIBLE | HOST_COHERENT | HOST_CACHED"
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "VkRenderer3D",
          "header": "struct VkRenderer3D",
          "attrs": [],
          "doc": "",
          "fields": [
            "ready: Bool",
            "dl_handle: Ptr[U8]?",
            "instance: Ptr[U8]?",
            "phys_dev: Ptr[U8]?",
            "device: Ptr[U8]?",
            "queue: Ptr[U8]?",
            "cmd_pool: U64",
            "cmd_buf: Ptr[U8]?",
            "fence: U64",
            "queue_family: U32",
            "render_pass: U64",
            "pipe_layout: U64",
            "pipe_solid: U64",
            "pipe_lines: U64",
            "sh_vert: U64",
            "sh_frag: U64",
            "vb_buf: U64",
            "vb_mem: U64",
            "vb_mapped: Ptr[U8]?",
            "uploaded_tri_rev: U32",
            "uploaded_tri_count: U32",
            "uploaded_line_count: U32",
            "width: I32",
            "height: I32",
            "color_img: U64",
            "color_mem: U64",
            "color_view: U64",
            "depth_img: U64",
            "depth_mem: U64",
            "depth_view: U64",
            "framebuffer: U64",
            "readback_buf: U64",
            "readback_mem: U64",
            "readback_mapped: Ptr[U8]?",
            "mem_props: StaticArray[U8, 520]",
            "fn_destroy_instance: Ptr[U8]?",
            "fn_destroy_device: Ptr[U8]?",
            "fn_device_wait_idle: Ptr[U8]?",
            "fn_create_image: Ptr[U8]?",
            "fn_destroy_image: Ptr[U8]?",
            "fn_get_img_mem_req: Ptr[U8]?",
            "fn_bind_img_mem: Ptr[U8]?",
            "fn_create_image_view: Ptr[U8]?",
            "fn_destroy_image_view: Ptr[U8]?",
            "fn_create_buffer: Ptr[U8]?",
            "fn_destroy_buffer: Ptr[U8]?",
            "fn_get_buf_mem_req: Ptr[U8]?",
            "fn_bind_buf_mem: Ptr[U8]?",
            "fn_alloc_mem: Ptr[U8]?",
            "fn_free_mem: Ptr[U8]?",
            "fn_map_mem: Ptr[U8]?",
            "fn_unmap_mem: Ptr[U8]?",
            "fn_create_render_pass: Ptr[U8]?",
            "fn_destroy_render_pass: Ptr[U8]?",
            "fn_create_framebuffer: Ptr[U8]?",
            "fn_destroy_framebuffer: Ptr[U8]?",
            "fn_create_shader_module: Ptr[U8]?",
            "fn_destroy_shader_module: Ptr[U8]?",
            "fn_create_pipeline_layout: Ptr[U8]?",
            "fn_destroy_pipeline_layout: Ptr[U8]?",
            "fn_create_graphics_pipelines: Ptr[U8]?",
            "fn_destroy_pipeline: Ptr[U8]?",
            "fn_create_cmd_pool: Ptr[U8]?",
            "fn_destroy_cmd_pool: Ptr[U8]?",
            "fn_alloc_cmd_bufs: Ptr[U8]?",
            "fn_reset_cmd_buf: Ptr[U8]?",
            "fn_begin_cmd_buf: Ptr[U8]?",
            "fn_end_cmd_buf: Ptr[U8]?",
            "fn_cmd_begin_rp: Ptr[U8]?",
            "fn_cmd_end_rp: Ptr[U8]?",
            "fn_cmd_bind_pipe: Ptr[U8]?",
            "fn_cmd_set_vp: Ptr[U8]?",
            "fn_cmd_set_sc: Ptr[U8]?",
            "fn_cmd_push_const: Ptr[U8]?",
            "fn_cmd_bind_vb: Ptr[U8]?",
            "fn_cmd_draw: Ptr[U8]?",
            "fn_cmd_copy_img_to_buf: Ptr[U8]?",
            "fn_create_fence: Ptr[U8]?",
            "fn_destroy_fence: Ptr[U8]?",
            "fn_reset_fences: Ptr[U8]?",
            "fn_wait_fences: Ptr[U8]?",
            "fn_queue_submit: Ptr[U8]?"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def vkr_put_u32(b: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_put_i32(b: Ptr[U8], off: Usize, v: I32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_put_u64(b: Ptr[U8], off: Usize, v: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_put_f32(b: Ptr[U8], off: Usize, v: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_put_ptr(b: Ptr[U8], off: Usize, v: Ptr[U8]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_get_u32(b: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_get_u64(b: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_empty() -> VkRenderer3D",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_find_mem_type(ctx: Ptr[VkRenderer3D], type_bits: U32, req_flags: U32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_create_buffer_mapped( ctx: Ptr[VkRenderer3D], size: U64, usage: U32, prefer_cached: Bool, out_buf: Ptr[U64], out_mem: Ptr[U64], out_map: Ptr[Ptr[U8]?] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_create_image_2d( ctx: Ptr[VkRenderer3D], width: I32, height: I32, fmt: U32, usage: U32, aspect: U32, out_img: Ptr[U64], out_mem: Ptr[U64], out_view: Ptr[U64] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_destroy_targets(ctx: Ptr[VkRenderer3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_resize(ctx: Ptr[VkRenderer3D], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_build_pipeline_ex( ctx: Ptr[VkRenderer3D], vert_mod: U64, frag_mod: U64, topology: U32, cull_mode: U32, use_vertex_input: Bool, depth_test: Bool, out_pipe: Ptr[U64] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_build_pipeline(ctx: Ptr[VkRenderer3D], topology: U32, cull_mode: U32, out_pipe: Ptr[U64]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_create_shader_pipeline( ctx: Ptr[VkRenderer3D], vert_words: Ptr[U32], vert_count: Usize, frag_words: Ptr[U32], frag_count: Usize, topology: U32, cull_mode: U32, use_vertex_input: Bool, depth_test: Bool, out_pipe: Ptr[U64] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Create an external custom shader pipeline (e.g. from hlshaders SPIR-V packs)."
        },
        {
          "sig": "def vk3d_destroy_shader_pipeline(ctx: Ptr[VkRenderer3D], pipe: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_init(ctx: Ptr[VkRenderer3D], width: I32, height: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vkr_blit_readback_rounded(rb_ptr: Ptr[U8], dst: Ptr[Canvas], vp: Rect) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_render_custom_mesh( ctx: Ptr[VkRenderer3D], pipe: U64, mesh: Ptr[Mesh3D], pc: Ptr[PushConstants3D], bg_col: Color, draw_wireframe: Bool, dst: Ptr[Canvas], vp: Rect ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_render( ctx: Ptr[VkRenderer3D], mesh: Ptr[Mesh3D], pc: Ptr[PushConstants3D], bg_col: Color, draw_wireframe: Bool, dst: Ptr[Canvas], vp: Rect ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk3d_render_fullscreen_shader( ctx: Ptr[VkRenderer3D], pipe: U64, pc: Ptr[PushConstants3D], dst: Ptr[Canvas], vp: Rect ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Render a full-screen 3-vertex fragment shader (e.g. raymarched 3D liquid metaballs)."
        },
        {
          "sig": "def vk3d_destroy(ctx: Ptr[VkRenderer3D]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgraphics/vk_shaders",
      "scope": "hllibs",
      "title": "hlgraphics/vk_shaders",
      "shortName": "hlgraphics/vk_shaders",
      "pkg": "hlgraphics",
      "pkgRepo": "buntatoes/hlgraphics",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlgraphics/blob/main/src/vk_shaders.hln",
      "nogcModule": false,
      "summary": "Embedded starter vertex/fragment SPIR-V words for VkRenderer3D.",
      "note": "Part of hlgraphics (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hlgraphics@v0.1.0`.",
      "importCode": "import \"hlgraphics/vk_shaders\"\n# hlpkg pin buntatoes/hlgraphics@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def vk_shader_vert_word_count() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk_shader_frag_word_count() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk_shader_fill_vert(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vk_shader_fill_frag(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlgui",
      "scope": "hllibs",
      "title": "hlgui",
      "shortName": "hlgui",
      "pkg": "hlgui",
      "pkgRepo": "buntatoes/hlgui",
      "isRoot": true,
      "group": "GUI Toolkit",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hlgui/blob/main/src/ui.hln",
      "nogcModule": false,
      "summary": "Immediate-mode Ui layout engine and widget set (panels, stacks, buttons, toggles, checkboxes, sliders, progress bars, text input).",
      "note": "Depends on hlwin, hlgraphics, and hlshaders. Pairs @[nogc] window/rendering backends with a GC-enabled Ui widget API.",
      "importCode": "import \"hlgui/ui\"\n# hlpkg pin buntatoes/hlgui@v0.2.0",
      "example": "import \"hlgui/ui\"\n\n# Inside your frame loop with Canvas, Theme, and InputState:\nui = Ui.new(canvas, theme, input)\nui.panel(\"Inspector\", 220)\nui.heading(\"Controls\")\nif ui.button(\"Apply\")\n  ui.badge(\"Saved\", theme.accent)\nend\nui.end_frame()",
      "consts": [],
      "types": [
        {
          "kind": "enum",
          "name": "LayoutDir",
          "header": "enum LayoutDir",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "",
          "fields": [
            "vertical = 0",
            "horizontal = 1"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "LayoutFrame",
          "header": "class LayoutFrame",
          "attrs": [],
          "doc": "",
          "fields": [
            "bounds: Rect",
            "cursor_x: I32",
            "cursor_y: I32",
            "gap: I32",
            "dir: LayoutDir",
            "max_cross: I32"
          ],
          "methods": [
            {
              "sig": "def initialize(bounds: Rect, gap: I32, dir: LayoutDir)",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "InputState",
          "header": "class InputState",
          "attrs": [],
          "doc": "",
          "fields": [
            "mouse_x: I32",
            "mouse_y: I32",
            "mouse_down: Bool",
            "mouse_pressed: Bool",
            "mouse_released: Bool",
            "scroll_y: I32",
            "typed_chars: Array[U8]",
            "backspace_count: U32",
            "enter_pressed: Bool",
            "escape_pressed: Bool",
            "tab_pressed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def clear_frame_edges() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def sync_from_win(ev: WinInput) -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Ui",
          "header": "class Ui",
          "attrs": [],
          "doc": "",
          "fields": [
            "canvas: Canvas",
            "theme: Theme",
            "input: InputState",
            "layouts: Array[LayoutFrame]",
            "focused_id: U32",
            "active_id: U32",
            "next_id: U32",
            "cursor_hint: CursorShape"
          ],
          "methods": [
            {
              "sig": "def initialize(canvas: Canvas, theme: Theme, input: InputState)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def begin_frame(canvas: Canvas, theme: Theme, input: InputState) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def end_frame() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def alloc_widget_id() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def current_layout() -> LayoutFrame",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def available_width() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def allocate(w: I32, h: I32) -> Rect",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def space(px: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def vstack(gap: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def hstack(height: I32, gap: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def columns(height: I32, gap: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def header_bar(title: String, subtitle: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def push_right(reserve_w: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def badge(text: String, tint: Color) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def tabs(labels: Array[String], active: I32) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def panel_w(title: String, width: I32, height: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def panel(title: String, height: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def separator() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def heading(text: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def subheading(text: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def label(text: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def muted_label(text: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def kv_row(key: String, value: String, val_col: Color) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def button(text: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def compact_button(text: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def accent_button(text: String) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def toggle(text: String, on: Bool) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def checkbox(text: String, checked: Bool) -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def slider(text: String, value: F32, min_v: F32, max_v: F32) -> F32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def progress_bar(label_text: String, fraction: F32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def gradient_preview(label_text: String, col_a: Color, col_b: Color, height: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def viewport_box(width: I32, height: I32) -> Rect",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def text_input(label_text: String, value: String) -> String",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": []
    },
    {
      "id": "hllibs/hlshaders",
      "scope": "hllibs",
      "title": "hlshaders",
      "shortName": "hlshaders",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": true,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "SPIR-V 1.0 shader packs, pure-H SPIR-V assembler, typed ABI contracts, PBR materials, ocean grids, and cloth physics package root.",
      "note": "",
      "importCode": "import \"hlshaders\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "import \"hlshaders/materials\" as mat\nimport \"hlshaders/cloth\" as cloth\n\ngold = mat.pbr_gold()\nsim = cloth.ClothSim.zero()\ncloth.cloth_init(&sim)\ncloth.cloth_step(&sim, 0.016.to_f32, 1.0.to_f32, 9.8.to_f32)",
      "consts": [],
      "types": [],
      "funcs": []
    },
    {
      "id": "hllibs/hlshaders/spv_pack",
      "scope": "hllibs",
      "title": "hlshaders/spv_pack",
      "shortName": "hlshaders/spv_pack",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/spv_pack.hln",
      "nogcModule": false,
      "summary": "spirv-val-verified SPIR-V 1.0 word arrays in .rodata with zero-copy *_ptr/*_slice and hlsh_fill_* helpers.",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/spv_pack\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const spv_pbr_vert_words: StaticArray[U32, 426] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_pbr_frag_words: StaticArray[U32, 8877] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_fullscreen_vert_words: StaticArray[U32, 258] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_fluid_frag_words: StaticArray[U32, 13788] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_ocean_vert_words: StaticArray[U32, 1371] = [...]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_ocean_frag_words: StaticArray[U32, 3319] = [...]",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "def hlsh_copy_u32(dst: Ptr[U32], src: Ptr[U32], count: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_vert_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_vert_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_vert_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_pbr_vert(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_frag_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_frag_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_pbr_frag_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_pbr_frag(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fullscreen_vert_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fullscreen_vert_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fullscreen_vert_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_fullscreen_vert(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fluid_frag_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fluid_frag_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fluid_frag_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_fluid_frag(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_vert_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_vert_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_vert_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_ocean_vert(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_frag_len() -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_frag_ptr() -> Ptr[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_ocean_frag_slice() -> Slice[U32]",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlsh_fill_ocean_frag(out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlshaders/spv_builder",
      "scope": "hllibs",
      "title": "hlshaders/spv_builder",
      "shortName": "hlshaders/spv_builder",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/spv_builder.hln",
      "nogcModule": false,
      "summary": "Pure-H zero-dependency SPIR-V 1.0 binary module assembler (SpvBuilder).",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/spv_builder\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const spv_exec_vertex: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_exec_fragment: U32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_exec_compute: U32 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_mode_origin_upper_left: U32 = 7",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_cap_matrix: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_cap_shader: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_uniform_const: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_input: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_uniform: U32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_output: U32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_function: U32 = 7",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_sc_push_constant: U32 = 9",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_block: U32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_col_major: U32 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_matrix_stride: U32 = 7",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_builtin: U32 = 11",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_location: U32 = 30",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_binding: U32 = 33",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_descriptor_set: U32 = 34",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_dec_offset: U32 = 35",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_bi_position: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const spv_bi_vertex_index: U32 = 42",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_pow: U32 = 26",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_fmin: U32 = 37",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_fmax: U32 = 40",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_fclamp: U32 = 43",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_fmix: U32 = 46",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_length: U32 = 66",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const glsl_dot: U32 = 148",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "SpvBuilder",
          "header": "class SpvBuilder",
          "attrs": [],
          "doc": "",
          "fields": [
            "next_id: U32",
            "caps: Array[U32]",
            "ext_imps: Array[U32]",
            "mem_models: Array[U32]",
            "entries: Array[U32]",
            "modes: Array[U32]",
            "decos: Array[U32]",
            "types: Array[U32]",
            "code: Array[U32]"
          ],
          "methods": [
            {
              "sig": "def initialize()",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fresh() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def push_str(dst: Array[U32], s: String) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def emit1(dst: Array[U32], op: U32, a: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def emit2(dst: Array[U32], op: U32, a: U32, b: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def emit3(dst: Array[U32], op: U32, a: U32, b: U32, c: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def emit4(dst: Array[U32], op: U32, a: U32, b: U32, c: U32, d: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def cap(c: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ext_glsl450() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def memory_model_glsl450() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def entry_point(model: U32, fn_id: U32, name: String, ifaces: Slice[U32]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def exec_mode(fn_id: U32, mode: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def decorate(id: U32, dec: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def decorate_u32(id: U32, dec: U32, arg: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def member_decorate(st: U32, mbr: U32, dec: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def member_decorate_u32(st: U32, mbr: U32, dec: U32, arg: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_void() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_bool() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_i32() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_u32() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_f32() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_vec(elem_t: U32, count: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_mat4(vec4_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_image2d(sampled_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_sampled_image(img_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_struct(fields: Slice[U32]) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_ptr(sc: U32, base_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_fn0(ret_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_struct1(f0: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_struct4(f0: U32, f1: U32, f2: U32, f3: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def t_struct5(f0: U32, f1: U32, f2: U32, f3: U32, f4: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def const_vec3_splat(vec3_t: U32, scalar_c: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def vec2_of(vec2_t: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def vec3_of(vec3_t: U32, a: U32, b: U32, c: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def vec4_of(vec4_t: U32, a: U32, b: U32, c: U32, d: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def const_i32(ty: U32, v: I32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def const_u32(ty: U32, v: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def const_f32(ty: U32, v: F32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def const_composite(ty: U32, elems: Slice[U32]) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def var_global(ptr_ty: U32, sc: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fn_begin(ret_t: U32, fn_t: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def label() -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ret() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fn_end() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def load(ty: U32, ptr: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def store(ptr: U32, val: U32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def access_chain1(ptr_ty: U32, base: U32, idx0: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def composite_construct(ty: U32, elems: Slice[U32]) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def composite_extract(ty: U32, comp: U32, idx: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def image_sample(vec4_t: U32, simg: U32, uv: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fneg(ty: U32, x: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def binop(op: U32, ty: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fadd(ty: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fsub(ty: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fmul(ty: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fdiv(ty: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def vec_scale(vec_t: U32, v: U32, s: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def mat_mul_vec(vec_t: U32, mat: U32, v: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def dot(f32_t: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ext1(ty: U32, set_id: U32, inst: U32, a: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ext2(ty: U32, set_id: U32, inst: U32, a: U32, b: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ext3(ty: U32, set_id: U32, inst: U32, a: U32, b: U32, c: U32) -> U32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def append_all(dst: Array[U32], src: Array[U32]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def build() -> Array[U32]",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": []
    },
    {
      "id": "hllibs/hlshaders/custom_shaders",
      "scope": "hllibs",
      "title": "hlshaders/custom_shaders",
      "shortName": "hlshaders/custom_shaders",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/custom_shaders.hln",
      "nogcModule": false,
      "summary": "Pure-H authored SPIR-V 1.0 shaders built via SpvBuilder (unlit, shadow depth, procedural sky, and ACES tonemap).",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/custom_shaders\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def push_frame_var(b: sb.SpvBuilder, vec4_t: U32, mat4_t: U32) -> U32",
          "attrs": [],
          "doc": "Shared helper declaring PushFrame (mat4 mvp + four vec4 slots = 128 bytes)"
        },
        {
          "sig": "def out_gl_pos_var(b: sb.SpvBuilder, vec4_t: U32) -> U32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlsh_build_flat_unlit_vert() -> Array[U32]",
          "attrs": [],
          "doc": "Vertex shader for 36-byte Vertex3D (loc 0 pos, loc 1 normal, loc 2 color) + PushFrame. Transforms gl_Position = mvp * vec4(pos, 1.0) and forwards vertex color at loc 0."
        },
        {
          "sig": "def hlsh_build_flat_unlit_frag() -> Array[U32]",
          "attrs": [],
          "doc": "Fragment shader outputting location 0 color (RGB input -> vec4(rgb, 1.0))."
        },
        {
          "sig": "def hlsh_build_shadow_depth_vert() -> Array[U32]",
          "attrs": [],
          "doc": "Depth-only shadow map vertex pass (Vertex3D loc 0 + PushFrame mvp)."
        },
        {
          "sig": "def hlsh_build_shadow_depth_frag() -> Array[U32]",
          "attrs": [],
          "doc": "Minimal depth-only fragment shader for shadow maps."
        },
        {
          "sig": "def hlsh_build_sky_frag() -> Array[U32]",
          "attrs": [],
          "doc": "Fullscreen sky backdrop fragment shader paired with hlsh_fullscreen_vert (loc 0 vec2 uv). Uses PushFrame slots: p1.rgb = sun glow tint, p2.xy = sun screen UV, p2.z = sun radius, p3.rgb = horizon color, p4.rgb = zenith color."
        },
        {
          "sig": "def hlsh_build_tonemap_frag() -> Array[U32]",
          "attrs": [],
          "doc": "Fullscreen ACES Filmic tone mapping + gamma fragment shader paired with sampler2D (set=0, binding=0) and 16-byte PushTonemap push constant."
        }
      ]
    },
    {
      "id": "hllibs/hlshaders/types",
      "scope": "hllibs",
      "title": "hlshaders/types",
      "shortName": "hlshaders/types",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/types.hln",
      "nogcModule": false,
      "summary": "Shared C-ABI vertex/push-constant contracts (Vertex3D, TexStyle, PushFrame, PushTonemap) and @[nogc] SPIR-V framing validator.",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/types\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const spv_magic: U32 = 0x07230203",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "Vertex3D",
          "header": "struct Vertex3D",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "Standard 36-byte (9-float) interleaved vertex layout consumed by PBR, ocean, cloth, flat_unlit, and shadow_depth shaders: (px, py, pz, nx, ny, nz, cr, cg, cb).",
          "fields": [
            "px: F32",
            "py: F32",
            "pz: F32",
            "nx: F32",
            "ny: F32",
            "nz: F32",
            "cr: F32",
            "cg: F32",
            "cb: F32"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "TexStyle",
          "header": "enum TexStyle",
          "attrs": [
            "@[repr(U32)]"
          ],
          "doc": "Material procedural micro-texture style indices understood by pbr.frag.",
          "fields": [
            "brushed_metal = 0",
            "gold_hammered = 1",
            "obsidian_marble = 2",
            "woven_fabric = 3",
            "liquid_chrome = 4",
            "terracotta = 5"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "PushFrame",
          "header": "struct PushFrame",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "128-byte push-constant block layout matching pbr, fluid, ocean, sky, flat_unlit, and shadow_depth shaders (mat4 mvp + four vec4 slots).",
          "fields": [
            "mvp: StaticArray[F32, 16]",
            "p1: StaticArray[F32, 4]",
            "p2: StaticArray[F32, 4]",
            "p3: StaticArray[F32, 4]",
            "p4: StaticArray[F32, 4]"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "PushTonemap",
          "header": "struct PushTonemap",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "16-byte push-constant block for fullscreen ACES tonemap post-processing.",
          "fields": [
            "exposure: F32",
            "gamma: F32",
            "vignette: F32",
            "mode: U32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "SpvHeaderInfo",
          "header": "struct SpvHeaderInfo",
          "attrs": [],
          "doc": "",
          "fields": [
            "valid: Bool",
            "version: U32",
            "major: U32",
            "minor: U32",
            "id_bound: U32",
            "word_count: Usize",
            "instruction_count: Usize"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def spv_inspect(words: Slice[U32]) -> SpvHeaderInfo",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def spv_validate_structure(words: Slice[U32]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlshaders/materials",
      "scope": "hllibs",
      "title": "hlshaders/materials",
      "shortName": "hlshaders/materials",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/materials.hln",
      "nogcModule": false,
      "summary": "PBR material presets (Titanium, Chrome, Gold, Obsidian, Velvet Crimson, Terracotta) and raymarched fluid presets.",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/materials\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "PbrMaterial",
          "header": "struct PbrMaterial",
          "attrs": [],
          "doc": "",
          "fields": [
            "metallic: F32",
            "roughness: F32",
            "tex_style: F32",
            "r: F32",
            "g: F32",
            "b: F32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "FluidPreset",
          "header": "struct FluidPreset",
          "attrs": [],
          "doc": "",
          "fields": [
            "viscosity: F32",
            "metallic: F32",
            "roughness: F32",
            "r: F32",
            "g: F32",
            "b: F32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def pbr_titanium() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_chrome() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_gold() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_obsidian() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_velvet_crimson() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_terracotta() -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_preset_by_index(idx: I32) -> PbrMaterial",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pbr_to_push_frame(mat: PbrMaterial, mvp: StaticArray[F32, 16], cam_x: F32, cam_y: F32, cam_z: F32, light_x: F32, light_y: F32, light_z: F32) -> ty.PushFrame",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def tonemap_default() -> ty.PushTonemap",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fluid_mercury() -> FluidPreset",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fluid_ferro_cyan() -> FluidPreset",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fluid_molten_gold() -> FluidPreset",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fluid_preset_by_index(idx: I32) -> FluidPreset",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlshaders/ocean",
      "scope": "hllibs",
      "title": "hlshaders/ocean",
      "shortName": "hlshaders/ocean",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/ocean.hln",
      "nogcModule": false,
      "summary": "Parameterized and indexed 3D ocean grid mesh builders for GPU Gerstner wave shaders.",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/ocean\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def ocean_put_v(buf: Ptr[F32], idx: U32, x: F32, y: F32, z: F32, r: F32, g: F32, b: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ocean_put_vertex3d(out: Ptr[ty.Vertex3D], idx: U32, x: F32, y: F32, z: F32, r: F32, g: F32, b: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ocean_build_grid_ex(segs: U32, extent: F32, base_y: F32, r: F32, g: F32, b: F32, out_tri_f32: Ptr[F32], max_tri_verts: U32, out_line_f32: Ptr[F32], max_line_verts: U32, out_tri_count: Ptr[U32], out_line_count: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ocean_build_grid(out_tri_f32: Ptr[F32], max_tri_verts: U32, out_line_f32: Ptr[F32], max_line_verts: U32, out_tri_count: Ptr[U32], out_line_count: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def ocean_build_indexed_grid(segs: U32, extent: F32, base_y: F32, r: F32, g: F32, b: F32, out_verts_f32: Ptr[F32], max_verts: U32, out_indices: Ptr[U32], max_indices: U32, out_vert_count: Ptr[U32], out_index_count: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlshaders/cloth",
      "scope": "hllibs",
      "title": "hlshaders/cloth",
      "shortName": "hlshaders/cloth",
      "pkg": "hlshaders",
      "pkgRepo": "buntatoes/hlshaders",
      "isRoot": false,
      "group": "Graphics & GPU",
      "license": "BSL-1.0",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlshaders/blob/main/src/cloth.hln",
      "nogcModule": false,
      "summary": "@[nogc] 3D Verlet spring-mass cloth simulator with wind, pin/unpin controls, sphere/plane collisions, and indexed mesh output.",
      "note": "Part of hlshaders (v0.1.0, BSL-1.0). Install with `hlpkg pin buntatoes/hlshaders@v0.1.0`.",
      "importCode": "import \"hlshaders/cloth\"\n# hlpkg pin buntatoes/hlshaders@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const cloth_cols: Usize = 26",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const cloth_rows: Usize = 18",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const cloth_count: Usize = 468",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "ClothSim",
          "header": "struct ClothSim",
          "attrs": [],
          "doc": "",
          "fields": [
            "px: StaticArray[F32, 468]",
            "py: StaticArray[F32, 468]",
            "pz: StaticArray[F32, 468]",
            "ox: StaticArray[F32, 468]",
            "oy: StaticArray[F32, 468]",
            "oz: StaticArray[F32, 468]",
            "nx: StaticArray[F32, 468]",
            "ny: StaticArray[F32, 468]",
            "nz: StaticArray[F32, 468]",
            "pinned: StaticArray[Bool, 468]",
            "rest_x: F32",
            "rest_y: F32",
            "rest_diag: F32",
            "time: F32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def cloth_idx(c: Usize, r: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_pin(s: Ptr[ClothSim], c: Usize, r: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_unpin(s: Ptr[ClothSim], c: Usize, r: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_init(s: Ptr[ClothSim]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_solve_link(s: Ptr[ClothSim], a: Usize, b: Usize, rest: F32, stiff: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_impulse(s: Ptr[ClothSim], gx: F32, gy: F32, gz: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Inject smooth velocity impulse (via previous position offset) so cloth ripples organically."
        },
        {
          "sig": "def cloth_step_sub(s: Ptr[ClothSim], dt: F32, wind_strength: F32, gravity: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_step(s: Ptr[ClothSim], dt_in: F32, wind_strength: F32, gravity: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_collide_sphere(s: Ptr[ClothSim], cx: F32, cy: F32, cz: F32, radius: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_collide_plane(s: Ptr[ClothSim], min_y: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_recompute_normals(s: Ptr[ClothSim]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_put_v(buf: Ptr[F32], idx: U32, s: Ptr[ClothSim], pi: Usize, r: F32, g: F32, b: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_cell_color(cx: Usize, ry: Usize, tr: F32, tg: F32, tb: F32, out_rgb: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_write_mesh(s: Ptr[ClothSim], tr: F32, tg: F32, tb: F32, out_tri_f32: Ptr[F32], max_tri_verts: U32, out_line_f32: Ptr[F32], max_line_verts: U32, out_tri_count: Ptr[U32], out_line_count: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cloth_write_indexed_mesh(s: Ptr[ClothSim], tr: F32, tg: F32, tb: F32, out_verts_f32: Ptr[F32], max_verts: U32, out_indices: Ptr[U32], max_indices: U32, out_vert_count: Ptr[U32], out_index_count: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hltensor",
      "scope": "hllibs",
      "title": "hltensor",
      "shortName": "hltensor",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": true,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "Unified library entrypoint re-exporting plane transforms, HLT1 packing, quantization kernels, and .safetensors inspection.",
      "note": "Dispatches AVX-512 / AVX2 (x86_64) and NEON (aarch64) kernels internally via QuantPool where available.",
      "importCode": "import \"hltensor\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "import \"hltensor\" as hlt\n\nu = hlt.f32_to_bf16(3.5.to_f32)\nf = hlt.bf16_to_f32(u)",
      "consts": [
        {
          "sig": "const quant_block_size: Usize = quant.quant_block_size",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q8_block_bytes: Usize = quant.q8_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q4_block_bytes: Usize = quant.q4_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const super_block_size: Usize = quant.super_block_size",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q8k_block_bytes: Usize = quant.q8k_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q4k_block_bytes: Usize = quant.q4k_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const rep_q8k_block_bytes: Usize = quant.rep_q8k_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const rep_q4k_block_bytes: Usize = quant.rep_q4k_block_bytes",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_raw: U8 = plane.mode_raw",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_nib: U8 = plane.mode_bf16_nib",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_zblk: U8 = plane.mode_bf16_zblk",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_tans: U8 = plane.mode_bf16_tans",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_fp16_tans: U8 = plane.mode_fp16_tans",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_fp32_tans: U8 = plane.mode_fp32_tans",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_f32: I32 = quant.gemv_mode_f32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8: I32 = quant.gemv_mode_q8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4: I32 = quant.gemv_mode_q4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8k: I32 = quant.gemv_mode_q8k",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4k: I32 = quant.gemv_mode_q4k",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8k_rep: I32 = quant.gemv_mode_q8k_rep",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4k_rep: I32 = quant.gemv_mode_q4k_rep",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "def bf16_to_f32(u: U16) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_to_bf16(x: F32) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_to_f32(h: U16) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_to_fp16(x: F32) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_buffer_to_f32(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_buffer_to_bf16(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_buffer_to_f32(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_buffer_to_fp16(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_forward(src: Ptr[U8], n_elems: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_inverse(exp_in: Ptr[U8], sm_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_split_forward(src: Ptr[U8], n_elems: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_split_inverse(hi_in: Ptr[U8], lo_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp32_split_forward(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp32_split_inverse(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_forward_mt(src: Ptr[U8], n_elems: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_split_inverse_mt(exp_in: Ptr[U8], sm_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_split_forward_mt(src: Ptr[U8], n_elems: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_split_inverse_mt(hi_in: Ptr[U8], lo_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_split_forward_mt(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_split_inverse_mt(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlt1_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlt1_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_pack(src: Slice[U8]) -> Array[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_unpack(src: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def quantize_q8(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q8(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_q4(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q4(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_q8_k(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q8_k(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_q4_k(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q4_k(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_q8_k(src_q8k: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q8k_rep(src_rep: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_q4_k(src_q4k: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q4k_rep(src_rep: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_dispatch(mode: I32, src_q: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8], threads: I32) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def quantize_dispatch(mode: I32, src: Ptr[F32], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gemv_dispatch(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x: Ptr[F32], y: Ptr[F32], rows: Usize, cols: Usize, threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gemm_dispatch(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x_mat: Ptr[F32], y_mat: Ptr[F32], batch: Usize, rows: Usize, cols: Usize, threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def compare_f32_tensors(ref: Ptr[F32], approx: Ptr[F32], n: Usize) -> QuantMetrics",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def inspect_safetensors_file(path: String) -> Result[SafetensorsSummary, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def resolve_safetensors_shards(path: String) -> Result[Array[String], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_safetensors_file(path: String, verify_roundtrip: Bool, out_path: String?, threads: I32 = 16) -> Result[PackSafetensorsStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_safetensors_quant_file(path: String, verify_roundtrip: Bool, out_path: String?, quant_mode: I32, threads: I32 = 16) -> Result[PackSafetensorsStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def unpack_safetensors_file(in_hlt_path: String, out_st_path: String, threads: I32 = 16) -> Result[UnpackSafetensorsStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def eval_safetensors_file(path: String, max_tensors: Usize, threads: I32 = 16) -> Result[Array[TensorQuantEval], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_transformer_eval_suite(cfg: TransformerConfig, prefill_toks: Usize, bench_toks: Usize, threads: I32 = 16) -> TransformerEvalSuite",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hltensor/plane",
      "scope": "hllibs",
      "title": "hltensor/plane",
      "shortName": "hltensor/plane",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": false,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/plane.hln",
      "nogcModule": false,
      "summary": "BF16/FP16/FP32 scalar and bulk conversions, byte-plane splitting, HLT1 nibble/zero-block lossless packing, and PlanePool.",
      "note": "Part of hltensor (v0.2.0, MIT). Install with `hlpkg pin buntatoes/hltensor@v0.2.0`.",
      "importCode": "import \"hltensor/plane\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "",
      "consts": [
        {
          "sig": "const hlt_magic0: U8 = 'H'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlt_magic1: U8 = 'L'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlt_magic2: U8 = 'T'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlt_magic3: U8 = '1'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_raw: U8 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_nib: U8 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_zblk: U8 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_bf16_tans: U8 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_fp16_tans: U8 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_fp32_tans: U8 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zblk_elems: Usize = 32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const zblk_bytes: Usize = 64",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "PlanePool",
          "header": "class PlanePool",
          "attrs": [],
          "doc": "Reusable worker pool accelerating tensor byte-plane separation, reassembly, and HLT1 pack/unpack.",
          "fields": [
            "mtx: Mutex",
            "cv_done: CondVar",
            "workers: Array[Thread]",
            "worker_mtxs: Array[Mutex]",
            "worker_cvs: Array[CondVar]",
            "worker_gens: StaticArray[I32, 64]",
            "worker_stops: StaticArray[Bool, 64]",
            "active_workers: I32",
            "active_slots: I32",
            "auto_cap: Bool",
            "job_kind: I32        # 0=bf16_fwd, 1=bf16_inv, 2=fp16_fwd, 3=fp16_inv, 4=fp32_fwd, 5=fp32_inv, 6=hlt_hist, 7=hlt_emit, 8=hlt_cnt_esc, 9=hlt_unpack, 10=zblk_cnt, 11=zblk_gather, 12=zblk_cnt_bm, 13=zblk_scatter, 14=zero_fill, 15=memcpy, 16..19=tANS bf16/const",
            "p0: Ptr[U8]?",
            "p1: Ptr[U8]?",
            "p2: Ptr[U8]?",
            "p3: Ptr[U8]?",
            "p4: Ptr[U8]?",
            "n_elems: Usize",
            "byte_len: Usize",
            "off0: Usize",
            "off1: Usize",
            "off2: Usize",
            "off3: Usize",
            "flag0: Bool",
            "slot_starts: StaticArray[Usize, 65]",
            "slot_counts: StaticArray[Usize, 64]",
            "slot_offsets: StaticArray[Usize, 64]",
            "hist_scratch: Slice[U32]",
            "exp_scratch: Slice[U8]",
            "tans_out_scratch: Slice[U8]",
            "tans_fwd_scratch: Slice[U8]",
            "tans_sym_start: StaticArray[I32, 256]",
            "tans_nb_hi: StaticArray[U8, 256]",
            "tans_split: StaticArray[U16, 256]",
            "tans_state_tbl: StaticArray[U16, 2048]",
            "tans_dec_tbl: StaticArray[U32, 2048]",
            "chunk_in_offs: StaticArray[Usize, 64]",
            "chunk_in_lens: StaticArray[Usize, 64]",
            "chunk_e_starts: StaticArray[Usize, 64]",
            "chunk_e_ends: StaticArray[Usize, 64]",
            "n_tans_chunks: I32",
            "next_tans_chunk: AtomicI32",
            "err_flag: AtomicI32",
            "closed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(threads: I32)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def n_slots() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_auto_cap(enable: Bool) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def cap_slots_for_bytes(nbytes: Usize) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_hist(slots: I32) -> Ptr[U32]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_exp(needed: Usize) -> Ptr[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_tans_scratch(needed: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def setup_even_slots(total: Usize, align_unit: Usize, max_slots: I32 = 0) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run_slot(wid: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def worker_loop(wid: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def dispatch_slots(jk: I32, use_slots: I32 = 0) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bf16_split_forward(src: Ptr[U8], n_elems: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bf16_split_inverse(exp_in: Ptr[U8], sm_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp16_split_forward(src: Ptr[U8], n_elems: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp16_split_inverse(hi_in: Ptr[U8], lo_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp32_split_forward(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp32_split_inverse(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parallel_zero(dst: Ptr[U8], nbytes: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parallel_fill(dst: Ptr[U8], val: U8, nbytes: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def parallel_copy(dst: Ptr[U8], src: Ptr[U8], nbytes: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def pack_bf16_nib_or_raw(src: Slice[U8]) -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bf16_pack_slice(src: Slice[U8]) -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def bf16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def pack_planes_tans(src: Slice[U8], mode: U8, stride: Usize) -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def unpack_planes_tans(src: Slice[U8], mode: U8, raw_len: Usize) -> Result[Slice[U8], String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp16_pack_slice(src: Slice[U8]) -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp32_pack_slice(src: Slice[U8]) -> Slice[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def hlt1_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fp32_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def shutdown() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def write_u16_le(p: Ptr[U8], off: Usize, v: U16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_u16_le(p: Ptr[U8], off: Usize) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_u32_le(p: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_u32_le(p: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_u64_le(p: Ptr[U8], off: Usize, v: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_u64_le(p: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_to_f32(u: U16) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_to_bf16(x: F32) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_to_f32(h: U16) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_to_fp16(x: F32) -> U16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_buffer_to_f32(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_buffer_to_bf16(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_buffer_to_f32(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def f32_buffer_to_fp16(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_split_forward_range(src: Ptr[U8], start_elem: Usize, end_elem: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Bijective FP16 byte-plane split: Input bytes (little-endian u16): [lo = M[7:0], hi = {S, E[4:0], M[9:8]}] Output planes: hi_out[i] = hi lo_out[i] = lo"
        },
        {
          "sig": "def fp16_split_forward(src: Ptr[U8], n_elems: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_split_inverse_range(hi_in: Ptr[U8], lo_in: Ptr[U8], start_elem: Usize, end_elem: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp16_split_inverse(hi_in: Ptr[U8], lo_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_forward_range(src: Ptr[U8], start_elem: Usize, end_elem: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Bijective BF16 rotation split: Input bytes (little-endian u16): [lo, hi] = {M[6:0], E[0]} | {S, E[7:1]} Output planes: exp_out[i] = E[7:0] sm_out[i]  = (S << 7) | M[6:0]"
        },
        {
          "sig": "def bf16_split_forward(src: Ptr[U8], n_elems: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_inverse_range(exp_in: Ptr[U8], sm_in: Ptr[U8], start_elem: Usize, end_elem: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bf16_split_inverse(exp_in: Ptr[U8], sm_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp32_split_forward_range(src: Ptr[U8], byte_len: Usize, start_elem: Usize, end_elem: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-byte lane transposition for FP32 tensors (trailing bytes 0..3 are copied unchanged)."
        },
        {
          "sig": "def fp32_split_forward(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp32_split_inverse_range(src: Ptr[U8], byte_len: Usize, start_elem: Usize, end_elem: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def fp32_split_inverse(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def byte_hist_range(src: Ptr[U8], s0: Usize, s1: Usize, hist: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_zero_64b(p: Ptr[U8], off: Usize) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_hlt_raw_header(buf: Ptr[U8], raw_len: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pack_raw_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_bf16_nib_or_raw_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": "Pack BF16 buffer using mode_bf16_nib if smaller than raw, else mode_raw. Caller owns the returned Slice[U8] and must free it with Heap.free_slice."
        },
        {
          "sig": "def bf16_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": "Lossless BF16 container format (HLT1): [0..3]   \"HLT1\" [4]      mode (0 = raw, 1 = bf16_nib, 2 = bf16_zblk) [5..12]  raw_byte_len (u64 LE) Mode 2 (bf16_zblk) layout: [13..16] n_blocks (u32 LE, 64 B / 32 BF16 elems per block) [17..20] nz_blocks (u32 LE) [21..]   bitmap ((n_blocks + 7) / 8 bytes; bit b == 1 iff block b is non-zero), followed by nested HLT1 payload for (nz_blocks * 64 + tail_bytes) bytes."
        },
        {
          "sig": "def bf16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_planes_tans_st(src: Slice[U8], mode: U8, stride: Usize) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def unpack_planes_tans_st(src: Slice[U8], mode: U8, raw_len: Usize) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_pack_slice(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlt1_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_unpack_slice(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_pack(src: Slice[U8]) -> Array[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_unpack(src: Slice[U8]) -> Result[Array[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlt_exp_hist_range(src: Ptr[U8], start_elem: Usize, end_elem: Usize, exp_out: Ptr[U8], hist_out: Ptr[U32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Range primitives enabling multi-threaded chunking for HLT1 pack/unpack and sparse zero-blocks."
        },
        {
          "sig": "def hlt_sm_emit_range(src: Ptr[U8], start_elem: Usize, end_elem: Usize, dst_sm: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlt_const_exp_bf16_range(sm_src: Ptr[U8], const_exp: U32, start_elem: Usize, end_elem: Usize, dst_bf16: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlt_nib_sm_emit_range( src: Ptr[U8], exp_buf: Ptr[U8], start_elem: Usize, end_elem: Usize, sym_to_code: Ptr[U8], buf: Ptr[U8], nib_off: Usize, esc_off: Usize, esc_start: Usize, sm_off: Usize, has_esc: Bool ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlt_unpack_count_esc_range(src: Ptr[U8], nib_off: Usize, start_elem: Usize, end_elem: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlt_unpack_nib_range( src: Ptr[U8], nib_off: Usize, esc_off: Usize, esc_count: Usize, sm_off: Usize, dst: Ptr[U8], lut: Ptr[U32], start_elem: Usize, end_elem: Usize, esc_start: Usize, has_esc: Bool ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def zblk_count_nz_range(src: Ptr[U8], b_start: Usize, b_end: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def zblk_gather_range(src: Ptr[U8], b_start: Usize, b_end: Usize, bm: Ptr[U8], nz_out: Ptr[U8], dst_blk_start: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def zblk_count_bm_range(bm: Ptr[U8], b_start: Usize, b_end: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def zblk_scatter_range(bm: Ptr[U8], nz_in: Ptr[U8], dst: Ptr[U8], b_start: Usize, b_end: Usize, nz_blk_start: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def spawn_plane_worker(pool: PlanePool, wid: I32) -> Thread",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def plane_bf16_pack_st(src: Slice[U8]) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def plane_bf16_unpack_st(src: Slice[U8]) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_split_forward_mt(src: Ptr[U8], n_elems: Usize, exp_out: Ptr[U8], sm_out: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_split_inverse_mt(exp_in: Ptr[U8], sm_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_split_forward_mt(src: Ptr[U8], n_elems: Usize, hi_out: Ptr[U8], lo_out: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_split_inverse_mt(hi_in: Ptr[U8], lo_in: Ptr[U8], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_split_forward_mt(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_split_inverse_mt(src: Ptr[U8], byte_len: Usize, dst: Ptr[U8], threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def bf16_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp16_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_pack_slice_mt(src: Slice[U8], threads: I32) -> Slice[U8]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fp32_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlt1_unpack_slice_mt(src: Slice[U8], threads: I32) -> Result[Slice[U8], String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hltensor/quant",
      "scope": "hllibs",
      "title": "hltensor/quant",
      "shortName": "hltensor/quant",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": false,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/quant.hln",
      "nogcModule": false,
      "summary": "Q8_0, Q4_0, Q8_K, and Q4_K quantization/dequantization, error metrics, and multi-threaded QuantPool GEMV/GEMM kernels.",
      "note": "Part of hltensor (v0.2.0, MIT). Install with `hlpkg pin buntatoes/hltensor@v0.2.0`.",
      "importCode": "import \"hltensor/quant\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "",
      "consts": [
        {
          "sig": "const quant_block_size: Usize = 32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q8_block_bytes: Usize = 36",
          "attrs": [],
          "doc": "4-byte F32 scale + 32 I8 weights"
        },
        {
          "sig": "const q4_block_bytes: Usize = 20",
          "attrs": [],
          "doc": "4-byte F32 scale + 16 packed nibble bytes"
        },
        {
          "sig": "const super_block_size: Usize = 256",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const q8k_block_bytes: Usize = 292",
          "attrs": [],
          "doc": "4-byte F32 scale + 256 I8 weights + 16 I16 sub-block sums"
        },
        {
          "sig": "const q4k_block_bytes: Usize = 144",
          "attrs": [],
          "doc": "2B FP16 d + 2B FP16 dmin + 12B packed 6-bit scales/mins + 128B nibbles"
        },
        {
          "sig": "const rep_q8k_block_bytes: Usize = 260",
          "attrs": [],
          "doc": "4-byte F32 scale + 256 U8 shifted weights (w ^ 0x80)"
        },
        {
          "sig": "const rep_q4k_block_bytes: Usize = 144",
          "attrs": [],
          "doc": "2B F16 d + 2B F16 dmin + 12B packed 6-bit scales/mins + 128B repacked nibbles"
        },
        {
          "sig": "const gemv_mode_f32: I32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8: I32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4: I32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8k: I32 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4k: I32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q8k_rep: I32 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const gemv_mode_q4k_rep: I32 = 6",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "QuantMetrics",
          "header": "struct QuantMetrics",
          "attrs": [],
          "doc": "",
          "fields": [
            "rmse: F64",
            "cosine_sim: F64",
            "max_abs_err: F64"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "MetricsAccum",
          "header": "struct MetricsAccum",
          "attrs": [],
          "doc": "",
          "fields": [
            "count: Usize",
            "sum_sq_err: F64",
            "sum_dot: F64",
            "sum_aa: F64",
            "sum_bb: F64",
            "max_err: F64"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "QuantPool",
          "header": "class QuantPool",
          "attrs": [],
          "doc": "Reusable worker pool eliminating per-call OS thread creation overhead across repeated quantization and GEMV passes.",
          "fields": [
            "mtx: Mutex",
            "cv_done: CondVar",
            "workers: Array[Thread]",
            "worker_mtxs: Array[Mutex]",
            "worker_cvs: Array[CondVar]",
            "worker_gens: StaticArray[I32, 64]",
            "worker_stops: StaticArray[Bool, 64]",
            "active_workers: I32",
            "active_slots: I32",
            "auto_cap: Bool",
            "job_kind: I32        # 0 = gemv, 1 = quantize, 2 = gemm, 3 = repack",
            "mode: I32",
            "f32_w: Ptr[F32]?",
            "q_w: Ptr[U8]?",
            "x: Ptr[F32]?",
            "q_x: Ptr[U8]?",
            "y: Ptr[F32]?",
            "total_items: I32",
            "cols: Usize",
            "batch: Usize",
            "chunk: I32",
            "next_item: AtomicI32",
            "qx_buf: Slice[U8]",
            "closed: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(threads: I32)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def set_auto_cap(enable: Bool) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run_slice() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def worker_loop(wid: I32) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def pick_active_slots(job_kind: I32, mode: I32, total_items: I32, cols: Usize, batch: Usize) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ensure_qx_cap(needed: Usize) -> Ptr[U8]",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def dispatch_job(job_kind: I32, mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x: Ptr[F32], q_x: Ptr[U8], y: Ptr[F32], total_items: I32, cols: Usize, chunk: I32, batch: Usize = 1) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def repack(mode: I32, src_q: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8]) -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def quantize(mode: I32, src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def gemv(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x: Ptr[F32], y: Ptr[F32], rows: Usize, cols: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def gemm(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x_mat: Ptr[F32], y_mat: Ptr[F32], batch: Usize, rows: Usize, cols: Usize) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def shutdown() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def fabs_f32(x: F32) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def sqrt_f64(x: F64) -> F64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def round_i32(x: F32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def clamp_i32_local(x: I32, lo: I32, hi: I32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_f32_le(p: Ptr[U8], off: Usize, v: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_f32_le(p: Ptr[U8], off: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_i16_le(p: Ptr[U8], off: Usize, v: I16) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_i16_le(p: Ptr[U8], off: Usize) -> I16",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_u48_le(p: Ptr[U8], off: Usize, v: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_u48_le(p: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def metrics_accum_update(acc: Ptr[MetricsAccum], ref: Ptr[F32], approx: Ptr[F32], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def metrics_accum_finish(acc: Ptr[MetricsAccum]) -> QuantMetrics",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def compare_f32_tensors(ref: Ptr[F32], approx: Ptr[F32], n: Usize) -> QuantMetrics",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def block_amax_f32(src: Ptr[F32], off: Usize, len: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_q8_range(src: Ptr[F32], b_start: Usize, b_end: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize Q8_0 blocks [b_start, b_end) (32 elements / 36 bytes per block)."
        },
        {
          "sig": "def quantize_q8(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize n_elems (multiple of 32) F32 values into packed Q8_0 blocks (36 bytes / block)."
        },
        {
          "sig": "def dequantize_q8(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q8_f32(q_weights: Ptr[U8], x: Ptr[F32], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Direct packed Q8_0 x F32 dot product using 4 independent accumulators."
        },
        {
          "sig": "def dot_q8_q8(q_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Integer-domain Q8_0 x Q8_0 dot product."
        },
        {
          "sig": "def quantize_q4_range(src: Ptr[F32], b_start: Usize, b_end: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize Q4_0 blocks [b_start, b_end) (32 elements / 20 bytes per block)."
        },
        {
          "sig": "def quantize_q4(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize n_elems (multiple of 32) F32 values into packed Q4_0 blocks (20 bytes / block). Symmetric 4-bit signed values in [-8, 7] biased by +8 to store [0..15] nibbles: byte[4 + j] = lo_nibble(weight[j]) | (hi_nibble(weight[j + 16]) << 4)"
        },
        {
          "sig": "def dequantize_q4(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q4_f32(q_weights: Ptr[U8], x: Ptr[F32], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Direct packed Q4_0 x F32 dot product using 4 independent accumulators."
        },
        {
          "sig": "def dot_q4_q8(q_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Integer-domain Q4_0 x Q8_0 dot product."
        },
        {
          "sig": "def quantize_q8k_range(src: Ptr[F32], b_start: Usize, b_end: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize Q8_K super-blocks [b_start, b_end) (256 elements / 292 bytes per super-block)."
        },
        {
          "sig": "def quantize_q8_k(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize n_elems (multiple of 256) F32 values into packed Q8_K super-blocks (292 bytes / 256 weights)."
        },
        {
          "sig": "def dequantize_q8_k(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q8k_q8k(q_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_q4k_range(src: Ptr[F32], b_start: Usize, b_end: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Quantize Q4_K super-blocks [b_start, b_end) (256 elements / 144 bytes per super-block = 4.5 bpw). Layout per 256-element super-block (8 sub-blocks of 32 weights): [0..1]   d (FP16) [2..3]   dmin (FP16) [4..9]   8 x 6-bit sub-block scales (48-bit LE) [10..15] 8 x 6-bit sub-block mins (48-bit LE) [16..143] 128 bytes of 4-bit unsigned quants (4 pairs of 32-weight sub-blocks)"
        },
        {
          "sig": "def quantize_q4_k(src: Ptr[F32], n_elems: Usize, dst: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q4_k(src: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q4k_f32(q_w: Ptr[U8], x: Ptr[F32], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q4k_q8k(q_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Integer-domain Q4_K x Q8_K dot product using pre-computed Q8_K bsums for min correction."
        },
        {
          "sig": "def gemv_f32_range(w: Ptr[F32], x: Ptr[F32], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-row register-tiled FP32 GEMV range kernel."
        },
        {
          "sig": "def gemv_q8_q8_range(q_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-row register-tiled Q8_0 x Q8_0 GEMV range kernel."
        },
        {
          "sig": "def gemv_q4_q8_range(q_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-row register-tiled Q4_0 x Q8_0 GEMV range kernel."
        },
        {
          "sig": "def gemv_q8k_q8k_range(q_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-row register-tiled Q8_K x Q8_K GEMV range kernel."
        },
        {
          "sig": "def gemv_q4k_q8k_range(q_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-row register-tiled Q4_K x Q8_K GEMV range kernel."
        },
        {
          "sig": "def gemv_exec_range(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x: Ptr[F32], q_x: Ptr[U8], y: Ptr[F32], r0: Usize, r1: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_q8k_range(src_q8k: Ptr[U8], b_start: Usize, b_end: Usize, dst_rep: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Online weight repacking & dequantization / GEMV / 8-token GEMM for repacked Q8_K (260B) & Q4_K (160B)."
        },
        {
          "sig": "def repack_q8_k(src_q8k: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q8k_rep(src_rep: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_q4k_range(src_q4k: Ptr[U8], b_start: Usize, b_end: Usize, dst_rep: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_q4_k(src_q4k: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dequantize_q4k_rep(src_rep: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q8k_rep_q8k(rep_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemv_q8k_rep_q8k_range(rep_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dot_q4k_rep_q8k(rep_w: Ptr[U8], q_x: Ptr[U8], n_elems: Usize) -> F32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemv_q4k_rep_q8k_range(rep_w: Ptr[U8], q_x: Ptr[U8], y: Ptr[F32], r_start: Usize, r_end: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemm_f32_4tok_range(w: Ptr[F32], x_mat: Ptr[F32], y_mat: Ptr[F32], r_start: Usize, r_end: Usize, m0: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-token-tiled GEMM kernels: load each weight row once across 4 batch tokens (m0..m3)."
        },
        {
          "sig": "def gemm_q8_q8_4tok_range(q_w: Ptr[U8], qx_mat: Ptr[U8], y_mat: Ptr[F32], r_start: Usize, r_end: Usize, m0: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemm_q4_q8_4tok_range(q_w: Ptr[U8], qx_mat: Ptr[U8], y_mat: Ptr[F32], r_start: Usize, r_end: Usize, m0: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemm_q8k_q8k_4tok_range(q_w: Ptr[U8], qx_mat: Ptr[U8], y_mat: Ptr[F32], r_start: Usize, r_end: Usize, m0: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemm_q4k_q8k_4tok_range(q_w: Ptr[U8], qx_mat: Ptr[U8], y_mat: Ptr[F32], r_start: Usize, r_end: Usize, m0: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gemm_exec_range(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x_mat: Ptr[F32], qx_mat: Ptr[U8], y_mat: Ptr[F32], r0: Usize, r1: Usize, batch: Usize, total_rows: Usize, cols: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def repack_exec_range(mode: I32, src_q: Ptr[U8], dst_rep: Ptr[U8], b0: Usize, b1: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quant_exec_range(mode: I32, src: Ptr[F32], dst: Ptr[U8], b0: Usize, b1: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quant_block_count(mode: I32, n_elems: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quant_byte_count(mode: I32, n_elems: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def quantize_dispatch(mode: I32, src: Ptr[F32], n_elems: Usize, dst: Ptr[U8], threads: I32) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def repack_dispatch(mode: I32, src_q: Ptr[U8], n_elems: Usize, dst_rep: Ptr[U8], threads: I32) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gemv_dispatch(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x: Ptr[F32], y: Ptr[F32], rows: Usize, cols: Usize, threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def gemm_dispatch(mode: I32, f32_w: Ptr[F32], q_w: Ptr[U8], x_mat: Ptr[F32], y_mat: Ptr[F32], batch: Usize, rows: Usize, cols: Usize, threads: I32) -> Void",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hltensor/safetensors",
      "scope": "hllibs",
      "title": "hltensor/safetensors",
      "shortName": "hltensor/safetensors",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": false,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/safetensors.hln",
      "nogcModule": false,
      "summary": "Streaming .safetensors parser, HLTS archive packer/unpacker with CRC-32 checks, and chunked error evaluator.",
      "note": "Part of hltensor (v0.2.0, MIT). Install with `hlpkg pin buntatoes/hltensor@v0.2.0`.",
      "importCode": "import \"hltensor/safetensors\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "",
      "consts": [
        {
          "sig": "const hlts_magic0: U8 = 'H'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_magic1: U8 = 'L'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_magic2: U8 = 'T'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_magic3: U8 = 'S'",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_raw: U8 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_hlt1: U8 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q8_0: U8 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q4_0: U8 = 3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q8_k: U8 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q4_k: U8 = 5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q8_k_rep: U8 = 6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlts_kind_q4_k_rep: U8 = 7",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const io_chunk_bytes: Usize = 262144",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const eval_chunk_elems: Usize = 262144",
          "attrs": [],
          "doc": "1024 super-blocks -> ~3.3 MiB bounded scratch"
        }
      ],
      "types": [
        {
          "kind": "class",
          "name": "TensorEntry",
          "header": "class TensorEntry",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "dtype: String",
            "start_off: I64",
            "end_off: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@name: String, @dtype: String, @start_off: I64, @end_off: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def byte_len() -> I64",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "SafetensorsSummary",
          "header": "class SafetensorsSummary",
          "attrs": [],
          "doc": "",
          "fields": [
            "file_bytes: I64",
            "header_bytes: U64",
            "data_offset: I64",
            "tensors: Array[TensorEntry]"
          ],
          "methods": [
            {
              "sig": "def initialize(@file_bytes: I64, @header_bytes: U64, @data_offset: I64, @tensors: Array[TensorEntry])",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "HeaderReadResult",
          "header": "class HeaderReadResult",
          "attrs": [],
          "doc": "",
          "fields": [
            "summary: SafetensorsSummary",
            "hdr_len_u64: U64",
            "hdr_buf: Slice[U8]"
          ],
          "methods": [
            {
              "sig": "def initialize(@summary: SafetensorsSummary, @hdr_len_u64: U64, @hdr_buf: Slice[U8])",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "PackSafetensorsStats",
          "header": "class PackSafetensorsStats",
          "attrs": [],
          "doc": "",
          "fields": [
            "total_tensors: Usize",
            "bf16_tensors: Usize",
            "quant_tensors: Usize",
            "other_tensors: Usize",
            "bf16_raw_bytes: I64",
            "bf16_packed_bytes: I64",
            "quant_raw_bytes: I64",
            "quant_packed_bytes: I64",
            "other_raw_bytes: I64",
            "pack_ns: I64",
            "unpack_ns: I64",
            "verified: Bool",
            "data_crc32: U32"
          ],
          "methods": [
            {
              "sig": "def initialize( @total_tensors: Usize, @bf16_tensors: Usize, @quant_tensors: Usize, @other_tensors: Usize, @bf16_raw_bytes: I64, @bf16_packed_bytes: I64, @quant_raw_bytes: I64, @quant_packed_bytes: I64, @other_raw_bytes: I64, @pack_ns: I64, @unpack_ns: I64, @verified: Bool, @data_crc32: U32 )",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "UnpackSafetensorsStats",
          "header": "class UnpackSafetensorsStats",
          "attrs": [],
          "doc": "",
          "fields": [
            "total_tensors: Usize",
            "hlt1_tensors: Usize",
            "quant_tensors: Usize",
            "raw_tensors: Usize",
            "packed_bytes: I64",
            "restored_bytes: I64",
            "unpack_ns: I64",
            "data_crc32: U32"
          ],
          "methods": [
            {
              "sig": "def initialize( @total_tensors: Usize, @hlt1_tensors: Usize, @quant_tensors: Usize, @raw_tensors: Usize, @packed_bytes: I64, @restored_bytes: I64, @unpack_ns: I64, @data_crc32: U32 )",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TensorQuantEval",
          "header": "class TensorQuantEval",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "dtype: String",
            "n_elems: Usize",
            "q8_cos: F64",
            "q8_rmse: F64",
            "q8k_cos: F64",
            "q8k_rmse: F64",
            "q4_cos: F64",
            "q4_rmse: F64",
            "q4k_cos: F64",
            "q4k_rmse: F64"
          ],
          "methods": [
            {
              "sig": "def initialize( @name: String, @dtype: String, @n_elems: Usize, @q8_cos: F64, @q8_rmse: F64, @q8k_cos: F64, @q8k_rmse: F64, @q4_cos: F64, @q4_rmse: F64, @q4k_cos: F64, @q4k_rmse: F64 )",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def normalize_threads(threads: I32) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_safetensors_header_bytes(header_json: String, file_bytes: I64, header_bytes: U64) -> Result[SafetensorsSummary, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_header_from_file_opts(f: File, allow_hlts: Bool) -> Result[HeaderReadResult, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_safetensors_header_from_file(f: File) -> Result[HeaderReadResult, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def inspect_safetensors_file(path: String) -> Result[SafetensorsSummary, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def str_has_suffix(s: String, suf: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def str_less_lex(a: String, b: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def sort_strings_lex(arr: Array[String]) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def contains_str(arr: Array[String], v: String) -> Bool",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_index_json_shards(index_path: String, base_dir: String) -> Result[Array[String], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def resolve_safetensors_shards(in_path: String) -> Result[Array[String], String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def quant_elem_alignment(qmode: I32) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def quant_base_mode(qmode: I32) -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def quant_byte_len(qmode: I32, n_elems: Usize) -> Usize",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def dequantize_by_mode(qmode: I32, q_ptr: Ptr[U8], n_elems: Usize, dst: Ptr[F32]) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def float_dtype_elem_bytes(dtype: String) -> I64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def float_raw_to_f32(dtype: String, raw_ptr: Ptr[U8], n_elems: Usize, f32_ptr: Ptr[F32]) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def f32_to_float_raw(dtype: String, f32_ptr: Ptr[F32], n_elems: Usize, raw_ptr: Ptr[U8]) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def copy_file_range_chunked(src_f: File, src_off: I64, dst_f: File?, n_bytes: I64, crc: Crc32) -> Result[Bool, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_safetensors_impl(path: String, verify_roundtrip: Bool, out_path: String?, quant_mode: I32, threads: I32) -> Result[PackSafetensorsStats, String]",
          "attrs": [],
          "doc": "Stream each tensor in a .safetensors file, pack BF16 tensors with HLT1 (or quantize eligible aligned BF16/F16/F32 tensors when quant_mode is in 1..6), optionally verify round-trip decoding per tensor, and optionally write an HLTS archive. HLTS layout: [0..3]   \"HLTS\" [4..11]  orig_header_len (u64 LE) [12..]   orig_header_json bytes followed per tensor (in header order) by: [kind: u8 (0=raw, 1=HLT1, 2=Q8_0, 3=Q4_0, 4=Q8_K, 5=Q4_K, 6=Q8_K_REP, 7=Q4_K_REP)] + [payload_len: u64 LE] + payload_bytes"
        },
        {
          "sig": "def pack_safetensors_file(path: String, verify_roundtrip: Bool, out_path: String?, threads: I32 = 16) -> Result[PackSafetensorsStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pack_safetensors_quant_file(path: String, verify_roundtrip: Bool, out_path: String?, quant_mode: I32, threads: I32 = 16) -> Result[PackSafetensorsStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def unpack_safetensors_file(in_hlt_path: String, out_st_path: String, threads: I32 = 16) -> Result[UnpackSafetensorsStats, String]",
          "attrs": [],
          "doc": "Stream an HLTS archive (lossless HLT1 or quantized Q8/Q4/K-quant records) back into a .safetensors file."
        },
        {
          "sig": "def eval_safetensors_file(path: String, max_tensors: Usize, threads: I32 = 16) -> Result[Array[TensorQuantEval], String]",
          "attrs": [],
          "doc": "Evaluate Q8_0, Q8_K, Q4_0, and Q4_K quantization error metrics on BF16/F16/F32 tensors from a single .safetensors file, *.index.json, or directory in bounded-memory chunks (up to max_tensors; 0 = all)."
        }
      ]
    },
    {
      "id": "hllibs/hltensor/model",
      "scope": "hllibs",
      "title": "hltensor/model",
      "shortName": "hltensor/model",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": false,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/model.hln",
      "nogcModule": false,
      "summary": "Transformer block benchmarking structures and quantized linear-layer forward evaluation.",
      "note": "Part of hltensor (v0.2.0, MIT). Install with `hlpkg pin buntatoes/hltensor@v0.2.0`.",
      "importCode": "import \"hltensor/model\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "TransformerConfig",
          "header": "class TransformerConfig",
          "attrs": [],
          "doc": "",
          "fields": [
            "dim: Usize",
            "hidden_dim: Usize",
            "n_layers: Usize",
            "n_heads: Usize",
            "n_kv_heads: Usize",
            "max_seq: Usize",
            "vocab_size: Usize",
            "rope_theta: F64"
          ],
          "methods": [
            {
              "sig": "def initialize( @dim: Usize, @hidden_dim: Usize, @n_layers: Usize, @n_heads: Usize, @n_kv_heads: Usize, @max_seq: Usize, @vocab_size: Usize, @rope_theta: F64 = 10000.0 )",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def head_dim() -> Usize",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def kv_dim() -> Usize",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "LinearStorage",
          "header": "class LinearStorage",
          "attrs": [],
          "doc": "",
          "fields": [
            "f32_data: Slice[F32]",
            "q_data: Slice[U8]",
            "rows: Usize",
            "cols: Usize"
          ],
          "methods": [
            {
              "sig": "def initialize(@f32_data: Slice[F32], @q_data: Slice[U8], @rows: Usize, @cols: Usize)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def free_mem() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TransformerLayerWeights",
          "header": "class TransformerLayerWeights",
          "attrs": [],
          "doc": "",
          "fields": [
            "attn_norm: Slice[F32]",
            "ffn_norm: Slice[F32]",
            "wq: LinearStorage",
            "wk: LinearStorage",
            "wv: LinearStorage",
            "wo: LinearStorage",
            "w1: LinearStorage",
            "w3: LinearStorage",
            "w2: LinearStorage"
          ],
          "methods": [
            {
              "sig": "def initialize( @attn_norm: Slice[F32], @ffn_norm: Slice[F32], @wq: LinearStorage, @wk: LinearStorage, @wv: LinearStorage, @wo: LinearStorage, @w1: LinearStorage, @w3: LinearStorage, @w2: LinearStorage )",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def free_mem() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TransformerBenchReport",
          "header": "class TransformerBenchReport",
          "attrs": [],
          "doc": "",
          "fields": [
            "mode: I32",
            "weight_bytes: I64",
            "warmup_ms: F64",
            "decode_ms_per_tok: F64",
            "tok_per_sec: F64",
            "hidden_cos_vs_f32: F64",
            "logits_cos_vs_f32: F64",
            "logits_rmse_vs_f32: F64",
            "top1_token: Usize",
            "top1_match_f32: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize( @mode: I32, @weight_bytes: I64, @warmup_ms: F64, @decode_ms_per_tok: F64, @tok_per_sec: F64, @hidden_cos_vs_f32: F64, @logits_cos_vs_f32: F64, @logits_rmse_vs_f32: F64, @top1_token: Usize, @top1_match_f32: Bool )",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TransformerEvalSuite",
          "header": "class TransformerEvalSuite",
          "attrs": [],
          "doc": "",
          "fields": [
            "total_params: I64",
            "f32_report: TransformerBenchReport",
            "q8kr_report: TransformerBenchReport",
            "q4kr_report: TransformerBenchReport"
          ],
          "methods": [
            {
              "sig": "def initialize( @total_params: I64, @f32_report: TransformerBenchReport, @q8kr_report: TransformerBenchReport, @q4kr_report: TransformerBenchReport )",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def rmsnorm(x: Ptr[F32], weight: Ptr[F32], out: Ptr[F32], n: Usize, eps: F32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def softmax_inplace(x: Ptr[F32], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def swiglu_inplace(gate: Ptr[F32], up: Ptr[F32], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def apply_rope( q: Ptr[F32], k: Ptr[F32], n_heads: Usize, n_kv_heads: Usize, head_dim: Usize, pos: Usize, rope_theta: F64 ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def gqa_attention_decode( q: Ptr[F32], k_cache: Ptr[F32], v_cache: Ptr[F32], out: Ptr[F32], n_heads: Usize, n_kv_heads: Usize, head_dim: Usize, seq_len: Usize, scores: Ptr[F32] ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def vec_add_inplace(dst: Ptr[F32], src: Ptr[F32], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def copy_f32(dst: Ptr[F32], src: Ptr[F32], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def argmax_f32(arr: Ptr[F32], n: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def next_model_rng(s: Ptr[U64]) -> U64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fill_scaled_norm_weights(dst: Slice[F32], rng: Ptr[U64], base: F32) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fill_scaled_proj_f32(dst: Slice[F32], rows: Usize, cols: Usize, rng: Ptr[U64], gain: F64) -> Void",
          "attrs": [],
          "doc": "Synthetic Transformer projection weights: pseudo-Gaussian variance ~ 1 / sqrt(cols)"
        },
        {
          "sig": "def build_linear_for_mode( src_f32: Slice[F32], rows: Usize, cols: Usize, mode: I32, qpool: QuantPool ) -> LinearStorage",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_linear(qpool: QuantPool, mode: I32, mat: LinearStorage, x: Ptr[F32], y: Ptr[F32]) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def forward_token( cfg: TransformerConfig, layers: Array[TransformerLayerWeights], out_norm: Slice[F32], lm_head: LinearStorage, mode: I32, qpool: QuantPool, x_in: Ptr[F32], pos: Usize, k_cache: Slice[F32], v_cache: Slice[F32], xb: Slice[F32], xb2: Slice[F32], hb: Slice[F32], hb2: Slice[F32], q_buf: Slice[F32], scores: Slice[F32], logits: Slice[F32] ) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def eval_one_model_mode( cfg: TransformerConfig, layers: Array[TransformerLayerWeights], out_norm: Slice[F32], lm_head: LinearStorage, mode: I32, qpool: QuantPool, prefill_toks: Usize, bench_toks: Usize, seed: U64, out_hidden: Slice[F32], out_logits: Slice[F32], ref_hidden: Slice[F32]?, ref_logits: Slice[F32]?, ref_top1: Usize ) -> TransformerBenchReport",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_transformer_eval_suite( cfg: TransformerConfig, prefill_toks: Usize, bench_toks: Usize, threads: I32 ) -> TransformerEvalSuite",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hltensor/tans",
      "scope": "hllibs",
      "title": "hltensor/tans",
      "shortName": "hltensor/tans",
      "pkg": "hltensor",
      "pkgRepo": "buntatoes/hltensor",
      "isRoot": false,
      "group": "Tensor & Quantization",
      "license": "MIT",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hltensor/blob/main/src/tans.hln",
      "nogcModule": false,
      "summary": "4-way interleaved tANS entropy coder used for tensor plane streams.",
      "note": "Part of hltensor (v0.2.0, MIT). Install with `hlpkg pin buntatoes/hltensor@v0.2.0`.",
      "importCode": "import \"hltensor/tans\"\n# hlpkg pin buntatoes/hltensor@v0.2.0",
      "example": "",
      "consts": [
        {
          "sig": "const tans_log: U32 = 11",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_size: Usize = 2048",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_mask: Usize = 2047",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_sub_raw: U8 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_sub_const: U8 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_sub_table: U8 = 2",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "def pack_dec_entry(sym: U8, nb_bits: U8, base_occ: U16) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def floor_log2_u32(v: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def normalize_freqs(freqs: Ptr[U32], total: Usize, norm: Ptr[U16]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def estimate_tans_bits(freqs: Ptr[U32], norm: Ptr[U16]) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def build_tans_tables( norm: Ptr[U16], dec_tbl: Ptr[U32], sym_start: Ptr[I32], nb_hi_arr: Ptr[U8], split_arr: Ptr[U16], state_tbl: Ptr[U16], need_enc: Bool ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_norm_header(norm: Ptr[U16], dst: Ptr[U8], dst_cap: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_norm_header(src: Ptr[U8], src_len: Usize, norm: Ptr[U16]) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def tans_encode_chunk( src: Ptr[U8], n: Usize, sym_start: Ptr[I32], nb_hi_arr: Ptr[U8], split_arr: Ptr[U16], state_tbl: Ptr[U16], dst: Ptr[U8], dst_cap: Usize, fwd: Ptr[U8], fwd_cap: Usize ) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Encode src[0..n) using pre-built shared tANS tables into dst[0..dst_cap). Caller provides fwd_scratch[0..fwd_cap) with fwd_cap >= n + 32."
        },
        {
          "sig": "def tans_decode_bf16_chunk( src: Ptr[U8], src_len: Usize, n_elems: Usize, dec_tbl: Ptr[U32], sm_src: Ptr[U8], dst_bf16: Ptr[U8] ) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Fused 4-way tANS exponent decode + BF16 reassembly directly to dst_bf16[0..n_elems*2). Combines decoded exponent E[7:0] with sm_src[i] = (S << 7) | M[6:0]."
        },
        {
          "sig": "def tans_decode_bytes_chunk(src: Ptr[U8], src_len: Usize, n_elems: Usize, dec_tbl: Ptr[U32], dst_bytes: Ptr[U8]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-way parallel byte-plane decode into linear dst_bytes[0..n_elems). Returns 0 on success or -1."
        }
      ]
    },
    {
      "id": "hllibs/hl-zip",
      "scope": "hllibs",
      "title": "hl_zip (hl-zip)",
      "shortName": "hl_zip (hl-zip)",
      "pkg": "hl-zip",
      "pkgRepo": "buntatoes/hl-zip",
      "isRoot": true,
      "group": "Archives & Compression",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zip/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "Top-level compression API exposing default_config, compress_bytes, decompress_bytes, and parse_header.",
      "note": "Dependency identifier in H imports is hl_zip (hyphens map to underscores in hlpkg).",
      "importCode": "import \"hl_zip\"\n# hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "example": "import \"hl_zip\" as hlz\n\nmsg = \"repeat repeat repeat\"\ncfg = hlz.default_config(5, 4)\ncompressed = hlz.compress_bytes(msg.slice(0, msg.len), cfg)?\nrestored = hlz.decompress_bytes(compressed.as_slice(), 4)?",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def default_config(level: I32 = 5, threads: I32 = 4) -> CompConfig",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def compress_bytes(src: Slice[U8], cfg: CompConfig) -> Result[DecodedBuffer, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress_bytes(src: Slice[U8], threads: I32 = 4) -> Result[DecodedBuffer, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_header(src: Slice[U8]) -> Result[HlzMeta, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hl-zip/codec",
      "scope": "hllibs",
      "title": "hl_zip/codec",
      "shortName": "hl_zip/codec",
      "pkg": "hl-zip",
      "pkgRepo": "buntatoes/hl-zip",
      "isRoot": false,
      "group": "Archives & Compression",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zip/blob/main/src/codec.hln",
      "nogcModule": false,
      "summary": "HLZ1 frame codec, thread-pool block scheduler (CompPool / DecPool), and per-block CRC-32 verification.",
      "note": "Part of hl-zip (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip`.",
      "importCode": "import \"hl_zip/codec\"\n# hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "example": "",
      "consts": [
        {
          "sig": "const hlz_hdr_size: Usize = 24",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlz_blk_hdr: Usize = 13",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_store: U8 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_lz_tans: U8 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const mode_tans_raw: U8 = 3",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "CompConfig",
          "header": "struct CompConfig",
          "attrs": [],
          "doc": "",
          "fields": [
            "level: I32",
            "threads: I32",
            "block_size: Usize",
            "filter_override: I32",
            "checksum: Bool"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlzMeta",
          "header": "struct HlzMeta",
          "attrs": [],
          "doc": "",
          "fields": [
            "version: U8",
            "flags: U8",
            "block_size: Usize",
            "num_blocks: Usize",
            "orig_size: U64",
            "comp_total: Usize"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "DecodedBuffer",
          "header": "class DecodedBuffer",
          "attrs": [],
          "doc": "",
          "fields": [
            "data: Slice[U8]",
            "len: Usize",
            "owned: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@data: Slice[U8], @len: Usize, @owned: Bool) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def free_buf() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def as_slice() -> Slice[U8]",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "BlockCompSlot",
          "header": "class BlockCompSlot",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw_off: Usize",
            "raw_len: Usize",
            "comp_sl: Slice[U8]",
            "comp_len: Usize",
            "mf: U8",
            "crc: U32",
            "ok: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw_off: Usize, @raw_len: Usize)",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "CompPool",
          "header": "class CompPool",
          "attrs": [],
          "doc": "",
          "fields": [
            "src: Slice[U8]",
            "cfg: CompConfig",
            "slots: Array[BlockCompSlot]",
            "next_idx: AtomicI32"
          ],
          "methods": [
            {
              "sig": "def initialize(@src: Slice[U8], @cfg: CompConfig, @slots: Array[BlockCompSlot])",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "BlockDecSlot",
          "header": "class BlockDecSlot",
          "attrs": [],
          "doc": "",
          "fields": [
            "comp_off: Usize",
            "comp_len: Usize",
            "raw_off: Usize",
            "raw_len: Usize",
            "mf: U8",
            "crc: U32",
            "ok: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@comp_off: Usize, @comp_len: Usize, @raw_off: Usize, @raw_len: Usize, @mf: U8, @crc: U32)",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "DecPool",
          "header": "class DecPool",
          "attrs": [],
          "doc": "",
          "fields": [
            "src: Slice[U8]",
            "dst: Slice[U8]",
            "check_crc: Bool",
            "slots: Array[BlockDecSlot]",
            "next_idx: AtomicI32"
          ],
          "methods": [
            {
              "sig": "def initialize(@src: Slice[U8], @dst: Slice[U8], @check_crc: Bool, @slots: Array[BlockDecSlot])",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def cd_get_u32_le(p: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cd_put_u32_le(p: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cd_get_u64_le(p: Ptr[U8], off: Usize) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def cd_put_u64_le(p: Ptr[U8], off: Usize, v: U64) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def default_config(level: I32 = 5, threads: I32 = 4) -> CompConfig",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def compress_single_block( raw_sl: Slice[U8], level: I32, filter_override: I32, out_buf: Ptr[Slice[U8]], out_len: Ptr[Usize], out_mf: Ptr[U8], out_crc: Ptr[U32] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def decompress_single_block( comp: Ptr[U8], comp_len: Usize, mf: U8, raw_len: Usize, expected_crc: U32, check_crc: Bool, dst_sl: Slice[U8] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def run_comp_worker(pool: CompPool) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def compress_bytes(src: Slice[U8], cfg: CompConfig) -> Result[DecodedBuffer, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_dec_worker(pool: DecPool) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_header(src: Slice[U8]) -> Result[HlzMeta, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def decompress_bytes(src: Slice[U8], threads: I32 = 4) -> Result[DecodedBuffer, String]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hl-zip/lz",
      "scope": "hllibs",
      "title": "hl_zip/lz",
      "shortName": "hl_zip/lz",
      "pkg": "hl-zip",
      "pkgRepo": "buntatoes/hl-zip",
      "isRoot": false,
      "group": "Archives & Compression",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zip/blob/main/src/lz.hln",
      "nogcModule": false,
      "summary": "@[nogc] multi-level LZ77 encoder/decoder with greedy, lazy hash-chain, and optimal DP parsing modes.",
      "note": "Part of hl-zip (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip`.",
      "importCode": "import \"hl_zip/lz\"\n# hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "example": "",
      "consts": [
        {
          "sig": "const lz_window_max: Usize = 2097152",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_bits: U32 = 17",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_size: Usize = 131072",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_mask: Usize = 131071",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_bits_fast: U32 = 15",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_size_fast: Usize = 32768",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_hash_mask_fast: Usize = 32767",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_null_pos: U32 = 0xFFFFFFFF.to_u32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const lz_dp_chunk: Usize = 65536",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "LzOutStreams",
          "header": "struct LzOutStreams",
          "attrs": [],
          "doc": "",
          "fields": [
            "lits: Ptr[U8]",
            "lit_op: Usize",
            "lit_cap: Usize",
            "tags: Ptr[U8]",
            "tag_op: Usize",
            "tag_cap: Usize",
            "extra: Ptr[U8]",
            "ext_op: Usize",
            "ext_cap: Usize",
            "oc: Ptr[U8]",
            "oc_op: Usize",
            "oc_cap: Usize",
            "ob: Ptr[U8]",
            "ob_op: Usize",
            "ob_cap: Usize",
            "ob_acc: U64",
            "ob_nbits: U32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def lz_get_u32_le(p: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lz_put_u32_le(p: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hash4_lz(v: U32) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hash4_lz_fast(v: U32) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def lz_log2_u32(v: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def write_varint_u32(val: U32, dst: Ptr[U8], op_ptr: Ptr[Usize], cap: Usize) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def read_varint_u32(src: Ptr[U8], ip_ptr: Ptr[Usize], len: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def match_len_at(src: Ptr[U8], p1: Usize, p2: Usize, max_l: Usize) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def emit_seq( src: Ptr[U8], lit_start: Usize, lit_len: Usize, match_len: Usize, rep_code: U32, new_off: Usize, outs: Ptr[LzOutStreams] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def pack_split_streams( outs: Ptr[LzOutStreams], dst: Ptr[U8], dst_cap: Usize ) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def find_best_match( src: Ptr[U8], ip: Usize, n: Usize, cand_head: U32, prev: Ptr[U32], chain_len: Usize, rep0: Usize, rep1: Usize, rep2: Usize, out_len: Ptr[Usize], out_rep: Ptr[U32], out_off: Ptr[Usize] ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def dp_compress_chunk( src: Ptr[U8], n: Usize, seg_start: Usize, seg_end: Usize, head: Ptr[U32], prev: Ptr[U32], chain_len: Usize, outs: Ptr[LzOutStreams], rep0_p: Ptr[Usize], rep1_p: Ptr[Usize], rep2_p: Ptr[Usize], lit_start_p: Ptr[Usize] ) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Optimal backward DP parser for a chunk src[seg_start..seg_end), keeping prior hash chain context from [0..seg_start) so long cross-chunk matches work."
        },
        {
          "sig": "def lz_tans_compress(src: Ptr[U8], n: Usize, level: I32, dst: Ptr[U8], dst_cap: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Compress block src[0..n) with level 1..9 into dst[0..dst_cap). Returns compressed payload length, or -1 if it would not shrink cleanly."
        },
        {
          "sig": "def lz_tans_decompress(src: Ptr[U8], src_len: Usize, dst: Ptr[U8], orig_len: Usize) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hl-zip/tans",
      "scope": "hllibs",
      "title": "hl_zip/tans",
      "shortName": "hl_zip/tans",
      "pkg": "hl-zip",
      "pkgRepo": "buntatoes/hl-zip",
      "isRoot": false,
      "group": "Archives & Compression",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zip/blob/main/src/tans.hln",
      "nogcModule": false,
      "summary": "@[nogc] 11-bit (L = 2048) 4-way interleaved tANS entropy coder and header serializer.",
      "note": "Part of hl-zip (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip`.",
      "importCode": "import \"hl_zip/tans\"\n# hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "example": "",
      "consts": [
        {
          "sig": "const tans_log: U32 = 11",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_size: Usize = 2048",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const tans_mask: Usize = 2047",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "def pack_dec_entry(sym: U8, nb_bits: U8, base_occ: U16) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Compact packed decoding entry: bits 0..7   : sym (U8) bits 8..15  : nb_bits (U8, 0..11) bits 16..31 : base_occ (U16, shifted left by nb_bits gives next_state)"
        },
        {
          "sig": "def floor_log2_u32(v: U32) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def normalize_freqs(freqs: Ptr[U32], total: Usize, norm: Ptr[U16]) -> Usize",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Normalize raw symbol frequencies [0..255] to exact sum == 2048. Every symbol with freq[s] > 0 is guaranteed norm[s] >= 1."
        },
        {
          "sig": "def build_tans_tables( norm: Ptr[U16], dec_tbl: Ptr[U32], sym_start: Ptr[I32], nb_hi_arr: Ptr[U8], split_arr: Ptr[U16], state_tbl: Ptr[U16], need_enc: Bool ) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Build encoding & decoding tables from normalized frequencies norm[0..255] (sum == 2048). Tables required: dec_tbl  : Ptr[U32] (len 2048) -> packed (sym, nb_bits, base_occ) sym_start: Ptr[U16] (len 256)  -> offset into state_tbl (note offset = sym_start - norm[s]) nb_hi_arr: Ptr[U8]  (len 256)  -> 11 - floor_log2(norm[s]) split_arr: Ptr[U16] (len 256)  -> norm[s] << nb_hi state_tbl: Ptr[U16] (len 2048) -> next encoder state [2048..4095]"
        },
        {
          "sig": "def write_norm_header(norm: Ptr[U16], dst: Ptr[U8], dst_cap: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Serialize normalized counts compactly: Write count[0..255] using var-byte + zero-run skipping: - 0..127 -> single byte (val | 0x80) if zero-run? Wait simple & rock-solid: byte < 128: if 0 -> next byte is (run_len - 1) of zeros (1..256 zeros)! if 1..127 -> direct norm value! if >= 128 -> two bytes: (0x80 | (norm >> 8)), (norm & 0xFF) Wait: let's encode cleanly with 100% unambiguous tag byte: 0x00..0x7F => literal norm value 1..127 (value 0 uses run tag!) Wait simpler: tag 0xFF + len_minus_1 (U8) => run of (len_minus_1 + 1) zeros tag < 0x80 => literal count 1..127 (0x01..0x7F) tag >= 0x80 and != 0xFF => two-byte count ((tag & 0x7F) << 8) | next_byte (128..32511) Max value in norm is 2047 (high = 7 -> tag = 0x87 != 0xFF)! Completely collision-free!"
        },
        {
          "sig": "def read_norm_header(src: Ptr[U8], src_len: Usize, norm: Ptr[U16]) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Reads normalized counts; returns bytes consumed from src, or -1 on malformed input."
        },
        {
          "sig": "def tans_compress(src: Ptr[U8], n: Usize, dst: Ptr[U8], dst_cap: Usize) -> I64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Compress src[0..n) using 4-way interleaved tANS. Returns compressed length written into dst[0..dst_cap), or -1 if dst_cap too small or output doesn't fit cleanly."
        },
        {
          "sig": "def tans_decompress(src: Ptr[U8], src_len: Usize, dst: Ptr[U8], orig_len: Usize) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Decompress 4-way interleaved tANS stream into dst[0..orig_len). Returns 0 on success, -1 on corrupted/truncated input."
        }
      ]
    },
    {
      "id": "hllibs/hl-zip/filter",
      "scope": "hllibs",
      "title": "hl_zip/filter",
      "shortName": "hl_zip/filter",
      "pkg": "hl-zip",
      "pkgRepo": "buntatoes/hl-zip",
      "isRoot": false,
      "group": "Archives & Compression",
      "license": "MIT",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zip/blob/main/src/filter.hln",
      "nogcModule": false,
      "summary": "@[nogc] reversible x86 E8/E9 BCJ, byte delta1, and 4-byte stride delta4 block pre-filters.",
      "note": "Part of hl-zip (v0.1.0, MIT). Install with `hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip`.",
      "importCode": "import \"hl_zip/filter\"\n# hlpkg pin buntatoes/hl-zip@v0.1.0 --name hl_zip",
      "example": "",
      "consts": [
        {
          "sig": "const filter_none: U8 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const filter_bcj_x86: U8 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const filter_delta1: U8 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const filter_delta4: U8 = 3",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [],
      "funcs": [
        {
          "sig": "def load_u32_le_p(p: Ptr[U8], off: Usize) -> U32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def store_u32_le_p(p: Ptr[U8], off: Usize, v: U32) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def bcj_x86_forward(src: Ptr[U8], n: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "25-bit signed modular BCJ transform on E8 (CALL) / E9 (JMP). Bijective on arbitrary byte streams: only values with top byte 0x00 or 0xFF are transformed and strictly stay in {0x00, 0xFF} after transformation."
        },
        {
          "sig": "def bcj_x86_inverse(buf: Ptr[U8], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def delta1_forward(src: Ptr[U8], n: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def delta1_inverse(buf: Ptr[U8], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def delta4_forward(src: Ptr[U8], n: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "4-byte lane delta filter (great for 32-bit tables, float arrays, RGBA images)"
        },
        {
          "sig": "def delta4_inverse(buf: Ptr[U8], n: Usize) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def apply_filter_forward(filter_id: U8, src: Ptr[U8], n: Usize, dst: Ptr[U8]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def apply_filter_inverse(filter_id: U8, buf: Ptr[U8], n: Usize) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def detect_best_filter(src: Ptr[U8], n: Usize) -> U8",
          "attrs": [
            "@[nogc]"
          ],
          "doc": "Fast O(min(n, 4096)) content probe to choose whether a pre-filter helps."
        }
      ]
    },
    {
      "id": "hllibs/hl-zbench",
      "scope": "hllibs",
      "title": "hl_zbench (hl-zbench)",
      "shortName": "hl_zbench (hl-zbench)",
      "pkg": "hl-zbench",
      "pkgRepo": "buntatoes/hl-zbench",
      "isRoot": true,
      "group": "Testing & Benchmarks",
      "license": "MIT-CMU",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zbench/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "Benchmark library exporting synthetic corpora, timing helpers, hl-zip runners, and hltensor suites.",
      "note": "Requires hl_zip and hltensor dependencies (resolved automatically via h.toml / hlpkg). Dependency identifier in H is hl_zbench.",
      "importCode": "import \"hl_zbench\"\n# hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench",
      "example": "import \"hl_zbench\" as zb\n\ncorpus = zb.make_text_corpus(1048576)\ndefer corpus.free_buf()\nstats = zb.run_bench(corpus.data, 5, 4, 0, 3)?",
      "consts": [
        {
          "sig": "const zbench_version: String = \"0.2.0\"",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "struct",
          "name": "BenchStats",
          "header": "struct BenchStats",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw_len: Usize",
            "comp_len: Usize",
            "comp_ns: I64",
            "dec_ns: I64",
            "comp_iters: I32",
            "dec_iters: I32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def detect_cpus() -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_int(s: String) -> I32?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pad_right(s: String, w: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pad_left(s: String, w: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed1(tenths: I64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed2(v: F64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed4(v: F64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_pct(comp: Usize, raw: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_mbs(bytes: Usize, total_ns: I64, iters: I32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_gbs(bytes: Usize, total_ns: I64, iters: I32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_levels_arg(spec: String) -> Array[I32]?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_text_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": "Synthetic corpus builders matching common entropy classes"
        },
        {
          "sig": "def make_elf_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_telemetry_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_random_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_bf16_dense_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_bf16_sparse_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_fp16_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_fp32_corpus(sz: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def read_corpus_file(path: String) -> Result[BenchBuffer, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_bench(data: Slice[U8], level: I32, threads: I32, filter_ov: I32, min_iters: I32) -> Result[BenchStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_hlt1_bench(data: Slice[U8], min_iters: I32, threads: I32 = 1, dtype_kind: I32 = 0) -> Result[TensorCompStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_plane_hlz_bench(data: Slice[U8], dtype_kind: I32, level: I32, threads: I32, min_iters: I32) -> Result[TensorCompStats, String]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_quant_matrix_suite(rows: Usize, cols: Usize, batch: Usize, threads: I32, min_iters: I32) -> Array[QuantBenchRow]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_dram_gemv_suite(rows: Usize, cols: Usize, n_layers: Usize, threads: I32, min_passes: I32) -> Array[DramSweepRow]",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hl-zbench/fmt",
      "scope": "hllibs",
      "title": "hl_zbench/fmt",
      "shortName": "hl_zbench/fmt",
      "pkg": "hl-zbench",
      "pkgRepo": "buntatoes/hl-zbench",
      "isRoot": false,
      "group": "Testing & Benchmarks",
      "license": "MIT-CMU",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zbench/blob/main/src/fmt.hln",
      "nogcModule": false,
      "summary": "Fixed-precision number/throughput formatters, integer range parsing, CPU count probing, and BenchBuffer.",
      "note": "Part of hl-zbench (v0.2.0, MIT-CMU). Install with `hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench`.",
      "importCode": "import \"hl_zbench/fmt\"\n# hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "class",
          "name": "BenchBuffer",
          "header": "class BenchBuffer",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "data: Slice[U8]",
            "owned: Bool"
          ],
          "methods": [
            {
              "sig": "def initialize(@name: String, @data: Slice[U8], @owned: Bool) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def free_buf() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "def detect_cpus() -> I32",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_int_range(s: String, start: Usize, stop: Usize) -> I32?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def parse_int(s: String) -> I32?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pad_right(s: String, w: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def pad_left(s: String, w: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed1(tenths: I64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed2(v: F64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_fixed4(v: F64) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_pct(comp: Usize, raw: Usize) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_mbs(bytes: Usize, total_ns: I64, iters: I32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fmt_gbs(bytes: Usize, total_ns: I64, iters: I32) -> String",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def next_xorshift64(st: Ptr[U64]) -> U64",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def ends_with_str(s: String, suf: String) -> Bool",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hl-zbench/tensor_bench",
      "scope": "hllibs",
      "title": "hl_zbench/tensor_bench",
      "shortName": "hl_zbench/tensor_bench",
      "pkg": "hl-zbench",
      "pkgRepo": "buntatoes/hl-zbench",
      "isRoot": false,
      "group": "Testing & Benchmarks",
      "license": "MIT-CMU",
      "version": "v0.2.0",
      "sourceUrl": "https://github.com/buntatoes/hl-zbench/blob/main/src/tensor_bench.hln",
      "nogcModule": false,
      "summary": "Tensor corpus builders and timing harnesses for HLT1, plane-split hlz, Q8/Q4 matrix suites, and cold-DRAM GEMV sweeps.",
      "note": "Part of hl-zbench (v0.2.0, MIT-CMU). Install with `hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench`.",
      "importCode": "import \"hl_zbench/tensor_bench\"\n# hlpkg pin buntatoes/hl-zbench@v0.2.0 --name hl_zbench",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "TensorCompStats",
          "header": "struct TensorCompStats",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw_len: Usize",
            "comp_len: Usize",
            "comp_ns: I64",
            "dec_ns: I64",
            "comp_iters: I32",
            "dec_iters: I32"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "QuantBenchRow",
          "header": "struct QuantBenchRow",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "packed_bytes: Usize",
            "quant_1t_ns: I64",
            "quant_mt_ns: I64",
            "w_cos: F64",
            "w_rmse: F64",
            "w_max_err: F64",
            "gemv_1t_ns: I64",
            "gemv_1t_iters: I32",
            "gemv_mt_ns: I64",
            "gemv_mt_iters: I32",
            "y_cos: F64",
            "gemm_mt_ns: I64",
            "gemm_mt_iters: I32",
            "gemm_batch: Usize"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "DramSweepRow",
          "header": "struct DramSweepRow",
          "attrs": [],
          "doc": "",
          "fields": [
            "name: String",
            "layer_bytes: Usize",
            "total_bytes: Usize",
            "n_layers: Usize",
            "gemv_mt_ns: I64",
            "gemv_passes: I32"
          ],
          "methods": []
        }
      ],
      "funcs": [
        {
          "sig": "def make_bf16_dense_corpus(raw_bytes: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": "Synthetic Gaussian-like BF16 weight matrix (CLT sum of 6 uniforms in ~[-1.2, 1.2])"
        },
        {
          "sig": "def make_bf16_sparse_corpus(raw_bytes: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": "Sparse/pruned BF16 tensor: 50% zero 64-byte blocks + Gaussian BF16 weights"
        },
        {
          "sig": "def make_fp16_corpus(raw_bytes: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def make_fp32_corpus(raw_bytes: Usize) -> BenchBuffer",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def fill_f32_synthetic(dst: Slice[F32], n_elems: Usize, seed: U64) -> Void",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def run_hlt1_bench(data: Slice[U8], min_iters: I32, threads: I32 = 1, dtype_kind: I32 = 0) -> Result[TensorCompStats, String]",
          "attrs": [],
          "doc": "Benchmark hltensor HLT1 lossless tensor pack/unpack (dtype_kind: 0=bf16, 1=fp16, 2=fp32)."
        },
        {
          "sig": "def run_plane_hlz_bench(data: Slice[U8], dtype_kind: I32, level: I32, threads: I32, min_iters: I32) -> Result[TensorCompStats, String]",
          "attrs": [],
          "doc": "Benchmark hltensor byte-plane separation + hl-zip end-to-end (dtype_kind: 0=bf16, 1=fp16, 2=fp32)."
        },
        {
          "sig": "def run_quant_matrix_suite(rows: Usize, cols: Usize, batch: Usize, threads: I32, min_iters: I32) -> Array[QuantBenchRow]",
          "attrs": [],
          "doc": "Run full quantization accuracy + GEMV + GEMM matrix benchmark for a given (rows, cols, batch)."
        },
        {
          "sig": "def run_dram_gemv_suite(rows: Usize, cols: Usize, n_layers: Usize, threads: I32, min_passes: I32) -> Array[DramSweepRow]",
          "attrs": [],
          "doc": "Cold-DRAM streaming GEMV sweep across n_layers independent copies of (rows, cols) weights so total working set exceeds L3 cache (>192 MiB on 4096x4096 with 22+ layers)."
        }
      ]
    },
    {
      "id": "hllibs/hlev",
      "scope": "hllibs",
      "title": "hlev",
      "shortName": "hlev",
      "pkg": "hlev",
      "pkgRepo": "buntatoes/hlev",
      "isRoot": true,
      "group": "Async I/O & Event Loop",
      "license": "BSD-3-Clause-Open-MPI",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlev/blob/main/src/lib.hln",
      "nogcModule": false,
      "summary": "Cross-platform event loop package root (Linux epoll/eventfd and Windows IOCP/WSAPoll) with H wrapper and C11 ABI.",
      "note": "",
      "importCode": "import \"hlev\"\n# hlpkg pin buntatoes/hlev@v0.1.0",
      "example": "import \"hlev/h_api\" as hlev\n\nlp = hlev.open_loop()?\nt = lp.timer()\nif t != nil\n  _ = t.start(10, 0, fn() -> Void do lp.stop() end)\n  _ = lp.run_default()\n  t.destroy()\nend\n_ = lp.close()",
      "consts": [],
      "types": [],
      "funcs": []
    },
    {
      "id": "hllibs/hlev/h_api",
      "scope": "hllibs",
      "title": "hlev/h_api",
      "shortName": "hlev/h_api",
      "pkg": "hlev",
      "pkgRepo": "buntatoes/hlev",
      "isRoot": false,
      "group": "Async I/O & Event Loop",
      "license": "BSD-3-Clause-Open-MPI",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlev/blob/main/src/h_api.hln",
      "nogcModule": false,
      "summary": "Idiomatic H wrapper classes (EventLoop, Timer, AsyncHandle, PollHandle, HookHandle, TcpListener, TcpStream, UdpSocket).",
      "note": "Part of hlev (v0.1.0, BSD-3-Clause-Open-MPI). Install with `hlpkg pin buntatoes/hlev@v0.1.0`.",
      "importCode": "import \"hlev/h_api\"\n# hlpkg pin buntatoes/hlev@v0.1.0",
      "example": "",
      "consts": [],
      "types": [
        {
          "kind": "struct",
          "name": "HlevRawClosure",
          "header": "struct HlevRawClosure",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fn_ptr: Ptr[Void]",
            "env_ptr: Ptr[Void]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevVoidSlot",
          "header": "struct HlevVoidSlot",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fn_val: Fn() -> Void"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevPollSlot",
          "header": "struct HlevPollSlot",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "fn_val: Fn(I32, I32) -> Void"
          ],
          "methods": []
        },
        {
          "kind": "class",
          "name": "EventLoop",
          "header": "class EventLoop",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[HlevLoop]?",
            "slots: Array[Ptr[Void]]"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[HlevLoop]?)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_ptr() -> Ptr[HlevLoop]?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def track_slot(slot: Ptr[Void]) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def untrack_slot(slot: Ptr[Void]?) -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run(mode: HlevRunMode) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run_default() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run_once() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def run_nowait() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def stop() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def now_ms() -> U64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def update_time() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def is_alive() -> Bool",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def timer() -> Timer?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def async_wake(cb: Fn() -> Void) -> AsyncHandle?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def poll(fd: I64) -> PollHandle?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def idle() -> HookHandle?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def prepare() -> HookHandle?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def check() -> HookHandle?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> I32",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "Timer",
          "header": "class Timer",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[HlevTimer]?",
            "slot: Ptr[Void]?",
            "loop_ref: EventLoop"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[HlevTimer]?, @loop_ref: EventLoop)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def start(timeout_ms: U64, repeat_ms: U64, cb: Fn() -> Void) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def stop() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def again() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def unref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "AsyncHandle",
          "header": "class AsyncHandle",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[HlevAsync]?",
            "slot: Ptr[Void]?",
            "loop_ref: EventLoop"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[HlevAsync]?, @slot: Ptr[Void]?, @loop_ref: EventLoop)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def raw_ptr() -> Ptr[HlevAsync]?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def unref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "PollHandle",
          "header": "class PollHandle",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[HlevPoll]?",
            "slot: Ptr[Void]?",
            "loop_ref: EventLoop"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[HlevPoll]?, @loop_ref: EventLoop)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def start(events: I32, cb: Fn(I32, I32) -> Void) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def stop() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def unref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "HookHandle",
          "header": "class HookHandle",
          "attrs": [],
          "doc": "",
          "fields": [
            "raw: Ptr[HlevHook]?",
            "slot: Ptr[Void]?",
            "loop_ref: EventLoop"
          ],
          "methods": [
            {
              "sig": "def initialize(@raw: Ptr[HlevHook]?, @loop_ref: EventLoop)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def start(cb: Fn() -> Void) -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def stop() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def ref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def unref() -> Void",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def destroy() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TcpStream",
          "header": "class TcpStream",
          "attrs": [],
          "doc": "",
          "fields": [
            "sock_fd: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@sock_fd: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fd() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def connect_status() -> I32",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def read_slice(buf: Slice[U8]) -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_slice(data: Slice[U8]) -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def write_str(data: String) -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "TcpListener",
          "header": "class TcpListener",
          "attrs": [],
          "doc": "",
          "fields": [
            "sock_fd: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@sock_fd: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fd() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def local_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def accept() -> TcpStream?",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        },
        {
          "kind": "class",
          "name": "UdpSocket",
          "header": "class UdpSocket",
          "attrs": [],
          "doc": "",
          "fields": [
            "sock_fd: I64"
          ],
          "methods": [
            {
              "sig": "def initialize(@sock_fd: I64)",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def fd() -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def local_port() -> U16",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def send_str(ip: String, port: U16, data: String) -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def recv_slice(buf: Slice[U8], out_port: Ptr[U16]?) -> I64",
              "attrs": [],
              "doc": ""
            },
            {
              "sig": "def close() -> Void",
              "attrs": [],
              "doc": ""
            }
          ]
        }
      ],
      "funcs": [
        {
          "sig": "extern \"C\" def hlev_gc_alloc_raw(sz: Usize) -> Ptr[Void]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def hlev_void_trampoline(_handle: Ptr[Void]?, ud: Ptr[Void]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hlev_poll_trampoline(_handle: Ptr[Void]?, status: I32, events: I32, ud: Ptr[Void]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def alloc_void_slot(cb: Fn() -> Void) -> Ptr[Void]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def alloc_poll_slot(cb: Fn(I32, I32) -> Void) -> Ptr[Void]",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def open_loop() -> EventLoop?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def tcp_listen(ip: String, port: U16, backlog: I32) -> TcpListener?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def tcp_connect(ip: String, port: U16) -> TcpStream?",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "def udp_bind(ip: String, port: U16) -> UdpSocket?",
          "attrs": [],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlev/types",
      "scope": "hllibs",
      "title": "hlev/types",
      "shortName": "hlev/types",
      "pkg": "hlev",
      "pkgRepo": "buntatoes/hlev",
      "isRoot": false,
      "group": "Async I/O & Event Loop",
      "license": "BSD-3-Clause-Open-MPI",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlev/blob/main/src/types.hln",
      "nogcModule": false,
      "summary": "ABI constants, status codes, HlevRunMode/HlevHandleKind enums, and @[repr(C)] handle layouts.",
      "note": "Part of hlev (v0.1.0, BSD-3-Clause-Open-MPI). Install with `hlpkg pin buntatoes/hlev@v0.1.0`.",
      "importCode": "import \"hlev/types\"\n# hlpkg pin buntatoes/hlev@v0.1.0",
      "example": "",
      "consts": [
        {
          "sig": "const hlev_version_major: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_version_minor: U32 = 1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_version_patch: U32 = 0",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_readable: I32 = 1",
          "attrs": [],
          "doc": "Poll readiness bitflags."
        },
        {
          "sig": "const hlev_writable: I32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err: I32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_hup: I32 = 8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_ok: I32 = 0",
          "attrs": [],
          "doc": "Status and error codes."
        },
        {
          "sig": "const hlev_err_inval: I32 = -1",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_nomem: I32 = -2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_again: I32 = -3",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_io: I32 = -4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_busy: I32 = -5",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_closed: I32 = -6",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_nosys: I32 = -7",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_exists: I32 = -8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_err_notfound: I32 = -9",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_flag_active: U32 = 1",
          "attrs": [],
          "doc": "Handle state flags."
        },
        {
          "sig": "const hlev_flag_unref: U32 = 2",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_flag_closing: U32 = 4",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_flag_closed: U32 = 8",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_flag_owned: U32 = 16",
          "attrs": [],
          "doc": ""
        },
        {
          "sig": "const hlev_invalid_fd: I64 = -1",
          "attrs": [],
          "doc": ""
        }
      ],
      "types": [
        {
          "kind": "enum",
          "name": "HlevRunMode",
          "header": "enum HlevRunMode",
          "attrs": [
            "@[repr(I32)]"
          ],
          "doc": "Run modes matching standard event-loop semantics.",
          "fields": [
            "default_mode = 0",
            "once = 1",
            "nowait = 2"
          ],
          "methods": []
        },
        {
          "kind": "enum",
          "name": "HlevHandleKind",
          "header": "enum HlevHandleKind",
          "attrs": [
            "@[repr(I32)]"
          ],
          "doc": "Runtime handle kinds.",
          "fields": [
            "unknown = 0",
            "timer = 1",
            "async_wake = 2",
            "poll = 3",
            "idle = 4",
            "prepare = 5",
            "check = 6"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevHandleHdr",
          "header": "struct HlevHandleHdr",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "C-ABI callback function pointer signatures. Every callback receives the handle pointer first and the registered user_data last.",
          "fields": [
            "kind: I32",
            "flags: U32",
            "loop_ptr: Ptr[HlevLoop]?",
            "user_data: Ptr[Void]?",
            "close_cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void",
            "close_next: Ptr[HlevHandleHdr]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevTimer",
          "header": "struct HlevTimer",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "hdr: HlevHandleHdr",
            "cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void",
            "due_ms: U64",
            "repeat_ms: U64",
            "seq: U64",
            "prev_node: Ptr[HlevTimer]?",
            "next_node: Ptr[HlevTimer]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevAsync",
          "header": "struct HlevAsync",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "hdr: HlevHandleHdr",
            "cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void",
            "pending: I32",
            "pad0: I32",
            "prev_node: Ptr[HlevAsync]?",
            "next_node: Ptr[HlevAsync]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevPoll",
          "header": "struct HlevPoll",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "hdr: HlevHandleHdr",
            "fd: I64",
            "events: I32",
            "pad0: I32",
            "cb: @[nogc] Fn(Ptr[Void]?, I32, I32, Ptr[Void]?) -> Void",
            "prev_node: Ptr[HlevPoll]?",
            "next_node: Ptr[HlevPoll]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevHook",
          "header": "struct HlevHook",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "hdr: HlevHandleHdr",
            "cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void",
            "prev_node: Ptr[HlevHook]?",
            "next_node: Ptr[HlevHook]?"
          ],
          "methods": []
        },
        {
          "kind": "struct",
          "name": "HlevLoop",
          "header": "struct HlevLoop",
          "attrs": [
            "@[repr(C)]"
          ],
          "doc": "",
          "fields": [
            "backend_fd: I64",
            "wake_rx: I64",
            "wake_tx: I64",
            "wake_port: U16",
            "in_tick: U16",
            "pad0: U32",
            "time_ms: U64",
            "next_timer_seq: U64",
            "stop_flag: I32",
            "closing: I32",
            "active_refs: U32",
            "active_polls: U32",
            "timers_head: Ptr[HlevTimer]?",
            "asyncs_head: Ptr[HlevAsync]?",
            "polls_head: Ptr[HlevPoll]?",
            "idles_head: Ptr[HlevHook]?",
            "prepares_head: Ptr[HlevHook]?",
            "checks_head: Ptr[HlevHook]?",
            "close_head: Ptr[HlevHandleHdr]?",
            "close_tail: Ptr[HlevHandleHdr]?"
          ],
          "methods": []
        }
      ],
      "funcs": []
    },
    {
      "id": "hllibs/hlev/core",
      "scope": "hllibs",
      "title": "hlev/core",
      "shortName": "hlev/core",
      "pkg": "hlev",
      "pkgRepo": "buntatoes/hlev",
      "isRoot": false,
      "group": "Async I/O & Event Loop",
      "license": "BSD-3-Clause-Open-MPI",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlev/blob/main/src/core.hln",
      "nogcModule": true,
      "summary": "@[nogc] timer scheduler, deferred close queue, hook engine, and core loop driver.",
      "note": "Part of hlev (v0.1.0, BSD-3-Clause-Open-MPI). Install with `hlpkg pin buntatoes/hlev@v0.1.0`.",
      "importCode": "import \"hlev/core\"\n# hlpkg pin buntatoes/hlev@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def hdr_init(hdr: Ptr[HlevHandleHdr], lp: Ptr[HlevLoop], kind: I32, owned: Bool) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_is_active(hdr: Ptr[HlevHandleHdr]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_is_closing(hdr: Ptr[HlevHandleHdr]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_set_active(hdr: Ptr[HlevHandleHdr], active: Bool) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_ref(hdr: Ptr[HlevHandleHdr]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_unref(hdr: Ptr[HlevHandleHdr]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hdr_enqueue_close(hdr: Ptr[HlevHandleHdr], cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def timer_link(lp: Ptr[HlevLoop], t: Ptr[HlevTimer]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def timer_unlink(lp: Ptr[HlevLoop], t: Ptr[HlevTimer]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def async_link(lp: Ptr[HlevLoop], a: Ptr[HlevAsync]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def async_unlink(lp: Ptr[HlevLoop], a: Ptr[HlevAsync]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def poll_link(lp: Ptr[HlevLoop], p: Ptr[HlevPoll]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def poll_unlink(lp: Ptr[HlevLoop], p: Ptr[HlevPoll]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hook_head_slot(lp: Ptr[HlevLoop], kind: I32) -> Ptr[Ptr[HlevHook]?]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hook_link(lp: Ptr[HlevLoop], h: Ptr[HlevHook]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def hook_unlink(lp: Ptr[HlevLoop], h: Ptr[HlevHook]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_init(lp: Ptr[HlevLoop], t: Ptr[HlevTimer], owned: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_new(lp_opt: Ptr[HlevLoop]?) -> Ptr[HlevTimer]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_start(t_opt: Ptr[HlevTimer]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?, timeout_ms: U64, repeat_ms: U64) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_stop(t_opt: Ptr[HlevTimer]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_again(t_opt: Ptr[HlevTimer]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_close(t_opt: Ptr[HlevTimer]?, close_cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_free(t_opt: Ptr[HlevTimer]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_init(lp: Ptr[HlevLoop], a: Ptr[HlevAsync], cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?, owned: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_new(lp_opt: Ptr[HlevLoop]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> Ptr[HlevAsync]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_send(a_opt: Ptr[HlevAsync]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_close(a_opt: Ptr[HlevAsync]?, close_cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_free(a_opt: Ptr[HlevAsync]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_init(lp: Ptr[HlevLoop], p: Ptr[HlevPoll], fd: I64, owned: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_new(lp_opt: Ptr[HlevLoop]?, fd: I64) -> Ptr[HlevPoll]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_start(p_opt: Ptr[HlevPoll]?, events: I32, cb: @[nogc] Fn(Ptr[Void]?, I32, I32, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_stop(p_opt: Ptr[HlevPoll]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_close(p_opt: Ptr[HlevPoll]?, close_cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_free(p_opt: Ptr[HlevPoll]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def is_valid_hook_kind(kind: I32) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_init(lp: Ptr[HlevLoop], h: Ptr[HlevHook], kind: I32, owned: Bool) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_new(lp_opt: Ptr[HlevLoop]?, kind: I32) -> Ptr[HlevHook]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_start(h_opt: Ptr[HlevHook]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_stop(h_opt: Ptr[HlevHook]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_close(h_opt: Ptr[HlevHook]?, close_cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_free(h_opt: Ptr[HlevHook]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_run_timers(lp: Ptr[HlevLoop]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_run_asyncs(lp: Ptr[HlevLoop]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_run_hooks(head_opt: Ptr[HlevHook]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_has_active_idle(lp: Ptr[HlevLoop]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_has_pending_async(lp: Ptr[HlevLoop]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_drain_closing(lp: Ptr[HlevLoop]) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_alive(lp: Ptr[HlevLoop]) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_backend_timeout(lp: Ptr[HlevLoop]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_init(lp: Ptr[HlevLoop]) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_new() -> Ptr[HlevLoop]?",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_close(lp_opt: Ptr[HlevLoop]?) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_free(lp_opt: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_run(lp_opt: Ptr[HlevLoop]?, mode: I32) -> I32",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_stop(lp_opt: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_now(lp_opt: Ptr[HlevLoop]?) -> U64",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_update_time(lp_opt: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_loop_is_alive(lp_opt: Ptr[HlevLoop]?) -> Bool",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_ref(t_opt: Ptr[HlevTimer]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_timer_unref(t_opt: Ptr[HlevTimer]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_ref(a_opt: Ptr[HlevAsync]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_async_unref(a_opt: Ptr[HlevAsync]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_ref(p_opt: Ptr[HlevPoll]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_poll_unref(p_opt: Ptr[HlevPoll]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_ref(h_opt: Ptr[HlevHook]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        },
        {
          "sig": "def core_hook_unref(h_opt: Ptr[HlevHook]?) -> Void",
          "attrs": [
            "@[nogc]"
          ],
          "doc": ""
        }
      ]
    },
    {
      "id": "hllibs/hlev/capi",
      "scope": "hllibs",
      "title": "hlev/capi",
      "shortName": "hlev/capi",
      "pkg": "hlev",
      "pkgRepo": "buntatoes/hlev",
      "isRoot": false,
      "group": "Async I/O & Event Loop",
      "license": "BSD-3-Clause-Open-MPI",
      "version": "v0.1.0",
      "sourceUrl": "https://github.com/buntatoes/hlev/blob/main/src/capi.hln",
      "nogcModule": true,
      "summary": "Freestanding @[export(\"hlev_*\")] C11 ABI entry points matching include/hlev.h.",
      "note": "Part of hlev (v0.1.0, BSD-3-Clause-Open-MPI). Install with `hlpkg pin buntatoes/hlev@v0.1.0`.",
      "importCode": "import \"hlev/capi\"\n# hlpkg pin buntatoes/hlev@v0.1.0",
      "example": "",
      "consts": [],
      "types": [],
      "funcs": [
        {
          "sig": "def capi_version_number() -> U32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_version_number\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_now_ms() -> U64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_now_ms\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sleep_ms(ms: U32) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sleep_ms\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_new() -> Ptr[HlevLoop]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_close(lp: Ptr[HlevLoop]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_free(lp: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_free\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_run(lp: Ptr[HlevLoop]?, mode: I32) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_run\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_stop(lp: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_stop\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_now(lp: Ptr[HlevLoop]?) -> U64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_now\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_update_time(lp: Ptr[HlevLoop]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_update_time\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_loop_alive(lp: Ptr[HlevLoop]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_loop_alive\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_ref(h: Ptr[Void]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_ref\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_unref(h: Ptr[Void]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_unref\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_is_active(h: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_is_active\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_is_closing(h: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_is_closing\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_set_data(h: Ptr[Void]?, user_data: Ptr[Void]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_set_data\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_get_data(h: Ptr[Void]?) -> Ptr[Void]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_get_data\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_new(lp: Ptr[HlevLoop]?) -> Ptr[HlevTimer]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_start(t: Ptr[HlevTimer]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?, timeout_ms: U64, repeat_ms: U64) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_start\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_stop(t: Ptr[HlevTimer]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_stop\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_again(t: Ptr[HlevTimer]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_again\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_set_repeat(t: Ptr[HlevTimer]?, repeat_ms: U64) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_set_repeat\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_get_repeat(t: Ptr[HlevTimer]?) -> U64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_get_repeat\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_close(t: Ptr[HlevTimer]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_timer_free(t: Ptr[HlevTimer]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_timer_free\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_async_new(lp: Ptr[HlevLoop]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> Ptr[HlevAsync]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_async_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_async_send(a: Ptr[HlevAsync]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_async_send\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_async_close(a: Ptr[HlevAsync]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_async_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_async_free(a: Ptr[HlevAsync]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_async_free\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_poll_new(lp: Ptr[HlevLoop]?, fd: I64) -> Ptr[HlevPoll]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_poll_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_poll_start(p: Ptr[HlevPoll]?, events: I32, cb: @[nogc] Fn(Ptr[Void]?, I32, I32, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_poll_start\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_poll_stop(p: Ptr[HlevPoll]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_poll_stop\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_poll_close(p: Ptr[HlevPoll]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_poll_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_poll_free(p: Ptr[HlevPoll]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_poll_free\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_hook_new(lp: Ptr[HlevLoop]?, kind: I32) -> Ptr[HlevHook]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_hook_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_idle_new(lp: Ptr[HlevLoop]?) -> Ptr[HlevHook]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_idle_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_prepare_new(lp: Ptr[HlevLoop]?) -> Ptr[HlevHook]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_prepare_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_check_new(lp: Ptr[HlevLoop]?) -> Ptr[HlevHook]?",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_check_new\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_hook_start(h: Ptr[HlevHook]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void, user_data: Ptr[Void]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_hook_start\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_hook_stop(h: Ptr[HlevHook]?) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_hook_stop\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_hook_close(h: Ptr[HlevHook]?, cb: @[nogc] Fn(Ptr[Void]?, Ptr[Void]?) -> Void) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_hook_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_hook_free(h: Ptr[HlevHook]?) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_hook_free\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sock_set_nonblock(fd: I64) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sock_set_nonblock\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sock_close(fd: I64) -> Void",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sock_close\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sock_local_port(fd: I64) -> U16",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sock_local_port\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_tcp_listen(ip_cstr: Ptr[U8]?, port: U16, backlog: I32) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_tcp_listen\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_tcp_accept(listen_fd: I64) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_tcp_accept\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_tcp_connect(ip_cstr: Ptr[U8]?, port: U16, out_in_progress: Ptr[I32]?) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_tcp_connect\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_tcp_connect_status(fd: I64) -> I32",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_tcp_connect_status\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sock_read(fd: I64, buf: Ptr[U8]?, len: Usize) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sock_read\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_sock_write(fd: I64, buf: Ptr[U8]?, len: Usize) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_sock_write\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_udp_bind(ip_cstr: Ptr[U8]?, port: U16) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_udp_bind\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_udp_send(fd: I64, ip_cstr: Ptr[U8]?, port: U16, buf: Ptr[U8]?, len: Usize) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_udp_send\")]"
          ],
          "doc": ""
        },
        {
          "sig": "def capi_udp_recv(fd: I64, buf: Ptr[U8]?, len: Usize, out_port: Ptr[U16]?) -> I64",
          "attrs": [
            "@[nogc]",
            "@[export(\"hlev_udp_recv\")]"
          ],
          "doc": ""
        }
      ]
    }
  ]
};
