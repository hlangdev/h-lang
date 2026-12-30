# Foreign Interop

**H** calls C directly with `extern "C"` (functions and globals), exports unmangled C/Win32/COM symbols with `@[export]` and cross-ABI `@[callconv("...")]`, builds constant vtables in read-only memory without runtime constructors, and loads `.so`/`.dll` plugins at runtime through `std/ffi`. `hl-bindgen-cpp` reads a C++ header and writes a C wrapper (supporting both Itanium and MSVC ABIs, with C++ exceptions trapped at the wrapper). The header it is tested on is `examples/cpp_real_header/ledger.hpp`: a namespace, a class, overloads, an `enum class`, `std::string`, and exceptions, built with `g++`, MinGW `g++`, and MSVC `cl.exe /W3 /WX`. That is one header in this repo, not every C++ header on the system. For **V**, `std/interop/v` models V 0.5+ C-ABI values (`VString`, `VArray`, `VMap`) with zero-copy borrowed views, `hl-bindgen-v` generates H declarations directly from `.v` sources, and `hlc --emit-c-header` lets V code link and call freestanding H objects natively.

---

## 1. Direct `extern "C"` ABI

`extern "C"` declarations bind directly to C symbols exported by C, C++ wrappers, V (`@[export: '...']`), or other C-ABI native libraries.

### Syntax

```ruby
# Basic and variadic C declarations
extern "C" def printf(fmt: Ptr[U8], ...) -> I32

# Local H alias mapped to an explicit C symbol name
extern "C" def c_strlen(s: Ptr[U8]) -> Usize = "strlen"
extern "C" def c_fopen(path: Ptr[U8], mode: Ptr[U8]) -> Ptr[Void]? = "fopen"

# Imported C global variables
extern "C" g_c_counter: I64 = "g_c_counter"
extern "C" const g_c_version: U32 = "g_c_version"

# Unmangled C / DLL exports, cross-ABI calling conventions, and constant COM vtables
@[export("MyPluginCalc")]
@[callconv("win64")]
@[nogc]
def plugin_calc(self_p: Ptr[Void], a: I32, b: I32) -> I32
  a * b
end

@[repr(C)]
struct ICalcVtbl
  calc: @[nogc] @[callconv("win64")] Fn(Ptr[Void], I32, I32) -> I32
end

@[export("g_calc_vtbl")]
const g_calc_vtbl: ICalcVtbl = ICalcVtbl.new(&plugin_calc)
```

### Exports, Calling Conventions, & Constant Vtable Placement

- `@[export]` / `@[export("ExactName")]`: Disables `<mod>__` mangling on functions and globals, marks the symbol `dllexport` when targeting Windows PE (`--def <file.def>` supplies PE ordinals or aliases), and attaches `wasm-export-name` when targeting WebAssembly (`wasm32-unknown-unknown`).
- `@[callconv("c" | "win64" | "sysv64" | "winapi" | "stdcall" | "thiscall" | "vectorcall" | "naked")]`: Supported on H functions, `extern` declarations (`extern "win64" def ...`), and `@[nogc] @[callconv("...")] Fn(...) -> R` function pointer types (distinct calling conventions do not implicitly mix).
- **Constant globals & COM vtables:** `const` structs/arrays initialized from scalar literals, `.rodata` strings, and `&fn` function pointers fold to LLVM `constant` globals with zero `llvm.global_ctors` (landing in `.rodata` for scalar tables and `.data.rel.ro` when holding relocated pointers in PIC `.so` builds). C++ COM interfaces work directly via `@[repr(C)]` vtable structs and `field_parent_ptr`; non-COM C++ classes/templates still require `hl-bindgen-cpp`.

### ABI Rules & Type Mapping

| H Type | C Equivalent | Notes |
| :--- | :--- | :--- |
| `I8`, `I16`, `I32`, `I64`, `Isize` | `int8_t`, `int16_t`, `int32_t`, `int64_t`, `ptrdiff_t` / `ssize_t` | Exact width (`Isize` follows target pointer width) |
| `U8`, `U16`, `U32`, `U64`, `Usize` | `uint8_t`, `uint16_t`, `uint32_t`, `uint64_t`, `size_t` | Exact width (`Usize` follows target pointer width) |
| `F32`, `F64` | `float`, `double` | IEEE-754 |
| `Bool` | `bool` (`_Bool`) | 1-bit LLVM `i1` with `zeroext` in C ABI parameters and returns |
| `Ptr[T]` / `Ptr[T]?` | `T*` (non-null / nullable) | Target-sized pointer (8 bytes on 64-bit, NPO for `Ptr[T]?`) |
| `Ptr[Void]` / `Ptr[Void]?` | `void*` | Opaque handle |
| `@[repr(C)] struct S` | `struct S` | Preserves field declaration order, natural C alignment, and `: width` / `: 0` C bitfields |
| `@[nogc] Fn(A) -> R` | `R (*)(A)` | Raw C function pointer; `Fn` params in `extern "C"` default to raw function pointers |
| `@[nogc] Fn(A, ...) -> R` | `R (*)(A, ...)` | Variadic raw C function pointer (requires `@[nogc]` and at least one fixed parameter) |
| `VaList` | `va_list` | Opaque C variadic cursor (`char*` on Windows, `[1 x __va_list_tag]` on `x86_64` SysV64, 32-byte `struct.__va_list` on Linux `aarch64`) |
| Plain literal `"fmt\n"` | `const char*` | Implicitly coerces to `.rodata` `Ptr[U8]` at compile time |
| Dynamic `String` | `s.cstr` (`const char*`) | `O(1)` extraction of NUL-terminated base pointer while `s` stays live |

All `extern "C"` functions are callable inside `@[nogc]` H functions without triggering GC checks. Value aggregates (`@[repr(C)] struct`, `union`, `String`, `Slice`, `StaticArray`, payload `enum`) follow target-aware C ABI lowering (`sysv64`, `win64`, `aapcs64`, `win32`, `sysv32`, `arm32`, and `wasm32`/`wasm64`, where single-field aggregates wrapping one same-sized scalar, pointer, or `Simd` leaf unwrap directly by value and multi-field or over-aligned aggregates lower via `sret`/`byval`).

### C Variadic Function Definitions & `VaList`

Top-level non-generic H functions can accept C variadic arguments with a trailing `...` parameter (requiring at least one fixed parameter before `...`; methods and generic functions cannot use `...`):

```ruby
@[nogc]
@[export]
def sum_i32(count: I32, ...) -> I64
  ap = VaList.zero()
  va_start(ap)
  acc: I64 = 0
  for _ in 0..count
    acc += va_arg[I32](ap).to_i64
  end
  va_end(ap)
  acc
end
```

- `VaList` & intrinsics: Initialize a cursor with `VaList.zero()`, then use `va_start(ap)` (only valid inside a variadic `...` function on a mutable local or place), `va_arg[T](ap)`, `va_copy(dst, src)`, and `va_end(ap)`.
- **C default argument promotions:** At direct and indirect variadic call sites, `F32` promotes to `F64`, `Bool`/`U8`/`U16` zero-extend to `I32`, `I8`/`I16` sign-extend to `I32`, and plain string literals pass as NUL-terminated C `Ptr[U8]`. Consequently, `va_arg[T](ap)` rejects `Void`, `Bool`, `I8`, `I16`, `U8`, `U16`, and `F32` (read `I32`, `U32`, or `F64` instead), as well as `String`, `Array`, `Slice`, `VaList`, and GC `class` types (`Ptr[T]` and `@[repr(C)]` structs are accepted).
- **Target ABIs:** Windows (`x86_64`, `i686`, `aarch64`) represents `VaList` as `char*` (`Ptr`), `x86_64` SysV64 uses 24-byte `[1 x __va_list_tag]` with parameter pointer decay when passing `VaList` to helpers, and Linux `aarch64` uses 32-byte AAPCS64 `struct.__va_list` with inline register/stack `va_arg` lowering. `--backend c` / `--emit-c` lowers `VaList` and `va_*` through `<stdarg.h>`.
- **Variadic function pointers:** `@[nogc] Fn(fixed..., ...) -> R` (optionally with `@[callconv("...")]`) represents a C variadic function pointer; `&sum_i32` yields this type and can be invoked directly or through arbitrary callable expressions (`fn_table[i](...)`, `get_cb()(...)`).

### Linking Foreign Objects & Libraries

Pass object files (`.o`/`.obj`), static archives (`.a`/`.lib`), assembly files (`.s`/`.S`), library search paths (`-L<dir>`), and shared/static libraries (`-l<lib>`) directly to `hlc` (or via `libs` in `h.toml`):

```bash
./build/bin/hlc main.hln my_c_lib.o -L/usr/local/lib -lz -o app
```

### Native Object Headers, Symbol Prefixing, & Freestanding DLLs

- `--emit-c-header <path.h>`: Emits a C11 header declaring public `@[repr(C)]` structs/unions (including `: width` and `: 0` bitfields), scalar enums, scalar `const` values, non-NPO `HlOpt_*` optionals, and `extern` function prototypes (including `@[export]` aliases) matching the emitted native object symbols. `priv` declarations, GC `class` types, and payload enums are omitted from the generated header.
- `--symbol-prefix <pfx>`: Prefixes non-`extern`, non-`@[export]` LLVM functions and globals (aside from `main` / `__hl_user_main`) so multiple freestanding `.o`/`.obj` compilation units can link together without helper collisions.
- **Deterministic static archives** (`--static-lib`): Stages object members under bare deterministic basenames via `os.run_argv_dir` (probing `llvm-lib` / `llvm-ar` `23`..`14`, `ar`, and `lib.exe`) so `.a` and Windows COFF `.lib` archives embed zero local temp paths.
- **Freestanding Windows PE DLLs:** Combining `--shared --no-gc --freestanding` with a Windows MSVC target passes `/DLL /NODEFAULTLIB` to `link.exe` / `lld-link`, alongside optional `--def <file.def>` and `-e` / `--entry <sym>`. Under `--freestanding` on Windows targets (`x86_64`, `i686`, `aarch64`), `hlc` automatically emits a weak hidden `_fltused` symbol (`linkonce_odr hidden global i32 1`, retained via `llvm.used`) if user code does not define `_fltused`.

---

## 2. C++ Interop (`hl-bindgen-cpp`)

C++ classes, templates, and exceptions cannot be called directly across a plain C ABI without handling name mangling, `this` pointers, and stack unwinding. The H tool `tools/hl_bindgen_cpp.hln` (`hl-bindgen-cpp`) reads a C++ header and writes the wrapper. It is not a full C++ compiler. The header it is tested against, `examples/cpp_real_header/ledger.hpp`, uses a namespace, a class, an overload, an `enum class`, `std::string`, and an exception. Inheritance and arbitrary standard-library types are outside that test. For a supported header, it generates:

1. A C++17 `extern "C"` shim (`.cpp`) wrapping namespaces (including `inline namespace` blocks), POD `struct` types (including `: width` and `: 0` bitfields emitted as `@[repr(C)]` H structs), `class` constructors, destructors, `static` and instance methods, overloaded methods/functions, `enum`/`enum class`, `std::string`/`std::string_view`, and explicitly annotated single-parameter template functions (including nested template instantiations such as `Foo<Bar<...>>`) inside `try`/`catch` guards (supporting `--abi itanium|msvc` and `--dll` export macros; global unnamespaced free functions use `hlcpp_` shim names to avoid linkage conflicts with the C++ header).
2. An H binding module (`.hln`) with `extern "C"` declarations, enum definitions + raw mappers, error inspection helpers, and wrapper `class`es.

### Header Directives & CLI Usage

Annotate C++ template functions with `// @hl-instantiate fn_name<cpp_type>` comments (or pass `--inst fn_name:cpp_type` on the command line):

```cpp
// examples/cpp_interop/counter.hpp
// @hl-instantiate cpp_clamp<int64_t>
// @hl-instantiate cpp_clamp<double>
template <typename T>
T cpp_clamp(T val, T lo, T hi) {
  if (val < lo) return lo;
  if (val > hi) return hi;
  return val;
}

class Counter {
public:
  Counter(int64_t initial) : value_(initial) {}
  int64_t add(int64_t delta);
  int64_t value() const;
  void reset();
private:
  int64_t value_;
};
```

Generate the shim and bindings, compile the C++ shim, and link with `-lstdc++` (or pass `--abi msvc --dll` for MSVC `cl.exe`):

```bash
./build/bin/hl-bindgen-cpp examples/cpp_real_header/ledger.hpp \
  --out-cpp ledger_shim.cpp \
  --out-hl examples/cpp_real_header/ledger_bind.hln

g++ -std=c++17 -O2 -Wall -Wextra -Werror -I. -c ledger_shim.cpp -o ledger_shim.o

./build/bin/hlc run examples/cpp_real_header/main.hln ledger_shim.o -lstdc++
```

### Exception Boundary Architecture

Every generated `extern "C"` C++ wrapper clears a `thread_local std::string g_hl_cpp_err` on entry and catches `const std::exception&` so C++ exceptions never unwind across the C ABI boundary:

- On exception, `e.what()` is captured in `g_hl_cpp_err` and the wrapper returns a safe zero/null sentinel (`0`, `0.0`, `false`, or `nullptr`).
- The generated H module exposes `last_error() -> String?` (wrapping `hl_cpp_last_error`) and `clear_error() -> Void` (wrapping `hl_cpp_clear_error`).
- Each C++ `class Foo` generates `Foo_new`, `Foo_delete`, `Foo_<method>`, and an H wrapper `class Foo` holding `raw: Ptr[Void]` with `initialize(...)`, forwarding methods, and `destroy()` (pair with `defer obj.destroy()`).

### C++ Type Mapping

| C++ Type | H Type | Template Suffix |
| :--- | :--- | :--- |
| `void` | `Void` | — |
| `bool` | `Bool` | `bool` |
| `int`, `int32_t` | `I32` | `i32` |
| `long` | `I64` (`I32` with `--abi msvc`) | `i64` / `i32` |
| `long long`, `int64_t` | `I64` | `i64` |
| `unsigned int`, `uint32_t` | `U32` | `u32` |
| `uint64_t`, `size_t` | `U64` | `u64` |
| `float` | `F32` | `f32` |
| `double` | `F64` | `f64` |
| `const char*`, `char*` | `Ptr[U8]` | `ptr` |
| Other pointers / opaque types | `Ptr[Void]` | `ptr` |

---

## 3. Bidirectional V Interop (`std/interop/v` & `hl-bindgen-v`)

H supports bidirectional native interop with **V** (`v` 0.5+) over the C ABI, tested against V 0.5.3 with both `-gc none` and default GC-enabled V shared libraries:

1. **H calling V** (`std/interop/v` + `hl-bindgen-v`): Bind either `@[export: '...']` V functions directly or whole V modules via `--emit-v-shim`, mapping `VString`, `VArray`, `VMap`, fixed arrays `[N]T`, enum backing reprs, `mut` parameters (`Ptr[T]`), struct methods (including `@[nogc]` struct methods), function-pointer callbacks, `?T` Options (`T?`), and `!T` Results (`Result[T, String]`).
2. **V calling H** (`hlc -c --no-gc --freestanding --emit-c-header` + `hl-bindgen-v --from-h`): Compile a freestanding H module to a native `.o` and C11 header (`.h`), and generate a ready-to-import V module with `#flag`, `#include`, `C.*` declarations, and `pub fn` wrappers.

### V ABI Module (`std/interop/v.hln`)

`std/interop/v` defines V 0.5.3 C-ABI structs and conversion helpers (layouts match V 0.5.3 on 64-bit Linux; generic V containers or future V runtime layout changes are outside what is checked):

- `VString` (`{ str: Ptr[U8]?, len: Isize, is_lit: Isize }`, 24 bytes on 64-bit)
  - `string_from_h(s: String) -> VString` / `string_from_cstr(p: Ptr[U8], len: Usize) -> VString` — creates a borrowed `VString` with `is_lit = 1` so V will not free the pointer
  - `string_to_h(vs: VString) -> String` — copies bytes into a GC-managed H `String`
  - `string_ptr`, `string_len`, `string_is_empty`, `string_is_literal`, `string_eq`, `string_eq_h`
- `VArray` (`{ data: Ptr[Void]?, offset: Isize, len: Isize, cap: Isize, flags: U32, element_size: Isize }`, 48 bytes on 64-bit)
  - `array_from_ptr[T](ptr: Ptr[T], len: Usize) -> VArray` / `array_from_slice[T](s: Slice[T]) -> VArray` — zero-copy borrowed view marked `nogrow | nofree`
  - Bounds-checked getters (`array_get_i64`, `array_get_i32`, `array_get_u64`, `array_get_u32`, `array_get_f64`, `array_get_f32`, `array_get_u8`, `array_get_bool`, `array_get_string`), mutators (`array_set_i64`, `array_set_f64`, `array_set_u8`), and converters (`array_to_h_i64`, `array_to_h_f64`, `array_to_h_strings`)
- `VMap` / `VMapData` / `VDenseArray` (8 / 160 / 64 bytes on 64-bit)
  - `map_len`, `map_slot_count`, `map_slot_alive`, `map_slot_key_ptr`, `map_slot_val_ptr` — live DenseArray slot inspection skipping tombstones
  - Typed lookups: `map_has_string`, `map_get_string_i64`, `map_get_string_f64`, `map_get_string_string`, `map_get_i64_i64` (linear scan over `DenseArray` slots)
- `open_lib` / `open_lib_cstr` / `init_v_gc` — dynamic loading of V shared libraries via `std/ffi` (`init_v_gc` invokes an exported `GC_init` symbol when initializing a GC-enabled V shared library)

### V Binding Generator (`hl-bindgen-v`)

`tools/hl_bindgen_v.hln` (`hl-bindgen-v`) scans a `.v` file or module directory (skipping `*_test.v`, `priv` declarations, `interface` blocks, generic structs/receivers/functions, and variadic functions, while handling escaped quotes and `@[nogc]` struct methods).

Direct `@[export: '...']` bindings (`-gc none` or default GC):

```bash
./build/bin/hl-bindgen-v examples/v_interop/vmath.v --out-hl examples/v_interop/vmath_bind.hln
v -shared -gc none -o libvmath examples/v_interop/vmath.v
./build/bin/hlc examples/v_interop/main.hln -L. -lvmath -Wl,-rpath,. -o h_calls_v
./h_calls_v
```

Idiomatic V module bindings with `--emit-v-shim` (regular `pub fn`, struct methods, callbacks, `?T` Options -> `T?`, `!T` Results -> `Result[T, String]`, and GC-enabled V shared libraries):

```bash
./build/bin/hl-bindgen-v examples/v_interop/vpkg \
  --emit-v-shim examples/v_interop/vpkg/ledger_shim.v \
  --out-hl examples/v_interop/ledger_bind.hln
v -shared -o libvpkg examples/v_interop/vpkg
./build/bin/hlc examples/v_interop/rich_main.hln -L. -lvpkg -Wl,-rpath,. -o rich_main
./rich_main
```

### Calling H from V (`--from-h`)

Emit a freestanding object and C11 header from H, then generate V bindings with `--from-h` (covers `@[repr(C)] struct`, `@[repr(...)] enum`, scalar `const`, and `@[export]` functions; skips generic declarations and payloaded enums):

```bash
./build/bin/hlc -c --no-gc --freestanding --emit-c-header hlib.h examples/v_interop/hlib.hln -o hlib.o
./build/bin/hl-bindgen-v --from-h examples/v_interop/hlib.hln \
  --out-v hlib_bind.v --module main --header hlib.h --obj hlib.o
v -o v_calls_h .
./v_calls_h
```

---

## 4. Direct Header & V Source Imports (`0.5.5+`)

As of H `0.5.5`, `compiler/loader.hln` and `tools/hl_lsp.hln` accept C/C++ headers (`.hpp`, `.hh`, `.hxx`, `.h`) and V sources (`.v`) directly through H's existing `import` syntax, with no grammar changes:

```ruby
import "ledger.hpp" as ledger
import "vmath.v" as vmath
```

- **In-memory module synthesis:** The compiler factors the pure-H header and V parsers out of `hl-bindgen-cpp` and `hl-bindgen-v` into `compiler/{interop_str,interop_cpp,interop_v}.hln` (zero `std/` or `libclang` dependencies), synthesizing typed H modules for typechecking, hover, and dot-completion.
- **Automatic glue compilation (`compiler/interop_build.hln`):** For `hlc build`, `hlc run`, `hlc test`, and direct compilation, H compiles content-addressed collision-free C++ glue objects (`hlcpp_<hash>_*`) and combines multiple imported `.v` modules into a single V glue object (`-gc none -d no_segfault_handler` by default, linking `-lgc` only for opt-in non-MSVC `v_gc = "boehm"`). V staging directory names are validated against `[A-Za-z_][A-Za-z0-9_]*`.
- **Cache isolation:** Default glue caches live under `LOCALAPPDATA\h\interop` (Windows), `XDG_CACHE_HOME/h/interop`, or `~/.cache/h/interop`, with a PID-scoped temp fallback if none is available.
- **Optional `[interop]` config in `h.toml`:** Supports `cxx`, `cpp_std`, `cpp_include`, `cpp_sources`, `cpp_flags`, `cpp_templates`, `auto_sibling_cpp`, `v_bin`, `v_gc`, and `v_flags`. Standalone files outside the current working directory do not inherit unrelated cwd `[interop]` settings (`path_is_under_dir` scoping), and manifest parse errors are reported directly.

---

Next: [Tooling and LSP](Tooling-and-LSP.md)
