/* Shared campaign-label handoff for public pages. No buyer data or identifiers. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.tjbCampaign = api;
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  var fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var ignored = ['fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'ttclid', 'am_id', 'oppref'];
  var brand = ['https://www.truthjblue.com', 'https://truthjblue.com'];
  var store = 'https://store.truthjblue.com';
  var productPaths = ['/product/purpose-activation-toolkit', '/product/696d7f574f705f240b0875fd'];
  var paymentPath = '/payment-link/696ec80453f21b434dfae38d';
  var pages = ['/', '/created-to-serve', '/created-to-serve/toolkit', '/created-to-serve/audit', '/created-to-serve/resource', '/created-to-serve/access', '/created-to-serve/community'];
  var storageKey = 'tjb:campaign-labels:v1';
  var lifetime = 30 * 60 * 1000;

  // These are controlled marketing slugs, never free text or buyer names.
  // Validation rejects obvious personal values; campaign authors must still
  // keep every label nonpersonal. Click/affiliate IDs are never returned.
  function validLabel(value) {
    return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(value)
      && !/^[0-9._-]+$/.test(value) && !/[0-9]{9,}/.test(value);
  }
  function url(raw) {
    try {
      var parsed = new URL(raw);
      return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed : null;
    } catch (_) { return null; }
  }
  function path(parsed) {
    return parsed.pathname.replace(/\/index\.html\/?$/, '').replace(/\/+$/, '') || '/';
  }
  function safeQuery(parsed, allowIgnored) {
    var safe = true;
    parsed.searchParams.forEach(function (value, key) {
      if (parsed.searchParams.getAll(key).length !== 1) safe = false;
      if (fields.indexOf(key) >= 0) { if (!validLabel(value)) safe = false; }
      else if (!allowIgnored || ignored.indexOf(key) < 0 || !/^[a-zA-Z0-9._~-]{1,255}$/.test(value)) safe = false;
    });
    return safe;
  }
  function publicPath(parsed) {
    var pathname = path(parsed);
    if (brand.indexOf(parsed.origin) >= 0) {
      return pages.indexOf(pathname) >= 0 || productPaths.some(function (p) { return pathname === '/store' + p; });
    }
    return parsed.origin === store && productPaths.some(function (p) { return pathname === p || pathname === '/store' + p; });
  }
  function isPublicPage(raw) {
    var parsed = url(raw);
    return !!parsed && publicPath(parsed) && safeQuery(parsed, true)
      && (!parsed.hash || /^#[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(parsed.hash));
  }
  function read(raw) {
    var parsed = url(raw);
    var result = {};
    if (!parsed) return result;
    for (var i = 0; i < fields.length; i++) {
      var key = fields[i];
      if (!parsed.searchParams.has(key)) continue;
      var value = parsed.searchParams.get(key);
      // A campaign is one tuple: never salvage fields from an invalid tuple.
      if (parsed.searchParams.getAll(key).length !== 1 || !validLabel(value)) return {};
      result[key] = value;
    }
    return result;
  }
  function validated(values) {
    if (!values || typeof values !== 'object' || Array.isArray(values)) return {};
    var result = {};
    var keys = Object.keys(values);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (fields.indexOf(key) < 0 || !validLabel(values[key])) return {};
      result[key] = values[key];
    }
    return result;
  }
  function current(win) {
    try {
      if (!win || !win.location || (win.top && win.self && win.top !== win.self)) return {};
      var parsed = url(win.location.href);
      if (!parsed || !publicPath(parsed)) return {};
      // An invalid/new unlabelled campaign must not resurrect an older one on
      // the next clean page. IDs are only a reset signal; never retain them.
      var explicit = fields.some(function (key) { return parsed.searchParams.has(key); });
      if (!isPublicPage(win.location.href) || (!explicit && ignored.some(function (key) { return parsed.searchParams.has(key); }))) {
        try { win.sessionStorage.removeItem(storageKey); } catch (_) {}
        return {};
      }
      var campaign = read(win.location.href);
      var now = Date.now();
      if (explicit) {
        try {
          if (Object.keys(campaign).length) win.sessionStorage.setItem(storageKey, JSON.stringify({ expires: now + lifetime, campaign: campaign }));
          else win.sessionStorage.removeItem(storageKey);
        } catch (_) {}
        return campaign;
      }
      // Same-tab fallback bridges the native form's untagged thank-you page.
      // It is not first-touch attribution or an identity shared across hosts.
      try {
        var saved = JSON.parse(win.sessionStorage.getItem(storageKey) || 'null');
        if (saved && typeof saved.expires === 'number' && saved.expires > now && saved.expires <= now + lifetime) return validated(saved.campaign);
        win.sessionStorage.removeItem(storageKey);
      } catch (_) {}
    } catch (_) {}
    return {};
  }
  function destinationKind(raw) {
    var parsed = url(raw);
    if (!parsed || parsed.hash || !safeQuery(parsed, false)) return null;
    var pathname = parsed.pathname.replace(/\/+$/, '');
    if (parsed.origin === store && productPaths.indexOf(pathname) >= 0) return 'store';
    if (parsed.origin === 'https://site.truthjblue.com' && pathname === paymentPath) return 'checkout';
    return null;
  }
  function withCampaign(href, sourceHref, values) {
    if (!isPublicPage(sourceHref)) return href;
    var destination;
    try { destination = new URL(href, sourceHref); } catch (_) { return href; }
    if (destination.protocol !== 'https:' || destination.username || destination.password || destination.hash || !safeQuery(destination, false)) return href;
    var allowed = publicPath(destination) || destinationKind(destination.href)
      || (destination.origin === 'https://site.truthjblue.com' && destination.pathname.replace(/\/+$/, '') === '/payment-link/696e9d90b112a056c6a3f6c5');
    if (!allowed) return href;
    // Preserve an intentional destination campaign as a complete tuple.
    // Never combine a new source with a previous campaign/medium.
    if (fields.some(function (key) { return destination.searchParams.has(key); })) return href;
    var campaign = validated(values);
    var keys = Object.keys(campaign);
    if (!keys.length) return href;
    keys.forEach(function (key) { destination.searchParams.set(key, campaign[key]); });
    return destination.href;
  }
  function install(win) {
    var noop = function () {};
    if (!win || !win.document || !win.location || (win.top && win.self && win.top !== win.self)) return noop;
    var source = url(win.location.href);
    // Keep the refresh listener on a known public path even when its current
    // query is unsafe. current() clears stale labels, and every decoration is
    // still gated by withCampaign(). Same-path query changes then work too.
    if (!source || !publicPath(source)) return noop;
    var doc = win.document;
    var originals = new Map();
    function decorateAnchor(anchor, campaign) {
      var currentHref = anchor.getAttribute('href');
      var record = originals.get(anchor);
      // A framework-authored update becomes the new original destination.
      var original = record && currentHref === record.decorated ? record.original : currentHref;
      var decorated = withCampaign(original, win.location.href, campaign);
      if (decorated !== currentHref) anchor.setAttribute('href', decorated);
      originals.set(anchor, { original: original, decorated: decorated });
    }
    function decorate() {
      var campaign = current(win);
      if (typeof doc.querySelectorAll !== 'function') return;
      doc.querySelectorAll('a[href]').forEach(function (anchor) {
        decorateAnchor(anchor, campaign);
      });
    }
    // Refresh before navigation, including native middle/context-menu opens.
    // This handles a same-path campaign change or expiry without requiring a
    // DOM mutation. It does not emit measurements or prevent navigation.
    function refresh(event) {
      var anchor = event.target && event.target.closest && event.target.closest('a[href]');
      if (anchor) decorateAnchor(anchor, current(win));
    }
    decorate();
    var events = ['click', 'auxclick', 'contextmenu'];
    if (typeof doc.addEventListener === 'function') events.forEach(function (name) { doc.addEventListener(name, refresh, true); });
    var observer;
    if (typeof win.MutationObserver === 'function') {
      observer = new win.MutationObserver(decorate);
      observer.observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    }
    return function () {
      if (observer) observer.disconnect();
      if (typeof doc.removeEventListener === 'function') events.forEach(function (name) { doc.removeEventListener(name, refresh, true); });
      originals.forEach(function (record, anchor) {
        if (anchor.getAttribute('href') === record.decorated && record.original !== record.decorated) anchor.setAttribute('href', record.original);
      });
      originals.clear();
    };
  }
  return { validLabel: validLabel, read: read, current: current, isPublicPage: isPublicPage, destinationKind: destinationKind, withCampaign: withCampaign, install: install };
});
