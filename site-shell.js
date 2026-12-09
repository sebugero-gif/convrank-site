(function () {
  if (document.getElementById('cr-fixed-header')) return;

  const path = (window.location.pathname.replace(/\/+$/, '') || '/').toLowerCase();

  const style = document.createElement('style');
  style.id = 'cr-site-shell-styles';
  style.textContent = `
    :root {
      --cr-header-h: 64px;
      --cr-footer-h: 46px;
      --cr-monetag-h: 56px;
    }
    body.cr-shell-active {
      padding-top: var(--cr-header-h) !important;
      padding-bottom: calc(var(--cr-footer-h) + var(--cr-monetag-h) + 16px) !important;
      background-color: #090D16;
      color: #F8FAFC;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    #cr-fixed-header {
      position: fixed;
      top: 0; left: 0; right: 0;
      height: var(--cr-header-h);
      z-index: 9990;
      background: rgba(9, 13, 22, 0.96);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(30, 41, 59, 0.9);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .cr-nav-link {
      color: #cbd5e1;
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      padding: 6px 8px;
      border-radius: 6px;
      transition: color 0.15s, background 0.15s;
    }
    .cr-nav-link:hover, .cr-nav-link.active {
      color: #10B981;
      background: rgba(16, 185, 129, 0.08);
    }
    .cr-dropdown {
      position: relative;
      display: inline-block;
    }
    .cr-dropdown-menu {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 215px;
      background: #111827;
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 6px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
      z-index: 9995;
    }
    .cr-dropdown:hover .cr-dropdown-menu,
    .cr-dropdown:focus-within .cr-dropdown-menu {
      display: block;
    }
    .cr-dropdown-menu a {
      display: block;
      padding: 7px 10px;
      border-radius: 6px;
      color: #e2e8f0;
      text-decoration: none;
      font-size: 12px;
    }
    .cr-dropdown-menu a:hover {
      background: #1e293b;
      color: #10B981;
    }
    #cr-fixed-footer {
      position: fixed;
      bottom: var(--cr-monetag-h);
      left: 0; right: 0;
      height: var(--cr-footer-h);
      z-index: 9985;
      background: rgba(9, 13, 22, 0.96);
      backdrop-filter: blur(10px);
      border-top: 1px solid rgba(30, 41, 59, 0.9);
      display: flex;
      align-items: center;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    #convrank-footer-banner {
      position: fixed;
      bottom: 0; left: 0;
      width: 100%;
      height: var(--cr-monetag-h);
      background: #0f172a;
      border-top: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 0 16px;
      z-index: 9999;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    @media (max-width: 720px) {
      .cr-hide-mobile { display: none !important; }
    }
    @media (max-height: 540px) {
      #cr-fixed-footer { position: static; }
      body.cr-shell-active {
        padding-bottom: calc(var(--cr-monetag-h) + 16px) !important;
      }
    }
  `;
  document.head.appendChild(style);
  document.body.classList.add('cr-shell-active');

  document.querySelectorAll('body > header, body > footer, #convrank-footer-ad, #convrank-footer-banner').forEach(el => el.remove());

  const categories = [
    { href: '/tools/igaming', label: 'Betting & Casino (iGaming)' },
    { href: '/tools/local-seo', label: 'Local Business (Local SEO)' },
    { href: '/tools/saas', label: 'Software Tools (SaaS)' },
    { href: '/tools/e-commerce', label: 'Online Stores (E-Commerce)' },
    { href: '/tools/regex', label: 'Regex Studios (GSC/GA4/SF)' },
    { href: '/tools/analytics', label: 'Analytics & Reporting' },
    { href: '/tools/b2b-seo', label: 'B2B SEO & Link Equity' },
    { href: '/tools/general-seo', label: 'General SEO & GEO Tools' },
    { href: '/tools/lifestyle', label: 'Lifestyle Planners' },
    { href: '/tools/kids', label: 'Kids Learning & Games' }
  ];

  const header = document.createElement('header');
  header.id = 'cr-fixed-header';
  header.innerHTML = `
    <div style="max-width:72rem;margin:0 auto;padding:0 16px;height:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;flex-shrink:0;">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="32" height="32" fill="none">
          <defs>
            <linearGradient id="cr-shell-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#10B981"/>
              <stop offset="100%" stop-color="#3B82F6"/>
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="34" height="34" rx="9" fill="#111827" stroke="url(#cr-shell-grad)" stroke-width="1.8"/>
          <path d="M17.5 11.5C16.2 10.6 14.7 10.1 13.1 10.1C9.1 10.1 6.2 13.2 6.2 18C6.2 22.8 9.1 25.9 13.1 25.9C14.7 25.9 16.2 25.4 17.5 24.5" stroke="#10B981" stroke-width="3" stroke-linecap="round"/>
          <path d="M20 25.9V10.4H25.1C27.9 10.4 29.8 12.1 29.8 14.7C29.8 17.3 27.9 19 25.1 19H20" stroke="#F8FAFC" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M24.2 19.1L30.1 25.9" stroke="#3B82F6" stroke-width="2.9" stroke-linecap="round"/>
        </svg>
        <span style="font-weight:800;font-size:17px;letter-spacing:-0.02em;color:#fff;">Convert<span style="color:#10B981;">Rank</span></span>
      </a>

      <nav aria-label="Main Menu" style="display:flex;align-items:center;gap:4px;">
        <a href="/" class="cr-nav-link ${path === '/' ? 'active' : ''}">Home</a>
        <a href="/tools" class="cr-nav-link ${path === '/tools' ? 'active' : ''}">All Tools</a>

        <div class="cr-dropdown cr-hide-mobile">
          <button type="button" class="cr-nav-link" style="background:none;border:none;cursor:pointer;">
            Categories &#9662;
          </button>
          <div class="cr-dropdown-menu">
            ${categories.map(c => `<a href="${c.href}">${c.label}</a>`).join('')}
          </div>
        </div>

        <a href="/about" class="cr-nav-link cr-hide-mobile ${path === '/about' ? 'active' : ''}">About</a>
        <a href="/contact" class="cr-nav-link cr-hide-mobile ${path === '/contact' ? 'active' : ''}">Contact</a>
      </nav>

      <a href="/tools" style="flex-shrink:0;padding:7px 13px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;color:#fff;background:linear-gradient(90deg,#10B981,#2563EB);">
        Explore Apps
      </a>
    </div>
  `;
  document.body.prepend(header);

  const footer = document.createElement('footer');
  footer.id = 'cr-fixed-footer';
  footer.innerHTML = `
    <div style="max-width:72rem;width:100%;margin:0 auto;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;color:#94a3b8;">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
        &copy; 2026 <strong style="color:#e2e8f0;">ConvertRank</strong>
      </span>
      <nav aria-label="Footer Menu" style="display:flex;align-items:center;gap:14px;font-size:12px;flex-shrink:0;">
        <a href="/about" style="color:#cbd5e1;text-decoration:none;">About</a>
        <a href="/contact" style="color:#cbd5e1;text-decoration:none;">Contact</a>
        <a href="/privacy-policy" style="color:#cbd5e1;text-decoration:none;">Privacy Policy</a>
        <a href="/terms" style="color:#cbd5e1;text-decoration:none;">Terms</a>
        <a href="/editorial-policy" class="cr-hide-mobile" style="color:#10B981;text-decoration:none;">Compliance &amp; Disclaimer</a>
      </nav>
    </div>
  `;
  document.body.appendChild(footer);

  const banner = document.createElement('div');
  banner.id = 'convrank-footer-banner';
  banner.innerHTML = `
    <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;background:#1e293b;padding:2px 6px;border-radius:4px;flex-shrink:0;">Sponsored</span>
    <a href="https://uplcm.com/4/12455248" target="_blank" rel="nofollow sponsored noopener" style="color:#f8fafc;font-size:13px;font-weight:500;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
      Explore Recommended SEO &amp; Growth Tools &rarr;
    </a>
    <button type="button" id="cr-close-monetag" aria-label="Close banner" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;padding:4px 8px;line-height:1;flex-shrink:0;">&times;</button>
  `;
  document.body.appendChild(banner);

  document.getElementById('cr-close-monetag').addEventListener('click', function () {
    banner.style.display = 'none';
    footer.style.bottom = '0px';
    document.body.style.setProperty('padding-bottom', '62px', 'important');
  });
})();
