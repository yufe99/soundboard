/* ================================================================
   Soundboard shared runtime — native JavaScript only.
   No build step, no CDN, no third-party runtime.
   - T()/N(): Web Audio synthesis helpers used by assets/catalog.js
   - search: matches sound name, 梗说明 (description) and tags,
     results link to /sounds/<slug>/ landing pages
   - share link copy for any [data-copy-link] button
   - event recording: 「用了工具」 on first use, 「拿到结果」 on play/save
   ================================================================ */
(function () {
  'use strict';

  /* ---------- Web Audio synthesis helpers ---------- */
  var sharedCtx = null;

  function audioCtx() {
    if (!sharedCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return null; }
      sharedCtx = new AC();
    }
    if (sharedCtx.state === 'suspended') { sharedCtx.resume(); }
    return sharedCtx;
  }

  /* T(): one oscillator note with optional pitch glide. */
  function T(c, o, opts) {
    var at = opts.at || 0;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(1, opts.f), at);
    if (opts.f2) {
      if (opts.curve === 'lin') {
        osc.frequency.linearRampToValueAtTime(Math.max(1, opts.f2), at + opts.dur);
      } else {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.f2), at + opts.dur);
      }
    }
    var vol = opts.vol == null ? 0.3 : opts.vol;
    var a = opts.a == null ? 0.008 : opts.a;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(vol, at + a);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + opts.dur);
    osc.connect(gain);
    gain.connect(o);
    osc.start(at);
    osc.stop(at + opts.dur + 0.05);
  }

  /* N(): filtered noise burst with optional frequency sweep. */
  function N(c, o, opts) {
    var at = opts.at || 0;
    var dur = opts.dur;
    var sr = c.sampleRate;
    var buf = c.createBuffer(1, Math.max(1, Math.ceil(dur * sr)), sr);
    var data = buf.getChannelData(0);
    var i;
    for (i = 0; i < data.length; i++) { data[i] = Math.random() * 2 - 1; }
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = opts.ft || 'bandpass';
    filter.frequency.setValueAtTime(Math.max(1, opts.f || 1000), at);
    if (opts.f2) { filter.frequency.exponentialRampToValueAtTime(Math.max(1, opts.f2), at + dur); }
    filter.Q.value = opts.q || 1;
    var gain = c.createGain();
    var vol = opts.vol == null ? 0.3 : opts.vol;
    var a = opts.a == null ? 0.01 : opts.a;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(vol, at + a);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(o);
    src.start(at);
    src.stop(at + dur + 0.05);
  }

  /* Play one catalog sound into the shared AudioContext destination. */
  function playSound(sound) {
    var c = audioCtx();
    if (!c || typeof sound.play !== 'function') { return; }
    sound.play(c, c.destination);
    markResultGot(sound.slug || sound.id, 'play');
  }

  /* ---------- Event recording (data layer) ---------- */
  /* 「用了工具」 fires when a visitor first uses the soundboard;
     「拿到结果」 fires when a visitor successfully plays or saves a sound.
     Events go through the site data layer when one exists
     (window.recordEvent / window.dataLayer); otherwise they are kept in a
     local queue so nothing is lost. Playback, download and share paths are
     left untouched. */
  var EVENT_USED_TOOL = '用了工具';
  var EVENT_GOT_RESULT = '拿到结果';
  var EVENT_QUEUE_KEY = 'soundboard-events';

  function pushToDataLayer(entry) {
    if (typeof window.recordEvent === 'function') {
      try { window.recordEvent(entry); return; } catch (err) { /* fall through */ }
    }
    var layers = [];
    if (Array.isArray(window.dataLayer)) { layers.push(window.dataLayer); }
    if (window.SoundboardEvents && typeof window.SoundboardEvents.push === 'function') {
      layers.push(window.SoundboardEvents);
    }
    layers.forEach(function (layer) {
      try { layer.push(entry); } catch (err) {}
    });
    try {
      var queue = JSON.parse(window.localStorage.getItem(EVENT_QUEUE_KEY) || '[]');
      queue.push(entry);
      window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(queue.slice(-100)));
    } catch (err) {}
  }

  function recordSoundboardEvent(name, payload) {
    pushToDataLayer({
      event: name,
      site: 'soundboard',
      path: window.location.pathname,
      at: new Date().toISOString(),
      payload: payload || {}
    });
  }

  /* 「用了工具」 fires once per session, on first use of the soundboard. */
  function markToolUsed(reason) {
    try {
      if (window.sessionStorage.getItem('soundboard:used-tool')) { return; }
      window.sessionStorage.setItem('soundboard:used-tool', '1');
    } catch (err) {}
    recordSoundboardEvent(EVENT_USED_TOOL, { reason: reason });
  }

  /* 「拿到结果」 fires when a visitor successfully plays or saves a sound. */
  function markResultGot(slug, action) {
    recordSoundboardEvent(EVENT_GOT_RESULT, { sound: slug || null, action: action });
  }

  /* ---------- Search ---------- */
  function normalize(s) { return String(s).toLowerCase(); }

  function matchSound(sound, query) {
    var q = normalize(query);
    if (!q) { return false; }
    if (normalize(sound.name).indexOf(q) !== -1) { return true; }
    if (sound.description && normalize(sound.description).indexOf(q) !== -1) { return true; }
    var tags = Array.isArray(sound.tags) ? sound.tags : String(sound.tags || '').split(/\s+/);
    for (var i = 0; i < tags.length; i++) {
      if (tags[i] && normalize(tags[i]).indexOf(q) !== -1) { return true; }
    }
    var scenes = Array.isArray(sound.scenes) ? sound.scenes : [sound.scene];
    for (var j = 0; j < scenes.length; j++) {
      if (scenes[j] && normalize(scenes[j]).indexOf(q) !== -1) { return true; }
    }
    return false;
  }

  function durationLabel(s) {
    var d = Number(s.dur) || 0;
    return d >= 60 ? Math.floor(d / 60) + ' 分 ' + Math.round(d % 60) + ' 秒' : d.toFixed(1) + ' 秒';
  }

  function soundCard(sound) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.className = 'sound-card';
    a.href = '/sounds/' + sound.id + '/';
    var name = document.createElement('span');
    name.className = 'sound-name';
    name.textContent = sound.name;
    var meta = document.createElement('span');
    meta.className = 'sound-meta';
    meta.textContent = durationLabel(sound) + ' · ' + String(sound.tags || '');
    a.appendChild(name);
    a.appendChild(meta);
    li.appendChild(a);
    return li;
  }

  function renderList(listEl, sounds) {
    while (listEl.firstChild) { listEl.removeChild(listEl.firstChild); }
    sounds.forEach(function (s) { listEl.appendChild(soundCard(s)); });
    listEl.hidden = sounds.length === 0;
  }

  function runSearch(input) {
    var status = document.getElementById('search-status');
    var results = document.getElementById('search-results');
    var query = input.value.trim();
    if (!query) {
      results.hidden = true;
      if (status) { status.hidden = true; }
      return;
    }
    var matches = [];
    for (var i = 0; i < SOUNDS.length; i++) {
      if (matchSound(SOUNDS[i], query)) { matches.push(SOUNDS[i]); }
    }
    if (status) {
      status.textContent = '找到 ' + matches.length + ' 个声音：';
      status.hidden = matches.length === 0;
    }
    renderList(results, matches);
  }

  function renderShelves() {
    var trending = document.getElementById('trending-list');
    var fresh = document.getElementById('new-list');
    if (trending) {
      renderList(trending, SOUNDS.filter(function (s) { return s.featured; }));
    }
    if (fresh) {
      renderList(fresh, SOUNDS.filter(function (s) { return s.newThisWeek; })
        .sort(function (a, b) { return String(b.added).localeCompare(String(a.added)); }));
    }
  }

  /* ---------- Share link copy ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand('copy')) { resolve(); } else { reject(new Error('copy failed')); }
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  function flashButton(btn, message, restore) {
    var original = btn.textContent;
    btn.textContent = message;
    setTimeout(function () { btn.textContent = restore || original; }, 2000);
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target;
    var btn = target && target.closest ? target.closest('[data-copy-link]') : null;
    if (!btn) { return; }
    ev.preventDefault();
    var url = btn.getAttribute('data-share-url') || window.location.href;
    copyText(url).then(function () {
      flashButton(btn, '已复制 ✓', '复制本页分享链接');
    }, function () {
      flashButton(btn, '复制失败，请手动复制地址栏链接', null);
    });
  });

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderShelves();

    var form = document.getElementById('search-form');
    var input = document.getElementById('site-search');
    if (form && input) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        runSearch(input);
        markToolUsed('search');
      });
      input.addEventListener('input', function () {
        runSearch(input);
        markToolUsed('search');
      });
    }
  });

  /* Record 「用了工具」/「拿到结果」 without touching the existing
     play/download/share handlers, URLs or behavior. */
  document.addEventListener('click', function (ev) {
    var target = ev.target;
    if (!target || !target.closest) { return; }
    var card = target.closest('.sound-card');
    if (card) {
      markToolUsed('browse');
      return;
    }
    var saver = target.closest('[data-save], [data-download], a[download]');
    if (saver) {
      markToolUsed('save');
      markResultGot(saver.getAttribute('data-sound') || saver.getAttribute('data-slug'), 'save');
    }
  });

  window.Soundboard = {
    T: T,
    N: N,
    playSound: playSound,
    matchSound: matchSound
  };
})();
