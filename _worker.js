/* Cloudflare's static assets answer a request for an .html file with a
   redirect to its clean URL (/index.html → /, /about/index.html →
   /about/, /about.html → /about). A Worker that answers a page by
   fetching that .html file from env.ASSETS hands the redirect to the
   browser, which asks the Worker again — so no page ever loads. Fetch
   the page's clean URL instead: the directory form of the request, and
   never the .html file. */
function pageCleanPath(pathname) {
  if (pathname === '/index.html') { return '/'; }
  if (pathname.endsWith('.html')) {
    return pathname.slice(0, -'.html'.length) + '/';
  }
  if (pathname === '/' || pathname.endsWith('/')) {
    return pathname;
  }
  return pathname + '/';
}

const WORKER_ONLY_EVENT_NAMES = new Set([
  'purchase',
  'refund',
  'checkout_started',
  'checkout_completed'
]);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function randomHex(count) {
  const hex = '0123456789abcdef';
  const bytes = new Uint8Array(count);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    out += hex[bytes[i] & 15];
  }
  return out;
}

function jsonResponse(payload, status) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

async function handleSiteEvents(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    return jsonResponse({ error: 'invalid JSON body' }, 400);
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ error: 'invalid body' }, 400);
  }

  const { name, path, props } = body;

  if (!isNonEmptyString(name)) {
    return jsonResponse({ error: 'name must be a non-empty string' }, 400);
  }

  if (WORKER_ONLY_EVENT_NAMES.has(name)) {
    return jsonResponse({ error: 'event name is reserved' }, 400);
  }

  if (path !== undefined && !isNonEmptyString(path)) {
    return jsonResponse({ error: 'path must be a string' }, 400);
  }

  if (props !== undefined && props !== null && (typeof props !== 'object' || Array.isArray(props))) {
    return jsonResponse({ error: 'props must be an object' }, 400);
  }

  if (!env.DB) {
    /* No D1 bound yet: accept and drop the event instead of 500ing
       on every page view / play. Starts recording once DB is bound. */
    return jsonResponse({ ok: false, skipped: 'database unavailable' }, 200);
  }

  const id = `evt_${randomHex(16)}`;
  const occurredAt = new Date().toISOString();

  try {
    await env.DB
      .prepare(
        'INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)'
      )
      .bind(
        id,
        name,
        String(path || ''),
        JSON.stringify(props === undefined ? {} : props),
        occurredAt
      )
      .run();
  } catch (error) {
    return jsonResponse({ ok: false, skipped: 'database write failed' }, 200);
  }

  return jsonResponse({ ok: true, id }, 200);
}

function staticContentType(pathname) {
  if (pathname === '/styles.css') {
    return 'text/css';
  }

  if (pathname === '/sitemap.xml') {
    return 'application/xml';
  }

  if (pathname === '/robots.txt' || pathname === '/ads.txt') {
    return 'text/plain';
  }

  if (pathname === '/favicon.ico') {
    return 'image/vnd.microsoft.icon';
  }

  if (pathname === '/favicon.png' || pathname === '/favicon-32x32.png' || pathname === '/apple-touch-icon.png') {
    return 'image/png';
  }

  if (pathname.startsWith('/scripts/') && pathname.endsWith('.js')) {
    return 'application/javascript';
  }

  if (pathname === '/assets/catalog.js') {
    return 'application/javascript';
  }

  if (pathname.startsWith('/data/') && pathname.endsWith('.json')) {
    return 'application/json';
  }

  if (/^\/assets\/audio\/[^/]+\.mp3$/.test(pathname)) {
    return 'audio/mpeg';
  }

  return null;
}

function withContentType(response, contentType) {
  if (!contentType) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('Content-Type', contentType);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers
  });
}

async function serveCatalog(request, env) {
  const response = await env.ASSETS.fetch(request);

  if (!response.ok) {
    return withContentType(response, 'application/javascript');
  }

  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'application/javascript');
  headers.delete('Content-Length');
  headers.delete('Content-Encoding');

  let body = await response.text();
  if (!body.includes('window.SOUNDBOARD_CATALOG')) {
    body += '\nwindow.SOUNDBOARD_CATALOG = SOUNDS;\n';
  }

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === 'POST' && pathname === '/api/_site/events') {
      return handleSiteEvents(request, env);
    }

    const isAssetRequest = pathname === '/assets' || pathname.startsWith('/assets/');
    const isConfiguredStaticFile = pathname === '/styles.css' || pathname === '/sitemap.xml' || pathname === '/robots.txt' || pathname === '/ads.txt' || pathname === '/favicon.ico' || pathname === '/favicon.png' || pathname === '/favicon-32x32.png' || pathname === '/apple-touch-icon.png' || (pathname.startsWith('/scripts/') && pathname.endsWith('.js')) || (pathname.startsWith('/data/') && pathname.endsWith('.json'));

    if (isAssetRequest || isConfiguredStaticFile) {
      const response = await env.ASSETS.fetch(request);

      if (pathname === '/assets/catalog.js') {
        return serveCatalog(request, env);
      }

      return withContentType(response, staticContentType(pathname));
    }

    const pageUrl = new URL(pageCleanPath(pathname), url);
    const pageRequest = new Request(pageUrl.toString(), {
      method: request.method,
      headers: request.headers,
      redirect: request.redirect
    });
    const pageResponse = await env.ASSETS.fetch(pageRequest);

    /* Unknown paths must be a real 404, not a soft-404 copy of the
       homepage. The assets layer answers unknown page paths with the
       homepage (200), so detect that by comparing the served page's
       canonical URL with the requested path: every real page's
       canonical is itself. On mismatch, serve /404.html with a 404
       status. */
    if (pageResponse.ok && request.method === 'GET') {
      const body = await pageResponse.text();
      const canon = body.match(/<link rel="canonical" href="https:\/\/soundboard\.guru([^"]*)"/);
      if (!canon || canon[1] !== pageCleanPath(pathname)) {
        const notFound = await env.ASSETS.fetch(new URL('/404.html', url).toString());
        const headers = new Headers(notFound.headers);
        headers.set('Content-Type', 'text/html; charset=utf-8');
        return new Response(await notFound.text(), { status: 404, headers: headers });
      }
      return new Response(body, {
        status: pageResponse.status,
        headers: pageResponse.headers
      });
    }

    return withContentType(pageResponse, null);
  }
};
