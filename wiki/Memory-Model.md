# Memory Model

**H** uses its own stop-the-world conservative mark-and-sweep collector (`runtime/hl_gc.hln`) for `class`, `Array[T]`, and dynamically constructed `String` values. Normal executables call `hl_gc_init()` from `hl_init_args`. The collector uses 64 KiB BIBOP slabs for small objects (`<= 256` bytes), per-thread TLAB bump and slot fast paths, atomic scalar slabs (`hl_gc_alloc_atomic`, `hl_array_new_atomic`), and 64-word field pointer bitmasks (`hl_gc_alloc_typed`), alongside conservative stack and root scanning. Marking an individual function `@[nogc]` rejects GC allocation inside that function while leaving `runtime/hl_gc.hln` linked in normal builds. Passing `--no-gc` on the CLI (or `nogc = true` in `h.toml`) omits `runtime/hl_gc.hln` across the entire executable, `--shared` library, or `--static-lib` archive and rejects `class`, `Array[T]`, and GC `String` allocations across all loaded modules. Passing `--freestanding` (`freestanding = true` in `h.toml`) implies `--no-gc`, omits libc startup and runtime archives, and rejects `with_arena`, `Heap.*`, and `puts`.

---

## 1. LLVM ABI & Memory Layout Reference

The following table documents the LLVM IR representation emitted by `hlc` on 64-bit targets (`Ptr`, `Usize`, `Isize`, `String` length, and `Slice` length are `i32` / 4 bytes on 32-bit targets).

| H Type | LLVM IR Type | Size (64-bit) | Storage / Semantics |
| :--- | :--- | :--- | :--- |
| `Bool` | `i1` | 1 byte | Value |
| `I8`, `U8` | `i8` | 1 byte | Value |
| `I16`, `U16` | `i16` | 2 bytes | Value |
| `I32`, `U32` | `i32` | 4 bytes | Value |
| `I64`, `U64`, `Usize`, `Isize` | `i64` | 8 bytes | Value (`Usize`/`Isize` are `i32` / 4 bytes on 32-bit targets) |
| `F32` | `float` | 4 bytes | Value |
| `F64` | `double` | 8 bytes | Value |
| `String` | `{ ptr, i64 }` | 16 bytes | Immutable value; `ptr` points to base of `.rodata` or an atomic `hl_gc_alloc_atomic(len + 1)` buffer |
| `Slice[T]` | `{ ptr, i64 }` | 16 bytes | Non-owning view `{ ptr, len }` |
| `Array[T]` | `ptr` | 8 bytes | Pointer to 24-byte GC-allocated `HlArray { data: ptr, len: i64, cap: i64 }` (`hl_array_new_atomic` backs scalar-only element arrays; pointers/`len`/`cap` shrink on 32-bit targets) |
| `StaticArray[T, N]` | `[N x T]` | `N * sizeof(T)` | Inline unboxed fixed-size array |
| `Simd[T, N]` | `<N x T>` | Vector ABI size | First-class SIMD vector (`Bool`, ints, `F32`, `F64`; power-of-two `1 <= N <= 64`; LLVM only) |
| `Ptr[T]` | `ptr` | 8 bytes | Non-nullable raw pointer |
| `Arena` | `ptr` | 8 bytes | Pointer to `HlArena` bump allocator header |
| `struct S` | `%S = type { ... }` | Sum of aligned fields | Unboxed inline value (supports `: width` / `: 0` bitfields, `@[repr(C)]`, `@[packed]`, `@[align(N)]`) |
| `union U` | `%U = type { [M x iN] }` | Largest field aligned to max field align | Unboxed C-ABI untagged overlay (all fields start at offset `0`; supports `: width` bitfields) |
| `Interface` | `{ ptr, ptr }` | 16 bytes | Runtime dispatch fat pointer `{ data_ptr, vtable_ptr }` (`class` or `&val` zero-alloc; value `struct`/`union`/`enum` GC-boxed outside `@[nogc]`) |
| `class C` | `ptr` | 8 bytes | Pointer to a `%C = type { ... }` object from `hl_gc_alloc_atomic` (scalar fields), `hl_gc_alloc_typed` (<= 64-word bitmask), or `hl_gc_alloc` (rejected under `--no-gc`) |
| Simple `enum` | `i32` (default) | 4 bytes (or `@[repr(...)]` width) | 0-based variant tag (or explicit integer values under `@[repr(U8..Usize\|I8..Isize)]`) |
| Payload `enum` | `{ i32, ... }` | Tag + aligned payload | `i32` tag plus payload storage sized and aligned to the largest payload variant |
| `@[nogc] Fn(...) -> R` | `ptr` | 8 bytes | Direct C-ABI function pointer (optionally variadic with `...`) |
| `VaList` | Target ABI (`ptr`, `[1 x __va_list_tag]`, or `struct.__va_list`) | 8 / 24 / 32 bytes | `ptr` (8B/4B) on Windows/macOS/32-bit; 24B `[1 x { i32, i32, ptr, ptr }]` with param pointer decay on `x86_64` SysV64; 32B `{ ptr, ptr, ptr, i32, i32 }` on Linux `aarch64` |
| `Fn(...) -> R` | `{ ptr, ptr }` | 16 bytes | Fat closure `{ fn_ptr, env_ptr }`; `fn_ptr` takes hidden `env_ptr` as arg 0 |
| `T?` (NPO eligible) | `ptr` | 8 bytes | Null-Pointer Optimization (`null` represents `nil`; `Ptr`, `class`, `Array`, `Arena`) |
| `T?` (non-NPO) | `{ i1, T }` | `align(T) + sizeof(T)` | Explicit presence flag + inner payload (scalars, structs, `Fn`, `Interface`) |

---

## 2. GC `class`es vs. Value `struct`s & `mut def`

### Garbage-Collected `class`

- Instances are allocated by `hl_gc_alloc_atomic`, `hl_gc_alloc_typed`, or `hl_gc_alloc` in `runtime/hl_gc.hln`.
- Values of type `C` are 8-byte reference pointers; passing or assigning a `class` copies the pointer without cloning fields.
- Methods always receive `self` as a pointer and may mutate `@field` directly without `mut def`.
- Because allocating a `class` invokes the GC, `MyClass.new(...)` is rejected inside `@[nogc]` functions.

### Unboxed Value `struct`

- Instances are unboxed values allocated on the stack, inside registers, or embedded directly inside other aggregates, `StaticArray`s, or arenas.
- Constructing `Vec2.new(3.0, 4.0)`, `Vec2.zero()`, or named/partial literals `Vec2 { x: 3.0 }` / `Vec2 {}` (which zero-initialize omitted fields and fold into `const` globals when constant) performs zero heap allocation and is legal inside `@[nogc]`.
- Adding `@[repr(C)]` guarantees C-compatible field order and padding for FFI structs.
- **Immutability by default:** `struct` parameters and non-`mut` methods cannot assign to `@field`.
- **In-place mutation** (`mut def`): Declaring a method `mut def scale(factor: F64) -> Void` passes `self` as a hidden `Ptr[Vec2]` pointing to the caller's storage. Calling a `mut def` method on a `const` binding or temporary rvalue (such as `Vec2.new(1.0, 2.0).scale(2.0)`) is a compile-time error.
- **Parameter passing ABI:** C ABI aggregate lowering (`classify_abi_type` in `compiler/codegen.hln`) lowers value aggregates (`struct`, `union`, payload `enum`, `String`, `Slice`, `StaticArray`, fat `Fn`, and non-NPO optionals) according to the active target ABI (`sysv64`, `win64`, `aapcs64`, `win32`, `sysv32`, `arm32`, `wasm32`, or `wasm64`), with `zeroext` emitted on `Bool`.

```ruby
@[repr(C)]
struct Vec2
  x: F64
  y: F64

  @[nogc]
  def dot(other: Vec2) -> F64
    @x * other.x + @y * other.y
  end

  @[nogc]
  mut def scale(factor: F64) -> Void
    @x *= factor
    @y *= factor
  end
end
```

---

## 3. `String` Layout, Base-Pointer Invariant & `.rodata` Coercion

`String` is an immutable 16-byte value `{ ptr: Ptr[U8], len: Usize }` passed in two registers.

### Base-Pointer & Atomic GC Invariant

Every `String.ptr` obeys two invariants:

1. **Base address only:** `ptr` always points to byte 0 of either a static `.rodata` literal or a GC allocation — never an interior pointer offset.
2. **Pointer-free NUL-terminated buffer:** Runtime-created strings are allocated via `hl_gc_alloc_atomic(len + 1)` with `ptr[len] == 0`. Atomic blocks are marked as containing no GC pointers.

### Zero-Copy Substrings (`Slice[U8]`)

Because `String.ptr` must remain a base pointer, `s.slice(start, stop)` validates bounds via `hl_slice_check(start, stop, s.len)` and returns a zero-copy `Slice[U8]` (`{ ptr + start, stop - start }`, not NUL-terminated) rather than a `String`. Materializing an owned `String` from a slice uses `sub.to_string` (which copies into a fresh NUL-terminated atomic GC buffer via `hl_str_from_bytes`).

### Plain Literals vs. Dynamic Strings at C Boundaries

| Form | Storage | Allowed in `@[nogc]`? | Passing to C `Ptr[U8]` |
| :--- | :--- | :--- | :--- |
| Plain literal `"hello\n"` | Static `.rodata` (`LLVMBuildGlobalStringPtr`) | Yes | Implicitly coerces to `Ptr[U8]` at compile time |
| Interpolated `"x=#{x}"` or `a + b` | H collector, atomic allocation | No | Explicit `s.cstr` (`O(1)` extraction of `s.ptr`) |
| `String.from_cstr(p)` / `String.from_bytes(p, n)` | GC atomic heap | No | Explicit `s.cstr` |

When passing `s.cstr` to a C function, `s` must remain live for the duration of the C call.

---

## 4. Scoped Bump Arenas (`with_arena`)

`with_arena(initial_cap) do |scratch| ... end` creates a fast bump-pointer allocator (`<= 512` bytes backed by a stack inline buffer, spilling cleanly to `malloc` blocks on overflow) and destroys any spilled heap blocks automatically when the scope exits (including via `return`, `break`, `next`, or `?` propagation).

### Runtime Layout (`runtime/hl_runtime.hln`)

```ruby
@[repr(C)]
struct HlArenaBlock
  prev: Ptr[HlArenaBlock]?
  cap: Usize
  used: Usize
  # Followed immediately at byte offset 24 by `cap` bytes of payload storage
end

@[repr(C)]
struct HlArena
  current: Ptr[HlArenaBlock]?
  default_block_size: Usize
  inline_blk: Ptr[HlArenaBlock]?
end
```

- When `initial_cap <= 512`, `codegen.hln` / `c_emit.hln` initialize `HlArena` and a 512-byte `HlArenaBlock` directly on the caller's stack frame with `inline_blk` pointing to that stack block (`default_block_size = 2048`). When `initial_cap > 512`, `hl_arena_create(initial_cap)` allocates `HlArena` (`inline_blk = nil`) and sets `default_block_size` to `initial_cap`.
- `arena.alloc[T]()` bumps `blk.used` inline to the required alignment boundary (`__hl_fast_arena_alloc` on LLVM, or `hl_arena_alloc` in C/overflow), zero-initializes the allocation, and returns `Ptr[T]`. On overflow, subsequent blocks double `default_block_size` (`2x`, capped at `1 MiB` slabs unless a larger single allocation is needed).
- `arena.alloc_slice[T](count)` allocates `count * sizeof(T)` aligned zeroed bytes and returns `Slice[T]`.
- At scope exit, if `inline_blk != nil` and no spill occurred (`current == inline_blk`), cleanup finishes inline with zero calls; otherwise `hl_arena_destroy(arena)` frees spilled heap blocks (`blk != inline_blk`) and frees `arena` only when `inline_blk == nil`.

All arena operations are `@[nogc]`:

```ruby
@[nogc]
def build_buffer(n: Usize) -> I32
  with_arena(1024) do |scratch|
    pkt = scratch.alloc[Packet]()
    pkt.id = 7
    sl = scratch.alloc_slice[I32](n)
    sl[0] = 42
    return sl[0]
  end
  0
end
```

### Lexical Arena Lifetime Rules (`compiler/region.hln`)

`compiler/typecheck.hln` verifies lexical region containment for `with_arena` allocations in both GC and `@[nogc]` / `--no-gc` builds (no borrow checker annotations required):

1. **No escape from `with_arena`:** `Arena` handles, `a.alloc[T]()`, `a.alloc_slice[T](n)`, derived offsets/slices/`StaticArray.as_slice` views, and value structs/unions/enums holding them cannot be returned from the enclosing `with_arena`, assigned to variables declared outside it, written into outer pointers or `mut def` receivers, leaked via loop back-edges or `next`/`break`, or propagated out via `yield` or postfix `?` on `Result`.
2. **Safe copies out:** Returning scalars, scalar-only value structs, or heap-copied strings (`Slice[U8].to_string`, `String.from_bytes`, `String.from_cstr`) is allowed.
3. **GC & global boundary:** `class` fields and module globals cannot hold `Arena` types, and arena-derived values are rejected in `class` constructors/fields, `Array[T]` literals/`push`, module globals, capturing closures, and `Heap.free` / `Heap.free_slice`.
4. **Interprocedural propagation:** Functions taking an `Arena` or returning/storing parameters propagate region summaries across direct, generic, method, and tracked `@[nogc] Fn` calls. Opaque `extern "C"` C return values are not treated as arena-owned pointers unless written directly inside H.

---

## 5. Manual Heap Allocation (`Heap.alloc` / `Heap.alloc_slice`) & Compile-Time `Embed`

For long-lived allocations that must outlive a lexical scope without GC overhead (for example, large reusable I/O buffers or OS handles), H provides `@[nogc]` manual heap intrinsics (rejected under `--freestanding` because they call libc `malloc`/`free`):

- `Heap.alloc[T]() -> Ptr[T]`: calls `hl_manual_alloc(sizeof(T))` (`calloc(1, size)`, panicking on OOM).
- `Heap.free(ptr) -> Void`: calls `hl_manual_free(ptr)` (`free(ptr)`).
- `Heap.alloc_slice[T](len: Usize) -> Slice[T]`: allocates `len * sizeof(T)` zero-initialized bytes off the GC heap and returns a `Slice[T]` (panicking on overflow or OOM).
- `Heap.free_slice(sl: Slice[T]) -> Void`: frees the backing buffer of a slice obtained from `Heap.alloc_slice`.

Pair manual allocations with `defer`:

```ruby
@[nogc]
def use_manual_buffers() -> I64
  slot = Heap.alloc[I64]()
  defer Heap.free(slot)
  slot.* = 99

  buf = Heap.alloc_slice[U8](4096)
  defer Heap.free_slice(buf)
  buf[0] = 0x5A
  slot.* + buf[0].to_i64
end
```

### Compile-Time Asset Embedding (`Embed.bytes` / `Embed.str`)

To bake read-only files directly into the binary's `.rodata` section without runtime file I/O or GC allocation:

- `Embed.bytes("rel/path") -> Slice[U8]` — reads the file relative to the importing `.hln` module at compile time, fails compilation if the file is missing, emits a private constant `.rodata` LLVM global preserving embedded `0x00` bytes, and returns a read-only `Slice[U8]`.
- `Embed.str("rel/path") -> String` — same compile-time `.rodata` embedding returning an immutable `String` (NUL-terminated while preserving exact byte length).

Both `Embed.bytes` and `Embed.str` are `@[nogc]`-safe and take a string literal path. Mutating bytes through the returned `Slice[U8]` is undefined behavior because the backing storage is read-only `.rodata`.

---

## 6. `Ptr[T]` Operations & Single-Level Auto-Deref

`Ptr[T]` is a non-nullable typed raw pointer (use `Ptr[T]?` when `nil` is possible).

- **Single-level auto-dereference:** When `p` has type `Ptr[StructType]`, `p.field` reads or writes the field and `p.method(...)` invokes the method by dereferencing **one** pointer level automatically (`(*p).field`). Nested `Ptr[Ptr[T]]` does not auto-deref multiple levels.
- **Explicit dereference** (`p.*`): Reads or writes the pointee (`slot.* = 42`, `v = slot.*`). Dereferencing `Ptr[Void]` is a compile-time error.
- **Pointer indexing** (`p[i]`): Indexes `i` elements from `p` (unchecked C-style pointer arithmetic).
- **Pointer arithmetic** (`p.offset(delta: I64) -> Ptr[T]`): Emits LLVM `getelementptr` by `delta` elements of type `T`.
- **Reinterpretation, address, & container casts:**
  - `&place` — takes `Ptr[T]` to an addressable local, global, indexed element, or struct/union field.
  - `p.to_usize() -> Usize`, `p.to_u64() -> U64`, `fn_ptr.to_usize() -> Usize`, `fn_ptr.to_u64() -> U64` — `ptrtoint` conversions.
  - `p.as_ptr[U]() -> Ptr[U]` — reinterprets a pointer to another element type (zero runtime cost under opaque LLVM pointers).
  - `p.as_fn[@[nogc] Fn(Args...) -> R]()` — casts a raw code pointer (including `@[callconv("...")]` function pointers) into a callable raw function pointer.
  - `(&raw_fn).as_ptr[Void]()` — casts a `@[nogc]` function pointer to `Ptr[Void]`.
  - `int_val.as_ptr[T]()` — converts an integer to `Ptr[T]` via `inttoptr`.
  - `bitcast[Dst](val)` — reinterprets equal-sized values (`sizeof[Dst]() == sizeof[Src]()`, verified at compile time).
  - `field_parent_ptr[Parent](field_ptr, field) -> Ptr[Parent]` — recovers an enclosing `struct`/`union` pointer from a pointer to one of its fields (`container_of`, used for multi-interface COM objects and intrusive lists).
- **Volatile & hardware atomic intrinsics:** `p.volatile_load()`, `p.volatile_store(val)`, and `p.atomic_load` / `atomic_store` / `atomic_xchg` / `atomic_add` / `atomic_sub` / `atomic_and` / `atomic_or` / `atomic_xor` / `atomic_cas` / `atomic_cmpxchg` (see `std/sync` in [Standard Library](Standard-Library.md)).

---

## 7. Null-Pointer Optimization (NPO) for Optionals (`T?`)

In `compiler/codegen.hln`, `opt_uses_npo(inner)` determines whether `T?` uses a compact 8-byte null-pointer encoding instead of a tagged `{ i1, T }` struct:

```ruby
def opt_uses_npo(inner: TypeRef) -> Bool
  if inner.kind == TypeKind.ptr_t or inner.kind == TypeKind.array_t
    return true
  end
  if inner.kind == TypeKind.fn_t and inner.fn_nogc
    return true
  end
  self.is_class_type(inner)
end
```

- **NPO types (8 bytes, zero tag overhead):** `Ptr[T]?`, `Array[T]?`, `(@[nogc] Fn(...) -> R)?`, and `MyClass?`. Checking `!= nil` emits a single `icmp ne ptr %v, null` (`LLVMBuildIsNotNull`), and unwrapping is a zero-cost no-op.
- **Tagged optionals** (`{ i1, T }`): Primitives (`I64?`, `Bool?`, `F64?`), `String?`, `Slice[T]?`, `StaticArray[T, N]?`, `struct?`, `enum?`, and general fat `Fn(...) -> R?`. Presence is stored in field 0 (`i1`) and payload in field 1 (`T`).

---

## 8. `@[nogc]` Verification & Whole-Target `--no-gc` Mode

Functions and methods annotated with `@[nogc]` are statically checked so that function does not allocate through H. In normal builds without `--no-gc`, the binary still links `runtime/hl_gc.hln` and calls `hl_gc_init()` at startup. When `--no-gc` (or `nogc = true` in `h.toml`) is enabled, `@[nogc]` is enforced across every function and global in the module graph, `class` declarations are rejected, `libhl_runtime_h.o` / `libhl_runtime_win.{a,lib}` is omitted in favor of `libhl_runtime_nogc.a` / `libhl_runtime_nogc_win.{a,lib}` (zero `hl_gc_*` symbols), and internal bounds/slice/manual-heap/arena helpers are synthesized on demand with internal linkage so `--no-gc --static-lib` archives stand alone without a runtime archive. Combined with lazy `libgcc_s.so.1` unwinding, lazy `hl_nogc_rt.c` initialization, and `-ffunction-sections -fdata-sections -Wl,--as-needed -Wl,--gc-sections`, standalone `--no-gc` Linux ELF binaries are ~26 KiB. When `--freestanding` (`freestanding = true` in `h.toml`, also implied by `--target wasm32-unknown-unknown`) is set, no runtime archive or libc is linked, `with_arena`, `Heap.*`, and `puts` are rejected, bounds/slice traps emit `llvm.trap` instead of calling `abort` or `hl_bounds_check`, and Windows targets (`x86_64`, `i686`, `aarch64`) automatically emit a weak hidden `_fltused` symbol (retained via `llvm.used`) unless defined by user code. Built-in primitive bit methods (`.clz()`, `.ctz()`, `.popcount()`, `.bswap()`, `.bit_reverse()`, `.rotl(n)`, `.rotr(n)`) and float math methods (`.sqrt()`, `.fabs()`, `.abs()`, `.floor()`, `.ceil()`, `.trunc()`, `.round()`, `.copysign(s)`, `.min(b)`, `.max(b)`) are `@[nogc]` and compile with zero `libm` calls under LLVM `--freestanding`. Inside any `@[nogc]` function, `--no-gc` build, or `--freestanding` build, the compiler rejects:

1. **Calling non-`@[nogc]` H code:** Calling any H function, method, generic instantiation, or `Fn` callback not marked `@[nogc]`. (`extern "C"` declarations are always permitted in `@[nogc]`.)
2. **Class instantiation:** Calling `ClassName.new(...)` (which invokes `hl_gc_alloc`).
3. **GC string operations:** String interpolation (`"#{...}"`), `String` concatenation (`+`), `String.from_cstr(...)`, `String.from_bytes(...)`, and `Slice[U8].to_string`. (Plain string literals in `.rodata`, `Embed.bytes`/`Embed.str`, `s.len`, `s.cstr`, `s.slice(a, b)`, and `s[i]` are all `@[nogc]`.)
4. **GC collection allocations:** Heap `Array` literals (`[1, 2, 3]` without a `StaticArray[T, N]` type annotation), `Array[T].new()`, and `arr.push(...)`. (Use `StaticArray[T, N]`, `arena.alloc_slice[T](n)`, or `Heap.alloc_slice[T](n)` instead; reading `arr.len`, `arr.cap`, `arr[i]`, and `arr.pop()` does not allocate.)
5. **Escaping closures & value interface boxing:** Outside `@[nogc]`, capturing closures allocate their environment via `hl_gc_alloc` and converting a value `struct`/`union`/`enum` directly to an `Interface` allocates a GC box. Inside `@[nogc]`, `--no-gc`, and `--freestanding`, non-escaping capturing closures stack-allocate their environment (`alloca`) under `compiler/region.hln` lifetime checks (cannot return, enter globals/heap objects, or outlive loops/outer blocks), and interfaces require a `class` (outside `--no-gc`) or pointer `&val` (`Ptr[Struct|Union|Enum]`) for zero allocation. Stateless closures with `@[nogc]` bodies, `&nogc_fn` pointers, and inlined `do |x| ... end` blocks are always `@[nogc]`.

### Closure ABI & Auto-Boxing

- A `@[nogc] Fn(A) -> R` is an 8-byte raw function pointer with signature `(A) -> R`, directly ABI-compatible with C function pointers.
- A general `Fn(A) -> R` is a 16-byte struct `{ fn_ptr: Ptr[Void], env_ptr: Ptr[Void]? }` whose `fn_ptr` accepts `(env_ptr: Ptr[Void]?, A) -> R` (where `env_ptr` points to either a GC-allocated capture struct outside `@[nogc]`, a stack `alloca` in non-escaping `@[nogc]` closures, or `null` for wrapped stateless functions).
- When a raw `@[nogc] Fn(A) -> R` is passed where a general `Fn(A) -> R` is expected, `coerce_val` automatically synthesizes a lightweight wrapper thunk (`__hl_raw_thunk_N`) that discards the `env_ptr` argument and forwards to the raw function pointer, returning `{ thunk_ptr, null }`.
- Passing a closure into a `@[nogc]` `Fn` parameter rejects any captured GC-allocating body at the call site.

---

## 9. Choosing a Memory Tier

For practical guidance on when to stay on the default GC versus dropping down to `@[nogc]`, `--no-gc`, or `--freestanding`, see [GC and Systems Guide](GC-and-Systems-Guide.md). It includes a decision matrix, a runnable 4-tier migration tutorial (`examples/memory_tiers/`), compiler diagnostic examples, and `h.toml` memory metadata.

---

Next: [Generics and Interfaces](Generics-and-Interfaces.md)
