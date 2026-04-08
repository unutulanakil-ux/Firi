(function () {
  var cfg = window.FIRATFLIX_RUNTIME_CONFIG || {};
  var PROXY_PATH = '/proxy?url=';

  function isAbsoluteHttpUrl(value) {
    return typeof value === 'string' && /^https?:\/\//i.test(value);
  }

  function isAlreadyProxied(value) {
    return typeof value === 'string' && value.indexOf(PROXY_PATH) !== -1;
  }

  function parseUrl(value) {
    var a = document.createElement('a');
    a.href = value;
    return a;
  }

  function isExternal(value) {
    try {
      var url = parseUrl(value);
      var loc = parseUrl(window.location.href);
      return /^https?:$/i.test(url.protocol) && url.host && url.host !== loc.host;
    } catch (e) {
      return false;
    }
  }

  function toProxyUrl(value) {
    if (!value || isAlreadyProxied(value)) return value;
    return PROXY_PATH + encodeURIComponent(value);
  }

  function buildDefaultSource() {
    if (cfg.defaultSource) return cfg.defaultSource;
    if (!cfg.defaultPlaylistUrl) return null;
    return {
      id: 'source-render-default',
      type: 'm3u',
      label: cfg.defaultSourceLabel || 'Render Source',
      playlistUrl: cfg.defaultPlaylistUrl,
      epgUrl: cfg.defaultEpgUrl || '',
      createdAt: new Date().toISOString()
    };
  }

  function seedSource() {
    var source = buildDefaultSource();
    if (!source) return;
    var payload = {
      list: [source],
      activeSourceId: source.id,
      diagnostics: null,
      cacheStamp: new Date().toISOString()
    };
    try {
      if (cfg.forceDefaultSource) {
        window.localStorage.setItem('ffx:sources', JSON.stringify(payload));
      } else if (!window.localStorage.getItem('ffx:sources')) {
        window.localStorage.setItem('ffx:sources', JSON.stringify(payload));
      }
    } catch (error) {
      console.warn('[boot-override] kaynak yazılamadı', error);
    }
  }

  function clearCache() {
    if (!cfg.clearCacheOnBoot || !window.indexedDB) return;
    try {
      window.indexedDB.deleteDatabase('firatflix-cache');
    } catch (error) {
      console.warn('[boot-override] cache silinemedi', error);
    }
  }

  function setDebugLevel() {
    if (!cfg.debugLevel) return;
    try {
      window.localStorage.setItem('ffx.debug.level', cfg.debugLevel);
    } catch (error) {
      console.warn('[boot-override] debug seviyesi yazılamadı', error);
    }
  }

  function setStartRoute() {
    if (!cfg.startRoute) return;
    if (!window.location.hash) {
      window.location.hash = cfg.startRoute;
    }
  }

  if (window.fetch) {
    var nativeFetch = window.fetch.bind(window);
    window.fetch = function patchedFetch(input, init) {
      var RequestCtor = window.Request;
      var request = RequestCtor && input instanceof RequestCtor ? input : null;
      var rawUrl = request ? request.url : String(input);
      if (isAbsoluteHttpUrl(rawUrl) && isExternal(rawUrl)) {
        var nextInput = toProxyUrl(rawUrl);
        var nextInit = {};
        var k;
        init = init || {};
        for (k in init) if (Object.prototype.hasOwnProperty.call(init, k)) nextInit[k] = init[k];
        if (!nextInit.method && request) nextInit.method = request.method;
        if (!nextInit.headers && request) nextInit.headers = request.headers;
        return nativeFetch(nextInput, nextInit);
      }
      return nativeFetch(input, init);
    };
  }

  if (window.XMLHttpRequest && window.XMLHttpRequest.prototype && window.XMLHttpRequest.prototype.open) {
    var nativeOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function patchedOpen(method, url) {
      var nextUrl = isAbsoluteHttpUrl(url) && isExternal(url) ? toProxyUrl(url) : url;
      var args = Array.prototype.slice.call(arguments);
      args[1] = nextUrl;
      return nativeOpen.apply(this, args);
    };
  }

  seedSource();
  clearCache();
  setDebugLevel();
  setStartRoute();
})();
