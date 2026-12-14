(function () {
  "use strict";

  const KEYWORDS = new Set([
    "def", "mut", "end", "struct", "union", "class", "enum", "interface", "const",
    "if", "elsif", "else", "unless", "while", "for", "in", "match", "when",
    "break", "next", "return", "extern", "import", "and", "or", "not",
    "do", "with_arena", "defer", "fn", "yield"
  ]);
  const CONSTANTS = new Set(["true", "false", "nil", "self"]);
  const MULTI_OPS = [
    "...", "..=", "..", "&.", ".*", "??", "->", "<<=", ">>=", "<<", ">>",
    "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "&&", "||"
  ];
  const SINGLE_OPS = new Set(["=", "+", "-", "*", "/", "%", "<", ">", "!", "&", "|", "^", "~", "?"]);
  const VARIANT_PREV = new Set(["", "when", "return", "=", ",", "(", "[", "->"]);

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

  function copyWithFlash(btn, text) {
    const label = btn.textContent;
    const done = function () {
      btn.classList.add("is-copied");
      btn.textContent = "Copied";
      setTimeout(function () { btn.classList.remove("is-copied"); btn.textContent = label; }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } finally { document.body.removeChild(ta); }
    }
  }

  const RELEASE_BASE = "https://github.com/buntatoes/h-lang/releases/download/v0.4.1/";
  const DOWNLOAD_TARGETS = {
    freebsd: {
      os: "freebsd",
      btnOs: "freebsd",
      dlKey: "freebsd",
      label: "Download H for FreeBSD",
      href: RELEASE_BASE + "h-0.4.1-freebsd-x86_64.tar.gz",
      icon: "freebsd"
    },
    windows: {
      os: "windows",
      btnOs: "windows",
      dlKey: "windows",
      label: "Download H for Windows",
      href: RELEASE_BASE + "h-0.4.1-windows-x86_64.zip",
      icon: "windows"
    },
    macos: {
      os: "macos",
      btnOs: "macos",
      dlKey: "macos",
      label: "Download H for macOS",
      href: RELEASE_BASE + "h-0.4.1-macos-arm64.tar.gz",
      icon: "macos"
    },
    linux: {
      os: "linux",
      btnOs: "linux",
      dlKey: "linux",
      label: "Download H for Linux",
      href: RELEASE_BASE + "h-0.4.1-linux-x86_64.tar.gz",
      icon: "linux"
    },
    "linux-arm64": {
      os: "linux",
      btnOs: "linux",
      dlKey: "linux-arm64",
      label: "Download H for Linux ARM64",
      href: RELEASE_BASE + "h-0.4.1-linux-aarch64.tar.gz",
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
    vec2: {
      cmd: "$ hlc run vec2.hln",
      out: "pos=(4, 3) len2=25 sum=15",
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

def main() -> I32
  pos = Vec2.new(3.0, 4.0) + Vec2.new(1.0, -1.0)
  total = 0
  for i in 1..=5
    total += i
  end
  puts("pos=(#{pos.x}, #{pos.y}) len2=#{pos.length_sq} sum=#{total}")
  0
end`
    },
    nil: {
      cmd: "$ hlc run nil.hln",
      out: "kept=false\nparsed=42",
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
    ffi: {
      cmd: "$ hlc -c --no-gc --freestanding --symbol-prefix gfx__ --emit-c-header gfx.h mod.hln -o mod.o",
      out: "mod.o (544 B ELF)  |  gfx.h",
      code:
`@[repr(C)]
struct Rgb
  r: U8
  g: U8
  b: U8
end

@[nogc]
def pack_rgb(c: Rgb) -> U32
  c.r.to_u32 | (c.g.to_u32 << 8) | (c.b.to_u32 << 16)
end`
    }
  };

  const INSTALL = {
    curl: {
      note: "Downloads the latest release tarball (Linux x86_64/ARM64, macOS ARM64, or FreeBSD x86_64), verifies SHA-256, and extracts into ~/.local.",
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
`git clone https://github.com/buntatoes/h-lang.git
cd h-lang
make bootstrap
make test
./scripts/install.sh
hlc run examples/hello.hln`
    },
    nollvm: {
      note: "Builds with zero libLLVM and zero libgc.",
      code:
`NO_LLVM=1 ./scripts/bootstrap.sh
./build/bin/hlc --backend c examples/hello.hln -o hello
./build/bin/hlc --emit-c examples/hello.hln -o hello.c`
    },
    pkg: {
      note: "Local path deps stay lockfile-free; remote GitHub/URL archives are SHA-256 locked in h.lock.",
      code:
`hlpkg seed myapp
hlpkg pin owner/router@v0.1.0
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

    let curSample = "vec2";
    const heroCode = document.getElementById("hero-code");
    const heroCmd = document.getElementById("hero-cmd");
    const heroOut = document.getElementById("hero-out");
    const heroCopy = document.getElementById("hero-copy");
    function showSample(k) {
      curSample = k;
      heroCode.innerHTML = highlightH(SAMPLES[k].code);
      heroCmd.textContent = SAMPLES[k].cmd;
      heroOut.textContent = SAMPLES[k].out;
    }
    if (heroCode) {
      setupTabs("#hero-tabs [data-sample]", "data-sample", showSample);
      if (heroCopy) heroCopy.addEventListener("click", function () { copyWithFlash(heroCopy, SAMPLES[curSample].code); });
      showSample("vec2");
    }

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
  });
})();
