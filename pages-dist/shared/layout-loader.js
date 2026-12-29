(function () {
  "use strict";

  async function mountPartial(targetId, url) {
    const el = document.getElementById(targetId);
    if (!el) return false;
    try {
      const res = await fetch(url, { credentials: "same-origin" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      el.innerHTML = await res.text();
      return true;
    } catch (err) {
      console.error("[ConvRank Shell] Failed to load " + url, err);
      return false;
    }
  }

  function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "cr-toast";
    toast.setAttribute("role", "status");
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function initThemeToggle() {
    let saved = "dark";
    try {
      saved = localStorage.getItem("cr-theme") || "dark";
    } catch (_) {}
    document.documentElement.setAttribute("data-theme", saved);

    const btn = document.getElementById("cr-theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", current);
      try {
        localStorage.setItem("cr-theme", current);
      } catch (_) {}
    });
  }

  function initDropdownsAndDrawer() {
    const triggers = document.querySelectorAll(".cr-nav-trigger");
    const closeAll = () => {
      triggers.forEach((t) => {
        t.setAttribute("aria-expanded", "false");
        const menu = document.getElementById(t.getAttribute("aria-controls"));
        if (menu) menu.hidden = true;
      });
    };

    triggers.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const menu = document.getElementById(btn.getAttribute("aria-controls"));
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        closeAll();
        if (!isOpen && menu) {
          btn.setAttribute("aria-expanded", "true");
          menu.hidden = false;
        }
      });
    });

    document.addEventListener("click", closeAll);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

    const mobileBtn = document.getElementById("cr-mobile-menu-btn");
    const drawer = document.getElementById("cr-mobile-drawer");
    if (mobileBtn && drawer) {
      mobileBtn.addEventListener("click", () => {
        const open = mobileBtn.getAttribute("aria-expanded") === "true";
        mobileBtn.setAttribute("aria-expanded", String(!open));
        drawer.hidden = open;
      });
    }
  }

  function initShareButtons() {
    document.querySelectorAll("[data-cr-share], #cr-share-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const shareData = { title: document.title, text: document.title, url: window.location.href };
        if (navigator.share) {
          try { await navigator.share(shareData); return; } catch (_) {}
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Link copied!");
        }
      });
    });
  }

  function initConvRankPopups() {
    const openBtn = document.getElementById("cr-love-app-btn");
    const modal = document.getElementById("cr-love-modal");
    if (!openBtn || !modal) return;
    openBtn.addEventListener("click", () => { modal.hidden = false; });
    modal.querySelectorAll("[data-cr-close-modal]").forEach((el) => {
      el.addEventListener("click", () => { modal.hidden = true; });
    });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
  }

  function initGlobalSearch() {
    const input = document.getElementById("cr-global-search");
    const box = document.getElementById("cr-search-results");
    if (!input || !box) return;

    let items = null;
    let timer = null;

    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = input.value.trim().toLowerCase();
        if (q.length < 2) { box.hidden = true; box.innerHTML = ""; return; }
        if (!items) {
          try {
            const res = await fetch("/shared/search-index.json");
            const data = await res.json();
            items = Array.isArray(data) ? data : (data.items || []);
          } catch (_) { items = []; }
        }
        const matches = items.filter((i) => (i.title || "").toLowerCase().includes(q)).slice(0, 8);
        box.innerHTML = "";
        if (matches.length) {
          matches.forEach((m) => {
            const a = document.createElement("a");
            a.href = m.url;
            a.textContent = m.title;
            box.appendChild(a);
          });
        } else {
          const a = document.createElement("a");
          a.href = "/all-tools-directory";
          a.textContent = "No matches - browse all tools";
          box.appendChild(a);
        }
        box.hidden = false;
      }, 180);
    });
  }


  function initMonetagBar() {
    if (window.location.search.indexOf("unlocked=1") !== -1) return;
    let bar = document.getElementById("cr-monetag-bar");
    if (!bar) {
      bar = document.createElement("aside");
      bar.id = "cr-monetag-bar";
      bar.className = "cr-monetag-bar";
      bar.setAttribute("data-shell-slot", "ad-bar");
      bar.setAttribute("aria-label", "Sponsored Partner");

      const badge = document.createElement("span");
      badge.className = "cr-sponsored-badge";
      badge.textContent = "Sponsored";

      const link = document.createElement("a");
      link.className = "cr-monetag-link";
      link.href = "https://monetag.com/?ref_id=vnym";
      link.target = "_blank";
      link.rel = "nofollow sponsored noopener noreferrer";
      link.textContent = "Monetag Publisher Network — Monetize Global Web & App Traffic";

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "cr-monetag-close";
      closeBtn.setAttribute("aria-label", "Dismiss sponsor bar");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => {
        bar.hidden = true;
        document.body.classList.remove("cr-has-ad-bar");
      });

      bar.appendChild(badge);
      bar.appendChild(link);
      bar.appendChild(closeBtn);
      document.body.appendChild(bar);
    }
    document.body.classList.add("cr-has-ad-bar");
  }


  function initBreadcrumbs() {
    document.querySelectorAll('nav, div, ol, ul, p').forEach((el) => {
      if (el.closest('#site-header, #site-footer, header, footer')) return;
      const firstLink = el.querySelector('a[href="/"], a[href="https://www.convrank.com/"]');
      if (!firstLink || firstLink.textContent.trim() !== 'Home') return;
      if (el.querySelectorAll('a').length < 2 || el.textContent.length > 260) return;
      el.classList.add('cr-breadcrumb-bar');
      el.childNodes.forEach((node) => {
        if (node.nodeType === 3 && node.textContent.trim() === '/') {
          const sep = document.createElement('span');
          sep.className = 'cr-bc-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '/';
          el.replaceChild(sep, node);
        }
      });
    });
  }

  async function initShell() {
    await Promise.all([
      mountPartial("site-header", "/shared/header.html"),
      mountPartial("site-footer", "/shared/footer.html")
    ]);
    initThemeToggle();
    initDropdownsAndDrawer();
    initShareButtons();
    initConvRankPopups();
    initGlobalSearch();
    initBreadcrumbs();
    initMonetagBar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShell);
  } else {
    initShell();
  }
})();

/* CR_BREADCRUMB_FALLBACK_V1 */
(function () {
  if (document.getElementById("cr-breadcrumb") || document.querySelector('nav[aria-label="Breadcrumb"]')) return;
  const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
  let items = [];
  for (const s of scripts) {
    try {
      const data = JSON.parse(s.textContent || "{}");
      const graph = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
      const bc = graph.find((n) => n && n["@type"] === "BreadcrumbList" && Array.isArray(n.itemListElement));
      if (bc) { items = bc.itemListElement; break; }
    } catch (_) {}
  }
  if (!items.length) return;
  const nav = document.createElement("nav");
  nav.id = "cr-breadcrumb";
  nav.setAttribute("aria-label", "Breadcrumb");
  nav.style.cssText = "max-width:1160px;margin:0.75rem auto 0;padding:0 1rem;font-size:0.84rem;color:var(--muted,#94A3B8);display:flex;flex-wrap:wrap;gap:0.35rem;";
  items.slice().sort((a, b) => (a.position || 0) - (b.position || 0)).forEach((item, idx) => {
    if (idx > 0) {
      const sep = document.createElement("span");
      sep.textContent = "\u203A";
      nav.appendChild(sep);
    }
    const isLast = idx === items.length - 1;
    if (isLast || !item.item) {
      const span = document.createElement("span");
      span.setAttribute("aria-current", "page");
      span.textContent = item.name || "Page";
      nav.appendChild(span);
    } else {
      const a = document.createElement("a");
      a.href = item.item;
      a.textContent = item.name || "Link";
      nav.appendChild(a);
    }
  });
  const target = document.querySelector("main") || document.body.firstElementChild;
  if (target && target.parentNode) target.parentNode.insertBefore(nav, target);
})();
