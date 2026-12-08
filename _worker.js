module.exports = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Supported static asset paths (exact match)
    const STATIC_ASSETS = new Set([
      '/assets/catalog.js',
      '/scripts/soundboard.js',
      '/styles.css',
    ]);

    // Determine if the path is a supported static asset
    const isStaticAsset = STATIC_ASSETS.has(path) ||
      (path.startsWith('/assets/audio/') && path.endsWith('.mp3'));

    if (isStaticAsset) {
      const response = await env.ASSETS.fetch(request);
      if (!response.ok) {
        return new Response('Not Found', { status: 404 });
      }
      const contentType = getContentType(path);
      const headers = new Headers(response.headers);
      headers.set('Content-Type', contentType);
      return new Response(response.body, { status: response.status, headers });
    }

    // Non-static SPA route: fall back to index.html
    const indexUrl = new URL(request.url);
    indexUrl.pathname = '/index.html';
    const indexRequest = new Request(indexUrl, request);
    return env.ASSETS.fetch(indexRequest);
  },
};

function getContentType(path) {
  if (path.endsWith('.js')) return 'application/javascript';
  if (path.endsWith('.mp3')) return 'audio/mpeg';
  if (path.endsWith('.css')) return 'text/css';
  return 'application/octet-stream';
}
