/* Shows the Toolkit next-step block under the eBook form after a successful
   submit. Same success message analytics.js uses for the Meta Lead: the known
   form window, origin, form key and bound location. GA4 impression only; no
   Meta events. Reads no contact fields; the Lead still fires only from
   analytics.js. */
(function () {
  'use strict';
  if (window.top !== window.self || window.__ywctsNextStep) return;
  window.__ywctsNextStep = true;
  window.addEventListener('message', function (event) {
    var frame = document.getElementById('inline-ABcYghQi26TIMoynS0YC');
    var block = document.getElementById('ywcts-next-step');
    var data = event.data;
    if (!frame || !block || !block.hidden || event.origin !== 'https://site.truthjblue.com' || event.source !== frame.contentWindow || !Array.isArray(data)) return;
    if (data[0] !== 'set-sticky-contacts' || data[1] !== 'embedded_iframe_' + frame.id || data[2] !== frame.id || data[3] !== 'TW8JsPW5NMnA3tfK2XLn') return;
    block.hidden = false;
    // GA4-only impression. A gtag call in this same turn is queued behind the
    // Lead events and never flushed, so it is sent on the next turn.
    setTimeout(function () {
      try { if (typeof window.gtag === 'function') window.gtag('event', 'toolkit_next_step_view', { funnel_name: 'ywcts' }); } catch (_) {}
    }, 0);
    // Phones: the HighLevel thank-you stays vertically centred in a box as
    // tall as the form was (inline min-height on #_builder-form), so the frame
    // does not collapse. Show a band around that centre with negative margins
    // and clip-path. The iframe stays in the DOM, so it does not reload.
    // A width change (rotation) drops the trim. A height-only resize, such as
    // the mobile browser bar, does not. If the frame cannot be measured, or is
    // already near the thank-you height, scroll the same way as before.
    try {
      if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
        var motion = 'smooth';
        try {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) motion = 'auto';
        } catch (_) {}
        var band = 420;
        var minHeight = '';
        var released = false;
        function clearTrim() {
          if (!frame.style) return;
          frame.style.marginTop = '';
          frame.style.marginBottom = '';
          frame.style.clipPath = '';
          frame.style.minHeight = minHeight;
        }
        function applyTrim(height) {
          if (!(height > band + 40)) {
            clearTrim();
            return 0;
          }
          var trim = Math.round((height - band) / 2);
          frame.style.minHeight = '0';
          frame.style.marginTop = frame.style.marginBottom = '-' + trim + 'px';
          frame.style.clipPath = 'inset(' + trim + 'px 0)';
          return trim;
        }
        try {
          if (frame.style) minHeight = frame.style.minHeight || '';
          if (frame.style && frame.getBoundingClientRect) applyTrim(frame.getBoundingClientRect().height);
        } catch (_) {}
        var width = 0;
        try { width = window.innerWidth || 0; } catch (_) {}
        function onResize() {
          var next = width;
          try { next = window.innerWidth || 0; } catch (_) {}
          // Scrollbars and the mobile browser bar can nudge width by a few
          // pixels. A rotation changes it by far more than that.
          if (Math.abs(next - width) < 48) return;
          released = true;
          try { window.removeEventListener('resize', onResize); } catch (_) {}
          try { clearTrim(); } catch (_) {}
        }
        try { window.addEventListener('resize', onResize); } catch (_) {}
        setTimeout(function () {
          var trim = 0;
          if (!released) {
            try {
              if (window.matchMedia('(max-width: 760px)').matches && frame.style && frame.getBoundingClientRect) {
                trim = applyTrim(frame.getBoundingClientRect().height);
              } else {
                clearTrim();
              }
            } catch (_) { trim = 0; }
          }
          try {
            if (trim) {
              var top = frame.getBoundingClientRect().top + trim + (window.pageYOffset || 0) - 16;
              window.scrollTo({ top: Math.max(0, top), behavior: motion });
            } else {
              block.scrollIntoView({ behavior: motion, block: 'end' });
            }
          } catch (_) {
            try { block.scrollIntoView({ behavior: motion, block: 'end' }); } catch (_) {}
          }
        }, 400);
      }
    } catch (_) {}
  });
})();
