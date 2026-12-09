const INDEX_PATH = '/index.html';

function staticContentType(pathname) {
  if (pathname === '/styles.css') {
    return 'text/css';
  }

  if (pathname === '/scripts/soundboard.js' || pathname === '/assets/catalog.js') {
    return 'application/javascript';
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
    return new Response('', {
      status: response.status,
      statusText: response.statusText,
      headers: { 'Content-Type': 'application/javascript' }
    });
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
    const isAssetRequest = pathname === '/assets' || pathname.startsWith('/assets/');
    const isConfiguredStaticFile = pathname === '/styles.css' || pathname === '/scripts/soundboard.js';

    if (isAssetRequest || isConfiguredStaticFile) {
      if (pathname === '/assets/catalog.js') {
        return serveCatalog(request, env);
      }

      const response = await env.ASSETS.fetch(request);
      const contentType = staticContentType(pathname);

      if (!response.ok) {
        return new Response('', {
          status: response.status,
          statusText: response.statusText,
          headers: contentType ? { 'Content-Type': contentType } : {}
        });
      }

      return withContentType(response, contentType);
    }

    const indexRequest = new Request(new URL(INDEX_PATH, url).toString(), {
      method: request.method,
      headers: request.headers,
      redirect: request.redirect
    });
    const indexResponse = await env.ASSETS.fetch(indexRequest);

    return withContentType(indexResponse, null);
  }
};
