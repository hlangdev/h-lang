(function () {
  "use strict";

  const U = window.HDocsUtils;
  const INDEX = window.H_WIKI_INDEX || [];

  const searchInput = document.getElementById("wiki-search");
  const searchResults = document.getElementById("wiki-search-results");
  const articleEl = document.getElementById("wiki-page-article");
  const pagerEl = document.getElementById("wiki-pager");
  const tocEl = document.getElementById("wiki-toc");
  const sidebarEl = document.getElementById("hllib-sidebar");
  const backdropEl = document.getElementById("hllib-backdrop");
  const drawerBtn = document.getElementById("hllib-drawer-toggle");

  function esc(s) {
    if (U && typeof U.esc === "function") return U.esc(s);
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setDrawer(open) {
    if (!sidebarEl || !backdropEl || !drawerBtn) return;
    sidebarEl.classList.toggle("is-open", open);
    backdropEl.classList.toggle("is-open", open);
    drawerBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (drawerBtn) {
    drawerBtn.addEventListener("click", function () {
      const isOpen = sidebarEl && sidebarEl.classList.contains("is-open");
      setDrawer(!isOpen);
    });
  }
  if (backdropEl) {
    backdropEl.addEventListener("click", function () { setDrawer(false); });
  }
  if (sidebarEl) {
    sidebarEl.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setDrawer(false); });
    });
  }

  document.querySelectorAll(".wiki-code-box").forEach(function (box) {
    const pre = box.querySelector("pre.code-pre");
    const btn = box.querySelector(".wiki-copy-btn");
    if (!pre) return;
    const raw = pre.textContent || "";
    if (pre.getAttribute("data-h-code") === "1" && U && typeof U.highlightH === "function") {
      pre.innerHTML = U.highlightH(raw);
    }
    if (btn && U && typeof U.copyWithFlash === "function") {
      btn.addEventListener("click", function () { U.copyWithFlash(btn, raw); });
    }
  });

  function makeSnippet(text, q) {
    const low = text.toLowerCase();
    const pos = low.indexOf(q);
    if (pos === -1) return text.slice(0, 140) + (text.length > 140 ? "..." : "");
    const start = Math.max(0, pos - 48);
    const end = Math.min(text.length, pos + q.length + 96);
    let out = text.slice(start, end).trim();
    if (start > 0) out = "..." + out;
    if (end < text.length) out += "...";
    return out;
  }

  function renderSearch(query) {
    if (!searchResults || !articleEl) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.hidden = true;
      searchResults.innerHTML = "";
      articleEl.hidden = false;
      if (pagerEl) pagerEl.hidden = false;
      return;
    }

    const pageHits = [];
    const sectionHits = [];
    INDEX.forEach(function (entry) {
      const titleLow = entry.title.toLowerCase();
      const descLow = entry.desc.toLowerCase();
      const bodyLow = entry.text.toLowerCase();
      if (titleLow.indexOf(q) !== -1 || descLow.indexOf(q) !== -1 || bodyLow.indexOf(q) !== -1) {
        pageHits.push({
          entry: entry,
          snippet: descLow.indexOf(q) !== -1 ? entry.desc : makeSnippet(entry.text, q)
        });
      }
      entry.headings.forEach(function (h) {
        if (h.text.toLowerCase().indexOf(q) !== -1) {
          sectionHits.push({
            title: h.text,
            url: entry.url + "#" + h.id,
            page: entry.title,
            level: h.level
          });
        }
      });
    });

    let html = '<div class="hllib-card hllib-search-results">';
    html += '<div class="hllib-sr-head"><h2>Search: "' + esc(query.trim()) + '"</h2>';
    html += '<button class="hllib-clear-btn" id="wiki-clear-search" type="button">Clear</button></div>';

    if (pageHits.length === 0 && sectionHits.length === 0) {
      html += '<p class="hllib-muted">No wiki guides or sections matched that query.</p>';
    } else {
      if (pageHits.length > 0) {
        html += '<h3 class="hllib-sr-sub">Guides (' + pageHits.length + ')</h3><div class="hllib-sr-list">';
        pageHits.slice(0, 12).forEach(function (hit) {
          html += '<a class="hllib-sr-item wiki-sr-item-col" href="' + esc(hit.entry.url) + '">';
          html += '<div class="wiki-sr-row"><span class="hllib-kind-tag">guide</span>';
          html += '<span class="hllib-sr-name">' + esc(hit.entry.title) + '</span></div>';
          html += '<p class="wiki-sr-snippet">' + esc(hit.snippet) + '</p></a>';
        });
        html += "</div>";
      }
      if (sectionHits.length > 0) {
        html += '<h3 class="hllib-sr-sub">Sections (' + sectionHits.length + ')</h3><div class="hllib-sr-list">';
        sectionHits.slice(0, 24).forEach(function (sec) {
          html += '<a class="hllib-sr-item" href="' + esc(sec.url) + '">';
          html += '<span class="hllib-kind-tag">h' + esc(sec.level) + '</span>';
          html += '<span class="hllib-sr-name">' + esc(sec.title) + '</span>';
          html += '<span class="hllib-sr-mod">' + esc(sec.page) + '</span></a>';
        });
        html += "</div>";
      }
    }
    html += "</div>";

    searchResults.innerHTML = html;
    searchResults.hidden = false;
    articleEl.hidden = true;
    if (pagerEl) pagerEl.hidden = true;

    const clearBtn = document.getElementById("wiki-clear-search");
    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        renderSearch("");
        searchInput.focus();
      });
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearch(searchInput.value);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea") {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      } else if (e.key === "Escape" && searchInput.value) {
        searchInput.value = "";
        renderSearch("");
      }
    });
  }

  if (tocEl && articleEl) {
    const tocLinks = Array.from(tocEl.querySelectorAll('a[href^="#"]'));
    const headings = tocLinks
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);
    if (headings.length > 0 && "IntersectionObserver" in window) {
      const byId = new Map();
      tocLinks.forEach(function (a) { byId.set(a.getAttribute("href").slice(1), a); });
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          tocLinks.forEach(function (a) { a.classList.remove("is-active"); });
          const link = byId.get(entry.target.id);
          if (link) link.classList.add("is-active");
        });
      }, { rootMargin: "-72px 0px -70% 0px" });
      headings.forEach(function (h) { observer.observe(h); });
    }
  }

  const mermaidNodes = document.querySelectorAll(".wiki-mermaid pre.mermaid");
  if (mermaidNodes.length > 0) {
    import("https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs")
      .then(function (mod) {
        const mermaid = mod.default || mod;
        const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "neutral";
        mermaid.initialize({ startOnLoad: false, theme: theme, securityLevel: "strict" });
        return mermaid.run({ nodes: Array.from(mermaidNodes) });
      })
      .catch(function () {});
  }
})();
