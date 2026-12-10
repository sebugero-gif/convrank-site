// /site-shell.js
(function () {
  "use strict";

  const CONFIG = {
    headerPartial: "/partials/header.html",
    footerPartial: "/partials/footer.html",
    headerMount: "#site-header",
    footerMount: "#site-footer",
    navConfigUrl: "/nav-config.json",
    searchIndexUrl: "/search-index.json",
    horizontalLogoUrl: "/assets/convrank-logo-horizontal.jpg",
    appIconUrl: "/assets/convrank-icon-square.jpg",
    monetagBarHeightPx: 56,
    bodyBottomClearancePx: 68,
  };

  function ensureShellStyles() {
    if (document.getElementById("convrank-site-shell-styles")) return;
    const style = document.createElement("style");
    style.id = "convrank-site-shell-styles";
    style.textContent = `
      body {
        padding-bottom: ${CONFIG.bodyBottomClearancePx}px;
      }
      #site-header, #site-footer {
        contain: layout style;
      }
      .cr-mega-row {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 0.75rem;
        overflow-x: auto;
      }
      .cr-mega-panel {
        display: none;
      }
      .cr-mega-panel.is-open {
        display: block;
      }
      .cr-no-copy {
        -webkit-user-select: none;
        user-select: none;
      }
      .cr-no-copy input,
      .cr-no-copy textarea,
      .cr-no-copy select,
      .cr-no-copy [contenteditable="true"],
      .cr-no-copy [data-copy],
      .cr-no-copy .copy-btn,
      .cr-no-copy [data-allow-copy="true"] {
        -webkit-user-select: text;
        user-select: text;
      }
      body.cr-monetag-suppressed [data-monetag-bar],
      body.cr-monetag-suppressed #monetag-bar,
      body.cr-monetag-suppressed .monetag-bar,
      body.cr-monetag-suppressed [class*="monetag"][style*="56px"] {
        display: none !important;
      }
      @media print {
        body {
          padding-bottom: 0 !important;
        }
        [data-monetag-bar],
        #monetag-bar,
        .monetag-bar,
        [class*="monetag"] {
          display: none !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function syncBrandAssets() {
    const head = document.head || document.documentElement;
    let iconLink = head.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      head.appendChild(iconLink);
    }
    iconLink.href = CONFIG.appIconUrl;

    let appleLink = head.querySelector('link[rel="apple-touch-icon"]');
    if (!appleLink) {
      appleLink = document.createElement("link");
      appleLink.rel = "apple-touch-icon";
      head.appendChild(appleLink);
    }
    appleLink.href = CONFIG.appIconUrl;

    const mounts = [
      document.querySelector(CONFIG.headerMount),
      document.querySelector(CONFIG.footerMount),
    ].filter(Boolean);

    mounts.forEach((mount) => {
      mount
        .querySelectorAll('img[data-brand-logo="horizontal"], .convrank-horizontal-logo, .site-logo img')
        .forEach((img) => {
          if (img.getAttribute("src") !== CONFIG.horizontalLogoUrl) {
            img.setAttribute("src", CONFIG.horizontalLogoUrl);
          }
          if (!img.getAttribute("alt")) {
            img.setAttribute("alt", "ConvRank");
          }
        });
    });
  }

  async function hydratePartial(selector, partialUrl) {
    const el = document.querySelector(selector);
    if (!el) return el;
    if (el.innerHTML.trim().length > 0) return el;

    try {
      const res = await fetch(partialUrl, { cache: "no-cache" });
      if (res.ok) {
        el.innerHTML = await res.text();
      }
    } catch (_) {
      // Keep layout reservation intact on fetch error
    }
    return el;
  }

  function closeAllMegaPanels() {
    document.querySelectorAll(".cr-mega-panel.is-open").forEach((panel) => {
      panel.classList.remove("is-open");
    });
    document.querySelectorAll('[aria-expanded="true"][data-mega-trigger]').forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  async function hydrateMegaMenu() {
    const container =
      document.querySelector("#site-mega-menu") ||
      document.querySelector("[data-mega-menu]");
    if (!container) return;

    let navData;
    try {
      const res = await fetch(CONFIG.navConfigUrl, { cache: "no-cache" });
      if (!res.ok) return;
      navData = await res.json();
    } catch (_) {
      return;
    }

    const items = Array.isArray(navData)
      ? navData
      : Array.isArray(navData?.items)
      ? navData.items
      : Array.isArray(navData?.categories)
      ? navData.categories
      : [];

    if (!items.length) return;

    const row = document.createElement("div");
    row.className = "cr-mega-row";
    row.setAttribute("role", "menubar");

    const panelHost = document.createElement("div");
    panelHost.className = "cr-mega-panels";

    items.slice(0, 8).forEach((item, idx) => {
      const title = item.label || item.title || item.name || `Section ${idx + 1}`;
      const links = Array.isArray(item.links)
        ? item.links
        : Array.isArray(item.children)
        ? item.children
        : [];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = title;
      btn.dataset.megaTrigger = String(idx);
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("role", "menuitem");

      const panel = document.createElement("div");
      panel.className = "cr-mega-panel";
      panel.dataset.megaPanel = String(idx);

      if (links.length) {
        const list = document.createElement("ul");
        links.forEach((lnk) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = lnk.url || lnk.href || "#";
          a.textContent = lnk.label || lnk.title || lnk.name || a.href;
          li.appendChild(a);
          list.appendChild(li);
        });
        panel.appendChild(list);
      } else if (item.url || item.href) {
        btn.addEventListener("click", () => {
          window.location.href = item.url || item.href;
        });
      }

      if (links.length) {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = panel.classList.contains("is-open") === false;
          closeAllMegaPanels();
          if (willOpen) {
            panel.classList.add("is-open");
            btn.setAttribute("aria-expanded", "true");
          }
        });
      }

      row.appendChild(btn);
      panelHost.appendChild(panel);
    });

    container.innerHTML = "";
    container.appendChild(row);
    container.appendChild(panelHost);

    document.addEventListener("click", (e) => {
      if (!container.contains(e.target)) {
        closeAllMegaPanels();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllMegaPanels();
      }
    });
  }

  function setupMobileMenuToggle() {
    const toggle =
      document.querySelector("#mobile-menu-toggle") ||
      document.querySelector("[data-mobile-menu-toggle]");
    const nav =
      document.querySelector("#mobile-nav") ||
      document.querySelector("[data-mobile-nav]") ||
      document.querySelector("#site-header nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      const nextState = !expanded;
      toggle.setAttribute("aria-expanded", String(nextState));
      nav.classList.toggle("is-open", nextState);
      nav.hidden = !nextState && window.innerWidth <= 420;
    });
  }

  async function hydrateLiveSearch() {
    const input =
      document.querySelector("#site-search-input") ||
      document.querySelector("[data-live-search-input]") ||
      document.querySelector('input[type="search"]');
    const resultsBox =
      document.querySelector("#site-search-results") ||
      document.querySelector("[data-live-search-results]");
    if (!input || !resultsBox) return;

    let indexItems = [];
    try {
      const res = await fetch(CONFIG.searchIndexUrl, { cache: "no-cache" });
      if (res.ok) {
        const raw = await res.json();
        indexItems = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];
      }
    } catch (_) {
      return;
    }

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      resultsBox.innerHTML = "";
      if (!q) {
        resultsBox.hidden = true;
        return;
      }

      const matches = indexItems
        .filter((entry) => {
          const hay = `${entry.title || ""} ${entry.description || ""} ${
            Array.isArray(entry.tags) ? entry.tags.join(" ") : entry.tags || ""
          } ${entry.url || ""}`.toLowerCase();
          return hay.includes(q);
        })
        .slice(0, 10);

      if (!matches.length) {
        resultsBox.textContent = "No matching pages or tools found.";
        resultsBox.hidden = false;
        return;
      }

      const ul = document.createElement("ul");
      matches.forEach((m) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = m.url || "#";
        a.textContent = m.title || m.url || "Result";
        li.appendChild(a);
        ul.appendChild(li);
      });
      resultsBox.appendChild(ul);
      resultsBox.hidden = false;
    });
  }

  function isMonetagUnlocked() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("unlocked") === "1" || params.get("monetag") === "off") {
        return true;
      }
      if (
        window.localStorage?.getItem("convrank_monetag_unlocked") === "1" ||
        window.sessionStorage?.getItem("convrank_monetag_unlocked") === "1"
      ) {
        return true;
      }
    } catch (_) {}
    return Boolean(
      document.body?.classList.contains("monetag-unlocked") ||
        document.documentElement?.dataset.monetagUnlocked === "1"
    );
  }

  function syncMonetagSuppression() {
    if (!document.body) return;
    if (!document.body.style.paddingBottom) {
      document.body.style.paddingBottom = `${CONFIG.bodyBottomClearancePx}px`;
    }
    if (isMonetagUnlocked()) {
      document.body.classList.add("cr-monetag-suppressed");
    } else {
      document.body.classList.remove("cr-monetag-suppressed");
    }
  }

  function isEditableOrCopyControl(target) {
    if (!target || !(target instanceof Element)) return false;
    if (target.closest("input, textarea, select, [contenteditable='true']")) {
      return true;
    }
    const copyControl = target.closest(
      "[data-copy], [data-copy-target], .copy-btn, .btn-copy, [data-allow-copy='true']"
    );
    if (copyControl) return true;
    const aria = (target.getAttribute("aria-label") || "").toLowerCase();
    if (aria.includes("copy") && (target.tagName === "BUTTON" || target.role === "button")) {
      return true;
    }
    return false;
  }

  function setupAntiCopyGuardrails() {
    if (document.body) {
      document.body.classList.add("cr-no-copy");
    }

    document.addEventListener(
      "contextmenu",
      (e) => {
        if (isEditableOrCopyControl(e.target)) return;
        e.preventDefault();
      },
      { capture: true }
    );

    document.addEventListener(
      "copy",
      (e) => {
        if (isEditableOrCopyControl(e.target)) return;
        e.preventDefault();
      },
      { capture: true }
    );

    document.addEventListener(
      "keydown",
      (e) => {
        const key = (e.key || "").toUpperCase();
        const ctrlOrMeta = e.ctrlKey || e.metaKey;

        // F12
        if (key === "F12") {
          e.preventDefault();
          return;
        }

        // Ctrl/Cmd+Shift+I / J / C
        if (ctrlOrMeta && e.shiftKey && (key === "I" || key === "J" || key === "C")) {
          e.preventDefault();
          return;
        }

        // Ctrl/Cmd+U (View Source)
        if (ctrlOrMeta && !e.shiftKey && key === "U") {
          e.preventDefault();
          return;
        }

        // Ctrl/Cmd+C outside editable fields and copy buttons
        if (ctrlOrMeta && !e.shiftKey && key === "C" && !isEditableOrCopyControl(e.target)) {
          e.preventDefault();
        }
      },
      { capture: true }
    );
  }

  async function initSiteShell() {
    ensureShellStyles();
    syncBrandAssets();
    syncMonetagSuppression();
    setupAntiCopyGuardrails();

    await Promise.all([
      hydratePartial(CONFIG.headerMount, CONFIG.headerPartial),
      hydratePartial(CONFIG.footerMount, CONFIG.footerPartial),
    ]);

    syncBrandAssets();
    setupMobileMenuToggle();
    await Promise.all([hydrateMegaMenu(), hydrateLiveSearch()]);
    syncMonetagSuppression();
  }

  window.addEventListener("beforeprint", () => {
    document.body?.classList.add("cr-monetag-suppressed");
  });

  window.addEventListener("afterprint", () => {
    syncMonetagSuppression();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSiteShell, { once: true });
  } else {
    initSiteShell();
  }
})();