import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const worker = require('../_worker.js');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexFile = path.join(root, 'index.html');

const audioDir = path.join(root, 'assets', 'audio');
const mp3Entries = fs.existsSync(audioDir)
  ? fs.readdirSync(audioDir).filter((name) => name.endsWith('.mp3')).sort()
  : [];
assert.ok(mp3Entries.length > 0, 'expected at least one MP3 in assets/audio');
const mp3Url = `/assets/audio/${mp3Entries[0]}`;
const mp3File = path.join(audioDir, mp3Entries[0]);

const assetFiles = new Map([
  ['/index.html', { file: indexFile, type: 'text/html' }],
  ['/styles.css', { file: path.join(root, 'styles.css'), type: 'application/octet-stream' }],
  ['/scripts/soundboard.js', { file: path.join(root, 'scripts', 'soundboard.js'), type: 'application/octet-stream' }],
  ['/assets/catalog.js', { file: path.join(root, 'assets', 'catalog.js'), type: 'application/octet-stream' }],
  [mp3Url, { file: mp3File, type: 'application/octet-stream' }],
]);

function expectedContentType(url) {
  if (url.endsWith('.js')) return 'application/javascript';
  if (url.endsWith('.mp3')) return 'audio/mpeg';
  if (url.endsWith('.css')) return 'text/css';
  return 'application/octet-stream';
}

function createAssetsBinding({ missingPaths = [] } = {}) {
  const requestedPaths = [];

  return {
    requestedPaths,
    async fetch(request) {
      const pathname = new URL(request.url).pathname;
      requestedPaths.push(pathname);

      if (missingPaths.includes(pathname)) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'content-type': 'application/octet-stream' },
        });
      }

      const asset = assetFiles.get(pathname);
      if (!asset) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'content-type': 'application/octet-stream' },
        });
      }

      const body = fs.readFileSync(asset.file);
      return new Response(body, {
        status: 200,
        headers: { 'content-type': asset.type },
      });
    },
  };
}

async function fetchWithAssets(url, options) {
  const env = createAssetsBinding(options);
  const response = await worker.fetch(new Request(`http://example.test${url}`), env);
  return { response, env };
}

async function responseBody(response) {
  return Buffer.from(await response.arrayBuffer());
}

test('serves supported static assets with correct MIME types and file bodies', async () => {
  const cases = [
    ['/assets/catalog.js', path.join(root, 'assets', 'catalog.js')],
    ['/scripts/soundboard.js', path.join(root, 'scripts', 'soundboard.js')],
    ['/styles.css', path.join(root, 'styles.css')],
    [mp3Url, mp3File],
  ];

  const indexBody = fs.readFileSync(indexFile);

  for (const [url, file] of cases) {
    const { response, env } = await fetchWithAssets(url);

    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get('content-type'), expectedContentType(url), url);

    const actual = await responseBody(response);
    assert.ok(actual.equals(fs.readFileSync(file)), `${url} body should match repository file`);
    assert.ok(!actual.equals(indexBody), `${url} must not fall back to index.html`);
    assert.equal(env.requestedPaths[env.requestedPaths.length - 1], url, `${url} should be requested directly`);
  }

  const catalogResponse = await fetchWithAssets('/assets/catalog.js');
  const catalogBody = await responseBody(catalogResponse.response);
  assert.match(catalogBody.toString(), /window\.SOUNDBOARD_CATALOG/);
});

test('missing supported static assets return 404 instead of index.html', async () => {
  const missingPaths = [
    '/assets/catalog.js',
    '/scripts/soundboard.js',
    '/styles.css',
    '/assets/audio/missing.mp3',
  ];

  const indexBody = fs.readFileSync(indexFile);

  for (const url of missingPaths) {
    const { response, env } = await fetchWithAssets(url, { missingPaths: [url] });

    assert.equal(response.status, 404, url);

    const actual = await responseBody(response);
    assert.ok(!actual.equals(indexBody), `${url} must not fall back to index.html`);
    assert.doesNotMatch(actual.toString(), /window\.SOUNDBOARD_CATALOG/);
    assert.equal(env.requestedPaths[env.requestedPaths.length - 1], url, `${url} should be requested directly`);
  }
});

test('non-static SPA routes fall back to index.html', async () => {
  const spaRoutes = [
    '/',
    '/categories/discord/',
    '/sounds/discord-airhorn/',
  ];

  const indexBody = fs.readFileSync(indexFile);

  for (const route of spaRoutes) {
    const { response, env } = await fetchWithAssets(route);

    assert.equal(response.status, 200, route);
    assert.equal(response.headers.get('content-type'), 'text/html', route);

    const actual = await responseBody(response);
    assert.ok(actual.equals(indexBody), `${route} should serve index.html`);
    assert.equal(env.requestedPaths[env.requestedPaths.length - 1], '/index.html', `${route} should request index.html`);
  }
});
