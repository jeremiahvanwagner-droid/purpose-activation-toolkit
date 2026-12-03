import test from 'node:test';
import assert from 'node:assert/strict';
import { isFunnelOriginForPage, parseFunnelEvent } from '../lib/funnelEvents.ts';
import { SUPABASE_PROJECT_URL } from '../lib/ebook/grant.ts';

const parse = (body: unknown, userAgent: string | null = null) => parseFunnelEvent(JSON.stringify(body), userAgent);
const website = 'https://www.truthjblue.com';
const store = 'https://store.truthjblue.com';

test('legacy bodies retain measurement version 1 and corrected clients explicitly select version 2', () => {
  for (const measurement_version of [undefined, 1, 2]) {
    assert.deepEqual(parse({ event: 'checkout_click', page: 'toolkit', product: 'toolkit', measurement_version }), {
      event: 'checkout_click', page: 'toolkit', product: 'toolkit',
      measurement_version: measurement_version ?? 1, device: 'desktop',
    });
  }
  assert.deepEqual(parse({ event: 'view', page: 'created-to-serve' }), {
    event: 'view', page: 'created-to-serve', measurement_version: 1, device: 'desktop',
  });
});

test('new store-navigation event and page definitions require explicit version 2', () => {
  const newDefinitions = [
    { event: 'store_product_click', page: 'toolkit', product: 'toolkit' },
    { event: 'view', page: 'home' },
    { event: 'view', page: 'store-toolkit', product: 'toolkit' },
    { event: 'checkout_click', page: 'store-toolkit', product: 'toolkit' },
  ];
  for (const body of newDefinitions) {
    assert.equal(parse(body), null, JSON.stringify(body));
    assert.equal(parse({ ...body, measurement_version: 1 }), null, JSON.stringify(body));
    assert.deepEqual(parse({ ...body, measurement_version: 2 }), {
      ...body, measurement_version: 2, device: 'desktop',
    });
  }
});

test('invalid measurement versions are rejected rather than coerced or relabeled', () => {
  for (const measurement_version of [null, 0, -1, 3, 1.5, '1', '2', true, false, [], {}]) {
    assert.equal(parse({ event: 'view', page: 'toolkit', measurement_version }), null);
  }
});

test('action products and the Toolkit store page have consistent meaning', () => {
  for (const product of ['toolkit', 'audit']) {
    assert.equal(parse({ event: 'checkout_click', page: 'toolkit', product, measurement_version: 2 })?.product, product);
  }
  for (const product of [undefined, null, '', 'unknown', 'Toolkit', 247, {}, []]) {
    for (const event of ['checkout_click', 'store_product_click']) {
      assert.equal(parse({ event, page: 'toolkit', product, measurement_version: 2 }), null);
    }
  }
  assert.equal(parse({ event: 'store_product_click', page: 'toolkit', product: 'audit', measurement_version: 2 }), null);
  for (const event of ['view', 'checkout_click', 'store_product_click']) {
    for (const product of [undefined, 'audit']) {
      assert.equal(parse({ event, page: 'store-toolkit', product, measurement_version: 2 }), null);
    }
  }
  assert.equal(parse({ event: 'store_product_click', page: 'home', product: 'toolkit', measurement_version: 2 })?.event, 'store_product_click');
});

test('the parser retains only aggregate fields and derives a coarse device category', () => {
  const rawUserAgent = 'Synthetic iPhone browser with a private marker';
  const row = parse({
    event: 'checkout_click', page: 'toolkit', product: 'toolkit', measurement_version: 2,
    utm_source: 'fb_ad', utm_medium: 'paid_social', utm_campaign: 'toolkit-dec-2026',
    utm_content: 'cover_card', utm_term: 'Facebook_Mobile_Feed', referrer_host: 'L.FACEBOOK.COM',
    email: 'synthetic@example.test', name: 'Synthetic Test', phone: '+1-202-555-0100',
    contact_id: 'synthetic-contact', transaction_id: 'synthetic-order',
    client_id: 'synthetic-client', session_id: 'synthetic-session',
    ip: '192.0.2.1', cookie: 'synthetic-cookie', user_agent: rawUserAgent,
    page_location: 'https://example.test/?email=synthetic@example.test',
    page_referrer: 'https://example.test/?contact_id=synthetic-contact',
    device: 'attacker-controlled', gclid: 'synthetic-click', fbclid: 'synthetic-click',
  }, rawUserAgent);
  assert.deepEqual(row, {
    event: 'checkout_click', page: 'toolkit', product: 'toolkit', measurement_version: 2,
    utm_source: 'fb_ad', utm_medium: 'paid_social', utm_campaign: 'toolkit-dec-2026',
    utm_content: 'cover_card', utm_term: 'Facebook_Mobile_Feed', referrer_host: 'l.facebook.com',
    device: 'mobile',
  });
  assert.equal(parse({ event: 'view', page: 'toolkit' }, 'Synthetic Windows browser')?.device, 'desktop');
});

test('campaign and referrer filters do not accept raw URLs, email syntax or template tokens', () => {
  const base = { event: 'view', page: 'toolkit', measurement_version: 2 };
  for (const utm_source of [null, 123, [], {}, '', 'x'.repeat(101), 'synthetic@example.test', '{{placement}}', 'https://example.test/', 'source&email=synthetic', 'source\n']) {
    assert.equal(parse({ ...base, utm_source })?.utm_source, undefined);
  }
  for (const referrer_host of [null, 123, '', 'x'.repeat(256), 'https://example.test/', 'example.test/path', 'name@example.test', 'example.test?email=x', 'bad host']) {
    assert.equal(parse({ ...base, referrer_host })?.referrer_host, undefined);
  }
});

test('version 2 uses the shared nonpersonal campaign-label policy without changing legacy filters', () => {
  const base = { event: 'view', page: 'toolkit' };
  for (const value of ['Synthetic Name', '202-555-0100', '1234567890', 'customer1234567890']) {
    assert.equal(parse({ ...base, utm_campaign: value })?.utm_campaign, value, 'legacy version 1 keeps its original filter');
    const row = parse({ ...base, measurement_version: 2, utm_source: 'email', utm_campaign: value });
    assert.equal(row?.utm_campaign, undefined);
    assert.equal(row?.utm_source, undefined, 'an invalid tuple cannot leave behind a misleading source');
  }
  for (const value of [null, 123, {}, []]) {
    assert.equal(parse({ ...base, measurement_version: 2, utm_source: 'email', utm_campaign: value })?.utm_source, undefined);
  }
  assert.deepEqual(parse({ ...base, measurement_version: 2, utm_source: 'email', utm_campaign: 'toolkit-dec-2026' }), {
    ...base, measurement_version: 2, utm_source: 'email', utm_campaign: 'toolkit-dec-2026', device: 'desktop',
  });
});

test('unknown, malformed and oversized payloads cannot enter the counter', () => {
  for (const raw of ['', 'not json', 'null', '[]', 'true', '42', '"view"', '{"event":"view","page":"toolkit"']) {
    assert.equal(parseFunnelEvent(raw, null), null);
  }
  for (const body of [
    { event: 'purchase', page: 'toolkit' },
    { event: 'view', page: 'admin' },
    { event: ['view'], page: 'toolkit' },
    { event: 'view', page: null },
    {},
    { event: 'view', page: 'toolkit', extra: 'x'.repeat(2000) },
  ]) assert.equal(parse(body), null);
});

test('only the canonical store origin can report the store page', () => {
  for (const origin of [website, 'https://truthjblue.com']) {
    assert.equal(isFunnelOriginForPage(origin, 'toolkit'), true);
    assert.equal(isFunnelOriginForPage(origin, 'home'), true);
    assert.equal(isFunnelOriginForPage(origin, 'store-toolkit'), false);
  }
  assert.equal(isFunnelOriginForPage(store, 'store-toolkit'), true);
  assert.equal(isFunnelOriginForPage(store, 'toolkit'), false);
  assert.equal(isFunnelOriginForPage(store, 'home'), false);
  for (const origin of [null, '', 'null', 'http://store.truthjblue.com', 'https://store.truthjblue.com:444', 'https://store.truthjblue.com.attacker.test', 'https://preview.vercel.app']) {
    assert.equal(isFunnelOriginForPage(origin, 'store-toolkit'), false);
    assert.equal(isFunnelOriginForPage(origin, 'toolkit'), false);
  }
});

test('the API stores only parsed counters, rejects origin/page mismatches and always responds without blocking navigation', async (t) => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const originalAlternateKey = process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY;
  // The service helper accepts only this configured project. All fetch calls
  // below are intercepted by the mock; no request or synthetic data is sent.
  process.env.NEXT_PUBLIC_SUPABASE_URL = SUPABASE_PROJECT_URL;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'synthetic-service-role';
  delete process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY;
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const warnings: unknown[][] = [];
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    return new Response(null, { status: 201 });
  });
  t.mock.method(console, 'warn', (...args: unknown[]) => { warnings.push(args); });
  const request = (body: unknown, origin: string | null = website) => new Request(`${website}/api/funnel-event`, {
    method: 'POST',
    headers: {
      ...(origin ? { origin } : {}),
      'content-type': 'text/plain;charset=UTF-8',
      'user-agent': 'Synthetic iPhone browser',
      cookie: 'synthetic-private-cookie',
      'x-forwarded-for': '192.0.2.1',
    },
    body: JSON.stringify(body),
  });
  try {
    const { POST } = await import('../app/api/funnel-event/route.ts');
    for (const body of [
      { event: 'checkout_click', page: 'toolkit', product: 'toolkit' },
      { event: 'store_product_click', page: 'home', product: 'toolkit', measurement_version: 2 },
    ]) {
      const response = await POST(request({ ...body, email: 'synthetic@example.test', page_location: 'https://example.test/?private=synthetic' }));
      assert.equal(response.status, 204);
      assert.equal(await response.text(), '');
      const last = calls.at(-1)!;
      assert.equal(last.url, `${SUPABASE_PROJECT_URL}/rest/v1/funnel_events`);
      assert.deepEqual(JSON.parse(String(last.init.body)), parse(body, 'Synthetic iPhone browser'));
      assert.equal(last.init.credentials, undefined);
      assert.deepEqual(last.init.headers, {
        apikey: 'synthetic-service-role', Authorization: 'Bearer synthetic-service-role',
        'Content-Type': 'application/json', Prefer: 'return=minimal',
      });
      assert.doesNotMatch(JSON.stringify(last), /synthetic@example|private-cookie|192\.0\.2\.1|iPhone|page_location/);
    }
    const storeBody = { event: 'view', page: 'store-toolkit', product: 'toolkit', measurement_version: 2 };
    assert.equal((await POST(request(storeBody, store))).status, 204);
    assert.equal(calls.length, 3);
    assert.deepEqual(JSON.parse(String(calls[2].init.body)), { ...storeBody, device: 'mobile' });

    const invalid: Array<[unknown, string | null]> = [
      [storeBody, website], [storeBody, 'https://truthjblue.com'], [storeBody, null],
      [storeBody, 'https://store.truthjblue.com.attacker.test'],
      [{ event: 'view', page: 'toolkit', measurement_version: 2 }, store],
      [{ event: 'view', page: 'home', measurement_version: 2 }, store],
      [{ event: 'view', page: 'home' }, website],
      [{ event: 'store_product_click', page: 'toolkit', product: 'audit', measurement_version: 2 }, website],
      [{ event: 'checkout_click', page: 'toolkit', product: 'toolkit', measurement_version: '2' }, website],
      [{ event: 'purchase', page: 'toolkit', product: 'toolkit', measurement_version: 2 }, website],
    ];
    for (const [body, origin] of invalid) assert.equal((await POST(request(body, origin))).status, 204);
    assert.equal(calls.length, 3, 'rejected requests never reach storage');
    assert.equal((await POST({ headers: new Headers({ origin: website }), text: async () => { throw new Error('Synthetic body read failure'); } } as unknown as Request)).status, 204);
    assert.equal(calls.length, 3);

    fetchMock.mock.mockImplementation(async () => new Response('Synthetic private service error', { status: 503 }));
    assert.equal((await POST(request({ event: 'view', page: 'toolkit' }))).status, 204);
    fetchMock.mock.mockImplementation(async () => { throw new Error('Synthetic private exception'); });
    assert.equal((await POST(request({ event: 'view', page: 'toolkit' }))).status, 204);
    assert.deepEqual(warnings, [['funnel-event insert failed', 503], ['funnel-event insert unavailable']]);

    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const countBeforeMissingConfig = fetchMock.mock.callCount();
    assert.equal((await POST(request({ event: 'view', page: 'toolkit' }))).status, 204);
    assert.equal(fetchMock.mock.callCount(), countBeforeMissingConfig);
  } finally {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
    if (originalAlternateKey === undefined) delete process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY;
    else process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY = originalAlternateKey;
  }
});
