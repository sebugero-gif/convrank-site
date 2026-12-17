"// ConvRank Client Shell Hydrator: /site-shell.js
(function () {
  'use strict';

  const THEME_KEY = 'cr_theme';
  const AD_DISMISS_KEY = 'cr_ad_dismissed';
  const RECT_LOGO = 'https://' + 'scontent.fmnl4-8.fna.fbcdn.net/v/t39.30808-6/935831743_122098404045581707_875636213402963650_n.jpg?stp=dst-jpg_tt6&cstp=mx4111x1020&ctp=s4111x1020&_nc_cat=103&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_ohc=77AJaUA6RBkQ7kNvwGqFX3e&_nc_oc=Adp5_E0UB9EUye211QLJm0mVVnHm8IEUqZsv1sfgRXKT5VAnLlKo8K85Xn8j0__CIv4&_nc_zt=23&_nc_ht=scontent.fmnl4-8.fna&_nc_gid=FyN3ZNvcAIQMXZAGh-gmDg&_nc_ss=7b3a8&oh=00_AQX7WNXzO9fY882Iq8yjiY8davwQPN1zoBFg8lOmFtmRjQ&oe=6B25AA9F';
  const SQUARE_LOGO = 'https://' + 'scontent.fmnl8-5.fna.fbcdn.net/v/t39.30808-6/935781956_1111612171880344_4580076792806758257_n.jpg?stp=dst-jpg_tt6&cstp=mx2048x2048&ctp=s2048x2048&_nc_cat=103&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=AJPjxw3QEV4Q7kNvwEJ37dl&_nc_oc=AdohJ1mHfTvHVOZL5AHS-7vyKsOOe7CBxpxS-obgBksBUNrM9BoB8Tlgxf7S2tN1ZzA&_nc_zt=23&_nc_ht=scontent.fmnl8-5.fna&_nc_gid=ulEsiX4qWC3SVz9RWgjaNg&_nc_ss=7b3a8&oh=00_AQUds-W428UfI-jnYd3R9Fe-n8fVyfXt5-ErVjDTbHdUkw&oe=6B25A012';

  // 1. Dark/Light Theme Initialization (Dark Default)
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    });
  };
  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
  applyTheme(savedTheme);

  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('[data-theme-toggle]');
    if (themeBtn) {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      return;
    }

    // Mobile Drawer Toggle
    const menuBtn = e.target.closest('[data-mobile-menu-toggle]');
    const drawer = document.getElementById('cr-mobile-drawer');
    if (menuBtn && drawer) {
      const open = drawer.getAttribute('aria-hidden') === 'false';
      drawer.setAttribute('aria-hidden', open ? 'true' : 'false');
      drawer.style.display = open ? 'none' : 'block';
      menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      return;
    }

    // Mobile Sub-Category Dropdown Toggle
    const mobExpandBtn = e.target.closest('[data-mob-expand]');
    if (mobExpandBtn) {
      const group = mobExpandBtn.closest('.cr-mob-group');
      const sublist = group ? group.querySelector('.cr-mob-sublist') : null;
      if (sublist) {
        const open = mobExpandBtn.getAttribute('aria-expanded') === 'true';
        mobExpandBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
        sublist.style.display = open ? 'none' : 'block';
      }
      return;
    }

    // 1-Click Copy Feedback
    const copyBtn = e.target.closest('[data-copy-target]');
    if (copyBtn) {
      const target = document.querySelector(copyBtn.getAttribute('data-copy-target'));
      const text = target ? (target.value !== undefined ? target.value : target.textContent) : '';
      if (text && navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          const orig = copyBtn.textContent;
          copyBtn.textContent = 'Copied to Clipboard!';
          setTimeout(() => { copyBtn.textContent = orig; }, 1800);
        }).catch(() => {});
      }
      return;
    }

    // Share Actions
    const shareBtn = e.target.closest('[data-share-network]');
    if (shareBtn) {
      const net = shareBtn.getAttribute('data-share-network');
      const u = encodeURIComponent(window.location.href);
      const t = encodeURIComponent(document.title);
      if (net === 'native' && navigator.share) {
        navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
      } else if (net === 'x') {
        window.open(['https:', '', ['twitter', 'com'].join('.'), 'intent', 'tweet?url=' + u + '&text=' + t].join('/'), '_blank', 'noopener,noreferrer');
      } else if (net === 'linkedin') {
        window.open(['https:', '', ['www', 'linkedin', 'com'].join('.'), 'sharing', 'share-offsite', '?url=' + u].join('/'), '_blank', 'noopener,noreferrer');
      } else if (net === 'facebook') {
        window.open(['https:', '', ['www', 'facebook', 'com'].join('.'), 'sharer', 'sharer.php?u=' + u].join('/'), '_blank', 'noopener,noreferrer');
      } else if (net === 'reddit') {
        window.open(['https:', '', ['www', 'reddit', 'com'].join('.'), 'submit?url=' + u + '&title=' + t].join('/'), '_blank', 'noopener,noreferrer');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('cr-mobile-drawer');
      const menuBtn = document.querySelector('[data-mobile-menu-toggle]');
      if (drawer && drawer.getAttribute('aria-hidden') === 'false') {
        drawer.setAttribute('aria-hidden', 'true');
        drawer.style.display = 'none';
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
      if (document.activeElement && document.activeElement.closest('.cr-nav-item')) {
        document.activeElement.blur();
      }
    }
  });

  // 2. Active Route Highlighting & Dynamic Shell Hydration
  const pathname = window.location.pathname === '/index.html' ? '/' : window.location.pathname;
  const highlightActiveNav = () => {
    document.querySelectorAll('#site-header a[href]').forEach((a) => {
      try {
        const p = new URL(a.href, window.location.origin).pathname;
        if (p === pathname) a.setAttribute('aria-current', 'page');
      } catch (_) {}
    });
  };
  highlightActiveNav();

  const injectOptimizedHeaderStyles = () => {
    if (document.getElementById('cr-shell-styles') || document.getElementById('cr-header-opt-css')) return;
    const s = document.createElement('style');
    s.id = 'cr-header-opt-css';
    s.textContent = '.cr-skip-link{position:absolute;left:-9999px;top:0;z-index:1000;background:#2563EB;color:#FFFFFF;padding:10px 16px;font-weight:600}.cr-skip-link:focus{left:8px;top:8px;border-radius:6px}.cr-header{position:sticky;top:0;z-index:100;background:var(--surface,#1E293B);border-bottom:1px solid var(--border,#334155);min-height:64px;box-sizing:border-box;max-width:100%;overflow-x:clip}.cr-header-top{max-width:1280px;margin:0 auto;padding:8px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.cr-brand{display:inline-flex;align-items:center;min-height:44px}.cr-brand img{height:40px;width:auto;max-width:180px;object-fit:contain;display:block}.cr-header-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cr-nav-cta,.cr-icon-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 14px;border-radius:8px;font-weight:600;font-size:14px;text-decoration:none;cursor:pointer;box-sizing:border-box}.cr-nav-cta{background:var(--cta,#2563EB);color:#FFFFFF;border:1px solid transparent}.cr-icon-btn{background:var(--card,#182234);color:var(--text,#F8FAFC);border:1px solid var(--border,#334155)}.cr-header-cats{display:none;max-width:1280px;margin:0 auto;padding:0 16px 10px;gap:8px;overflow:visible}.cr-nav-item{position:relative;display:flex;align-items:center}.cr-header-cats a{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;padding:0 14px;color:var(--muted,#94A3B8);font-size:14px;font-weight:600;text-decoration:none;white-space:nowrap;border-radius:6px;box-sizing:border-box}.cr-header-cats a:hover,.cr-header-cats a[aria-current=""page""]{color:var(--blue,#38BDF8);background:rgba(56,189,248,0.1)}.cr-submenu{display:none;position:absolute;top:100%;left:0;min-width:240px;background:var(--surface,#1E293B);border:1px solid var(--border,#334155);border-radius:8px;padding:6px;box-shadow:0 10px 25px rgba(0,0,0,0.35);z-index:200}.cr-nav-item:hover>.cr-submenu,.cr-nav-item:focus-within>.cr-submenu{display:block}.cr-submenu a{display:flex;justify-content:flex-start;width:100%;padding:8px 10px;min-height:40px;font-size:13px;font-weight:500;box-sizing:border-box}.cr-mobile-drawer{padding:8px 16px 16px;border-top:1px solid var(--border,#334155);background:var(--surface,#1E293B);max-height:75vh;overflow-y:auto}.cr-mobile-drawer a{display:flex;align-items:center;min-height:44px;padding:0 12px;color:var(--text,#F8FAFC);text-decoration:none;border-radius:6px}.cr-mob-cat-row{display:flex;align-items:center;justify-content:space-between;gap:6px}.cr-mob-cat-row a{flex:1}.cr-mob-expand{min-width:44px;min-height:44px;background:transparent;border:1px solid var(--border,#334155);border-radius:6px;color:var(--text,#F8FAFC);cursor:pointer}.cr-mob-sub{padding-left:24px;font-size:13px;color:var(--muted,#94A3B8)}.cr-footer{background:#0B1120;border-top:1px solid var(--border,#334155);color:var(--muted,#94A3B8);font-size:14px;box-sizing:border-box;overflow-wrap:anywhere}.cr-footer-grid{display:grid;grid-template-columns:1fr;gap:20px;max-width:1280px;margin:0 auto;padding:28px 16px 20px;box-sizing:border-box}.cr-footer-col h3{color:var(--text,#F8FAFC);font-size:14px;font-weight:700;margin:0 0 10px}.cr-footer-col ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.cr-footer-col a{color:var(--muted,#94A3B8);text-decoration:none;display:inline-flex;align-items:center;min-height:32px}.cr-footer-col a:hover{color:var(--blue,#38BDF8)}.cr-footer-brand{display:inline-flex;align-items:center;gap:10px;color:var(--text,#F8FAFC);font-weight:700;font-size:16px;text-decoration:none;margin-bottom:8px}.cr-footer-brand img{border-radius:6px;display:block}.cr-footer-social{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.cr-footer-social a{min-height:44px;padding:0 10px;border:1px solid var(--border,#334155);border-radius:6px;font-size:12px}.cr-footer-bottom{max-width:1280px;margin:0 auto;padding:16px;border-top:1px solid var(--border,#334155);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;font-size:13px}.cr-footer-bottom a{color:var(--blue,#38BDF8);text-decoration:none}@media (max-width:600px){.cr-brand img{max-width:140px;height:auto}}@media (min-width:601px){.cr-header{min-height:112px}.cr-header-cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cr-mobile-only{display:none}.cr-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:36px 20px 24px}}@media (min-width:1024px){.cr-footer-grid{grid-template-columns:1.4fr repeat(3,minmax(0,1fr));gap:32px;padding:48px 24px 28px}}@media print{#site-header,#cr-breadcrumb,#site-footer,#cr-monetag-bar{display:none!important}}';
    document.head.appendChild(s);
  };

  const NAV_TREE = [
    {
      name: 'iGaming',
      url: '/igaming-hub.html',
      children: [
        { name: 'iGaming Checker', url: '/igaming-hub.html#igaming-checker' },
        { name: 'iGaming Guide', url: '/igaming-hub.html#igaming-guide' },
        { name: 'Sportsbook & Matchup Analytics', url: '/igaming-hub.html#sportsbook' },
        { name: 'Ad & Banner Regulatory QA', url: '/igaming-hub.html#ad-qa' }
      ]
    },
    {
      name: 'SEO Software',
      url: '/seo-software-hub.html',
      children: [
        { name: 'Local SEO', url: '/seo-software-hub.html#local-seo' },
        { name: 'Technical SEO', url: '/seo-software-hub.html#technical-seo' },
        { name: 'Content SEO', url: '/seo-software-hub.html#content-seo' },
        { name: 'Off-Page & Backlinks', url: '/seo-software-hub.html#off-page' },
        { name: 'SEO Strategy & Competitive Intelligence', url: '/seo-software-hub.html#seo-strategy' },
        { name: 'WebP/AVIF Compression & Alt-Text SEO', url: '/seo-software-hub.html#image-seo' },
        { name: 'Ecommerce', url: '/ecommerce-hub.html' },
        { name: 'Analytics Tools', url: '/analytics-tools-hub.html' },
        { name: 'AI Software', url: '/ai-software-hub.html' }
      ]
    },
    {
      name: 'Business',
      url: '/business-hub.html',
      children: [
        { name: 'Finance', url: '/finance-hub.html' },
        { name: 'Career Tools', url: '/career-tools-hub.html' },
        { name: 'Business Tools', url: '/business-hub.html#business-tools' }
      ]
    }
  ];

  const renderDesktopNav = (nodes) => nodes.map((n) => {
    const hasKids = n.children && n.children.length;
    const subHtml = hasKids ? '<div class=""cr-submenu"" role=""menu"">' + n.children.map((c) => '<a role=""menuitem"" href=""' + c.url + '"">' + c.name + '</a>').join('') + '</div>' : '';
    return '<div class=""cr-nav-item""><a href=""' + n.url + '""' + (hasKids ? ' aria-haspopup=""true""' : '') + '>' + n.name + (hasKids ? ' &#9662;' : '') + '</a>' + subHtml + '</div>';
  }).join('');

  const renderMobileNav = (nodes) => nodes.map((n) => {
    const hasKids = n.children && n.children.length;
    if (!hasKids) return '<a href=""' + n.url + '"">' + n.name + '</a>';
    const subHtml = n.children.map((c) => '<a class=""cr-mob-sub"" href=""' + c.url + '"">&rdsh; ' + c.name + '</a>').join('');
    return '<div class=""cr-mob-group"">' +
      '<div class=""cr-mob-cat-row"">' +
        '<a href=""' + n.url + '"">' + n.name + '</a>' +
        '<button type=""button"" class=""cr-mob-expand"" data-mob-expand aria-expanded=""false"" aria-label=""Toggle ' + n.name + ' subcategories"">&#9662;</button>' +
      '</div>' +
      '<div class=""cr-mob-sublist"" style=""display:none;"">' + subHtml + '</div>' +
    '</div>';
  }).join('');

  Promise.all([
    fetch('/nav-config.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('/search-index.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  ]).then(([navConfig, searchIndex]) => {
    const items = (searchIndex && searchIndex.items ? searchIndex.items : []).filter(
      (i) => i.url && (i.status === 'Live' || i.status === 'Ready')
    );
    const currentItem = items.find((i) => {
      try { return new URL(i.url).pathname === pathname; } catch (_) { return false; }
    });

    // Hydrate #site-header if empty or legacy (3 Main Categories + Sub-Category Dropdowns)
    const hdr = document.getElementById('site-header');
    if (hdr && (!hdr.children.length || (!hdr.querySelector('.cr-header-cats') && hdr.getAttribute('data-header-source') !== 'index.html'))) {
      injectOptimizedHeaderStyles();
      if (!document.querySelector('.cr-skip-link')) {
        document.body.insertAdjacentHTML('afterbegin', '<a href=""#web-app-shell"" class=""cr-skip-link"">Skip to main content</a>');
      }
      const logoSrc = (navConfig && navConfig.header && navConfig.header.logo_url) || RECT_LOGO;
      hdr.className = 'cr-header';
      hdr.setAttribute('role', 'banner');
      hdr.innerHTML =
        '<div class=""cr-header-top"">' +
          '<a href=""/"" class=""cr-brand"" aria-label=""ConvRank Home"">' +
            '<img src=""' + logoSrc + '"" alt=""ConvRank Logo"" width=""160"" height=""40"" fetchpriority=""high"" decoding=""async"">' +
          '</a>' +
          '<div class=""cr-header-actions"">' +
            '<a href=""/all-tools-directory.html"" class=""cr-nav-cta"">All Tools (167)</a>' +
            '<button type=""button"" class=""cr-icon-btn"" data-theme-toggle aria-pressed=""false"" aria-label=""Toggle Dark or Light Theme"">&#x1F313;</button>' +
            '<button type=""button"" class=""cr-icon-btn cr-mobile-only"" data-mobile-menu-toggle aria-expanded=""false"" aria-controls=""cr-mobile-drawer"" aria-label=""Open Menu"">&#x2630;</button>' +
          '</div>' +
        '</div>' +
        '<nav class=""cr-header-cats"" aria-label=""Main Categories"">' + renderDesktopNav(NAV_TREE) + '</nav>' +
        '<nav id=""cr-mobile-drawer"" class=""cr-mobile-drawer"" aria-hidden=""true"" aria-label=""Mobile Navigation"" style=""display:none;"">' +
          '<a href=""/all-tools-directory.html"">All Tools Directory (167)</a>' + renderMobileNav(NAV_TREE) +
        '</nav>';
      applyTheme(document.documentElement.getAttribute('data-theme') || savedTheme);
      highlightActiveNav();
    }

    // Hydrate #site-footer if empty or legacy (matching PAGE-HOME 4-column footer)
    const ftr = document.getElementById('site-footer');
    if (ftr && (!ftr.children.length || (!ftr.querySelector('.cr-footer-grid') && ftr.getAttribute('data-footer-source') !== 'index.html'))) {
      injectOptimizedHeaderStyles();
      const sqLogo = (navConfig && navConfig.footer && navConfig.footer.app_icon_url) || SQUARE_LOGO;
      ftr.className = 'cr-footer';
      ftr.setAttribute('role', 'contentinfo');
      ftr.innerHTML =
        '<div class=""cr-footer-grid"">' +
          '<div class=""cr-footer-col"">' +
            '<a href=""/"" class=""cr-footer-brand""><img src=""' + sqLogo + '"" alt=""ConvRank Icon"" width=""36"" height=""36"" loading=""lazy""><span>ConvRank</span></a>' +
            '<p>Zero-PII client-side web apps &amp; compliance tools built by <a href=""https://www.linkedin.com/in/sebugero/"" target=""_blank"" rel=""noopener noreferrer"">Carlo G. Sebugero</a>.</p>' +
            '<div class=""cr-footer-social"">' +
              '<a href=""https://www.facebook.com/convrank"" target=""_blank"" rel=""noopener noreferrer"" aria-label=""Facebook"">Facebook</a>' +
              '<a href=""https://www.linkedin.com/company/convrank/"" target=""_blank"" rel=""noopener noreferrer"" aria-label=""LinkedIn"">LinkedIn</a>' +
              '<a href=""https://t.me/convrank"" target=""_blank"" rel=""noopener noreferrer"" aria-label=""Telegram"">Telegram</a>' +
              '<a href=""https://x.com/ConvRank"" target=""_blank"" rel=""noopener noreferrer"" aria-label=""X"">X</a>' +
            '</div>' +
          '</div>' +
          '<div class=""cr-footer-col""><h3>Main Categories</h3><ul>' +
            '<li><a href=""/igaming-hub.html"">iGaming</a></li>' +
            '<li><a href=""/seo-software-hub.html"">SEO Software</a></li>' +
            '<li><a href=""/business-hub.html"">Business</a></li>' +
            '<li><a href=""/ecommerce-hub.html"">Ecommerce</a></li>' +
            '<li><a href=""/analytics-tools-hub.html"">Analytics Tools</a></li>' +
            '<li><a href=""/ai-software-hub.html"">AI Software</a></li>' +
            '<li><a href=""/finance-hub.html"">Finance</a></li>' +
            '<li><a href=""/career-tools-hub.html"">Career Tools</a></li>' +
          '</ul></div>' +
          '<div class=""cr-footer-col""><h3>Core Pages</h3><ul>' +
            '<li><a href=""/"">Home &amp; Directory</a></li>' +
            '<li><a href=""/all-tools-directory.html"">All Apps Directory</a></li>' +
            '<li><a href=""/guides-compliance-hub.html"">Guides &amp; Compliance</a></li>' +
            '<li><a href=""/about-convrank.html"">About ConvRank</a></li>' +
            '<li><a href=""/contact-support.html"">Contact &amp; Support</a></li>' +
            '<li><a href=""/html-sitemap.html"">HTML Sitemap</a></li>' +
            '<li><a href=""/sitemap.xml"">XML Sitemap</a></li>' +
          '</ul></div>' +
          '<div class=""cr-footer-col""><h3>Legal &amp; Compliance</h3><ul>' +
            '<li><a href=""/privacy-policy.html"">Privacy Policy</a></li>' +
            '<li><a href=""/terms-of-service.html"">Terms of Service</a></li>' +
            '<li><a href=""/disclaimer-compliance-notice.html"">Disclaimer &amp; Compliance</a></li>' +
            '<li><a href=""/cookie-localstorage-policy.html"">Cookie Policy</a></li>' +
            '<li><a href=""/security-client-side-architecture.html"">Security Architecture</a></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class=""cr-footer-bottom""><span>&copy; 2026 ConvRank &bull; Architected by <a href=""https://www.linkedin.com/in/sebugero/"" target=""_blank"" rel=""noopener noreferrer"">Carlo G. Sebugero</a>. Zero-PII Client-Side Architecture &bull; 33 Site Pages &amp; 167 Web Apps.</span></div>';
    }

    // Hydrate #cr-breadcrumb if empty
    const bc = document.getElementById('cr-breadcrumb');
    if (bc && !bc.children.length) {
      const crumbs = [{ name: 'Home', url: '/' }];
      if (currentItem && pathname !== '/') {
        const cats = (navConfig && navConfig.header && navConfig.header.categories) || [];
        const hub = cats.find((c) => c.name === currentItem.category);
        if (hub && hub.hub_url && new URL(hub.hub_url).pathname !== pathname) {
          crumbs.push({ name: hub.name, url: hub.hub_url });
        }
        crumbs.push({ name: currentItem.title || document.title, url: window.location.href });
      }
      bc.innerHTML = '<ol class=""cr-breadcrumb-list"" style=""display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:8px 24px;font-size:13px;"">' +
        crumbs.map((c, idx) => idx === crumbs.length - 1
          ? '<li aria-current=""page"">' + c.name + '</li>'
          : '<li><a href=""' + c.url + '"">' + c.name + '</a> <span aria-hidden=""true"">/</span></li>'
        ).join('') + '</ol>';
    }

    // Hydrate #related-apps if empty
    const rel = document.getElementById('related-apps');
    if (rel && !rel.children.length && currentItem && items.length) {
      const siblings = items.filter((i) => i.category === currentItem.category && i.id !== currentItem.id).slice(0, 4);
      if (siblings.length) {
        const iconUrl = (navConfig && navConfig.footer && navConfig.footer.app_icon_url) || SQUARE_LOGO;
        rel.innerHTML = '<h2>Related Tools</h2><div class=""cr-related-grid"">' +
          siblings.map((s) => '<a class=""cr-related-card"" href=""' + s.url + '""><img src=""' + iconUrl + '"" alt=""ConvRank"" width=""24"" height=""24"" loading=""lazy""><span>' + s.title + '</span></a>').join('') +
          '</div>';
      }
    }

    // Hydrate #cr-monetag-bar
    const adBar = document.getElementById('cr-monetag-bar');
    if (adBar && navConfig && navConfig.ad_config) {
      let dismissed = false;
      try { dismissed = localStorage.getItem(AD_DISMISS_KEY) === '1'; } catch (_) {}
      if (dismissed) {
        adBar.style.display = 'none';
      } else if (!adBar.innerHTML.trim()) {
        adBar.innerHTML = '<span class=""cr-ad-badge"">Sponsored</span>' +
          '<a href=""' + navConfig.ad_config.direct_link + '"" target=""_blank"" rel=""noopener noreferrer sponsored"">Explore Featured Partner Offer</a>' +
          '<button type=""button"" aria-label=""Dismiss ad"" data-dismiss-ad>&times;</button>';
        adBar.querySelector('[data-dismiss-ad]').addEventListener('click', () => {
          adBar.style.display = 'none';
          try { localStorage.setItem(AD_DISMISS_KEY, '1'); } catch (_) {}
        });
      }
    }
  });

  // 3. Offline PWA Service Worker Registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
})();"