(function () {
  const cfg = window.FIRATFLIX_RUNTIME_CONFIG || {};
  const PROXY_PATH = '/proxy?url=';

  function isAbsoluteHttpUrl(value) {
    return typeof value === 'string' && /^https?:\/\//i.test(value);
  }

  function isAlreadyProxied(value) {
    return typeof value === 'string' && value.indexOf(PROXY_PATH) !== -1;
  }

  function isExternal(value) {
    try {
      const url = new URL(value, window.location.href);
      return /^https?:$/i.test(url.protocol) && url.origin !== window.location.origin;
    } catch {
      return false;
    }
  }

  function toProxyUrl(value) {
    if (!value || isAlreadyProxied(value)) return value;
    return PROXY_PATH + encodeURIComponent(value);
  }

  function seedSource() {
    const source = cfg.defaultSource;
    if (!source) return;
    const payload = {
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

  const nativeFetch = window.fetch.bind(window);
  window.fetch = function patchedFetch(input, init) {
    const request = input instanceof Request ? input : null;
    const rawUrl = request ? request.url : String(input);

    if (isAbsoluteHttpUrl(rawUrl) && isExternal(rawUrl)) {
      const nextInput = toProxyUrl(rawUrl);
      const nextInit = Object.assign({}, init || {});
      if (!nextInit.method && request) nextInit.method = request.method;
      if (!nextInit.headers && request) nextInit.headers = request.headers;
      return nativeFetch(nextInput, nextInit);
    }

    return nativeFetch(input, init);
  };

  const nativeOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function patchedOpen(method, url) {
    const nextUrl = isAbsoluteHttpUrl(url) && isExternal(url) ? toProxyUrl(url) : url;
    return nativeOpen.apply(this, [method, nextUrl].concat([].slice.call(arguments, 2)));
  };

  seedSource();
  clearCache();
  setDebugLevel();
  setStartRoute();
})();
