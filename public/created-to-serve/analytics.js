/* Public funnel events. Contact fields are never read or sent to analytics. */
(function () {
  'use strict';
  if (window.top !== window.self || window.__ywctsAnalytics) return;
  // Vercel preview domains and localhost must not report production conversions.
  if (!['www.truthjblue.com', 'truthjblue.com'].includes(location.hostname)) return;
  window.__ywctsAnalytics = true;
  var campaign = {};
  try {
    if (window.tjbCampaign) {
      window.tjbCampaign.install(window);
      campaign = window.tjbCampaign.current(window);
    }
  } catch (_) {}
  var GA = 'G-4TF57DLDBH';
  var clean = function (raw) {
    try { var u = new URL(raw, location.href); return u.origin + u.pathname; }
    catch (_) { return ''; }
  };
  // ChatGPT Ads shares the production-only and top-level guards above.
  // Queue conversions while the SDK loads; never pass form/contact data.
  try {
    if (!window.oaiq) {
      var q = function () { q.q.push(arguments); };
      q.q = [];
      window.oaiq = q;
      var openaiScript = document.createElement('script');
      openaiScript.async = true;
      openaiScript.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
      document.head.appendChild(openaiScript);
    }
    window.oaiq('init', { pixelId: 'R4kGdxSnwwn7ABbgdW1D4N', debug: false });
  } catch (_) {}
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var gaConfig = { page_location: clean(location.href), page_referrer: clean(document.referrer), allow_google_signals: false, allow_ad_personalization_signals: false };
  [['utm_source', 'campaign_source'], ['utm_medium', 'campaign_medium'], ['utm_campaign', 'campaign_name'], ['utm_content', 'campaign_content'], ['utm_term', 'campaign_term']].forEach(function (pair) {
    var v = campaign[pair[0]];
    if (v) gaConfig[pair[1]] = v;
  });
  window.gtag('js', new Date());
  window.gtag('config', GA, gaConfig);
  var gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
  document.head.appendChild(gaScript);
  function ga(name, details) {
    var context = { funnel_name: 'ywcts', page_location: clean(location.href) };
    // Use this action's labels, not only the config captured at page load.
    [['utm_source', 'campaign_source'], ['utm_medium', 'campaign_medium'], ['utm_campaign', 'campaign_name'], ['utm_content', 'campaign_content'], ['utm_term', 'campaign_term']].forEach(function (pair) {
      context[pair[1]] = campaign[pair[0]] || '';
    });
    try { window.gtag('event', name, Object.assign(context, details)); } catch (_) {}
  }
  function meta(name, details, custom, options) {
    if (!window.tjbMeta || !window.tjbMeta.canTrack()) return;
    try {
      var method = custom ? 'trackCustom' : 'track';
      if (options) window.fbq(method, name, details, options);
      else window.fbq(method, name, details);
    } catch (_) {}
  }
  var products = {
    toolkit: { id: '696d7f574f705f240b0875fd', googleId: '696d7f574f705f3755087612', name: 'Purpose Activation Toolkit', value: 247, payment: '696ec80453f21b434dfae38d' },
    audit: { id: '696d7e4ab83430aa974a7746', name: 'Inner Alignment Audit', value: 97, payment: '696e9d90b112a056c6a3f6c5' }
  };
  function item(p) { return { item_id: p.googleId || p.id, item_name: p.name, price: p.value, quantity: 1 }; }
  var step = location.pathname.replace(/\/index\.html\/?$/, '').replace(/\/+$/, '').split('/').pop();
  // First-party count of page views, product navigation and checkout handoffs (public.funnel_events
  // via /api/funnel-event), readable without GA4 access. Sends the page name,
  // the same UTM values GA receives, and the referrer host. No contact fields.
  var countedPages = ['created-to-serve', 'toolkit', 'audit', 'resource', 'access', 'purchase-support', 'community'];
  function count(name, product) {
    try {
      var nav = window.navigator;
      if (!nav || typeof nav.sendBeacon !== 'function' || countedPages.indexOf(step) < 0) return;
      var body = { event: name, page: step, measurement_version: 2 };
      if (product) body.product = product;
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
        var v = campaign[k];
        if (v) body[k] = v;
      });
      try { if (document.referrer) body.referrer_host = new URL(document.referrer).hostname; } catch (_) {}
      nav.sendBeacon('/api/funnel-event', JSON.stringify(body));
    } catch (_) {}
  }
  count('view');
  if (products[step]) {
    var p = products[step];
    ga('view_item', { currency: 'USD', value: p.value, items: [item(p)], measurement_version: 2 });
    meta('ViewContent', { content_ids: [p.id], content_name: p.name, content_type: 'product', currency: 'USD', value: p.value });
  }
  // A rapid repeat activation is one handoff attempt. This in-memory guard does
  // not identify visitors, survive a reload, or turn event counts into people.
  var lastActions = Object.create(null);
  function firstActivation(name, key, url) {
    var action = name + ':' + key + ':' + url.origin + url.pathname.replace(/\/+$/, '');
    var now = Date.now();
    if (lastActions[action] !== undefined && now - lastActions[action] >= 0 && now - lastActions[action] < 750) return false;
    lastActions[action] = now;
    return true;
  }
  function safeCommerceUrl(url) {
    if (url.username || url.password || url.hash) return false;
    var valid = true;
    url.searchParams.forEach(function (value, key) {
      if (!/^utm_(source|medium|campaign|content|term)$/.test(key)
        || url.searchParams.getAll(key).length !== 1
        || !window.tjbCampaign || typeof window.tjbCampaign.validLabel !== 'function'
        || !window.tjbCampaign.validLabel(value)) valid = false;
    });
    return valid;
  }
  function activation(event) {
    if (event.defaultPrevented) return;
    // A middle-button auxclick opens a link; a nonprimary click or a context
    // menu does not. Registering both types never counts one activation twice.
    if (event.type === 'auxclick' ? event.button !== 1 : event.type !== 'click' || (typeof event.button === 'number' && event.button !== 0)) return;
    var a = event.target && event.target.closest && event.target.closest('a');
    if (!a) return;
    try {
      if (window.tjbCampaign) {
        campaign = window.tjbCampaign.current(window);
        a.href = window.tjbCampaign.withCampaign(a.href, location.href, campaign);
      }
    } catch (_) {}
    var url;
    try { url = new URL(a.href, location.href); } catch (_) { return; }
    var key = a.dataset.checkout;
    var product = products[key];
    // A store arrival is still product discovery. Only activation of the exact
    // approved HighLevel payment link starts the checkout handoff.
    var safe = safeCommerceUrl(url);
    var paymentLink = product && safe && url.origin === 'https://site.truthjblue.com' && url.pathname.replace(/\/+$/, '') === '/payment-link/' + product.payment;
    var toolkitStore = key === 'toolkit' && safe && url.origin === 'https://store.truthjblue.com' && url.pathname.replace(/\/+$/, '') === '/product/purpose-activation-toolkit';
    if (toolkitStore && firstActivation('store_product_click', key, url)) {
      ga('store_product_click', { currency: 'USD', value: product.value, items: [item(product)], measurement_version: 2 });
      count('store_product_click', key);
    }
    if (paymentLink && firstActivation('checkout_click', key, url)) {
      ga('begin_checkout', { currency: 'USD', value: product.value, items: [item(product)], measurement_version: 2, checkout_observation: 'handoff' });
      meta('InitiateCheckout', { content_ids: [product.id], content_name: product.name, content_type: 'product', currency: 'USD', value: product.value, num_items: 1 });
      count('checkout_click', key);
    }
    var format = a.dataset.download;
    var pdf = format === 'pdf' && url.origin === location.origin && (url.pathname === '/downloads/You-Were-Created-to-Serve.pdf' || (url.pathname === '/api/ebook' && url.searchParams.get('f') === 'pdf'));
    var epub = format === 'epub' && ((url.origin === 'https://aagqvfwuixpxtdcrdxmv.supabase.co' && url.pathname === '/storage/v1/object/public/project-assets/truth-j-blue/you-were-created-to-serve.epub') || (url.origin === location.origin && url.pathname === '/api/ebook' && url.searchParams.get('f') === 'epub'));
    if (pdf || epub) {
      ga('ebook_download', { book_title: 'You Were Created to Serve', file_format: format });
      meta('EbookDownload', { content_name: 'You Were Created to Serve', file_format: format }, true);
    }
  }
  document.addEventListener('click', activation);
  document.addEventListener('auxclick', activation);
  // The vendor embed marks leadCollected from this specific message contract.
  // The form posts the embedded_iframe_ shape only after a successful submit,
  // which is also when it shows the thank-you state. Its load-time sticky sync
  // posts a "_ud" payload, which this guard rejects. form_embed.js forwards no
  // submit-start message and no Turnstile or error message, and the iframe is
  // cross-origin, so a failed attempt cannot be counted. ebook_form_submit_attempt
  // and ebook_form_submit_error are therefore not sent.
  // Accept only the known form window, origin, form key and bound location.
  // The native form's Lead does not reach dataset 815130848255492, so fire it here.
  // No contact fields are read or sent.
  var leadSent = false;
  window.addEventListener('message', function (event) {
    var frame = document.getElementById('inline-ABcYghQi26TIMoynS0YC');
    var data = event.data;
    if (leadSent || !frame || event.origin !== 'https://site.truthjblue.com' || event.source !== frame.contentWindow || !Array.isArray(data)) return;
    if (data[0] !== 'set-sticky-contacts' || data[1] !== 'embedded_iframe_' + frame.id || data[2] !== frame.id || data[3] !== 'TW8JsPW5NMnA3tfK2XLn') return;
    leadSent = true;
    var leadId = 'ywcts-lead-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    ga('ebook_form_submit_success', { form_id: 'ABcYghQi26TIMoynS0YC' });
    ga('generate_lead', { form_id: 'ABcYghQi26TIMoynS0YC', lead_source: 'free_ebook' });
    meta('Lead', { content_name: 'You Were Created to Serve', content_category: 'free_ebook' }, false, { eventID: leadId });
    try {
      window.oaiq('measure', 'lead_created', { type: 'customer_action' }, { event_id: leadId });
    } catch (_) {}
  });
  // Visits to /resource and /purchase-support are not Lead or Purchase events.

  // HighLevel Affiliate Manager. This file is static, so the assignment below
  // is what `next build` rewrites from NEXT_PUBLIC_HL_AFFILIATE_TRACKING.
  // Committed false: unset or any other value inserts nothing. www only.
  // The eBook form is a cross-origin HighLevel iframe and does not expose the
  // address, so this loader does not call trackLead. Sign-in does that.
  var HL_AFFILIATE_TRACKING = false;
  if (HL_AFFILIATE_TRACKING && location.hostname === 'www.truthjblue.com') {
    try {
      var affiliateScript = document.createElement('script');
      affiliateScript.async = true;
      affiliateScript.src = 'https://site.truthjblue.com/js/am.js';
      var affiliateInited = false;
      affiliateScript.onload = affiliateScript.onreadystatechange = function () {
        if (affiliateInited) return;
        var state = this.readyState;
        if (state && state !== 'complete' && state !== 'loaded') return;
        affiliateInited = true;
        try {
          window.affiliateManager.init('TW8JsPW5NMnA3tfK2XLn', 'https://backend.leadconnectorhq.com', '.www.truthjblue.com');
        } catch (initError) {}
      };
      document.head.appendChild(affiliateScript);
    } catch (affiliateError) {}
  }
})();
