(function () {
  "use strict";

  const HUBS = [
    {
      id: "cr-v2-hub-seo",
      label: "SEO & GEO Software",
      hubUrl: "/seo-software-hub.html",
      items: [
        ["All Tools Directory", "/all-tools-directory.html"],
        ["AI Crawler & Citation Check", "/ai-search-crawler-robots-txt-directives-auditor.html"],
        ["GSC Query Regex Filter Studio", "/gsc-query-regex-filter-studio.html"],
        ["Screaming Frog Regex Studio", "/screaming-frog-regex-studio.html"],
        ["JSON-LD Schema Generator", "/json-ld-schema-generator-live-validator.html"]
      ]
    },
    {
      id: "cr-v2-hub-igaming",
      label: "iGaming Compliance & Audits",
      hubUrl: "/igaming-compliance-hub.html",
      items: [
        ["iGaming Hub", "/igaming-hub.html"],
        ["Regional Rules Guide", "/responsible-gaming-regional-rules.html"],
        ["Affiliate Bonus ROI Calculator", "/affiliate-bonus-value-wagering-roi-calculator.html"],
        ["iGaming GEO Visibility Studio", "/igaming-geo-visibility-regional-compliance-studio.html"]
      ]
    },
    {
      id: "cr-v2-hub-business",
      label: "Business Finance & Analytics",
      hubUrl: "/business-finance-hub.html",
      items: [
        ["Business Hub", "/business-hub.html"],
        ["Analytics Tools Hub", "/analytics-tools-hub.html"],
        ["Compare SaaS Alternatives", "/compare-saas-alternatives.html"],
        ["Standalone Edition", "/pricing-offline-bundle-tiers.html"]
      ]
    }
  ];

  const SOCIAL_LINKS = [
    [
      "Facebook",
      "https://www.facebook.com/convrank",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z"/></svg>'
    ],
    [
      "X",
      "https://x.com/ConvRank",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 4H21l-4.6 5.3L21.8 20h-4.3l-3.4-4.5L10.2 20H8.1l4.9-5.6L2.2 4h4.4l3.1 4.1L13.3 4h5.6zm-.8 14.3h1.2L6.9 5.6H5.6l12.5 12.7z"/></svg>'
    ],
    [
      "LinkedIn",
      "https://www.linkedin.com/company/convrank/",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.9 8.6H3.8V20h3.1V8.6zM5.3 4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13.5c0-3.3-1.8-4.9-4.1-4.9-1.9 0-2.7 1-3.2 1.8V8.6H9.8V20h3.1v-6.1c0-1.6.3-3.1 2.2-3.1s1.9 1.8 1.9 3.2V20h3.1l.1-6.5z"/></svg>'
    ],
    [
      "Telegram",
      "https://t.me/convrank",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.2 4.6 3.5 11.4c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 10.5-6.6c.5-.3.9-.1.6.2l-8.5 7.7-.3 4.6c.5 0 .7-.2 1-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.2-.5-1.8-1.7-1.4z"/></svg>'
    ]
  ];

  const CORE_LINKS = [
    ["Home Directory", "/"],
    ["All Tools Directory", "/all-tools-directory.html"],
    ["Services", "/services.html"],
    ["About ConvRank", "/about-convrank.html"],
    ["Contact Support", "/contact-support.html"]
  ];

  const LEGAL_LINKS = [
    ["Privacy Policy", "/privacy-policy.html"],
    ["Terms of Service", "/terms-of-service.html"],
    ["Disclaimer & Compliance", "/disclaimer-compliance-notice.html"],
    ["Client-Side Security", "/security-client-side-architecture.html"],
    ["Methodology Verification", "/methodology-verification.html"]
  ];

  function renderHeader(target) {
    const navHtml = HUBS.map((hub) => {
      const links = hub.items
        .map(([label, href]) => '<a href="' + href + '">' + label + "</a>")
        .join("");
      return (
        '<div class="cr-v2-nav-item">' +
          '<button class="cr-v2-trigger" type="button" aria-expanded="false" aria-controls="' + hub.id + '">' +
            '<span>' + hub.label + '</span><span aria-hidden="true">v</span>' +
          '</button>' +
          '<div class="cr-v2-menu" id="' + hub.id + '" hidden>' +
            '<a class="cr-v2-menu-hub" href="' + hub.hubUrl + '">Open ' + hub.label + ' Hub</a>' +
            links +
          '</div>' +
        '</div>'
      );
    }).join("");

    const drawerLinks = HUBS.map((h) => '<a href="' + h.hubUrl + '">' + h.label + '</a>').join("") +
      '<a href="/pricing-offline-bundle-tiers.html">Standalone Edition</a>' +
      '<a href="/contact-support.html">Contact Support</a>';

    target.className = "cr-v2-header";
    target.setAttribute("role", "banner");
    target.innerHTML =
      '<a class="cr-v2-skip" href="#main-content">Skip to main content</a>' +
      '<div class="cr-v2-header-top">' +
        '<a class="cr-v2-brand" href="/" aria-label="ConvRank Home">' +
          '<img src="/shared/convrank-logo.jpg" alt="ConvRank" width="72" height="72">' +
          '<span>Conv<em>Rank</em></span>' +
        '</a>' +
        '<div class="cr-v2-actions">' +
          '<input class="cr-v2-search" id="cr-v2-search" type="search" placeholder="Search tools..." autocomplete="off">' +
          '<div class="cr-v2-social" aria-label="Follow ConvRank">' + SOCIAL_LINKS.map(([label, href, glyph]) => '<a href="' + href + '" target="_blank" rel="noopener noreferrer" aria-label="' + label + '" title="' + label + '">' + glyph + '</a>').join("") + '</div>' + 
          '<button class="cr-v2-btn cr-v2-share-btn" id="cr-v2-share" type="button" aria-label="Share this page" data-state="idle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg><span class="cr-v2-share-label">Share</span></button>' +
          '<a class="cr-v2-cta" href="/contact-support.html">Contact Us</a>' +
          '<button class="cr-v2-btn cr-v2-mobile-toggle" id="cr-v2-menu-btn" type="button" aria-expanded="false" aria-controls="cr-v2-drawer">Menu</button>' +
        '</div>' +
      '</div>' +
      '<nav class="cr-v2-nav" aria-label="Primary Categories">' + navHtml + '</nav>' +
      '<div class="cr-v2-drawer" id="cr-v2-drawer" hidden>' + drawerLinks + '</div>';

    const triggers = target.querySelectorAll(".cr-v2-trigger");
    triggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const panelId = btn.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        const nextOpen = btn.getAttribute("aria-expanded") !== "true";
        triggers.forEach((other) => {
          other.setAttribute("aria-expanded", "false");
          const oid = other.getAttribute("aria-controls");
          const op = oid ? document.getElementById(oid) : null;
          if (op) op.hidden = true;
        });
        btn.setAttribute("aria-expanded", String(nextOpen));
        if (panel) panel.hidden = !nextOpen;
      });
    });

    document.addEventListener("click", (e) => {
      if (!target.contains(e.target)) {
        triggers.forEach((btn) => {
          btn.setAttribute("aria-expanded", "false");
          const oid = btn.getAttribute("aria-controls");
          const op = oid ? document.getElementById(oid) : null;
          if (op) op.hidden = true;
        });
      }
    });

    const menuBtn = target.querySelector("#cr-v2-menu-btn");
    const drawer = target.querySelector("#cr-v2-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.hidden;
        drawer.hidden = !open;
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    const searchInput = target.querySelector("#cr-v2-search");
    if (searchInput) {
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const q = encodeURIComponent(searchInput.value.trim());
          window.location.href = q ? "/all-tools-directory.html?q=" + q : "/all-tools-directory.html";
        }
      });
    }

    const shareBtn = target.querySelector("#cr-v2-share");
    if (shareBtn) {
      const labelEl = shareBtn.querySelector(".cr-v2-share-label");
      const setShareState = (state, text) => {
        shareBtn.setAttribute("data-state", state);
        if (labelEl) labelEl.textContent = text;
        clearTimeout(shareBtn._crTimer);
        shareBtn._crTimer = setTimeout(() => {
          shareBtn.setAttribute("data-state", "idle");
          if (labelEl) labelEl.textContent = "Share";
        }, 1800);
      };

      shareBtn.addEventListener("click", async () => {
        const shareData = {
          title: document.title || "ConvRank",
          text: "Check out this ConvRank tool: " + (document.title || "ConvRank"),
          url: window.location.href
        };

        if (typeof navigator.share === "function") {
          try {
            await navigator.share(shareData);
            setShareState("shared", "Shared");
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareData.url);
            setShareState("copied", "Copied");
          }
        } catch (_) {}
      });
    }
  }

  function renderList(items) {
    return items.map(([label, href]) => '<li><a href="' + href + '">' + label + '</a></li>').join("");
  }

  function renderFooter(target) {
    const hubItems = HUBS.map((h) => [h.label, h.hubUrl]);
    target.className = "cr-v2-footer";
    target.setAttribute("role", "contentinfo");
    target.innerHTML =
      '<div class="cr-v2-footer-grid">' +
        '<div class="cr-v2-footer-col">' +
          '<a class="cr-v2-footer-brand" href="/"><img src="/convrank-logo.svg" alt="ConvRank" width="64" height="64"><span>ConvRank</span></a>' +
          '<p>Zero-PII client-side browser utilities for SEO, GEO, regulated iGaming compliance, and business workflows.</p>' +
        '</div>' +
        '<div class="cr-v2-footer-col"><h3>Main Categories</h3><ul>' + renderList(hubItems) + '</ul></div>' +
        '<div class="cr-v2-footer-col"><h3>Core Pages</h3><ul>' + renderList(CORE_LINKS) + '</ul></div>' +
        '<div class="cr-v2-footer-col"><h3>Legal &amp; Compliance</h3><ul>' + renderList(LEGAL_LINKS) + '</ul></div>' +
      '</div>' +
      '<div class="cr-v2-footer-bottom">' +
        '<span>2026 ConvRank. Built by <a href="https://www.linkedin.com/in/sebugero/" target="_blank" rel="noopener noreferrer">Carlo G. Sebugero</a>.</span>' +
        '<span>Client-side execution. No server PII storage.</span>' +
      '</div>';
  }

  function mount() {
    const hdr = document.getElementById("site-header");
    const ftr = document.getElementById("site-footer");
    if (hdr) renderHeader(hdr);
    if (ftr) renderFooter(ftr);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
