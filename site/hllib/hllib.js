(function () {
  "use strict";

  const CAT = window.HLLIB_CATALOG;
  const U = window.HDocsUtils;
  if (!CAT || !U) return;

  const esc = U.esc;
  const highlightH = U.highlightH;
  const copyWithFlash = U.copyWithFlash;

  const modMap = new Map();
  const pkgMap = new Map();
  CAT.modules.forEach(function (m) { modMap.set(m.id, m); });
  CAT.packages.forEach(function (p) { pkgMap.set(p.pkg, p); });

  const searchInput = document.getElementById("hllib-search");
  const navTree = document.getElementById("hllib-nav-tree");
  const mainInner = document.getElementById("hllib-main-inner");
  const tocEl = document.getElementById("hllib-toc");
  const sidebarEl = document.getElementById("hllib-sidebar");
  const backdropEl = document.getElementById("hllib-backdrop");
  const drawerBtn = document.getElementById("hllib-drawer-toggle");
  const mobileCrumb = document.getElementById("hllib-mobile-crumb");
  const scopeTabs = Array.from(document.querySelectorAll("#hllib-scope-tabs [data-scope]"));

  let state = {
    route: "index",
    anchor: "",
    scope: "all",
    query: "",
    expandedGroups: new Set(["archive", "compress", "hash", "interop"]),
    expandedPkgs: new Set([
      "hlwin", "hlgraphics", "hlgui", "hlshaders", "hltensor", "hl_zip", "hl_zbench", "hlev",
      "hl_crypto", "hl_cli", "hl_datetime", "hl_yaml", "hl_image", "hl_sqlite", "hl_ws", "hl_linalg"
    ])
  };

  const SYMBOL_INDEX = [];
  CAT.modules.forEach(function (m) {
    m.consts.forEach(function (c) {
      const name = extractDeclName(c.sig, "const");
      SYMBOL_INDEX.push({
        modId: m.id,
        modTitle: m.title,
        scope: m.scope,
        kind: "const",
        name: name,
        sig: c.sig,
        anchor: "const-" + slugify(name),
        haystack: (m.id + " " + name + " " + c.sig).toLowerCase()
      });
    });
    m.types.forEach(function (t) {
      const tSlug = "type-" + slugify(t.name);
      SYMBOL_INDEX.push({
        modId: m.id,
        modTitle: m.title,
        scope: m.scope,
        kind: t.kind,
        name: t.name,
        sig: t.header,
        anchor: tSlug,
        haystack: (m.id + " " + t.name + " " + t.header).toLowerCase()
      });
      t.methods.forEach(function (mt) {
        const mName = extractDeclName(mt.sig, "def");
        SYMBOL_INDEX.push({
          modId: m.id,
          modTitle: m.title,
          scope: m.scope,
          kind: "method",
          name: t.name + "." + mName,
          sig: mt.sig,
          anchor: tSlug + "-" + slugify(mName),
          haystack: (m.id + " " + t.name + "." + mName + " " + mt.sig).toLowerCase()
        });
      });
    });
    m.funcs.forEach(function (fn) {
      const name = extractDeclName(fn.sig, "def");
      SYMBOL_INDEX.push({
        modId: m.id,
        modTitle: m.title,
        scope: m.scope,
        kind: "def",
        name: name,
        sig: fn.sig,
        anchor: "fn-" + slugify(name),
        haystack: (m.id + " " + name + " " + fn.sig).toLowerCase()
      });
    });
  });

  function slugify(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
  }

  function extractDeclName(sig, kind) {
    if (kind === "const") {
      const m = sig.match(/^const\s+([a-zA-Z0-9_]+)/);
      return m ? m[1] : sig;
    }
    const clean = sig.replace(/^extern\s+"C"\s+/, "").replace(/^mut\s+/, "");
    const m = clean.match(/^def\s+([^\s(\[]+)/);
    return m ? m[1] : clean;
  }

  function parseHash() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw || raw === "index") return { route: "index", anchor: "" };
    if (raw === "std" || raw === "hllibs") return { route: raw, anchor: "" };
    const colon = raw.indexOf(":");
    if (colon !== -1) {
      const mod = raw.slice(0, colon);
      const anc = raw.slice(colon + 1);
      if (modMap.has(mod)) return { route: mod, anchor: anc };
    }
    if (modMap.has(raw)) return { route: raw, anchor: "" };
    return { route: "index", anchor: "" };
  }

  function setDrawerOpen(open) {
    if (!sidebarEl || !backdropEl || !drawerBtn) return;
    sidebarEl.classList.toggle("is-open", open);
    backdropEl.classList.toggle("is-open", open);
    drawerBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function renderCodeCard(label, codeText, rawMode) {
    const htmlCode = rawMode ? esc(codeText) : highlightH(codeText);
    return (
      '<figure class="code-box hllib-code">' +
        '<div class="code-bar">' +
          '<span class="hllib-code-label">' + esc(label) + "</span>" +
          '<button class="copy-btn hllib-copy-btn" type="button" data-copy="' + esc(codeText) + '">Copy</button>' +
        "</div>" +
        '<pre class="code-pre"><code>' + htmlCode + "</code></pre>" +
      "</figure>"
    );
  }

  function attrBadges(attrs) {
    if (!attrs || !attrs.length) return "";
    return attrs.map(function (a) {
      return '<span class="hllib-attr-pill">' + esc(a) + "</span>";
    }).join("");
  }

  function renderSidebar() {
    const q = state.query.trim().toLowerCase();
    const showStd = state.scope === "all" || state.scope === "std";
    const showHl = state.scope === "all" || state.scope === "hllibs";

    let html = "";
    html += '<a class="hllib-nav-overview' + (state.route === "index" || state.route === "std" || state.route === "hllibs" ? " is-active" : "") + '" href="#index">Overview &amp; Index</a>';

    if (showStd) {
      const stdMods = CAT.modules.filter(function (m) { return m.scope === "std"; });
      const topMods = [];
      const groups = new Map();

      stdMods.forEach(function (m) {
        if (q) {
          const hay = (m.id + " " + m.summary + " " + m.group).toLowerCase();
          const symMatch = SYMBOL_INDEX.some(function (s) { return s.modId === m.id && s.haystack.indexOf(q) !== -1; });
          if (hay.indexOf(q) === -1 && !symMatch) return;
        }
        const slash = m.shortName.indexOf("/");
        if (slash === -1) {
          topMods.push(m);
        } else {
          const ns = m.shortName.slice(0, slash);
          if (!groups.has(ns)) groups.set(ns, []);
          groups.get(ns).push(m);
        }
      });

      const stdEntries = [];
      topMods.forEach(function (m) { stdEntries.push({ kind: "mod", key: m.shortName, mod: m }); });
      Array.from(groups.keys()).forEach(function (ns) {
        stdEntries.push({ kind: "ns", key: ns, items: groups.get(ns) });
      });
      stdEntries.sort(function (a, b) { return a.key.localeCompare(b.key); });

      html += '<div class="hllib-nav-section">';
      html += '<div class="hllib-nav-heading"><span>Standard Library</span><span class="hllib-count">std/*</span></div>';
      if (!stdEntries.length) {
        html += '<p class="hllib-nav-empty">No matching std modules</p>';
      } else {
        stdEntries.forEach(function (ent) {
          if (ent.kind === "mod") {
            const m = ent.mod;
            const active = state.route === m.id ? " is-active" : "";
            html += '<a class="hllib-nav-link' + active + '" href="#' + esc(m.id) + '">' + esc(m.shortName) + "</a>";
          } else {
            const ns = ent.key;
            const items = ent.items;
            const hasActive = items.some(function (m) { return m.id === state.route; });
            const open = q || hasActive || state.expandedGroups.has(ns);
            html += '<div class="hllib-nav-group">';
            html += '<button class="hllib-nav-group-btn" type="button" data-ns="' + esc(ns) + '" aria-expanded="' + (open ? "true" : "false") + '">';
            html += '<span class="hllib-caret" aria-hidden="true">' + (open ? "&#9662;" : "&#9656;") + "</span>";
            html += "<span>" + esc(ns) + "/</span>";
            html += "</button>";
            if (open) {
              html += '<div class="hllib-nav-sublist">';
              items.forEach(function (m) {
                const subLabel = m.shortName.slice(ns.length + 1);
                const active = state.route === m.id ? " is-active" : "";
                html += '<a class="hllib-nav-link is-sub' + active + '" href="#' + esc(m.id) + '">' + esc(subLabel) + "</a>";
              });
              html += "</div>";
            }
            html += "</div>";
          }
        });
      }
      html += "</div>";
    }

    if (showHl) {
      html += '<div class="hllib-nav-section">';
      html += '<div class="hllib-nav-heading"><span>hllibs</span><span class="hllib-count">hl*</span></div>';
      let anyPkg = false;
      CAT.packages.forEach(function (p) {
        const subMods = p.moduleIds.map(function (id) { return modMap.get(id); }).filter(Boolean);
        const matchedMods = q
          ? subMods.filter(function (m) {
              const hay = (m.id + " " + m.title + " " + m.summary + " " + p.tagline).toLowerCase();
              const symMatch = SYMBOL_INDEX.some(function (s) { return s.modId === m.id && s.haystack.indexOf(q) !== -1; });
              return hay.indexOf(q) !== -1 || symMatch;
            })
          : subMods;
        if (!matchedMods.length) return;
        anyPkg = true;

        const hasActive = matchedMods.some(function (m) { return m.id === state.route; });
        const open = q || hasActive || state.expandedPkgs.has(p.pkg);
        html += '<div class="hllib-nav-group">';
        html += '<button class="hllib-nav-group-btn" type="button" data-pkg="' + esc(p.pkg) + '" aria-expanded="' + (open ? "true" : "false") + '">';
        html += '<span class="hllib-caret" aria-hidden="true">' + (open ? "&#9662;" : "&#9656;") + "</span>";
        html += "<span>" + esc(p.pkg) + "</span>";
        html += '<span class="hllib-ver-mini">' + esc(p.version) + "</span>";
        html += "</button>";
        if (open) {
          html += '<div class="hllib-nav-sublist">';
          matchedMods.forEach(function (m) {
            const label = m.isRoot ? p.alias + " (root)" : m.title;
            const active = state.route === m.id ? " is-active" : "";
            html += '<a class="hllib-nav-link is-sub' + active + '" href="#' + esc(m.id) + '">' + esc(label) + "</a>";
          });
          html += "</div>";
        }
        html += "</div>";
      });
      if (!anyPkg) {
        html += '<p class="hllib-nav-empty">No matching hllibs</p>';
      }
      html += "</div>";
    }

    navTree.innerHTML = html;
  }

  function renderSearchPanel(q) {
    const needle = q.trim().toLowerCase();
    if (!needle) return "";

    const scopeOk = function (sc) { return state.scope === "all" || state.scope === sc; };
    const matchedMods = CAT.modules.filter(function (m) {
      if (!scopeOk(m.scope)) return false;
      return (m.id + " " + m.title + " " + m.summary + " " + m.group).toLowerCase().indexOf(needle) !== -1;
    }).slice(0, 12);

    const matchedSyms = SYMBOL_INDEX.filter(function (s) {
      if (!scopeOk(s.scope)) return false;
      return s.name.toLowerCase().indexOf(needle) !== -1 || s.sig.toLowerCase().indexOf(needle) !== -1;
    }).slice(0, 24);

    let out = '<section class="hllib-search-results">';
    out += '<div class="hllib-sr-head"><h2>Search results for <code>' + esc(q.trim()) + '</code></h2><button class="hllib-clear-btn" type="button" id="hllib-clear-search">Clear</button></div>';

    if (!matchedMods.length && !matchedSyms.length) {
      out += '<p class="hllib-muted">No modules or public symbols matched that query.</p></section>';
      return out;
    }

    if (matchedMods.length) {
      out += '<h3 class="hllib-sr-sub">Modules (' + matchedMods.length + ")</h3><div class=\"hllib-sr-chips\">";
      matchedMods.forEach(function (m) {
        out += '<a class="hllib-sr-chip" href="#' + esc(m.id) + '"><code>' + esc(m.title) + "</code><span>" + esc(m.group) + "</span></a>";
      });
      out += "</div>";
    }

    if (matchedSyms.length) {
      out += '<h3 class="hllib-sr-sub">Symbols (top ' + matchedSyms.length + ')</h3><div class="hllib-sr-list">';
      matchedSyms.forEach(function (s) {
        out += '<a class="hllib-sr-item" href="#' + esc(s.modId + ":" + s.anchor) + '">';
        out += '<span class="hllib-kind-tag">' + esc(s.kind) + "</span>";
        out += '<code class="hllib-sr-name">' + esc(s.name) + "</code>";
        out += '<span class="hllib-sr-mod">' + esc(s.modTitle) + "</span>";
        out += "</a>";
      });
      out += "</div>";
    }

    out += "</section>";
    return out;
  }

  function renderIndex() {
    if (mobileCrumb) mobileCrumb.textContent = state.route === "std" ? "std/*" : state.route === "hllibs" ? "hllibs" : "Index";
    const stdMods = CAT.modules.filter(function (m) { return m.scope === "std"; });
    const showStd = state.route !== "hllibs" && state.scope !== "hllibs";
    const showHl = state.route !== "std" && state.scope !== "std";

    let html = "";
    if (state.query.trim()) html += renderSearchPanel(state.query);

    html += '<header class="hllib-hero-card">';
    html += '<p class="hllib-eyebrow">H ' + esc(CAT.version) + " DOCUMENTATION</p>";
    html += "<h1><code>hllib</code>: Standard Library &amp; <code>hllibs</code></h1>";
    html += '<p class="lede">Reference documentation extracted directly from H\'s built-in <code>std/*</code> modules and external <code>hllibs</code> packages. Search by module name, type, or function on the left, or browse below.</p>';
    html += '<div class="hllib-intro-split">';
    html += renderCodeCard("Standard Library (built in)", 'import "std/json" as json\nimport fs   # top-level shorthand works too', false);
    html += renderCodeCard("hllibs (external via hlpkg)", 'hlpkg pin hllibs\n# or pin one package: hlpkg pin hl_crypto\n# then import "hl_crypto" (or "hllibs/hl_crypto") in .hln', true);
    html += "</div>";
    html += "</header>";

    if (showHl) {
      html += '<section class="hllib-dir-section" id="dir-hllibs">';
      html += '<div class="hllib-dir-head"><h2><code>hllibs</code> &mdash; Ecosystem Packages (' + CAT.packages.length + ')</h2><p>Official library collection (30 Apache-2.0, <code>hlgpu</code> BSD 3-Clause) in <a href="https://github.com/hlangdev/hllibs" target="_blank" rel="noopener">hlangdev/hllibs</a>, installed with <code>hlpkg pin</code> or declared in <code>h.toml</code>.</p></div>';
      html += '<div class="hllib-pkg-grid">';
      CAT.packages.forEach(function (p) {
        const subLinks = p.moduleIds.map(function (id) {
          const m = modMap.get(id);
          if (!m) return "";
          const label = m.isRoot ? "root" : m.title.replace(p.alias + "/", "").replace(p.pkg + "/", "");
          return '<a class="hllib-sub-pill" href="#' + esc(id) + '">' + esc(label) + "</a>";
        }).join("");
        html += '<article class="hllib-pkg-card">';
        html += '<div class="hllib-card-top"><a class="hllib-card-title" href="#' + esc(p.rootId) + '">' + esc(p.pkg) + '</a><span class="hllib-badge">' + esc(p.version) + '</span><span class="hllib-badge is-soft">' + esc(p.license) + "</span></div>";
        html += "<p>" + esc(p.tagline) + "</p>";
        html += '<div class="hllib-sub-pills">' + subLinks + "</div>";
        html += '<div class="hllib-card-foot"><code>' + esc(p.pinCmd) + '</code><span class="hllib-card-links">' +
          (p.repoUrl ? '<a class="hllib-open-link is-muted" href="' + esc(p.repoUrl) + '" target="_blank" rel="noopener">Repo</a>' : "") +
          '<a class="hllib-open-link" href="#' + esc(p.rootId) + '">Docs &rarr;</a></span></div>';
        html += "</article>";
      });
      html += "</div></section>";
    }

    if (showStd) {
      const grouped = new Map();
      stdMods.forEach(function (m) {
        if (!grouped.has(m.group)) grouped.set(m.group, []);
        grouped.get(m.group).push(m);
      });
      html += '<section class="hllib-dir-section" id="dir-std">';
      html += '<div class="hllib-dir-head"><h2><code>std/*</code> &mdash; Standard Library (' + stdMods.length + ' modules)</h2><p>Ships with <code>hlc</code> under Apache-2.0. Covers files, text, regex, JSON, TOML, CSV, Base64, UUID, logging, compression, atomics, threads, sockets, HTTP/1.1, and client TLS.</p></div>';
      grouped.forEach(function (items, groupName) {
        html += '<h3 class="hllib-group-heading">' + esc(groupName) + "</h3>";
        html += '<div class="hllib-std-grid">';
        items.forEach(function (m) {
          const stats = [];
          if (m.consts.length) stats.push(m.consts.length + " const");
          if (m.types.length) stats.push(m.types.length + " type" + (m.types.length === 1 ? "" : "s"));
          if (m.funcs.length) stats.push(m.funcs.length + " fn" + (m.funcs.length === 1 ? "" : "s"));
          html += '<a class="hllib-std-card" href="#' + esc(m.id) + '">';
          html += '<div class="hllib-card-top"><span class="hllib-std-name">' + esc(m.id) + "</span>" + (m.nogcModule ? '<span class="hllib-attr-pill">@nogc</span>' : "") + "</div>";
          html += "<p>" + esc(m.summary) + "</p>";
          html += '<div class="hllib-std-meta">' + esc(stats.join(" · ")) + "</div>";
          html += "</a>";
        });
        html += "</div>";
      });
      html += "</section>";
    }

    mainInner.innerHTML = html;
    if (tocEl) {
      let tocHtml = '<div class="hllib-toc-box"><div class="hllib-toc-title">On this page</div>';
      if (showHl) tocHtml += '<button class="hllib-toc-sec" type="button" data-scroll="dir-hllibs">hllibs packages (' + CAT.packages.length + ")</button>";
      if (showStd) tocHtml += '<button class="hllib-toc-sec" type="button" data-scroll="dir-std">Standard library (' + stdMods.length + ")</button>";
      tocHtml += "</div>";
      tocEl.innerHTML = tocHtml;
    }
  }

  function renderModule(m) {
    if (mobileCrumb) mobileCrumb.textContent = m.title;
    const isHl = m.scope === "hllibs";
    const pkgMeta = isHl ? pkgMap.get(m.pkg) : null;

    let html = "";
    if (state.query.trim()) html += renderSearchPanel(state.query);

    // Breadcrumb & header
    html += '<nav class="hllib-breadcrumb" aria-label="Breadcrumb">';
    html += '<a href="#index">hllib</a> <span>/</span> ';
    if (isHl) {
      html += '<a href="#hllibs">hllibs</a> <span>/</span> ';
      if (!m.isRoot && pkgMeta) {
        html += '<a href="#' + esc(pkgMeta.rootId) + '">' + esc(m.pkg) + "</a> <span>/</span> ";
      }
      html += "<span>" + esc(m.title) + "</span>";
    } else {
      html += '<a href="#std">std</a> <span>/</span> <span>' + esc(m.shortName) + "</span>";
    }
    html += "</nav>";

    html += '<header class="hllib-mod-header">';
    html += '<div class="hllib-mod-title-row">';
    html += "<h1><code>" + esc(m.title) + "</code></h1>";
    html += '<div class="hllib-badges">';
    html += '<span class="hllib-badge">' + esc(m.version) + "</span>";
    html += '<span class="hllib-badge is-soft">' + esc(m.license) + "</span>";
    if (m.nogcModule) html += '<span class="hllib-attr-pill">@[nogc]</span>';
    if (isHl && pkgMeta && pkgMeta.repoUrl) {
      html += '<a class="hllib-source-link is-muted" href="' + esc(pkgMeta.repoUrl) + '" target="_blank" rel="noopener">' + esc(pkgMeta.repo) + "/" + esc(pkgMeta.pkg) + "</a>";
    }
    html += '<a class="hllib-source-link" href="' + esc(m.sourceUrl) + '" target="_blank" rel="noopener">Source on GitHub &rarr;</a>';
    html += "</div></div>";
    html += '<p class="hllib-mod-summary">' + esc(m.summary) + "</p>";
    if (m.note) {
      html += '<div class="hllib-note"><strong>Note:</strong> ' + esc(m.note) + "</div>";
    }
    html += "</header>";

    // Import & Example strip
    html += '<div class="hllib-quickstart' + (m.example ? " has-example" : "") + '">';
    html += renderCodeCard("Import", m.importCode, false);
    if (m.example) {
      html += renderCodeCard("Example", m.example, false);
    }
    html += "</div>";

    // Package submodules strip on root page
    if (isHl && m.isRoot && pkgMeta && pkgMeta.moduleIds.length > 1) {
      html += '<section class="hllib-api-section"><h2>Submodules in <code>' + esc(pkgMeta.pkg) + "</code></h2>";
      html += '<div class="hllib-std-grid">';
      pkgMeta.moduleIds.forEach(function (id) {
        if (id === m.id) return;
        const sm = modMap.get(id);
        if (!sm) return;
        const stats = [];
        if (sm.consts.length) stats.push(sm.consts.length + " const");
        if (sm.types.length) stats.push(sm.types.length + " type" + (sm.types.length === 1 ? "" : "s"));
        if (sm.funcs.length) stats.push(sm.funcs.length + " fn" + (sm.funcs.length === 1 ? "" : "s"));
        html += '<a class="hllib-std-card" href="#' + esc(sm.id) + '">';
        html += '<div class="hllib-card-top"><span class="hllib-std-name">' + esc(sm.title) + "</span></div>";
        html += "<p>" + esc(sm.summary) + "</p>";
        html += '<div class="hllib-std-meta">' + esc(stats.join(" · ")) + "</div>";
        html += "</a>";
      });
      html += "</div></section>";
    }

    // Constants
    if (m.consts.length) {
      html += '<section class="hllib-api-section" id="sec-consts">';
      html += "<h2>Constants <span class=\"hllib-sec-count\">" + m.consts.length + "</span></h2>";
      m.consts.forEach(function (c) {
        const cName = extractDeclName(c.sig, "const");
        const anc = "const-" + slugify(cName);
        html += '<article class="hllib-sym-card" id="' + esc(anc) + '">';
        html += '<div class="hllib-sym-head"><pre class="hllib-sig"><code>' + highlightH(c.sig) + '</code></pre><div class="hllib-sym-actions">' + attrBadges(c.attrs) + '<button class="hllib-anchor-btn" type="button" data-anchor="' + esc(m.id + ":" + anc) + '" title="Copy link">#</button></div></div>';
        if (c.doc) html += '<p class="hllib-sym-doc">' + esc(c.doc) + "</p>";
        html += "</article>";
      });
      html += "</section>";
    }

    // Types
    if (m.types.length) {
      html += '<section class="hllib-api-section" id="sec-types">';
      html += "<h2>Types <span class=\"hllib-sec-count\">" + m.types.length + "</span></h2>";
      m.types.forEach(function (t) {
        const tAnc = "type-" + slugify(t.name);
        html += '<article class="hllib-type-card" id="' + esc(tAnc) + '">';
        html += '<div class="hllib-sym-head"><pre class="hllib-sig"><code>' + highlightH(t.header) + '</code></pre><div class="hllib-sym-actions">' + attrBadges(t.attrs) + '<button class="hllib-anchor-btn" type="button" data-anchor="' + esc(m.id + ":" + tAnc) + '" title="Copy link">#</button></div></div>';
        if (t.doc) html += '<p class="hllib-sym-doc">' + esc(t.doc) + "</p>";

        if (t.fields.length) {
          const limit = 12;
          const hasOverflow = t.fields.length > limit;
          const visibleFields = hasOverflow ? t.fields.slice(0, limit) : t.fields;
          html += '<div class="hllib-fields-wrap">';
          html += '<pre class="hllib-fields-pre"><code>' + visibleFields.map(highlightH).join("\n") + "</code></pre>";
          if (hasOverflow) {
            html += '<div class="hllib-fields-extra is-hidden"><pre class="hllib-fields-pre is-cont"><code>' + t.fields.slice(limit).map(highlightH).join("\n") + "</code></pre></div>";
            html += '<button class="hllib-expand-fields" type="button" data-total="' + t.fields.length + '">Show all ' + t.fields.length + " fields</button>";
          }
          html += "</div>";
        }

        if (t.methods.length) {
          html += '<div class="hllib-methods-list">';
          t.methods.forEach(function (mt) {
            const mName = extractDeclName(mt.sig, "def");
            const mAnc = tAnc + "-" + slugify(mName);
            html += '<div class="hllib-method-row" id="' + esc(mAnc) + '">';
            html += '<div class="hllib-sym-head"><pre class="hllib-sig"><code>' + highlightH(mt.sig) + '</code></pre><div class="hllib-sym-actions">' + attrBadges(mt.attrs) + '<button class="hllib-anchor-btn" type="button" data-anchor="' + esc(m.id + ":" + mAnc) + '" title="Copy link">#</button></div></div>';
            if (mt.doc) html += '<p class="hllib-sym-doc">' + esc(mt.doc) + "</p>";
            html += "</div>";
          });
          html += "</div>";
        }

        html += "</article>";
      });
      html += "</section>";
    }

    // Functions
    if (m.funcs.length) {
      html += '<section class="hllib-api-section" id="sec-funcs">';
      html += "<h2>Functions <span class=\"hllib-sec-count\">" + m.funcs.length + "</span></h2>";
      m.funcs.forEach(function (fn) {
        const fName = extractDeclName(fn.sig, "def");
        const anc = "fn-" + slugify(fName);
        html += '<article class="hllib-sym-card" id="' + esc(anc) + '">';
        html += '<div class="hllib-sym-head"><pre class="hllib-sig"><code>' + highlightH(fn.sig) + '</code></pre><div class="hllib-sym-actions">' + attrBadges(fn.attrs) + '<button class="hllib-anchor-btn" type="button" data-anchor="' + esc(m.id + ":" + anc) + '" title="Copy link">#</button></div></div>';
        if (fn.doc) html += '<p class="hllib-sym-doc">' + esc(fn.doc) + "</p>";
        html += "</article>";
      });
      html += "</section>";
    }

    // Prev / Next pager
    const idx = CAT.modules.findIndex(function (x) { return x.id === m.id; });
    const prevM = idx > 0 ? CAT.modules[idx - 1] : null;
    const nextM = idx >= 0 && idx + 1 < CAT.modules.length ? CAT.modules[idx + 1] : null;
    html += '<nav class="hllib-pager" aria-label="Adjacent modules">';
    if (prevM) html += '<a class="hllib-pager-link" href="#' + esc(prevM.id) + '"><span>Previous</span><strong>&larr; ' + esc(prevM.title) + "</strong></a>";
    else html += "<span></span>";
    if (nextM) html += '<a class="hllib-pager-link is-next" href="#' + esc(nextM.id) + '"><span>Next</span><strong>' + esc(nextM.title) + " &rarr;</strong></a>";
    html += "</nav>";

    mainInner.innerHTML = html;

    // Right-hand Contents / Symbol TOC
    if (tocEl) {
      let toc = '<div class="hllib-toc-box"><div class="hllib-toc-title">Contents</div>';
      if (m.consts.length) {
        toc += '<button class="hllib-toc-sec" type="button" data-scroll="sec-consts">Constants (' + m.consts.length + ")</button>";
        m.consts.slice(0, 12).forEach(function (c) {
          const n = extractDeclName(c.sig, "const");
          toc += '<button class="hllib-toc-item" type="button" data-scroll="const-' + esc(slugify(n)) + '">' + esc(n) + "</button>";
        });
        if (m.consts.length > 12) toc += '<span class="hllib-toc-more">+' + (m.consts.length - 12) + " more</span>";
      }
      if (m.types.length) {
        toc += '<button class="hllib-toc-sec" type="button" data-scroll="sec-types">Types (' + m.types.length + ")</button>";
        m.types.forEach(function (t) {
          toc += '<button class="hllib-toc-item" type="button" data-scroll="type-' + esc(slugify(t.name)) + '">' + esc(t.name) + "</button>";
        });
      }
      if (m.funcs.length) {
        toc += '<button class="hllib-toc-sec" type="button" data-scroll="sec-funcs">Functions (' + m.funcs.length + ")</button>";
        m.funcs.slice(0, 24).forEach(function (fn) {
          const n = extractDeclName(fn.sig, "def");
          toc += '<button class="hllib-toc-item" type="button" data-scroll="fn-' + esc(slugify(n)) + '">' + esc(n) + "</button>";
        });
        if (m.funcs.length > 24) toc += '<span class="hllib-toc-more">+' + (m.funcs.length - 24) + " more</span>";
      }
      toc += "</div>";
      tocEl.innerHTML = toc;
    }

    if (state.anchor) {
      const target = document.getElementById(state.anchor);
      if (target) {
        target.classList.add("is-highlighted");
        setTimeout(function () {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 30);
      }
    }
  }

  function render() {
    renderSidebar();
    const mod = modMap.get(state.route);
    if (mod) {
      document.title = mod.title + " — hllib — H";
      renderModule(mod);
    } else {
      document.title = "hllib — H Standard Library & hllibs Docs";
      renderIndex();
    }
  }

  function syncFromHash() {
    const parsed = parseHash();
    const routeChanged = parsed.route !== state.route || parsed.anchor !== state.anchor;
    state.route = parsed.route;
    state.anchor = parsed.anchor;
    render();
    const activeLink = navTree.querySelector(".hllib-nav-link.is-active");
    if (activeLink && activeLink.scrollIntoView) {
      activeLink.scrollIntoView({ block: "nearest" });
    }
    if (routeChanged && !state.anchor) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setDrawerOpen(false);
  }

  // Event delegation for sidebar groups, copy buttons, anchors, field expand, TOC jumps
  navTree.addEventListener("click", function (ev) {
    const nsBtn = ev.target.closest("[data-ns]");
    if (nsBtn) {
      const ns = nsBtn.getAttribute("data-ns");
      if (state.expandedGroups.has(ns)) state.expandedGroups.delete(ns);
      else state.expandedGroups.add(ns);
      renderSidebar();
      return;
    }
    const pkgBtn = ev.target.closest("[data-pkg]");
    if (pkgBtn) {
      const pkg = pkgBtn.getAttribute("data-pkg");
      const pkgMeta = pkgMap.get(pkg);
      if (state.expandedPkgs.has(pkg) && pkgMeta && state.route === pkgMeta.rootId) {
        state.expandedPkgs.delete(pkg);
        renderSidebar();
      } else {
        state.expandedPkgs.add(pkg);
        if (pkgMeta) window.location.hash = "#" + pkgMeta.rootId;
      }
      return;
    }
  });

  mainInner.addEventListener("click", function (ev) {
    const copyBtn = ev.target.closest("[data-copy]");
    if (copyBtn) {
      copyWithFlash(copyBtn, copyBtn.getAttribute("data-copy"));
      return;
    }
    const ancBtn = ev.target.closest("[data-anchor]");
    if (ancBtn) {
      const anc = ancBtn.getAttribute("data-anchor");
      window.location.hash = "#" + anc;
      const fullUrl = window.location.href;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(fullUrl).then(function () {
          ancBtn.classList.add("is-copied");
          ancBtn.textContent = "Copied";
          setTimeout(function () { ancBtn.classList.remove("is-copied"); ancBtn.textContent = "#"; }, 1200);
        });
      }
      return;
    }
    const expBtn = ev.target.closest(".hllib-expand-fields");
    if (expBtn) {
      const wrap = expBtn.closest(".hllib-fields-wrap");
      const extra = wrap ? wrap.querySelector(".hllib-fields-extra") : null;
      if (extra) {
        const hidden = extra.classList.toggle("is-hidden");
        const total = expBtn.getAttribute("data-total");
        expBtn.textContent = hidden ? ("Show all " + total + " fields") : "Show fewer fields";
      }
      return;
    }
    const clearBtn = ev.target.closest("#hllib-clear-search");
    if (clearBtn) {
      state.query = "";
      searchInput.value = "";
      render();
      searchInput.focus();
    }
  });

  if (tocEl) {
    tocEl.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-scroll]");
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute("data-scroll"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  scopeTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const sc = tab.getAttribute("data-scope");
      state.scope = sc;
      scopeTabs.forEach(function (x) { x.setAttribute("aria-selected", x === tab ? "true" : "false"); });
      render();
    });
  });

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    render();
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== searchInput && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA") {
        ev.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    } else if (ev.key === "Escape") {
      setDrawerOpen(false);
      if (document.activeElement === searchInput && searchInput.value) {
        state.query = "";
        searchInput.value = "";
        render();
      }
    }
  });

  if (drawerBtn) {
    drawerBtn.addEventListener("click", function () {
      const open = !sidebarEl.classList.contains("is-open");
      setDrawerOpen(open);
    });
  }
  if (backdropEl) {
    backdropEl.addEventListener("click", function () { setDrawerOpen(false); });
  }

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
})();
