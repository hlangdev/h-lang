(function () {
  "use strict";

  const KEYWORDS = new Set([
    "def", "mut", "end", "struct", "union", "class", "enum", "interface", "const",
    "if", "elsif", "else", "unless", "while", "for", "in", "match", "when",
    "break", "next", "return", "extern", "import", "and", "or", "not",
    "do", "with_arena", "defer", "fn", "yield", "priv"
  ]);
  const CONSTANTS = new Set(["true", "false", "nil", "self"]);
  const MULTI_OPS = [
    "...", "..=", "..", "&.", ".*", "??", "->", "<<=", ">>=", "<<", ">>",
    "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "&&", "||"
  ];
  const SINGLE_OPS = new Set(["=", "+", "-", "*", "/", "%", "<", ">", "!", "&", "|", "^", "~", "?"]);
  const VARIANT_PREV = new Set(["", "when", "return", "=", ",", "(", "[", "->"]);

  const C_KEYWORDS = new Set([
    "typedef", "struct", "union", "enum", "static", "inline", "const", "return",
    "for", "while", "if", "else", "break", "continue", "extern", "void", "sizeof"
  ]);
  const C_TYPES = new Set([
    "uint8_t", "uint16_t", "uint32_t", "uint64_t", "int8_t", "int16_t", "int32_t",
    "int64_t", "size_t", "ptrdiff_t", "bool", "double", "float", "char", "int"
  ]);

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function span(cls, s) { return '<span class="' + cls + '">' + esc(s) + "</span>"; }
  function isIdentStart(c) { return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_"; }
  function isIdentChar(c) { return isIdentStart(c) || (c >= "0" && c <= "9"); }
  function isDigit(c) { return c >= "0" && c <= "9"; }

  function highlightH(src) {
    let out = "", i = 0, prev = "";
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === "#") {
        let j = i;
        while (j < n && src[j] !== "\n") j++;
        out += span("hl-comment", src.slice(i, j));
        i = j;
        continue;
      }
      if (c === "@" && src[i + 1] === "[") {
        let j = i + 2, d = 1, inStr = false;
        while (j < n && d > 0) {
          if (inStr) {
            if (src[j] === "\\") { j += 2; continue; }
            if (src[j] === '"') inStr = false;
          } else {
            if (src[j] === '"') inStr = true;
            else if (src[j] === "[") d++;
            else if (src[j] === "]") d--;
          }
          j++;
        }
        const tok = src.slice(i, j);
        out += span("hl-attr", tok);
        prev = tok;
        i = j;
        continue;
      }
      if (c === "@" && i + 1 < n && ((src[i + 1] >= "a" && src[i + 1] <= "z") || src[i + 1] === "_")) {
        let j = i + 2;
        while (j < n && isIdentChar(src[j])) j++;
        const tok = src.slice(i, j);
        out += span("hl-ivar", tok);
        prev = tok;
        i = j;
        continue;
      }
      if (c === '"') {
        let j = i + 1, seg = i, res = "";
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === "#" && src[j + 1] === "{") {
            if (j > seg) res += span("hl-string", src.slice(seg, j));
            res += span("hl-interp-delim", "#{");
            j += 2;
            const start = j;
            let d = 1, inStr = false;
            while (j < n && d > 0) {
              if (inStr) { if (src[j] === "\\") { j += 2; continue; } if (src[j] === '"') inStr = false; j++; continue; }
              if (src[j] === '"') inStr = true;
              else if (src[j] === "{") d++;
              else if (src[j] === "}") { d--; if (d === 0) break; }
              j++;
            }
            res += highlightH(src.slice(start, j));
            if (j < n && src[j] === "}") { res += span("hl-interp-delim", "}"); j++; }
            seg = j;
            continue;
          }
          if (src[j] === '"') { j++; break; }
          j++;
        }
        if (j > seg) res += span("hl-string", src.slice(seg, j));
        out += res;
        prev = '"';
        i = j;
        continue;
      }
      if (c === "'") {
        let j = i + 1;
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === "'") { j++; break; }
          j++;
        }
        out += span("hl-string", src.slice(i, j));
        prev = "'";
        i = j;
        continue;
      }
      if (isDigit(c)) {
        let j = i;
        if (c === "0" && (src[i + 1] === "x" || src[i + 1] === "X" || src[i + 1] === "b" || src[i + 1] === "B")) {
          j += 2;
          while (j < n && ((src[j] >= "0" && src[j] <= "9") || (src[j] >= "a" && src[j] <= "f") || (src[j] >= "A" && src[j] <= "F") || src[j] === "_")) j++;
        } else {
          while (j < n && (isDigit(src[j]) || src[j] === "_" || (src[j] === "." && isDigit(src[j + 1])))) j++;
        }
        const tok = src.slice(i, j);
        out += span("hl-number", tok);
        prev = tok;
        i = j;
        continue;
      }
      if (c === "." && src[i + 1] !== "." && i + 1 < n && src[i + 1] >= "a" && src[i + 1] <= "z" && VARIANT_PREV.has(prev)) {
        let j = i + 1;
        while (j < n && isIdentChar(src[j])) j++;
        const tok = src.slice(i, j);
        out += span("hl-variant", tok);
        prev = tok;
        i = j;
        continue;
      }
      if (isIdentStart(c)) {
        let j = i + 1;
        while (j < n && isIdentChar(src[j])) j++;
        const w = src.slice(i, j);
        if (prev === "def") out += span("hl-func", w);
        else if (KEYWORDS.has(w)) out += span("hl-keyword", w);
        else if (CONSTANTS.has(w)) out += span("hl-const", w);
        else if (w[0] >= "A" && w[0] <= "Z") out += span("hl-type", w);
        else out += esc(w);
        prev = w;
        i = j;
        continue;
      }
      const multi = MULTI_OPS.find(function (op) { return src.startsWith(op, i); });
      if (multi) { out += span("hl-op", multi); prev = multi; i += multi.length; continue; }
      if (SINGLE_OPS.has(c)) { out += span("hl-op", c); prev = c; i++; continue; }
      if (c === "\n") prev = "";
      else if (c !== " " && c !== "\t" && c !== "\r") prev = c;
      out += esc(c);
      i++;
    }
    return out;
  }

  function highlightC(src) {
    let out = "", i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === "/" && src[i + 1] === "/") {
        let j = i;
        while (j < n && src[j] !== "\n") j++;
        out += span("hl-comment", src.slice(i, j));
        i = j;
        continue;
      }
      if (c === "/" && src[i + 1] === "*") {
        let j = i + 2;
        while (j + 1 < n && !(src[j] === "*" && src[j + 1] === "/")) j++;
        j = Math.min(n, j + 2);
        out += span("hl-comment", src.slice(i, j));
        i = j;
        continue;
      }
      if (c === "#") {
        let j = i;
        while (j < n && src[j] !== "\n") j++;
        out += span("hl-attr", src.slice(i, j));
        i = j;
        continue;
      }
      if (c === '"') {
        let j = i + 1;
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === '"') { j++; break; }
          j++;
        }
        out += span("hl-string", src.slice(i, j));
        i = j;
        continue;
      }
      if (isDigit(c)) {
        let j = i;
        while (j < n && (isIdentChar(src[j]) || src[j] === ".")) j++;
        out += span("hl-number", src.slice(i, j));
        i = j;
        continue;
      }
      if (isIdentStart(c)) {
        let j = i + 1;
        while (j < n && isIdentChar(src[j])) j++;
        const w = src.slice(i, j);
        if (C_KEYWORDS.has(w)) out += span("hl-keyword", w);
        else if (C_TYPES.has(w) || w.endsWith("_t") || w.indexOf("__") !== -1) out += span("hl-type", w);
        else out += esc(w);
        i = j;
        continue;
      }
      out += esc(c);
      i++;
    }
    return out;
  }

  function highlightJson(src) {
    let out = "", i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === '"') {
        let j = i + 1;
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === '"') { j++; break; }
          j++;
        }
        const tok = src.slice(i, j);
        let k = j;
        while (k < n && (src[k] === " " || src[k] === "\t")) k++;
        out += span(src[k] === ":" ? "hl-ivar" : "hl-string", tok);
        i = j;
        continue;
      }
      if (c === "-" || isDigit(c)) {
        let j = i + 1;
        while (j < n && (isDigit(src[j]) || src[j] === "." || src[j] === "e" || src[j] === "E" || src[j] === "+" || src[j] === "-")) j++;
        out += span("hl-number", src.slice(i, j));
        i = j;
        continue;
      }
      if (src.startsWith("true", i)) { out += span("hl-variant", "true"); i += 4; continue; }
      if (src.startsWith("false", i)) { out += span("hl-keyword", "false"); i += 5; continue; }
      if (src.startsWith("null", i)) { out += span("hl-const", "null"); i += 4; continue; }
      out += esc(c);
      i++;
    }
    return out;
  }

  function highlightTerm(src) {
    return src.split("\n").map(function (line) {
      if (line.startsWith("$ ") || line.startsWith("# ")) return span("hl-comment", line);
      if (line.startsWith("ok:") || line.startsWith("PASS") || line.startsWith("check:")) return span("hl-variant", line);
      if (line.indexOf("=") !== -1 && line.indexOf(":") === -1) return span("hl-string", line);
      return esc(line);
    }).join("\n");
  }

  const CHECK_ICON = '<svg class="copy-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 8 7 12 13 4"></polyline></svg>';

  function copyText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onDone);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); onDone(); } finally { document.body.removeChild(ta); }
    }
  }

  function copyWithFlash(btn, text) {
    if (!btn) return;
    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    const origHtml = btn.dataset.origHtml;
    const done = function () {
      btn.classList.add("is-copied");
      btn.innerHTML = CHECK_ICON + "<span>Copied</span>";
      btn._copyTimer = setTimeout(function () {
        btn.classList.remove("is-copied");
        btn.innerHTML = origHtml;
        btn._copyTimer = null;
      }, 1450);
    };
    copyText(text, done);
  }

  const RELEASE_BASE = "https://github.com/hlangdev/h-lang/releases/download/v0.5.1/";
  const DOWNLOAD_TARGETS = {
    freebsd: {
      os: "freebsd",
      btnOs: "freebsd",
      dlKey: "freebsd",
      label: "Download H for FreeBSD",
      href: RELEASE_BASE + "h-0.5.1-freebsd-x86_64.tar.gz",
      icon: "freebsd"
    },
    windows: {
      os: "windows",
      btnOs: "windows",
      dlKey: "windows",
      label: "Download H for Windows",
      href: RELEASE_BASE + "h-0.5.1-windows-x86_64.zip",
      icon: "windows"
    },
    macos: {
      os: "macos",
      btnOs: "macos",
      dlKey: "macos",
      label: "Download H for macOS",
      href: RELEASE_BASE + "h-0.5.1-macos-arm64.tar.gz",
      icon: "macos"
    },
    linux: {
      os: "linux",
      btnOs: "linux",
      dlKey: "linux",
      label: "Download H for Linux",
      href: RELEASE_BASE + "h-0.5.1-linux-x86_64.tar.gz",
      icon: "linux"
    },
    "linux-arm64": {
      os: "linux",
      btnOs: "linux",
      dlKey: "linux-arm64",
      label: "Download H for Linux ARM64",
      href: RELEASE_BASE + "h-0.5.1-linux-aarch64.tar.gz",
      icon: "linux"
    },
    generic: {
      os: "generic",
      btnOs: "",
      dlKey: "",
      label: "Download H",
      href: "#install",
      icon: "generic"
    }
  };

  function detectDownloadTarget(nav, uadArch) {
    const n = nav || {};
    const ua = String(n.userAgent || "").toLowerCase();
    const plat = String(n.platform || "").toLowerCase();
    const oscpu = String(n.oscpu || "").toLowerCase();
    const uadPlat = String((n.userAgentData && n.userAgentData.platform) || "").toLowerCase();
    const archHint = String(uadArch || "").toLowerCase();
    const combined = [uadPlat, plat, oscpu, ua].join(" ");
    const isArm = /\b(aarch64|arm64)\b/.test(combined) || archHint === "arm";
    const isTouchMac = Number(n.maxTouchPoints || 0) > 1 && /\bmac/.test(plat);
    const isMobileOrUnsupported =
      isTouchMac ||
      /\b(android|iphone|ipad|ipod|chrome os|chromeos|cros|ios|openbsd|netbsd|dragonfly)\b/.test(combined);

    if (/\bfreebsd\b/.test(combined)) {
      return isArm ? DOWNLOAD_TARGETS.generic : DOWNLOAD_TARGETS.freebsd;
    }
    if (isMobileOrUnsupported) {
      return DOWNLOAD_TARGETS.generic;
    }
    if (uadPlat === "windows" || /\b(windows|win32|win64|wow64|winnt)\b/.test(combined)) {
      return DOWNLOAD_TARGETS.windows;
    }
    if (uadPlat === "macos" || /\b(macintosh|mac os x|macos|macintel|macppc|mac68k|darwin)\b/.test(combined)) {
      return DOWNLOAD_TARGETS.macos;
    }
    if (uadPlat === "linux" || /\blinux\b/.test(combined)) {
      return isArm ? DOWNLOAD_TARGETS["linux-arm64"] : DOWNLOAD_TARGETS.linux;
    }
    return DOWNLOAD_TARGETS.generic;
  }

  window.HDocsUtils = {
    highlightH: highlightH,
    copyWithFlash: copyWithFlash,
    esc: esc,
    detectDownloadTarget: detectDownloadTarget
  };

  const SAMPLES = {
    nil: {
      cmd: "$ hlc run nil.hln",
      out: "kept=false\nparsed=42",
      inspectBadge: "exit 0 · nil-safe",
      inspectLang: "term",
      inspectCmd: "$ hlc check nil.hln && hlc run nil.hln",
      inspectNote: "Non-optional values cannot be nil. ?? preserves false, and ? propagates Result[T, E] errors.",
      inspectBody:
`check: nil.hln OK (0 errors, 0 warnings)
  - Bool? narrowed via ??
  - match Result[I64, String] exhaustive (.ok, .err)

$ ./nil
kept=false
parsed=42`,
      code:
`import result

def checked_div(a: I64, b: I64) -> Result[I64, String]
  if b == 0
    return Result[I64, String].err("division by zero")
  end
  Result[I64, String].ok(a / b)
end

def pipeline(x: I64, y: I64) -> Result[I64, String]
  q = checked_div(x, y)?
  Result[I64, String].ok(q * 2)
end

def main() -> I32
  flag: Bool? = false
  puts("kept=#{flag ?? true}")
  match pipeline(42, 2)
  when .ok(v)
    puts("parsed=#{v}")
  when .err(e)
    puts("err=#{e}")
  end
  0
end`
    },
    arena: {
      cmd: "$ hlc run --mem-profile arena.hln",
      out: "pos=(4, 3) len2=25  |  gc_bytes=0 arena_peak=128 B",
      inspectBadge: "0 GC bytes · @[nogc]",
      inspectLang: "term",
      inspectCmd: "$ hlc check arena.hln && HL_MEM_PROFILE=1 ./arena",
      inspectNote: "with_arena(512) allocates scratch on the stack frame and checks region non-escape at compile time.",
      inspectBody:
`check: arena.hln OK (0 errors)
  - Vec2.+        @[nogc] stack-only
  - sum_path      @[nogc] with_arena(512) non-escaping

$ HL_MEM_PROFILE=1 ./arena
pos=(4, 3) len2=25
[hl_mem] gc_collections=0 gc_alloc_bytes=0 arena_peak_bytes=128`,
      code:
`struct Vec2
  x: F64
  y: F64

  @[nogc]
  def +(other: Vec2) -> Vec2
    Vec2.new(@x + other.x, @y + other.y)
  end

  @[nogc]
  def length_sq() -> F64
    @x * @x + @y * @y
  end
end

@[nogc]
def sum_path() -> Vec2
  with_arena(512) do |scratch|
    pts = scratch.alloc_slice[Vec2](2)
    pts[0] = Vec2.new(3.0, 4.0)
    pts[1] = Vec2.new(1.0, -1.0)
    return pts[0] + pts[1]
  end
  Vec2.new(0.0, 0.0)
end

def main() -> I32
  pos = sum_path()
  puts("pos=(#{pos.x}, #{pos.y}) len2=#{pos.length_sq}")
  0
end`
    },
    ffi: {
      cmd: "$ hlc -c --no-gc --freestanding --symbol-prefix gfx__ --emit-c-header gfx.h mod.hln -o mod.o",
      out: "mod.o (544 B ELF)  |  gfx.h emitted",
      inspectBadge: "C11 header + ELF .o",
      inspectLang: "c",
      inspectCmd: "$ cat gfx.h",
      inspectNote: "Standard C-ABI struct layout and prefixed exports drop straight into C, C++, or V builds.",
      inspectBody:
`/* Generated by hlc 0.5.1 (--emit-c-header) */
#ifndef GFX_H
#define GFX_H
#include <stdint.h>

typedef struct gfx__Rgb {
  uint8_t r;
  uint8_t g;
  uint8_t b;
} gfx__Rgb;

uint32_t gfx__pack_rgb(gfx__Rgb c);

#endif`,
      code:
`@[repr(C)]
struct Rgb
  r: U8
  g: U8
  b: U8
end

@[nogc]
@[export("gfx__pack_rgb")]
def pack_rgb(c: Rgb) -> U32
  c.r.to_u32 | (c.g.to_u32 << 8) | (c.b.to_u32 << 16)
end`
    },
    mcp: {
      cmd: "$ hlc --mcp --mcp-root ./project",
      out: "JSON-RPC 2.0 ready: hl_check, hl_diff_abi, hl_inspect_symbols, hlc://targets",
      inspectBadge: "JSON-RPC 2.0 · stdio",
      inspectLang: "json",
      inspectCmd: "<- tools/call hl_check (overlay in-memory)",
      inspectNote: "Ships inside hlc itself (LLVM and NO_LLVM=1 builds). Read-only static analysis by default.",
      inspectBody:
`{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "structuredContent": {
      "ok": true,
      "compiler_version": "0.5.1",
      "diagnostics": [],
      "checks": {
        "nil_safety": "passed",
        "nogc_transitive": "passed",
        "region_non_escape": "passed"
      }
    }
  }
}`,
      code:
`# Query the compiler directly over stdio JSON-RPC 2.0:
#   hlc --mcp --mcp-root ./project
#
# In-memory check with unsaved source overlay:
#   method: "tools/call"
#   name:   "hl_check"
#   args:   { "path": "src/packet.hln", "no_gc": true }

@[repr(C)]
struct FrameHdr
  version: U8
  flags: U8
  length: U16
end

@[nogc]
def payload_bytes(h: FrameHdr) -> U32
  h.length.to_u32
end`
    },
    loops: {
      cmd: "$ hlc --backend c loops.hln -o loops && ./loops",
      out: "range_sum=15  evens=12",
      inspectBadge: "C11 backend · 0.5.1",
      inspectLang: "c",
      inspectCmd: "$ hlc --emit-c loops.hln (excerpt)",
      inspectNote: "New in 0.5.1: --backend c lowers .. and ..= ranges plus Array, Slice, and String loops.",
      inspectBody:
`/* Lowered by hlc 0.5.1 --emit-c (overflow-safe ..=) */
int64_t total = 0;
for (int64_t i = 1; ; i++) {
  total += i;
  if (i == 5) break;
}

/* Snapshot iteration over Array[I64] */
int64_t evens = 0;
size_t _len = nums->len;
for (size_t _idx = 0; _idx < _len; _idx++) {
  int64_t n = nums->data[_idx];
  if ((n % 2) != 0) continue;
  evens += n;
}`,
      code:
`def main() -> I32
  total: I64 = 0
  for i in 1..=5
    total += i
  end

  nums = [2, 3, 4, 5, 6]
  evens: I64 = 0
  for n in nums
    if n % 2 != 0
      next
    end
    evens += n
  end

  puts("range_sum=#{total}  evens=#{evens}")
  0
end`
    }
  };

  const MEMORY_TIERS = [
    {
      badge: "Tier 1 · Default GC",
      title: "Garbage-Collected Runtime",
      desc: "Everyday application code with classes, strings, arrays, closures, and a tuned stop-the-world mark-and-sweep GC with thread-local bump buffers.",
      allocator: "STW mark-and-sweep GC with per-thread TLAB slabs",
      overhead: "~120 KiB native binary, automatic memory reclamation",
      safety: "Compile-time nil safety, slice bounds, exhaustive match",
      flag: "hlc app.hln -O2 -o app",
      bestFor: "CLI tools, web services, parsers, prototyping, everyday apps",
      file: "tier1_gc.hln",
      note: "Zero annotations needed. Add --mem-profile to inspect GC counts and pause times.",
      code:
`import str

class Record
  route: I64
  latency_ms: I64

  def initialize(@route: I64, @latency_ms: I64)
  end

  def is_slow(limit: I64) -> Bool
    @latency_ms >= limit
  end
end

def count_slow(csv: String, limit: I64) -> I64
  slow: I64 = 0
  for line in str.split(csv, '\\n')
    if line.len > 0 and limit > 0
      rec = Record.new(1, 135)
      if rec.is_slow(limit)
        slow += 1
      end
    end
  end
  slow
end`
    },
    {
      badge: "Tier 2 · Hybrid",
      title: "Selective @[nogc] & Scoped Arenas",
      desc: "Keep GC in the outer program while marking hot loops @[nogc]. Use lexical with_arena blocks for fast scratch allocation verified not to escape.",
      allocator: "Stack values + lexical with_arena bump allocator",
      overhead: "Zero GC allocations or pauses inside @[nogc] call graphs",
      safety: "Transitive @[nogc] check + Pass 2d arena escape verifier",
      flag: "hlc run --mem-profile app.hln",
      bestFor: "Game frame ticks, protocol decoders, DSP, high-throughput loops",
      file: "tier2_arena.hln",
      note: "Arenas <= 512 B start directly on the caller's stack frame and skip heap cleanup.",
      code:
`struct Sample
  status: I64
  latency_ms: I64
end

@[nogc]
def peak_latency(raw: Slice[U8], count: Usize) -> I64
  with_arena(512) do |scratch|
    buf = scratch.alloc_slice[Sample](count)
    i: Usize = 0
    while i < count
      buf[i] = Sample.new(200, (raw[i]).to_i64)
      i += 1
    end
    best: I64 = 0
    for j in 0..count
      if buf[j].latency_ms > best
        best = buf[j].latency_ms
      end
    end
    return best
  end
  0
end`
    },
    {
      badge: "Tier 3 · Systems",
      title: "Whole-Program --no-gc",
      desc: "Compile without linking the garbage collector at all. Pair manual Heap allocations, defer cleanup, inline arenas, and std/nogc_collections.",
      allocator: "Manual Heap, ArenaVec / RawVec, and stack frames",
      overhead: "Zero GC runtime linked, deterministic latency and memory",
      safety: "Whole-program @[nogc] + h.toml memory lattice validation",
      flag: "hlc --no-gc -O2 app.hln -o app",
      bestFor: "Native libraries, desktop/GPU engines, daemons, embedded Linux",
      file: "tier3_nogc.hln",
      note: "Declare memory = \"nogc\" in h.toml so hlpkg verifies dependencies match.",
      code:
`extern "C" def printf(fmt: Ptr[U8], ...) -> I32

@[repr(C)]
struct BatchStats
  count: I64
  total_ms: I64
end

def main() -> I32
  buf = Heap.alloc_slice[I64](64)
  defer Heap.free(buf.ptr)

  total: I64 = 0
  for i in 0..64
    buf[i] = i.to_i64 * 3
    total += buf[i]
  end

  printf("count=64 total=%lld\\n", total)
  0
end`
    },
    {
      badge: "Tier 4 · Bare Metal",
      title: "Zero-Libc --freestanding",
      desc: "Emit standalone object files with zero GC and zero C runtime dependencies. Built for caller-owned buffers, bitfields, and C-ABI boundaries.",
      allocator: "StaticArray, FixedBuf, and caller-provided memory",
      overhead: "Zero libc, zero OS runtime, direct machine code",
      safety: "Static layout checks, bitfields, @[repr(C)], no hidden heap",
      flag: "hlc -c --no-gc --freestanding -O2 core.hln -o core.o",
      bestFor: "OS kernels, UEFI bootloaders, firmware, freestanding PE/ELF DLLs",
      file: "tier4_freestanding.hln",
      note: "Combine with --emit-c-header and --symbol-prefix for clean C/assembly linking.",
      code:
`@[repr(C)]
struct PktFlags
  is_err: U32 : 1
  is_slow: U32 : 1
  route_id: U32 : 6
  reserved: U32 : 24
end

@[repr(C)]
struct PktHeader
  seq: U32
  flags: PktFlags
end

@[nogc]
@[export("pkt_is_alert")]
def pkt_is_alert(h: Ptr[PktHeader]) -> U8
  if h.*.flags.is_err != 0 or h.*.flags.is_slow != 0
    return 1
  end
  0
end`
    }
  ];

  const MCP_SCENARIOS = {
    hl_check: {
      method: "tools/call",
      desc: "Runs parser, typechecker, nil-flow narrowing, @[nogc] checker, and Pass 2d arena verifier in memory with optional unsaved source overlays.",
      meta: "9 ms · static analysis only",
      req:
`{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "hl_check",
    "arguments": {
      "path": "src/telemetry.hln",
      "no_gc": true
    }
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "isError": false,
    "structuredContent": {
      "ok": true,
      "entry_path": "src/telemetry.hln",
      "no_gc": true,
      "freestanding": false,
      "diagnostics": [],
      "static_asserts_passed": 4,
      "region_verified": true
    }
  }
}`
    },
    hl_inspect_symbols: {
      method: "tools/call",
      desc: "Returns typed functions, aggregates, enums, interfaces, globals, @[nogc] status, export aliases, and Pass 2d region escape masks.",
      meta: "12 ms · 0 files written",
      req:
`{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "hl_inspect_symbols",
    "arguments": {
      "path": "src/telemetry.hln"
    }
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "structuredContent": {
      "functions": [
        {
          "name": "score_batch",
          "is_nogc": true,
          "is_mut": false,
          "is_priv": false,
          "callconv": "c",
          "export_aliases": ["telemetry_score"],
          "region_ret_param_mask": 0,
          "region_stores_escape": false
        }
      ],
      "aggregates": [
        { "name": "BatchHeader", "kind": "struct", "repr": "C" }
      ],
      "enums": [{ "name": "ParseErr", "variants": 3 }]
    }
  }
}`
    },
    hl_diff_abi: {
      method: "tools/call",
      desc: "Compares exact struct, union, and enum byte sizes, alignments, and field offsets between two target triples in one call.",
      meta: "14 ms · cross-target diff",
      req:
`{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "hl_diff_abi",
    "arguments": {
      "path": "src/abi_types.hln",
      "target_a": "x86_64-linux-gnu",
      "target_b": "i386-windows-msvc"
    }
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "structuredContent": {
      "target_a": "x86_64-linux-gnu",
      "target_b": "i386-windows-msvc",
      "identical": false,
      "differing_aggregates": [
        {
          "name": "IoBuffer",
          "size_a": 24,
          "size_b": 16,
          "align_a": 8,
          "align_b": 4,
          "field_diffs": [
            { "field": "len", "offset_a": 8, "offset_b": 4 },
            { "field": "cap", "offset_a": 16, "offset_b": 8 }
          ]
        }
      ]
    }
  }
}`
    },
    hl_emit_ir: {
      method: "tools/call",
      desc: "Emits C11 source, C11 header (format: \"c_header\"), or LLVM IR in memory with optional symbol filtering and UTF-8-safe byte pagination.",
      meta: "11 ms · c_header · 286 B",
      req:
`{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "hl_emit_ir",
    "arguments": {
      "path": "src/rgb.hln",
      "format": "c_header",
      "symbol_prefix": "gfx__",
      "symbol": "pack_rgb",
      "max_bytes": 4096
    }
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "structuredContent": {
      "format": "c_header",
      "total_bytes": 214,
      "offset": 0,
      "truncated": false,
      "output": "typedef struct gfx__Rgb { uint8_t r; uint8_t g; uint8_t b; } gfx__Rgb;\\nuint32_t gfx__pack_rgb(gfx__Rgb c);\\n"
    }
  }
}`
    },
    hl_check_manifest: {
      method: "tools/call",
      desc: "Inspects h.toml and offline h.lock under --mcp-root, verifying memory-tier lattice compatibility and cached dependency markers.",
      meta: "4 ms · offline · read-only",
      req:
`{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "hl_check_manifest",
    "arguments": {
      "path": ".",
      "strict_memory": true
    }
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "structuredContent": {
      "ok": true,
      "package": "telemetry_core",
      "memory_model": "nogc",
      "dependencies": [
        { "name": "hl_nogc_io", "memory": "nogc", "cached_ok": true },
        { "name": "hl_linalg", "memory": "nogc", "cached_ok": true }
      ],
      "issues": []
    }
  }
}`
    },
    targets: {
      method: "resources/read",
      desc: "Built-in read-only MCP resources expose supported compiler targets, stdlib module index, and stdlib source files without touching the network.",
      meta: "2 ms · built-in resource",
      req:
`{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "resources/read",
  "params": {
    "uri": "hlc://targets"
  }
}`,
      res:
`{
  "jsonrpc": "2.0",
  "id": 6,
  "result": {
    "contents": [
      {
        "uri": "hlc://targets",
        "mimeType": "application/json",
        "text": {
          "host": "x86_64-linux-gnu",
          "targets": [
            "x86_64-linux-gnu",
            "aarch64-linux-gnu",
            "aarch64-apple-darwin",
            "x86_64-unknown-freebsd",
            "x86_64-windows-msvc",
            "x86_64-unknown-none-elf"
          ]
        }
      }
    ]
  }
}`
    }
  };

  const INSTALL = {
    curl: {
      note: "Downloads the v0.5.1 release tarball (Linux x86_64/ARM64, macOS ARM64, or FreeBSD x86_64), verifies SHA-256, and extracts into ~/.local.",
      code:
`curl -fsSL https://h-lang.dev/install.sh | sh`
    },
    windows: {
      note: "Verifies SHA-256, extracts to %LOCALAPPDATA%\\h, and adds bin\\ to User PATH. Needs VS C++ Build Tools (or --linker gnu). Unsigned exe may trigger SmartScreen.",
      code:
`irm https://h-lang.dev/install.ps1 | iex`
    },
    source: {
      note: "Bootstraps from C11, runs make test, and installs hlc and tools to ~/.local.",
      code:
`git clone https://github.com/hlangdev/h-lang.git
cd h-lang
make bootstrap
make test
./scripts/install.sh
hlc run examples/hello.hln`
    },
    nollvm: {
      note: "Builds with zero libLLVM and zero libgc. Includes C backend for .. in loops and hlc --mcp.",
      code:
`NO_LLVM=1 ./scripts/bootstrap.sh
./build/bin/hlc --backend c examples/hello.hln -o hello
./build/bin/hlc --emit-c examples/hello.hln -o hello.c`
    },
    pkg: {
      note: "Local path deps stay lockfile-free; remote GitHub/URL archives are SHA-256 locked in h.lock.",
      code:
`hlpkg seed myapp
hlpkg pin hllibs
hlpkg sync --locked
hlc build && hlc test`
    }
  };

  function setupTabs(selector, attr, onSelect) {
    const tabs = Array.from(document.querySelectorAll(selector));
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        const key = t.getAttribute(attr);
        tabs.forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        onSelect(key);
      });
    });
  }

  function showToast(msg) {
    let el = document.getElementById("site-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "site-toast";
      el.className = "site-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.innerHTML = CHECK_ICON + "<span>" + esc(msg) + "</span>";
    el.classList.add("is-visible");
    if (el._timer) clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2000);
  }

  function initCommandPalette() {
    const path = String(window.location.pathname || "/");
    const isSubdir = /\/(blog|hllib)\//.test(path);
    const isWikiSub = /\/wiki\/.+/.test(path);
    const rootPrefix = isWikiSub ? "../../" : (isSubdir || /\/wiki\/$/.test(path) ? "../" : "");

    const ITEMS = [
      { group: "Sections", title: "Overview", hint: "Language summary & features", keys: "overview features syntax", href: rootPrefix + "#overview" },
      { group: "Sections", title: "Interactive Code Explorer", hint: "Nil safety, @[nogc], C backend, MCP, loops", keys: "code hero sample run output", href: rootPrefix + "#code-explorer" },
      { group: "Sections", title: "Four Memory Tiers Dial", hint: "GC, @[nogc], --no-gc, --freestanding", keys: "memory gc nogc arena freestanding dial", href: rootPrefix + "#memory" },
      { group: "Sections", title: "Built-In MCP Explorer", hint: "Try hl_check, hl_diff_abi, hlc://targets", keys: "mcp server json rpc tools", href: rootPrefix + "#mcp" },
      { group: "Sections", title: "Benchmarks", hint: "Runtime, compile time, source distance", keys: "benchmarks hbench speed performance", href: rootPrefix + "#benchmarks" },
      { group: "Sections", title: "Get Started & Install", hint: "v0.5.1 downloads, curl, PowerShell, source", keys: "install download curl powershell source", href: rootPrefix + "#install" },
      { group: "Pages", title: "hllib API Reference", hint: "45 std/* modules & 31 hllibs packages", keys: "hllib stdlib packages docs", href: rootPrefix + "hllib/" },
      { group: "Pages", title: "Blog (H 0.5.1 Release)", hint: "Release notes and engineering posts", keys: "blog release 0.5.1 notes", href: rootPrefix + "blog/" },
      { group: "Pages", title: "Wiki Documentation", hint: "Guides, memory model, tooling, FFI", keys: "wiki docs guide tutorial", href: rootPrefix + "wiki/" },
      { group: "Pages", title: "GitHub Releases (v0.5.1)", hint: "Prebuilt binaries and SHA256SUMS.txt", keys: "github releases download v0.5.1", href: "https://github.com/hlangdev/h-lang/releases/tag/v0.5.1", external: true },
      { group: "Quick Copy", title: "Copy curl installer (Linux / macOS / FreeBSD)", hint: "curl -fsSL https://h-lang.dev/install.sh | sh", keys: "copy curl sh install linux macos freebsd", copy: "curl -fsSL https://h-lang.dev/install.sh | sh" },
      { group: "Quick Copy", title: "Copy PowerShell installer (Windows)", hint: "irm https://h-lang.dev/install.ps1 | iex", keys: "copy windows powershell irm install", copy: "irm https://h-lang.dev/install.ps1 | iex" },
      { group: "Quick Copy", title: "Copy hlc MCP server command", hint: "hlc --mcp --mcp-root .", keys: "copy mcp server command", copy: "hlc --mcp --mcp-root ." },
      { group: "Quick Actions", title: "Toggle Light / Dark Theme", hint: "Switch color theme", keys: "theme dark light mode", action: "theme" }
    ];

    const overlay = document.createElement("div");
    overlay.className = "cmdk-overlay";
    overlay.id = "cmdk-modal";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Quick jump command palette");
    overlay.innerHTML =
      '<div class="cmdk-dialog">' +
        '<div class="cmdk-head">' +
          '<svg class="cmdk-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16" y2="16"></line></svg>' +
          '<input class="cmdk-input" id="cmdk-input" type="search" placeholder="Jump to section, docs, or copy install command..." autocomplete="off" spellcheck="false">' +
          '<button class="cmdk-esc" type="button" id="cmdk-close">Esc</button>' +
        '</div>' +
        '<div class="cmdk-list" id="cmdk-list" role="listbox"></div>' +
        '<div class="cmdk-foot">' +
          '<span><kbd>&uarr;</kbd><kbd>&darr;</kbd> navigate</span>' +
          '<span><kbd>Enter</kbd> select</span>' +
          '<span><kbd>Esc</kbd> close</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    const input = document.getElementById("cmdk-input");
    const list = document.getElementById("cmdk-list");
    const closeBtn = document.getElementById("cmdk-close");
    const triggerBtn = document.getElementById("cmdk-trigger");
    let filtered = ITEMS.slice();
    let activeIdx = 0;

    function close() {
      overlay.hidden = true;
      document.body.classList.remove("is-modal-open");
      if (triggerBtn) triggerBtn.focus();
    }

    function runItem(item) {
      if (!item) return;
      if (item.copy) {
        copyText(item.copy, function () { showToast("Copied: " + item.copy); });
        close();
        return;
      }
      if (item.action === "theme") {
        const themeBtn = document.getElementById("theme-toggle");
        if (themeBtn) themeBtn.click();
        close();
        return;
      }
      close();
      if (item.external) {
        window.open(item.href, "_blank", "noopener");
      } else {
        window.location.href = item.href;
      }
    }

    function render() {
      const q = (input.value || "").trim().toLowerCase();
      filtered = ITEMS.filter(function (it) {
        if (!q) return true;
        const hay = (it.title + " " + it.hint + " " + it.keys + " " + it.group).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (activeIdx >= filtered.length) activeIdx = 0;
      if (!filtered.length) {
        list.innerHTML = '<div class="cmdk-empty">No matching sections or commands.</div>';
        return;
      }
      let html = "";
      let lastGroup = "";
      filtered.forEach(function (it, idx) {
        if (it.group !== lastGroup) {
          html += '<div class="cmdk-group">' + esc(it.group) + "</div>";
          lastGroup = it.group;
        }
        const badge = it.copy ? "Copy" : (it.external ? "GitHub" : (it.action ? "Action" : "Jump"));
        html +=
          '<button type="button" class="cmdk-item' + (idx === activeIdx ? " is-active" : "") + '" role="option" aria-selected="' + (idx === activeIdx ? "true" : "false") + '" data-cidx="' + idx + '">' +
            '<span class="cmdk-item-main">' +
              '<strong>' + esc(it.title) + '</strong>' +
              '<span>' + esc(it.hint) + '</span>' +
            '</span>' +
            '<span class="cmdk-tag">' + badge + '</span>' +
          '</button>';
      });
      list.innerHTML = html;
      list.querySelectorAll(".cmdk-item").forEach(function (btn) {
        btn.addEventListener("click", function () {
          runItem(filtered[Number(btn.getAttribute("data-cidx"))]);
        });
        btn.addEventListener("mouseenter", function () {
          activeIdx = Number(btn.getAttribute("data-cidx"));
          syncActive();
        });
      });
    }

    function syncActive() {
      list.querySelectorAll(".cmdk-item").forEach(function (btn) {
        const match = Number(btn.getAttribute("data-cidx")) === activeIdx;
        btn.classList.toggle("is-active", match);
        btn.setAttribute("aria-selected", match ? "true" : "false");
        if (match) btn.scrollIntoView({ block: "nearest" });
      });
    }

    function open() {
      overlay.hidden = false;
      document.body.classList.add("is-modal-open");
      input.value = "";
      activeIdx = 0;
      render();
      setTimeout(function () { input.focus(); }, 10);
    }

    if (triggerBtn) triggerBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (ev) {
      if (ev.target === overlay) close();
    });
    input.addEventListener("input", function () {
      activeIdx = 0;
      render();
    });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (filtered.length) { activeIdx = (activeIdx + 1) % filtered.length; syncActive(); }
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (filtered.length) { activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; syncActive(); }
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        runItem(filtered[activeIdx]);
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        close();
      }
    });

    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        if (overlay.hidden) open(); else close();
      } else if (ev.key === "Escape" && !overlay.hidden) {
        close();
      }
    });

    if (triggerBtn && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || "")) {
      const kbd = triggerBtn.querySelector(".cmdk-kbd");
      if (kbd) kbd.textContent = "Cmd K";
    }
  }

  function initVisualMicroInteractions() {
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    if (revealEls.length && !reducedMotion && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js-reveal-ready");
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -40px 0px", threshold: 0.06 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-revealed"); });
    }

    const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      document.querySelectorAll(".glow-card").forEach(function (card) {
        card.addEventListener("pointermove", function (ev) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", (ev.clientX - rect.left).toFixed(0) + "px");
          card.style.setProperty("--my", (ev.clientY - rect.top).toFixed(0) + "px");
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const root = document.documentElement;
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        root.setAttribute("data-theme", next);
        themeBtn.setAttribute("aria-label", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
        try { localStorage.setItem("h-site-theme", next); } catch (_) {}
      });
    }

    const menuBtn = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        const open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); });
      });
    }

    // Hero Interactive Code & Output Explorer
    let curSample = "nil";
    let inspectMode = false;
    const heroCode = document.getElementById("hero-code");
    const heroCmd = document.getElementById("hero-cmd");
    const heroOut = document.getElementById("hero-out");
    const heroCopy = document.getElementById("hero-copy");
    const heroModeBtn = document.getElementById("hero-mode-toggle");
    const heroSourcePane = document.getElementById("hero-source-pane");
    const heroInspectPane = document.getElementById("hero-inspect-pane");
    const heroInspectCmd = document.getElementById("hero-inspect-cmd");
    const heroInspectBadge = document.getElementById("hero-inspect-badge");
    const heroInspectCode = document.getElementById("hero-inspect-code");
    const heroInspectNote = document.getElementById("hero-inspect-note");

    function renderInspectBody(sample) {
      if (sample.inspectLang === "c") return highlightC(sample.inspectBody);
      if (sample.inspectLang === "json") return highlightJson(sample.inspectBody);
      return highlightTerm(sample.inspectBody);
    }

    function syncHeroMode() {
      if (!heroSourcePane || !heroInspectPane || !heroModeBtn) return;
      heroSourcePane.hidden = inspectMode;
      heroInspectPane.hidden = !inspectMode;
      heroModeBtn.setAttribute("aria-pressed", inspectMode ? "true" : "false");
      heroModeBtn.classList.toggle("is-active", inspectMode);
      heroModeBtn.textContent = inspectMode ? "View Source" : "Run / Output";
      if (inspectMode) {
        heroInspectPane.classList.remove("is-anim");
        void heroInspectPane.offsetWidth;
        heroInspectPane.classList.add("is-anim");
      }
    }

    function showSample(k) {
      const s = SAMPLES[k];
      if (!s || !heroCode) return;
      curSample = k;
      heroCode.innerHTML = highlightH(s.code);
      if (heroCmd) heroCmd.textContent = s.cmd;
      if (heroOut) heroOut.textContent = s.out;
      if (heroInspectCmd) heroInspectCmd.textContent = s.inspectCmd;
      if (heroInspectBadge) heroInspectBadge.textContent = s.inspectBadge;
      if (heroInspectCode) heroInspectCode.innerHTML = renderInspectBody(s);
      if (heroInspectNote) heroInspectNote.textContent = s.inspectNote;
      syncHeroMode();
    }

    if (heroCode) {
      setupTabs("#hero-tabs [data-sample]", "data-sample", function (k) {
        inspectMode = false;
        showSample(k);
      });
      if (heroModeBtn) {
        heroModeBtn.addEventListener("click", function () {
          inspectMode = !inspectMode;
          syncHeroMode();
        });
      }
      if (heroCopy) {
        heroCopy.addEventListener("click", function () {
          const text = inspectMode ? SAMPLES[curSample].inspectBody : SAMPLES[curSample].code;
          copyWithFlash(heroCopy, text);
        });
      }
      showSample("nil");
    }

    // Memory-Tier Interactive Dial
    const memSlider = document.getElementById("mem-slider");
    const memTabs = Array.from(document.querySelectorAll("#mem-tier-tabs [data-tier]"));
    const memCode = document.getElementById("mem-code");
    if (memSlider && memTabs.length && memCode) {
      let curTier = 0;
      const memBadge = document.getElementById("mem-spec-badge");
      const memTitle = document.getElementById("mem-spec-title");
      const memDesc = document.getElementById("mem-spec-desc");
      const memAlloc = document.getElementById("mem-spec-alloc");
      const memOverhead = document.getElementById("mem-spec-overhead");
      const memSafety = document.getElementById("mem-spec-safety");
      const memFlag = document.getElementById("mem-spec-flag");
      const memBest = document.getElementById("mem-spec-best");
      const memFile = document.getElementById("mem-file");
      const memNote = document.getElementById("mem-note");
      const memCopy = document.getElementById("mem-copy");

      function selectTier(idx) {
        const clamped = Math.max(0, Math.min(MEMORY_TIERS.length - 1, Number(idx) || 0));
        curTier = clamped;
        const t = MEMORY_TIERS[clamped];
        memSlider.value = String(clamped);
        memSlider.style.setProperty("--pct", ((clamped / 3) * 100).toFixed(1) + "%");
        memTabs.forEach(function (btn) {
          const active = Number(btn.getAttribute("data-tier")) === clamped;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (memBadge) memBadge.textContent = t.badge;
        if (memTitle) memTitle.textContent = t.title;
        if (memDesc) memDesc.textContent = t.desc;
        if (memAlloc) memAlloc.textContent = t.allocator;
        if (memOverhead) memOverhead.textContent = t.overhead;
        if (memSafety) memSafety.textContent = t.safety;
        if (memFlag) {
          memFlag.textContent = "$ " + t.flag;
          memFlag.dataset.origHtml = "$ " + esc(t.flag);
        }
        if (memBest) memBest.textContent = t.bestFor;
        if (memFile) memFile.textContent = t.file;
        memCode.innerHTML = highlightH(t.code);
        if (memNote) memNote.textContent = t.note;
      }

      memTabs.forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectTier(btn.getAttribute("data-tier"));
        });
      });
      memSlider.addEventListener("input", function () {
        selectTier(memSlider.value);
      });
      if (memFlag) {
        memFlag.addEventListener("click", function () {
          copyWithFlash(memFlag, MEMORY_TIERS[curTier].flag);
        });
      }
      if (memCopy) {
        memCopy.addEventListener("click", function () {
          copyWithFlash(memCopy, MEMORY_TIERS[curTier].code);
        });
      }
      selectTier(0);
    }

    // Built-in hlc --mcp Live Terminal Explorer
    const mcpToolBtns = Array.from(document.querySelectorAll("#mcp-tools [data-mcp]"));
    const mcpReq = document.getElementById("mcp-req");
    const mcpRes = document.getElementById("mcp-res");
    if (mcpToolBtns.length && mcpReq && mcpRes) {
      let curMcp = "hl_check";
      let mcpTimer = null;
      const mcpDesc = document.getElementById("mcp-desc");
      const mcpMeta = document.getElementById("mcp-meta");
      const mcpMethodTag = document.getElementById("mcp-method-tag");
      const mcpReplay = document.getElementById("mcp-replay");
      const mcpCopyReq = document.getElementById("mcp-copy-req");
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function animateResponse(jsonText) {
        if (mcpTimer) { clearInterval(mcpTimer); mcpTimer = null; }
        if (reducedMotion) {
          mcpRes.innerHTML = highlightJson(jsonText);
          return;
        }
        const lines = jsonText.split("\n");
        let shown = 0;
        mcpRes.innerHTML = "";
        mcpTimer = setInterval(function () {
          shown = Math.min(lines.length, shown + 2);
          mcpRes.innerHTML = highlightJson(lines.slice(0, shown).join("\n"));
          if (shown >= lines.length) {
            clearInterval(mcpTimer);
            mcpTimer = null;
          }
        }, 28);
      }

      function selectMcp(key, animate) {
        const sc = MCP_SCENARIOS[key];
        if (!sc) return;
        curMcp = key;
        mcpToolBtns.forEach(function (btn) {
          const active = btn.getAttribute("data-mcp") === key;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (mcpDesc) mcpDesc.textContent = sc.desc;
        if (mcpMeta) mcpMeta.textContent = sc.meta;
        if (mcpMethodTag) mcpMethodTag.textContent = sc.method;
        mcpReq.innerHTML = highlightJson(sc.req);
        if (animate) {
          animateResponse(sc.res);
        } else {
          if (mcpTimer) { clearInterval(mcpTimer); mcpTimer = null; }
          mcpRes.innerHTML = highlightJson(sc.res);
        }
      }

      mcpToolBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectMcp(btn.getAttribute("data-mcp"), true);
        });
      });
      if (mcpReplay) {
        mcpReplay.addEventListener("click", function () {
          selectMcp(curMcp, true);
        });
      }
      if (mcpCopyReq) {
        mcpCopyReq.addEventListener("click", function () {
          copyWithFlash(mcpCopyReq, MCP_SCENARIOS[curMcp].req);
        });
      }
      selectMcp("hl_check", false);
    }

    // Install tabs
    let curInstall = "curl";
    const installCode = document.getElementById("install-code");
    const installNote = document.getElementById("install-note");
    const installCopy = document.getElementById("install-copy");
    const installTabs = Array.from(document.querySelectorAll("#install-tabs [data-install]"));
    function showInstall(k) {
      curInstall = k;
      installCode.textContent = INSTALL[k].code;
      installNote.textContent = INSTALL[k].note;
    }
    function selectInstallTab(k) {
      if (!installCode || !INSTALL[k]) return;
      installTabs.forEach(function (x) { x.setAttribute("aria-selected", x.getAttribute("data-install") === k ? "true" : "false"); });
      showInstall(k);
    }
    if (installCode) {
      setupTabs("#install-tabs [data-install]", "data-install", showInstall);
      if (installCopy) installCopy.addEventListener("click", function () { copyWithFlash(installCopy, INSTALL[curInstall].code); });
      showInstall("curl");
    }

    // OS Download detection
    const dlBtn = document.getElementById("hero-download-btn");
    const dlLabel = document.getElementById("hero-download-label");
    const dlIcon = document.getElementById("hero-download-icon");
    if (dlBtn && dlLabel && dlIcon) {
      const OS_ICONS = {
        linux: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c-2.3 0-3.7 1.7-3.7 4.2 0 .9.2 1.7.4 2.4-.9 1.2-2.2 3-2.5 5.4-.2 1.5.2 2.8.8 3.6-.9.4-1.7 1.1-1.6 1.8.1.9 1.6 1.3 3.2 1.1 1-.1 1.8-.5 2.4-.9.6.2 1.4.2 2 0 .6.4 1.4.8 2.4.9 1.6.2 3.1-.2 3.2-1.1.1-.7-.7-1.4-1.6-1.8.6-.8 1-2.1.8-3.6-.3-2.4-1.6-4.2-2.5-5.4.2-.7.4-1.5.4-2.4 0-2.5-1.4-4.2-3.7-4.2zm-1.1 3.1a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4zm2.2 0a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4zM12 7.2c.9 0 1.8.4 1.8.8 0 .4-.9 1-1.8 1s-1.8-.6-1.8-1c0-.4.9-.8 1.8-.8zm0 3.2c1.8 0 3 1.9 3 4.3 0 1.8-.9 3.1-3 3.1s-3-1.3-3-3.1c0-2.4 1.2-4.3 3-4.3z"/></svg>',
        macos: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.36 12.68c-.02-2.16 1.76-3.2 1.84-3.25-1-1.47-2.56-1.67-3.12-1.69-1.33-.14-2.6.78-3.28.78-.68 0-1.72-.76-2.83-.74-1.45.02-2.8.85-3.55 2.15-1.52 2.63-.39 6.52 1.09 8.65.72 1.04 1.58 2.21 2.71 2.17 1.09-.04 1.5-.7 2.82-.7 1.31 0 1.68.7 2.83.68 1.17-.02 1.91-1.06 2.62-2.11.83-1.21 1.17-2.38 1.19-2.44-.03-.01-2.3-.88-2.32-3.5zM14.2 6.27c.6-.73 1.01-1.74.9-2.75-.87.04-1.93.58-2.55 1.31-.56.64-1.05 1.67-.92 2.66.97.08 1.97-.49 2.57-1.22z"/></svg>',
        windows: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.8 4.4v7H3v-5.9zm8.8-1.2L21 3v8.4h-9.2V4.3zM3 12.6h7.8v7L3 18.5v-5.9zm8.8 0H21V21l-9.2-1.3v-7.1z"/></svg>',
        freebsd: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.2 3.6c-.8.4-.7 2.2.2 3.9A7.8 7.8 0 0 0 4 10c0 4.5 3.6 8.2 8 8.2s8-3.7 8-8.2c0-.9-.1-1.7-.4-2.5.9-1.7 1-3.5.2-3.9-.8-.4-2.4.5-3.7 1.8A7.9 7.9 0 0 0 12 4.2c-1.5 0-2.9.4-4.1 1.2C6.6 4.1 5 3.2 4.2 3.6zM12 6.4a5.8 5.8 0 1 1 0 11.6 5.8 5.8 0 0 1 0-11.6z"/></svg>',
        generic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>'
      };
      const osBtns = Array.from(document.querySelectorAll(".os-btn[data-os]"));
      const installDlBtns = Array.from(document.querySelectorAll("[data-dl-os]"));
      function applyDownloadTarget(target) {
        dlLabel.textContent = target.label;
        dlIcon.innerHTML = OS_ICONS[target.icon] || OS_ICONS.generic;
        dlBtn.href = target.href;
        osBtns.forEach(function (btn) {
          btn.classList.toggle("is-active", btn.getAttribute("data-os") === target.btnOs);
        });
        if (installDlBtns.length > 0) {
          const activeKey = target.dlKey || "linux";
          installDlBtns.forEach(function (btn) {
            const match = btn.getAttribute("data-dl-os") === activeKey;
            btn.classList.toggle("btn-primary", match);
            btn.classList.toggle("btn-outline", !match);
          });
        }
        if (target.os === "windows") {
          selectInstallTab("windows");
        } else if (target.os === "freebsd" || target.os === "macos" || target.os === "linux") {
          selectInstallTab("curl");
        }
      }

      let savedOs = null;
      try { savedOs = localStorage.getItem("h-site-os"); } catch (_) {}
      const initialTarget = (savedOs && DOWNLOAD_TARGETS[savedOs])
        ? DOWNLOAD_TARGETS[savedOs]
        : detectDownloadTarget(navigator);
      applyDownloadTarget(initialTarget);

      osBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const osKey = btn.getAttribute("data-os");
          if (osKey && DOWNLOAD_TARGETS[osKey]) {
            try { localStorage.setItem("h-site-os", osKey); } catch (_) {}
            applyDownloadTarget(DOWNLOAD_TARGETS[osKey]);
          }
        });
      });

      if (!savedOs && navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === "function") {
        navigator.userAgentData.getHighEntropyValues(["architecture", "platform"]).then(function (vals) {
          if (!vals) return;
          const nextNav = {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            oscpu: navigator.oscpu,
            maxTouchPoints: navigator.maxTouchPoints,
            userAgentData: { platform: vals.platform || navigator.userAgentData.platform }
          };
          applyDownloadTarget(detectDownloadTarget(nextNav, vals.architecture));
        }).catch(function () {});
      }
    }

    initCommandPalette();
    initVisualMicroInteractions();
  });
})();
