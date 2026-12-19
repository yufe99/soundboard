/* ================================================================
   Soundboard shared runtime — native JavaScript only.
   No build step, no CDN, no third-party runtime.
   - T()/N(): Web Audio synthesis helpers used by assets/catalog.js
     (also exposed as window.T / window.N, which the catalog's
     play() functions call)
   - board pads and shelf cards: [data-play-sound] plays on tap
   - search: matches sound name, description and tags, results
     link to /sounds/<id>/ landing pages
   - shelves: Trending = top 10 by pop, New this week = 8 most
     recently added (by added date)
   - share link copy for any [data-copy-link] button
   - event recording: first use and successful play/save, reported
     under the platform's funnel event names (kept verbatim below)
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

  /* T(): one oscillator note with optional pitch glide.
     opts.at is an offset in seconds from now. */
  function T(c, o, opts) {
    var at = c.currentTime + (opts.at || 0);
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

  /* N(): filtered noise burst with optional frequency sweep.
     opts.at is an offset in seconds from now. */
  function N(c, o, opts) {
    var at = c.currentTime + (opts.at || 0);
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

  /* The catalog's play() functions call bare T()/N(). */
  window.T = T;
  window.N = N;

  /* Play one catalog sound into the shared AudioContext destination. */
  function playSound(sound) {
    var c = audioCtx();
    if (!c || typeof sound.play !== 'function') { return; }
    sound.play(c, c.destination);
    markResultGot(sound.slug || sound.id, 'play');
  }

  function findSound(id) {
    if (typeof SOUNDS === 'undefined' || !Array.isArray(SOUNDS)) { return null; }
    for (var i = 0; i < SOUNDS.length; i++) {
      if (SOUNDS[i].id === id) { return SOUNDS[i]; }
    }
    return null;
  }

  /* ---------- Event recording (data layer) ---------- */
  /* The first-use event fires when a visitor first uses the
     soundboard; the result event fires when a visitor successfully
     plays or saves a sound. Event names are the platform funnel
     convention and are kept verbatim. Events go through the site
     data layer when one exists (window.recordEvent /
     window.dataLayer); otherwise they are kept in a local queue so
     nothing is lost. Playback, download and share paths are left
     untouched. */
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

  /* First use fires once per session. */
  function markToolUsed(reason) {
    try {
      if (window.sessionStorage.getItem('soundboard:used-tool')) { return; }
      window.sessionStorage.setItem('soundboard:used-tool', '1');
    } catch (err) {}
    recordSoundboardEvent(EVENT_USED_TOOL, { reason: reason });
  }

  /* Result fires when a visitor successfully plays or saves a sound. */
  function markResultGot(slug, action) {
    recordSoundboardEvent(EVENT_GOT_RESULT, { sound: slug || null, action: action });
  }

  /* task_start goes through the site's one event helper at the
     moment the sound action begins. */
  function markTaskStart(slug) {
    if (window.siteEvents && typeof window.siteEvents.record === 'function') {
      window.siteEvents.record('task_start', { sound: slug || null });
    }
  }

  /* ---------- Search & shelves ---------- */
  function normalize(s) { return String(s).toLowerCase(); }

  function matchSound(sound, query) {
    var q = normalize(query);
    if (!q) { return false; }
    if (normalize(sound.name).indexOf(q) !== -1) { return true; }
    if (sound.description && normalize(sound.description).indexOf(q) !== -1) { return true; }
    if (sound.cat && normalize(sound.cat).indexOf(q) !== -1) { return true; }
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
    return d >= 60 ? Math.floor(d / 60) + 'm ' + Math.round(d % 60) + 's' : d.toFixed(1) + ' s';
  }

  function soundCard(sound) {
    var li = document.createElement('li');
    var card = document.createElement('div');
    card.className = 'sound-card';
    var play = document.createElement('button');
    play.type = 'button';
    play.className = 'sound-play';
    play.setAttribute('data-play-sound', sound.id);
    play.setAttribute('aria-label', 'Play ' + sound.name);
    play.textContent = '▶ ' + sound.name;
    var meta = document.createElement('span');
    meta.className = 'sound-meta';
    meta.textContent = durationLabel(sound) + ' · ' + String(sound.tags || '');
    var open = document.createElement('a');
    open.className = 'sound-open';
    open.href = '/sounds/' + sound.id + '/';
    open.textContent = 'Open sound page ↗';
    card.appendChild(play);
    card.appendChild(meta);
    card.appendChild(open);
    li.appendChild(card);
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
    if (!results) { return; }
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
      status.textContent = matches.length === 0
        ? 'No sounds match "' + query + '". Try a name or tag like "boom", "horn" or "discord".'
        : matches.length === 1
          ? 'Found 1 sound:'
          : 'Found ' + matches.length + ' sounds:';
      status.hidden = false;
    }
    renderList(results, matches);
  }

  /* Trending = top 10 by pop; New this week = 8 most recently added. */
  function renderShelves() {
    if (typeof SOUNDS === 'undefined' || !Array.isArray(SOUNDS) || !SOUNDS.length) { return; }
    var trending = document.getElementById('trending-board') || document.getElementById('trending-list');
    var fresh = document.getElementById('fresh-board') || document.getElementById('new-list');
    if (trending) {
      renderList(trending, SOUNDS.slice()
        .sort(function (a, b) { return (Number(b.pop) || 0) - (Number(a.pop) || 0); })
        .slice(0, 10));
    }
    if (fresh) {
      renderList(fresh, SOUNDS.slice()
        .sort(function (a, b) {
          return String(b.added).localeCompare(String(a.added)) ||
            (Number(b.pop) || 0) - (Number(a.pop) || 0);
        })
        .slice(0, 8));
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

  function flashButton(btn, message) {
    var original = btn.textContent;
    btn.textContent = message;
    setTimeout(function () { btn.textContent = original; }, 2000);
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target;
    var btn = target && target.closest ? target.closest('[data-copy-link]') : null;
    if (!btn) { return; }
    ev.preventDefault();
    var url = btn.getAttribute('data-share-url') || window.location.href;
    copyText(url).then(function () {
      flashButton(btn, 'Copied ✓');
    }, function () {
      flashButton(btn, 'Copy failed — copy the address bar link');
    });
  });

  /* ---------- Click-to-play pads & cards ---------- */
  document.addEventListener('click', function (ev) {
    var target = ev.target;
    var btn = target && target.closest ? target.closest('[data-play-sound]') : null;
    if (!btn) { return; }
    var sound = findSound(btn.getAttribute('data-play-sound'));
    if (!sound) { return; }
    markToolUsed('play');
    markTaskStart(sound.id);
    playSound(sound);
    btn.classList.add('is-playing');
    setTimeout(function () { btn.classList.remove('is-playing'); }, 500);
  });

  /* ---------- Inline Discord soundboard ---------- */
  /* Contract for the categories/discord inline board:
       <div data-discord-soundboard>
         <button type="button" data-sound-id="ping" aria-pressed="false">Play</button>
         <audio data-audio-for="ping" src="/assets/audio/ping.mp3"></audio>
       </div>
     One tap plays the MP3 for that id, one inline sound at a time;
     tapping the active pad pauses it again. Download anchors (plain
     hrefs to /assets/audio/*.mp3 with [download]) are ordinary links
     and are never intercepted here, so they keep working with
     JavaScript disabled. Nothing is auto-played. */
  var inlineAudio = null;
  var inlineButton = null;

  function clearInlineButton(btn) {
    if (!btn) { return; }
    btn.setAttribute('aria-pressed', 'false');
    btn.classList.remove('is-playing');
  }

  function setInlineButton(btn) {
    if (!btn) { return; }
    btn.setAttribute('aria-pressed', 'true');
    btn.classList.add('is-playing');
  }

  function stopInlineSound() {
    if (inlineAudio) {
      try { inlineAudio.pause(); } catch (err) {}
      try { inlineAudio.currentTime = 0; } catch (err) {}
    }
    clearInlineButton(inlineButton);
    inlineAudio = null;
    inlineButton = null;
  }

  function inlineAudioFor(board, soundId) {
    if (!board || !soundId) { return null; }
    var nodes = board.querySelectorAll('[data-audio-for]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-audio-for') === soundId) { return nodes[i]; }
    }
    return null;
  }

  function initInlineBoards() {
    var boards = document.querySelectorAll('[data-discord-soundboard]');
    Array.prototype.forEach.call(boards, function (board) {
      var audios = board.querySelectorAll('[data-audio-for]');
      Array.prototype.forEach.call(audios, function (audio) {
        /* Explicit tap only: never start a sound on load. */
        audio.autoplay = false;
        audio.addEventListener('ended', function () {
          if (inlineAudio === audio) { stopInlineSound(); }
        });
      });
      var buttons = board.querySelectorAll('[data-sound-id]');
      Array.prototype.forEach.call(buttons, function (btn) {
        if (!btn.hasAttribute('aria-pressed')) {
          btn.setAttribute('aria-pressed', 'false');
        }
      });
    });
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target;
    var btn = target && target.closest ? target.closest('[data-sound-id]') : null;
    /* Links keep their native behaviour (download / navigation). */
    if (!btn || btn.tagName === 'A') { return; }
    var board = btn.closest('[data-discord-soundboard]');
    if (!board) { return; }
    var soundId = btn.getAttribute('data-sound-id');
    var audio = inlineAudioFor(board, soundId);
    if (!audio) { return; }
    if (inlineAudio === audio) {
      stopInlineSound();
      return;
    }
    stopInlineSound();
    inlineAudio = audio;
    inlineButton = btn;
    setInlineButton(btn);
    markToolUsed('play');
    markTaskStart(soundId);
    try { audio.currentTime = 0; } catch (err) {}
    var played = null;
    try { played = audio.play(); } catch (err) { played = null; }
    if (played && typeof played.catch === 'function') {
      played.catch(function () {
        if (inlineAudio === audio) { stopInlineSound(); }
      });
    }
  });

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderShelves();
    initInlineBoards();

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

  /* Record first-use / result without touching the existing
     play/download/share handlers, URLs or behavior. */
  document.addEventListener('click', function (ev) {
    var target = ev.target;
    if (!target || !target.closest) { return; }
    var card = target.closest('.sound-card, .board-link, .scene-card');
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
    matchSound: matchSound,
    markToolUsed: markToolUsed,
    markResultGot: markResultGot
  };
})();
