(() => {
  const doc = document;
  const win = window;
  const isIframe = (() => {
    try { return win.self !== win.top; } catch (_) { return true; }
  })();

  const isAppOnlyRoute = () => {
    const path = (win.location && win.location.pathname) || '';
    const appCore = doc.getElementById('cr-app-core');
    const shell = doc.getElementById('web-app-shell');
    return (
      isIframe ||
      path.startsWith('/apps/') ||
      doc.body?.dataset?.layout === 'app-only' ||
      appCore?.dataset?.appOnly === 'true' ||
      shell?.dataset?.appOnly === 'true' ||
      doc.querySelector('meta[name="cr-shell"][content="app-only"]') !== null
    );
  };

  function suppressMount(id, reason) {
    const el = doc.getElementById(id);
    if (!el) return;
    el.dataset.crSuppressed = reason;
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('display', 'none', 'important');
    el.replaceChildren();
  }

  async function mountPartial(targetId, url, guardFn) {
    const el = doc.getElementById(targetId);
    if (!el) return;
    if (guardFn && guardFn()) {
      suppressMount(targetId, 'app-only-or-iframe');
      return;
    }
    if (el.dataset.crMounted === '1') return;
    try {
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) return;
      const html = await res.text();
      if (guardFn && guardFn()) {
        suppressMount(targetId, 'race-guard');
        return;
      }
      el.innerHTML = html;
      el.dataset.crMounted = '1';
    } catch (_) {}
  }

  function syncTheme() {
    let saved = null;
    try { saved = localStorage.getItem('cr_theme'); } catch (_) {}
    const theme = saved || doc.documentElement.getAttribute('data-theme') || 'slate';
    doc.documentElement.setAttribute('data-theme', theme);
  }

  function initLayoutLoader() {
    syncTheme();
    const appOnly = isAppOnlyRoute();
    mountPartial('site-header', '/shared/header.html', () => isAppOnlyRoute());
    mountPartial('site-footer', '/shared/footer.html', () => isAppOnlyRoute());
    if (appOnly) {
      suppressMount('site-header', 'init');
      suppressMount('site-footer', 'init');
      const observer = new MutationObserver(() => {
        if (isAppOnlyRoute()) {
          suppressMount('site-header', 'observer');
          suppressMount('site-footer', 'observer');
        }
      });
      observer.observe(doc.body || doc.documentElement, { childList: true, subtree: false });
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initLayoutLoader, { once: true });
  } else {
    initLayoutLoader();
  }
})();