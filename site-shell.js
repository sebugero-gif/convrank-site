/**
 * ConvRank Shared Site Shell & Client Hydrator
 * Path: /site-shell.js
 * Zero-dependency vanilla JS.
 */
(function () {
  'use strict';

  const CONFIG = {
    headerMount: '#site-header',
    footerMount: '#site-footer',
    headerPartialUrl: '/partials/header.html',
    footerPartialUrl: '/partials/footer.html',
    navConfigUrl: '/nav-config.json',
    searchIndexUrl: '/search-index.json',
    horizontalLogoUrl: '/assets/convrank-logo.png',
    squareIconUrl: '/assets/convrank-icon.png',
    monetagSelectors: [
      '#monetag-sticky-bar',
      '.monetag-bar',
      '.monetag-sticky-footer',
      '[data-monetag-bar]',
    ],
  };

  /* --------------------------------------------------------------------------
   * 1. BRAND LOGOS & FAVICON SYNC
   * -------------------------------------------------------------------------- */
  function syncBrandAssets() {
    // Sync square favicon & apple-touch-icon in <head>
    const head = document.head || document.getElementsByTagName('head')[0];
    if (head) {
      let iconLink = head.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        iconLink.type = 'image/png';
        head.appendChild(iconLink);
      }
      if (!iconLink.getAttribute('href') || iconLink.getAttribute('href').includes('favicon.ico')) {
        iconLink.href = CONFIG.squareIconUrl;
      }

      let appleIcon = head.querySelector('link[rel="apple-touch-icon"]');
      if (!appleIcon) {
        appleIcon = document.createElement('link');
        appleIcon.rel = 'apple-touch-icon';
        appleIcon.href = CONFIG.squareIconUrl;
        head.appendChild(appleIcon);
      }
    }

    // Sync horizontal ConvRank logo in #site-header and #site-footer
    const logoImgs = document.querySelectorAll(
      `${CONFIG.headerMount} img[data-brand-logo], ${CONFIG.footerMount} img[data-brand-logo], ` +
      `${CONFIG.headerMount} .brand-logo img, ${CONFIG.footerMount} .brand-logo img`
    );
    logoImgs.forEach((img) => {
      if (!img.getAttribute('src')) {
        img.src = CONFIG.horizontalLogoUrl;
      }
      if (!img.getAttribute('alt')) {
        img.alt = 'ConvRank';
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 2. PARTIAL FALLBACK LOADER (For Local Dev / Non-Edge Environments)
   * -------------------------------------------------------------------------- */
  async function ensurePartialsLoaded() {
    const headerEl = document.querySelector(CONFIG.headerMount);
    const footerEl = document.querySelector(CONFIG.footerMount);

    const tasks = [];

    if (headerEl && headerEl.getAttribute('data-edge-hydrated') !== 'true' && headerEl.innerHTML.trim() === '') {
      tasks.push(
        fetch(CONFIG.headerPartialUrl)
          .then((res) => (res.ok ? res.text() : ''))
          .then((html) => {
            if (html) {
              headerEl.innerHTML = html;
              headerEl.setAttribute('data-client-hydrated', 'true');
            }
          })
          .catch(() => {})
      );
    }

    if (footerEl && footerEl.getAttribute('data-edge-hydrated') !== 'true' && footerEl.innerHTML.trim() === '') {
      tasks.push(
        fetch(CONFIG.footerPartialUrl)
          .then((res) => (res.ok ? res.text() : ''))
          .then((html) => {
            if (html) {
              footerEl.innerHTML = html;
              footerEl.setAttribute('data-client-hydrated', 'true');
            }
          })
          .catch(() => {})
      );
    }

    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  }

  /* --------------------------------------------------------------------------
   * 3. 1-ROW MEGA-MENU HYDRATION (/nav-config.json)
   * -------------------------------------------------------------------------- */
  async function hydrateMegaMenu() {
    const navContainer = document.querySelector('[data-mega-menu], #primary-nav-list, .convrank-nav-list');
    if (!navContainer) return;

    try {
      const res = await fetch(CONFIG.navConfigUrl);
      if (!res.ok) return;
      const navData = await res.json();
      const items = Array.isArray(navData) ? navData : navData.items || navData.categories || [];
      if (!items.length) return;

      // Render 1-Row Mega-Menu items if container expects dynamic population
      if (navContainer.hasAttribute('data-nav-dynamic') || navContainer.children.length === 0) {
        navContainer.innerHTML = items
          .map((cat) => {
            const links = (cat.links || cat.items || [])
              .map(
                (link) => `
                <li>
                  <a href="${escapeHtml(link.url || link.href || '#')}" class="mega-menu-link">
                    <span class="mega-link-title">${escapeHtml(link.title || link.label || '')}</span>
                    ${link.badge ? `<span class="mega-link-badge">${escapeHtml(link.badge)}</span>` : ''}
                    ${link.description ? `<span class="mega-link-desc">${escapeHtml(link.description)}</span>` : ''}
                  </a>
                </li>`
              )
              .join('');

            return `
              <li class="nav-item has-mega-menu" data-nav-key="${escapeHtml(cat.id || cat.label || '')}">
                <button type="button" class="nav-trigger" aria-expanded="false">
                  <span>${escapeHtml(cat.label || cat.title || '')}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <div class="mega-dropdown" hidden>
                  <div class="mega-dropdown-inner">
                    <ul class="mega-dropdown-grid">${links}</ul>
                  </div>
                </div>
              </li>`;
          })
          .join('');
      }

      bindMegaMenuInteractions();
    } catch (_) {
      bindMegaMenuInteractions();
    }
  }

  function bindMegaMenuInteractions() {
    const navItems = document.querySelectorAll('.has-mega-menu');
    navItems.forEach((item) => {
      const trigger = item.querySelector('.nav-trigger');
      const dropdown = item.querySelector('.mega-dropdown');
      if (!trigger || !dropdown) return;

      const openMenu = () => {
        closeAllMenus(item);
        trigger.setAttribute('aria-expanded', 'true');
        dropdown.hidden = false;
        item.classList.add('is-open');
      };

      const closeMenu = () => {
        trigger.setAttribute('aria-expanded', 'false');
        dropdown.hidden = true;
        item.classList.remove('is-open');
      };

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        isOpen ? closeMenu() : openMenu();
      });

      item.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) openMenu();
      });

      item.addEventListener('mouseleave', () => {
        if (window.innerWidth >= 1024) closeMenu();
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.has-mega-menu')) {
        closeAllMenus(null);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus(null);
      }
    });

    // Mobile drawer toggle
    const mobileToggle = document.querySelector('[data-mobile-menu-toggle], .mobile-menu-toggle');
    const mobileDrawer = document.querySelector('[data-mobile-menu-drawer], .mobile-menu-drawer');
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', () => {
        const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
        mobileToggle.setAttribute('aria-expanded', String(!expanded));
        mobileDrawer.hidden = expanded;
        document.body.classList.toggle('nav-drawer-open', !expanded);
      });
    }
  }

  function closeAllMenus(exceptItem) {
    document.querySelectorAll('.has-mega-menu').forEach((item) => {
      if (item === exceptItem) return;
      const trigger = item.querySelector('.nav-trigger');
      const dropdown = item.querySelector('.mega-dropdown');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (dropdown) dropdown.hidden = true;
      item.classList.remove('is-open');
    });
  }

  /* --------------------------------------------------------------------------
   * 4. LIVE SEARCH HYDRATION (/search-index.json)
   * -------------------------------------------------------------------------- */
  function initLiveSearch() {
    const searchInputs = document.querySelectorAll('[data-shell-search-input], #site-search-input');
    if (!searchInputs.length) return;

    let searchIndexCache = null;
    let fetchPromise = null;

    const loadIndex = () => {
      if (searchIndexCache) return Promise.resolve(searchIndexCache);
      if (!fetchPromise) {
        fetchPromise = fetch(CONFIG.searchIndexUrl)
          .then((res) => (res.ok ? res.json() : []))
          .then((data) => {
            searchIndexCache = Array.isArray(data) ? data : data.entries || data.items || [];
            return searchIndexCache;
          })
          .catch(() => []);
      }
      return fetchPromise;
    };

    searchInputs.forEach((input) => {
      const wrapper = input.closest('[data-shell-search]') || input.parentElement;
      let resultsBox = wrapper ? wrapper.querySelector('[data-shell-search-results]') : null;

      if (!resultsBox && wrapper) {
        resultsBox = document.createElement('div');
        resultsBox.setAttribute('data-shell-search-results', '');
        resultsBox.className = 'shell-search-results';
        resultsBox.hidden = true;
        wrapper.appendChild(resultsBox);
      }

      input.addEventListener('focus', loadIndex, { once: true });

      input.addEventListener('input', async () => {
        const query = input.value.trim().toLowerCase();
        if (!query || query.length < 2) {
          if (resultsBox) {
            resultsBox.hidden = true;
            resultsBox.innerHTML = '';
          }
          return;
        }

        const index = await loadIndex();
        const matches = index
          .filter((entry) => {
            const haystack = [
              entry.title,
              entry.category,
              entry.description,
              Array.isArray(entry.keywords) ? entry.keywords.join(' ') : entry.keywords,
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();
            return haystack.includes(query);
          })
          .slice(0, 8);

        if (!resultsBox) return;

        if (!matches.length) {
          resultsBox.innerHTML = `<div class="shell-search-empty">No matching tools or guides found for "${escapeHtml(input.value.trim())}"</div>`;
          resultsBox.hidden = false;
          return;
        }

        resultsBox.innerHTML = matches
          .map(
            (item) => `
            <a href="${escapeHtml(item.url || '#')}" class="shell-search-item">
              <div class="shell-search-item-top">
                <span class="shell-search-title">${escapeHtml(item.title || '')}</span>
                ${item.category ? `<span class="shell-search-cat">${escapeHtml(item.category)}</span>` : ''}
              </div>
              ${item.description ? `<p class="shell-search-desc">${escapeHtml(item.description)}</p>` : ''}
            </a>`
          )
          .join('');
        resultsBox.hidden = false;
      });

      document.addEventListener('click', (e) => {
        if (wrapper && !wrapper.contains(e.target) && resultsBox) {
          resultsBox.hidden = true;
        }
      });
    });

    // Cmd/Ctrl + K shortcut to focus site search
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const targetInput = document.querySelector('[data-shell-search-input], #site-search-input');
        if (targetInput) {
          e.preventDefault();
          targetInput.focus();
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 5. MONETAG 56PX BAR SUPPRESSION (Unlock State & Print)
   * -------------------------------------------------------------------------- */
  function initMonetagSuppression() {
    // Inject print & unlock suppression styles
    const styleId = 'convrank-monetag-suppression-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        html.convrank-unlocked #monetag-sticky-bar,
        html.convrank-unlocked .monetag-bar,
        html.convrank-unlocked .monetag-sticky-footer,
        html.convrank-unlocked [data-monetag-bar],
        html.convrank-printing #monetag-sticky-bar,
        html.convrank-printing .monetag-bar,
        html.convrank-printing .monetag-sticky-footer,
        html.convrank-printing [data-monetag-bar] {
          display: none !important;
          height: 0 !important;
          visibility: hidden !important;
        }
        html.convrank-unlocked body,
        html.convrank-printing body {
          padding-bottom: 0 !important;
        }
        @media print {
          #monetag-sticky-bar,
          .monetag-bar,
          .monetag-sticky-footer,
          [data-monetag-bar],
          #site-header,
          #site-footer {
            display: none !important;
          }
          body {
            padding-bottom: 0 !important;
          }
        }
      `;
      document.head.appendChild(style);
    }

    const isUnlocked = () => {
      try {
        return (
          localStorage.getItem('convrank_unlocked') === 'true' ||
          localStorage.getItem('convrank_pro_unlocked') === '1' ||
          sessionStorage.getItem('convrank_unlocked') === 'true' ||
          document.documentElement.hasAttribute('data-unlocked')
        );
      } catch (_) {
        return false;
      }
    };

    const applySuppression = () => {
      const unlocked = isUnlocked();
      document.documentElement.classList.toggle('convrank-unlocked', unlocked);
      if (unlocked) {
        CONFIG.monetagSelectors.forEach((sel) => {
          document.querySelectorAll(sel).forEach((el) => {
            el.style.setProperty('display', 'none', 'important');
          });
        });
      }
    };

    applySuppression();
    window.addEventListener('storage', applySuppression);
    window.addEventListener('convrank:unlocked', applySuppression);

    window.addEventListener('beforeprint', () => {
      document.documentElement.classList.add('convrank-printing');
    });
    window.addEventListener('afterprint', () => {
      document.documentElement.classList.remove('convrank-printing');
    });
  }

  /* --------------------------------------------------------------------------
   * 6. ANTI-COPY & DEVTOOLS SHORTCUT PROTECTION
   * Preserves <input>, <textarea>, <select>, [contenteditable], & 1-click copy buttons
   * -------------------------------------------------------------------------- */
  function initAntiCopyProtection() {
    const isInteractiveFormOrCopyControl = (target) => {
      if (!target || !(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'input, textarea, select, [contenteditable="true"], [data-copy], [data-copy-target], .copy-btn, .btn-copy, [data-allow-copy]'
        )
      );
    };

    // Disable right-click context menu on non-input UI/source areas
    document.addEventListener('contextmenu', (e) => {
      if (isInteractiveFormOrCopyControl(e.target)) return;
      e.preventDefault();
    });

    // Block DevTools & View-Source shortcuts: F12, Ctrl/Cmd+Shift+I/J/C, Ctrl/Cmd+U
    document.addEventListener('keydown', (e) => {
      const key = (e.key || '').toUpperCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // F12
      if (key === 'F12') {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + Shift + I / J / C
      if (ctrlOrMeta && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + U (View Source)
      if (ctrlOrMeta && !e.shiftKey && key === 'U') {
        e.preventDefault();
        return;
      }

      // Block Ctrl/Cmd + C outside form controls and explicit copy-allowed zones
      if (ctrlOrMeta && !e.shiftKey && key === 'C') {
        if (isInteractiveFormOrCopyControl(e.target)) return;
        const activeEl = document.activeElement;
        if (isInteractiveFormOrCopyControl(activeEl)) return;
        e.preventDefault();
      }
    });

    // Prevent clipboard copy event on protected UI/source areas while allowing 1-click copy buttons
    document.addEventListener('copy', (e) => {
      if (isInteractiveFormOrCopyControl(e.target)) return;
      const activeEl = document.activeElement;
      if (isInteractiveFormOrCopyControl(activeEl)) return;
      // Allow programmatic execCommand('copy') triggered inside a 1-click copy button click handler
      if (window.__convrankAllowProgrammaticCopy) return;
      e.preventDefault();
    });
  }

  /* --------------------------------------------------------------------------
   * UTILITIES & BOOTSTRAP
   * -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function boot() {
    initAntiCopyProtection();
    initMonetagSuppression();
    await ensurePartialsLoaded();
    syncBrandAssets();
    await hydrateMegaMenu();
    initLiveSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();