// src/index.js - Cloudflare Worker gateway for /api/agents/*

const DEFAULT_ALLOWED_ORIGINS = [
  "https://www.convrank.com",
  "https://convrank.com",
  "https://convrank-site.pages.dev",
  "https://sites.google.com",
  "https://n-script.googleusercontent.com",
];

const AGENT_MANIFEST = {
  version: "2026-12-29",
  agents: {
    "layout-fix": {
      script: "/src/agents/layout-fix.js",
      description: "DOM layout and iframe height auto-fix",
      modes: ["runtime", "ci"],
    },
    "sitemap-orphans": {
      script: "/scripts/audit_sitemap_orphans.py",
      description: "Sitemap vs. crawl orphan diff",
      modes: ["ci"],
    },
    "compliance-audit": {
      script: "/scripts/seo_agent_audit.py",
      description: "On-page and compliance checks",
      modes: ["ci"],
    },
  },
};

function getAllowedOrigins(env) {
  if (!env || !env.ALLOWED_ORIGINS) {
    return new Set(DEFAULT_ALLOWED_ORIGINS);
  }
  const parsed = String(env.ALLOWED_ORIGINS)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set(parsed.length ? parsed : DEFAULT_ALLOWED_ORIGINS);
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = getAllowedOrigins(env);
  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  if (allowed.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function jsonResponse(data, status, request, env, cacheControl) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      ...getCorsHeaders(request, env),
    },
  });
}

async function handleAgentsRoute(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/agents\/?/, "").replace(/\/+$/, "");

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: getCorsHeaders(request, env),
    });
  }

  if (request.method !== "GET") {
    return jsonResponse(
      { error: "Method not allowed" },
      405,
      request,
      env,
      "no-store"
    );
  }

  if (path === "" || path === "manifest") {
    return jsonResponse(
      AGENT_MANIFEST,
      200,
      request,
      env,
      "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
    );
  }

  const [agentName, subPath] = path.split("/");
  const agent = AGENT_MANIFEST.agents[agentName];

  if (!agent) {
    return jsonResponse(
      { error: "Unknown agent", agent: agentName },
      404,
      request,
      env,
      "no-store"
    );
  }

  if (subPath === "config") {
    return jsonResponse(
      { name: agentName, ...agent },
      200,
      request,
      env,
      "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
    );
  }

  if (subPath === "script" && agent.script.endsWith(".js")) {
    const cache = caches.default;
    const cacheKey = new Request(
      `${url.origin}/__agent_cache/${agentName}/${AGENT_MANIFEST.version}.js`,
      { method: "GET" }
    );

    const cached = await cache.match(cacheKey);
    if (cached) {
      const headers = new Headers(cached.headers);
      const cors = getCorsHeaders(request, env);
      Object.entries(cors).forEach(([k, v]) => headers.set(k, v));
      return new Response(cached.body, { status: cached.status, headers });
    }

    if (!env.ASSETS) {
      return jsonResponse(
        { error: "ASSETS binding missing" },
        500,
        request,
        env,
        "no-store"
      );
    }

    const assetUrl = new URL(agent.script, url.origin);
    const assetResp = await env.ASSETS.fetch(assetUrl.toString());
    if (!assetResp.ok) {
      return jsonResponse(
        { error: "Agent script not found", script: agent.script },
        404,
        request,
        env,
        "no-store"
      );
    }

    const scriptHeaders = new Headers({
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=8600, stale-while-revalidate=604800",
      "X-Agent-Version": AGENT_MANIFEST.version,
      ...getCorsHeaders(request, env),
    });

    const responseToCache = new Response(assetResp.body, {
      status: 200,
      headers: scriptHeaders,
    });

    ctx.waitUntil(cache.put(cacheKey, responseToCache.clone()));
    return responseToCache;
  }

  return jsonResponse(
    { error: "Unsupported agent endpoint", path },
    400,
    request,
    env,
    "no-store"
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/agents")) {
      return handleAgentsRoute(request, env, ctx);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};