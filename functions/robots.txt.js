"// Cloudflare Pages Function: /functions/robots.txt.js
export async function onRequestGet(context) {
  const origin = new URL(context.request.url).origin;
  const body = [
    `# ConvRank Dynamic robots.txt`,
    `User-agent: *`,
    `Allow: /`,
    `Disallow: /partials/`,
    `Disallow: /404.html`,
    `Disallow: /nav-config.json`,
    `Disallow: /search-index.json`,
    ``,
    `# Search & AI Discovery Crawlers`,
    `User-agent: Googlebot`,
    `Allow: /`,
    `User-agent: Bingbot`,
    `Allow: /`,
    `User-agent: OAI-SearchBot`,
    `Allow: /`,
    `User-agent: GPTBot`,
    `Allow: /`,
    `User-agent: ChatGPT-User`,
    `Allow: /`,
    `User-agent: PerplexityBot`,
    `Allow: /`,
    `User-agent: ClaudeBot`,
    `Allow: /`,
    `User-agent: Claude-SearchBot`,
    `Allow: /`,
    ``,
    `Sitemap: ${origin}/sitemap.xml`,
    `# AI Discovery Index: ${origin}/llms.txt`
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}"
