(function () {
  'use strict';

  var CONFIG = {
    headerUrl: '/shared/header.html',
    footerUrl: '/shared/footer.html',
    searchIndexUrl: '/shared/search-index.json',
    themeStorageKey: 'cr_theme_mode',
    lightClass: 'cr-light',
    maxSearchResults: 12
  };

  var state = {
    searchItems: [],
    searchLoaded: false,
    searchLoading: false,
    activeDropdown: null,
    mobileMenuOpen: false,
    sharePopoverOpen: false
  };

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (err) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (err) {
      // Storage unavailable in restricted context
    }
  }

  function removeLegacyShellStyles() {
    var legacyStyles = document.querySelectorAll('style#cr-shell-styles, #cr-shell-styles');
    for (var i = 0; i < legacyStyles.length; i += 1) {
      var node = legacyStyles[i];
      if (node && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    }
  }

  function applyTheme(mode) {
    var isLight = mode === 'light';
    var targets = [document.documentElement, document.body];
    for (var i = 0; i < targets.length; i += 1) {
      if (targets[i] && targets[i].classList) {
        targets[i].classList.toggle(CONFIG.lightClass, isLight);
      }
    }
    if (document.documentElement) {
      document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    }
    safeSetStorage(CONFIG.themeStorageKey, isLight ? 'light' : 'dark');
    syncThemeToggleLabels(isLight);
  }

  function syncThemeToggleLabels(isLight) {
    var toggles = document.querySelectorAll(
      '[data-cr-theme-toggle], #cr-theme-toggle, .cr-theme-toggle, button[aria-label*="theme" i], button[aria-label*="mode" i]'
    );
    for (var i = 0; i < toggles.length; i += 1) {
      var btn = toggles[i];
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('data-active-theme', isLight ? 'light' : 'dark');
    }
  }

  function initTheme() {
    var saved = safeGetStorage(CONFIG.themeStorageKey);
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
      return;
    }
    var hasLightClass =
      (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains(CONFIG.lightClass)) ||
      (document.body && document.body.classList && document.body.classList.contains(CONFIG.lightClass));
    applyTheme(hasLightClass ? 'light' : 'dark');
  }

  function sanitizePartialHtml(htmlText, stripTags) {
    var template = document.createElement('template');
    template.innerHTML = String(htmlText || '').trim();
    var frag = template.content;
    for (var i = 0; i < stripTags.length; i += 1) {
      var matches = frag.querySelectorAll(stripTags[i]);
      for (var j = 0; j < matches.length; j += 1) {
        if (matches[j].parentNode) {
          matches[j].parentNode.removeChild(matches[j]);
        }
      }
    }
    return frag;
  }

  function swapTargetWithFragment(targetEl, fragment, fallbackTag, fallbackId) {
    if (!targetEl || !targetEl.parentNode) {
      return null;
    }
    var wrapper = document.createElement('div');
    wrapper.appendChild(fragment);

    var semanticEl = wrapper.querySelector(fallbackTag);
    var replacement;
    if (semanticEl) {
      replacement = semanticEl;
    } else if (wrapper.firstElementChild) {
      replacement = wrapper.firstElementChild;
    } else {
      replacement = document.createElement(fallbackTag);
      replacement.innerHTML = wrapper.innerHTML;
    }

    replacement.id = fallbackId;
    if (!replacement.getAttribute('data-cr-mounted')) {
      replacement.setAttribute('data-cr-mounted', 'true');
    }

    targetEl.outerHTML = replacement.outerHTML;
    return document.getElementById(fallbackId);
  }

  function fetchPartialText(url) {
    return new Promise(function (resolve) {
      if (typeof window.fetch !== 'function') {
        resolve('');
        return;
      }
      window
        .fetch(url, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res || !res.ok) {
            return '';
          }
          return res.text();
        })
        .then(function (txt) {
          resolve(txt || '');
        })
        .catch(function () {
          resolve('');
        });
    });
  }

  function mountHeader() {
    var existingHeader = document.getElementById('site-header') || document.getElementById('cr-site-header');
    if (!existingHeader) {
      return Promise.resolve(null);
    }
    return fetchPartialText(CONFIG.headerUrl).then(function (html) {
      if (!html) {
        return document.getElementById('site-header');
      }
      var cleanFrag = sanitizePartialHtml(html, ['html', 'head', 'body', 'header']);
      return swapTargetWithFragment(existingHeader, cleanFrag, 'header', 'site-header');
    });
  }

  function mountFooter() {
    var existingFooter = document.getElementById('site-footer') || document.getElementById('cr-site-footer');
    if (!existingFooter) {
      return Promise.resolve(null);
    }
    return fetchPartialText(CONFIG.footerUrl).then(function (html) {
      if (!html) {
        return document.getElementById('site-footer');
      }
      var cleanFrag = sanitizePartialHtml(html, ['html', 'head', 'body', 'footer']);
      var mounted = swapTargetWithFragment(existingFooter, cleanFrag, 'footer', 'site-footer');
      updateFooterYear(mounted);
      return mounted;
    });
  }

  function updateFooterYear(footerRoot) {
    var scope = footerRoot || document;
    var yearNodes = scope.querySelectorAll('#cr-footer-year, [data-cr-year]');
    var yearStr = String(new Date().getFullYear());
    for (var i = 0; i < yearNodes.length; i += 1) {
      yearNodes[i].textContent = yearStr;
    }
  }

  function closeAllDropdowns(exceptPanel) {
    var panels = document.querySelectorAll(
      '[data-cr-dropdown-panel], .cr-dropdown, .cr-mega-panel, .cr-subcategory-menu, [data-subcategory-menu]'
    );
    for (var i = 0; i < panels.length; i += 1) {
      var panel = panels[i];
      if (exceptPanel && panel === exceptPanel) {
        continue;
      }
      panel.classList.remove('is-open', 'open', 'active');
      panel.setAttribute('aria-hidden', 'true');
      if (panel.style) {
        panel.style.display = '';
      }
    }

    var triggers = document.querySelectorAll(
      '[data-cr-dropdown-trigger], [aria-expanded][data-target], [aria-expanded][aria-controls]'
    );
    for (var j = 0; j < triggers.length; j += 1) {
      var trig = triggers[j];
      if (exceptPanel && trig.getAttribute('aria-controls') === exceptPanel.id) {
        continue;
      }
      trig.setAttribute('aria-expanded', 'false');
    }
    state.activeDropdown = exceptPanel || null;
  }

  function toggleDropdownForTrigger(triggerEl) {
    if (!triggerEl) {
      return;
    }
    var panel = null;
    var targetId = triggerEl.getAttribute('aria-controls') || triggerEl.getAttribute('data-target') || triggerEl.getAttribute('data-dropdown');
    if (targetId) {
      var cleanId = targetId.charAt(0) === '#' ? targetId.slice(1) : targetId;
      panel = document.getElementById(cleanId);
    }
    if (!panel && triggerEl.parentElement) {
      panel = triggerEl.parentElement.querySelector(
        '[data-cr-dropdown-panel], .cr-dropdown, .cr-mega-panel, .cr-subcategory-menu, [data-subcategory-menu]'
      );
    }
    if (!panel) {
      return;
    }

    var willOpen = !(panel.classList.contains('is-open') || panel.classList.contains('open'));
    closeAllDropdowns(willOpen ? panel : null);
    panel.classList.toggle('is-open', willOpen);
    panel.classList.toggle('open', willOpen);
    panel.setAttribute('aria-hidden', String(!willOpen));
    triggerEl.setAttribute('aria-expanded', String(willOpen));
    state.activeDropdown = willOpen ? panel : null;
  }

  function setMobileDrawerState(open) {
    state.mobileMenuOpen = Boolean(open);
    var drawers = document.querySelectorAll(
      '#cr-mobile-drawer, #cr-mobile-nav, [data-cr-mobile-drawer], .cr-mobile-drawer, .cr-mobile-nav'
    );
    for (var i = 0; i < drawers.length; i += 1) {
      drawers[i].classList.toggle('is-open', state.mobileMenuOpen);
      drawers[i].classList.toggle('open', state.mobileMenuOpen);
      drawers[i].setAttribute('aria-hidden', String(!state.mobileMenuOpen));
    }

    var toggles = document.querySelectorAll(
      '[data-cr-mobile-toggle], #cr-mobile-toggle, .cr-mobile-toggle, .cr-hamburger, button[aria-label*="menu" i]'
    );
    for (var j = 0; j < toggles.length; j += 1) {
      toggles[j].setAttribute('aria-expanded', String(state.mobileMenuOpen));
    }

    if (document.body && document.body.classList) {
      document.body.classList.toggle('cr-drawer-open', state.mobileMenuOpen);
    }
  }

  function setSharePopoverState(open) {
    state.sharePopoverOpen = Boolean(open);
    var popovers = document.querySelectorAll(
      '#cr-share-popover, [data-cr-share-popover], .cr-share-popover, .cr-share-menu'
    );
    for (var i = 0; i < popovers.length; i += 1) {
      popovers[i].classList.toggle('is-open', state.sharePopoverOpen);
      popovers[i].classList.toggle('open', state.sharePopoverOpen);
      popovers[i].setAttribute('aria-hidden', String(!state.sharePopoverOpen));
    }

    var btns = document.querySelectorAll(
      '[data-cr-share-toggle], #cr-share-btn, .cr-share-btn, button[data-share]'
    );
    for (var j = 0; j < btns.length; j += 1) {
      btns[j].setAttribute('aria-expanded', String(state.sharePopoverOpen));
    }
  }

  function triggerNativeOrFallbackShare(sourceEl) {
    var shareUrl = (sourceEl && sourceEl.getAttribute('data-share-url')) || window.location.href;
    var shareTitle = (sourceEl && sourceEl.getAttribute('data-share-title')) || document.title || 'ConvRank';
    var channel = sourceEl && sourceEl.getAttribute('data-share-channel');

    if (channel === 'copy') {
      copyToClipboardFallback(shareUrl);
      return;
    }
    if (channel) {
      var encodedUrl = encodeURIComponent(shareUrl);
      var encodedTitle = encodeURIComponent(shareTitle);
      var intentHref = '';
      if (channel === 'x' || channel === 'twitter') {
        intentHref = 'https://x.com/intent/tweet?url=' + encodedUrl + '&text=' + encodedTitle;
      } else if (channel === 'facebook') {
        intentHref = 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl;
      } else if (channel === 'linkedin') {
        intentHref = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl;
      } else if (channel === 'telegram') {
        intentHref = 'https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedTitle;
      }
      if (intentHref) {
        window.open(intentHref, '_blank', 'noopener,noreferrer');
        return;
      }
    }

    if (navigator && typeof navigator.share === 'function') {
      navigator
        .share({ title: shareTitle, url: shareUrl })
        .catch(function () {
          setSharePopoverState(!state.sharePopoverOpen);
        });
      return;
    }

    setSharePopoverState(!state.sharePopoverOpen);
  }

  function copyToClipboardFallback(text) {
    if (!text) {
      return;
    }
    if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(function () {
        // Fallback ignored in restricted contexts
      });
    }
  }

  function loadSearchIndex() {
    if (state.searchLoaded || state.searchLoading) {
      return Promise.resolve(state.searchItems);
    }
    if (typeof window.fetch !== 'function') {
      state.searchLoaded = true;
      return Promise.resolve([]);
    }
    state.searchLoading = true;
    return window
      .fetch(CONFIG.searchIndexUrl, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res || !res.ok) {
          return [];
        }
        return res.json();
      })
      .then(function (data) {
        state.searchLoading = false;
        state.searchLoaded = true;
        if (Array.isArray(data)) {
          state.searchItems = data;
        } else if (data && Array.isArray(data.items)) {
          state.searchItems = data.items;
        } else if (data && Array.isArray(data.tools)) {
          state.searchItems = data.tools;
        } else {
          state.searchItems = [];
        }
        return state.searchItems;
      })
      .catch(function () {
        state.searchLoading = false;
        state.searchLoaded = true;
        state.searchItems = [];
        return [];
      });
  }

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    var title = String(raw.title || raw.name || raw.label || '').trim();
    var url = String(raw.url || raw.href || raw.path || '').trim();
    var category = String(raw.category || raw.subCategory || raw.group || '').trim();
    var description = String(raw.description || raw.summary || raw.keywords || '').trim();
    if (!title && !url) {
      return null;
    }
    return {
      title: title || url,
      url: url || '/',
      category: category,
      description: description
    };
  }

  function filterSearchItems(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) {
      return [];
    }
    var matches = [];
    for (var i = 0; i < state.searchItems.length; i += 1) {
      var item = normalizeItem(state.searchItems[i]);
      if (!item) {
        continue;
      }
      var hay = (item.title + ' ' + item.category + ' ' + item.description + ' ' + item.url).toLowerCase();
      if (hay.indexOf(q) !== -1) {
        matches.push(item);
        if (matches.length >= CONFIG.maxSearchResults) {
          break;
        }
      }
    }
    return matches;
  }

  function renderSearchResults(containerEl, query, results) {
    if (!containerEl) {
      return;
    }
    var trimmed = String(query || '').trim();
    containerEl.innerHTML = '';

    if (!trimmed) {
      containerEl.classList.remove('is-open', 'open', 'active');
      containerEl.setAttribute('aria-hidden', 'true');
      return;
    }

    var list = document.createElement('ul');
    list.className = 'cr-search-results-list';
    list.setAttribute('role', 'listbox');

    if (!results || results.length === 0) {
      var emptyLi = document.createElement('li');
      emptyLi.className = 'cr-search-empty';
      emptyLi.textContent = 'No matching tools or guides for "' + trimmed + '".';
      list.appendChild(emptyLi);
    } else {
      for (var i = 0; i < results.length; i += 1) {
        var r = results[i];
        var li = document.createElement('li');
        li.className = 'cr-search-result-item';
        li.setAttribute('role', 'option');

        var link = document.createElement('a');
        link.className = 'cr-search-result-link';
        link.href = r.url;

        var titleSpan = document.createElement('span');
        titleSpan.className = 'cr-search-result-title';
        titleSpan.textContent = r.title;
        link.appendChild(titleSpan);

        if (r.category) {
          var catSpan = document.createElement('span');
          catSpan.className = 'cr-search-result-category';
          catSpan.textContent = r.category;
          link.appendChild(catSpan);
        }

        li.appendChild(link);
        list.appendChild(li);
      }
    }

    containerEl.appendChild(list);
    containerEl.classList.add('is-open', 'open', 'active');
    containerEl.setAttribute('aria-hidden', 'false');
  }

  function getSearchResultsContainer(inputEl) {
    if (!inputEl) {
      return null;
    }
    var listId = inputEl.getAttribute('aria-owns') || inputEl.getAttribute('data-search-results');
    if (listId) {
      return document.getElementById(listId.charAt(0) === '#' ? listId.slice(1) : listId);
    }
    var parent = inputEl.parentElement;
    if (parent) {
      var localBox = parent.querySelector('#cr-search-results, [data-cr-search-results], .cr-search-results');
      if (localBox) {
        return localBox;
      }
    }
    return document.getElementById('cr-search-results') || document.querySelector('[data-cr-search-results], .cr-search-results');
  }

  function handleSearchInputEvent(inputEl) {
    if (!inputEl) {
      return;
    }
    var query = inputEl.value || '';
    var resultsBox = getSearchResultsContainer(inputEl);
    if (!query.trim()) {
      renderSearchResults(resultsBox, '', []);
      return;
    }
    loadSearchIndex().then(function () {
      var filtered = filterSearchItems(query);
      renderSearchResults(resultsBox, query, filtered);
    });
  }

  function bindGlobalEvents() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) {
        return;
      }

      var themeBtn = target.closest(
        '[data-cr-theme-toggle], #cr-theme-toggle, .cr-theme-toggle, button[aria-label*="theme" i], button[aria-label*="mode" i]'
      );
      if (themeBtn) {
        event.preventDefault();
        var isCurrentlyLight =
          (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains(CONFIG.lightClass)) ||
          (document.body && document.body.classList && document.body.classList.contains(CONFIG.lightClass));
        applyTheme(isCurrentlyLight ? 'dark' : 'light');
        return;
      }

      var mobileBtn = target.closest(
        '[data-cr-mobile-toggle], #cr-mobile-toggle, .cr-mobile-toggle, .cr-hamburger, button[aria-label*="menu" i]'
      );
      if (mobileBtn) {
        event.preventDefault();
        setMobileDrawerState(!state.mobileMenuOpen);
        return;
      }

      var shareChannelBtn = target.closest('[data-share-channel]');
      if (shareChannelBtn) {
        event.preventDefault();
        triggerNativeOrFallbackShare(shareChannelBtn);
        setSharePopoverState(false);
        return;
      }

      var shareToggleBtn = target.closest('[data-cr-share-toggle], #cr-share-btn, .cr-share-btn, button[data-share]');
      if (shareToggleBtn) {
        event.preventDefault();
        triggerNativeOrFallbackShare(shareToggleBtn);
        return;
      }

      var dropdownTrigger = target.closest(
        '[data-cr-dropdown-trigger], [aria-expanded][data-target], [aria-expanded][aria-controls]'
      );
      if (dropdownTrigger) {
        var hrefVal = dropdownTrigger.getAttribute('href');
        if (!hrefVal || hrefVal === '#' || hrefVal.indexOf('#') === 0) {
          event.preventDefault();
        }
        toggleDropdownForTrigger(dropdownTrigger);
        return;
      }

      if (!target.closest('[data-cr-dropdown-panel], .cr-dropdown, .cr-mega-panel, .cr-subcategory-menu, [data-subcategory-menu]')) {
        closeAllDropdowns(null);
      }

      if (!target.closest('#cr-share-popover, [data-cr-share-popover], .cr-share-popover, .cr-share-menu')) {
        setSharePopoverState(false);
      }

      if (!target.closest('.cr-search-wrap, [data-cr-search-wrap], #cr-search-results, [data-cr-search-results], .cr-search-results')) {
        var openBoxes = document.querySelectorAll('#cr-search-results, [data-cr-search-results], .cr-search-results');
        for (var i = 0; i < openBoxes.length; i += 1) {
          openBoxes[i].classList.remove('is-open', 'open', 'active');
          openBoxes[i].setAttribute('aria-hidden', 'true');
        }
      }
    });

    document.addEventListener('input', function (event) {
      var target = event.target;
      if (!target) {
        return;
      }
      if (
        target.id === 'cr-global-search' ||
        (target.matches && target.matches('[data-cr-search-input], .cr-search-input, input[type="search"]'))
      ) {
        handleSearchInputEvent(target);
      }
    });

    document.addEventListener('focusin', function (event) {
      var target = event.target;
      if (!target) {
        return;
      }
      if (
        target.id === 'cr-global-search' ||
        (target.matches && target.matches('[data-cr-search-input], .cr-search-input, input[type="search"]'))
      ) {
        loadSearchIndex();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeAllDropdowns(null);
        setMobileDrawerState(false);
        setSharePopoverState(false);
      }
    });
  }

  function boot() {
    removeLegacyShellStyles();
    initTheme();
    bindGlobalEvents();

    Promise.all([mountHeader(), mountFooter()]).then(function () {
      initTheme();
      closeAllDropdowns(null);
      setMobileDrawerState(false);
      setSharePopoverState(false);
      loadSearchIndex();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();