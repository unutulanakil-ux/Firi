const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;

const DEFAULT_PLAYLIST_URL = process.env.DEFAULT_PLAYLIST_URL || '';
const DEFAULT_EPG_URL = process.env.DEFAULT_EPG_URL || '';
const DEFAULT_SOURCE_LABEL = process.env.DEFAULT_SOURCE_LABEL || 'Render Source';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.m3u': 'audio/x-mpegurl; charset=utf-8',
  '.m3u8': 'application/vnd.apple.mpegurl; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function send(res, status, body, headers) {
  res.writeHead(status, headers || {});
  res.end(body);
}

function serveFile(reqPath, res) {
  let safePath = decodeURIComponent(reqPath.split('?')[0]);
  if (safePath === '/') safePath = '/index.html';
  const abs = path.join(ROOT, safePath);
  const normalized = path.normalize(abs);

  if (!normalized.startsWith(ROOT)) {
    return send(res, 403, 'Forbidden', { 'content-type': 'text/plain; charset=utf-8' });
  }

  fs.readFile(normalized, function (err, data) {
    if (err) {
      return send(res, 404, 'Not found', { 'content-type': 'text/plain; charset=utf-8' });
    }
    const ext = path.extname(normalized).toLowerCase();
    send(res, 200, data, { 'content-type': MIME[ext] || 'application/octet-stream' });
  });
}

function makeRuntimeConfig() {
  const cfg = {
    defaultPlaylistUrl: DEFAULT_PLAYLIST_URL,
    defaultEpgUrl: DEFAULT_EPG_URL,
    defaultSourceLabel: DEFAULT_SOURCE_LABEL,
    forceDefaultSource: !!DEFAULT_PLAYLIST_URL,
    clearCacheOnBoot: !!DEFAULT_PLAYLIST_URL,
    startRoute: '#/live',
    debugLevel: 'warn'
  };
  return 'window.FIRATFLIX_RUNTIME_CONFIG = ' + JSON.stringify(cfg, null, 2) + ';
';
}

const server = http.createServer(async function (req, res) {
  try {
    const reqUrl = new URL(req.url, 'http://' + req.headers.host);

    if (reqUrl.pathname === '/health') {
      return send(res, 200, 'ok', { 'content-type': 'text/plain; charset=utf-8' });
    }

    if (reqUrl.pathname === '/runtime-config.js') {
      return send(res, 200, makeRuntimeConfig(), {
        'content-type': 'application/javascript; charset=utf-8',
        'cache-control': 'no-store'
      });
    }

    if (reqUrl.pathname === '/proxy') {
      const target = reqUrl.searchParams.get('url');
      if (!target) {
        return send(res, 400, JSON.stringify({ error: 'url param missing' }), {
          'content-type': 'application/json; charset=utf-8'
        });
      }

      let upstream;
      try {
        upstream = new URL(target);
      } catch (e) {
        return send(res, 400, JSON.stringify({ error: 'invalid url' }), {
          'content-type': 'application/json; charset=utf-8'
        });
      }

      const controller = new AbortController();
      const timeout = setTimeout(function () { controller.abort(); }, 15000);

      try {
        const upstreamRes = await fetch(upstream.toString(), {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'user-agent': 'Mozilla/5.0 FIRATFLIX Render Proxy',
            'accept': '*/*'
          }
        });

        let body = await upstreamRes.text();
        const type = upstreamRes.headers.get('content-type') || 'text/plain; charset=utf-8';

        if (/m3u|mpegurl/i.test(type) || /\.m3u8?($|\?)/i.test(upstream.pathname)) {
          body = body.replace(/^(https?:\/\/[^\s#]+)$/gim, function (m) {
            return '/proxy?url=' + encodeURIComponent(m);
          });
        }

        return send(res, upstreamRes.status, body, {
          'content-type': type,
          'cache-control': 'no-store',
          'access-control-allow-origin': '*'
        });
      } catch (err) {
        const message = err && err.name === 'AbortError' ? 'proxy timeout' : ((err && err.message) || 'proxy error');
        return send(res, 502, JSON.stringify({ error: message, target: upstream.toString() }), {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'access-control-allow-origin': '*'
        });
      } finally {
        clearTimeout(timeout);
      }
    }

    return serveFile(reqUrl.pathname, res);
  } catch (err) {
    return send(res, 500, JSON.stringify({ error: err.message || 'server error' }), {
      'content-type': 'application/json; charset=utf-8'
    });
  }
});

server.listen(PORT, '0.0.0.0', function () {
  console.log('FIRATFLIX TV-compat server listening on ' + PORT);
});
