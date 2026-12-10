(function () {
  "use strict";

  async function hydrateShellPartials() {
    const headerMount = document.getElementById("site-header");
    const footerMount = document.getElementById("site-footer");

    if (headerMount && !headerMount.innerHTML.trim()) {
      try {
        const res = await fetch("/partials/header.html");
        if (res.ok) headerMount.innerHTML = await res.text();
      } catch (_) {}
    }

    if (footerMount && !footerMount.innerHTML.trim()) {
      try {
        const res = await fetch("/partials/footer.html");
        if (res.ok) footerMount.innerHTML = await res.text();
      } catch (_) {}
    }

    initNavigationAndSearch();
  }

  async function initNavigationAndSearch() {
    // Hydrate Mega-Menu dropdowns from /nav-config.json
    try {
      const navRes = await fetch("/nav-config.json");
      if (navRes.ok) {
        const navData = await navRes.json();
        const menuList = document.getElementById("cr-mega-menu-list");
        if (menuList && Array.isArray(navData.categories)) {
          menuList.innerHTML = navData.categories.map(function (cat) {
            const subItems = (cat.featured || []).map(function (item) {
              return '<a href="' + item.url + '">' + item.title + '</a>';
            }).join("");
            return '<li class="cr-nav-item"><a href="' + cat.url + '">' + cat.name + '</a>' +
              (subItems ? '<div class="cr-mega-panel">' + subItems + '</div>' : '') + '</li>';
          }).join("");
        }
      }
    } catch (_) {}

    // Hydrate Live Search from /search-index.json
    let searchIndex = [];
    try {
      const idxRes = await fetch("/search-index.json");
      if (idxRes.ok) searchIndex = await idxRes.json();
    } catch (_) {}

    const searchInput = document.getElementById("cr-global-search");
    const searchDropdown = document.getElementById("cr-search-results");

    if (searchInput && searchDropdown) {
      searchInput.addEventListener("input", function () {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          searchDropdown.hidden = true;
          searchDropdown.innerHTML = "";
          return;
        }
        const matches = searchIndex.filter(function (entry) {
          return (entry.title + " " + entry.category + " " + (entry.keywords || "")).toLowerCase().includes(q);
        }).slice(0, 8);

        if (!matches.length) {
          searchDropdown.innerHTML = '<div class="cr-search-hit"><span class="cr-search-hit-meta">No matching tools found.</span></div>';
        } else {
          searchDropdown.innerHTML = matches.map(function (m) {
            return '<a class="cr-search-hit" href="' + m.url + '">' +
              '<span class="cr-search-hit-title">' + m.title + '</span>' +
              '<span class="cr-search-hit-meta">' + m.category + ' &bull; ' + (m.status || 'Live') + '</span>' +
              '</a>';
          }).join("");
        }
        searchDropdown.hidden = false;
      });

      document.addEventListener("click", function (e) {
        if (!searchInput.contains(e.target) && !searchDropdown.contains(e.target)) {
          searchDropdown.hidden = true;
        }
      });
    }
  }

  // Featured Live Tools Filter Bar
  function initDirectoryFilters() {
    const buttons = document.querySelectorAll(".cr-filter-btn");
    const cards = document.querySelectorAll("#live-tools-grid .cr-tool-card");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        const filter = btn.getAttribute("data-filter");
        cards.forEach(function (card) {
          card.hidden = filter !== "all" && card.getAttribute("data-group") !== filter;
        });
      });
    });
  }

  // Monetag Pro License Check
  function applyLicenseState() {
    try {
      if (localStorage.getItem("convrank_pro_unlocked") === "true") {
        document.body.setAttribute("data-tier", "pro");
      }
    } catch (_) {}
  }

  // Anti-Copy & DevTools Protection (Preserving inputs and 1-click copy buttons)
  function initCodeProtection() {
    document.addEventListener("contextmenu", function (e) {
      if (e.target.closest("input, textarea, select")) return;
      e.preventDefault();
    });

    document.addEventListener("keydown", function (e) {
      const key = e.key.toUpperCase();
      const ctrlOrCmd = e.ctrlKey || e.metaKey;
      if (
        key === "F12" ||
        (ctrlOrCmd && e.shiftKey && (key === "I" || key === "J" || key === "C")) ||
        (ctrlOrCmd && key === "U")
      ) {
        e.preventDefault();
      }
    });

    document.addEventListener("copy", function (e) {
      const active = document.activeElement;
      const isInput = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA");
      const isCopyBtn = e.target && e.target.closest("[data-copy-btn]");
      if (!isInput && !isCopyBtn) {
        e.preventDefault();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLicenseState();
    hydrateShellPartials();
    initDirectoryFilters();
    initCodeProtection();
  });
})();