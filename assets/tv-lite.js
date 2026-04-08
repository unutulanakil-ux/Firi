(function () {
  var runtime = window.__FIRATFLIX_RUNTIME__ || {};
  var state = {
    mode: 'live',
    categories: [],
    items: [],
    allItems: [],
    activeCategory: 'Tümü',
    focusables: [],
    focusIndex: 0
  };

  var statusEl = document.getElementById('status');
  var categoryListEl = document.getElementById('categoryList');
  var itemsEl = document.getElementById('items');
  var messageEl = document.getElementById('message');
  var listTitleEl = document.getElementById('listTitle');
  var playerModal = document.getElementById('playerModal');
  var playerTitle = document.getElementById('playerTitle');
  var player = document.getElementById('player');

  function setStatus(text) { statusEl.innerHTML = text; }
  function setMessage(text) { messageEl.innerHTML = text; }

  function getDefaultPlaylist() {
    if (runtime.defaultPlaylistUrl) { return runtime.defaultPlaylistUrl; }
    return '';
  }

  function encodeUrl(url) { return encodeURIComponent(url); }

  function proxyUrl(url) {
    return '/proxy?url=' + encodeUrl(url);
  }

  function xhrGet(url, onSuccess, onError) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.timeout = 15000;
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4) {
        if (xhr.status >= 200 && xhr.status < 300) {
          onSuccess(xhr.responseText, xhr);
        } else {
          onError('HTTP ' + xhr.status);
        }
      }
    };
    xhr.ontimeout = function () { onError('timeout'); };
    xhr.onerror = function () { onError('network'); };
    xhr.send();
  }

  function trim(s) { return (s || '').replace(/^\s+|\s+$/g, ''); }

  function parseAttr(line, name) {
    var re = new RegExp(name + '="([^"]*)"', 'i');
    var m = line.match(re);
    return m ? m[1] : '';
  }

  function parseTitle(line) {
    var idx = line.lastIndexOf(',');
    if (idx >= 0) return trim(line.substring(idx + 1));
    return trim(line);
  }

  function detectMode(group, title, url) {
    var g = (group || '').toLowerCase();
    var t = (title || '').toLowerCase();
    var u = (url || '').toLowerCase();
    if (g.indexOf('film') >= 0 || g.indexOf('movie') >= 0 || t.indexOf('1080p') >= 0 || u.indexOf('/movie/') >= 0) return 'movies';
    if (g.indexOf('dizi') >= 0 || g.indexOf('series') >= 0 || u.indexOf('/series/') >= 0) return 'series';
    return 'live';
  }

  function parseM3U(text) {
    var lines = text.split(/\r?\n/);
    var items = [];
    var current = null;
    var i, line, title, group, logo, mode;
    for (i = 0; i < lines.length; i++) {
      line = trim(lines[i]);
      if (!line) continue;
      if (line.indexOf('#EXTINF:') === 0) {
        title = parseTitle(line);
        group = parseAttr(line, 'group-title') || 'Diğer';
        logo = parseAttr(line, 'tvg-logo');
        current = { title: title || 'İsimsiz', group: group, logo: logo };
      } else if (current && line.charAt(0) !== '#') {
        mode = detectMode(current.group, current.title, line);
        current.url = line;
        current.mode = mode;
        items.push(current);
        current = null;
      }
    }
    return items;
  }

  function renderCategories() {
    categoryListEl.innerHTML = '';
    var cats = ['Tümü'].concat(state.categories);
    var i, btn;
    for (i = 0; i < cats.length; i++) {
      btn = document.createElement('button');
      btn.className = 'category-btn focusable';
      btn.setAttribute('data-focus-index', String(i + 10));
      btn.setAttribute('data-category', cats[i]);
      btn.innerHTML = cats[i];
      if (cats[i] === state.activeCategory) btn.className += ' active';
      btn.onclick = onCategoryClick;
      categoryListEl.appendChild(btn);
    }
  }

  function getModeLabel() {
    if (state.mode === 'live') return 'Canlı TV';
    if (state.mode === 'movies') return 'Filmler';
    return 'Diziler';
  }

  function filterItems() {
    var out = [];
    var i, item;
    for (i = 0; i < state.allItems.length; i++) {
      item = state.allItems[i];
      if (item.mode !== state.mode) continue;
      if (state.activeCategory !== 'Tümü' && item.group !== state.activeCategory) continue;
      out.push(item);
    }
    return out;
  }

  function renderItems() {
    state.items = filterItems();
    listTitleEl.innerHTML = getModeLabel() + ' • ' + state.activeCategory;
    itemsEl.innerHTML = '';

    if (!state.items.length) {
      setMessage('Bu bölümde içerik bulunamadı.');
      refreshFocus();
      return;
    }

    setMessage(state.items.length + ' içerik bulundu');
    var i, item, card, meta;
    for (i = 0; i < state.items.length && i < 120; i++) {
      item = state.items[i];
      card = document.createElement('button');
      card.className = 'item-card focusable';
      card.setAttribute('data-focus-index', String(i + 100));
      card.setAttribute('data-item-index', String(i));

      meta = item.group || 'Diğer';

      card.innerHTML =
        '<div class="item-title">' + escapeHtml(item.title) + '</div>' +
        '<div class="item-meta">' + escapeHtml(meta) + '</div>';

      card.onclick = onItemClick;
      itemsEl.appendChild(card);
    }
    refreshFocus();
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function uniqueCategories(items) {
    var map = {};
    var out = [];
    var i, g;
    for (i = 0; i < items.length; i++) {
      g = items[i].group || 'Diğer';
      if (!map[g]) { map[g] = true; out.push(g); }
    }
    out.sort();
    return out;
  }

  function loadPlaylist() {
    var playlistUrl = getDefaultPlaylist();
    if (!playlistUrl) {
      setStatus('Playlist yok');
      setMessage('DEFAULT_PLAYLIST_URL tanımlı değil.');
      return;
    }
    setStatus('Playlist indiriliyor...');
    setMessage('Liste yükleniyor, lütfen bekleyin...');
    xhrGet(proxyUrl(playlistUrl), function (text) {
      var items = parseM3U(text);
      state.allItems = items;
      state.categories = uniqueCategories(items);
      setStatus('Hazır • ' + items.length + ' satır');
      renderCategories();
      renderItems();
      setHeaderButtons();
    }, function (err) {
      setStatus('Hata');
      setMessage('Playlist alınamadı: ' + err);
    });
  }

  function setHeaderButtons() {
    setActiveTab('liveTab', state.mode === 'live');
    setActiveTab('movieTab', state.mode === 'movies');
    setActiveTab('seriesTab', state.mode === 'series');
  }

  function setActiveTab(id, active) {
    var el = document.getElementById(id);
    if (!el) return;
    if (active) {
      if (el.className.indexOf('active') < 0) el.className += ' active';
    } else {
      el.className = el.className.replace(/\s*active/g, '');
    }
  }

  function onCategoryClick() {
    state.activeCategory = this.getAttribute('data-category') || 'Tümü';
    renderCategories();
    renderItems();
  }

  function openPlayer(item) {
    playerTitle.innerHTML = escapeHtml(item.title);
    player.src = proxyUrl(item.url);
    playerModal.className = 'player-modal';
    player.play && player.play();
    setStatus('Oynatılıyor');
  }

  function onItemClick() {
    var idx = parseInt(this.getAttribute('data-item-index'), 10);
    var item = state.items[idx];
    if (!item) return;
    openPlayer(item);
  }

  function closePlayer() {
    try { player.pause(); } catch (e) {}
    player.removeAttribute('src');
    player.load && player.load();
    playerModal.className = 'player-modal hidden';
    setStatus('Hazır');
  }

  function refreshFocus() {
    state.focusables = document.querySelectorAll('.focusable');
    if (!state.focusables.length) return;
    if (state.focusIndex >= state.focusables.length) state.focusIndex = 0;
    updateFocus();
  }

  function updateFocus() {
    var i;
    for (i = 0; i < state.focusables.length; i++) {
      state.focusables[i].className = state.focusables[i].className.replace(/\s*focused/g, '');
    }
    if (state.focusables[state.focusIndex]) {
      state.focusables[state.focusIndex].className += ' focused';
      if (state.focusables[state.focusIndex].scrollIntoView) {
        state.focusables[state.focusIndex].scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function moveFocus(step) {
    if (!state.focusables.length) return;
    state.focusIndex += step;
    if (state.focusIndex < 0) state.focusIndex = 0;
    if (state.focusIndex >= state.focusables.length) state.focusIndex = state.focusables.length - 1;
    updateFocus();
  }

  function activateFocus() {
    if (state.focusables[state.focusIndex] && state.focusables[state.focusIndex].click) {
      state.focusables[state.focusIndex].click();
    }
  }

  function bindKeys() {
    document.onkeydown = function (e) {
      e = e || window.event;
      var code = e.keyCode || e.which;
      if (code === 37 || code === 38) { moveFocus(-1); return false; }
      if (code === 39 || code === 40) { moveFocus(1); return false; }
      if (code === 13) { activateFocus(); return false; }
      if (code === 27 || code === 8) {
        if (playerModal.className.indexOf('hidden') < 0) {
          closePlayer();
          return false;
        }
      }
      return true;
    };
  }

  document.getElementById('reloadBtn').onclick = loadPlaylist;
  document.getElementById('liveTab').onclick = function () {
    state.mode = 'live'; state.activeCategory = 'Tümü'; renderCategories(); renderItems(); setHeaderButtons();
  };
  document.getElementById('movieTab').onclick = function () {
    state.mode = 'movies'; state.activeCategory = 'Tümü'; renderCategories(); renderItems(); setHeaderButtons();
  };
  document.getElementById('seriesTab').onclick = function () {
    state.mode = 'series'; state.activeCategory = 'Tümü'; renderCategories(); renderItems(); setHeaderButtons();
  };
  document.getElementById('closePlayer').onclick = closePlayer;

  bindKeys();
  setHeaderButtons();
  loadPlaylist();
  setTimeout(refreshFocus, 300);
})();
