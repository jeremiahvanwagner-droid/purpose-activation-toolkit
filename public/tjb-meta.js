/* Shared by the Next app, static brand pages and the eBook funnel. */
(function () {
  'use strict';
  if (window.top !== window.self || window.tjbMeta) return;

  var defaultId = '815130848255492';
  var pixelId = document.currentScript && document.currentScript.getAttribute('data-pixel-id') || defaultId;
  var brandHost = ['www.truthjblue.com', 'truthjblue.com'].includes(location.hostname);
  var productionHost = brandHost || ['toolkit.truthjblue.com', 'store.truthjblue.com', 'shop.truthjblue.com', 'media.truthjblue.com'].includes(location.hostname);
  if (!productionHost && pixelId === defaultId) return;
  if (document.currentScript && document.currentScript.hasAttribute('data-brand-only') && !brandHost) return;

  // A pixel can include the document URL and referrer even when an event has
  // no parameters. Never load the vendor on account, assessment or signed links.
  var privatePath = /^\/(?:store\/)?(?:audit|blueprint|course-access|toolkit|gift|module|workbook|auth|api)(?:\/|$)/i;
  var campaignKey = /^(?:utm_(?:source|medium|campaign|content|term|id)|fbclid|gclid|gbraid|wbraid|msclkid|ttclid|am_id|oppref)$/;
  function publicUrl(raw) {
    var url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    var path = decodeURIComponent(url.pathname);
    if (privatePath.test(path) || /^\/created-to-serve\/purchase-support(?:\/|$)/i.test(path) || /[@%]/.test(path)) return false;
    if (url.hash && !/^#[a-z][a-z0-9_-]{0,50}$/i.test(url.hash)) return false;
    for (var pair of url.searchParams) {
      if (!campaignKey.test(pair[0]) || !/^[a-z0-9._~-][a-z0-9 ._~-]{0,255}$/i.test(pair[1])) return false;
    }
    return true;
  }
  function canTrack() {
    try {
      return publicUrl(location.href) && (!document.referrer || publicUrl(document.referrer));
    } catch (_) { return false; }
  }

  var initialized = false;
  var lastPath = null;
  function pageView() {
    if (!canTrack()) { lastPath = null; return; }
    if (!initialized) {
      if (!window.fbq) {
        var queue = window.fbq = function () {
          if (queue.callMethod) queue.callMethod.apply(queue, arguments);
          else queue.queue.push(arguments);
        };
        if (!window._fbq) window._fbq = queue;
        queue.push = queue;
        queue.loaded = true;
        queue.version = '2.0';
        queue.queue = [];
        var script = document.createElement('script');
        script.async = true;
        script.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(script);
      }
      window.fbq.disablePushState = true;
      window.fbq('set', 'autoConfig', false, pixelId);
      window.fbq('init', pixelId);
      initialized = true;
    }
    if (lastPath !== location.pathname) {
      window.fbq('track', 'PageView');
      lastPath = location.pathname;
    }
  }
  window.tjbMeta = { canTrack: canTrack, pageView: pageView };
  pageView();
})();
