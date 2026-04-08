const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 10000);
const HOST = '0.0.0.0';
const ROOT = __dirname;

const DEFAULT_PLAYLIST_URL = process.env.DEFAULT_PLAYLIST_URL || 'http://xbluex5k.xyz:8080/get.php?username=asan8442&password=6748442&type=m3u_plus';
const DEFAULT_EPG_URL = process.env.DEFAULT_EPG_URL || '';
const DEFAULT_SOURCE_LABEL = process.env.DEFAULT_SOURCE_LABEL || 'Render Test M3U';
const START_ROUTE = process.env.START_ROUTE || '#/live';
const FORCE_DEFAULT_SOURCE = String(process.env.FORCE_DEFAULT_SOURCE || 'true') === 'true';
const CLEAR_CACHE_ON_BOOT = String(process.env.CLEAR_CACHE_ON_BOOT || 'true') === 'true';
const DEBUG_LEVEL = process.env.DEBUG_LEVEL || 'info';

const TEXT_TYPES = [
  'application/json',
  'application/xml',
  'application/x-mpegurl',
  'application/vnd.apple.mpegurl',
  'audio/mpegurl',
  'audio/x-mpegurl',
  'text/plain',
  'text/xml'
];

function isTextLike(url, contentType) {
  const lowerType = String(contentType || '').toLowerCase();
  const lowerUrl = String(url || '').toLowerCase();
  return (
    TEXT_TYPES.some((type) => lowerType.includes(type)) ||
    lowerUrl.endsWith('.m3u') ||
    lowerUrl.endsWith('.m3u8') ||
    lowerUrl.endsWith('.xml') ||
    lowerUrl.includes('type=m3u') ||
    lowerUrl.includes('/player_api.php')
  );
}

function makeProxyUrl(base, raw) {
  const absolute = new URL(raw, base).toString();
  return `/proxy?url=${encodeURIComponent(absolute)}`;
}

function rewriteM3UPlaylist(text, baseUrl) {
  return text
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return line;
      try {
        return makeProxyUrl(baseUrl, trimmed);
      } catch {
        return line;
      }
    })
    .join('\n');
}

function rewriteM3U8Manifest(text, baseUrl) {
  return text
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      if (trimmed.startsWith('#')) {
        return line.replace(/URI="([^"]+)"/g, (_match, raw) => {
          try {
            return `URI="${makeProxyUrl(baseUrl, raw)}"`;
          } catch {
            return `URI="${raw}"`;
          }
        });
      }

      try {
        return makeProxyUrl(baseUrl, trimmed);
      } catch {
        return line;
      }
    })
    .join('\n');
}

function copyHeaders(source, target, extras = {}) {
  const blocked = new Set([
    'content-length',
    'content-encoding',
    'transfer-encoding',
    'connection',
    'access-control-allow-origin',
    'access-control-allow-credentials'
  ]);

  source.forEach((value, key) => {
    if (!blocked.has(String(key).toLowerCase())) {
      target.set(key, value);
    }
  });

  Object.entries(extras).forEach(([key, value]) => {
    if (value != null) target.set(key, value);
  });

  return target;
}

app.get('/healthz', (_req, res) => {
  res.type('application/json').send(JSON.stringify({ ok: true }));
});

app.get('/runtime-config.js', (_req, res) => {
  res.type('application/javascript').send(`window.FIRATFLIX_RUNTIME_CONFIG = ${JSON.stringify({
    forceDefaultSource: FORCE_DEFAULT_SOURCE,
    clearCacheOnBoot: CLEAR_CACHE_ON_BOOT,
    startRoute: START_ROUTE,
    debugLevel: DEBUG_LEVEL,
    defaultSource: {
      id: 'source-runtime-m3u',
      type: 'm3u',
      label: DEFAULT_SOURCE_LABEL,
      playlistUrl: DEFAULT_PLAYLIST_URL,
      epgUrl: DEFAULT_EPG_URL,
      createdAt: new Date().toISOString()
    }
  }, null, 2)};`);
});

app.get('/proxy', async (req, res) => {
  const target = req.query.url;
  if (!target) {
    return res.status(400).type('text/plain').send('Eksik url parametresi.');
  }

  let upstreamUrl;
  try {
    upstreamUrl = new URL(target);
  } catch {
    return res.status(400).type('text/plain').send('Geçersiz url parametresi.');
  }

  if (!/^https?:$/i.test(upstreamUrl.protocol)) {
    return res.status(400).type('text/plain').send('Sadece http/https hedeflere izin veriliyor.');
  }

  const upstreamHeaders = new Headers();
  const rangeHeader = req.get('range');
  const acceptHeader = req.get('accept');
  const refererHeader = req.get('referer');
  const originHeader = req.get('origin');

  if (rangeHeader) upstreamHeaders.set('range', rangeHeader);
  if (acceptHeader) upstreamHeaders.set('accept', acceptHeader);
  if (refererHeader) upstreamHeaders.set('referer', refererHeader);
  if (originHeader) upstreamHeaders.set('origin', originHeader);
  upstreamHeaders.set('user-agent', req.get('user-agent') || 'Mozilla/5.0 FIRATFLIX Render Proxy');

  const upstreamMethod = req.method === 'HEAD' ? 'GET' : req.method;

  let upstreamResponse;
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method: upstreamMethod,
      headers: upstreamHeaders,
      redirect: 'follow'
    });
  } catch (error) {
    return res.status(502).type('application/json').send(JSON.stringify({
      error: 'Upstream fetch failed',
      detail: error && error.message ? error.message : String(error),
      target: String(upstreamUrl)
    }));
  }

  const contentType = upstreamResponse.headers.get('content-type') || 'application/octet-stream';

  if (req.method === 'HEAD') {
    const headers = copyHeaders(upstreamResponse.headers, new Headers(), {
      'cache-control': 'no-store',
      'access-control-allow-origin': '*'
    });
    headers.forEach((value, key) => res.setHeader(key, value));
    return res.status(upstreamResponse.status).end();
  }

  if (isTextLike(upstreamUrl.toString(), contentType)) {
    let body = await upstreamResponse.text();
    const lowerUrl = upstreamUrl.toString().toLowerCase();

    if (lowerUrl.endsWith('.m3u8') || contentType.toLowerCase().includes('mpegurl')) {
      body = rewriteM3U8Manifest(body, upstreamUrl);
    } else if (lowerUrl.endsWith('.m3u') || lowerUrl.includes('type=m3u')) {
      body = rewriteM3UPlaylist(body, upstreamUrl);
    }

    const headers = copyHeaders(upstreamResponse.headers, new Headers(), {
      'content-type': contentType,
      'cache-control': 'no-store',
      'access-control-allow-origin': '*'
    });
    headers.forEach((value, key) => res.setHeader(key, value));
    return res.status(upstreamResponse.status).send(body);
  }

  const headers = copyHeaders(upstreamResponse.headers, new Headers(), {
    'cache-control': 'no-store',
    'access-control-allow-origin': '*'
  });
  headers.forEach((value, key) => res.setHeader(key, value));
  res.status(upstreamResponse.status);

  if (!upstreamResponse.body) {
    return res.end();
  }

  const nodeStream = require('stream').Readable.fromWeb(upstreamResponse.body);
  nodeStream.on('error', () => res.end());
  nodeStream.pipe(res);
});

app.use(express.static(ROOT, {
  extensions: ['html'],
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'public, max-age=300');
    }
  }
}));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/proxy') || req.path.startsWith('/healthz') || req.path.startsWith('/runtime-config.js')) {
    return next();
  }
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`FIRATFLIX Render proxy listening on http://${HOST}:${PORT}`);
});
