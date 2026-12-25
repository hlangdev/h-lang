# Generics and Interfaces

**H** supports compile-time monomorphized generics on `struct`, `class`, `enum`, and `def` declarations, `[T: Bound]` static bounds, dynamic runtime `Interface` dispatch (`{ data_ptr, vtable_ptr }`), explicit conformance (`<`), structural UFCS conformance, and ergonomic error conversion/propagation via `Result[T, E]`, `T?`, and postfix `?`.

---

## 1. Monomorphized Generics

Generic type parameters are uppercase identifiers listed inside `[...]`:

```ruby
struct Pair[A, B]
  first: A
  second: B
end

class Box[T]
  val: T

  def initialize(@val: T)
  end

  def get() -> T
    @val
  end

  def set(v: T) -> Void
    @val = v
  end
end

enum OptionPair[A, B]
  empty
  both(A, B)
end

def identity[T](x: T) -> T
  x
end
```

### Zero-Boxing Specialization & Name Mangling

When a generic declaration is instantiated with concrete type arguments, the compiler specializes its layout and methods into native LLVM IR types and functions with zero boxing or runtime type descriptors:

- Concrete generic types and functions are deduplicated by their mangled name (`Name__Arg1__Arg2`, using `ast.type_mangle` for each argument).
  - Example: `Pair[I64, String]` becomes `Pair__I64__String`.
  - Example: `Result[I64, String]` becomes `Result__I64__String`.
  - Example: `Array[U8]` inside a generic argument mangles as `Arr_U8`; `Ptr[U8]` as `Ptr_U8`; `I64?` as `Opt_I64`.
- Generic `struct` and `enum` instantiations preserve their exact inline value layout (unboxed structs and `{ i32, [W x i64] }` tagged unions).
- Non-entry module generic types and functions include their module prefix (`mod__Name__Args`) to avoid link-time symbol collisions.
- Concrete generic function and method monomorphizations are queued in `TypeChecker`'s `@pending_monos` queue and drained iteratively until all transitive generic instantiations are resolved before backend emission.
- Generic type aliases (`type Alias[T] = Target`, with optional `[T: Bound]` constraints) resolve transparently during typechecking without separate wrapper types.

---

## 2. Type Argument Inference & Generic UFCS

Generic types (`Pair[I64, String].new(...)`, `Box[I64].new(10)`, `Result[I64, String].ok(42)`) specify type arguments explicitly at construction sites.

Generic **functions** support both explicit type arguments and automatic type argument inference from call arguments (including UFCS receivers):

```ruby
def map_vec[T, U](xs: Array[T], f: Fn(T) -> U) -> Array[U]
  out = Array[U].new()
  i: Usize = 0
  while i < xs.len
    out.push(f(xs[i]))
    i += 1
  end
  out
end

# Explicit type arguments
a = identity[I64](42)

# Inferred type arguments
b = identity(123)
c = identity("ok")

# Inferred via UFCS chaining (`T = I64`, `U = I64` inferred from `nums` and closure)
nums = [1, 2, 3, 4]
squares = nums.map_vec(fn(v: I64) -> I64 do v * v end)
```

### Structural Unification Rules (`unify`)

When type arguments are omitted on a generic function call, the compiler evaluates the call arguments and recursively unifies each parameter pattern against the actual argument type across:

- Bare type parameters (`T`)
- Nested generic `struct`, `class`, and `enum` types (matching original template name and stored `orig_args`)
- Built-in containers and wrappers: `Array[T]`, `Slice[T]`, `Ptr[T]`, `StaticArray[T, N]`, and `T?`
- Function types: `Fn(P1, P2) -> R` (unifying parameter types and return type)

If any type parameter cannot be determined from the call arguments, the compiler emits a compile-time error instructing which type parameter could not be inferred. Literal `nil` arguments are skipped during pre-unification so other arguments can bind `T`, and `nil` is typechecked against the resolved `T?` parameter afterward.

---

## 3. Interfaces & Conformance Bounds

### Declaring an `interface`

An `interface` lists the method signatures a conforming type must provide, including optional `mut def` and `@[nogc]` requirements:

```ruby
interface Describable
  def describe() -> String
end

interface Resettable
  @[nogc]
  mut def reset() -> Void
end
```

### Explicit Conformance (`< Interface`)

A `struct` or `class` can declare conformance to one or more interfaces (comma-separated) after `<`:

```ruby
struct Point < Describable
  x: I64
  y: I64

  def describe() -> String
    "(#{@x},#{@y})"
  end
end
```

Conformance is statically verified:

- For concrete types, during the compiler's declaration verification pass.
- For generic types (`struct Wrapper[T] < Describable`), upon each concrete instantiation.

### Constrained Type Parameters (`[T: Bound]`)

Generic `def`, `struct`, `class`, and `enum` declarations may constrain any type parameter with an interface bound:

```ruby
def render[T: Describable](item: T) -> String
  item.describe()
end

pt = Point.new(3, 4)
text = render(pt)   # "(3,4)" — statically verified and monomorphized, zero vtable overhead
```

### How Satisfaction Is Verified

For each required method `m` in interface `I`, `check_iface` (and `check_iface_in_mod` for cross-module implementations) verifies:

1. **Method lookup:** Searches first for a member method `Type__m` on `T`, and if none exists, falls back to a visible free UFCS function `m(self: T, ...)` whose first parameter equals `T`.
2. **`@[nogc]` contract**: If the interface marks `m` as `@[nogc]`, the implementation must also be `@[nogc]`.
3. **`mut def` contract**: If the interface marks `m` as `mut def`, the implementation must also be `mut def` (or a `class` method, which is always mutable).
4. **Signature equality:** Parameter count, every parameter type, and the return type must match exactly.

Because interface bounds on generic parameters (`[T: Bound]`) are checked at monomorphization time, calls through bounded type parameters compile to direct static function calls with zero dynamic dispatch or vtable overhead.

### Runtime `Interface` Dispatch

Bare `Interface` values (locals, parameters, struct/class fields, `Array[Interface]`, and non-NPO `Interface?`) use dynamic dispatch through a 16-byte fat pointer `{ data_ptr, vtable_ptr }`:

```ruby
interface Describable
  def describe() -> String
end

# Any class, struct, Ptr[Struct/Union/Enum], or UFCS-conforming enum works dynamically
items = Array[Describable].new()
items.push(Point.new(3, 4))
```

- **Allocation rules:** Coercing a `class` instance or a pointer (`&val` / `Ptr[Struct|Union|Enum]`) stores the pointer directly in `data_ptr` with zero heap allocation and is allowed inside `@[nogc]`. Coercing a value `struct`, `union`, or `enum` allocates a GC box for `data_ptr` and is rejected inside `@[nogc]` unless you pass `&val`.
- **Structural UFCS & visibility:** Conformance checks member methods first and then visible UFCS free functions (including on `enum` types). `priv` methods on external types cannot satisfy another module's interface. Calling a `mut def` method on an `Interface` requires a mutable binding (copy immutable parameters to a local variable first).
- **Backend note:** Runtime `Interface` dynamic dispatch requires the LLVM backend (`--backend llvm`). Tagged-union payload enums (`Result[T, E]`), `StaticArray[T, N]`, and postfix `?` propagation work on both `--backend llvm` and `--backend c`.

---

## 4. `Result[T, E]` & Postfix `?` Error Propagation

`std/result` defines the standard generic result enum and helper functions (`is_ok`, `is_err`, `unwrap_or`, `ok`, `err_val`, `ok_or`, and `expect` are `@[nogc]`, alongside closure combinators `unwrap_or_else`, `ok_or_else`, `map`, `map_err`, `and_then`, and `or_else`):

```ruby
enum Result[T, E]
  ok(T)
  err(E)
end
```

### Propagating `Result[T, E]` with `?`

Applying postfix `?` to a `Result[T, E]` expression inside a function returning `Result[U, E]`:

1. Inspects the enum tag.
2. If `.ok(v)`, evaluates to `v: T` and continues execution.
3. If `.err(e)`, executes all pending lexical `defer` and `with_arena` cleanups in LIFO order (`emit_cleanups_down_to(1)`) and returns `.err(e)` as the enclosing function's `Result[U, E]`.

```ruby
import result

def checked_div(a: I64, b: I64) -> Result[I64, String]
  if b == 0
    return Result[I64, String].err("zero")
  end
  Result[I64, String].ok(a / b)
end

def div_pipeline(x: I64, y: I64, z: I64) -> Result[I64, String]
  a = checked_div(x, y)?
  b = checked_div(a, z)?
  Result[I64, String].ok(b * 2)
end
```

The compiler verifies that the enclosing function returns a matching enum with an `err(E)` variant whose error type `E` matches the operand's error type. Any user-defined enum with single-payload `ok(T)` and `err(E)` variants works with `?` under the same rule.

### Error Conversion & Optional Interop with `?`

When the operand's error type `LowErr` differs from the enclosing function's return error type `HighErr`, `?` converts automatically in priority order:

1. `e.into()` returning `HighErr` (`@[nogc]` checked).
2. A visible single-argument function `from(e: LowErr) -> HighErr` (ambiguous imports rejected; `@[nogc]` checked).
3. `e.to_string()` when `HighErr` is `String`.
4. Unambiguous single-payload variant wrapping on an `enum` `HighErr` (ambiguous multiple variants of `LowErr` rejected).
5. `Interface` coercion when `HighErr` is an `Interface` satisfied by `LowErr`.

### Propagating Optionals (`T?`) and `Result[T, E]?` with `?`

Postfix `?` also works with nullable types:

- `T?` inside a function returning `U?`: unwraps non-`nil` values or runs cleanups and returns `nil`.
- `T?` inside a function returning `Result[U, String]`: unwraps non-`nil` values or returns `Result[U, String].err("unexpected nil")`.
- `Result[T, E]?` inside a function returning `U?`: propagates `nil` or `.err(_)` as `nil`, or unwraps `.ok(v)` to `v`.
- Using `?` inside a `defer` block (which also forbids `break`, `next`, and `return`) is a compile-time error.

---

Next: [Standard Library](Standard-Library.md)
