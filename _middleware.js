/**
 * ConvRank Edge Site-Shell Injector
 * Path: /functions/_middleware.js
 * Injects /partials/header.html into #site-header and /partials/footer.html into #site-footer
 * at the Cloudflare edge using HTMLRewriter for zero-CLS and non-JS crawler visibility.
 */

const BRAND_ASSETS = {
  horizontalLogoUrl: '/assets/convrank-logo.png',
  squareIconUrl: '/assets/convrank-icon.png',
};

/**
 * Rewrites #site-header or #site-footer with edge-fetched partial HTML.
 */
class PartialInjector {
  constructor(htmlContent) {
    this.htmlContent = htmlContent;
  }

  element(element) {
    if (this.htmlContent) {
      element.setInnerContent(this.htmlContent, { html: true });
      element.setAttribute('data-edge-hydrated', 'true');
    }
  }
}

/**
 * Ensures every HTML page <head> has the official square ConvRank favicon & apple-touch-icon
 * without touching unique per-page <title>, <meta description>, canonical, or JSON-LD.
 */
class HeadFaviconSync {
  constructor(iconUrl) {
    this.iconUrl = iconUrl;
    this.hasFavicon = false;
  }

  element(element) {
    // Track if a rel="icon" already exists; update its href if it's a placeholder
    if (element.tagName === 'link') {
      const rel = (element.getAttribute('rel') || '').toLowerCase();
      if (rel === 'icon' || rel === 'shortcut icon') {
        this.hasFavicon = true;
        element.setAttribute('href', this.iconUrl);
      }
    }
  }
}

class HeadAppendFavicon {
  constructor(iconUrl, state) {
    this.iconUrl = iconUrl;
    this.state = state;
  }

  element(element) {
    if (!this.state.hasFavicon) {
      element.append(
        `\n  <link rel="icon" type="image/png" href="${this.iconUrl}">` +
        `\n  <link rel="apple-touch-icon" href="${this.iconUrl}">`,
        { html: true }
      );
    }
  }
}

/**
 * Enforces official horizontal logo URL on brand logo <img> elements inside header/footer.
 */
class BrandLogoSync {
  constructor(logoUrl) {
    this.logoUrl = logoUrl;
  }

  element(element) {
    const alt = (element.getAttribute('alt') || '').toLowerCase();
    const cls = (element.getAttribute('class') || '').toLowerCase();
    if (
      element.hasAttribute('data-brand-logo') ||
      cls.includes('brand-logo') ||
      alt.includes('convrank')
    ) {
      element.setAttribute('src', this.logoUrl);
      if (!element.getAttribute('alt')) {
        element.setAttribute('alt', 'ConvRank');
      }
    }
  }
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);

  // 1. Pass through non-GET requests, static assets, API routes, /llms.txt, sitemap.xml, and /partials/
  if (
    request.method !== 'GET' ||
    url.pathname.startsWith('/partials/') ||
    url.pathname === '/llms.txt' ||
    url.pathname === '/sitemap.xml' ||
    url.pathname === '/robots.txt'
  ) {
    return next();
  }

  const response = await next();
  const contentType = response.headers.get('content-type') || '';

  // Only transform HTML documents
  if (!contentType.includes('text/html')) {
    return response;
  }

  try {
    // 2. Fetch header and footer partials via Cloudflare static assets binding (env.ASSETS) or origin fallback
    const fetchAsset = async (path) => {
      const assetUrl = new URL(path, url.origin).toString();
      const assetReq = new Request(assetUrl, {
        headers: { 'X-Internal-Partial-Fetch': '1' },
      });
      const res = env && env.ASSETS ? await env.ASSETS.fetch(assetReq) : await fetch(assetReq);
      if (!res || !res.ok) return '';
      return await res.text();
    };

    const [headerHtml, footerHtml] = await Promise.all([
      fetchAsset('/partials/header.html'),
      fetchAsset('/partials/footer.html'),
    ]);

    const faviconState = { hasFavicon: false };
    const headSync = new HeadFaviconSync(BRAND_ASSETS.squareIconUrl);
    // Share state reference
    headSync.hasFavicon = false;

    const rewriter = new HTMLRewriter()
      .on('head link[rel*="icon"]', {
        element(el) {
          faviconState.hasFavicon = true;
          el.setAttribute('href', BRAND_ASSETS.squareIconUrl);
        },
      })
      .on('head', new HeadAppendFavicon(BRAND_ASSETS.squareIconUrl, faviconState));

    if (headerHtml) {
      rewriter.on('#site-header', new PartialInjector(headerHtml));
    }
    if (footerHtml) {
      rewriter.on('#site-footer', new PartialInjector(footerHtml));
    }

    rewriter.on('#site-header img, #site-footer img', new BrandLogoSync(BRAND_ASSETS.horizontalLogoUrl));

    const transformed = rewriter.transform(response);

    // Ensure /partials/ are never indexed if accessed directly elsewhere
    return transformed;
  } catch (err) {
    // Fail open: return original HTML response so /site-shell.js can hydrate client-side
    return response;
  }
}