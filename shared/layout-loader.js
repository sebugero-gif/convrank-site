// /shared/layout-loader.js - Auto-connect ConvRank SEO agents on app load
(function () {
  const MANIFEST_URL = "/api/agents/manifest";
  const TIMEOUT_MS = 2500;
  const ALLOWED_THEMES = new Set(["slate", "graphite", "light"]);

  function applyTheme(theme) {
    const next = ALLOWED_THEMES.has(theme) ? theme : "slate";
    document.documentElement.setAttribute("data-theme", next);
    if (next === "slate") {
      document.documentElement.style.setProperty("--bg-default", "#0F172A");
    }
  }

  function fetchWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, {
      cache: "no-cache",
      credentials: "same-origin",
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));
  }

  function loadScript(src, version) {
    return new Promise((resolve, reject) => {
      const separator = src.includes("?") ? "&" : "?";
      const script = document.createElement("script");
      script.src = version ? `${src}${separator}v=${encodeURIComponent(version)}` : src;
      script.async = true;
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error(`Failed to load ${script.src}`));
      (document.head || document.documentElement).appendChild(script);
    });
  }

  function postIframeHeight() {
    if (window.parent && window.parent !== window) {
      const height = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      window.parent.postMessage({ type: "convrank:resize", height }, "*");
    }
  }

  async function initAgents() {
    const params = new URLSearchParams(window.location.search);
    applyTheme(params.get("theme") || document.documentElement.getAttribute("data-theme") || "slate");

    try {
      const res = await fetchWithTimeout(MANIFEST_URL, TIMEOUT_MS);
      if (!res.ok) return;

      const manifest = await res.json();
      const version = manifest.version || "";
      const agents = manifest.agents || {};

      const tasks = Object.entries(agents)
        .filter(([, cfg]) => Array.isArray(cfg.modes) && cfg.modes.includes("runtime"))
        .map(([name, cfg]) => {
          const scriptUrl = cfg.script && cfg.script.endsWith(".js")
            ? `/api/agents/${encodeURIComponent(name)}/script`
            : null;
          return scriptUrl ? loadScript(scriptUrl, version) : Promise.resolve();
        });

      await Promise.allSettled(tasks);
    } catch (_) {
      // Fail open so single-file, offline, or sandboxed embeds never stall
    } finally {
      postIframeHeight();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAgents, { once: true });
  } else {
    initAgents();
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (data && data.type === "convrank:theme") {
      applyTheme(data.theme);
    }
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => postIframeHeight());
    ro.observe(document.documentElement);
  }
})();