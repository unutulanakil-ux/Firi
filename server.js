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

function isRedirect(statusCode) {
  return [301, 302, 303, 307, 308].includes(Number(statusCode || 0));
}

function upstreamRequest(targetUrl, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) {
      reject(new Error('too many redirects'));
      return;
    }

    const lib = targetUrl.protocol === 'https:' ? https : http;

    const req = lib.request(
      targetUrl,
      {
        method: 'GET',
        headers: {
          Host: targetUrl.host,
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          Accept: '*/*',
          'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
          'Accept-Encoding': 'identity',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
          Connection: 'close',
          Referer: `${targetUrl.origin}/`,
          Origin: targetUrl.origin,
        },
        timeout: 15000,
      },
      (upstreamRes) => {
        const statusCode = upstreamRes.statusCode || 502;
        const location = upstreamRes.headers.location;

        if (isRedirect(statusCode) && location) {
          const nextUrl = new URL(location, targetUrl);
          upstreamRes.resume();
          return resolve(upstreamRequest(nextUrl, redirectCount + 1));
        }

        const chunks = [];

        upstreamRes.on('data', (chunk) => chunks.push(chunk));
        upstreamRes.on('end', () => {
          resolve({
            statusCode,
            headers: upstreamRes.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            finalUrl: targetUrl.toString(),
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('upstream timeout'));
    });

    req.on('error', reject);
    req.end();
  });
}

function rewritePlaylistUrls(body) {
  return body.replace(
    /^(https?:\/\/[^\s#]+)$/gim,
    (m) => `/proxy?url=${encodeURIComponent(m)}`
  );
}

const server = http.createServer(async (req, res) => {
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
      const target = reqUrl.searchParams.get('url');

      if (!target) {
        return send(
          res,
          400,
          JSON.stringify({ error: 'url param missing' }),
          {
            'content-type': 'application/json; charset=utf-8',
          }
        );
      }

      let upstream;
      try {
        upstream = new URL(target);
      } catch {
        return send(
          res,
          400,
          JSON.stringify({ error: 'invalid url' }),
          {
            'content-type': 'application/json; charset=utf-8',
          }
        );
      }

      try {
        const upstreamRes = await upstreamRequest(upstream);

        let body = upstreamRes.body;
        const type =
          upstreamRes.headers['content-type'] || 'text/plain; charset=utf-8';

        if (
          /m3u|mpegurl/i.test(type) ||
          /\.m3u8?($|\?)/i.test(upstreamRes.finalUrl) ||
          /\.m3u8?($|\?)/i.test(upstream.pathname)
        ) {
          body = rewritePlaylistUrls(body);
        }

        console.log(`[proxy] ${upstreamRes.statusCode} ${upstreamRes.finalUrl}`);

        return send(res, upstreamRes.statusCode, body, {
          'content-type': type,
          'cache-control': 'no-store',
          'access-control-allow-origin': '*',
        });
      } catch (err) {
        console.error('[proxy] error', err && err.message ? err.message : err);

        return send(
          res,
          502,
          JSON.stringify({
            error: err && err.message ? err.message : 'proxy error',
            target: upstream.toString(),
          }),
          {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'access-control-allow-origin': '*',
          }
        );
      }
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
