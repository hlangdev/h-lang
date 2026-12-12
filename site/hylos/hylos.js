(function () {
  "use strict";

  var HYLOS_DOWNLOAD = {
    version: "v0.1",
    r2BaseUrl: "https://pub-2ccc5827ef634b26a4a694e37533a2ec.r2.dev/hylos/v0.1",
    imageName: "hylos-v0.1-amd64-zfs.img.xz",
    sumsName: "SHA256SUMS.txt",
    sha256: "8d9ab6f2c027e118f4d8643f6b6fe9a2cf533e6b992e37860be27eb2f10b1456"
  };

  var KNOWN_SUMS = {
    "8d9ab6f2c027e118f4d8643f6b6fe9a2cf533e6b992e37860be27eb2f10b1456": "hylos-v0.1-amd64-zfs.img.xz",
    "101eb385651c4502d63cdd0a55b6d6e650dd5aea638f1107923c5562cd03d5cd": "hylos-v0.1-uefi-esp-x86_64.img.xz",
    "1a6f00503c69f5993cc2b1191fea58a4a3b233abb384facf2dfbb7aa763b64c8": "hylos-v0.1-freebsd-x86_64-arm64.tar.gz",
    "8cff134dc997d597cc25ac37558d9e1617b3e7221eb46ed9e6ef89d44b91dd4d": "hylos-v0.1-linux-x86_64.tar.gz"
  };

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // --- 0. Pure-H WebAssembly Core Engine (hylos_core.wasm) ---
  var wasmEx = null;
  var wasmReady = false;
  var wasmPill = document.getElementById("hy-wasm-pill");
  var gopCanvas = document.getElementById("uefi-gop-canvas");
  var gopBanner = document.getElementById("hy-gop-css-banner");

  function wasmReadCstr(ptr) {
    if (!wasmEx || !ptr) return "";
    var mem = new Uint8Array(wasmEx.memory.buffer);
    var end = ptr;
    while (end < mem.length && mem[end] !== 0) end++;
    return new TextDecoder().decode(mem.subarray(ptr, end));
  }

  function wasmWriteCstr(ptr, str) {
    if (!wasmEx || !ptr) return;
    var mem = new Uint8Array(wasmEx.memory.buffer);
    var bytes = new TextEncoder().encode(String(str || ""));
    var n = Math.min(bytes.length, 127);
    mem.set(bytes.subarray(0, n), ptr);
    mem[ptr + n] = 0;
  }

  function renderUefiGop() {
    var hasLoader = uefiHasLoader ? (uefiHasLoader.checked ? 1 : 0) : 1;
    if (wasmReady && wasmEx && gopCanvas && gopCanvas.getContext) {
      wasmEx.hylos_wasm_gop_render(selectedIdx, hasLoader);
      var fbPtr = wasmEx.hylos_wasm_gop_fb_ptr();
      var pixels = new Uint8ClampedArray(wasmEx.memory.buffer, fbPtr, 640 * 84 * 4);
      var imgData = new ImageData(new Uint8ClampedArray(pixels), 640, 84);
      gopCanvas.getContext("2d").putImageData(imgData, 0, 0);
      gopCanvas.hidden = false;
      if (gopBanner) gopBanner.classList.add("has-wasm");
    } else if (gopCanvas) {
      gopCanvas.hidden = true;
      if (gopBanner) gopBanner.classList.remove("has-wasm");
    }
  }

  function loadHylosWasm() {
    if (typeof WebAssembly === "undefined" || typeof fetch === "undefined") {
      if (wasmPill) wasmPill.textContent = "WASM: JS FALLBACK";
      return;
    }
    var onLoaded = function (result) {
      wasmEx = result.instance.exports;
      if (wasmEx.__wasm_call_ctors) wasmEx.__wasm_call_ctors();
      wasmReady = true;
      if (wasmPill) {
        wasmPill.textContent = "WASM: hylos_core.wasm ACTIVE";
        wasmPill.classList.add("is-ready");
      }
      if (wasmEx.hylos_wasm_sg_reset_default) {
        wasmEx.hylos_wasm_sg_reset_default();
      }
      renderUefiGop();
      updatePlanner();
      updateValidators();
      updatePciProber();
      renderDag();
      updateMtLab();
    };
    var fetchWasm = function (url) {
      return fetch(url).then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.arrayBuffer();
      });
    };
    fetchWasm("hylos_core.wasm")
      .catch(function () { return fetchWasm("/hylos/hylos_core.wasm"); })
      .then(function (buf) {
        return WebAssembly.instantiate(buf);
      })
      .then(onLoaded)
      .catch(function () {
        if (wasmPill) wasmPill.textContent = "WASM: JS FALLBACK";
      });
  }

  // --- 1. Interactive Crimson Facet & Filament Canvas ---
  var canvas = document.getElementById("hylos-canvas");
  var fxBtn = document.getElementById("hy-fx-btn");
  var fxReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var shockwaves = [];

  function spawnPulse(x, y, color) {
    if (fxReduced) return;
    shockwaves.push({
      x: x != null ? x : window.innerWidth * 0.5,
      y: y != null ? y : window.innerHeight * 0.42,
      r: 12,
      maxR: 320,
      alpha: 0.75,
      color: color || "225,29,72"
    });
  }

  if (fxBtn) {
    if (fxReduced) fxBtn.textContent = "FX: CALM";
    fxBtn.addEventListener("click", function () {
      fxReduced = !fxReduced;
      fxBtn.textContent = fxReduced ? "FX: CALM" : "FX: FULL";
    });
  }

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var shards = [];
    var pointer = { x: -999, y: -999 };

    var initShards = function () {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      shards = [];
      var count = Math.min(34, Math.max(14, Math.floor(window.innerWidth / 44)));
      for (var i = 0; i < count; i++) {
        shards.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: 18 + Math.random() * 40,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.006,
          hue: i % 5 === 0 ? "20,184,166" : i % 2 === 0 ? "251,113,133" : "225,29,72"
        });
      }
    };
    initShards();
    window.addEventListener("resize", initShards);
    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });
    window.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("button,a,input,select")) return;
      spawnPulse(e.clientX, e.clientY, "251,113,133");
    });

    var drawFrame = function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var speedScale = fxReduced ? 0.15 : 1;

      for (var i = 0; i < shards.length; i++) {
        var s = shards[i];
        s.x += s.vx * speedScale;
        s.y += s.vy * speedScale;
        s.rot += s.vrot * speedScale;
        if (s.x < -70) s.x = canvas.width + 70;
        if (s.x > canvas.width + 70) s.x = -70;
        if (s.y < -70) s.y = canvas.height + 70;
        if (s.y > canvas.height + 70) s.y = -70;

        var dx = s.x - pointer.x;
        var dy = s.y - pointer.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var boost = dist < 240 ? (1 - dist / 240) * 0.18 : 0;

        if (!fxReduced && dist < 210) {
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = "rgba(" + s.hue + "," + ((1 - dist / 210) * 0.18).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s.r);
        ctx.lineTo(s.r * 0.86, s.r * 0.62);
        ctx.lineTo(-s.r * 0.82, s.r * 0.36);
        ctx.closePath();
        ctx.fillStyle = "rgba(" + s.hue + "," + (0.04 + boost).toFixed(3) + ")";
        ctx.strokeStyle = "rgba(" + s.hue + "," + (0.14 + boost * 1.4).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      for (var w = shockwaves.length - 1; w >= 0; w--) {
        var sw = shockwaves[w];
        sw.r += 7;
        sw.alpha *= 0.94;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(" + sw.color + "," + sw.alpha.toFixed(3) + ")";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (sw.r > sw.maxR || sw.alpha < 0.02) shockwaves.splice(w, 1);
      }

      requestAnimationFrame(drawFrame);
    };
    requestAnimationFrame(drawFrame);
  }

  // --- 2. 3D Logo Stage Tilt & Specular Glare ---
  var logoStage = document.getElementById("logo-stage");
  if (logoStage) {
    logoStage.addEventListener("pointermove", function (e) {
      var rect = logoStage.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rx = (py - 0.5) * -16;
      var ry = (px - 0.5) * 16;
      logoStage.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      logoStage.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      logoStage.style.transform = "perspective(520px) rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg)";
    });
    logoStage.addEventListener("pointerleave", function () {
      logoStage.style.transform = "none";
      logoStage.style.setProperty("--mx", "50%");
      logoStage.style.setProperty("--my", "50%");
    });
  }

  // --- 3. 3-Stage Interactive OS Simulator ---
  var uefiView = document.getElementById("uefi-view");
  var bootView = document.getElementById("boot-view");
  var desktopView = document.getElementById("desktop-view");
  var bootLogOutput = document.getElementById("boot-log-output");
  var bootBar = document.getElementById("boot-progress-bar");
  var bootStepLabel = document.getElementById("boot-step-label");
  var termOutput = document.getElementById("term-output");
  var termForm = document.getElementById("term-form");
  var termInput = document.getElementById("term-input");
  var termPromptLabel = document.getElementById("term-prompt-label");
  var stageLabel = document.getElementById("sim-stage-label");
  var monitorTitle = document.getElementById("monitor-title");
  var uefiItems = Array.prototype.slice.call(document.querySelectorAll(".hy-uefi-item"));
  var gopPips = Array.prototype.slice.call(document.querySelectorAll("#gop-pips .pip"));
  var uefiStatus = document.getElementById("uefi-status");
  var uefiLoaderDot = document.getElementById("uefi-loader-dot");
  var uefiLoaderLine = document.getElementById("uefi-loader-line");
  var uefiCfgDefault = document.getElementById("uefi-cfg-default");
  var uefiHasLoader = document.getElementById("uefi-has-loader");
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll(".hy-stage-tab"));
  var powerOffScreen = document.getElementById("hy-poweroff-screen");

  var selectedIdx = 0;
  var bootTimers = [];
  var isSafeMode = false;
  var currentStab = "services";
  var activeWs = 1;
  var cmdHistory = [];
  var histPtr = -1;
  var simClockMs = 10000;
  var cycleInjected = false;
  var bootEnvironments = [
    { name: "default", active: "NR", mount: "/", space: "5.01G", created: "2026-12-12 03:24" }
  ];

  var serviceState = [
    { id: 0, name: "zfs-mount", policy: "never", deps: [], state: "running", restarts: 0, lastExit: 0, backoffMs: 0 },
    { id: 1, name: "hylos-hw", policy: "on_failure", deps: ["zfs-mount"], state: "running", restarts: 0, lastExit: 0, backoffMs: 0 },
    { id: 2, name: "seatd", policy: "always", deps: ["hylos-hw"], state: "running", restarts: 0, lastExit: 0, backoffMs: 0 },
    { id: 3, name: "hylos-net", policy: "always", deps: ["hylos-hw"], state: "running", restarts: 0, lastExit: 0, backoffMs: 0 },
    { id: 4, name: "hyprland-session", policy: "on_failure", deps: ["seatd", "hylos-net"], state: "running", restarts: 0, lastExit: 0, backoffMs: 0 }
  ];

  function clearBootTimers() {
    while (bootTimers.length) clearTimeout(bootTimers.pop());
  }

  function setActiveStageTab(stage) {
    stageTabs.forEach(function (t) {
      t.classList.toggle("is-active", t.getAttribute("data-stage") === stage);
    });
  }

  function pushMakoToast(title, body) {
    var stack = document.getElementById("hy-mako-stack");
    if (!stack) return;
    var el = document.createElement("div");
    el.className = "hy-mako-toast";
    el.innerHTML = "<strong>" + escHtml(title) + "</strong><span>" + escHtml(body) + "</span>";
    stack.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function setUefiSelected(idx) {
    selectedIdx = (idx + 4) % 4;
    uefiItems.forEach(function (btn, i) {
      var active = i === selectedIdx;
      btn.classList.toggle("is-selected", active);
      btn.querySelector(".hy-arrow").textContent = active ? ">" : "\u00a0";
    });
    gopPips.forEach(function (pip, i) {
      pip.classList.toggle("is-active", i === selectedIdx);
    });
    renderUefiGop();
  }

  function syncUefiLoaderState() {
    var hasLoader = uefiHasLoader ? uefiHasLoader.checked : true;
    if (uefiLoaderDot) {
      uefiLoaderDot.classList.toggle("is-warn", !hasLoader);
      uefiLoaderDot.title = hasLoader ? "FreeBSD loader.efi detected" : "FreeBSD loader.efi not installed on ESP";
    }
    if (uefiLoaderLine) {
      uefiLoaderLine.innerHTML = hasLoader
        ? '  Kernel loader: <code>\\EFI\\freebsd\\loader.efi</code> <span class="hy-ok">[DETECTED]</span>'
        : '  Kernel loader: <code>\\EFI\\freebsd\\loader.efi</code> <span class="hy-warn">[NOT INSTALLED YET]</span>';
    }
    renderUefiGop();
  }

  if (uefiHasLoader) uefiHasLoader.addEventListener("change", syncUefiLoaderState);
  if (uefiCfgDefault) {
    uefiCfgDefault.addEventListener("change", function () {
      setUefiSelected(uefiCfgDefault.value === "safemode" ? 1 : 0);
    });
  }

  function showUefiStage() {
    clearBootTimers();
    uefiView.hidden = false;
    bootView.hidden = true;
    desktopView.hidden = true;
    if (powerOffScreen) powerOffScreen.hidden = true;
    setActiveStageTab("uefi");
    stageLabel.textContent = "STAGE: UEFI BOOT MANAGER";
    monitorTitle.textContent = "OVMF x86_64 // \\EFI\\BOOT\\BOOTX64.EFI (1280×800 GOP)";
    uefiStatus.textContent = "  [Up/Down] Select   [Enter] Boot   [S] Shutdown";
    setUefiSelected(uefiCfgDefault && uefiCfgDefault.value === "safemode" ? 1 : 0);
  }

  function calcArcMib(ramMib) {
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_zfs_arc_max) {
      return Number(wasmEx.hylos_wasm_zfs_arc_max(BigInt(Math.max(0, Math.floor(ramMib)))));
    }
    if (ramMib <= 0) return 0;
    var half = Math.floor(ramMib / 2);
    var quarter = Math.floor(ramMib / 4);
    if (quarter > 16384) return 16384;
    if (quarter < 512) return Math.min(512, half);
    return quarter;
  }

  function buildFastfetchHtml() {
    var ramGib = Number(document.getElementById("range-ram").value || 64);
    var ramMib = ramGib * 1024;
    var arcMib = calcArcMib(ramMib);
    var gpuSel = document.getElementById("sel-gpu").value;
    var gpuName = gpuSel === "amd" ? "AMD Radeon RX (drm-66-kmod / amdgpu)" :
                  gpuSel === "intel" ? "Intel Graphics (drm-66-kmod / i915kms)" :
                  "NVIDIA GeForce / RTX (nvidia-drm)";
    var lines = [
      '  <span class="c1">,▄                        </span><span class="c2">▄,</span>     <span class="c2">hylos</span>@<span class="c2">hylos</span>',
      ' <span class="c1">▐██▄     ▄▄████</span><span class="c2">████▄▄     ▄██▌</span>    <span class="c3">-------------------------</span>',
      ' <span class="c1">▐████▄ ▄███████</span><span class="c2">███████▄ ▄██</span><span class="c3">██▌</span>    <span class="c1">OS:</span>         Hylos 0.1.0 (FreeBSD 15)',
      '  <span class="c1">▀███████████</span><span class="c2">███████████</span><span class="c3">████▀</span>     <span class="c1">Kernel:</span>     FreeBSD 15.0-RELEASE amd64',
      '   <span class="c1">▄██████</span><span class="c4">████</span><span class="c2">████</span><span class="c4">████</span><span class="c2">███</span><span class="c3">███▄</span>      <span class="c1">Bootloader:</span> Pure-H UEFI (BOOTX64.EFI)',
      '  <span class="c1">████████</span><span class="c4">████</span><span class="c2">████</span><span class="c4">████</span><span class="c2">███</span><span class="c3">█████</span>     <span class="c1">Init:</span>       hylos-init (Pure-H)',
      ' <span class="c1">▐███████</span><span class="c2">█</span><span class="c4">████</span><span class="c2">████</span><span class="c4">████</span><span class="c2">██</span><span class="c3">██████▌</span>    <span class="c1">WM:</span>         ' + (isSafeMode ? "Single-User VT Console (-s)" : "Hyprland (Wayland + seatd)"),
      ' <span class="c1">▐██████</span><span class="c2">██</span><span class="c4">████</span><span class="c2">████</span><span class="c4">████</span><span class="c2">█</span><span class="c3">███████▌</span>    <span class="c1">GPU:</span>        ' + escHtml(gpuName),
      ' <span class="c1">▐█████</span><span class="c2">███</span><span class="c4">████████████</span><span class="c2">█</span><span class="c3">███████▌</span>    <span class="c1">Storage:</span>    OpenZFS + GELI AES-XTS-256',
      ' <span class="c1">▐████</span><span class="c2">████</span><span class="c4">████████████</span><span class="c3">████████▌</span>    <span class="c1">ZFS ARC:</span>    ' + arcMib + ' MiB max',
      ' <span class="c1">▐███</span><span class="c2">█████</span><span class="c4">████</span><span class="c2">██</span><span class="c3">██</span><span class="c4">████</span><span class="c3">████████▌</span>    <span class="c1">Memory:</span>     ' + ramMib + ' MiB',
      ' <span class="c1">▐██</span><span class="c2">██████</span><span class="c4">████</span><span class="c2">█</span><span class="c3">███</span><span class="c4">████</span><span class="c3">████████▌</span>    <span class="c1">Language:</span>   H (hlc 0.4.0' + (wasmReady ? " · WASM" : "") + ')',
      '  <span class="c2">████████</span><span class="c4">████</span><span class="c3">████</span><span class="c4">████</span><span class="c3">████████</span>',
      '   <span class="c2">▀███████████</span><span class="c3">█████████████▀</span>      <span class="c1">███</span><span class="c2">███</span><span class="c3">███</span><span class="c4">███</span>',
      '     <span class="c2">▀████████</span><span class="c3">████████████▀</span>',
      '       <span class="c2">▀▀████</span><span class="c3">██████████▀▀</span>',
      '           <span class="c3">▀▀▀▀▀▀▀▀▀▀</span>'
    ];
    return lines.join("\n");
  }

  function appendTerm(html) {
    termOutput.insertAdjacentHTML("beforeend", html + "\n");
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function syncWaybarStats() {
    var gpuSel = document.getElementById("sel-gpu").value;
    var ramGib = Number(document.getElementById("range-ram").value || 64);
    var arcGib = (calcArcMib(ramGib * 1024) / 1024).toFixed(1).replace(/\.0$/, "");
    var hwPill = document.getElementById("wb-hw-pill");
    var arcPill = document.getElementById("wb-arc-pill");
    if (hwPill) hwPill.textContent = gpuSel === "amd" ? "amdgpu" : gpuSel === "intel" ? "i915kms" : "nvidia-drm";
    if (arcPill) arcPill.textContent = "ARC " + arcGib + "G";
  }

  function showDesktopStage(safeMode) {
    clearBootTimers();
    isSafeMode = !!safeMode;
    uefiView.hidden = true;
    bootView.hidden = true;
    desktopView.hidden = false;
    if (powerOffScreen) powerOffScreen.hidden = true;
    setActiveStageTab("desktop");

    var winFoot = document.getElementById("win-foot");
    var winSide = document.getElementById("win-side");
    var grid = document.getElementById("hy-hypr-grid");
    if (winFoot) winFoot.hidden = false;
    if (winSide) winSide.hidden = isSafeMode;
    if (grid) grid.classList.toggle("is-single", isSafeMode);

    termPromptLabel.textContent = isSafeMode ? "root@hylos:~ #" : "hylos@hylos:~ $";
    stageLabel.textContent = isSafeMode ? "STAGE: FREEBSD SINGLE-USER (-s)" : "STAGE: HYPRLAND WAYLAND SESSION";
    monitorTitle.textContent = isSafeMode
      ? "VT(efifb) // FreeBSD 15 Single-User Shell (-s)"
      : "Hyprland (seatd + dbus) // Hylos 0.1 Desktop";
    document.getElementById("wb-layout-pill").textContent = isSafeMode ? "vt(-s)" : "dwindle";
    syncWaybarStats();
    renderSideTab(currentStab);

    termOutput.innerHTML = "";
    appendTerm(
      '<span class="ct">Hylos 0.1 ready.</span> ' +
      (isSafeMode ? 'Booted with LoadOptions: <span class="c1">-s</span> (DRM skipped).' : 'Logged in as <span class="c4">hylos</span> under Hyprland + seatd.') +
      '\nType <span class="c1">help</span> or click a chip below.\n'
    );
    appendTerm(buildFastfetchHtml());
    pushMakoToast(
      isSafeMode ? "Safe Mode Active" : "Hyprland Session Ready",
      isSafeMode ? "Single-user shell (-s) without DRM." : "Waybar, mako, and foot started via seatd."
    );
    spawnPulse(window.innerWidth * 0.5, 240, "20,184,166");
  }

  function startBootStage(safeMode) {
    if (uefiHasLoader && !uefiHasLoader.checked) {
      uefiStatus.textContent = "  [HYLOS-BOOT] FreeBSD loader.efi not yet staged on ESP. Toggle loader.efi checkbox below to boot.";
      return;
    }
    clearBootTimers();
    isSafeMode = !!safeMode;
    uefiView.hidden = true;
    bootView.hidden = false;
    desktopView.hidden = true;
    if (powerOffScreen) powerOffScreen.hidden = true;
    setActiveStageTab("boot");
    bootLogOutput.innerHTML = "";
    bootBar.style.width = "0%";
    stageLabel.textContent = safeMode ? "STAGE: BOOTING SAFE MODE (-s)" : "STAGE: CHAINLOADING FREEBSD 15";
    monitorTitle.textContent = "Hylos Boot // FreeBSD 15.0-RELEASE (OpenZFS)";

    var steps = [
      { msg: '<span class="c1">[HYLOS-BOOT]</span> Pure-H UEFI Boot Manager v0.1.0 (PE32+)', label: "UEFI GOP initialized (1280x800 BGRX)" },
      { msg: '<span class="c1">[HYLOS-BOOT]</span> Building EFI_DEVICE_PATH_PROTOCOL → \\EFI\\freebsd\\loader.efi' + (safeMode ? ' (LoadOptions: -s)' : ''), label: "Constructing UEFI Device Path..." },
      { msg: '<span class="ct">FreeBSD/amd64 EFI loader, Revision 3.0</span>', label: "Handing off to FreeBSD loader.efi..." },
      { msg: '<span class="cm">   Setting currdev to zfs:zroot/ROOT/default:</span>', label: "Mounting OpenZFS pool zroot..." },
      { msg: 'Loading /boot/kernel/kernel ... <span class="ct">ok</span>', label: "Loading FreeBSD 15.0-RELEASE kernel..." },
      { msg: 'Loading /boot/kernel/zfs.ko ... <span class="ct">ok</span>', label: "Loading OpenZFS kernel module..." },
      { msg: '<span class="c4">---&lt;&lt;BOOT&gt;&gt;---</span>  FreeBSD 15.0-RELEASE releng/15.0 GENERIC amd64', label: "Booting FreeBSD 15.0 kernel..." },
      { msg: 'hylos-init (PID 1): zfs-mount → hylos-hw → seatd → hylos-net → ' + (safeMode ? 'single-user' : 'hyprland-session'), label: "Running Kahn topological service graph..." }
    ];

    steps.forEach(function (step, i) {
      bootTimers.push(setTimeout(function () {
        bootLogOutput.insertAdjacentHTML("beforeend", step.msg + "\n");
        bootLogOutput.scrollTop = bootLogOutput.scrollHeight;
        bootBar.style.width = Math.round(((i + 1) / steps.length) * 100) + "%";
        bootStepLabel.textContent = step.label;
        if (i === steps.length - 1) {
          bootTimers.push(setTimeout(function () {
            showDesktopStage(safeMode);
          }, 340));
        }
      }, i * 165));
    });
  }

  function triggerPowerOff() {
    clearBootTimers();
    uefiView.hidden = true;
    bootView.hidden = true;
    desktopView.hidden = false;
    if (powerOffScreen) powerOffScreen.hidden = false;
    stageLabel.textContent = "STAGE: HALTED (EFI_RESET_SHUTDOWN)";
    monitorTitle.textContent = "OVMF // System Powered Off";
  }

  function activateUefiEntry(idx) {
    setUefiSelected(idx);
    if (idx === 0) {
      startBootStage(false);
    } else if (idx === 1) {
      startBootStage(true);
    } else if (idx === 2) {
      var defCfg = uefiCfgDefault ? uefiCfgDefault.value : "freebsd15";
      uefiStatus.textContent =
        "  [HYLOS-BOOT] Diagnostics: UEFI 2.7 | 1280x800 BGRX GOP | Pure-H PE32+ | \\EFI\\hylos\\boot.cfg (default=" + defCfg + ").";
    } else if (idx === 3) {
      triggerPowerOff();
    }
  }

  uefiItems.forEach(function (btn, i) {
    btn.addEventListener("click", function () { activateUefiEntry(i); });
  });
  uefiView.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") { e.preventDefault(); setUefiSelected(selectedIdx - 1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setUefiSelected(selectedIdx + 1); }
    else if (e.key === "Enter") { e.preventDefault(); activateUefiEntry(selectedIdx); }
    else if (e.key === "s" || e.key === "S") { e.preventDefault(); activateUefiEntry(3); }
  });

  stageTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var st = tab.getAttribute("data-stage");
      if (st === "uefi") showUefiStage();
      else if (st === "boot") startBootStage(false);
      else if (st === "desktop") showDesktopStage(false);
    });
  });

  document.getElementById("sim-reboot-btn").addEventListener("click", showUefiStage);
  document.getElementById("sim-power-btn").addEventListener("click", triggerPowerOff);
  document.getElementById("wb-reboot-btn").addEventListener("click", showUefiStage);
  document.getElementById("boot-skip-btn").addEventListener("click", function () { showDesktopStage(isSafeMode); });
  document.getElementById("power-on-btn").addEventListener("click", showUefiStage);

  function switchWorkspace(ws) {
    activeWs = Number(ws);
    document.querySelectorAll("#wb-workspaces .hy-ws").forEach(function (btn) {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-ws")) === activeWs);
    });
    if (activeWs === 1) renderSideTab("services");
    else if (activeWs === 2) renderSideTab("zfs");
    else if (activeWs === 3) renderSideTab("hypr");
    else if (activeWs === 4) renderSideTab("mt7922");

    var winSide = document.getElementById("win-side");
    if (winSide && winSide.hidden && !isSafeMode) {
      winSide.hidden = false;
      document.getElementById("hy-hypr-grid").classList.remove("is-single");
    }
    pushMakoToast("Workspace " + activeWs, "Switched Hyprland workspace.");
  }

  document.querySelectorAll("#wb-workspaces .hy-ws").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchWorkspace(btn.getAttribute("data-ws"));
    });
  });

  function renderSideTab(tab) {
    currentStab = tab;
    document.querySelectorAll(".hy-stab").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-stab") === tab);
    });
    var pane = document.getElementById("stab-content");
    if (!pane) return;

    if (tab === "services") {
      pane.innerHTML = serviceState.map(function (svc) {
        var cls = svc.state === "running" ? "is-running" : svc.state === "backoff" ? "is-backoff" : "is-failed";
        return (
          '<div class="hy-svc-mini-row">' +
            '<div><strong>' + escHtml(svc.name) + '</strong><small>policy=' + escHtml(svc.policy) +
            (svc.backoffMs ? " · backoff=" + svc.backoffMs + "ms" : "") + '</small></div>' +
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<span class="hy-state-tag ' + cls + '">' + escHtml(svc.state) + '</span>' +
              '<button type="button" class="hy-chip" data-fault-id="' + svc.id + '">Fault</button>' +
            '</div>' +
          '</div>'
        );
      }).join("");
      pane.querySelectorAll("[data-fault-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          triggerServiceFault(Number(btn.getAttribute("data-fault-id")), 1);
        });
      });
    } else if (tab === "zfs") {
      var ramMib = Number(document.getElementById("range-ram").value || 64) * 1024;
      pane.innerHTML =
        '<div class="hy-svc-mini-row"><div><strong>Pool: zroot</strong><small>OpenZFS + GELI AES-XTS-256 (4096B)</small></div><span class="hy-state-tag is-running">ONLINE</span></div>' +
        '<div class="hy-svc-mini-row"><div><strong>ARC Ceiling</strong><small>25% host RAM, capped 16 GiB</small></div><span class="hy-state-tag is-running">' + calcArcMib(ramMib) + ' MiB</span></div>' +
        bootEnvironments.map(function (be) {
          return '<div class="hy-svc-mini-row"><div><strong>BE: ' + escHtml(be.name) + '</strong><small>' + escHtml(be.mount) + ' · ' + escHtml(be.space) + '</small></div><span class="hy-state-tag is-running">' + escHtml(be.active) + '</span></div>';
        }).join("");
    } else if (tab === "hypr") {
      pane.innerHTML =
        '<pre class="hy-code-box small" style="margin:0"># /usr/local/etc/hylos/hyprland.conf\n' +
        'gaps_in = 5\ngaps_out = 10\nborder_size = 2\n' +
        'col.active_border = rgba(e11d48ee) rgba(14b8a6ee) 45deg\n' +
        'rounding = 8\nlayout = dwindle\n' +
        'exec-once = waybar\nexec-once = mako</pre>';
    } else if (tab === "mt7922") {
      pane.innerHTML =
        '<div class="hy-svc-mini-row"><div><strong>if_mt7922.ko</strong><small>PCI 14c3:0616 / 14c3:7922</small></div><span class="hy-state-tag is-backoff">SCAFFOLD</span></div>' +
        '<pre class="hy-code-box small" style="margin:0">CONN_ON LPCTL: 0x7C060010 -> BAR0 0xE0010\nWFDMA0 GLO_CFG: BAR0 0xD4208\nMt7922DmaDesc: 16 bytes (36-bit phys)\nMt7922McuTxd:  64 bytes</pre>';
    }
  }

  document.querySelectorAll(".hy-stab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      renderSideTab(btn.getAttribute("data-stab"));
    });
  });

  document.querySelectorAll(".hy-win-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-target");
      var action = btn.getAttribute("data-action");
      var win = document.getElementById("win-" + target);
      var grid = document.getElementById("hy-hypr-grid");
      if (!win) return;
      if (action === "fullscreen") {
        var next = !win.classList.contains("is-fullscreen");
        win.classList.toggle("is-fullscreen", next);
        var other = document.getElementById(target === "foot" ? "win-side" : "win-foot");
        if (other) other.hidden = next;
        document.getElementById("wb-layout-pill").textContent = next ? "fullscreen" : "dwindle";
      } else if (action === "close") {
        win.hidden = true;
        win.classList.remove("is-fullscreen");
        if (grid) grid.classList.add("is-single");
        pushMakoToast("Window Closed", "Use Apps (wofi) or Toggle Side Pane to restore.");
      }
    });
  });

  document.querySelectorAll(".hy-win").forEach(function (win) {
    win.addEventListener("mousedown", function () {
      document.querySelectorAll(".hy-win").forEach(function (w) { w.classList.remove("is-focused"); });
      win.classList.add("is-focused");
      var title = win.querySelector(".hy-win-title");
      if (title) document.getElementById("wb-active-title").textContent = title.textContent;
    });
  });

  var wofiEl = document.getElementById("hy-wofi");
  var wofiSearch = document.getElementById("wofi-search");
  function toggleWofi(force) {
    var open = force != null ? force : wofiEl.hidden;
    wofiEl.hidden = !open;
    if (open && wofiSearch) {
      wofiSearch.value = "";
      filterWofi("");
      wofiSearch.focus();
    }
  }
  function filterWofi(q) {
    var lq = q.toLowerCase();
    document.querySelectorAll(".hy-wofi-item").forEach(function (it) {
      it.hidden = lq && it.textContent.toLowerCase().indexOf(lq) === -1;
    });
  }
  if (wofiSearch) wofiSearch.addEventListener("input", function () { filterWofi(wofiSearch.value); });
  document.getElementById("wb-wofi-btn").addEventListener("click", function () { toggleWofi(); });
  document.getElementById("chip-open-wofi").addEventListener("click", function () { toggleWofi(); });
  document.getElementById("wofi-close-btn").addEventListener("click", function () { toggleWofi(false); });
  document.getElementById("chip-toggle-split").addEventListener("click", function () {
    var side = document.getElementById("win-side");
    var grid = document.getElementById("hy-hypr-grid");
    if (!side) return;
    side.hidden = !side.hidden;
    grid.classList.toggle("is-single", side.hidden);
  });

  document.querySelectorAll(".hy-wofi-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var act = item.getAttribute("data-launch");
      toggleWofi(false);
      if (act === "term") {
        document.getElementById("win-foot").hidden = false;
        termInput.focus();
      } else if (act === "supervisor") {
        document.getElementById("win-side").hidden = false;
        document.getElementById("hy-hypr-grid").classList.remove("is-single");
        renderSideTab("services");
      } else if (act === "configs") {
        document.getElementById("win-side").hidden = false;
        document.getElementById("hy-hypr-grid").classList.remove("is-single");
        renderSideTab("hypr");
      } else if (act === "mt7922") {
        document.getElementById("win-side").hidden = false;
        document.getElementById("hy-hypr-grid").classList.remove("is-single");
        renderSideTab("mt7922");
      } else if (act === "reboot") {
        showUefiStage();
      }
    });
  });

  function isValidBeName(name) {
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_zfs_validate_be) {
      wasmWriteCstr(wasmEx.hylos_wasm_str_buf(), name);
      return wasmEx.hylos_wasm_zfs_validate_be() === 1;
    }
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/.test(name);
  }

  function resolvePciRaw(vendor, device, baseClass, subClass) {
    var v = vendor & 0xFFFF;
    var d = device & 0xFFFF;
    var bc = baseClass & 0xFF;
    var sc = subClass & 0xFF;
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_pci_resolve) {
      var st = wasmEx.hylos_wasm_pci_resolve(v, d, bc, sc);
      var statusNames = ["kernel-builtin", "base-kld", "pkg", "hylos-kld", "unsupported"];
      return {
        statusCode: st,
        statusLabel: statusNames[st] || "unsupported",
        kld: wasmReadCstr(wasmEx.hylos_wasm_pci_kld()),
        pkg: wasmReadCstr(wasmEx.hylos_wasm_pci_pkg()),
        fw: wasmReadCstr(wasmEx.hylos_wasm_pci_fw()),
        lpath: wasmReadCstr(wasmEx.hylos_wasm_pci_lpath()),
        tunable: wasmReadCstr(wasmEx.hylos_wasm_pci_tunable()),
        desc: wasmReadCstr(wasmEx.hylos_wasm_pci_desc()),
        preload: wasmEx.hylos_wasm_pci_preload(),
        engine: "hylos_core.wasm"
      };
    }
    var out = { statusCode: 4, statusLabel: "unsupported", kld: "", pkg: "", fw: "", lpath: "", tunable: "", desc: "", preload: 0, engine: "js-fallback" };
    if (bc === 0x03) {
      if (v === 0x1002) { out.statusCode = 2; out.statusLabel = "pkg"; out.kld = "amdgpu"; out.pkg = "drm-66-kmod"; out.fw = "gpu-firmware-amd-kmod"; out.desc = d === 0x744C ? "AMD Radeon RX 7900 Series (Navi 31 / RDNA 3)" : "AMD Radeon GPU (amdgpu)"; }
      else if (v === 0x8086) { out.statusCode = 2; out.statusLabel = "pkg"; out.kld = "i915kms"; out.pkg = "drm-66-kmod"; out.fw = "gpu-firmware-intel-kmod"; out.desc = "Intel Graphics (i915kms)"; }
      else if (v === 0x10DE) { out.statusCode = 2; out.statusLabel = "pkg"; out.kld = "nvidia-drm"; out.pkg = "nvidia-drm-66-kmod"; out.fw = "nvidia-driver"; out.tunable = 'hw.nvidiadrm.modeset="1"'; out.desc = "NVIDIA GPU (nvidia-drm)"; }
    } else if (bc === 0x02 && sc === 0x00) {
      if (v === 0x10EC && (d === 0x8125 || d === 0x8126 || d === 0x8127)) { out.statusCode = 2; out.statusLabel = "pkg"; out.kld = "if_re"; out.pkg = "realtek-re-kmod"; out.lpath = "/boot/modules/if_re.ko"; out.preload = 1; out.desc = "Realtek 2.5G/5G/10GbE Ethernet (RTL8125/8126/8127)"; }
      else if (v === 0x10EC) { out.statusCode = 0; out.statusLabel = "kernel-builtin"; out.kld = "re"; out.desc = "Realtek Gigabit Ethernet (GENERIC built-in re)"; }
      else if (v === 0x8086) { out.statusCode = 0; out.statusLabel = "kernel-builtin"; out.kld = "igc"; out.desc = "Intel Ethernet (GENERIC built-in em/igb/igc)"; }
    } else if (bc === 0x02 && sc === 0x80) {
      if (v === 0x14C3 && (d === 0x0616 || d === 0x7922)) { out.statusCode = 3; out.statusLabel = "hylos-kld"; out.kld = "if_mt7922"; out.pkg = "hylos-mt7922-kmod"; out.fw = "mt7922-firmware"; out.lpath = "/boot/modules/if_mt7922.ko"; out.preload = 1; out.desc = "MediaTek MT7922/RZ616 Wi-Fi 6E (Hylos custom KLD)"; }
      else if (v === 0x8086) { out.statusCode = 1; out.statusLabel = "base-kld"; out.kld = "if_iwlwifi"; out.fw = "wifi-firmware-iwlwifi-kmod"; out.desc = "Intel Wireless (base KLD if_iwlwifi)"; }
    } else if (v === 0x1022 && (d === 0x14D8 || d === 0x14E0)) {
      out.statusCode = 1; out.statusLabel = "base-kld"; out.kld = "amdtemp"; out.desc = "AMD Raphael/Granite Ridge Thermal Sensor (base KLD amdtemp)";
    }
    return out;
  }

  function runShellCommand(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    histPtr = -1;
    var promptSpan = isSafeMode ? '<span class="c2">root@hylos:~ #</span>' : '<span class="c1">hylos@hylos:~ $</span>';
    appendTerm("\n" + promptSpan + ' <span class="c4">' + escHtml(cmd) + "</span>");

    var parts = cmd.split(/\s+/);
    var lc = cmd.toLowerCase();

    if (lc === "clear") {
      termOutput.innerHTML = "";
    } else if (lc === "reboot") {
      showUefiStage();
    } else if (lc === "fastfetch" || lc === "hylos-ctl fetch") {
      appendTerm(buildFastfetchHtml());
    } else if (lc === "hylos-ctl status") {
      appendTerm("Hylos OS v0.1.0 | Kernel target: FreeBSD 15 (OpenZFS + GELI + Hyprland) | Engine: " + (wasmReady ? "hylos_core.wasm" : "js-fallback"));
    } else if (lc === "hylos-ctl hw") {
      appendTerm(escHtml(generateHwSummary()));
    } else if (lc === "hylos-ctl hw-gen") {
      appendTerm(escHtml(generatePlanText()));
    } else if (parts[0] === "hylos-ctl" && parts[1] === "pci") {
      var pv = parseHexNum(parts[2] || "0x1002");
      var pd = parseHexNum(parts[3] || "0x744C");
      var pbc = parseHexNum(parts[4] || "0x03");
      var psc = parseHexNum(parts[5] || "0x00");
      var res = resolvePciRaw(pv, pd, pbc, psc);
      if (res.statusCode === 4) {
        appendTerm("PCI " + hex16(pv) + ":" + hex16(pd) + " -> unsupported [" + res.engine + "]");
      } else {
        appendTerm(escHtml(
          "[" + res.engine + "] " + res.desc + "\n" +
          "  kld=" + res.kld + "  status=" + res.statusLabel +
          (res.pkg ? "  pkg=" + res.pkg : "") +
          (res.fw ? "  fw=" + res.fw : "")
        ));
      }
    } else if (lc === "hylos-ctl services") {
      appendTerm(
        "Hylos PID 1 Boot Graph (5 services):\n" +
        serviceState.map(function (s, idx) {
          return "  " + (idx + 1) + ". " + s.name + " [" + s.state + ", policy=" + s.policy + "]";
        }).join("\n")
      );
    } else if (lc === "hylos-ctl zfs") {
      var ramMib = Number(document.getElementById("range-ram").value || 64) * 1024;
      appendTerm(
        "Hylos Storage Policy: OpenZFS + GELI AES-XTS-256 (4096B sectors, 500000 PBKDF2 iters)\n" +
        "Recommended desktop ARC max (" + ramMib + " MiB host): " + calcArcMib(ramMib) + " MiB"
      );
    } else if (lc === "zfs list") {
      appendTerm(
        "NAME                 USED  AVAIL  REFER  MOUNTPOINT\n" +
        "zroot               5.01G   814M   424K  none\n" +
        "zroot/ROOT/default  5.01G   814M  5.01G  /\n" +
        "zroot/home           144K   814M   144K  /home"
      );
    } else if (lc === "bectl list") {
      var rows = ["BE                  Active Mountpoint Space Created"];
      bootEnvironments.forEach(function (be) {
        rows.push(
          be.name.padEnd(20, " ") + be.active.padEnd(7, " ") + be.mount.padEnd(11, " ") + be.space.padEnd(6, " ") + be.created
        );
      });
      appendTerm(escHtml(rows.join("\n")));
    } else if (parts[0] === "bectl" && parts[1] === "create") {
      var targetBe = parts[2] || "";
      if (!isValidBeName(targetBe)) {
        appendTerm('<span class="c2">bectl: rejected BE name "' + escHtml(targetBe) + '" (must match ^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$)</span>');
      } else {
        bootEnvironments.push({ name: targetBe, active: "-", mount: "-", space: "16K", created: "2026-12-12 14:15" });
        appendTerm('<span class="ct">Created OpenZFS boot environment: ' + escHtml(targetBe) + "</span>");
        pushMakoToast("OpenZFS BE Created", "Snapshot zroot/ROOT/" + targetBe + " ready.");
        if (currentStab === "zfs") renderSideTab("zfs");
      }
    } else if (lc === "cat /efi/hylos/boot.cfg") {
      var defVal = uefiCfgDefault ? uefiCfgDefault.value : "freebsd15";
      appendTerm("# Hylos UEFI Boot Configuration\ndefault=" + escHtml(defVal));
    } else if (lc === "cat /usr/local/etc/hylos/hyprland.conf") {
      appendTerm(
        "general { gaps_in = 5; gaps_out = 10; border_size = 2; layout = dwindle; }\n" +
        "decoration { rounding = 8; blur { enabled = true; size = 5; passes = 2; } }\n" +
        "bind = SUPER, Return, exec, foot\nbind = SUPER, D, exec, wofi --show drun"
      );
    } else if (lc === "uname -a") {
      appendTerm("FreeBSD hylos 15.0-RELEASE FreeBSD 15.0-RELEASE releng/15.0 GENERIC amd64");
    } else if (lc === "help") {
      appendTerm(
        "Available preview commands:\n" +
        "  fastfetch / hylos-ctl fetch   Hylos horned-H system overview\n" +
        "  hylos-ctl hw / hw-gen         FreeBSD 15 driver & loader.conf plan\n" +
        "  hylos-ctl pci <v> <d> [c] [s] Probe raw PCI ID in H WASM (e.g. 1002 744C)\n" +
        "  hylos-ctl services            PID 1 topological boot graph\n" +
        "  hylos-ctl zfs                 GELI & OpenZFS ARC policy\n" +
        "  zfs list / bectl list         Inspect OpenZFS datasets & BEs\n" +
        "  bectl create <name>           Validate BE name via zfs_be.hln WASM\n" +
        "  cat /EFI/hylos/boot.cfg       Inspect UEFI boot manager config\n" +
        "  uname -a / clear / reboot     Kernel ID, clear, or reboot to UEFI"
      );
    } else {
      appendTerm('<span class="cm">sh: ' + escHtml(cmd) + ': command not found (try "help")</span>');
    }
  }

  termForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = termInput.value;
    termInput.value = "";
    runShellCommand(v);
  });

  var KNOWN_CMDS = [
    "fastfetch", "hylos-ctl fetch", "hylos-ctl status", "hylos-ctl hw",
    "hylos-ctl hw-gen", "hylos-ctl pci 1002 744C", "hylos-ctl services",
    "hylos-ctl zfs", "zfs list", "bectl list", "bectl create rel-15",
    "uname -a", "help", "clear", "reboot"
  ];
  termInput.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      if (histPtr + 1 < cmdHistory.length) {
        e.preventDefault();
        histPtr++;
        termInput.value = cmdHistory[histPtr];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histPtr > 0) {
        histPtr--;
        termInput.value = cmdHistory[histPtr];
      } else {
        histPtr = -1;
        termInput.value = "";
      }
    } else if (e.key === "Tab") {
      var val = termInput.value.trim();
      if (val) {
        var hit = KNOWN_CMDS.find(function (c) { return c.indexOf(val) === 0; });
        if (hit) {
          e.preventDefault();
          termInput.value = hit;
        }
      }
    }
  });

  document.querySelectorAll(".hy-chip[data-cmd]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      runShellCommand(chip.getAttribute("data-cmd") || "");
      termInput.focus();
    });
  });

  // --- 4. Interactive Architecture Workbench ---
  var labTabs = Array.prototype.slice.call(document.querySelectorAll(".hy-lab-tab[data-lab]"));
  var labPanes = Array.prototype.slice.call(document.querySelectorAll(".hy-lab-pane"));
  function switchLab(key) {
    labTabs.forEach(function (t) { t.classList.toggle("is-active", t.getAttribute("data-lab") === key); });
    labPanes.forEach(function (p) { p.hidden = p.id !== "lab-" + key; });
  }
  labTabs.forEach(function (tab) {
    tab.addEventListener("click", function () { switchLab(tab.getAttribute("data-lab")); });
  });

  document.querySelectorAll("[data-jump-stage]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var st = btn.getAttribute("data-jump-stage");
      document.getElementById("simulator").scrollIntoView({ behavior: "smooth" });
      if (st === "uefi") showUefiStage();
      else if (st === "desktop") showDesktopStage(false);
    });
  });
  document.querySelectorAll("[data-jump-lab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lab = btn.getAttribute("data-jump-lab");
      document.getElementById("workbench").scrollIntoView({ behavior: "smooth" });
      switchLab(lab);
    });
  });

  // Lab 1: PCI & OpenZFS Configurator + Raw PCI Prober
  var selGpu = document.getElementById("sel-gpu");
  var selEth = document.getElementById("sel-eth");
  var selWifi = document.getElementById("sel-wifi");
  var rangeRam = document.getElementById("range-ram");
  var ramReadout = document.getElementById("ram-readout");
  var arcReadout = document.getElementById("arc-readout");
  var arcMeterFill = document.getElementById("arc-meter-fill");
  var planOutput = document.getElementById("plan-output");

  function generateHwSummary() {
    var gpu = selGpu.value;
    var eth = selEth.value;
    var wifi = selWifi.value;
    var out = ["Hylos Hardware -> FreeBSD 15 Driver & Firmware Plan:", "----------------------------------------------------"];
    if (gpu === "amd") out.push("  [GPU]  AMD Radeon (amdgpu)  source=pkg:drm-66-kmod  fw=gpu-firmware-amd-kmod");
    if (gpu === "intel") out.push("  [GPU]  Intel Graphics (i915kms)  source=pkg:drm-66-kmod  fw=gpu-firmware-intel-kmod");
    if (gpu === "nvidia") out.push("  [GPU]  NVIDIA GPU (nvidia-drm)  source=pkg:nvidia-drm-66-kmod  fw=nvidia-driver");
    if (eth === "rtl25") out.push("  [ETH]  Realtek 2.5G/5G/10GbE (if_re)  source=pkg:realtek-re-kmod  preload=YES");
    if (eth === "intel_eth") out.push("  [ETH]  Intel Ethernet (em/igb/igc)  source=kernel-builtin");
    if (eth === "rtl1") out.push("  [ETH]  Realtek Gigabit (re)  source=kernel-builtin");
    if (wifi === "mt7922") out.push("  [WIFI] MediaTek MT7922/RZ616 (if_mt7922)  source=hylos-kld (scaffold)  fw=mt7922-firmware");
    if (wifi === "iwlwifi") out.push("  [WIFI] Intel Wireless (if_iwlwifi)  source=base-kld  fw=wifi-firmware-iwlwifi-kmod");
    if (wifi === "rtw88") out.push("  [WIFI] Realtek Wireless (if_rtw88)  source=base-kld  fw=wifi-firmware-rtw88-kmod");
    if (wifi === "rtw89") out.push("  [WIFI] Realtek Wi-Fi 6 (if_rtw89)  source=base-kld  fw=wifi-firmware-rtw89-kmod");
    out.push("  [NVME] NVMe SSD Controller (nvme/nda)  source=kernel-builtin");
    out.push("  [USB]  USB xHCI Controller (xhci/usbhid)  source=kernel-builtin");
    return out.join("\n");
  }

  function generatePlanText() {
    var gpu = selGpu.value;
    var eth = selEth.value;
    var wifi = selWifi.value;
    var ramGib = Number(rangeRam.value || 64);
    var arcMib = calcArcMib(ramGib * 1024);

    var loader = [];
    var klds = ["amdtemp"];
    var pkgs = [];

    if (gpu === "amd") {
      klds.push("amdgpu");
      pkgs.push("drm-66-kmod", "gpu-firmware-amd-kmod");
    } else if (gpu === "intel") {
      klds.push("i915kms");
      pkgs.push("drm-66-kmod", "gpu-firmware-intel-kmod");
    } else {
      loader.push('hw.nvidiadrm.modeset="1"');
      klds.push("nvidia-drm");
      pkgs.push("nvidia-drm-66-kmod", "nvidia-driver");
    }

    if (eth === "rtl25") {
      loader.push('if_re_load="YES"', 'if_re_name="/boot/modules/if_re.ko"');
      pkgs.push("realtek-re-kmod");
    }

    if (wifi === "mt7922") {
      loader.push('if_mt7922_load="YES"', 'if_mt7922_name="/boot/modules/if_mt7922.ko"');
      pkgs.push("hylos-mt7922-kmod", "mt7922-firmware");
    } else if (wifi === "iwlwifi") {
      klds.push("if_iwlwifi");
      pkgs.push("wifi-firmware-iwlwifi-kmod");
    } else if (wifi === "rtw88") {
      klds.push("if_rtw88");
      pkgs.push("wifi-firmware-rtw88-kmod");
    } else if (wifi === "rtw89") {
      klds.push("if_rtw89");
      pkgs.push("wifi-firmware-rtw89-kmod");
    }

    loader.push('vfs.zfs.arc.max="' + (arcMib * 1048576) + '"');

    return [
      "# /boot/loader.conf.d/hylos-hw.conf",
      loader.join("\n"),
      "",
      "# /etc/rc.conf.d/hylos",
      'kld_list="' + klds.join(" ") + '"',
      'dbus_enable="YES"',
      'seatd_enable="YES"',
      "",
      "# Required FreeBSD 15 packages (pci_db.hln resolution)",
      "pkg install -y " + pkgs.join(" ")
    ].join("\n");
  }

  function updatePlanner() {
    var ramGib = Number(rangeRam.value || 64);
    var arcMib = calcArcMib(ramGib * 1024);
    ramReadout.textContent = ramGib + " GiB";
    arcReadout.textContent = "Recommended OpenZFS ARC max: " + arcMib + " MiB (25% RAM, capped 16 GiB)";
    if (arcMeterFill) arcMeterFill.style.width = Math.min(100, Math.round((arcMib / 16384) * 100)) + "%";
    planOutput.textContent = generatePlanText();
    syncWaybarStats();
  }

  [selGpu, selEth, selWifi, rangeRam].forEach(function (el) {
    el.addEventListener("input", updatePlanner);
    el.addEventListener("change", updatePlanner);
  });
  updatePlanner();

  function hex16(n) {
    return "0x" + ((n >>> 0) & 0xFFFF).toString(16).toUpperCase().padStart(4, "0");
  }

  var pciVendorIn = document.getElementById("pci-vendor");
  var pciDeviceIn = document.getElementById("pci-device");
  var pciClassIn = document.getElementById("pci-class");
  var pciSubIn = document.getElementById("pci-sub");
  var pciProbeOut = document.getElementById("pci-probe-out");

  function updatePciProber() {
    if (!pciProbeOut) return;
    var pv = parseHexNum(pciVendorIn.value);
    var pd = parseHexNum(pciDeviceIn.value);
    var pc = parseHexNum(pciClassIn.value);
    var ps = parseHexNum(pciSubIn.value);
    if (isNaN(pv) || isNaN(pd) || isNaN(pc) || isNaN(ps)) {
      pciProbeOut.textContent = "Enter valid hex vendor, device, base_class, sub_class values.";
      return;
    }
    var r = resolvePciRaw(pv, pd, pc, ps);
    pciProbeOut.textContent =
      "engine=" + r.engine + "  id=" + hex16(pv) + ":" + hex16(pd) + "  status=" + r.statusLabel + "\n" +
      (r.statusCode === 4
        ? "result: unsupported device (omitted from loader.conf & kld_list)"
        : "desc=" + r.desc + "\nkld=" + r.kld + (r.pkg ? "  pkg=" + r.pkg : "") + (r.fw ? "  fw=" + r.fw : "") + (r.tunable ? "\ntunable=" + r.tunable : ""));
  }

  document.querySelectorAll("[data-pci]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parts = (btn.getAttribute("data-pci") || "").split(":");
      if (parts.length === 4) {
        pciVendorIn.value = "0x" + parts[0];
        pciDeviceIn.value = "0x" + parts[1];
        pciClassIn.value = "0x" + parts[2];
        pciSubIn.value = "0x" + parts[3];
        updatePciProber();
      }
    });
  });
  [pciVendorIn, pciDeviceIn, pciClassIn, pciSubIn].forEach(function (el) {
    if (el) el.addEventListener("input", updatePciProber);
  });
  updatePciProber();

  // Live ZFS BE & GELI Validators
  var beInput = document.getElementById("be-name-input");
  var beBadge = document.getElementById("be-valid-badge");
  var geliSector = document.getElementById("geli-sector");
  var geliBits = document.getElementById("geli-bits");
  var geliIters = document.getElementById("geli-iters");
  var geliMsg = document.getElementById("geli-valid-msg");

  function updateValidators() {
    if (beInput && beBadge) {
      var ok = isValidBeName(beInput.value);
      beBadge.textContent = ok ? "VALID" : "REJECTED";
      beBadge.classList.toggle("is-pass", ok);
      beBadge.classList.toggle("is-fail", !ok);
    }
    if (geliMsg) {
      var sec = Number(geliSector.value);
      var bits = Number(geliBits.value);
      var iters = Number(geliIters.value);
      var allOk = wasmReady && wasmEx && wasmEx.hylos_wasm_zfs_validate_geli
        ? wasmEx.hylos_wasm_zfs_validate_geli(sec >>> 0, bits >>> 0, Math.max(0, iters) >>> 0) === 1
        : (sec === 512 || sec === 4096) && (bits === 128 || bits === 256) && iters >= 100000 && iters <= 10000000;
      geliMsg.classList.toggle("is-err", !allOk);
      geliMsg.textContent = allOk
        ? "is_valid_geli_config(): AES-XTS-" + bits + ", " + sec + "B sectors, " + iters + " PBKDF2 iters [VALID]"
        : "is_valid_geli_config(): REJECTED (PBKDF2 iterations must be within 100,000..10,000,000)";
    }
  }
  [beInput, geliSector, geliBits, geliIters].forEach(function (el) {
    if (el) el.addEventListener("input", updateValidators);
    if (el) el.addEventListener("change", updateValidators);
  });
  updateValidators();

  // Lab 2: Interactive PID 1 Service Graph (backed by hylos_core.wasm)
  var selectedSvcId = 2;
  var NODE_POS = [
    { x: 24, y: 112, w: 138, h: 56 },
    { x: 228, y: 112, w: 130, h: 56 },
    { x: 434, y: 44, w: 130, h: 56 },
    { x: 434, y: 180, w: 130, h: 56 },
    { x: 618, y: 112, w: 130, h: 56 }
  ];
  var STATE_NAMES = ["stopped", "starting", "running", "failed", "backoff"];

  function syncServicesFromWasm() {
    if (!wasmReady || !wasmEx || !wasmEx.hylos_wasm_sg_state) return;
    serviceState.forEach(function (svc, idx) {
      var st = wasmEx.hylos_wasm_sg_state(idx);
      svc.state = STATE_NAMES[st] || "stopped";
      svc.restarts = wasmEx.hylos_wasm_sg_restarts(idx) >>> 0;
      svc.lastExit = wasmEx.hylos_wasm_sg_last_exit(idx);
      var until = Number(wasmEx.hylos_wasm_sg_backoff_ms(idx));
      svc.backoffMs = until > simClockMs ? until - simClockMs : 0;
    });
  }

  function triggerServiceFault(id, exitCode) {
    var svc = serviceState[id];
    if (!svc) return;
    selectedSvcId = id;
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_sg_on_exit) {
      var willRestart = wasmEx.hylos_wasm_sg_on_exit(id, exitCode, BigInt(simClockMs)) === 1;
      syncServicesFromWasm();
      if (willRestart) {
        simClockMs += svc.backoffMs;
        pushMakoToast("WASM Service Backoff", svc.name + " exited (" + exitCode + ") → retry in " + svc.backoffMs + "ms");
        setTimeout(function () {
          if (wasmReady && wasmEx) {
            wasmEx.hylos_wasm_sg_mark_running(id);
            syncServicesFromWasm();
          }
          renderDag();
          if (currentStab === "services") renderSideTab("services");
        }, 950);
      } else {
        pushMakoToast("WASM Service Halted", svc.name + " policy=" + svc.policy + " → " + svc.state);
      }
    } else {
      if (svc.policy === "always" || (svc.policy === "on_failure" && exitCode !== 0)) {
        var shift = Math.min(svc.restarts, 6);
        var delay = Math.min(500 * Math.pow(2, shift), 30000);
        svc.restarts += 1;
        svc.lastExit = exitCode;
        svc.backoffMs = delay;
        svc.state = "backoff";
        pushMakoToast("Service Restart Backoff", svc.name + " exited (" + exitCode + ") → retry in " + delay + "ms");
        setTimeout(function () {
          if (svc.state === "backoff") {
            svc.state = "running";
            renderDag();
            if (currentStab === "services") renderSideTab("services");
          }
        }, 950);
      } else {
        svc.lastExit = exitCode;
        svc.state = exitCode === 0 ? "stopped" : "failed";
        svc.backoffMs = 0;
        pushMakoToast("Service Halted", svc.name + " policy=" + svc.policy + " → " + svc.state);
      }
    }
    renderDag();
    if (currentStab === "services") renderSideTab("services");
  }

  function renderDag() {
    var nodesG = document.getElementById("hy-dag-nodes");
    var orderBox = document.getElementById("hy-dag-order");
    var insp = document.getElementById("hy-dag-inspector");
    if (!nodesG || !insp) return;

    nodesG.innerHTML = serviceState.map(function (svc, idx) {
      var p = NODE_POS[idx];
      var cls = "hy-dag-node" +
        (idx === selectedSvcId ? " is-selected" : "") +
        (svc.state === "backoff" ? " is-backoff" : svc.state === "failed" ? " is-failed" : "");
      var stateCol = svc.state === "running" ? "#14b8a6" : svc.state === "backoff" ? "#f59e0b" : "#fb7185";
      return (
        '<g class="' + cls + '" data-node-id="' + idx + '">' +
          '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '"></rect>' +
          '<text x="' + (p.x + 12) + '" y="' + (p.y + 24) + '" fill="#ffffff" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600">' + escHtml(svc.name) + '</text>' +
          '<text x="' + (p.x + 12) + '" y="' + (p.y + 42) + '" fill="' + stateCol + '" font-family="IBM Plex Mono, monospace" font-size="10.5">' + escHtml(svc.state.toUpperCase()) + ' · ' + escHtml(svc.policy) + '</text>' +
        '</g>'
      );
    }).join("");

    nodesG.querySelectorAll("[data-node-id]").forEach(function (g) {
      g.addEventListener("click", function () {
        selectedSvcId = Number(g.getAttribute("data-node-id"));
        renderDag();
      });
    });

    if (orderBox) {
      var orderCount = 5;
      var orderText = "1. zfs-mount → 2. hylos-hw → 3. seatd → 4. hylos-net → 5. hyprland-session";
      if (cycleInjected) {
        orderCount = -1;
      } else if (wasmReady && wasmEx && wasmEx.hylos_wasm_sg_order_at) {
        var names = [];
        for (var k = 0; k < 5; k++) {
          var id = wasmEx.hylos_wasm_sg_order_at(k);
          if (serviceState[id]) names.push((k + 1) + ". " + serviceState[id].name);
        }
        orderText = names.join(" → ");
      }
      orderBox.innerHTML = orderCount === -1
        ? '<span style="color:#fb7185">Topological Sort (<code>plan_startup_order</code>): <strong>RETURNED -1 (CYCLE DETECTED: zfs-mount ↔ hyprland-session)</strong></span>'
        : 'Topological Startup Order (<code>plan_startup_order</code>): <strong>' + escHtml(orderText) + '</strong>';
    }

    var cur = serviceState[selectedSvcId];
    insp.innerHTML =
      '<h3>Node Inspector: ' + escHtml(cur.name) + '</h3>' +
      '<pre class="hy-code-box small" style="margin-bottom:12px">' +
        'engine:         ' + (wasmReady ? "hylos_core.wasm" : "js-fallback") + '\n' +
        'id:             ' + cur.id + '\n' +
        'state:          ServiceState.' + cur.state + '\n' +
        'restart_policy: RestartPolicy.' + cur.policy + '\n' +
        'deps:           [' + (cur.deps.length ? cur.deps.join(", ") : "none") + ']\n' +
        'restart_count:  ' + cur.restarts + '\n' +
        'last_exit_code: ' + cur.lastExit + '\n' +
        'last_backoff:   ' + cur.backoffMs + ' ms (cap: 30000 ms)' +
      '</pre>' +
      '<div class="hy-cta-row" style="margin:0">' +
        '<button type="button" class="hy-mini-btn" id="dag-fail-btn">Simulate Exit(1)</button>' +
        '<button type="button" class="hy-mini-btn" id="dag-ok-btn">Simulate Exit(0)</button>' +
      '</div>';

    document.getElementById("dag-fail-btn").addEventListener("click", function () { triggerServiceFault(selectedSvcId, 1); });
    document.getElementById("dag-ok-btn").addEventListener("click", function () { triggerServiceFault(selectedSvcId, 0); });
  }

  var dagCycleBtn = document.getElementById("dag-cycle-btn");
  if (dagCycleBtn) {
    dagCycleBtn.addEventListener("click", function () {
      cycleInjected = !cycleInjected;
      dagCycleBtn.textContent = cycleInjected ? "CLEAR CYCLE" : "INJECT CYCLE";
      if (wasmReady && wasmEx && wasmEx.hylos_wasm_sg_toggle_cycle) {
        wasmEx.hylos_wasm_sg_toggle_cycle(cycleInjected ? 1 : 0);
        syncServicesFromWasm();
      }
      renderDag();
    });
  }

  document.getElementById("dag-reset-btn").addEventListener("click", function () {
    cycleInjected = false;
    if (dagCycleBtn) dagCycleBtn.textContent = "INJECT CYCLE";
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_sg_reset_default) {
      wasmEx.hylos_wasm_sg_reset_default();
      syncServicesFromWasm();
    } else {
      serviceState.forEach(function (s) {
        s.state = "running";
        s.restarts = 0;
        s.lastExit = 0;
        s.backoffMs = 0;
      });
    }
    renderDag();
    if (currentStab === "services") renderSideTab("services");
  });
  renderDag();

  // Lab 3: GPT + FAT32 ESP Disk Map
  var DISK_SEGMENTS = {
    mbr: {
      title: "LBA 0 — Protective MBR (512 bytes)",
      text: "Partition entry 0 sets OS type 0xEE covering LBA 1..total_sectors-1 with boot signature 0x55AA at bytes 510..511. Built directly in tools/hylos_mkimg.hln without external parted or sgdisk."
    },
    gpt1: {
      title: "LBA 1..33 — Primary GPT Header & Partition Array",
      text: "Signature 'EFI PART' (rev 0x00010000, header size 92B, 128 partition entries). Entry 0 sets EFI System Partition GUID C12A7328-F81F-11D2-BA4B-00A0C93EC93B labeled 'Hylos ESP' (UTF-16LE) with CRC32 checksums verified."
    },
    esp: {
      title: "Partition 1 — Pure-H FAT32 EFI System Partition (HYLOS ESP)",
      text: "OEM 'HYLOS01 ' / 'HYLOS15 ', 2 FAT tables, FSInfo sector 1, backup BPB sector 6. Cluster 2 root contains /EFI/BOOT/BOOTX64.EFI (Pure-H boot manager), /EFI/HYLOS/BOOT.CFG, and FreeBSD's extracted /EFI/FREEBSD/LOADER.EFI (staged by tools/hylos_inject_esp.hln)."
    },
    zfs: {
      title: "Partition 4 — OpenZFS zroot Pool (FreeBSD 15.0-RELEASE)",
      text: "Contains zroot/ROOT/default (/) and zroot/home (/home), with Hyprland, seatd, dbus, fastfetch, drm-kmod, gpu-firmware-kmod, and realtek-re-kmod provisioned by scripts/hylos-setup-freebsd.sh."
    },
    gpt2: {
      title: "LBA N-33..N-1 — Backup GPT Partition Array & Header",
      text: "Mirrors Primary GPT partition entries and updates AlternateLBA / MyLBA fields with recomputed header CRC32 so firmware and gpart recover cleanly."
    }
  };

  function showDiskSeg(key) {
    document.querySelectorAll("#hy-lba-strip .hy-lba-seg").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-seg") === key);
    });
    var info = DISK_SEGMENTS[key] || DISK_SEGMENTS.mbr;
    document.getElementById("hy-disk-detail").innerHTML =
      "<h3>" + escHtml(info.title) + "</h3><p style='margin:0;color:var(--hy-ink-dim);font-size:14px'>" + escHtml(info.text) + "</p>";
  }
  document.querySelectorAll("#hy-lba-strip .hy-lba-seg").forEach(function (b) {
    b.addEventListener("click", function () { showDiskSeg(b.getAttribute("data-seg")); });
  });
  showDiskSeg("esp");

  // Lab 4: MediaTek MT7922 BAR0 Remap, WFDMA/TXD & Patch Header (via hylos_core.wasm)
  var mtChipInput = document.getElementById("mt-chip-input");
  var mtRemapOut = document.getElementById("mt-remap-out");
  var mtPhys = document.getElementById("mt-phys");
  var mtLen = document.getElementById("mt-len");
  var mtCid = document.getElementById("mt-cid");
  var mtDescOut = document.getElementById("mt-desc-out");
  var mtPatchN = document.getElementById("mt-patch-n");
  var mtPatchBytes = document.getElementById("mt-patch-bytes");
  var mtPatchMagic = document.getElementById("mt-patch-magic");
  var mtPatchOut = document.getElementById("mt-patch-out");

  function parseHexNum(str) {
    var s = String(str || "").trim();
    if (!s) return NaN;
    return Number(s.indexOf("0x") === 0 || s.indexOf("0X") === 0 ? s : "0x" + s);
  }

  function hex32(n) {
    return "0x" + (n >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }

  function updateMtLab() {
    var addr = parseHexNum(mtChipInput.value);
    if (isNaN(addr) || addr < 0 || addr > 0xFFFFFFFF) {
      mtRemapOut.textContent = "Invalid U32 hex address";
    } else {
      var u = addr >>> 0;
      var remapped;
      if (wasmReady && wasmEx && wasmEx.mt7922_h_reg_remap) {
        remapped = wasmEx.mt7922_h_reg_remap(u) >>> 0;
      } else {
        remapped = u < 0x100000 ? u : (u >= 0x7C060000 && u < 0x7C070000) ? (0xE0000 + (u - 0x7C060000)) >>> 0 : (u >= 0x54000000 && u < 0x54004000) ? (0xD4000 + (u - 0x54000000)) >>> 0 : 0xFFFFFFFF;
      }
      var region = remapped === 0xFFFFFFFF ? "UNMAPPED SENTINEL" :
                   u < 0x100000 ? "BAR0 direct passthrough (< 1 MiB)" :
                   u >= 0x7C060000 ? "CONN_ON window -> BAR0 0xE0000..0xEFFFF" :
                   "WFDMA0 window -> BAR0 0xD4000..0xD7FFF";
      mtRemapOut.textContent =
        "engine:          " + (wasmReady ? "hylos_core.wasm" : "js-fallback") + "\n" +
        "input chip_addr: " + hex32(u) + "\n" +
        "bar0_offset:     " + hex32(remapped) + "\n" +
        "aperture:        " + region;
    }

    var physBig;
    try {
      var rawP = String(mtPhys.value || "").trim();
      physBig = BigInt(rawP.indexOf("0x") === 0 || rawP.indexOf("0X") === 0 ? rawP : "0x" + rawP);
    } catch (_) {
      physBig = BigInt(-1);
    }
    var len = Number(mtLen.value);
    var cid = parseHexNum(mtCid.value) & 0xFF;
    var dmaText;
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_mt_dma_build && physBig >= 0n) {
      var okDma = wasmEx.hylos_wasm_mt_dma_build(physBig, Math.max(0, Math.floor(len)) >>> 0, 1) === 1;
      dmaText = okDma
        ? "Mt7922DmaDesc (16B): buf0=" + hex32(wasmEx.hylos_wasm_mt_dma_buf0()) + " ctrl=" + hex32(wasmEx.hylos_wasm_mt_dma_ctrl()) + " buf1=" + hex32(wasmEx.hylos_wasm_mt_dma_buf1()) + " info=0x00000000"
        : "mt7922_dma_desc_init: REJECTED (requires 36-bit phys <= 64 GiB and 1 <= len <= 16383)";
    } else if (physBig < 0n || (physBig >> 36n) !== 0n || len < 1 || len > 16383) {
      dmaText = "mt7922_dma_desc_init: REJECTED (requires 36-bit phys <= 64 GiB and 1 <= len <= 16383)";
    } else {
      dmaText = "Mt7922DmaDesc (16B): buf0=" + hex32(Number(physBig & 0xFFFFFFFFn)) + " ctrl=" + hex32(((len & 0x3FFF) << 16) | 0x40000000) + " buf1=" + hex32(Number((physBig >> 32n) & 0x0Fn)) + " info=0x00000000";
    }

    var txdText;
    var plen = isNaN(len) ? 0 : Math.max(0, Math.min(Math.floor(len), 65535));
    if (wasmReady && wasmEx && wasmEx.hylos_wasm_mt_txd_build) {
      var okTxd = wasmEx.hylos_wasm_mt_txd_build(cid, 1, plen) === 1;
      txdText = okTxd
        ? "Mt7922McuTxd  (64B): txd[0]=" + hex32(wasmEx.hylos_wasm_mt_txd0()) + " length=" + wasmEx.hylos_wasm_mt_txd_len() + " pq_id=" + hex32(wasmEx.hylos_wasm_mt_txd_pq()) + " cid=0x" + cid.toString(16).toUpperCase().padStart(2, "0")
        : "mt7922_build_mcu_txd: REJECTED (u16 total length overflow)";
    } else {
      var total = 64 + Math.min(plen, 65471);
      txdText = "Mt7922McuTxd  (64B): txd[0]=" + hex32(total | (2 << 23) | (0x20 << 25)) + " length=" + (total - 32) + " pq_id=0x8000 cid=0x" + cid.toString(16).toUpperCase().padStart(2, "0");
    }
    mtDescOut.textContent = dmaText + "\n" + txdText;

    if (mtPatchOut && mtPatchN && mtPatchBytes && mtPatchMagic) {
      var nSec = Math.max(0, Math.min(40, Number(mtPatchN.value) || 0));
      var fwLen = Math.max(0, Math.min(512, Number(mtPatchBytes.value) || 0));
      var magicOk = !!mtPatchMagic.checked;
      var secResult = -1;
      if (wasmReady && wasmEx && wasmEx.hylos_wasm_mt_parse_patch) {
        var pPtr = wasmEx.hylos_wasm_patch_buf();
        var mem = new Uint8Array(wasmEx.memory.buffer);
        mem.fill(0, pPtr, pPtr + 512);
        if (magicOk) {
          mem[pPtr] = 0x32; mem[pPtr + 1] = 0x30; mem[pPtr + 2] = 0x32; mem[pPtr + 3] = 0x36;
        }
        mem[pPtr + 44] = (nSec >>> 24) & 0xFF;
        mem[pPtr + 45] = (nSec >>> 16) & 0xFF;
        mem[pPtr + 46] = (nSec >>> 8) & 0xFF;
        mem[pPtr + 47] = nSec & 0xFF;
        secResult = wasmEx.hylos_wasm_mt_parse_patch(fwLen);
      } else {
        var minNeeded = 96 + nSec * 64;
        secResult = (magicOk && nSec >= 1 && nSec <= 32 && fwLen >= minNeeded) ? nSec : -1;
      }
      mtPatchOut.textContent = secResult > 0
        ? "mt7922_h_parse_patch_header: VALID (" + secResult + " sections, min_bytes=" + (96 + secResult * 64) + ", supplied=" + fwLen + ")"
        : "mt7922_h_parse_patch_header: REJECTED (requires magic '20', 1<=n_region<=32, fw_len >= 96 + n_region*64 = " + (96 + nSec * 64) + ")";
    }
  }

  document.querySelectorAll("[data-chip]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mtChipInput.value = btn.getAttribute("data-chip");
      updateMtLab();
    });
  });
  [mtChipInput, mtPhys, mtLen, mtCid, mtPatchN, mtPatchBytes, mtPatchMagic].forEach(function (el) {
    if (el) el.addEventListener("input", updateMtLab);
    if (el) el.addEventListener("change", updateMtLab);
  });
  updateMtLab();

  // --- 5. Real H Source Excerpts ---
  var SRC_SAMPLES = {
    uefi: {
      path: "boot/src/main.hln",
      cmd: "$ hlc -c --no-gc --freestanding -O2 --target x86_64-pc-windows-msvc boot/src/main.hln -o boot/build/hylos_boot.obj",
      code:
`@[export("efi_main")]
@[callconv("win64")]
@[nogc]
def efi_main(image_handle: Ptr[Void]?, st: Ptr[uefi.EfiSystemTable]) -> Usize
  bs = st.boot_services
  rs = st.runtime_services
  _ = bs.set_watchdog_timer(0, 0, 0, nil)

  fbsd_path = utf16("\\\\EFI\\\\freebsd\\\\loader.efi")
  has_freebsd = probe_esp_file(image_handle, bs, fbsd_path.ptr, nil, 0, nil)
  selected: I32 = 0
  if (selected == 0 or selected == 1) and has_freebsd
    safe_opts = utf16("-s")
    if selected == 1
      return chainload_esp_image(image_handle, bs, fbsd_path.ptr, safe_opts.ptr, 6)
    end
    return chainload_esp_image(image_handle, bs, fbsd_path.ptr, nil, 0)
  end
  uefi.efi_success
end`
    },
    gop: {
      path: "boot/src/gop_ui.hln",
      cmd: "$ lld-link /SUBSYSTEM:EFI_APPLICATION /ENTRY:efi_main /NODEFAULTLIB /OUT:BOOTX64.EFI hylos_boot.obj",
      code:
`@[nogc]
def draw_hylos_header(gop: Ptr[uefi.EfiGraphicsOutputProtocol], selected_idx: I32, has_freebsd_loader: Bool) -> Void
  mode = gop.mode
  if mode == nil or mode.info == nil
    return
  end
  info = mode.info
  fb = fb_u64_to_ptr(mode.frame_buffer_base)
  accent = pack_pixel(info.pixel_format, 225, 29, 72)
  ok_dot = pack_pixel(info.pixel_format, 20, 184, 166)

  fill_rect(fb, info.pixels_per_scan_line, info.horizontal_resolution, info.vertical_resolution, 0, 0, info.horizontal_resolution, 84, pack_pixel(info.pixel_format, 17, 22, 34))
  fill_rect(fb, info.pixels_per_scan_line, info.horizontal_resolution, info.vertical_resolution, 0, 0, info.horizontal_resolution, 4, accent)
  fill_rect(fb, info.pixels_per_scan_line, info.horizontal_resolution, info.vertical_resolution, info.horizontal_resolution - 36, 36, 12, 12, ok_dot)
end`
    },
    pci: {
      path: "sys/src/pci_db.hln",
      cmd: "$ hlc -c --no-gc --freestanding -O2 --pic --target x86_64-unknown-freebsd --emit-c-header sys/include/hylos_sys.h sys/src/lib.hln",
      code:
`@[nogc]
def resolve_freebsd_driver(dev: Ptr[PciDeviceId]?) -> FreeBsdDriverPlan
  if dev != nil and dev.base_class == 0x03
    if dev.vendor == 0x1002
      return FreeBsdDriverPlan {
        category: HwCategory.gpu.to_u8,
        status: DriverStatus.kmod_pkg.to_u8,
        needs_loader_preload: 0,
        needs_firmware: 1,
        kld_name: "amdgpu",
        loader_module_path: "",
        loader_tunable: "",
        pkg_name: "drm-66-kmod",
        firmware_pkg: "gpu-firmware-amd-kmod",
        description: "AMD Radeon GPU (amdgpu)"
      }
    end
  end
  # ... Intel i915kms, NVIDIA nvidia-drm, Realtek 2.5GbE, MT7922 KLD
end`
    },
    sg: {
      path: "sys/src/service_graph.hln",
      cmd: "$ hlc --no-gc -O2 sys/tests/test_sys.hln -o sys/build/test_sys && ./sys/build/test_sys",
      code:
`@[nogc]
mut def on_exit(service_id: I32, exit_code: I32, now_ms: U64) -> Bool
  n = &@nodes[service_id.to_usize]
  n.last_exit_code = exit_code
  should_restart = n.restart_policy == RestartPolicy.always.to_u8 or (n.restart_policy == RestartPolicy.on_failure.to_u8 and exit_code != 0)
  if not should_restart
    if exit_code == 0
      n.state = ServiceState.stopped.to_u8
    else
      n.state = ServiceState.failed.to_u8
    end
    return false
  end
  shift = n.restart_count
  if shift > 6
    shift = 6
  end
  delay_ms: U64 = 500.to_u64 << shift.to_u64
  if delay_ms > 30000
    delay_ms = 30000
  end
  n.backoff_until_ms = now_ms + delay_ms
  n.state = ServiceState.backoff.to_u8
  true
end`
    },
    mt: {
      path: "drivers/mt7922/src/mt7922_regs.hln",
      cmd: "$ hlc --emit-llvm --no-gc --freestanding -O2 --target x86_64-unknown-freebsd drivers/mt7922/src/mt7922_regs.hln && clang -mcmodel=kernel -mno-red-zone -mno-sse -c ...",
      code:
`@[repr(C)]
@[packed]
struct Mt7922DmaDesc
  buf0: U32
  ctrl: U32
  buf1: U32
  info: U32
end

@[export("mt7922_h_dma_desc_init")]
@[nogc]
def mt7922_dma_desc_init(desc: Ptr[Mt7922DmaDesc]?, phys_addr: U64, len: U32, last_seg: Bool) -> Bool
  if desc == nil or len == 0 or len > mt_dma_max_seg_len or (phys_addr >> 36) != 0
    return false
  end
  desc.buf0 = (phys_addr & 0xFFFFFFFF).to_u32
  ctrl = (len & mt_dma_max_seg_len) << 16
  if last_seg
    ctrl = ctrl | mt_dma_ctl_last_sec0
  end
  desc.ctrl = ctrl
  desc.buf1 = ((phys_addr >> 32) & 0x0F).to_u32
  desc.info = 0
  true
end`
    }
  };

  var curSrcKey = "uefi";
  function renderSource(key) {
    curSrcKey = key;
    document.querySelectorAll("#src-tabs .hy-lab-tab").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-src") === key);
    });
    var item = SRC_SAMPLES[key] || SRC_SAMPLES.uefi;
    document.getElementById("src-meta").textContent = item.path;
    document.getElementById("src-cmd").textContent = item.cmd;
    var codeEl = document.getElementById("hy-src-code");
    if (window.HDocsUtils && window.HDocsUtils.highlightH) {
      codeEl.innerHTML = window.HDocsUtils.highlightH(item.code);
    } else {
      codeEl.textContent = item.code;
    }
  }
  document.querySelectorAll("#src-tabs .hy-lab-tab").forEach(function (b) {
    b.addEventListener("click", function () { renderSource(b.getAttribute("data-src")); });
  });
  renderSource("uefi");

  // --- 6. Download Links, Flash Tabs & Browser SHA-256 Verifier ---
  var imgUrl = HYLOS_DOWNLOAD.r2BaseUrl + "/" + HYLOS_DOWNLOAD.imageName;
  var sumsUrl = HYLOS_DOWNLOAD.r2BaseUrl + "/" + HYLOS_DOWNLOAD.sumsName;
  document.getElementById("dl-main-link").href = imgUrl;
  document.getElementById("dl-sums-link").href = sumsUrl;
  document.getElementById("sha-main").textContent = HYLOS_DOWNLOAD.sha256;

  var flashBox = document.getElementById("flash-cmd-box");
  var flashSnippets = {
    dd: [
      "# 1. Download & verify checksum",
      "curl -fLO " + imgUrl,
      'echo "' + HYLOS_DOWNLOAD.sha256 + '  ' + HYLOS_DOWNLOAD.imageName + '" | sha256sum -c -',
      "",
      "# 2. Stream directly to an 8 GB+ USB stick (verify /dev/sdX with lsblk)",
      "xzcat " + HYLOS_DOWNLOAD.imageName + " | sudo dd of=/dev/sdX bs=4M iflag=fullblock status=progress conv=fsync",
      "sudo partprobe /dev/sdX"
    ].join("\n"),
    cinderboot: [
      "# 1. Decompress the 1.1 GiB archive to a 7.32 GiB raw .img",
      "xz -dk " + HYLOS_DOWNLOAD.imageName,
      "",
      "# 2. Flash with Cinderboot (removable-drive protection + SHA-256 verify)",
      "cinderboot list",
      "cinderboot flash --image hylos-v0.1-amd64-zfs.img --device /dev/sdX --verify"
    ].join("\n"),
    qemu: [
      "# Boot Hylos locally in QEMU + OVMF with KVM",
      "xz -dk " + HYLOS_DOWNLOAD.imageName,
      "qemu-system-x86_64 -machine q35 -m 4096M -smp 4 -enable-kvm -cpu host \\",
      "  -display gtk -vga std -netdev user,id=n0 -device virtio-net-pci,netdev=n0 \\",
      "  -drive if=pflash,format=raw,readonly=on,file=/usr/share/edk2/x64/OVMF_CODE.4m.fd \\",
      "  -drive if=virtio,format=raw,file=hylos-v0.1-amd64-zfs.img"
    ].join("\n"),
    virt: [
      "# Register Hylos qcow2 + OVMF VM in libvirt / virt-manager",
      "git clone https://github.com/buntatoes/hylos.git && cd hylos",
      "make virt-vm",
      "virt-manager -c qemu:///session"
    ].join("\n")
  };

  function setFlashTab(key) {
    document.querySelectorAll("#flash-tabs .hy-tab").forEach(function (t) {
      t.classList.toggle("is-active", t.getAttribute("data-tab") === key);
    });
    flashBox.textContent = flashSnippets[key] || flashSnippets.dd;
  }
  document.querySelectorAll("#flash-tabs .hy-tab").forEach(function (t) {
    t.addEventListener("click", function () { setFlashTab(t.getAttribute("data-tab")); });
  });
  setFlashTab("dd");

  var verifyDrop = document.getElementById("hy-verify-drop");
  var verifyFile = document.getElementById("hy-verify-file");
  var verifyInput = document.getElementById("hy-verify-hash-input");
  var verifyResult = document.getElementById("hy-verify-result");

  function checkHashHex(hex, fileLabel) {
    var clean = String(hex || "").trim().toLowerCase();
    verifyResult.classList.remove("is-ok", "is-bad");
    if (!clean) {
      verifyResult.textContent = "Drop a downloaded archive/image or paste a SHA-256 digest to verify against official v0.1 checksums.";
      return;
    }
    var matchName = KNOWN_SUMS[clean];
    if (matchName) {
      verifyResult.classList.add("is-ok");
      verifyResult.textContent = "MATCH: " + (fileLabel ? fileLabel + " -> " : "") + matchName + " (" + clean.slice(0, 16) + "...)";
    } else if (/^[a-f0-9]{64}$/.test(clean)) {
      verifyResult.classList.add("is-bad");
      verifyResult.textContent = "NO MATCH: " + clean + " does not match any official v0.1 artifact.";
    } else {
      verifyResult.textContent = "Waiting for valid 64-character SHA-256 hex digest...";
    }
  }

  function hashBrowserFile(file) {
    if (!file) return;
    if (!window.crypto || !window.crypto.subtle) {
      verifyResult.classList.add("is-bad");
      verifyResult.textContent = "Web Crypto SHA-256 unavailable in this browser context.";
      return;
    }
    if (file.size > 1500 * 1024 * 1024) {
      verifyResult.textContent = "File exceeds 1.5 GiB browser buffer limit; verify in terminal with sha256sum.";
      return;
    }
    verifyResult.classList.remove("is-ok", "is-bad");
    verifyResult.textContent = "Hashing " + file.name + " (" + (file.size / 1048576).toFixed(1) + " MiB)...";
    file.arrayBuffer().then(function (buf) {
      return window.crypto.subtle.digest("SHA-256", buf);
    }).then(function (digest) {
      var arr = Array.prototype.slice.call(new Uint8Array(digest));
      var hex = arr.map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      verifyInput.value = hex;
      checkHashHex(hex, file.name);
    }).catch(function () {
      verifyResult.classList.add("is-bad");
      verifyResult.textContent = "Could not hash file in browser; use sha256sum in terminal.";
    });
  }

  if (verifyFile) {
    verifyFile.addEventListener("change", function () {
      if (verifyFile.files && verifyFile.files[0]) hashBrowserFile(verifyFile.files[0]);
    });
  }
  if (verifyInput) {
    verifyInput.addEventListener("input", function () { checkHashHex(verifyInput.value, null); });
  }
  if (verifyDrop) {
    verifyDrop.addEventListener("dragover", function (e) { e.preventDefault(); verifyDrop.classList.add("is-drag"); });
    verifyDrop.addEventListener("dragleave", function () { verifyDrop.classList.remove("is-drag"); });
    verifyDrop.addEventListener("drop", function (e) {
      e.preventDefault();
      verifyDrop.classList.remove("is-drag");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        hashBrowserFile(e.dataTransfer.files[0]);
      }
    });
  }

  function wireCopy(btnId, getText) {
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var text = getText();
      if (window.HDocsUtils && window.HDocsUtils.copyWithFlash) {
        window.HDocsUtils.copyWithFlash(btn, text);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        var orig = btn.textContent;
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "COPIED";
          setTimeout(function () { btn.textContent = orig; }, 1400);
        });
      }
    });
  }

  wireCopy("copy-plan-btn", function () { return planOutput.textContent; });
  wireCopy("copy-sha-btn", function () { return HYLOS_DOWNLOAD.sha256; });
  wireCopy("copy-flash-btn", function () { return flashBox.textContent; });
  wireCopy("copy-src-btn", function () { return (SRC_SAMPLES[curSrcKey] || SRC_SAMPLES.uefi).code; });

  function updateClock() {
    var el = document.getElementById("wb-clock");
    if (!el) return;
    var d = new Date();
    el.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  updateClock();
  setInterval(updateClock, 30000);

  loadHylosWasm();
})();
