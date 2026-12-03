import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('public/created-to-serve/analytics.js', 'utf8');
const metaSource = readFileSync('public/tjb-meta.js', 'utf8');
const campaignSource = readFileSync('public/tjb-campaign.js', 'utf8');
function setup(url: string, embedded = false, referrer = 'https://example.org/') {
  const callbacks: Record<string, (event: any) => void> = {};
  const listeners: Record<string, ((event: any) => void)[]> = {};
  const addEventListener = (type: string, cb: any) => {
    (listeners[type] ??= []).push(cb);
    callbacks[type] = (event: any) => listeners[type].forEach(listener => listener(event));
  };
  const scripts: any[] = [];
  const beacons: { url: string; body: any }[] = [];
  const storage = new Map<string, string>();
  let clock = 1_000_000;
  const sender = {};
  const frame = { id: 'inline-ABcYghQi26TIMoynS0YC', contentWindow: sender };
  const loc = new URL(url);
  const doc: any = { referrer,
    createElement: () => ({}), head: { appendChild(script: any) { scripts.push(script); } },
    getElementById: () => frame, querySelectorAll: () => [],
    addEventListener, removeEventListener() {},
  };
  const win: any = { addEventListener, removeEventListener() {}, location: loc, document: doc,
    navigator: { sendBeacon(target: string, body: string) { beacons.push({ url: target, body: JSON.parse(body) }); return true; } },
    sessionStorage: { getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) },
  };
  win.self = win; win.top = embedded ? {} : win;
  const context = vm.createContext({ window: win, location: loc, document: doc, URL, URLSearchParams,
    Date: class extends Date { static now() { return clock; } },
  });
  vm.runInContext(metaSource, context);
  vm.runInContext(campaignSource, context);
  vm.runInContext(source, context);
  const activate = (type: string, href: string, dataset: Record<string, string>, options: Record<string, unknown> = {}) => {
    const anchor: any = { href, dataset, getAttribute: (name: string) => name === 'href' ? anchor.href : null,
      setAttribute: (name: string, value: string) => { if (name === 'href') anchor.href = value; } };
    callbacks[type]?.({ target: { closest: () => anchor }, type, button: type === 'auxclick' ? 1 : 0, ...options });
    return anchor;
  };
  return { win, context, sender, frame, callbacks, scripts, beacons,
    advance: (ms: number) => { clock += ms; },
    ga: () => Array.from(win.dataLayer ?? [], (x: any) => Array.from(x as any[])),
    meta: () => Array.from(win.fbq?.queue ?? [], (x: any) => Array.from(x as any[])),
    openai: () => Array.from(win.oaiq?.q ?? [], (x: any) => Array.from(x as any[])),
    click: (href: string, dataset: Record<string, string>, options: Record<string, unknown> = {}) => activate('click', href, dataset, options),
    auxclick: (href: string, dataset: Record<string, string>, options: Record<string, unknown> = {}) => activate('auxclick', href, dataset, options),
  };
}

test('preview and embedded pages report no production conversions', () => {
  for (const url of ['http://127.0.0.1:3044/created-to-serve', 'https://preview.vercel.app/created-to-serve']) {
    assert.equal(setup(url).ga().length, 0);
    assert.equal(setup(url).openai().length, 0);
    assert.equal(setup(url).scripts.length, 0);
  }
  assert.equal(setup('https://www.truthjblue.com/created-to-serve', true).ga().length, 0);
  assert.equal(setup('https://www.truthjblue.com/created-to-serve', true).openai().length, 0);
});

test('ChatGPT pixel initializes once on the public funnel and leaves the campaign URL intact', () => {
  for (const host of ['www.truthjblue.com', 'truthjblue.com']) {
    const url = `https://${host}/created-to-serve?utm_source=chatgpt&utm_medium=paid&utm_campaign=ebook-nov-chatgpt-test-1&utm_content=cover-card-copy-20261115&oppref=opaque-click-reference`;
    const s = setup(url);
    vm.runInContext(source, s.context);
    const scripts = s.scripts.filter((script: any) => script.src === 'https://bzrcdn.openai.com/sdk/oaiq.min.js');
    assert.equal(scripts.length, 1);
    assert.equal(scripts[0].async, true);
    assert.equal(JSON.stringify(s.openai()), JSON.stringify([
      ['init', { pixelId: 'R4kGdxSnwwn7ABbgdW1D4N', debug: false }],
    ]));
    assert.equal(s.context.location.href, url);
    assert.equal(s.openai().some((call: any) => call[0] === 'consent'), false, 'do not override an SDK-stored consent denial');
  }
});

test('product views, real checkout links and downloads carry accurate values without query data', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit?utm_source=email&email=private@example.org', false, 'https://example.org/?email=private@example.org');
  const config: any = s.ga().find((x: any) => x[0] === 'config')![2];
  assert.equal(config.page_location, 'https://www.truthjblue.com/created-to-serve/toolkit');
  assert.equal(config.page_referrer, 'https://example.org/');
  assert.equal(config.campaign_source, undefined, 'an unsafe source URL does not contribute campaign labels');
  assert.equal(s.ga().filter((x: any) => x[1] === 'view_item').length, 1);
  vm.runInContext(source, s.context);
  assert.equal(s.ga().filter((x: any) => x[0] === 'config').length, 1);
  s.click('https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d', { checkout: 'toolkit' });
  s.click('https://site.truthjblue.com/payment-link/696e9d90b112a056c6a3f6c5', { checkout: 'audit' });
  s.click('https://store.truthjblue.com/product/purpose-activation-toolkit', { checkout: 'toolkit' });
  const checkouts = s.ga().filter((x: any) => x[1] === 'begin_checkout');
  assert.deepEqual(checkouts.map((x: any) => x[2].value), [247, 97]);
  assert.equal(s.ga().filter((x: any) => x[1] === 'store_product_click').length, 1);
  s.click('https://www.truthjblue.com/downloads/You-Were-Created-to-Serve.pdf', { download: 'pdf' });
  s.click('https://aagqvfwuixpxtdcrdxmv.supabase.co/storage/v1/object/public/project-assets/truth-j-blue/you-were-created-to-serve.epub', { download: 'epub' });
  s.click('https://www.truthjblue.com/api/ebook?f=pdf', { download: 'pdf' });
  s.click('https://www.truthjblue.com/api/ebook?f=epub', { download: 'epub' });
  assert.equal(s.ga().filter((x: any) => x[1] === 'ebook_download').length, 4);
  const count = s.ga().length;
  s.click('https://unrelated.example/', { checkout: 'toolkit', download: 'pdf' });
  assert.equal(s.ga().length, count);
  assert.equal(s.meta().some((x: any) => /Purchase|Lead/.test(String(x[1]))), false);
  assert.equal(s.openai().some((x: any) => x[0] === 'measure'), false);
  assert.equal(JSON.stringify([s.ga(), s.meta(), s.openai(), s.beacons]).includes('private@example.org'), false);
});

test('a Toolkit store click is product navigation; only the actual payment handoff starts checkout', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit?utm_source=email');
  const store = 'https://store.truthjblue.com/product/purpose-activation-toolkit';
  const storeLink = s.click(store, { checkout: 'toolkit' });
  assert.equal(new URL(storeLink.href).searchParams.get('utm_source'), 'email');
  assert.equal(s.ga().filter((x: any) => x[1] === 'begin_checkout').length, 0);
  assert.equal(s.meta().filter((x: any) => x[1] === 'InitiateCheckout').length, 0);
  assert.equal(s.beacons.filter(x => x.body.event === 'checkout_click').length, 0);
  const navigation = s.ga().filter((x: any) => x[1] === 'store_product_click');
  assert.equal(navigation.length, 1);
  assert.equal(navigation[0][2].items[0].item_id, '696d7f574f705f3755087612');
  const productClicks = s.beacons.filter(x => x.body.event === 'store_product_click');
  assert.deepEqual(productClicks.map(x => x.body), [{
    event: 'store_product_click', page: 'toolkit', measurement_version: 2, product: 'toolkit',
    utm_source: 'email', referrer_host: 'example.org',
  }]);
  s.click('https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d?utm_source=email', { checkout: 'toolkit' });
  const checkouts = s.ga().filter((x: any) => x[1] === 'begin_checkout');
  assert.deepEqual(checkouts.map((x: any) => x[2].items[0].item_id), ['696d7f574f705f3755087612']);
  assert.equal(checkouts[0][2].checkout_observation, 'handoff');
  assert.equal(checkouts[0][2].measurement_version, 2);
  const pixel = s.meta().filter((x: any) => x[1] === 'InitiateCheckout');
  assert.equal(pixel.length, 1);
  assert.equal(pixel[0][2].value, 247);
  assert.equal(pixel[0][2].content_ids[0], '696d7f574f705f240b0875fd');
  const before = s.ga().length;
  s.click(store, { checkout: 'audit' });
  s.click('https://store.truthjblue.com/product/inner-alignment-audit', { checkout: 'toolkit' });
  s.click(store, {});
  assert.equal(s.ga().length, before);
  assert.equal(s.meta().filter((x: any) => x[1] === 'InitiateCheckout').length, 1);
  assert.equal(s.beacons.filter(x => x.body.event === 'checkout_click').length, 1);
});

test('rapid duplicate activations count once per action, while a later deliberate action still counts', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit');
  const store = 'https://store.truthjblue.com/product/purpose-activation-toolkit';
  const payment = 'https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d';
  s.click(store, { checkout: 'toolkit' });
  s.click(store + '/', { checkout: 'toolkit' });
  s.click(payment, { checkout: 'toolkit' });
  s.click(payment + '?utm_source=email', { checkout: 'toolkit' });
  assert.equal(s.ga().filter((x: any) => x[1] === 'store_product_click').length, 1);
  assert.equal(s.ga().filter((x: any) => x[1] === 'begin_checkout').length, 1);
  assert.equal(s.meta().filter((x: any) => x[1] === 'InitiateCheckout').length, 1);
  assert.equal(s.beacons.filter(x => x.body.event === 'checkout_click').length, 1);
  s.advance(751);
  s.click(payment, { checkout: 'toolkit' });
  assert.equal(s.ga().filter((x: any) => x[1] === 'begin_checkout').length, 2);
  assert.equal(s.meta().filter((x: any) => x[1] === 'InitiateCheckout').length, 2);
  assert.equal(s.beacons.filter(x => x.body.event === 'checkout_click').length, 2);
  assert.equal(s.openai().some((call: any) => call[0] === 'measure'), false);
});

test('middle-button auxclick is one handoff, while right-button and cancelled activations are not', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit?utm_source=email');
  const payment = 'https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d';
  s.click(payment, { checkout: 'toolkit' }, { button: 1 });
  s.auxclick(payment, { checkout: 'toolkit' }, { button: 2 });
  s.auxclick(payment, { checkout: 'toolkit' }, { button: 1, defaultPrevented: true });
  assert.equal(s.ga().some((x: any) => x[1] === 'begin_checkout'), false);
  const handoff = s.auxclick(payment, { checkout: 'toolkit' });
  s.auxclick(payment, { checkout: 'toolkit' });
  assert.equal(new URL(handoff.href).searchParams.get('utm_source'), 'email');
  assert.equal(s.ga().filter((x: any) => x[1] === 'begin_checkout').length, 1);
  assert.equal(s.meta().filter((x: any) => x[1] === 'InitiateCheckout').length, 1);
  assert.equal(s.beacons.filter(x => x.body.event === 'checkout_click').length, 1);
  s.auxclick('https://store.truthjblue.com/product/purpose-activation-toolkit', { checkout: 'toolkit' });
  assert.equal(s.ga().filter((x: any) => x[1] === 'store_product_click').length, 1);
  assert.equal(s.ga().filter((x: any) => x[1] === 'begin_checkout').length, 1);
});

test('an activation does not restore expired labels from the page initialization cache', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit?utm_source=email');
  s.context.location.search = '';
  s.advance(31 * 60 * 1000);
  const anchor = s.click('https://store.truthjblue.com/product/purpose-activation-toolkit', { checkout: 'toolkit' });
  assert.equal(new URL(anchor.href).searchParams.has('utm_source'), false);
  const click = s.beacons.find(x => x.body.event === 'store_product_click');
  assert.ok(click);
  assert.equal(click.body.utm_source, undefined);
  assert.equal(s.ga().find((x: any) => x[1] === 'store_product_click')![2].campaign_source, '');
});

test('GA and anonymous events use the current campaign after a same-path query change', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit?utm_source=email&utm_campaign=old-campaign');
  s.context.location.search = '?utm_source=social&utm_campaign=new-campaign';
  const anchor = s.click('https://store.truthjblue.com/product/purpose-activation-toolkit', { checkout: 'toolkit' });
  assert.equal(new URL(anchor.href).searchParams.get('utm_campaign'), 'new-campaign');
  const ga: any = s.ga().find((x: any) => x[1] === 'store_product_click')![2];
  assert.equal(ga.campaign_source, 'social');
  assert.equal(ga.campaign_name, 'new-campaign');
  assert.equal(ga.campaign_medium, '');
  const counter = s.beacons.find(x => x.body.event === 'store_product_click')!.body;
  assert.equal(counter.utm_source, 'social');
  assert.equal(counter.utm_campaign, 'new-campaign');
});

test('cancelled, nonprimary, untagged, mismatched and unsafe destinations are not checkout', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve/toolkit');
  const payment = 'https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d';
  s.click(payment, { checkout: 'toolkit' }, { defaultPrevented: true });
  s.click(payment, { checkout: 'toolkit' }, { button: 1 });
  s.click(payment, {});
  s.click(payment, { checkout: 'audit' });
  for (const href of [
    payment.replace('site.truthjblue.com', 'site.truthjblue.com.example.org'),
    payment.replace('https:', 'http:'),
    payment.replace('https://', 'https://private:credential@'),
    payment + '/extra', payment + '/index.html', payment + '#checkout',
    payment + '?email=private@example.org', payment + '?firstName=Private',
    payment + '?utm_source=private%40example.org', payment + '?utm_source=email&utm_source=other',
    payment + '?utm_campaign=1234567890', payment + '?utm_campaign=customer1234567890',
    'https://store.truthjblue.com/product/inner-alignment-audit',
  ]) s.click(href, { checkout: 'toolkit' });
  assert.equal(s.ga().some((x: any) => x[1] === 'begin_checkout' || x[1] === 'store_product_click'), false);
  assert.equal(s.meta().some((x: any) => x[1] === 'InitiateCheckout'), false);
  assert.equal(s.beacons.some(x => x.body.event !== 'view'), false);
  assert.equal(JSON.stringify([s.ga(), s.meta(), s.beacons]).includes('private@example.org'), false);
});

test('static URL variants share the correct page and preserve the PR42 Meta exclusions', () => {
  for (const path of ['/created-to-serve/toolkit/', '/created-to-serve/toolkit/index.html']) {
    const s = setup('https://www.truthjblue.com' + path);
    assert.equal(s.ga().filter((x: any) => x[1] === 'view_item').length, 1);
    assert.equal(s.beacons[0].body.page, 'toolkit');
    assert.equal(s.beacons[0].body.measurement_version, 2);
    const productView = s.ga().find((x: any) => x[1] === 'view_item')![2];
    assert.equal(productView.items[0].item_id, '696d7f574f705f3755087612');
    assert.equal(productView.measurement_version, 2);
  }
  for (const referrer of ['https://www.truthjblue.com/toolkit', 'https://www.truthjblue.com/created-to-serve/purchase-support']) {
    const s = setup('https://www.truthjblue.com/created-to-serve/toolkit', false, referrer);
    s.click('https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d', { checkout: 'toolkit' });
    assert.equal(s.meta().length, 0, 'a checkout action does not bypass the existing private-referrer guard');
  }
});

test('only a successful message from the exact form can report a lead, once', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve');
  const leads = () => s.meta().filter((x: any) => x[1] === 'Lead');
  const openaiLeads = () => s.openai().filter((x: any) => x[1] === 'lead_created');
  assert.equal(leads().length, 0);
  const valid = { origin: 'https://site.truthjblue.com', source: s.sender,
    data: ['set-sticky-contacts', 'embedded_iframe_' + s.frame.id, s.frame.id, 'TW8JsPW5NMnA3tfK2XLn', 'fingerprint-not-for-analytics'] };
  for (const bad of [{ ...valid, origin: 'https://attacker.example' }, { ...valid, source: {} },
    { ...valid, data: ['set-sticky-contacts', '_ud', s.frame.id, 'TW8JsPW5NMnA3tfK2XLn'] },
    { ...valid, data: ['set-sticky-contacts', 'embedded_iframe_wrong-form', s.frame.id, 'TW8JsPW5NMnA3tfK2XLn'] },
    { ...valid, data: ['set-sticky-contacts', 'embedded_iframe_' + s.frame.id, 'wrong-form', 'TW8JsPW5NMnA3tfK2XLn'] },
    { ...valid, data: ['set-sticky-contacts', 'embedded_iframe_' + s.frame.id, s.frame.id, 'wrong-location'] },
    { ...valid, data: null },
    { ...valid, data: ['iframeLoaded'] }]) s.callbacks.message(bad);
  assert.equal(s.ga().some((x: any) => x[1] === 'generate_lead'), false);
  assert.equal(leads().length, 0);
  assert.equal(openaiLeads().length, 0);
  s.callbacks.message(valid); s.callbacks.message(valid);
  assert.equal(s.ga().filter((x: any) => x[1] === 'generate_lead').length, 1);
  assert.equal(s.ga().filter((x: any) => x[1] === 'ebook_form_submit_success').length, 1);
  assert.equal(s.ga().some((x: any) => x[1] === 'ebook_form_submit_attempt' || x[1] === 'ebook_form_submit_error'), false);
  assert.equal(leads().length, 1);
  const lead = leads()[0] as any[];
  assert.equal(lead[0], 'track');
  assert.equal(JSON.stringify(lead[2]), JSON.stringify({ content_name: 'You Were Created to Serve', content_category: 'free_ebook' }));
  assert.match(lead[3].eventID, /^ywcts-lead-\d+-[a-z0-9]+$/);
  assert.equal(Object.keys(lead[3]).join(','), 'eventID');
  assert.equal(JSON.stringify(lead).includes('fingerprint-not-for-analytics'), false);
  assert.equal(JSON.stringify(s.ga()).includes('fingerprint-not-for-analytics'), false);
  assert.equal(openaiLeads().length, 1);
  assert.equal(JSON.stringify(openaiLeads()[0]), JSON.stringify([
    'measure', 'lead_created', { type: 'customer_action' }, { event_id: lead[3].eventID },
  ]));
  assert.equal(JSON.stringify(s.openai()).includes('fingerprint-not-for-analytics'), false);
  for (const path of ['/created-to-serve/resource', '/created-to-serve/purchase-support']) {
    const page = setup('https://www.truthjblue.com' + path);
    assert.equal(page.ga().some((x: any) => /purchase|generate_lead/.test(String(x[1]))), false);
    assert.equal(page.meta().some((x: any) => x[1] === 'Lead'), false);
    assert.equal(page.openai().some((x: any) => x[0] === 'measure'), false);
  }
});

test('a ChatGPT SDK failure does not interrupt the existing signup tracking', () => {
  const s = setup('https://www.truthjblue.com/created-to-serve');
  s.win.oaiq = () => { throw new Error('SDK unavailable'); };
  const valid = { origin: 'https://site.truthjblue.com', source: s.sender,
    data: ['set-sticky-contacts', 'embedded_iframe_' + s.frame.id, s.frame.id, 'TW8JsPW5NMnA3tfK2XLn'] };
  assert.doesNotThrow(() => s.callbacks.message(valid));
  assert.equal(s.ga().filter((x: any) => x[1] === 'generate_lead').length, 1);
  assert.equal(s.meta().filter((x: any) => x[1] === 'Lead').length, 1);
});

test('the free eBook is the main entry on /start, listed in the sitemap, and no longer gated behind the Audit', async () => {
  const start = readFileSync('public/start/index.html', 'utf8');
  const entry = start.match(/<a class="entry" href="([^"]+)"[^>]*data-slug="([^"]+)"/);
  assert.equal(entry?.[1], 'https://www.truthjblue.com/created-to-serve');
  assert.equal(entry?.[2], 'ebook');
  // Nov 12, 2026 (Page item 20): /start is eBook only, and (item 4) carries no free-Audit wording.
  assert.ok(!start.includes('data-slug="audit" data-slot'), '/start lists no Audit row');
  assert.doesNotMatch(start, /free Inner Alignment Audit|data-slug="(dpw|btv|toolkit|eos|palace|rtl|aama|blog)"/);
  assert.doesNotMatch(start, /Finish all 28 questions|Get the Book|free when you finish|unlocks your profile and your book/);
  const audit = readFileSync('app/(app)/audit/page.tsx', 'utf8');
  assert.doesNotMatch(audit, /Finish the audit to unlock your free eBook/);
  assert.ok(audit.includes('href="/created-to-serve"'));
  const { default: sitemap } = await import('../app/sitemap.ts');
  assert.ok(sitemap().map((e: { url: string }) => e.url).includes('https://www.truthjblue.com/created-to-serve'));
});

test('every static funnel document loads the shared campaign helper before analytics', () => {
  for (const page of ['', 'audit/', 'community/', 'purchase-support/', 'resource/', 'toolkit/']) {
    const html = readFileSync(`public/created-to-serve/${page}index.html`, 'utf8');
    assert.match(html, /<script src="\/tjb-campaign\.js" defer><\/script><script src="\/created-to-serve\/analytics\.js" defer><\/script>/);
  }
  assert.match(readFileSync('lib/ebook/accessPage.ts', 'utf8'), /<script src="\/tjb-campaign\.js" defer><\/script><script src="\/created-to-serve\/analytics\.js" defer><\/script>/);
  const toolkit = readFileSync('public/created-to-serve/toolkit/index.html', 'utf8');
  assert.match(toolkit, /\$247/);
  const checkoutLinks = [...toolkit.matchAll(/<a\b[^>]*data-checkout="toolkit"[^>]*>/g)];
  assert.equal(checkoutLinks.length, 2);
  for (const link of checkoutLinks) assert.match(link[0], /href="https:\/\/store\.truthjblue\.com\/product\/purpose-activation-toolkit"/);
  const signup = readFileSync('public/created-to-serve/index.html', 'utf8');
  assert.match(signup, /href="https:\/\/www\.truthjblue\.com\/created-to-serve\/toolkit" data-placement="toolkit-next-step"/);
  assert.doesNotMatch(signup, /utm_source=site|utm_medium=thank-you/);
});
