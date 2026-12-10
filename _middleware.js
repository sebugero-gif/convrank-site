// functions/_middleware.js
const DEFAULT_HORIZONTAL_LOGO = "/assets/convrank-logo-horizontal.jpg";
const DEFAULT_APP_ICON = "/assets/convrank-icon-square.jpg";

class PartialInjector {
  constructor(htmlContent, fallbackRole, horizontalLogoUrl) {
    this.htmlContent = htmlContent;
    this.fallbackRole = fallbackRole;
    this.horizontalLogoUrl = horizontalLogoUrl;
  }

  element(element) {
    if (this.htmlContent) {
      element.setInnerContent(this.htmlContent, { html: true });
    } else {
      element.setAttribute("data-shell-fallback", this.fallbackRole);
      element.setAttribute("data-horizontal-logo", this.horizontalLogoUrl);
    }
  }
}

class HeadIconInjector {
  constructor(appIconUrl) {
    this.appIconUrl = appIconUrl;
    this.hasIcon = false;
    this.hasAppleIcon = false;
  }

  element(element) {
    const rel = (element.getAttribute("rel") || "").toLowerCase();
    if (rel === "icon" || rel === "shortcut icon") {
      this.hasIcon = true;
      element.setAttribute("href", this.appIconUrl);
    } else if (rel === "apple-touch-icon") {
      this.hasAppleIcon = true;
      element.setAttribute("href", this.appIconUrl);
    }
  }

  // Note: HTMLRewriter runs element handlers in document order; inject missing links via a second handler if needed.
}

class MissingHeadIconsAppender {
  constructor(appIconUrl, tracker) {
    this.appIconUrl = appIconUrl;
    this.tracker = tracker;
  }

  element(element) {
    if (!this.tracker.hasIcon) {
      element.append(
        `<link rel="icon" href="${this.escapeAttr(this.appIconUrl)}" sizes="any">`,
        { html: true }
      );
    }
    if (!this.tracker.hasAppleIcon) {
      element.append(
        `<link rel="apple-touch-icon" href="${this.escapeAttr(this.appIconUrl)}">`,
        { html: true }
      );
    }
  }

  escapeAttr(val) {
    return String(val).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  }
}

class BodyClearanceHandler {
  element(element) {
    const existingStyle = element.getAttribute("style") || "";
    if (!/padding-bottom\s*:/i.test(existingStyle)) {
      const joined = existingStyle
        ? `${existingStyle.replace(/;?\s*$/, "; ")}padding-bottom: 68px;`
        : "padding-bottom: 68px;";
      element.setAttribute("style", joined);
    }
  }
}

async function fetchPartialText(request, path) {
  try {
    const url = new URL(path, request.url);
    // Avoid recursive middleware loops when fetching static partials
    const res = await fetch(url.toString(), {
      headers: { "X-ConvRank-Partial-Fetch": "1" },
    });
    if (!res.ok) return "";
    return await res.text();
  } catch (_) {
    return "";
  }
}

export async function onRequest(context) {
  const { request, next, env } = context;

  // Pass through partial fetches, non-GET/HEAD, and /partials/ assets directly
  const pathname = new URL(request.url).pathname;
  if (
    request.headers.get("X-ConvRank-Partial-Fetch") === "1" ||
    (request.method !== "GET" && request.method !== "HEAD") ||
    pathname.startsWith("/partials/")
  ) {
    return next();
  }

  const response = await next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/html")) {
    return response;
  }

  const horizontalLogoUrl =
    (env && env.CONVRANK_HORIZONTAL_LOGO_URL) || DEFAULT_HORIZONTAL_LOGO;
  const appIconUrl =
    (env && env.CONVRANK_APP_ICON_URL) || DEFAULT_APP_ICON;

  const [headerHtml, footerHtml] = await Promise.all([
    fetchPartialText(request, "/partials/header.html"),
    fetchPartialText(request, "/partials/footer.html"),
  ]);

  const iconTracker = new HeadIconInjector(appIconUrl);

  const rewriter = new HTMLRewriter()
    .on("link[rel]", iconTracker)
    .on("head", new MissingHeadIconsAppender(appIconUrl, iconTracker))
    .on("#site-header", new PartialInjector(headerHtml, "header", horizontalLogoUrl))
    .on("#site-footer", new PartialInjector(footerHtml, "footer", horizontalLogoUrl))
    .on("body", new BodyClearanceHandler());

  return rewriter.transform(response);
}