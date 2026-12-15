<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ConvRank Shared Layout Loader &amp; Search Controller (/shared/layout-loader.js)</title>
  <meta name="description" content="Client-side JS controller that fetches /shared/header.html into #site-header and /shared/footer.html into #site-footer, manages dropdowns, mobile drawer, theme persistence, share popover, and instant search against /shared/search-index.json." />
  <link rel="canonical" href="https://www.convrank.com/shared-layout-js.html" />
  <link rel="stylesheet" href="/shared/layout.css" />
  <script src="/shared/layout-loader.js" defer></script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZXFHNFLN9X"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-ZXFHNFLN9X', { anonymize_ip: true });
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.convrank.com/#website",
        "name": "ConvRank",
        "url": "https://www.convrank.com/",
        "sameAs": [
          "https://www.facebook.com/convrank",
          "https://www.linkedin.com/company/convrank/",
          "https://t.me/convrank",
          "https://x.com/ConvRank"
        ]
      },
      {
        "@type": "WebPage",
        "@id": "https://www.convrank.com/shared-layout-js.html#webpage",
        "url": "https://www.convrank.com/shared-layout-js.html",
        "name": "ConvRank Shared Layout Loader & Search Controller (/shared/layout-loader.js)",
        "isPartOf": { "@id": "https://www.convrank.com/#website" },
        "description": "Client-side JS controller that fetches /shared/header.html into #site-header and /shared/footer.html into #site-footer, manages dropdowns, mobile drawer, theme persistence, share popover, and instant search against /shared/search-index.json."
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://www.convrank.com/shared-layout-js.html#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.convrank.com/" },
          { "@type": "ListItem", "position": 2, "name": "Shared Partial", "item": "https://www.convrank.com/all-tools-directory.html" },
          { "@type": "ListItem", "position": 3, "name": "Shared Layout Loader & Search Controller", "item": "https://www.convrank.com/shared-layout-js.html" }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": "https://www.convrank.com/shared-layout-js.html#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How does /shared/layout-loader.js mount header and footer partials without nesting?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The loader fetches /shared/header.html and /shared/footer.html, replaces any existing #site-header or #site-footer element via outerHTML swap so no nested header or footer tags ever form, and removes legacy #cr-shell-styles once /shared/layout.css is active."
            }
          },
          {
            "@type": "Question",
            "name": "How does instant search work against /shared/search-index.json?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "When a user types into #cr-global-search, /shared/layout-loader.js filters pre-fetched entries from /shared/search-index.json on the client with zero PII collection, returning matching tools and pages immediately with /nav-config.json fallback support."
            }
          }
        ]
      }
    ]
  }
  </script>
  <style>
    :root {
      --bg: #0F172A;
      --surface: #1E293B;
      --card: #182234;
      --border: #334155;
      --blue: #38BDF8;
      --cta: #2563EB;
      --cta-hover: #1D4ED8;
      --text: #F8FAFC;
      --muted: #94A3B8;
      --success: #10B981;
      --radius: 12px;
    }

    html[data-theme="light"] {
      --bg: #F8FAFC;
      --surface: #FFFFFF;
      --card: #F1F5F9;
      --border: #CBD5E1;
      --blue: #0284C7;
      --cta: #2563EB;
      --cta-hover: #1D4ED8;
      --text: #0F172A;
      --muted: #475569;
      --success: #059669;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100vw;
      overflow-x: hidden;
      background-color: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.6;
    }

    a {
      color: var(--blue);
      text-decoration: none;
    }

    a:hover, a:focus-visible {
      text-decoration: underline;
      outline: 2px solid var(--blue);
      outline-offset: 2px;
    }

    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 2px solid var(--blue);
      outline-offset: 2px;
    }

    #site-header, #site-footer {
      min-height: 64px;
      width: 100%;
    }

    #cr-monetag-bar {
      min-height: 52px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 16px;
      background: var(--card);
      border-bottom: 1px solid var(--border);
      font-size: 0.875rem;
      color: var(--muted);
    }

    #cr-breadcrumb {
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px 20px;
      font-size: 0.875rem;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    #web-app-shell {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px 20px 48px;
      width: 100%;
    }

    #app-header {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      margin-bottom: 24px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }

    .app-header-main {
      flex: 1 1 540px;
      min-width: 0;
    }

    .badge-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--blue);
    }

    h1 {
      margin: 0 0 12px;
      font-size: clamp(1.5rem, 3vw, 2.25rem);
      line-height: 1.2;
      color: var(--text);
    }

    .summary-box {
      background: var(--card);
      border-left: 4px solid var(--blue);
      padding: 14px 16px;
      border-radius: 0 8px 8px 0;
      margin: 0 0 16px;
      color: var(--text);
      font-size: 0.975rem;
    }

    .nav-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      min-width: 44px;
      padding: 10px 16px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }

    .btn:hover {
      background: var(--border);
      text-decoration: none;
    }

    .btn-primary {
      background: var(--cta);
      border-color: var(--cta);
      color: #FFFFFF;
    }

    .btn-primary:hover {
      background: var(--cta-hover);
      border-color: var(--cta-hover);
    }

    .header-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      position: relative;
    }

    .share-popover {
      position: absolute;
      top: 52px;
      right: 0;
      z-index: 40;
      width: 280px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      display: none;
    }

    .share-popover.is-open {
      display: block;
    }

    .share-popover-title {
      font-size: 0.85rem;
      font-weight: 700;
      margin: 0 0 10px;
      color: var(--text);
    }

    .share-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .share-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 8px;
      border-radius: 8px;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--text);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }

    .share-item:hover {
      border-color: var(--blue);
      text-decoration: none;
    }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 22px;
      margin-bottom: 24px;
    }

    h2 {
      margin: 0 0 14px;
      font-size: 1.35rem;
      color: var(--text);
    }

    h3 {
      margin: 18px 0 8px;
      font-size: 1.05rem;
      color: var(--blue);
    }

    .stepper {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }

    @media (max-width: 720px) {
      .stepper {
        grid-template-columns: 1fr;
      }
    }

    .step-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
    }

    .step-card.is-active {
      border-color: var(--blue);
    }

    .step-num {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--blue);
      display: block;
      margin-bottom: 2px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text);
    }

    input[type="text"], select {
      min-height: 44px;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      font-size: 0.925rem;
      width: 100%;
    }

    .hint-text {
      font-size: 0.8rem;
      color: var(--muted);
    }

    .error-msg {
      color: #F87171;
      font-size: 0.85rem;
      font-weight: 600;
      min-height: 20px;
      margin-top: 6px;
    }

    .output-box {
      position: relative;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      margin-top: 12px;
    }

    pre {
      margin: 0;
      overflow-x: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.84rem;
      line-height: 1.5;
      color: var(--text);
      white-space: pre-wrap;
      word-break: break-word;
    }

    .status-pill {
      display: inline-block;
      margin-top: 10px;
      font-size: 0.85rem;
      color: var(--success);
      font-weight: 600;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 0.9rem;
    }

    th, td {
      border: 1px solid var(--border);
      padding: 10px 12px;
      text-align: left;
    }

    th {
      background: var(--card);
      color: var(--text);
      font-weight: 700;
    }

    details {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 10px;
    }

    summary {
      cursor: pointer;
      font-weight: 700;
      min-height: 28px;
      display: flex;
      align-items: center;
      color: var(--text);
    }

    details p {
      margin: 10px 0 0;
      color: var(--muted);
    }

    #app-footer {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      margin-top: 24px;
    }

    .footer-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      margin-bottom: 14px;
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 44px;
      min-height: 44px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 600;
    }

    .icon-btn:hover {
      border-color: var(--blue);
      text-decoration: none;
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 0.875rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div id="site-header"></div>

  <div id="cr-monetag-bar" data-shell-slot="monetag">
    <span>Sponsored Partner Slot &mdash; <a href="https://monetag.com/?ref_id=vnym" rel="sponsored nofollow noopener noreferrer" target="_blank">Explore Monetag Partner Program</a> (FTC Disclosure: Sponsored affiliate link)</span>
  </div>

  <nav id="cr-breadcrumb" aria-label="Breadcrumb" data-shell-slot="breadcrumb">
    <a href="https://www.convrank.com/">Home</a>
    <span aria-hidden="true">&gt;</span>
    <a href="https://www.convrank.com/all-tools-directory.html">Shared Partial</a>
    <span aria-hidden="true">&gt;</span>
    <span aria-current="page">Shared Layout Loader &amp; Search Controller</span>
  </nav>

  <section id="web-app-shell" aria-label="Shared Layout Loader and Search Controller Specification">
    <header id="app-header">
      <div class="app-header-main">
        <div class="badge-row">
          <span class="badge">SHARED-LAYOUT-JS</span>
          <span class="badge">v2.1</span>
          <span class="badge">P0 - CRITICAL</span>
          <span class="badge">100% Free Core Partial</span>
        </div>
        <h1>Shared Layout Loader &amp; Search Controller (/shared/layout-loader.js)</h1>
        <p class="summary-box">
          Client-side JavaScript controller that fetches <code>/shared/header.html</code> into <code>#site-header</code> and <code>/shared/footer.html</code> into <code>#site-footer</code> via safe <code>outerHTML</code> replacement, cleans up legacy <code>#cr-shell-styles</code>, wires 16 subcategory dropdowns, mobile drawer, theme state, social share actions, and filters instant search results against <code>/shared/search-index.json</code>.
        </p>
        <div class="nav-actions">
          <a class="btn btn-primary" href="https://www.convrank.com/all-tools-directory.html">All Tools</a>
          <a class="btn" href="https://www.convrank.com/">Back to Shared Partial</a>
          <button type="button" class="btn" id="themeToggleBtn" aria-pressed="false">Switch to Light Theme</button>
        </div>
      </div>

      <div class="header-controls">
        <button type="button" class="btn" id="shareToggleBtn" aria-expanded="false" aria-controls="sharePopover" aria-label="Share this page">
          &#x1F4E4; Share
        </button>
        <div id="sharePopover" class="share-popover" role="region" aria-label="Share options">
          <p class="share-popover-title">Share Shared Layout Loader</p>
          <div class="share-grid">
            <button type="button" class="share-item" id="popoverCopyBtn">Copy Link</button>
            <a class="share-item" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a class="share-item" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a class="share-item" href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer">X</a>
            <a class="share-item" href="https://t.me/share/url?url=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a class="share-item" href="https://api.whatsapp.com/send?text=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
          <div id="shareFeedback" class="status-pill" aria-live="polite"></div>
        </div>
      </div>
    </header>

    <section class="panel" aria-labelledby="workflowHeading">
      <h2 id="workflowHeading">1-2-3 Guided Setup &amp; Manifest Inspector</h2>
      <div class="stepper" role="list">
        <div class="step-card is-active" id="stepCard1" role="listitem">
          <span class="step-num">Step 1 &bull; Input / Select</span>
          <strong>Configure Partial Paths &amp; Search Slot</strong>
        </div>
        <div class="step-card" id="stepCard2" role="listitem">
          <span class="step-num">Step 2 &bull; Run / Calculate</span>
          <strong>Validate &amp; Build Loader Manifest</strong>
        </div>
        <div class="step-card" id="stepCard3" role="listitem">
          <span class="step-num">Step 3 &bull; Review &amp; Export</span>
          <strong>Copy Snippet or Share Link</strong>
        </div>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="headerPathInput">Header Partial Path</label>
          <input type="text" id="headerPathInput" value="/shared/header.html" />
          <span class="hint-text">Must start with <code>/</code> (default: <code>/shared/header.html</code>)</span>
        </div>
        <div class="field">
          <label for="footerPathInput">Footer Partial Path</label>
          <input type="text" id="footerPathInput" value="/shared/footer.html" />
          <span class="hint-text">Must start with <code>/</code> (default: <code>/shared/footer.html</code>)</span>
        </div>
        <div class="field">
          <label for="searchIndexInput">Search Index Endpoint</label>
          <input type="text" id="searchIndexInput" value="/shared/search-index.json" />
          <span class="hint-text">Client-side search index with <code>/nav-config.json</code> fallback</span>
        </div>
        <div class="field">
          <label for="searchSlotSelect">Search Input Target ID</label>
          <select id="searchSlotSelect">
            <option value="#cr-global-search" selected>#cr-global-search</option>
            <option value="#site-search-input">#site-search-input</option>
            <option value="#nav-search-field">#nav-search-field</option>
          </select>
          <span class="hint-text">Zero-PII client-side filtering; excluded from <code>/sitemap.xml</code></span>
        </div>
      </div>

      <div class="nav-actions">
        <button type="button" class="btn" id="loadSampleBtn">Load Sample Data</button>
        <button type="button" class="btn btn-primary" id="runInspectBtn">Run Manifest Check</button>
        <button type="button" class="btn" id="copySnippetBtn">1-Click Copy Loader Config</button>
      </div>

      <div id="validationError" class="error-msg" role="alert" aria-live="assertive"></div>

      <div class="output-box">
        <pre id="manifestOutput">{
  "file_type": "shared_layout_js",
  "template_id": "SHARED-LAYOUT-JS",
  "path": "/shared/layout-loader.js",
  "github_location": "shared/layout-loader.js",
  "partials": ["/shared/header.html", "/shared/footer.html"],
  "search_index": "/shared/search-index.json",
  "search_selector": "#cr-global-search",
  "fallback_config": "/nav-config.json",
  "exclude_from_sitemap": true
}</pre>
        <div id="copyStatus" class="status-pill" aria-live="polite"></div>
      </div>
    </section>

    <article id="content-guide" class="panel">
      <h2>Architecture &amp; Layman's Guide for Shared Layout Loader</h2>
      <p>
        Think of <code>/shared/layout-loader.js</code> like a building manager who sets up the lobby signs and directory board every time someone walks in. Instead of pasting identical header and footer HTML into every page across 32 site pages and 167 web apps, each page mounts <code>&lt;div id="site-header"&gt;&lt;/div&gt;</code> and <code>&lt;div id="site-footer"&gt;&lt;/div&gt;</code> and loads <code>/shared/layout.css</code> plus <code>/shared/layout-loader.js</code> with <code>defer</code>.
      </p>

      <h3>Safe DOM Replacement &amp; Legacy Cleanup</h3>
      <p>
        When <code>/shared/layout-loader.js</code> fetches <code>/shared/header.html</code> and <code>/shared/footer.html</code>, it performs an <code>outerHTML</code> swap on existing <code>#site-header</code> and <code>#site-footer</code> elements. That prevents accidental nested <code>&lt;header&gt;</code> or <code>&lt;footer&gt;</code> tags and removes legacy <code>&lt;style id="cr-shell-styles"&gt;&lt;/style&gt;</code> blocks once <code>/shared/layout.css</code> takes over.
      </p>

      <h3>Navigation, Theme, Share &amp; Instant Search</h3>
      <p>
        Once the shared chrome mounts, the script wires all 16 subcategory dropdowns, the mobile drawer, Dark/Light theme persistence in <code>localStorage</code>, and the Web Share API or social share popover. Typing into <code>#cr-global-search</code> filters entries from <code>/shared/search-index.json</code> right in the browser with <code>/nav-config.json</code> fallback support and zero personal data collection. Because shared loader scripts are utility assets rather than standalone landing pages, they stay excluded from <code>/sitemap.xml</code>.
      </p>

      <h3>Plain-English Glossary (Official Terms Preserved)</h3>
      <table>
        <thead>
          <tr>
            <th>Official Term</th>
            <th>Plain-English Meaning &amp; Analogy</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>AdSense ads.txt</strong></td>
            <td>Public text file listing authorized ad sellers for your domain, like an official vendor ID badge at a front desk.</td>
          </tr>
          <tr>
            <td><strong>Page RPM / CPC</strong></td>
            <td>Estimated revenue per 1,000 page views (Page RPM) and average value per ad click (CPC).</td>
          </tr>
          <tr>
            <td><strong>CLS (Cumulative Layout Shift)</strong></td>
            <td>Visual stability score measuring unexpected page jumps—like a button shifting downward right before a tap.</td>
          </tr>
          <tr>
            <td><strong>CTR / Conversion Rate</strong></td>
            <td>Percentage of visitors who click a link or ad (CTR) versus percentage who complete a target action (Conversion Rate).</td>
          </tr>
          <tr>
            <td><strong>Canonical &amp; Schema</strong></td>
            <td>Canonical marks the preferred page URL; Schema supplies structured JSON-LD facts so search engines and AI systems read entities clearly.</td>
          </tr>
        </tbody>
      </table>

      <h3>Official Reference Documentation</h3>
      <ul>
        <li><a href="https://developers.google.com/search/docs" target="_blank" rel="noopener noreferrer">Google Search Central Documentation</a></li>
        <li><a href="https://developers.google.com/search/docs/essentials" target="_blank" rel="noopener noreferrer">Google Search Essentials</a></li>
        <li><a href="https://developers.cloudflare.com/pages/" target="_blank" rel="noopener noreferrer">Cloudflare Pages Documentation</a></li>
        <li><a href="https://www.w3.org/WAI/" target="_blank" rel="noopener noreferrer">W3C WAI Accessibility Guidelines</a></li>
        <li><a href="https://schema.org/" target="_blank" rel="noopener noreferrer">Schema.org Vocabulary</a></li>
        <li><a href="https://support.google.com/adsense/answer/48182" target="_blank" rel="noopener noreferrer">Google AdSense Program Policies</a></li>
        <li><a href="https://developers.google.com/tag-platform/security/guides/consent" target="_blank" rel="noopener noreferrer">Google Consent Mode v2 Guide</a></li>
      </ul>

      <h3>Frequently Asked Questions</h3>
      <details open>
        <summary>Why does /shared/layout-loader.js overwrite #site-header and #site-footer via outerHTML?</summary>
        <p>Using <code>outerHTML</code> replaces old placeholder or legacy wrapper markup cleanly so a <code>&lt;header&gt;</code> never sits nested inside another <code>&lt;header&gt;</code>, keeping semantic HTML valid and predictable across pages.</p>
      </details>
      <details>
        <summary>How does theme persistence work without causing a layout flash?</summary>
        <p>The page defaults to Dark Mode on first load and stores Light/Dark preference in <code>localStorage</code> inside safe <code>try/catch</code> blocks, while reserving fixed heights and clean box sizing to keep CLS well below 0.1.</p>
      </details>
      <details>
        <summary>Does instant search send queries to an external server or collect PII?</summary>
        <p>No. Search filters cached entries from <code>/shared/search-index.json</code> locally in the browser with zero personally identifiable information (PII) collected or transmitted.</p>
      </details>
    </article>

    <footer id="app-footer">
      <div class="footer-strip" aria-label="Social Sharing Strip">
        <button type="button" class="icon-btn" id="footerCopyLinkBtn">Copy Link</button>
        <a class="icon-btn" href="https://www.linkedin.com/company/convrank/" target="_blank" rel="noopener noreferrer" aria-label="ConvRank on LinkedIn">LinkedIn</a>
        <a class="icon-btn" href="https://www.facebook.com/convrank" target="_blank" rel="noopener noreferrer" aria-label="ConvRank on Facebook">Facebook</a>
        <a class="icon-btn" href="https://x.com/ConvRank" target="_blank" rel="noopener noreferrer" aria-label="ConvRank on X">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          <span>X</span>
        </a>
        <a class="icon-btn" href="https://t.me/convrank" target="_blank" rel="noopener noreferrer" aria-label="ConvRank on Telegram">Telegram</a>
        <a class="icon-btn" href="https://api.whatsapp.com/send?text=https%3A%2F%2Fwww.convrank.com%2Fshared-layout-js.html" target="_blank" rel="noopener noreferrer" aria-label="Share via WhatsApp">WhatsApp</a>
      </div>
      <div class="footer-links">
        <a href="https://www.convrank.com/all-tools-directory.html">More Apps</a>
        <a href="https://www.linkedin.com/in/sebugero/" target="_blank" rel="noopener noreferrer">Feedback (LinkedIn)</a>
        <a href="https://t.me/convrank" target="_blank" rel="noopener noreferrer">Support (Telegram)</a>
        <a href="https://www.facebook.com/convrank" target="_blank" rel="noopener noreferrer">Community (Facebook)</a>
        <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">Direct Chat (WhatsApp)</a>
      </div>
    </footer>
  </section>

  <div id="site-footer"></div>

  <script>
    (function () {
      "use strict";

      document.addEventListener("DOMContentLoaded", function () {
        var THEME_KEY = "cr_theme_mode";
        var htmlEl = document.documentElement;
        var themeToggleBtn = document.getElementById("themeToggleBtn");
        var shareToggleBtn = document.getElementById("shareToggleBtn");
        var sharePopover = document.getElementById("sharePopover");
        var popoverCopyBtn = document.getElementById("popoverCopyBtn");
        var footerCopyLinkBtn = document.getElementById("footerCopyLinkBtn");
        var shareFeedback = document.getElementById("shareFeedback");
        var copySnippetBtn = document.getElementById("copySnippetBtn");
        var copyStatus = document.getElementById("copyStatus");
        var loadSampleBtn = document.getElementById("loadSampleBtn");
        var runInspectBtn = document.getElementById("runInspectBtn");
        var headerPathInput = document.getElementById("headerPathInput");
        var footerPathInput = document.getElementById("footerPathInput");
        var searchIndexInput = document.getElementById("searchIndexInput");
        var searchSlotSelect = document.getElementById("searchSlotSelect");
        var manifestOutput = document.getElementById("manifestOutput");
        var validationError = document.getElementById("validationError");
        var stepCard1 = document.getElementById("stepCard1");
        var stepCard2 = document.getElementById("stepCard2");
        var stepCard3 = document.getElementById("stepCard3");

        function readStoredTheme() {
          try {
            var saved = window.localStorage.getItem(THEME_KEY);
            if (saved === "light" || saved === "dark") {
              return saved;
            }
          } catch (err) {
            return "dark";
          }
          return "dark";
        }

        function saveTheme(mode) {
          try {
            window.localStorage.setItem(THEME_KEY, mode);
          } catch (err) {
            return;
          }
        }

        function applyTheme(mode) {
          var nextMode = mode === "light" ? "light" : "dark";
          htmlEl.setAttribute("data-theme", nextMode);
          if (themeToggleBtn) {
            var isLight = nextMode === "light";
            themeToggleBtn.setAttribute("aria-pressed", String(isLight));
            themeToggleBtn.textContent = isLight ? "Switch to Dark Theme" : "Switch to Light Theme";
          }
        }

        applyTheme(readStoredTheme());

        if (themeToggleBtn) {
          themeToggleBtn.addEventListener("click", function () {
            var current = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
            var updated = current === "light" ? "dark" : "light";
            applyTheme(updated);
            saveTheme(updated);
          });
        }

        function setStepState(activeStep) {
          var cards = [stepCard1, stepCard2, stepCard3];
          for (var i = 0; i < cards.length; i++) {
            if (cards[i]) {
              if (i + 1 === activeStep) {
                cards[i].classList.add("is-active");
              } else {
                cards[i].classList.remove("is-active");
              }
            }
          }
        }

        function validateAndBuildManifest() {
          var hVal = headerPathInput ? headerPathInput.value.trim() : "/shared/header.html";
          var fVal = footerPathInput ? footerPathInput.value.trim() : "/shared/footer.html";
          var sVal = searchIndexInput ? searchIndexInput.value.trim() : "/shared/search-index.json";
          var selectorVal = searchSlotSelect ? searchSlotSelect.value : "#cr-global-search";

          if (!hVal || hVal.charAt(0) !== "/") {
            if (validationError) {
              validationError.textContent = "Please enter a root-relative path starting with '/' for the header partial (for example, /shared/header.html).";
            }
            return null;
          }
          if (!fVal || fVal.charAt(0) !== "/") {
            if (validationError) {
              validationError.textContent = "Please enter a root-relative path starting with '/' for the footer partial (for example, /shared/footer.html).";
            }
            return null;
          }
          if (!sVal || sVal.charAt(0) !== "/") {
            if (validationError) {
              validationError.textContent = "Please enter a root-relative path starting with '/' for the search index (for example, /shared/search-index.json).";
            }
            return null;
          }

          if (validationError) {
            validationError.textContent = "";
          }

          var payload = {
            file_type: "shared_layout_js",
            template_id: "SHARED-LAYOUT-JS",
            path: "/shared/layout-loader.js",
            github_location: "shared/layout-loader.js",
            partials: [hVal, fVal],
            search_index: sVal,
            search_selector: selectorVal,
            fallback_config: "/nav-config.json",
            exclude_from_sitemap: true
          };

          if (manifestOutput) {
            manifestOutput.textContent = JSON.stringify(payload, null, 2);
          }
          setStepState(2);
          return JSON.stringify(payload, null, 2);
        }

        function applyUrlParams() {
          try {
            var params = new URLSearchParams(window.location.search);
            if (params.get("header") && headerPathInput) {
              headerPathInput.value = params.get("header");
            }
            if (params.get("footer") && footerPathInput) {
              footerPathInput.value = params.get("footer");
            }
            if (params.get("index") && searchIndexInput) {
              searchIndexInput.value = params.get("index");
            }
            if (params.get("slot") && searchSlotSelect) {
              searchSlotSelect.value = params.get("slot");
            }
            if (window.location.hash && window.location.hash.indexOf("#config=") === 0) {
              var rawHash = decodeURIComponent(window.location.hash.slice(8));
              var parsed = JSON.parse(rawHash);
              if (parsed && typeof parsed === "object") {
                if (typeof parsed.header === "string" && headerPathInput) {
                  headerPathInput.value = parsed.header;
                }
                if (typeof parsed.footer === "string" && footerPathInput) {
                  footerPathInput.value = parsed.footer;
                }
                if (typeof parsed.search_index === "string" && searchIndexInput) {
                  searchIndexInput.value = parsed.search_index;
                }
              }
            }
          } catch (err) {
            return;
          }
        }

        function trackAiReferral() {
          try {
            var ref = document.referrer || "";
            var aiDomains = ["chatgpt.com", "perplexity.ai", "claude.ai", "copilot.microsoft.com", "gemini.google.com"];
            for (var i = 0; i < aiDomains.length; i++) {
              if (ref.toLowerCase().indexOf(aiDomains[i]) !== -1 && typeof window.gtag === "function") {
                window.gtag("event", "ai_referral_visit", {
                  ai_source: aiDomains[i],
                  page_path: window.location.pathname
                });
                break;
              }
            }
          } catch (err) {
            return;
          }
        }

        if (loadSampleBtn) {
          loadSampleBtn.addEventListener("click", function () {
            if (headerPathInput) headerPathInput.value = "/shared/header.html";
            if (footerPathInput) footerPathInput.value = "/shared/footer.html";
            if (searchIndexInput) searchIndexInput.value = "/shared/search-index.json";
            if (searchSlotSelect) searchSlotSelect.value = "#cr-global-search";
            validateAndBuildManifest();
            setStepState(1);
          });
        }

        if (runInspectBtn) {
          runInspectBtn.addEventListener("click", function () {
            validateAndBuildManifest();
          });
        }

        function copyText(text, targetStatusEl) {
          var pageUrl = window.location.href || "https://www.convrank.com/shared-layout-js.html";
          var valueToCopy = text || pageUrl;
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(valueToCopy).then(function () {
              if (targetStatusEl) {
                targetStatusEl.textContent = "Copied to clipboard.";
              }
              setStepState(3);
            }).catch(function () {
              if (targetStatusEl) {
                targetStatusEl.textContent = "Copy ready: " + valueToCopy;
              }
            });
          } else if (targetStatusEl) {
            targetStatusEl.textContent = "Copy ready: " + valueToCopy;
          }
        }

        if (copySnippetBtn) {
          copySnippetBtn.addEventListener("click", function () {
            var built = validateAndBuildManifest();
            copyText(built || (manifestOutput ? manifestOutput.textContent : ""), copyStatus);
          });
        }

        if (shareToggleBtn && sharePopover) {
          shareToggleBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            var expanded = shareToggleBtn.getAttribute("aria-expanded") === "true";
            shareToggleBtn.setAttribute("aria-expanded", String(!expanded));
            if (expanded) {
              sharePopover.classList.remove("is-open");
            } else {
              sharePopover.classList.add("is-open");
              if (navigator.share) {
                navigator.share({
                  title: document.title,
                  url: window.location.href || "https://www.convrank.com/shared-layout-js.html"
                }).catch(function () {
                  return;
                });
              }
            }
          });

          document.addEventListener("click", function (event) {
            if (!sharePopover.contains(event.target) && event.target !== shareToggleBtn) {
              sharePopover.classList.remove("is-open");
              shareToggleBtn.setAttribute("aria-expanded", "false");
            }
          });
        }

        if (popoverCopyBtn) {
          popoverCopyBtn.addEventListener("click", function () {
            copyText("https://www.convrank.com/shared-layout-js.html", shareFeedback);
          });
        }

        if (footerCopyLinkBtn) {
          footerCopyLinkBtn.addEventListener("click", function () {
            copyText("https://www.convrank.com/shared-layout-js.html", copyStatus);
          });
        }

        applyUrlParams();
        validateAndBuildManifest();
        setStepState(1);
        trackAiReferral();
      });
    })();
  </script>
</body>
</html>
