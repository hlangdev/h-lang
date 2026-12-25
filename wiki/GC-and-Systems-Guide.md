# GC and Systems Programming Guide

**H** gives you four distinct memory tiers inside one language. You can write regular application code on the built-in garbage collector, isolate a single hot loop with `@[nogc]` and an arena, drop the collector from an entire library or binary with `--no-gc`, or compile a zero-libc object file with `--freestanding`.

This guide explains what each tier actually does at runtime, when to stay on the GC instead of dropping down, how to migrate a real workload across all four tiers, and how to read the compiler diagnostics that enforce these boundaries.

For ABI sizes, LLVM IR layouts, and exact runtime struct definitions, see [Memory Model](Memory-Model.md).

---

## 1. The Four Memory Tiers in H

| Tier | How You Enable It | Runtime Linked | Allowed Allocation Forms | Primary Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Default GC** | Default (`hlc`) | Full runtime + `runtime/hl_gc.hln` | `class`, `Array[T]`, GC `String`, escaping closures, `with_arena`, `Heap.*`, value `struct`s | CLIs, servers, parsers, compilers, tools, application logic |
| **Tier 2: Hybrid** (`@[nogc]`) | `@[nogc]` on selected functions/methods | Full runtime + `runtime/hl_gc.hln` (untouched by marked paths) | Inside `@[nogc]`: value `struct`/`union`, `StaticArray`, `Simd`, `Slice`, `with_arena`, `Heap.*`, stack closures, `&val` interfaces | Latency-sensitive paths inside a GC application (frame ticks, packet loops, DSP, scoring) |
| **Tier 3: Target-Wide** (`--no-gc`) | `hlc --no-gc` or `nogc = true` in `h.toml` | `libhl_runtime_nogc` (zero `hl_gc_*` symbols) | Value `struct`/`union`, `StaticArray`, `Simd`, `Slice`, `with_arena`, `Heap.*` + `defer`, stack closures, `&val` interfaces | Shared libraries (`.so`/`.dll`/`.dylib`), static libraries (`.a`/`.lib`) embedded in C/C++/V, daemons with hard tail-latency budgets |
| **Tier 4: Freestanding** (`--freestanding`) | `hlc --freestanding` or `freestanding = true` in `h.toml` | None (zero GC, zero CRT startup, zero libc) | Stack locals, `StaticArray`, static globals, caller-provided `Slice[T]`/`Ptr[T]`, `@[repr(C)]` bitfields, atomics, inline asm | Kernels, bootloaders, firmware, WebAssembly (`wasm32-unknown-unknown`), pure-compute C-ABI objects |

### Tier 1: Default GC

Normal builds link `runtime/hl_gc.hln`, a stop-the-world conservative mark-and-sweep collector written in H. It manages `class` instances, `Array[T]`, dynamically built `String` values, boxed value interfaces, and escaping capturing closures.

Small allocations (`<= 256` bytes) come from 64 KiB-aligned BIBOP slabs through a per-thread TLAB bump and slot fast path (with a direct single-threaded fast path before threads are spawned). Allocations are split by pointer content so the marker avoids unnecessary scanning:

- **Atomic scalar slabs** (`hl_gc_alloc_atomic` / `hl_array_new_atomic`): Used for `String` buffers, `Array` backing stores of scalar types, and `class` types whose fields hold no pointers. The collector never scans their interiors.
- **Typed pointer bitmasks** (`hl_gc_alloc_typed`): Used for `class` types with pointer fields up to 64 words wide. The marker visits only the words indicated by the bitmask instead of scanning every field conservatively.
- **Conservative stack and root scanning:** Stack frames and registered roots are scanned conservatively during collection.

For most application code, Tier 1 is fast enough and keeps ownership simple. You can still use value `struct`s, `StaticArray`, `Slice`, and `with_arena` in Tier 1 without turning off the GC globally.

### Tier 2: Hybrid (GC Outer Program + `@[nogc]` Hot Paths)

Adding `@[nogc]` to a function or method keeps the collector linked for the rest of the program while statically proving that the marked function and everything it calls perform zero GC allocations.

This lets you keep GC ergonomics for startup, CLI argument parsing, configuration loading, HTTP routing, and formatted error messages, while guaranteeing zero collector pressure inside a tight loop or callback.

Key tools in Tier 2:

- **Unboxed value `struct`s and `mut def`:** Live on the stack or inside arrays with no pointer indirection.
- **`Slice[T]` views:** Pass sub-ranges of `String` (`s.slice(a, b)`), `Array[T]` (`arr.as_slice`), `StaticArray[T, N]` (`buf.as_slice`), or arena storage without copying.
- `with_arena(n)`: Scoped bump allocator. When `n <= 512`, `hlc` places both `HlArena` and a 512-byte `HlArenaBlock` directly on the caller's stack frame. If the block never spills to `malloc`, scope exit finishes inline with zero heap calls. If it spills, extra blocks are allocated from `malloc` and freed automatically on exit (including `return`, `break`, `next`, and `?`).
- **Non-escaping stack closures:** Capturing `fn(...) -> R do ... end` closures inside `@[nogc]` stack-allocate their capture environment (`alloca`), verified by `compiler/region.hln` so they cannot escape the enclosing scope.

### Tier 3: Target-Wide `--no-gc`

Passing `--no-gc` (or setting `nogc = true` in `h.toml`) applies `@[nogc]` enforcement to every function and global across all imported modules and omits `runtime/hl_gc.hln` entirely. `class` declarations, `Array[T]` allocations, and GC `String` construction are rejected at compile time.

What stays available in Tier 3:

- Value `struct` and `union` (including C/C++ bitfields, `@[repr(C)]`, `@[packed]`, `@[align(N)]`)
- `StaticArray[T, N]`, `Slice[T]`, `Ptr[T]`, `Simd[T, N]`, payload and `@[repr(...)]` `enum`s
- `with_arena(n)` for scoped temporary buffers
- `Heap.alloc[T]()`, `Heap.alloc_slice[T](n)`, `Heap.free`, and `Heap.free_slice` paired with `defer` for allocations that outlive a lexical scope
- Non-escaping stack closures and raw `@[nogc] Fn(...) -> R` C-ABI function pointers
- Runtime `Interface` dynamic dispatch via `&val` (`Ptr[Struct|Union|Enum]`) with zero boxing allocation
- Plain `.rodata` string literals, `Embed.bytes`, `Embed.str`, and `puts` / `extern "C"` libc functions

Because `--no-gc` libraries export zero `hl_gc_*` symbols and synthesize internal bounds/slice/arena/heap helpers on demand when building `--static-lib`, they drop cleanly into C, C++, V, or game-engine hosts without bringing along a second runtime or collector thread coordination. With lazy `libgcc_s.so.1` unwinding, lazy `hl_nogc_rt.c` initialization, and `-ffunction-sections -fdata-sections -Wl,--as-needed -Wl,--gc-sections`, standalone `--no-gc` Linux ELF binaries are ~26 KiB.

### Tier 4: `--freestanding`

Passing `--freestanding` (or setting `freestanding = true` in `h.toml`, or targeting `--target wasm32-unknown-unknown`) implies `--no-gc`, omits CRT startup and all runtime archives, and forbids every operation that requires libc: `with_arena`, `Heap.*`, and `puts`. Bounds and slice check failures lower to `llvm.trap` instead of calling `abort` or `hl_bounds_check`. On Windows targets (`x86_64`, `i686`, `aarch64`), `hlc` automatically emits a weak hidden `_fltused` symbol (retained via `llvm.used`) unless user code provides one; on WebAssembly (`wasm32-unknown-unknown`), `hlc` attaches `wasm-export-name` to `@[export]` functions and links via `wasm-ld`. Built-in integer bit methods (`.clz()`, `.ctz()`, `.popcount()`, `.bswap()`, `.rotl()`, `.rotr()`) and float math methods (`.sqrt()`, `.floor()`, `.ceil()`, `.trunc()`, `.round()`, `.min()`, `.max()`) lower inline under LLVM with zero `libm` calls.

Storage in Tier 4 comes strictly from stack locals, `StaticArray`, module globals, `.rodata` literals/`Embed`, and buffers passed in by the caller (`Ptr[T]` / `Slice[T]`). Combine this with `@[repr(C)]`, bitfields, `static_assert`, hardware atomics, `@[export]`, `--emit-c-header`, and inline or module `asm`.

---

## 2. Decision Framework: When to Stay on the GC vs. When to Drop Down

Do not drop down a tier out of habit. Every tier below Tier 1 trades away convenience (`Array.push`, string interpolation, arbitrary object graphs) in exchange for tighter runtime constraints. Stay on the highest tier that satisfies your actual requirements.

| Factor | Stay on Tier 1 (Default GC) | Drop to Tier 2 (Hybrid `@[nogc]`) | Drop to Tier 3 (`--no-gc`) | Drop to Tier 4 (`--freestanding`) |
| :--- | :--- | :--- | :--- | :--- |
| **Workload type** | Business logic, CLI tools, compilers, web/API handlers, config parsing, batch scripts | Mixed app with an identifiable hot loop (frame step, parser core, audio callback, packet decode) | Native plugin, FFI library, engine subsystem, real-time worker daemon | Kernel, bootloader, embedded firmware, bare-metal math/codec object |
| **Latency budget** | Millisecond-scale pauses acceptable; throughput matters more than p99.9 | Sub-millisecond hot path where GC allocation would trigger pauses or churn | Hard real-time or deterministic teardown; stop-the-world pauses unacceptable | Deterministic execution with no OS allocator or libc available |
| **Hosting environment** | Standalone H executable | Standalone H executable | `.so`/`.dll`/`.dylib`/`.a`/`.lib` loaded by C, C++, V, Python, or a foreign runtime that owns threads | No OS runtime, no libc, custom entry point or foreign C-ABI host |
| **Data topology** | Trees, ASTs, cyclic graphs, heterogeneous collections, variable-length strings | Flat buffers or structs inside the hot path; trees/graphs outside it | Flat arrays, pools, indices/handles, arena-scoped trees, `Heap.alloc_slice` | Fixed-capacity `StaticArray`, ring buffers, caller-owned slices and pointers |
| **Team velocity** | Fastest iteration; smallest code volume; full `std/` available | High velocity outside the hot core; explicit boundary on hot functions | Moderate; must manage long-lived buffers with `Heap.*` + `defer` and avoid GC `std/` modules | Strictest; every byte of storage and every ABI boundary is explicit |

### Concrete Rules of Thumb

1. **Stay on Tier 1 when** your program is a standalone executable, builds ASTs or JSON/TOML/HTTP trees, manipulates many dynamic strings, or has no measured GC pause problem. Even in Tier 1, prefer value `struct`s for small POD types (`Vec2`, `Color`, `LogRecord`) so they stay inline in registers and arrays instead of allocating heap objects.
2. **Use Tier 2 before touching `--no-gc` when** profiling shows allocation churn or GC pauses concentrated in specific functions. Put `@[nogc]` on those functions, pass `Slice[T]` into them, use `with_arena(512)` for per-call scratch storage, and return plain value `struct`s back to GC callers. Most standalone H apps never need to go past Tier 2.
3. **Move to Tier 3 (`--no-gc`) when** you are shipping a `--shared` or `--static-lib` library consumed by non-H code (where foreign threads are not registered with H's collector), or when your entire process has a hard zero-GC requirement.
4. **Move to Tier 4 (`--freestanding`) only when** libc itself is absent or forbidden (kernels, firmware, bare-metal targets) or when you want a self-contained C-ABI object file with zero external symbol dependencies.

---

## 3. Hands-On Progressive Migration Tutorial

To see what changes at each tier, all four runnable examples under `examples/memory_tiers/` solve the exact same problem on the exact same 6-record telemetry batch:

```text
1,200,18
2,200,42
1,503,135
3,500,65
2,429,240
1,200,40
```

Each line is `route_id,status,latency_ms`. With an SLA threshold of `slow_ms = 100`:

- A record counts as an **alert** when `status >= 500` or `latency_ms >= 100`.
- A record's **penalty** adds `(latency_ms - 100)` if `latency_ms > 100`, plus `100` for `5xx` status or `25` for `4xx` status.

Every tier produces the same metrics:

```text
count=6 total_ms=540 avg_ms=90 max_ms=240 alerts=3 penalty=400
```

### Step 1 — Tier 1: Stay on the GC (`examples/memory_tiers/01_stay_on_gc.hln`)

Start with the clearest implementation. Tier 1 uses `std/str` (`str.split`, `str.parse_i64`), GC `class` types, `Array[LogRecord]`, an escaping capturing closure (`make_penalty_rule`), and string interpolation for the report:

```ruby
import str

const sample_batch = "1,200,18\n2,200,42\n1,503,135\n3,500,65\n2,429,240\n1,200,40"

class LogRecord
  route_id: I64
  status: I64
  latency_ms: I64

  def initialize(@route_id: I64, @status: I64, @latency_ms: I64)
  end

  def is_alert(slow_ms: I64) -> Bool
    @status >= 500 or @latency_ms >= slow_ms
  end
end

def make_penalty_rule(slow_ms: I64) -> Fn(LogRecord) -> I64
  fn(rec: LogRecord) -> I64 do
    score: I64 = 0
    if rec.latency_ms > slow_ms
      score += rec.latency_ms - slow_ms
    end
    if rec.status >= 500
      score += 100
    elsif rec.status >= 400
      score += 25
    end
    score
  end
end
```

Run Tier 1:

```bash
hlc run examples/memory_tiers/01_stay_on_gc.hln
```

Output:

```text
tier=1 count=6 total_ms=540 avg_ms=90 max_ms=240 alerts=3 penalty=400
```

What allocates here: `str.split` allocates an `Array[String]` and copies each token with `.to_string`, `LogRecord.new` allocates small atomic slab objects, `records.push` grows an `Array[LogRecord]`, `make_penalty_rule` allocates a closure capture environment on the GC heap, and `summary` allocates an interpolated `String`. For a CLI tool or low-volume API endpoint, this code is short, readable, and completely fine.

### Step 2 — Tier 2: Isolate the Hot Path with `@[nogc]` (`examples/memory_tiers/02_hybrid_nogc_hot_loop.hln`)

Now suppose this batch parser runs millions of times per second inside a larger H service. Instead of rewriting the whole application without GC, keep GC `puts` and interpolation in `main()` and draw a `@[nogc]` boundary around `process_batch_nogc`:

1. Change `LogRecord` and `BatchReport` from `class` to value `struct`, using `mut def` on `BatchReport.add_record` and `BatchReport.finalize`.
2. Pass `sample_batch.slice(0, sample_batch.len)` (`Slice[U8]`) instead of calling `str.split`, scanning comma and newline offsets in place with zero string copies.
3. Allocate the parsed record buffer inside `with_arena(512)`. Six `LogRecord` values take `6 * 24 = 144` bytes, which fits inside the 512-byte inline stack block, so the arena performs zero `malloc` and zero `free` calls.
4. Keep the closure ergonomics by passing a non-escaping capturing closure into `score_slice`; inside `@[nogc]`, `hlc` allocates the capture environment on the stack (`alloca`) instead of the GC heap.
5. Return the scalar value struct `BatchReport` out of `with_arena` back to GC `main()`.

```ruby
@[nogc]
def process_batch_nogc(bytes: Slice[U8], slow_ms: I64) -> BatchReport
  max_records = count_lines(bytes)
  if max_records == 0
    return BatchReport.zero()
  end

  # <= 512 bytes starts on the caller's stack frame and skips heap cleanup if unspilled.
  with_arena(512) do |scratch|
    entries = scratch.alloc_slice[LogRecord](max_records)
    # ... zero-copy Slice[U8] line scanning into entries[0..parsed] ...

    return score_slice(entries, parsed, slow_ms, fn(rec: LogRecord) -> I64 do
        score: I64 = 0
        if rec.latency_ms > slow_ms
          score += rec.latency_ms - slow_ms
        end
        if rec.status >= 500
          score += 100
        elsif rec.status >= 400
          score += 25
        end
        score
      end)
  end
  BatchReport.zero()
end
```

Run Tier 2:

```bash
hlc run examples/memory_tiers/02_hybrid_nogc_hot_loop.hln
```

Output:

```text
tier=2 count=6 total_ms=540 avg_ms=90 max_ms=240 alerts=3 penalty=400
```

`main()` still formats the report with `"tier=2 count=#{report.count} ..."`, while the compiler proves that `process_batch_nogc` never touches the collector.

### Step 3 — Tier 3: Whole-Target `--no-gc` (`examples/memory_tiers/03_full_nogc.hln`)

Now suppose this scoring module needs to run in a `--no-gc` binary or shared library with `runtime/hl_gc.hln` removed completely.

What changes from Tier 2 to Tier 3:

1. Remove GC string interpolation in `main()` and print through `extern "C" def printf(fmt: Ptr[U8], ...) -> I32` using a plain `.rodata` format string.
2. When a buffer must outlive a single scratch scope (such as a reusable batch buffer owned by a worker), allocate it with `Heap.alloc_slice[LogRecord](16)` and pair it immediately with `defer Heap.free_slice(records)`.
3. Keep `with_arena(512)` for temporary per-batch scratch data (such as staging per-record penalties).
4. Replace the escaping policy function with an `interface PenaltyPolicy` whose method is marked `@[nogc]`, and pass `&policy` (`Ptr[SlaPolicy]`) for zero-allocation runtime dispatch.

```ruby
interface PenaltyPolicy
  @[nogc]
  def penalty(rec: LogRecord) -> I64
end

@[nogc]
def main() -> I32
  records = Heap.alloc_slice[LogRecord](16)
  defer Heap.free_slice(records)

  bytes = sample_batch.slice(0, sample_batch.len)
  parsed = parse_into_buffer(bytes, records)

  policy = SlaPolicy { slow_ms: 100, err_5xx_penalty: 100, err_4xx_penalty: 25 }
  # Pass &policy (Ptr[SlaPolicy]) for zero-alloc Interface dispatch under --no-gc.
  report = score_with_policy(records, parsed, policy.slow_ms, &policy)

  _ = printf(
    "tier=3 count=%lld total_ms=%lld avg_ms=%lld max_ms=%lld alerts=%lld penalty=%lld\n",
    report.count, report.total_ms, report.avg_ms, report.max_ms, report.alerts, report.penalty
  )
  0
end
```

Compile and run Tier 3, and confirm zero GC symbols are linked:

```bash
hlc --no-gc examples/memory_tiers/03_full_nogc.hln -o /tmp/tier3_demo
/tmp/tier3_demo
nm /tmp/tier3_demo | grep -E 'hl_gc_|libgc' || echo "zero GC symbols"
rm -f /tmp/tier3_demo
```

Output:

```text
tier=3 count=6 total_ms=540 avg_ms=90 max_ms=240 alerts=3 penalty=400
zero GC symbols
```

### Step 4 — Tier 4: Freestanding Core (`examples/memory_tiers/04_freestanding_core.hln`)

Finally, suppose the same parser and scorer must run inside a kernel, embedded device, or host binary that links zero libc and zero H runtime archive.

What changes from Tier 3 to Tier 4:

1. Remove `with_arena`, `Heap.alloc_slice`, `printf`, and `main`. Every buffer is either a fixed stack `StaticArray[LogRecord, 16]` or provided by the caller (`data: Ptr[U8], len: Usize, out: Ptr[BatchReport]`).
2. Add `@[repr(C)]` layouts, bitfield metadata (`RecordFlags`), and compile-time `static_assert` size checks so C/C++/V callers and assembly code see an exact ABI.
3. Mark internal helpers `priv` and export the public C-ABI entry points with `@[export("telemetry_parse_and_score")]` and `@[export("telemetry_self_check")]`.

```ruby
@[repr(C)]
struct RecordFlags
  is_error: U32 : 1
  is_slow: U32 : 1
  route_bits: U32 : 6
  reserved: U32 : 24
end

static_assert(sizeof[RecordFlags]() == 4, "RecordFlags must fit in 4 bytes")
static_assert(sizeof[BatchReport]() == 48, "BatchReport must be 48 bytes")

@[nogc]
@[export("telemetry_parse_and_score")]
def telemetry_parse_and_score(data: Ptr[U8], len: Usize, slow_ms: I64, out: Ptr[BatchReport]) -> I32
  buf = StaticArray[LogRecord, 16].zero()
  # ... parse caller bytes into buf, score via &policy, write out.* ...
  0
end
```

Compile Tier 4 as a standalone object file (optionally generating a matching C11 header) and inspect its symbols:

```bash
hlc -c --freestanding -O2 --emit-c-header /tmp/tier4_core.h \
  examples/memory_tiers/04_freestanding_core.hln -o /tmp/tier4_core.o
nm /tmp/tier4_core.o
rm -f /tmp/tier4_core.h /tmp/tier4_core.o
```

`nm` shows only the defined symbols from the module (`telemetry_parse_and_score`, `telemetry_self_check`, and the struct methods) with zero undefined libc or GC references. Calling `telemetry_self_check()` from a C host returns `0` after confirming `count=6 total_ms=540 avg_ms=90 max_ms=240 alerts=3 penalty=400`.

---

## 4. Compiler Guardrails & How to Read Their Diagnostics

H enforces memory-tier boundaries at compile time in `compiler/typecheck.hln` and `compiler/region.hln`. Knowing the exact diagnostic patterns makes dropping down much faster.

### 4.1 `@[nogc]` Allocation Diagnostics

**String interpolation vs. plain `.rodata` literals**

```ruby
@[nogc]
def bad_interp(x: I64) -> String
  "val=#{x}"
end
```

```text
error: string interpolation allocates on the GC heap and is forbidden in @[nogc]
  = help: mark allocation-free callees '@[nogc]', avoid heap-allocated String formatting in '@[nogc]', or remove '@[nogc]'
```

Fix: Use plain string literals (stored in `.rodata` and valid in `@[nogc]`), write formatted bytes into a caller-supplied or arena `Slice[U8]`, or format via `extern "C"` `snprintf`/`printf` outside `--freestanding`. Plain literals coerce implicitly to `Ptr[U8]` at C call sites.

**`class.new` and `Array[T].new()` / literals**

```ruby
@[nogc]
def bad_array() -> I64
  xs = Array[I64].new()
  xs.len.to_i64
end
```

```text
error: Array[T].new() allocates on the GC heap and is forbidden in @[nogc]
  = help: use stack or manual storage ('struct', 'StaticArray', caller 'Slice', or 'Ptr') inside '@[nogc]', or remove '@[nogc]'
```

Fix: Replace `class` with a value `struct`, and replace `Array[T]` with `StaticArray[T, N]`, `scratch.alloc_slice[T](n)`, `Heap.alloc_slice[T](n)` + `defer Heap.free_slice`, or a caller-provided `Slice[T]`. Note that unannotated `[1, 2, 3]` allocates an `Array`, while `xs: StaticArray[I64, 3] = [1, 2, 3]` stays inline on the stack.

**Value `Interface` boxing — and the `&val` zero-alloc fix**

Converting a value `struct`, `union`, or `enum` directly to an `Interface` allocates a GC box for the fat pointer's `data_ptr`:

```ruby
@[nogc]
def bad_box() -> I64
  it = Item.new(7)
  use_scorer(it)
end
```

```text
error: converting value type 'Item' to interface 'Scorer' allocates a GC box and is forbidden in @[nogc]; pass '&val' for zero-alloc
```

Fix: Pass `&it` (`Ptr[Item]`) instead of `it`. The compiler stores the pointer directly in the interface fat pointer `{ data_ptr, vtable_ptr }` with zero heap allocation, and `mut def` interface methods mutate `it` in place.

**Freestanding libc prohibitions**

Under `--freestanding`, calling `with_arena`, `Heap.alloc`/`Heap.alloc_slice`, or `puts` fails immediately:

```text
error: 'with_arena' requires libc malloc/free and is forbidden in --freestanding mode
```

Fix: Switch to stack `StaticArray`, static globals, or caller-owned `Ptr[T]` / `Slice[T]` buffers.

### 4.2 Lexical `with_arena` Region-Escape Diagnostics

`compiler/region.hln` tracks every handle, pointer, slice, and struct containing pointers derived from a `with_arena` block. It catches dangling references before codegen without requiring lifetime annotations.

**Returning an arena slice or pointer**

```ruby
@[nogc]
def bad_escape() -> Slice[I64]
  with_arena(256) do |scratch|
    sl = scratch.alloc_slice[I64](4)
    return sl
  end
  Heap.alloc_slice[I64](1)
end
```

```text
error: cannot return value allocated in arena 'scratch' outside its 'with_arena' block
  = help: memory from 'with_arena' ends at the block boundary; copy data out (e.g. '.to_string' or caller Slice) or consume it inside the block
```

Fix: Reduce the scratch slice into a scalar or scalar-only value `struct` before returning (as in `02_hybrid_nogc_hot_loop.hln`), have the caller pass in the destination `Slice[T]` or outer `Arena`, or in GC code copy byte slices out via `bytes.to_string`.

**Storing an inner-arena pointer into an outer variable or outer slot**

```ruby
slot: Ptr[I64]? = nil
with_arena(256) do |scratch|
  slot = scratch.alloc[I64]()
end
```

```text
error: value allocated in arena 'scratch' cannot outlive its 'with_arena' block via 'slot'
```

Fix: Allocate from an outer `Arena` that outlives `slot`, or move `slot` inside the `with_arena` block.

**Escaping an arena pointer into a GC `class`, `Array[T]`, global, or `Heap.free`**

```ruby
with_arena(256) do |scratch|
  p = scratch.alloc[I64]()
  return Holder.new(p)
end
```

```text
error: value allocated in arena 'scratch' cannot escape into Holder.new
```

The same check rejects pushing arena pointers into an `Array[T]`, assigning them to module globals, capturing them in escaping closures, or passing them to `Heap.free` / `Heap.free_slice` (since arena memory is freed automatically at block exit).

Fix: Copy plain data values into the GC object or caller buffer instead of storing pointers to arena memory.

### 4.3 Large Value-Struct Pitfalls

Value `struct`s are copied by value on assignment and non-`mut` calls. For small structs (like `Vec2`, `LogRecord`, or `BatchReport`), copying in registers is faster than pointer chasing. For large structs (for example, a struct embedding a `StaticArray[U8, 4096]`), passing by value copies kilobytes onto the stack at every call site.

Avoid accidental large copies:

- Use `mut def` for methods that update the struct in place; `mut def` passes `self` as a hidden `Ptr[Self]` rather than copying the struct.
- Pass `Ptr[BigState]` (via `&state`) to helper functions that only read or update fields of a large struct.
- Keep hot loop data compact or split cold metadata into a separate struct so the hot struct fits cleanly in cache lines.

### 4.4 Declaring Memory Requirements in `h.toml`

Projects and libraries can declare their target memory mode and constraints in `h.toml` so builds and dependency checks stay consistent across the module graph.

**Build flags** (`nogc` and `freestanding`)

In `h.toml` (top-level or inside `[build]`):

```toml
[package]
name = "telemetry_core"
version = "0.1.0"
entry = "src/lib.hln"
nogc = true
# freestanding = true   # implies nogc = true and omits libc/CRT
```

**Memory model shorthand and `[memory]` section**

Libraries can also declare their memory contract explicitly using either the shorthand:

```toml
memory = "nogc"         # "gc" | "nogc" | "freestanding"
```

or the structured `[memory]` section when documenting and checking finer-grained requirements:

```toml
[memory]
model = "nogc"          # "gc" | "nogc" | "freestanding"
gc = "forbidden"        # "required" | "optional" | "forbidden"
arena = true            # true | false
heap = true             # true | false
max_stack_bytes = 65536
```

`[memory]` also accepts `min_heap_bytes` for libraries with a minimum heap requirement. Contradictory combinations (such as `model = "freestanding"` with `gc = "required"`, `arena = true`, or `heap = true`, or `model = "nogc"` with `gc = "required"`) are rejected when loading `h.toml`.

**Checking dependency compatibility with `hlpkg`**

Before pulling a dependency into a `--no-gc` or `--freestanding` target, inspect and verify the dependency graph's declared memory contracts with `hlpkg`:

```bash
# Audit declared memory models across the package and its dependencies
hlpkg memory
hlpkg memory --strict-memory

# Verify h.lock checksums, cache markers, and dependency memory compatibility offline
hlpkg verify
hlpkg verify --strict-memory
```

Compatibility rules checked by `hlpkg memory` and `hlpkg verify`:

- A `gc` consumer accepts `gc`, `nogc`, and `freestanding` dependencies (unless the consumer sets `arena = false` or `heap = false` and a dependency requires `arena = true` or `heap = true`).
- A `nogc` consumer rejects dependencies that require `gc` (`model = "gc"` or `gc = "required"`), while accepting `nogc`, `freestanding`, and `gc = "optional"` packages.
- A `freestanding` consumer rejects dependencies declaring `gc`, `nogc`, `arena = true`, or `heap = true`.
- If the consumer sets `max_stack_bytes`, any dependency declaring a larger `max_stack_bytes` fails compatibility verification.
- Passing `--strict-memory` (or `--strict` on `hlpkg memory`) requires every dependency of a `nogc` or `freestanding` project to declare an explicit compatible memory model in its own `h.toml`.

---

## 5. Practical Hybrid Workflow: Measure, Inspect, and Isolate One Hot Loop

In day-to-day **H** development, you rarely rewrite an entire application without the collector. Instead, measure where allocations happen, inspect candidate functions in your editor with `hl-lsp`, and move only the inner loop behind `@[nogc]` and `with_arena`.

### 5.1 Runtime Memory Attribution (`--mem-profile`, `HL_MEM_PROFILE=1`, and `std/mem_profile`)

Before changing any data structures, measure how many bytes land on the GC heap versus arenas and manual `Heap` allocations:

```bash
# Enable memory attribution counters at compile time
hlc --mem-profile app.hln -o /tmp/app && /tmp/app

# Or enable attribution at runtime on a normal build via environment variable
HL_MEM_PROFILE=1 hlc run app.hln
```

To measure a specific function or request loop inside code, import `std/mem_profile`. Its core `snapshot`, `diff`, `reset`, and fixed-buffer formatting calls are `@[nogc]` and work in both default GC builds and `--no-gc` binaries:

```ruby
import mem_profile

mem_profile.set_enabled(true)
before = mem_profile.snapshot()
run_workload()
after = mem_profile.snapshot()

delta = mem_profile.diff(before, after)
puts(mem_profile.format_delta(delta))
```

`MemStats` and `MemDelta` break down `gc_alloc_bytes`, `gc_collections`, `gc_pause_ns_total`, `gc_pause_ns_max`, `arena_alloc_bytes`, `arena_blocks_created`, `heap_alloc_bytes`, and live `Heap` allocation counts so you can confirm that a newly marked `@[nogc]` loop drops `gc_bytes` to `0`.

### 5.2 Editor Feedback with `hl-lsp` (`@[nogc]` Hover & Quick-Fix Code Actions)

`hl-lsp` runs the `hlc` type and region checker directly on open buffers to expose memory behavior in the editor:

- **Function and method hover (`textDocument/hover`):**
  - On functions already marked `@[nogc]` (or `extern` declarations), hover displays `Memory: @[nogc]` and summarizes the body's static allocation strategy: `Stack-only (zero dynamic allocation)`, `Scoped Arena (with_arena / Arena)`, `Manual Heap (Heap.alloc*)`, or `Arena + Manual Heap`.
  - On unmarked functions that perform zero GC allocations and only call `@[nogc]` or `extern` callees, hover displays `Memory: GC-allowed (eligible for @[nogc], 0 GC allocations)` along with the detected strategy and notes that the quick-fix action is available.
  - On functions that use the collector, hover displays `Memory: GC-managed` and lists the concrete allocation reasons and line numbers (such as `string interpolation`, `array literal`, `class instantiation`, or `calls non-@[nogc] function '...'`).
- **Type, aggregate, parameter, and local hover:** Hovering `class`, `struct`, `union`, `enum`, `Array`, `StaticArray`, `Slice`, `String`, `Arena`, `Ptr`, `Simd`, or local/parameter bindings adds an `Allocation:` line describing how the value is stored and whether it is safe in `@[nogc]` and `--freestanding` code.
- **`"Add @[nogc] attribute"` quick-fix (`textDocument/codeAction`):**
  - When the cursor is on a GC-free `def` or `mut def` (excluding `class` `initialize` constructors, `interface` signatures, and `extern` declarations), `hl-lsp` offers `"Add @[nogc] attribute"` and inserts `@[nogc]` above the declaration with matching indentation.
  - When an `@[nogc]` function calls a non-`@[nogc]` helper in the same file that is itself transitively GC-free, invoking code actions on the call site offers `"Add @[nogc] attribute to '<helper>'"`.

### 5.3 Runnable Hybrid Cookbook (`examples/hybrid/`)

Alongside the four-tier comparison in `examples/memory_tiers/`, [`examples/hybrid/`](../examples/hybrid/README.md) provides three self-contained hybrid applications showing the "high-level GC shell + one `@[nogc]` arena hot path" architecture:

1. `examples/hybrid/01_log_analytics_arena.hln`: High-level GC reporting shell (`class ServiceSummary`, `Array`, formatted table output) paired with a 20,000-record telemetry parser and aggregator running in 256-record `with_arena(8192)` windows with zero GC churn.
2. `examples/hybrid/02_http_frame_parser_hybrid.hln`: GC route dispatcher and response renderer paired with an `@[nogc]` + `with_arena(512)` HTTP request-line, query-parameter, and header parser that keeps scratch `KvSpan` tables on the stack and promotes only matched route fields to GC `String` values.
3. `examples/hybrid/03_game_frame_arena_scratch.hln`: GC scene and emitter loader (`class WorldSpec`, `Array[EmitterConfig]`) paired with a 60-tick `@[nogc]` simulation over persistent `Heap.alloc_slice` Structure-of-Arrays particle buffers and per-tick `with_arena(4096)` CSR spatial-grid scratch slices.

Run all three directly with `hlc`:

```bash
hlc run examples/hybrid/01_log_analytics_arena.hln
hlc run examples/hybrid/02_http_frame_parser_hybrid.hln
hlc run examples/hybrid/03_game_frame_arena_scratch.hln
```

---

## 6. Hybrid and `@[nogc]` Standard Library Modules

When writing `@[nogc]`, `--no-gc`, or `--freestanding` code, use these zero-GC standard library modules instead of GC-allocating `Array[T]`, `std/map`, `std/str`, or `std/json` helpers:

| Module | Tier Compatibility | Key Types and Functions |
| :--- | :--- | :--- |
| `std/mem_profile` | Tier 1, Tier 2, Tier 3 | `MemStats`, `MemDelta`, `snapshot()`, `diff()`, `reset()`, `set_enabled()`, `dump_stderr()`, `format_summary_buf()`, `format_delta_buf()` |
| `std/arena_util` | Tier 1..3 (`FixedBuf` also Tier 4) | `FixedBuf`, `ArenaBuf`, `HeapRingArena`, `PingPongScratch`, `copy_to_arena()`, `copy_str_to_arena()`, `arena_concat()`, `arena_join()`, `promote_to_gc_string()`, `promote_to_gc_array()` |
| `std/nogc_collections` | Tier 1..3 (slice algorithms also Tier 4) | `RawVec[T]`, `ArenaVec[T]`, `RingDeque[T]`, `U64Map[V]`, `ArenaU64Map[V]`, `BytesMap[V]`, `BinaryHeap[T]`, comparator and slice helpers |

> For zero-GC file I/O, IPv4 sockets, and arena/zero-copy protocol parsers (`io_nogc`, `parse_nogc`), see the `hl_nogc_io` package in `hlangdev/hllibs`.
>
> **Important GC root note:** Backing buffers inside `RawVec[T]`, `RingDeque[T]`, `U64Map[V]`, `BytesMap[V]`, and `Heap.alloc_slice` live outside the garbage collector's root set. Store only scalar types, POD value `struct`/`enum` types, or manually managed pointers in those containers; use GC-managed `Array[T]` or `std/map` whenever elements hold GC `String`, `class`, or `Array` references.

---

## 7. Checklist Before Dropping Down

Run through this short list before removing the GC from a module or project:

1. **Measure first.** Run with `HL_MEM_PROFILE=1` (or `hlc --mem-profile` and `std/mem_profile`) to measure actual GC allocation bytes and pause time before rewriting working Tier 1 code.
2. **Switch POD types to `struct` before dropping tiers.** Replacing small `class` types with value `struct`s often eliminates most GC pressure while keeping Tier 1 ergonomics everywhere else.
3. **Draw a `@[nogc]` boundary before flipping `--no-gc`.** Start at Tier 2 by using `hl-lsp` hover and the `"Add @[nogc] attribute"` quick-fix on hot functions. Keep CLI parsing, config loading, and error formatting on GC unless the entire target must be collector-free.
4. **Keep public APIs slice-oriented.** Accept `Slice[T]` (and write into caller-supplied `Slice[T]` or `Ptr[Out]`) instead of requiring `Array[T]`. That lets Tier 1 callers pass `arr.as_slice`, Tier 2/3 callers pass arena or `Heap` slices, and Tier 4 callers pass `StaticArray.as_slice` without changing the function signature.
5. **Size `with_arena` intentionally.** Use `with_arena(512)` when scratch data usually fits within 512 bytes so common calls stay strictly on the stack with zero `malloc`/`free` calls.
6. **Verify exported binaries and objects.** For `--no-gc` libraries, check with `nm` that no `hl_gc_*` symbols are referenced. For `--freestanding` objects, check `nm -u` for unexpected undefined libc symbols and verify C-ABI structs with `static_assert` and `--emit-c-header`.

---

Related: [Memory Model](Memory-Model.md) | [Language Guide](Language-Guide.md) | [Foreign Interop](Foreign-Interop.md)
