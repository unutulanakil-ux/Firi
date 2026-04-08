const http = require('http');
const https = require('https');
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
  '.txt': 'text/plain; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function serveFile(reqPath, res) {
  let safePath = decodeURIComponent(reqPath.split('?')[0]);
  if (safePath === '/') safePath = '/index.html';

  const abs = path.join(ROOT, safePath);
  const normalized = path.normalize(abs);

  if (!normalized.startsWith(ROOT)) {
    return send(res, 403, 'Forbidden', {
      'content-type': 'text/plain; charset=utf-8',
    });
  }

  fs.readFile(normalized, (err, data) => {
    if (err) {
      return send(res, 404, 'Not found', {
        'content-type': 'text/plain; charset=utf-8',
      });
    }

    const ext = path.extname(normalized).toLowerCase();
    send(res, 200, data, {
      'content-type': MIME[ext] || 'application/octet-stream',
    });
  });
}

function makeRuntimeConfig() {
  return `window.__FIRATFLIX_RUNTIME__ = ${JSON.stringify(
    {
      defaultPlaylistUrl: DEFAULT_PLAYLIST_URL,
      defaultEpgUrl: DEFAULT_EPG_URL,
      defaultSourceLabel: DEFAULT_SOURCE_LABEL,
    },
    null,
    2
  )};\n`;
}

function strictHttpUrl(target) {
  try {
    const p = new URL(target);
    return p.protocol === 'http:' || p.protocol === 'https:';
  } catch {
    return false;
  }
}

function isRedirect(statusCode) {
  return [301, 302, 303, 307, 308].includes(Number(statusCode || 0));
}

function resolveHeaders(req, targetUrl) {
  const headers = {
    'User-Agent':
      req.headers['user-agent'] ||
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': req.headers['accept'] || '*/*',
    'Accept-Encoding': 'identity',
    'Connection': 'close',
    'Host': targetUrl.host,
  };

  if (req.headers.range) {
    headers['Range'] = req.headers.range;
  }

  return headers;
}

function shouldTreatAsM3U8(contentType, targetUrl) {
  const type = String(contentType || '').toLowerCase();
  const p = targetUrl.pathname.toLowerCase();
  return (
    p.includes('.m3u8') ||
    type.includes('application/vnd.apple.mpegurl') ||
    type.includes('application/x-mpegurl')
  );
}

function rewriteM3U8(body, sourceUrl) {
  body = body.replace(/URI="([^"]+)"/g, (_, uri) => {
    const full = new URL(uri, sourceUrl).toString();
    return `URI="/proxy?url=${encodeURIComponent(full)}"`;
  });

  const lines = body.split(/\r?\n/);
  const out = [];

  for (const line of lines) {
    const s = line.trim();
    if (!s || s.startsWith('#')) {
      out.push(line);
    } else {
      const full = new URL(s, sourceUrl).toString();
      out.push(`/proxy?url=${encodeURIComponent(full)}`);
    }
  }

  return out.join('\n');
}

function passthroughHeaders(upstreamHeaders, isPlaylist) {
  const headers = {
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  };

  const allowed = [
    'content-type',
    'content-range',
    'accept-ranges',
    'etag',
    'last-modified',
  ];

  for (const key of allowed) {
    if (upstreamHeaders[key]) {
      headers[key] = upstreamHeaders[key];
    }
  }

  if (isPlaylist && !headers['content-type']) {
    headers['content-type'] = 'application/vnd.apple.mpegurl; charset=utf-8';
  }

  return headers;
}

function proxyRequest(req, res, targetUrl, redirectCount = 0) {
  if (redirectCount > 5) {
    return send(
      res,
      502,
      JSON.stringify({ error: 'too many redirects', target: targetUrl.toString() }),
      { 'content-type': 'application/json; charset=utf-8' }
    );
  }

  const lib = targetUrl.protocol === 'https:' ? https : http;

  const upstreamReq = lib.request(
    targetUrl,
    {
      method: 'GET',
      headers: resolveHeaders(req, targetUrl),
      timeout: 10000,
    },
    (upstreamRes) => {
      const statusCode = upstreamRes.statusCode || 502;
      const location = upstreamRes.headers.location;

      if (isRedirect(statusCode) && location) {
        const nextUrl = new URL(location, targetUrl);
        upstreamRes.resume();
        return proxyRequest(req, res, nextUrl, redirectCount + 1);
      }

      const contentType = upstreamRes.headers['content-type'] || '';
      const isM3U8 = shouldTreatAsM3U8(contentType, targetUrl);

      console.log(`[proxy] ${statusCode} ${targetUrl.toString()}`);

      if (isM3U8) {
        const chunks = [];
        upstreamRes.on('data', (chunk) => chunks.push(chunk));
        upstreamRes.on('end', () => {
          try {
            const text = Buffer.concat(chunks).toString('utf8');
            const rewritten = rewriteM3U8(text, targetUrl.toString());
            res.writeHead(200, passthroughHeaders(upstreamRes.headers, true));
            res.end(rewritten);
          } catch (err) {
            send(
              res,
              502,
              `Playlist hatasi: ${err.message || 'unknown error'}`,
              { 'content-type': 'text/plain; charset=utf-8' }
            );
          }
        });
        upstreamRes.on('error', (err) => {
          send(
            res,
            502,
            `Playlist hatasi: ${err.message || 'unknown error'}`,
            { 'content-type': 'text/plain; charset=utf-8' }
          );
        });
        return;
      }

      const headers = passthroughHeaders(upstreamRes.headers, false);
      res.writeHead(statusCode, headers);

      upstreamRes.on('error', (err) => {
        console.error('[proxy] upstream stream error', err.message || err);
        try {
          res.end();
        } catch {}
      });

      upstreamRes.pipe(res);
    }
  );

  upstreamReq.setTimeout(180000, () => {
    upstreamReq.destroy(new Error('upstream timeout'));
  });

  upstreamReq.on('error', (err) => {
    console.error('[proxy] error', err.message || err);
    send(
      res,
      502,
      JSON.stringify({ error: err.message || 'proxy error', target: targetUrl.toString() }),
      {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*',
      }
    );
  });

  upstreamReq.end();
}

const server = http.createServer((req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host}`);

    if (reqUrl.pathname === '/health') {
      return send(res, 200, 'ok', {
        'content-type': 'text/plain; charset=utf-8',
      });
    }

    if (reqUrl.pathname === '/runtime-config.js') {
      return send(res, 200, makeRuntimeConfig(), {
        'content-type': 'application/javascript; charset=utf-8',
        'cache-control': 'no-store',
      });
    }

    if (reqUrl.pathname === '/proxy') {
      const target = (reqUrl.searchParams.get('url') || '').trim();

      if (!strictHttpUrl(target)) {
        return send(res, 400, 'Gecersiz URL', {
          'content-type': 'text/plain; charset=utf-8',
        });
      }

      return proxyRequest(req, res, new URL(target), 0);
    }

    return serveFile(reqUrl.pathname, res);
  } catch (err) {
    return send(
      res,
      500,
      JSON.stringify({ error: err.message || 'server error' }),
      {
        'content-type': 'application/json; charset=utf-8',
      }
    );
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`FIRATFLIX server listening on ${PORT}`);
});
