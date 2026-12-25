# Language Guide

**H** combines Ruby-style block syntax (`def ... end`, `do |x| ... end`) and dot-chaining with static typing, compile-time nil safety, range/collection `for .. in` loops, operator overloading, default parameter values, and ahead-of-time compilation to native code via LLVM (or C via `--backend c` for the bootstrap subset plus `for ... in` loops, `StaticArray[T, N]`, tagged-union payload enums such as `Result[T, E]`, and postfix `?` propagation).

> **Frozen at `0.5.0`:** As of H `0.5.0`, language features, syntax, and grammar are frozen. Further updates will focus on bug fixes.

---

## 1. Lexical Structure & Casing Rules

### Mandatory Identifier Casing

H enforces a strict lexical distinction between types and values:

- **Types** (`struct`, `class`, `enum`, `interface`, built-ins, and generic type parameters) **must** begin with an ASCII uppercase letter (`[A-Z][A-Za-z0-9_]*`): `I64`, `String`, `Vec2`, `Result`, `T`.
- **Functions, methods, variables, constants, parameters, enum variants, and fields** **must** begin with an ASCII lowercase letter or underscore (`[a-z_][A-Za-z0-9_]*`): `main`, `max_items`, `dot`, `@x`, `_unused`.

Because no value or constant ever starts with an uppercase letter, `[...]` is unambiguous with single-token lookahead:

| Context | Example | Meaning |
| :--- | :--- | :--- |
| Type position (after `:`, `->`, or `TypeIdent`) | `Array[I64]`, `StaticArray[U8, 32]`, `Ptr[Void]` | Generic type-argument list |
| Postfix expression followed by `[TypeIdent...]` | `arena.alloc[Packet]()`, `identity[I64](42)` | Generic call type arguments (must be followed by `(...)`) |
| Postfix expression followed by lowercase/literal | `arr[0]`, `arr[i]`, `tbl["key"]` | Element or overloaded index expression |
| Primary expression | `[1, 2, 3]` | Array literal (`Array[T]`, or `StaticArray[T, N]` when typed) |

### Attributes vs. Instance Fields

- **Attributes** use `@[...]`: `@[nogc]`, `@[repr(C)]`.
- **Instance fields** inside `struct` or `class` methods use `@` followed immediately by a lowercase identifier: `@x`, `@score`.

### Comments, Blocks & Line Continuation

- `#` starts a single-line comment.
- Compound blocks terminate with `end`: `def ... end`, `mut def ... end`, `struct ... end`, `class ... end`, `enum ... end`, `interface ... end`, `if ... elsif ... else ... end`, `unless ... end`, `while ... end`, `for ... in ... end`, `match ... when ... else ... end`, `do |...| ... end`.
- **Implicit return:** The final expression in a non-`Void` function, method, or `match` arm is returned automatically. Explicit early exit uses `return` (or `return expr`).
- **Multi-line chaining:** If the next non-blank, non-comment line begins with `.` (not `..`) or `&.`: the lexer elides the newline so method/UFCS chains span multiple lines cleanly.
- **Explicit line continuation:** A trailing `\` joins non-dot lines:

```ruby
is_valid = score > high_score \
  and lives_left > 0
```

### Literals

- **Integers:** Decimal (`42`, `1_000_000`, up to `18446744073709551615` for `U64`/`Usize`) and hexadecimal (`0xFF`, `0x10_20`, up to `0xFFFFFFFFFFFFFFFF`). Unannotated integer literals default to `I64`, and adapt automatically to the expected integer type in typed bindings, parameters, returns, ranges, and comparisons.
- **Floats:** Decimal with fractional part (`3.14`, `1_000.5`). Default to `F64` and adapt to `F32` when expected.
- **Characters:** Single-quoted ASCII byte literals (`'a'`, `'\n'`, `'\0'`, `'\\'`, `'\''`) producing `U8`.
- **Strings & UTF-16:**
  - Plain literals (`"hello\n"`) contain no `#{...}` interpolation, live in `.rodata`, are valid inside `@[nogc]`, and coerce implicitly to `Ptr[U8]` for C APIs.
  - Interpolated strings (`"x=#{x}, ok=#{flag}"`) evaluate embedded expressions and allocate a GC-managed `String`. Supported escape sequences: `\n`, `\t`, `\r`, `\\`, `\"`, `\'`, `\0`, `\#`.
  - `utf16("literal")` produces a compile-time NUL-terminated UTF-16LE `Slice[U16]` (or `Ptr[U16]` when expected by type) in `.rodata` and is valid inside `@[nogc]` and `const` globals.

---

## 2. Built-in Types & Numeric Conversions

| Category | Types | Notes |
| :--- | :--- | :--- |
| Signed integers | `I8`, `I16`, `I32`, `I64`, `Isize` | Two's complement (`Isize` is pointer-width: 64-bit or 32-bit depending on target) |
| Unsigned integers | `U8`, `U16`, `U32`, `U64`, `Usize` | `Usize` is pointer-width (`64`-bit on `x86_64`/`aarch64`, `32`-bit on `arm`/`x86`) |
| Floating point | `F32`, `F64` | IEEE-754 single and double precision |
| Boolean & Void | `Bool`, `Void` | `true`, `false` |
| Text | `String` | Immutable 16-byte `{ ptr, len }` NUL-terminated view |
| Collections | `Array[T]`, `Slice[T]`, `StaticArray[T, N]` | `Array[T]` is GC-backed; `Slice[T]` is `{ ptr, len }`; `StaticArray[T, N]` is inline unboxed |
| SIMD vectors | `Simd[T, N]` | Built-in `<N x T>` vector (`Bool`, integers, `F32`, `F64`; power-of-two `1 <= N <= 64`; LLVM backend, `@[nogc]`/`--freestanding` safe) |
| Pointers & Allocators | `Ptr[T]`, `Arena` | Non-nullable by default (`Ptr[T]?` for nullable pointers) |
| Function types | `Fn(A, B) -> R`, `@[nogc] Fn(A, B) -> R`, `@[nogc] Fn(A, ...) -> R` | Fat closure `{ fn_ptr, env_ptr }` vs raw C function pointer (optionally variadic with at least one fixed parameter) |
| Variadic cursor | `VaList` | Opaque C-ABI variadic argument list initialized via `VaList.zero()` |
| Nullable | `T?` | Wraps any type `T`; only `T?` accepts `nil` |

H does not perform silent lossy numeric conversions. Use explicit cast methods on any numeric value:

- Signed: `.to_i8`, `.to_i16`, `.to_i32`, `.to_i64`, `.to_isize`
- Unsigned: `.to_u8`, `.to_u16`, `.to_u32`, `.to_u64`, `.to_usize`
- Floating-point: `.to_f32`, `.to_f64`

### Primitive Bit & Float Math Intrinsics

Integer and floating-point primitives expose `@[nogc]` built-in methods (parentheses are optional on zero-argument methods):

- **Integers** (`I8..I64`, `U8..U64`, `Isize`, `Usize`): `.clz()`, `.ctz()`, `.popcount()`, `.bswap()`, `.bit_reverse()`, `.rotl(n)`, `.rotr(n)` (where `n` is an integer shift amount). `0.clz()` and `0.ctz()` return the receiver's bit width, and `.bswap()` on `I8`/`U8` returns the input unchanged.
- **Floats** (`F32`, `F64`): `.sqrt()`, `.fabs()`, `.abs()`, `.floor()`, `.ceil()`, `.trunc()`, `.round()`, `.copysign(s)`, `.min(b)`, `.max(b)`.
- **Freestanding lowering:** In LLVM builds, `.floor()`, `.ceil()`, `.trunc()`, and `.round()` emit LLVM hardware intrinsics on `aarch64` and SSE4.1+ `x86_64` CPUs (`--cpu` matching `v2`/`v3`/`v4`/`sse4`/`avx`/modern microarchitectures), and lower inline via IEEE-754 bit manipulation with zero `libm` calls on baseline `x86_64`, `i686`, and `arm`. `.min()` and `.max()` lower inline via `fcmp` and `select` on 32-bit `x86`. Under `--backend c`, integer bit methods emit `static inline` helpers and non-freestanding float methods emit `<math.h>` calls (float intrinsics are not emitted under `--backend c --freestanding`).

### Built-in `Simd[T, N]` Vectors

`Simd[T, N]` is a first-class fixed-width vector value type lowered to LLVM `<N x T>` (`Bool`, `I8..I64`, `Isize`, `U8..U64`, `Usize`, `F32`, `F64`, with a compile-time power-of-two lane count `1 <= N <= 64`). It is allocation-free (`@[nogc]` and `--freestanding` safe) on the LLVM backend and rejected with a clear diagnostic by `--backend c`:

```ruby
@[nogc]
def dot4(a_ptr: Ptr[F32], b_ptr: Ptr[F32]) -> F32
  a = Simd[F32, 4].load(a_ptr)
  b = Simd[F32, 4].load(b_ptr)
  (a * b).reduce_add()
end
```

- **Constructors & loads/stores:** `.zero()`, `.splat(x)`, `.new(v0, ...)`, `.load(ptr)`, `.load_aligned(ptr)` (numeric/scalar elements; `Simd[Bool, N]` does not load/store directly), `.store(ptr)`, `.store_aligned(ptr)`, and `.to_array() -> StaticArray[T, N]`.
- **Elementwise ops & lane access:** Indexing (`v[i]`, `v[i] = x`), `.len`, unary `-`/`~`/`!`, binary `+`, `-`, `*`, `/`, `%`, `&`, `|`, `^`, `<<`, `>>`, and comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`) returning `Simd[Bool, N]`.
- **Reductions, math & shuffles:** `.reduce_add()`, `.reduce_mul()`, `.reduce_min()`, `.reduce_max()`, `.reduce_and()`, `.reduce_or()`, `.reduce_xor()`, `.any()`, `.all()`, `.bitmask()`, `.min(other)`, `.max(other)`, `.abs()`, `.sqrt()`, `.fma(b, c)`, `.select(t, f)` on `Simd[Bool, N]`, 1- or 2-vector `.shuffle(idx...)` with compile-time constant lane indices, `.cast[U]()`, and equal-bit-width `bitcast`.

### Type Aliases (`type Name = Target`)

Top-level `type` aliases give a PascalCase name (with optional generic type parameters and interface bounds) to an existing type, supporting `priv`, `@[cfg(...)]`, constructors (`.new`, `.zero()`, `{ ... }`), `enum` pattern matching, and `interface` targets:

```ruby
type Word = U64
type IntResult = Result[I64, String]
type Pair[T] = GenPair[Word, T]
priv type SecretKey = Ptr[U8]
```

Aliases resolve transparently during typechecking, reject cycles (such as `type A = B; type B = A`) and built-in shadowing at compile time, and use contextual parsing so lowercase identifiers named `type` remain valid.

---

## 3. Bindings, Globals & Operators

### Local Variables & Constants

Local variables are mutable by default; `const` creates an immutable binding that rejects reassignment and `mut def` method calls:

```ruby
count = 0          # inferred I64, mutable
count += 1

limit: Usize = 64  # explicit type annotation
const max_retries = 3
```

Assigning to `_` explicitly discards an expression result (`_ = fs.remove(path)`).

### Module-Level Globals

Mutable top-level globals require an explicit type annotation and initializer, while `const` infers its type from the initializer when omitted:

```ruby
g_counter: I64 = 0
const max_items = 64
```

### Operators

| Group | Operators |
| :--- | :--- |
| Arithmetic | `+`, `-`, `*`, `/`, `%`, unary `-` |
| Compound assignment | `+=`, `-=`, `*=`, `/=`, `%=`, `&=`, `\|=`, `^=`, `<<=`, `>>=` |
| Bitwise | `&`, `\|`, `^`, `~`, `<<`, `>>` |
| Comparison | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Logical (short-circuiting, strict `Bool`) | `and` / `&&`, `or` / `\|\|`, `!` / `not` |
| Ranges (in `for ... in`) | `..` (exclusive upper bound), `..=` (inclusive upper bound) |
| Nil handling & propagation | `??` (nil-coalescing), `&.` (safe navigation), `?` (postfix try/unwrap) |
| Pointer dereference & function ref | `.*` (explicit deref), `&fn_name` (function value) |

---

## 4. Control Flow, `for ... in` Loops & Ranges

### Conditionals & `while`

```ruby
if score >= 90
  puts("A")
elsif score >= 80
  puts("B")
else
  puts("C")
end

unless ready
  return 1
end

i = 0
while i < 10
  i += 1
  if i == 3
    next
  elsif i == 7
    break
  end
end
```

`if`, `elsif`, `unless`, and `while` conditions **must** have non-nullable type `Bool`.

### `for ... in` Ranges & Collections

`for ... in` lowers directly to an indexed loop with zero heap allocation (`@[nogc]`-safe) and supports `break`, `next`, `defer`, and `_` when the loop variable is unused:

```ruby
# Exclusive range: 0, 1, 2, 3, 4
for i in 0..5
  puts("#{i}")
end

# Inclusive range: 1, 2, 4, 5 (plain literal 0/1 adapts to the opposite bound's integer type)
for i in 1..=5
  if i == 3
    next
  end
  total += i
end

# Discard loop counter
for _ in 0..steps
  step()
end

# Iterate collections directly (Array[T], Slice[T], StaticArray[T, N] -> T; String -> U8)
for item in [2, 4, 6, 8]
  sum += item
end

for ch in "hello"
  if ch == 'l'
    count += 1
  end
end
```

When one bound of a range is a plain integer literal (e.g., `for i in 0..arr.len`), it adapts automatically to the other bound's integer type (`Usize` in this example).

---

## 5. Nil Safety, `Bool?` Rule & Flow Narrowing

### Non-Nullable by Default

A plain type `T` can never hold `nil`. To permit absence, write `T?`:

```ruby
def find_even_above(limit: I64) -> I64?
  for i in 1..=limit
    if i % 2 == 0 and i > 6
      return i
    end
  end
  nil
end
```

Comparing a non-nullable value to `nil` is a compile-time error, as is accessing `.field` or `.method` directly on `T?` without unwrapping or using `&.`.

### Nil-Coalescing (`??`) & the `Bool?` Rule

`expr ?? fallback` unwraps `expr: T?` to `T` strictly when `expr != nil`. Only `nil` evaluates `fallback` (short-circuiting):

```ruby
flag: Bool? = false
resolved = flag ?? true        # evaluates to false (flag is not nil)
missing: Bool? = nil
defaulted = missing ?? true    # evaluates to true
```

Boolean operators (`and`, `&&`, `or`, `||`, `!`, `not`) and branch conditions (`if`, `unless`, `while`) reject `Bool?` at compile time. Explicitly resolve the nullability instead:

```ruby
if flag == true
  puts("explicitly true")
end

if (flag ?? false) or fallback_ready
  puts("active")
end
```

### Safe Navigation (`&.`)

`recv&.member` evaluates `member` (field read, method call, or UFCS chain) only when `recv != nil`, returning `U?` (or `Void` for `Void` methods) and `nil` otherwise:

```ruby
active&.add_score(15)
mentor_name = active
  &.mentor
  &.name ?? "no-mentor"
```

### Flow-Sensitive Narrowing

The compiler automatically narrows local variables from `T?` to `T` across:

1. **Positive/negative branches:**
   ```ruby
   if user != nil
     puts(user.name)   # user narrowed to User
   end

   if user == nil
     puts("missing")
   else
     puts(user.name)   # user narrowed to User in else branch
   end
   ```
2. **Negation & `unless`:** `unless x == nil` narrows `x` to `T`.
3. **Compound `and` / `or` conditions:**
   ```ruby
   if a != nil and b != nil
     sum = a + b       # both a and b narrowed to I64
   end

   if a != nil and a.len > 0
     puts(a)           # RHS of `and` sees a narrowed to String
   end

   if a == nil or a.len == 0
     return
   end
   ```
4. **`while x != nil` loops:** `x` is narrowed to `T` inside the loop body.
5. **Post-early-exit narrowing:** When one branch of an `if` terminates (`return`, `break`, `next`), the opposite narrowing persists for the remainder of the enclosing block:
   ```ruby
   def narrow_early(a: I64?, b: I64?) -> I64
     if a == nil or b == nil
       return -1
     end
     a + b   # both a and b are narrowed to I64 here
   end
   ```

---

## 6. Structs, Classes, Operator Overloading & Default Parameters

### Structs & Classes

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

class Player
  name: String
  score: I64
  mentor: Player?

  def initialize(@name: String, @score: I64)
    @mentor = nil
  end

  def add_score(points: I64) -> Void
    @score += points
  end
end
```

- **Construction:** `Vec2.new(3.0, 4.0)` constructs a `struct` directly from its fields in declaration order, `Vec2.zero()` zero-initializes it, and `Player.new("Lin", 100)` allocates a `class` on the GC heap and runs `initialize(...)` if defined (otherwise initializes fields positionally).
- **Named and partial `struct` / `union` literals (`Type { field: val, ... }`):** Value `struct` and `union` types also support brace initialization in arbitrary field order (`Vec2 { y: 4.0, x: 3.0 }`), partial field lists (`Vec2 { x: 3.0 }`), and empty literals (`Vec2 {}`), zero-initializing any omitted fields. Duplicate or unknown fields are compile-time errors, `union` literals may specify at most one field, and `{ ... }` is rejected on `class` types. Module-level `const` globals fold struct literals (including padded/aligned structs, nested structs, and `StaticArray` fields) and empty `Union {}` literals at compile time; non-zero union `const` globals fall back to runtime global initialization.
- **`@field` shorthand:** Parameters prefixed with `@` (such as `@name: String`) automatically assign directly to the corresponding instance field before the method body runs. This shorthand is valid on `class` methods (including `initialize`) and `mut def` methods of value `struct`s, and is rejected on free functions and non-`mut` `struct` methods.
- **Mutation rules:** `struct` methods cannot assign to `@field` unless declared `mut def` (including `mut def []=`). `class` methods receive a GC reference pointer and may mutate fields directly. See [Memory Model](Memory-Model.md) for ABI details.

### Operator Overloading

Both `struct` and `class` types (and `interface` signatures) can overload arithmetic, bitwise, shift, unary, comparison, and indexing operators as methods (and annotate them `@[nogc]` for zero-allocation math; compound assignments like `+=` and `&=` dispatch through the matching binary operator):

| Syntax | Overloadable Operators |
| :--- | :--- |
| Unary | `def -()` (negation, 0 parameters), `def ~()` (bitwise NOT, 0 parameters) |
| Binary arithmetic | `def +(rhs)`, `def -(rhs)` (1 parameter), `def *(rhs)`, `def /(rhs)`, `def %(rhs)` |
| Binary bitwise & shift | `def &(rhs)`, `def \|(rhs)`, `def ^(rhs)`, `def <<(shift)`, `def >>(shift)` |
| Equality | `def ==(rhs) -> Bool` (`!=` is derived automatically by negating `==`, or may be defined explicitly as `def !=(rhs) -> Bool`) |
| Ordering | `def <(rhs) -> Bool`, `def <=(rhs) -> Bool`, `def >(rhs) -> Bool`, `def >=(rhs) -> Bool` |
| Indexing | `def [](key) -> V`, `mut def []=(key, val) -> Void` (or `def []=(key, val)` on `class`) |

On value `struct`s, `mut def` is allowed only on `[]=` and rejected on unary/binary operator methods.

Example with an unboxed `@[nogc]` vector and a string-indexed `class`:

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
  def *(s: F64) -> Vec3
    Vec3.new(@x * s, @y * s, @z * s)
  end

  @[nogc]
  def ==(o: Vec3) -> Bool
    @x == o.x and @y == o.y and @z == o.z
  end
end

class Table
  keys: Array[String]
  vals: Array[I64]

  def initialize(seed_k: String = "k0", seed_v: I64 = 7)
    @keys = [seed_k]
    @vals = [seed_v]
  end

  def [](key: String) -> I64
    for i in 0..@keys.len
      if @keys[i] == key
        return @vals[i]
      end
    end
    -1
  end

  def []=(key: String, val: I64) -> Void
    for i in 0..@keys.len
      if @keys[i] == key
        @vals[i] = val
        return
      end
    end
    @keys.push(key)
    @vals.push(val)
  end
end

t = Table.new()
t["x"] = 99
v = t["x"]         # 99
```

### Default Parameter Values

Functions, methods, and `initialize` constructors accept default expressions on trailing parameters. Omitted trailing arguments are filled in at call sites during type checking and code generation:

```ruby
def connect(host: String = "127.0.0.1", port: U16 = 8080) -> String
  "#{host}:#{port}"
end

a = connect()                        # "127.0.0.1:8080"
b = connect("example.com")           # "example.com:8080"
c = connect("example.com", 9000)     # "example.com:9000"
```

---

## 7. UFCS Dot-Chaining, `&fn`, `do` Blocks & Closures

### Uniform Function Call Syntax (UFCS)

Any expression `recv.name(args...)` resolves in strict precedence order:

1. Built-in members on primitives, `String`, `Array`, `Slice`, `StaticArray`, `Ptr`, and `Arena`.
2. Direct fields and member methods on `recv`'s `struct` or `class` (member methods always shadow free functions).
3. Top-level free functions `def name(first: T, ...)` (concrete or generic) visible in the current module or its imports. If multiple imported modules define `name`, the call is an ambiguity error and must be qualified as `alias.name(recv, ...)`.

Chained calls with zero extra arguments may omit parentheses:

```ruby
def double(n: I64) -> I64
  n * 2
end

def add_offset(n: I64, offset: I64) -> I64
  n + offset
end

total = 10
  .double
  .add_offset(5)
```

### Function Values (`&fn`) & Indirect Calls

Prefix `&` produces a first-class function value without invoking the function (`&double` or `&mod_alias.fn_name`). Local `Fn` variables always require `(...)` to call, so referencing `op` by name never triggers an accidental call:

```ruby
def apply_twice(n: I64, op: Fn(I64) -> I64) -> I64
  op(op(n))
end

res = apply_twice(10, &double)
```

Arbitrary expressions evaluating to a function or closure type `Fn(...) -> R` (including `@[nogc]` and variadic `@[nogc] Fn(fixed..., ...) -> R` function pointers) can be called directly with `(args...)`, such as `ops[i](11, 22)`, `get_handler()(x)`, or `(&double)(5)`.

Taking `&` of a `@[nogc]` function produces type `@[nogc] Fn(...) -> R` (a raw C-ABI function pointer), which coerces automatically to a general `Fn(...) -> R` when passed to a higher-order function.

Prefix `&` also takes the typed `Ptr[T]` address of addressable lvalues (`&local_var`, `&global_var`, `&arr[i]`, `&rec.field`). Taking `&` of an rvalue temporary is rejected at compile time.

### Zero-Overhead `do` Blocks & `yield`

Non-escaping `do |...| ... end` blocks are inlined at compile time with zero heap allocation and work inside `@[nogc]` functions:

- **Built-in iterators:** `n.times do |i| ... end` on integers; `xs.each do |v| ... end` and `xs.each_with_index do |v, i| ... end` on `Array[T]`, `Slice[T]`, and `StaticArray[T, N]`.
- **User-defined `yield` functions:** Any function or method whose body contains `yield(...)` is compile-time inlined into each call site:

```ruby
@[nogc]
def repeat_scaled(base: I64) -> Void
  yield(base)
  yield(base * 2)
  yield(base * 3)
end

sum = 0
repeat_scaled(10) do |x|
  sum += x
end
```

Functions using `yield` cannot be referenced with `&fn_name`, and uncalled `yield` functions/methods are still typechecked.

### First-Class Closures (`fn(...) -> R do ... end`)

```ruby
# Stateless closure: compiles to a raw function pointer, legal in @[nogc]
sq = fn(x: I64) -> I64 do x * x end

# Capturing closure: captures `offset` by value into a GC-allocated environment
def make_adder(offset: I64) -> Fn(I64) -> I64
  fn(x: I64) -> I64 do
    x + offset
  end
end
```

Stateless closures whose body performs no GC operations automatically have type `@[nogc] Fn(...) -> R` and require zero heap allocation. Outside `@[nogc]` functions, capturing closures allocate their environment with the H collector. Inside `@[nogc]` functions and `--no-gc` builds (including `--freestanding`), capturing `fn(...) -> R do ... end` closures stack-allocate their capture environment (`alloca`) when non-escaping (checked by `compiler/region.hln` so they cannot return, enter globals/heap objects, or outlive loops/outer scopes), while passing a closure or `&fn` into a `@[nogc]` `Fn` parameter enforces allocation-free bodies at the call site. `@[nogc] fn(...)` explicitly forbids any variable capture so it keeps the 8-byte C function pointer ABI.

---

## 8. Payload `enum`s, `@[repr(...)]` Enums & Exhaustive `match`

Enums support both C-ABI integer-backed discriminants and algebraic sum types with per-variant typed payloads:

```ruby
enum Color
  red
  green
  blue
end

@[repr(U32)]
enum Status
  ok = 0
  busy = 0x10
  err_io = 0x80000005
end

enum Token
  eof
  ident(String)
  int_lit(I64)
  op(U8)
end
```

- **Payloadless integer-backed enums (`@[repr(...)]`):** Attach `@[repr(U8 | I8 | U16 | I16 | U32 | I32 | U64 | I64 | Usize | Isize)]` to control the exact C-ABI backing integer width and signedness, assign explicit integer discriminants (`variant = value`), convert integers with `Status.from_raw(raw_val)`, and cast back with `.to_u32` / `.to_i64` / etc.
- **Construction:** Construct variants with `EnumName.variant` or `EnumName.variant(args...)`.

`match` works as either a statement or a value-producing expression:

```ruby
def describe_token(tok: Token) -> String
  match tok
  when .eof
    "eof"
  when .ident(name)
    "id(#{name})"
  when .int_lit(val)
    "int(#{val})"
  when .op(ch)
    match ch
    when '+', '-'
      "op(addsub)"
    else
      "op(other)"
    end
  end
end
```

`match` rules:

- **Enum exhaustiveness:** Matching on an `enum` without an `else` branch requires every variant to be covered exactly once. Missing or duplicate variants are compile-time errors.
- **Shorthand & destructuring:** Use `.variant`, `EnumName.variant`, or module-qualified `mod.EnumName.variant`, destructure payloads with `.variant(a, b)` (or `mod.EnumName.variant(a, b)`), and ignore individual payload slots with `_` (e.g., `when .err(_)`).
- **Multiple patterns:** A single `when` arm accepts comma-separated patterns (`when .red, .blue` or `when '+', '-'`).
- **Primitive, `Bool`, & `String` matching:** `match` also matches integers, `U8` character literals, `Bool`, and `String` values (using byte-wise `hl_str_eq_len`).

---

## 9. Scoped Cleanup (`defer`)

`defer <expr>` registers an expression to run automatically when the enclosing lexical scope exits — in **LIFO** (reverse registration) order — regardless of whether exit occurs via fall-through, `return`, `break`, `next`, or postfix `?` propagation:

```ruby
@[nogc]
def work() -> Void
  ctx = llvm_context_create()
  defer llvm_context_dispose(ctx)

  mod = llvm_module_create("demo", ctx)
  defer llvm_dispose_module(mod)
  # On return: llvm_dispose_module(mod) runs first, then llvm_context_dispose(ctx)
end
```

`defer` shares the compiler's scoped cleanup stack with `with_arena`, so interleaved `defer` statements and `with_arena` blocks tear down in strict reverse lexical order. Because `defer` runs during scope unwind, `?`, `return`, `break`, and `next` are rejected inside `defer`, and flow-narrowed variables captured by an active `defer` cannot be reassigned later in that scope.

---

## 10. Modules & `import`

Every `.hln` file is a module. Import other modules at the top of a file (optionally gated by `@[cfg(...)]`):

```ruby
import math_a                  # alias defaults to "math_a"
import math_b as mb            # explicit alias "mb"
import "std/str" as str        # path import with alias
import http                    # resolves automatically from std/http.hln or $H_HOME/std/http.hln

@[cfg(windows)]
import win_helpers
```

### Resolution Order

For `import target`, the compiler appends `.hln` if omitted and searches in strict order:

1. Explicit `[dependencies]` declared in `h.toml` (`lib.hln` -> `src/lib.hln` -> `<name>.hln` -> `src/<name>.hln` -> `main.hln` -> `src/main.hln`, or `<subpath>.hln` / `src/<subpath>.hln`)
2. Relative to the importing file's directory (`<parent_dir>/<target>.hln`)
3. Relative to the current working directory or absolute path (`<target>.hln`)
4. Extra include directories supplied via `-I <dir>`
5. Local standard library directory (`std/<target>.hln`)
6. Installed `$H_HOME` standard library directory (`$H_HOME/std/<target>.hln` and `$H_HOME/<target>.hln`, auto-detected from `os.exe_path()` or `$H_HOME`)

Cyclic imports are detected during module loading and rejected at compile time.

### Visibility & Symbol Mangling

- Top-level declarations (`def`, `struct`, `union`, `class`, `enum`, `interface`, `type`, `const`, globals, and `extern`) and aggregate fields or methods are public to importers by default.
- Adding the contextual `priv` modifier (`priv def helper()`, `priv struct State`, `priv secret_key: U64`) restricts access to the declaring module (covering module imports, field/method access, `struct` literals/`.zero()`/`.new()`, `enum` `match` arms, `offsetof`, `field_parent_ptr`, and cross-module interface conformance). Top-level `priv` items are also omitted from `--emit-c-header` C11 headers, while `priv` remains valid as a local variable or parameter identifier.
- Types (`struct`, `class`, `enum`, `interface`, `union`) and functions from directly imported modules are visible unqualified unless ambiguous.
- To avoid name collisions across imported modules, types, constructors, enum variants, and `match` patterns can be explicitly qualified by module alias: `mod.TypeName`, `mod.GenType[T]`, `mod.TypeName.zero()`, `mod.TypeName.new(...)`, `mod.TypeName { field: val, ... }`, `mod.GenType[T] { ... }`, `mod.EnumName.variant`, and `when mod.EnumName.variant`. (`@[nogc]` / `@[callconv(...)]` type attributes apply only to `Fn(...) -> R`, not `mod.Type`.)
- Qualified calls use `alias.fn_name(...)`, qualified globals/constants use `alias.global_name`, and qualified function references use `&alias.fn_name`.
- Non-entry module symbols are mangled as `<module_name>__<symbol>` in LLVM IR unless marked `@[export]` or `@[export("exact_name")]`, so identically named functions or types in different modules never collide at link time.

---

## 11. Low-Level Layout, Conditional Compilation, Assembly, & Atomics

### C-ABI `union`, Bitfields, `@[packed]`, `@[align(N)]` & Constant Expressions

- `union Name ... end`: Unboxed C-ABI untagged union where every field starts at byte offset `0`, sized to the largest field rounded up to maximum field alignment (`TypeName.zero()` zero-initializes any `struct` or `union`).
- **C/C++ Bitfields (`: width` & `: 0`):** Value `struct` and `union` declarations support bitfield members (`flags: U32 : 4`, `signed_off: I32 : 7`, `active: Bool : 1`, `@[repr(...)]` enums), unnamed padding (`_: T : w` or `: T : w`), and zero-width alignment resets (`: T : 0` in structs, advancing to the next storage unit of `T`). Packing follows target SysV GCC/Clang or MSVC rules (and honors `@[packed]`). Bitfields are rejected in `class` types, `&s.bf`, `offsetof`, and `field_parent_ptr`.
- **`@[packed]` & `@[align(N)]`:** `@[packed]` on a `struct` emits packed 1-byte-aligned layout with zero inter-field padding; `@[align(N)]` (compile-time power-of-two `N` between `1` and `65536`) sets minimum alignment on structs or globals and pads struct size to a multiple of `N`.
- **Section, retention, weak linkage, & visibility attributes:** `@[section(".name")]` places functions or globals in an explicit object section, `@[used]` retains declarations via `llvm.used` (and `__attribute__((used, retain))` / `__attribute__((used))` plus `__attribute__((section(...)))` under `--backend c`) so unreferenced symbols survive `-Wl,--gc-sections` and `wasm-ld --gc-sections`, `@[weak]` emits `WeakAny` linkage on top-level non-`priv`, non-`extern`, non-generic, non-`yield` functions and mutable module globals (non-MSVC `__attribute__((weak))` under `--emit-c`; rejected on `const`) so link-time strong definitions override defaults, and `@[visibility("default" | "hidden" | "protected")]` overrides symbol visibility per declaration.
- **Compile-time constant expressions & layout queries:** `StaticArray[T, expr]`, `Simd[T, expr]`, bitfield `: expr`, `@[align(expr)]`, `const`, enum discriminants, atomic memory orderings, and `static_assert(cond, "msg")` evaluate compile-time constant expressions spanning `sizeof[T]()`, `alignof[T]()`, `offsetof[T](field)` (or `offsetof[T, field]()`), `bitcast[Dst](val)`, `Target.*`, `.to_*` numeric casts, cross-module `const` bindings, enums, `match`, and arithmetic/bitwise/shift/comparison/logical operators (arbitrary runtime/extern calls remain rejected). `field_parent_ptr[Parent](field_ptr, field) -> Ptr[Parent]` recovers an enclosing struct pointer from a non-bitfield field pointer.

### Conditional Compilation (`@[cfg(...)]` & `Target.*`)

- `@[cfg(...)]`: Gates `import`, `extern`, `const`/global, `struct`/`union`/`class`, `enum`, `interface`, `def`, and top-level `static_assert` or `global_asm` declarations at load/typecheck time.
  - Supported key-value predicates: `os = "linux"|"windows"|"macos"|"freebsd"|"wasi"|"none"`, `arch = "x86_64"|"aarch64"|"arm"|"x86"|"wasm32"|"wasm64"` (`arm64`/`amd64`/`i386`/`i686`/`wasm` normalized), `abi = "gnu"|"msvc"|"musl"|"gnueabihf"|"none"`, and `ptr_bits = 32|64`.
  - Supported shorthands & combinators: `linux`, `windows`, `macos`, `freebsd`, `wasi`, `x86_64`, `aarch64`, `arm64`, `arm`, `x86`, `wasm32`, `wasm64`, `nogc`, `no_gc`, `freestanding`, custom flags passed with `--cfg <flag>`, and boolean combinators `all(...)`, `any(...)`, `not(...)`.
- **`Target.*` introspection:** Compile-time target constants usable in `static_assert` and regular expressions: `Target.os`, `Target.arch`, `Target.abi` (`String`), `Target.ptr_bits` (`I32`), and `Target.is_windows`, `Target.is_linux`, `Target.is_64bit`, `Target.is_freestanding`, `Target.is_nogc` (`Bool`).

### LLVM Inline & Module Assembly (`asm`, `asm_intel`, `asm_pure`, `global_asm`, `naked`)

- **Inline assembly:** `asm[R](template, constraints, args...)` (AT&T syntax on x86, standard syntax on ARM/AArch64), `asm_intel[R](...)` (Intel syntax), and `asm_pure[R](...)` (side-effect-free for optimizer CSE/DCE; omit `[R]` when returning `Void`). Multi-output constraints (e.g. `cpuid` `"={eax},={ebx},={ecx},={edx},..."`) unpack into `@[repr(C)]` structs.
- **Module-level & naked assembly:** Top-level `global_asm("...")` appends raw target assembly to the LLVM module, and `@[callconv("naked")]` emits zero compiler prologue/epilogue (allowing only `asm` / `asm_intel` statements inside the body). Inline/module assembly and `naked` functions target LLVM only (x86_64 and AArch64 are exercised in the test suite) and are not lowered by `--emit-c` / `--backend c`.

### Volatile, Atomics, & `@[thread_local]`

- **MMIO / volatile access:** `ptr.volatile_load() -> T` and `ptr.volatile_store(val) -> Void` emit `load volatile` / `store volatile`.
- **Hardware atomics & `@[thread_local]`:** `Ptr[T]` over integer and pointer types (`I8`/`U8` through `I64`/`U64`/`Usize` and `Ptr`) provides `atomic_load`, `atomic_store`, `atomic_xchg`, `atomic_add`, `atomic_sub`, `atomic_and`, `atomic_or`, `atomic_xor`, `atomic_cas`, and `atomic_cmpxchg` with compile-time ordering constants `0..4` (`std/sync`), paired with `Atomic.fence(ord)`, `Atomic.pause()`, and `@[thread_local]` globals.

---

Next: [Memory Model](Memory-Model.md)
