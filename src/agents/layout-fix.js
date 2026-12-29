// /src/agents/layout-fix.js - Runtime DOM layout and iframe height auto-fix
(function () {
  if (window.__convrankLayoutFixLoaded) return;
  window.__convrankLayoutFixLoaded = true;

  const ALLOWED_PARENT_ORIGINS = [
    "https://www.convrank.com",
    "https://convrank.com",
    "https://convrank-site.pages.dev",
    "https://sites.google.com",
  ];

  function getTargetOrigin() {
    if (document.referrer) {
      try {
        const refOrigin = new URL(document.referrer).origin;
        if (ALLOWED_PARENT_ORIGINS.includes(refOrigin)) {
          return refOrigin;
        }
      } catch (_) {
        // Ignore invalid referrer URLs
      }
    }
    return "*";
  }

  function normalizeEmbedLayout() {
    const isEmbedded = window.parent && window.parent !== window;
    if (!isEmbedded) return;

    document.documentElement.setAttribute("data-convrank-embed", "1");

    // Prevent double-padding or horizontal overflow inside /apps/ iframes
    if (document.body) {
      document.body.style.overflowX = "hidden";
      if (!document.body.style.margin) {
        document.body.style.margin = "0";
      }
    }

    // Ensure tabular numeric alignment for metric readouts
    const metrics = document.querySelectorAll("[data-metric], .tabular-nums");
    metrics.forEach((el) => {
      el.style.fontVariantNumeric = "tabular-nums";
    });
  }

  function emitResize() {
    if (!window.parent || window.parent === window) return;

    const height = Math.max(
      document.documentElement ? document.documentElement.scrollHeight : 0,
      document.body ? document.body.scrollHeight : 0
    );

    window.parent.postMessage(
      {
        type: "convrank:resize",
        height,
        source: "layout-fix",
      },
      getTargetOrigin()
    );
  }

  function init() {
    normalizeEmbedLayout();
    emitResize();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => emitResize());
      observer.observe(document.documentElement);
    }

    window.addEventListener("load", emitResize, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();