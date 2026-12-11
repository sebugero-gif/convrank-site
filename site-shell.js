(function(){
  var css = `:root{--bg:#0F172A;--surface:#1E293B;--card:#182234;--border:#334155;--blue:#38BDF8;--cta:#2563EB;--amber:#B45309;--text:#F8FAFC;--muted:#94A3B8;--header-h:64px;--ad-h:98px}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.cr-header{position:sticky;top:0;z-index:50;height:var(--header-h);background:rgba(15,23,42,.95);backdrop-filter:blur(8px);border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 16px}
.cr-nav{max-width:1360px;width:100%;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px}
.cr-brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:1.1rem;color:var(--text);white-space:nowrap;flex-shrink:0}
.cr-mega{display:flex;align-items:center;gap:4px;list-style:none}
.cr-cat-btn{background:transparent;border:0;color:var(--text);font-size:.82rem;padding:8px;border-radius:6px;cursor:pointer;white-space:nowrap}
.cr-cat-btn:hover,.cr-cat-btn[aria-expanded="true"]{background:var(--surface);color:var(--blue)}
.cr-dropdown{position:absolute;top:100%;left:0;right:0;background:var(--surface);border-bottom:1px solid var(--border);padding:16px 24px;display:none;z-index:55;box-shadow:0 12px 32px rgba(0,0,0,.45)}
.cr-dropdown.open{display:block}
.cr-search-wrap{position:relative;flex:1;max-width:200px;min-width:120px}
.cr-search{width:100%;background:var(--card);border:1px solid var(--border);color:var(--text);padding:8px 12px;border-radius:8px;font-size:.875rem;min-height:40px}
.cr-search:focus{outline:2px solid var(--blue);border-color:transparent}
.cr-search-results{position:absolute;top:105%;left:0;right:0;background:var(--surface);border:1px solid var(--border);border-radius:8px;max-height:320px;overflow-y:auto;display:none;z-index:60}
.cr-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
.cr-btn,.cr-hamburger{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer;padding:0 12px;font-size:.82rem;white-space:nowrap}
.cr-btn-cta{background:var(--cta);border-color:var(--cta);font-weight:600}
.cr-btn-beer{background:var(--amber);border-color:#F59E0B;color:#FFFFFF;font-weight:600}
.cr-btn-beer:hover{background:#92400E}
.cr-btn-premium{background:var(--cta);border-color:var(--blue);color:#FFFFFF;font-weight:600}
.cr-btn-premium:hover{background:#1D4ED8}
.cr-hamburger{display:none}
#cr-mobile-drawer,.cr-drawer{position:fixed !important;inset:0 !important;z-index:9995 !important;background:rgba(2,6,23,.75);display:none}
#cr-mobile-drawer.open,.cr-drawer.open{display:flex !important;visibility:visible !important;opacity:1 !important;justify-content:flex-end}
.cr-drawer-panel{width:min(390px,100vw);height:100%;background:var(--bg);border-left:1px solid var(--border);padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.cr-drawer-panel a,.cr-drawer-panel button{min-height:44px;display:flex;align-items:center;justify-content:center}
.cr-drawer-actions{display:flex;flex-direction:column;gap:8px}
.cr-modal{position:fixed;inset:0;z-index:9998;background:rgba(2,6,23,.8);display:none;align-items:center;justify-content:center;padding:16px}
.cr-modal.open{display:flex}
.cr-modal-card{width:100%;max-width:480px;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:14px}
.cr-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.cr-modal-head h2{font-size:1.15rem;color:var(--text)}
.cr-modal-list{list-style:none;display:flex;flex-direction:column;gap:8px;color:var(--text);font-size:.9rem;background:var(--card);border:1px solid var(--border);border-radius:10px;padding:14px}
.cr-modal-note{font-size:.82rem;color:var(--muted)}
.cr-modal-actions{display:flex;flex-wrap:wrap;gap:10px}
.cr-modal-actions a,.cr-modal-actions button{flex:1;min-width:140px}
.cr-footer{display:block !important;visibility:visible !important;opacity:1 !important;position:relative !important;z-index:10 !important;width:100% !important;min-width:0;background:var(--surface);border-top:1px solid var(--border);margin-top:48px;padding:40px 16px 124px}
.cr-footer-grid{max-width:1360px;margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.cr-footer h3{font-size:.95rem;color:var(--text);margin-bottom:12px}
.cr-footer ul{list-style:none;display:flex;flex-direction:column;gap:8px}
.cr-footer li a{color:var(--muted);font-size:.875rem}
.cr-footer li a:hover{color:var(--blue)}
.cr-trust{max-width:1360px;margin:24px auto 0;padding-top:20px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;color:var(--muted);font-size:.82rem}
.cr-trust a{color:var(--blue);text-decoration:none}
.cr-trust a:hover{text-decoration:underline}
#cr-monetag-bar:not([hidden]),.cr-sponsor-bar:not([hidden]){position:fixed !important;bottom:0 !important;left:0 !important;right:0 !important;min-height:98px;background:rgba(24,34,52,.96);backdrop-filter:blur(8px);border-top:1px solid var(--border);z-index:9990 !important;display:flex !important;visibility:visible !important;opacity:1 !important;align-items:center;justify-content:center;gap:10px;padding:4px 12px;overflow:hidden}
.cr-ad-slot{width:100%;max-width:728px;height:90px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:6px;background:var(--surface);flex-shrink:0}
.cr-ad-link{display:block;width:100%;height:100%;line-height:0}
.cr-ad-img{width:100%;max-width:100%;height:auto;max-height:90px;object-fit:contain;border-radius:6px;display:block;margin:0 auto}
#cr-monetag-close{flex-shrink:0}
@media(max-width:1200px){.cr-mega,.cr-search-wrap{display:none}.cr-hamburger{display:inline-flex !important;visibility:visible !important}.cr-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:768px){.cr-footer{padding-bottom:84px}#cr-monetag-bar:not([hidden]),.cr-sponsor-bar:not([hidden]){min-height:58px;padding:4px 8px;gap:8px}.cr-ad-slot{max-width:320px;height:50px}.cr-ad-img{max-height:50px}}
@media(max-width:640px){.cr-actions .cr-btn-beer,.cr-actions .cr-btn-cta,.cr-actions #cr-share-trigger{display:none}.cr-actions .cr-btn-premium{padding:0 10px;font-size:.78rem}.cr-footer-grid{grid-template-columns:minmax(0,1fr)}}
@media print{#cr-monetag-bar,.cr-sponsor-bar,#cr-mobile-drawer,.cr-modal{display:none !important}}`;

  var headerHtml = `<header id="site-header" class="cr-header" role="banner">
    <nav class="cr-nav" aria-label="Primary Navigation">
      <a href="https://www.convrank.com/" class="cr-brand" aria-label="ConvRank Home">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 88" width="180" height="38" role="img" aria-label="ConvRank"><g transform="translate(4,8)"><path d="M38 6A32 32 0 1 0 38 68V53A17 17 0 1 1 38 21Z" fill="#10B981"/><path d="M42 6H68C81 6 89 14 89 25C89 34 83 40 75 43L91 68H73L59 45H56V68H42V6ZM56 18V33H67C72 33 75 30 75 25C75 21 72 18 67 18H56Z" fill="#FFFFFF"/><path d="M24 65L47 41L58 50L82 23L74 16L97 12L93 35L86 29L59 61L47 51L35 66Z" fill="#2563EB"/></g><text x="116" y="60" font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="52" letter-spacing="-1.4"><tspan fill="#FFFFFF">Conv</tspan><tspan fill="#10B981">Rank</tspan></text></svg></a>
      <ul class="cr-mega" id="cr-mega-list">
        <li><button class="cr-cat-btn" data-cat="igaming" aria-expanded="false">iGaming Compliance</button></li>
        <li><button class="cr-cat-btn" data-cat="seo" aria-expanded="false">SEO Software</button></li>
        <li><button class="cr-cat-btn" data-cat="finance" aria-expanded="false">Business Finance</button></li>
        <li><button class="cr-cat-btn" data-cat="ai" aria-expanded="false">AI Software</button></li>
        <li><button class="cr-cat-btn" data-cat="business" aria-expanded="false">Business Tools</button></li>
        <li><button class="cr-cat-btn" data-cat="ecommerce" aria-expanded="false">Ecommerce</button></li>
        <li><button class="cr-cat-btn" data-cat="analytics" aria-expanded="false">Analytics Tools</button></li>
        <li><button class="cr-cat-btn" data-cat="career" aria-expanded="false">Career Tools</button></li>
      </ul>
      <div class="cr-search-wrap">
        <input id="cr-live-search" class="cr-search" type="search" placeholder="Search 150+ tools &amp; pages..." aria-label="Search ConvRank tools" />
        <div id="cr-search-results" class="cr-search-results" role="listbox"></div>
      </div>
      <div class="cr-actions">
        <a href="https://www.convrank.com/buy-me-a-beer/" target="_blank" rel="noopener noreferrer" class="cr-btn cr-btn-beer" title="Full version of the app only (no premium needed)">Buy me a beer</a>
        <button type="button" class="cr-btn cr-btn-premium" id="cr-unlock-open" aria-haspopup="dialog" aria-controls="cr-premium-modal">Unlock premium</button>
        <button type="button" class="cr-btn" id="cr-share-trigger" aria-label="Share page">Share</button>
        <a href="https://www.convrank.com/" class="cr-btn cr-btn-cta">All 125 Apps</a>
        <button type="button" class="cr-hamburger" id="cr-menu-open" aria-label="Open mobile menu" aria-controls="cr-mobile-drawer" aria-expanded="false">&#9776;</button>
      </div>
    </nav>
    <div id="cr-mega-dropdown" class="cr-dropdown" role="region" aria-label="Category Menu"></div>
  </header>
  <div id="cr-mobile-drawer" class="cr-drawer" aria-hidden="true">
    <div class="cr-drawer-panel" role="dialog" aria-label="Mobile Navigation">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong>ConvRank Menu</strong>
        <button type="button" class="cr-btn" id="cr-menu-close" aria-label="Close mobile menu">&times;</button>
      </div>
      <div class="cr-drawer-actions">
        <a href="https://www.convrank.com/buy-me-a-beer/" target="_blank" rel="noopener noreferrer" class="cr-btn cr-btn-beer">Buy me a beer</a>
        <button type="button" class="cr-btn cr-btn-premium" data-unlock-trigger="true">Unlock premium</button>
      </div>
      <input id="cr-mobile-search" class="cr-search" type="search" placeholder="Search 150+ tools..." aria-label="Mobile search" />
      <nav id="cr-mobile-links" aria-label="Mobile Categories"></nav>
    </div>
  </div>
  <div id="cr-premium-modal" class="cr-modal" role="dialog" aria-modal="true" aria-labelledby="cr-premium-title" aria-hidden="true">
    <div class="cr-modal-card">
      <div class="cr-modal-head">
        <h2 id="cr-premium-title">Unlock Premium (Offline Full Version)</h2>
        <button type="button" class="cr-btn" id="cr-premium-close" aria-label="Close modal">&times;</button>
      </div>
      <p>We will send you the complete offline version of the app — all unlocked, with no installation needed and zero ads.</p>
      <ul class="cr-modal-list">
        <li>&#10003; Offline version of the app (runs locally in your browser)</li>
        <li>&#10003; All features unlocked (no passcodes or limits)</li>
        <li>&#10003; No installation needed (single-file HTML ready to open)</li>
        <li>&#10003; No ads or sponsor bars</li>
      </ul>
      <p class="cr-modal-note">Using the free full web version only? No premium needed — feel free to use Buy me a beer instead.</p>
      <div class="cr-modal-actions">
        <a href="https://t.me/convrank" target="_blank" rel="noopener noreferrer" class="cr-btn cr-btn-cta">Get Offline Version on Telegram</a>
        <a href="https://www.convrank.com/buy-me-a-beer/" target="_blank" rel="noopener noreferrer" class="cr-btn cr-btn-beer">Buy me a beer</a>
      </div>
    </div>
  </div>`;

  var footerHtml = `<footer id="site-footer" class="cr-footer" role="contentinfo">
    <div class="cr-footer-grid">
      <div>
        <h3>ConvRank</h3>
        <p style="color:var(--muted);font-size:.875rem;margin-bottom:12px">Zero-PII client-side web apps &amp; compliance tools created by <a href="https://www.linkedin.com/in/sebugero/" target="_blank" rel="noopener noreferrer" style="color:var(--blue);text-decoration:underline">Carlo G. Sebugero</a>. Your inputs stay in your browser.</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <a href="https://t.me/convrank" target="_blank" rel="noopener noreferrer" class="cr-btn">Follow us on Telegram</a>
          <a href="https://www.facebook.com/convrank" target="_blank" rel="noopener noreferrer" class="cr-btn">Like us on Facebook for more apps</a>
          <a href="https://www.linkedin.com/company/convrank/" target="_blank" rel="noopener noreferrer" class="cr-btn">Follow us on LinkedIn</a>
          <a href="https://www.linkedin.com/in/sebugero/" target="_blank" rel="noopener noreferrer" class="cr-btn">Carlo G. Sebugero</a>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          <button type="button" class="cr-btn" data-share="x">X</button>
          <button type="button" class="cr-btn" data-share="linkedin">LinkedIn</button>
          <button type="button" class="cr-btn" data-share="facebook">Facebook</button>
          <button type="button" class="cr-btn" data-share="reddit">Reddit</button>
          <button type="button" class="cr-btn" data-share="native">Share</button>
        </div>
      </div>
      <div>
        <h3>Category Hubs</h3>
        <ul>
          <li><a href="https://www.convrank.com/igaming-compliance-hub/">iGaming Compliance Hub</a></li>
          <li><a href="https://www.convrank.com/seo-software-hub/">SEO Software Hub</a></li>
          <li><a href="https://www.convrank.com/business-finance-hub/">Business Finance Hub</a></li>
          <li><a href="https://www.convrank.com/ai-software-hub/">AI Software Hub</a></li>
          <li><a href="https://www.convrank.com/business-tools-hub/">Business Tools Hub</a></li>
          <li><a href="https://www.convrank.com/ecommerce-hub/">Ecommerce Hub</a></li>
          <li><a href="https://www.convrank.com/analytics-tools-hub/">Analytics Tools Hub</a></li>
          <li><a href="https://www.convrank.com/career-tools-hub/">Career Tools Hub</a></li>
        </ul>
      </div>
      <div>
        <h3>Core Pages</h3>
        <ul>
          <li><a href="https://www.convrank.com/">Home &amp; Directory</a></li>
          <li><a href="https://www.convrank.com/about">About ConvRank</a></li>
          <li><a href="https://www.convrank.com/contact">Contact &amp; Support</a></li>
          <li><a href="https://www.convrank.com/sitemap">HTML Sitemap</a></li>
          <li><a href="https://www.convrank.com/sitemap.xml">XML Sitemap</a></li>
        </ul>
      </div>
      <div>
        <h3>Legal &amp; Compliance</h3>
        <ul>
          <li><a href="https://www.convrank.com/privacy-policy">Privacy Policy (Zero-PII)</a></li>
          <li><a href="https://www.convrank.com/terms">Terms of Service</a></li>
          <li><a href="https://www.convrank.com/disclaimer">Disclaimer &amp; Compliance</a></li>
        </ul>
      </div>
    </div>
    <div class="cr-trust">
      <span>&copy; 2026 ConvRank &bull; Architected by <a href="https://www.linkedin.com/in/sebugero/" target="_blank" rel="noopener noreferrer">Carlo G. Sebugero</a> (<a href="https://www.linkedin.com/company/convrank/" target="_blank" rel="noopener noreferrer">ConvRank LinkedIn</a>, <a href="https://t.me/convrank" target="_blank" rel="noopener noreferrer">Telegram</a>). Zero-PII Client-Side Architecture (GA4: G-ZXFHNFLN9X).</span>
      <span>Uniform Header &amp; Footer v2.1 &bull; 32 Site Pages &amp; 125 Web Apps</span>
    </div>
  </footer>
  <div id="cr-monetag-bar" class="cr-sponsor-bar" role="complementary" aria-label="Sponsored Banner">
    <div id="cr-monetag-ad" class="cr-ad-slot" data-ad-network="monetag.com" data-desktop-size="728x90" data-mobile-size="320x50">
      <a href="https://uplcm.com/4/12470872" target="_blank" rel="nofollow noopener sponsored" class="cr-ad-link" id="cr-monetag-link" aria-label="Sponsored Partner Offer">
        <picture>
          <source media="(max-width: 640px)" srcset="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='50' viewBox='0 0 320 50'%3E%3Crect width='320' height='50' fill='%231E293B' rx='6'/%3E%3Crect x='1' y='1' width='318' height='48' fill='none' stroke='%2338BDF8' stroke-width='1' stroke-dasharray='4,4' rx='5'/%3E%3Ctext x='160' y='21' fill='%23F8FAFC' font-family='system-ui,sans-serif' font-size='12' font-weight='bold' text-anchor='middle'%3E%E2%9A%A1 Special Partner Offer%3C/text%3E%3Ctext x='160' y='37' fill='%2338BDF8' font-family='system-ui,sans-serif' font-size='10' text-anchor='middle'%3ETap to Explore &bull; Sponsored Direct Link%3C/text%3E%3C/svg%3E">
          <source media="(min-width: 641px)" srcset="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='728' height='90' viewBox='0 0 728 90'%3E%3Cdefs%3E%3ClinearGradient id='adg' x1='0%25' y1='0%25' x2='100%25' y2='0%25'%3E%3Cstop offset='0%25' stop-color='%231E293B'/%3E%3Cstop offset='50%25' stop-color='%23182234'/%3E%3Cstop offset='100%25' stop-color='%230F172A'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='728' height='90' fill='url(%23adg)' rx='8'/%3E%3Crect x='1' y='1' width='726' height='88' fill='none' stroke='%2338BDF8' stroke-width='1' rx='7'/%3E%3Ccircle cx='45' cy='45' r='24' fill='%232563EB'/%3E%3Ctext x='45' y='53' fill='%23FFFFFF' font-family='system-ui,sans-serif' font-size='22' font-weight='bold' text-anchor='middle'%3E&#9733;%3C/text%3E%3Ctext x='85' y='40' fill='%23F8FAFC' font-family='system-ui,sans-serif' font-size='15' font-weight='bold'%3EExclusive Partner Solutions &amp; Web Automation Tools%3C/text%3E%3Ctext x='85' y='64' fill='%2394A3B8' font-family='system-ui,sans-serif' font-size='12'%3ESupport free ConvRank browser apps &bull; Instant Access Direct Link%3C/text%3E%3Crect x='590' y='26' width='120' height='38' rx='6' fill='%232563EB'/%3E%3Ctext x='650' y='50' fill='%23FFFFFF' font-family='system-ui,sans-serif' font-size='13' font-weight='bold' text-anchor='middle'%3EVisit Sponsor &rarr;%3C/text%3E%3C/svg%3E">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="32" height="32" role="img" aria-label="ConvRank"><rect x="4" y="4" width="88" height="88" rx="22" fill="#070d1a" stroke="#10B981" stroke-width="3"/><path d="M52 20A28 28 0 1 0 52 76V64A16 16 0 1 1 52 32Z" fill="#10B981"/><path d="M40 28H60C68 28 73 33 73 40C73 45 70 49 65 51L74 68H61L53 53H51V68H40V28ZM51 37V45H59C62 45 64 43 64 41C64 38 62 37 59 37H51Z" fill="#FFFFFF"/><path d="M26 70L47 48L56 56L76 31L70 25L86 22L83 39L78 34L57 62L47 53L34 70Z" fill="#2563EB"/></svg>
        </picture>
      </a>
    </div>
    <button type="button" id="cr-monetag-close" class="cr-btn" aria-label="Hide banner ad for 6 hours">&times;</button>
  </div>`;

  const CATS = {
    igaming: ['https://www.convrank.com/igaming-compliance-hub/', 'iGaming Compliance Hub'],
    seo: ['https://www.convrank.com/seo-software-hub/', 'SEO Software Hub'],
    finance: ['https://www.convrank.com/business-finance-hub/', 'Business Finance Hub'],
    ai: ['https://www.convrank.com/ai-software-hub/', 'AI Software Hub'],
    business: ['https://www.convrank.com/business-tools-hub/', 'Business Tools Hub'],
    ecommerce: ['https://www.convrank.com/ecommerce-hub/', 'Ecommerce Hub'],
    analytics: ['https://www.convrank.com/analytics-tools-hub/', 'Analytics Tools Hub'],
    career: ['https://www.convrank.com/career-tools-hub/', 'Career Tools Hub']
  };

  const SEARCH_ITEMS = [
    { title: 'iGaming Compliance Hub', url: 'https://www.convrank.com/igaming-compliance-hub/', cat: 'Category Hub' },
    { title: 'SEO Software Hub', url: 'https://www.convrank.com/seo-software-hub/', cat: 'Category Hub' },
    { title: 'Business Finance Hub', url: 'https://www.convrank.com/business-finance-hub/', cat: 'Category Hub' },
    { title: 'AI Software Hub', url: 'https://www.convrank.com/ai-software-hub/', cat: 'Category Hub' },
    { title: 'Business Tools Hub', url: 'https://www.convrank.com/business-tools-hub/', cat: 'Category Hub' },
    { title: 'Ecommerce Hub', url: 'https://www.convrank.com/ecommerce-hub/', cat: 'Category Hub' },
    { title: 'Analytics Tools Hub', url: 'https://www.convrank.com/analytics-tools-hub/', cat: 'Category Hub' },
    { title: 'Career Tools Hub', url: 'https://www.convrank.com/career-tools-hub/', cat: 'Category Hub' },
    { title: 'Home & Full Web App Directory', url: 'https://www.convrank.com/', cat: 'Core Page' },
    { title: 'About ConvRank', url: 'https://www.convrank.com/about', cat: 'Core Page' },
    { title: 'Contact & Support', url: 'https://www.convrank.com/contact', cat: 'Core Page' },
    { title: 'HTML Sitemap', url: 'https://www.convrank.com/sitemap', cat: 'Core Page' },
    { title: 'Privacy Policy (Zero-PII)', url: 'https://www.convrank.com/privacy-policy', cat: 'Legal' },
    { title: 'Terms of Service', url: 'https://www.convrank.com/terms', cat: 'Legal' },
    { title: 'Disclaimer & Compliance', url: 'https://www.convrank.com/disclaimer', cat: 'Legal' }
  ];

  function ensureGA4() {
    var gaId = 'G-ZXFHNFLN9X';
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function() { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId);
    }
    if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"][src*="' + gaId + '"]')) {
      var gs = document.createElement('script');
      gs.async = true;
      gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
      (document.head || document.documentElement).appendChild(gs);
    }
  }

  function initShell() {
    if (window.__crShellInited) return;
    window.__crShellInited = true;

    const dd = document.getElementById('cr-mega-dropdown');
    const drawer = document.getElementById('cr-mobile-drawer');
    const pModal = document.getElementById('cr-premium-modal');

    document.querySelectorAll('.cr-cat-btn').forEach(btn => btn.addEventListener('click', () => {
      if (!dd) return;
      const open = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.cr-cat-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (!open && CATS[btn.dataset.cat]) {
        btn.setAttribute('aria-expanded', 'true');
        dd.innerHTML = '<a href="' + CATS[btn.dataset.cat][0] + '" class="cr-btn cr-btn-cta">Explore ' + CATS[btn.dataset.cat][1] + '</a>';
        dd.classList.add('open');
      } else {
        dd.classList.remove('open');
      }
    }));

    const toggleDrawer = s => {
      if (!drawer) return;
      drawer.classList.toggle('open', s);
      drawer.setAttribute('aria-hidden', String(!s));
      document.getElementById('cr-menu-open')?.setAttribute('aria-expanded', String(s));
    };

    const toggleModal = s => {
      if (!pModal) return;
      pModal.classList.toggle('open', s);
      pModal.setAttribute('aria-hidden', String(!s));
    };

    document.getElementById('cr-menu-open')?.addEventListener('click', () => toggleDrawer(true));
    document.getElementById('cr-menu-close')?.addEventListener('click', () => toggleDrawer(false));
    drawer?.addEventListener('click', e => { if (e.target === drawer) toggleDrawer(false); });
    document.getElementById('cr-unlock-open')?.addEventListener('click', () => toggleModal(true));
    document.querySelectorAll('[data-unlock-trigger]').forEach(b => b.addEventListener('click', () => { toggleDrawer(false); toggleModal(true); }));
    document.getElementById('cr-premium-close')?.addEventListener('click', () => toggleModal(false));
    pModal?.addEventListener('click', e => { if (e.target === pModal) toggleModal(false); });

    const ml = document.getElementById('cr-mobile-links');
    const getSearchPool = () => (Array.isArray(window.CR_SEARCH_INDEX) && window.CR_SEARCH_INDEX.length) ? window.CR_SEARCH_INDEX : SEARCH_ITEMS;

    const renderMobileLinks = q => {
      if (!ml) return;
      const term = (q || '').trim().toLowerCase();
      if (!term) {
        ml.innerHTML = Object.values(CATS).map(c => '<a href="' + c[0] + '" class="cr-btn" style="margin-bottom:6px">' + c[1] + '</a>').join('');
        return;
      }
      const hits = getSearchPool().filter(it => it.title.toLowerCase().includes(term) || it.cat.toLowerCase().includes(term)).slice(0, 10);
      ml.innerHTML = hits.length ? hits.map(it => '<a href="' + it.url + '" class="cr-btn" style="margin-bottom:6px;justify-content:space-between"><span>' + it.title + '</span><small style="color:var(--muted);margin-left:8px">' + it.cat + '</small></a>').join('') : '<p style="color:var(--muted);font-size:.85rem;text-align:center;padding:8px">No matching tools found.</p>';
    };
    renderMobileLinks('');

    const liveSearch = document.getElementById('cr-live-search');
    const sr = document.getElementById('cr-search-results');

    const renderDesktopSearch = q => {
      if (!sr) return;
      const term = (q || '').trim().toLowerCase();
      if (!term) {
        sr.style.display = 'none';
        sr.innerHTML = '';
        return;
      }
      const hits = getSearchPool().filter(it => it.title.toLowerCase().includes(term) || it.cat.toLowerCase().includes(term)).slice(0, 10);
      sr.innerHTML = hits.length ? hits.map(it => '<a href="' + it.url + '" role="option" style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid var(--border);font-size:.82rem;color:var(--text)"><span>' + it.title + '</span><span style="color:var(--muted);font-size:.74rem;margin-left:8px;flex-shrink:0">' + it.cat + '</span></a>').join('') : '<div style="padding:10px 12px;color:var(--muted);font-size:.82rem">No matching tools found.</div>';
      sr.style.display = 'block';
    };

    liveSearch?.addEventListener('input', e => renderDesktopSearch(e.target.value));
    liveSearch?.addEventListener('focus', e => { if (e.target.value.trim()) renderDesktopSearch(e.target.value); });
    document.getElementById('cr-mobile-search')?.addEventListener('input', e => renderMobileLinks(e.target.value));

    document.addEventListener('click', e => {
      if (sr && !e.target.closest('.cr-search-wrap')) sr.style.display = 'none';
      if (dd && !e.target.closest('#site-header')) {
        dd.classList.remove('open');
        document.querySelectorAll('.cr-cat-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        dd?.classList.remove('open');
        if (sr) sr.style.display = 'none';
        toggleDrawer(false);
        toggleModal(false);
      }
    });

    const share = net => {
      const u = location.href, t = document.title;
      if (net === 'native' && navigator.share) return navigator.share({ title: t, url: u }).catch(() => {});
      const urls = {
        x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(u),
        linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u),
        facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u),
        reddit: 'https://reddit.com/submit?url=' + encodeURIComponent(u) + '&title=' + encodeURIComponent(t)
      };
      if (urls[net]) window.open(urls[net], '_blank', 'noopener,noreferrer');
    };

    document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', () => share(b.dataset.share)));
    document.getElementById('cr-share-trigger')?.addEventListener('click', () => share('native'));

    const mBar = document.getElementById('cr-monetag-bar'), adLink = document.getElementById('cr-monetag-link');
    const updateBarClearance = () => {
      if (!document.body) return;
      if (mBar && !mBar.hidden && mBar.style.display !== 'none') {
        document.body.style.paddingBottom = Math.max(68, (mBar.offsetHeight + 12)) + 'px';
      } else {
        document.body.style.paddingBottom = '0px';
      }
    };

    if (Number(localStorage.getItem('cr_monetag_hide_until') || 0) > Date.now() && mBar) {
      mBar.hidden = true;
      mBar.style.setProperty('display', 'none', 'important');
      updateBarClearance();
    } else {
      if (mBar) {
        mBar.hidden = false;
        mBar.style.removeProperty('display');
      }
      updateBarClearance();
      window.addEventListener('resize', updateBarClearance);
    }

    adLink?.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'monetag_banner_click', { 'event_category': 'monetization', 'event_label': 'footer_direct_link', 'link_url': 'https://uplcm.com/4/12470872' });
      }
    });

    document.getElementById('cr-monetag-close')?.addEventListener('click', () => {
      localStorage.setItem('cr_monetag_hide_until', String(Date.now() + 21600000));
      if (mBar) {
        mBar.hidden = true;
        mBar.style.setProperty('display', 'none', 'important');
      }
      updateBarClearance();
    });

    // Copy guard
    document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,select,[data-allow-copy]')) e.preventDefault(); });
    document.addEventListener('keydown', e => {
      const k = e.key.toUpperCase();
      if (k === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C'].includes(k)) || ((e.ctrlKey || e.metaKey) && k === 'U')) {
        e.preventDefault();
      }
    });
  }

  function mountShell() {
    ensureGA4();
    if (typeof css === 'string' && !document.getElementById('cr-shell-css')) {
      var s = document.createElement('style');
      s.id = 'cr-shell-css';
      s.textContent = css;
      (document.head || document.documentElement).appendChild(s);
    }
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mountShell, { once: true });
      return;
    }
    var h = document.getElementById('site-header');
    if (h) {
      h.outerHTML = headerHtml;
    } else if (!document.querySelector('.cr-header')) {
      document.body.insertAdjacentHTML('afterbegin', headerHtml);
    }

    var f = document.getElementById('site-footer');
    if (f) {
      f.outerHTML = footerHtml;
    } else if (!document.querySelector('.cr-footer')) {
      document.body.insertAdjacentHTML('beforeend', footerHtml);
    }

    initShell();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountShell, { once: true });
  } else {
    mountShell();
  }
})();
// Fixed universal header and footer styles
(function () {
  const style = document.createElement('style');
  style.textContent = `
    #site-header, header.convrank-header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      z-index: 1000;
    }
    #site-footer, footer.convrank-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      z-index: 1000;
    }
    body {
      padding-top: 72px;
      padding-bottom: 68px;
    }
  `;
  document.head.appendChild(style);
})();

;(function(){if(!document.getElementById('cr-header-adapt')){document.head.insertAdjacentHTML('beforeend','<style id="cr-header-adapt">#site-header,header{position:sticky;top:0;z-index:1000;width:100%;max-width:100%;background:#070d1a;border-bottom:1px solid rgba(148,163,184,.2);box-sizing:border-box}#site-header *,#site-header *::before,#site-header *::after,header *,header *::before,header *::after{box-sizing:border-box}.cr-nav-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:1360px;margin:0 auto;padding:10px 16px;flex-wrap:nowrap}.cr-brand{display:inline-flex;align-items:center;gap:8px;flex-shrink:0;text-decoration:none;color:#f8fafc;font-weight:800}.cr-nav-links{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}.cr-nav-links a,.cr-nav-links button{font-size:clamp(.78rem,1vw,.88rem);padding:6px 9px;white-space:nowrap}.cr-burger{display:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:8px;border:1px solid rgba(148,163,184,.25);background:#0f172a;color:#f8fafc;cursor:pointer;font-size:1.2rem;flex-shrink:0}@media(max-width:1180px){.cr-nav-bar{padding:8px 12px;gap:8px}.cr-nav-links a,.cr-nav-links button{padding:5px 7px;font-size:.78rem}}@media(max-width:860px){.cr-nav-bar{flex-wrap:wrap}.cr-burger{display:inline-flex;margin-left:auto}.cr-nav-links{display:none;width:100%;flex-direction:column;align-items:stretch;padding-top:10px;border-top:1px solid rgba(148,163,184,.18);max-height:75vh;overflow-y:auto}#site-header.cr-open .cr-nav-links,header.cr-open .cr-nav-links{display:flex}.cr-nav-links a,.cr-nav-links button{width:100%;text-align:left;padding:10px 12px;font-size:.92rem}}</style>');}if(!document.getElementById('cr-header-adapt-js')){var s=document.createElement('script');s.id='cr-header-adapt-js';s.textContent=atob('KGZ1bmN0aW9uKCl7ZnVuY3Rpb24gd2lyZSgpe3ZhciBoPWRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNzaXRlLWhlYWRlciBoZWFkZXIsICNzaXRlLWhlYWRlciwgaGVhZGVyIik7aWYoIWh8fGguZGF0YXNldC5jckFkYXB0KXJldHVybjtoLmRhdGFzZXQuY3JBZGFwdD0iMSI7dmFyIHJvdz1oLnF1ZXJ5U2VsZWN0b3IoIi5jci1uYXYtYmFyLCBuYXYsIC5uYXYtaW5uZXIsIC5oZWFkZXItaW5uZXIiKXx8aC5maXJzdEVsZW1lbnRDaGlsZDtpZihyb3cmJiFyb3cuY2xhc3NMaXN0LmNvbnRhaW5zKCJjci1uYXYtYmFyIikpcm93LmNsYXNzTGlzdC5hZGQoImNyLW5hdi1iYXIiKTt2YXIgbGlua3M9aC5xdWVyeVNlbGVjdG9yKCIuY3ItbmF2LWxpbmtzLCAubmF2LWxpbmtzLCAubWVudSwgdWwiKTtpZihsaW5rcyYmIWxpbmtzLmNsYXNzTGlzdC5jb250YWlucygiY3ItbmF2LWxpbmtzIikpbGlua3MuY2xhc3NMaXN0LmFkZCgiY3ItbmF2LWxpbmtzIik7aWYocm93JiZsaW5rcyYmIWgucXVlcnlTZWxlY3RvcigiLmNyLWJ1cmdlciIpKXt2YXIgYj1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKTtiLnR5cGU9ImJ1dHRvbiI7Yi5jbGFzc05hbWU9ImNyLWJ1cmdlciI7Yi5zZXRBdHRyaWJ1dGUoImFyaWEtbGFiZWwiLCJUb2dnbGUgbmF2aWdhdGlvbiIpO2Iuc2V0QXR0cmlidXRlKCJhcmlhLWV4cGFuZGVkIiwiZmFsc2UiKTtiLnRleHRDb250ZW50PSJcdTI2MzAiO2IuYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLGZ1bmN0aW9uKCl7dmFyIG9wZW49aC5jbGFzc0xpc3QudG9nZ2xlKCJjci1vcGVuIik7Yi5zZXRBdHRyaWJ1dGUoImFyaWEtZXhwYW5kZWQiLG9wZW4/InRydWUiOiJmYWxzZSIpO2IudGV4dENvbnRlbnQ9b3Blbj8iXHUyNzE1IjoiXHUyNjMwIjt9KTtyb3cuaW5zZXJ0QmVmb3JlKGIsbGlua3MpO319aWYoZG9jdW1lbnQucmVhZHlTdGF0ZT09PSJsb2FkaW5nIilkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJET01Db250ZW50TG9hZGVkIix3aXJlKTtlbHNlIHdpcmUoKTtzZXRUaW1lb3V0KHdpcmUsMzUwKTt9KSgpOw==');document.body.appendChild(s);}})();
;(function crDomainLock(){var h=window.location.hostname;var ok=/^(localhost|127\.0\.0\.1|(www\.)?convrank\.com|.*\.convrank-site\.pages\.dev)$/i.test(h);if(!ok&&window.location.protocol!=='file:'){console.warn('ConvRank Domain Lock: unauthorized host',h);}})();
;(function(){function addMeta(){var ft=document.querySelector('#site-footer footer, #site-footer, footer');if(ft&&!ft.querySelector('#cr-footer-meta')){ft.insertAdjacentHTML('beforeend','<div id="cr-footer-meta" style="margin-top:12px;padding-top:12px;border-top:1px solid #334155;color:#94A3B8;font-size:0.85rem;line-height:1.5;"><div>&copy; 2026 ConvRank &bull; Architected by Carlo G. Sebugero. Zero-PII Client-Side Architecture (GA4: G-ZXFHNFLN9X).</div><div>Uniform Header &amp; Footer v2.1 &bull; 25 Site Pages &amp; 125 Web Apps &bull; GA4 Tracker: <strong>G-ZXFHNFLN9X</strong></div></div>');}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addMeta);else addMeta();setTimeout(addMeta,400);})();