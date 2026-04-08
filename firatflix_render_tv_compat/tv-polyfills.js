(function () {
  if (!window.console) { window.console = { log:function(){}, warn:function(){}, error:function(){}, info:function(){}, debug:function(){} }; }

  if (!Object.fromEntries) {
    Object.fromEntries = function (iterable) {
      var obj = {};
      for (var i = 0; i < iterable.length; i++) {
        var pair = iterable[i];
        if (pair && pair.length >= 2) obj[pair[0]] = pair[1];
      }
      return obj;
    };
  }

  if (!Promise.allSettled) {
    Promise.allSettled = function (promises) {
      return Promise.all((promises || []).map(function (p) {
        return Promise.resolve(p).then(function (value) {
          return { status: 'fulfilled', value: value };
        }, function (reason) {
          return { status: 'rejected', reason: reason };
        });
      }));
    };
  }

  if (!window.crypto) window.crypto = {};
  if (!window.crypto.randomUUID) {
    window.crypto.randomUUID = function () {
      var d = new Date().getTime();
      if (window.performance && typeof window.performance.now === 'function') d += performance.now();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
    };
  }

  if (!window.URLSearchParams) {
    window.URLSearchParams = function (input) {
      this._pairs = [];
      if (typeof input === 'string') {
        var q = input.charAt(0) === '?' ? input.slice(1) : input;
        if (q) {
          var parts = q.split('&');
          for (var i = 0; i < parts.length; i++) {
            var kv = parts[i].split('=');
            this._pairs.push([decodeURIComponent(kv[0] || ''), decodeURIComponent(kv[1] || '')]);
          }
        }
      }
    };
    window.URLSearchParams.prototype.get = function (key) {
      for (var i = 0; i < this._pairs.length; i++) if (this._pairs[i][0] === key) return this._pairs[i][1];
      return null;
    };
    window.URLSearchParams.prototype.set = function (key, value) {
      for (var i = 0; i < this._pairs.length; i++) if (this._pairs[i][0] === key) { this._pairs[i][1] = String(value); return; }
      this._pairs.push([key, String(value)]);
    };
    window.URLSearchParams.prototype.toString = function () {
      return this._pairs.map(function (pair) {
        return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]);
      }).join('&');
    };
  }

  if (!window.fetch) {
    function HeadersLite(map) {
      this._map = map || {};
    }
    HeadersLite.prototype.get = function (name) {
      return this._map[(name || '').toLowerCase()] || null;
    };

    window.fetch = function (input, init) {
      return new Promise(function (resolve, reject) {
        try {
          var xhr = new XMLHttpRequest();
          var method = (init && init.method) || 'GET';
          xhr.open(method, String(input), true);
          if (init && init.headers) {
            for (var k in init.headers) {
              if (Object.prototype.hasOwnProperty.call(init.headers, k)) xhr.setRequestHeader(k, init.headers[k]);
            }
          }
          xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            var headerMap = {};
            var raw = xhr.getAllResponseHeaders() || '';
            raw.trim().split(/?
/).forEach(function (line) {
              var idx = line.indexOf(':');
              if (idx > -1) headerMap[line.slice(0, idx).toLowerCase()] = line.slice(idx + 1).trim();
            });
            var body = xhr.responseText;
            resolve({
              ok: xhr.status >= 200 && xhr.status < 300,
              status: xhr.status,
              url: String(input),
              headers: new HeadersLite(headerMap),
              text: function () { return Promise.resolve(body); },
              json: function () { return Promise.resolve(JSON.parse(body)); }
            });
          };
          xhr.onerror = function () { reject(new Error('Network request failed')); };
          xhr.send((init && init.body) || null);
        } catch (err) {
          reject(err);
        }
      });
    };
  }
})();
