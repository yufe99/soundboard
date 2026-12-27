/* ================================================================
   Soundboard catalog — all 83 sounds, kept in sync with
   data/sounds.json. Each entry: id, name, cat (category),
   description, dur (seconds), pop (editorial popularity score
   1-100, drives the Trending shelf), added (YYYY-MM-DD the sound
   joined the board, drives the New-this-week shelf), tags (search
   keywords), scenes, featured (pop top 10), newThisWeek (8 most
   recently added), license / attribution, and play(ctx, out),
   which synthesizes the sound live with the Web Audio API.
   Play functions call the T()/N() helpers defined in
   scripts/soundboard.js; they are only invoked on user tap,
   after both files have loaded. The same play() functions are
   rendered offline to assets/audio/<id>.mp3 by
   scripts/render-audio.mjs.
   ================================================================ */
var SOUNDS = [
      /* ----- MEME ----- */
      { id: 'airhorn', name: 'Airhorn', cat: 'meme', description: 'A double MLG airhorn blast for hype moments, clutch plays and loud entrances.', dur: 1.5, pop: 98, added: '2026-11-27', tags: 'mlg horn blast loud', scenes: ['meme'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.62].forEach(function (at) {
          T(c, o, { f: 466, f2: 440, type: 'sawtooth', at: at, dur: 0.52, vol: 0.42 });
          T(c, o, { f: 932, f2: 880, type: 'sawtooth', at: at, dur: 0.52, vol: 0.2 });
          T(c, o, { f: 233, type: 'square', at: at, dur: 0.52, vol: 0.16 });
        });
      } },
      { id: 'vine-boom', name: 'Vine Boom', cat: 'meme', description: 'The deep Vine boom for dramatic reveals, plot twists and bass-heavy punchlines.', dur: 1.7, pop: 97, added: '2026-11-25', tags: 'boom bass deep shock reveal', scenes: ['meme'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 165, f2: 36, at: 0, dur: 1.5, vol: 0.95 });
        T(c, o, { f: 55, at: 0, dur: 1.5, vol: 0.5 });
        N(c, o, { at: 0, dur: 0.4, vol: 0.22, ft: 'lowpass', f: 320 });
      } },
      { id: 'bruh', name: 'Bruh', cat: 'meme', description: 'A deadpan bruh for fails, awkward moments and questionable decisions.', dur: 0.8, pop: 95, added: '2026-11-23', tags: 'bruh moment fail deadpan', scenes: ['meme'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 175, f2: 82, type: 'sawtooth', at: 0, dur: 0.6, vol: 0.45 });
        T(c, o, { f: 88, f2: 48, type: 'square', at: 0, dur: 0.6, vol: 0.25 });
      } },
      { id: 'sad-trombone', name: 'Sad Trombone', cat: 'meme', description: 'The classic wah-wah-wah-wah sad trombone for glorious failures.', dur: 3.6, pop: 93, added: '2026-11-21', tags: 'wah wah fail womp sad trombone', scenes: ['meme'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var notes = [233, 220, 208, 196], i;
        for (i = 0; i < 3; i++) {
          T(c, o, { f: notes[i], f2: notes[i] * 0.93, type: 'sawtooth', at: i * 0.55, dur: 0.5, vol: 0.34 });
          T(c, o, { f: notes[i] / 2, type: 'triangle', at: i * 0.55, dur: 0.5, vol: 0.2 });
        }
        T(c, o, { f: 196, f2: 150, type: 'sawtooth', at: 1.65, dur: 1.7, vol: 0.36 });
        T(c, o, { f: 98, f2: 75, type: 'triangle', at: 1.65, dur: 1.7, vol: 0.2 });
      } },
      { id: 'record-scratch', name: 'Record Scratch', cat: 'meme', description: 'A DJ record scratch that freezes the moment before a rewind or flashback.', dur: 1.2, pop: 88, added: '2026-11-19', tags: 'scratch dj freeze rewind vinyl', scenes: ['meme'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          N(c, o, { at: i * 0.14, dur: 0.11, vol: 0.5, f: i % 2 ? 2400 : 900, f2: i % 2 ? 900 : 2400, q: 5 });
        }
      } },
      { id: 'fart', name: 'Fart', cat: 'meme', description: 'A cartoon fart toot for pranks and perfectly timed gross-out jokes.', dur: 1, pop: 90, added: '2026-11-17', tags: 'fart funny gross prank toot', scenes: ['meme'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 8; i++) {
          T(c, o, { f: 65 + ((i * 37) % 45), f2: 45, type: 'sawtooth', at: i * 0.095, dur: 0.11, vol: 0.5 });
        }
        N(c, o, { at: 0, dur: 0.8, vol: 0.2, ft: 'lowpass', f: 380 });
      } },
      { id: 'boing', name: 'Cartoon Boing', cat: 'meme', description: 'A springy cartoon boing for bounces, jumps and slapstick landings.', dur: 0.9, pop: 74, added: '2026-11-15', tags: 'boing spring cartoon bounce', scenes: ['meme'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 140, f2: 720, at: 0, dur: 0.32, vol: 0.55 });
        T(c, o, { f: 720, f2: 180, at: 0.32, dur: 0.45, vol: 0.5 });
      } },
      { id: 'dun-dun', name: 'Dun Dun Duuun', cat: 'meme', description: 'Dun dun duuun — a dramatic sting for shocking reveals and cliffhangers.', dur: 1.9, pop: 85, added: '2026-11-13', tags: 'dramatic dun dun duuun shock sting', scenes: ['meme'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 98, type: 'triangle', at: 0, dur: 0.38, vol: 0.7 });
        T(c, o, { f: 98, type: 'triangle', at: 0.45, dur: 0.38, vol: 0.7 });
        T(c, o, { f: 65, f2: 38, type: 'triangle', at: 0.9, dur: 0.95, vol: 0.85 });
        N(c, o, { at: 0.9, dur: 0.5, vol: 0.2, ft: 'lowpass', f: 300 });
      } },
      { id: 'plot-twist', name: 'Plot Twist Sting', cat: 'meme', description: 'A tense orchestral sting that lands right on the plot twist.', dur: 1.3, pop: 70, added: '2026-12-05', tags: 'sting drama suspense hit', scenes: ['meme'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.16, 0.32].forEach(function (at) {
          T(c, o, { f: 233, type: 'sawtooth', at: at, dur: 0.13, vol: 0.3 });
          T(c, o, { f: 277, type: 'sawtooth', at: at, dur: 0.13, vol: 0.3 });
        });
        T(c, o, { f: 233, type: 'sawtooth', at: 0.55, dur: 0.65, vol: 0.32 });
        T(c, o, { f: 277, type: 'sawtooth', at: 0.55, dur: 0.65, vol: 0.32 });
      } },
      { id: 'bass-drop', name: 'Bass Drop', cat: 'meme', description: 'An EDM bass drop with a rising sweep for stream highlights and edits.', dur: 1.8, pop: 82, added: '2026-11-11', tags: 'edm drop bass wub dubstep', scenes: ['meme'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.5, vol: 0.16, ft: 'highpass', f: 400, f2: 4200 });
        T(c, o, { f: 320, f2: 38, at: 0.5, dur: 1.2, vol: 0.95 });
        T(c, o, { f: 160, f2: 40, type: 'square', at: 0.5, dur: 0.7, vol: 0.25 });
      } },
      /* ----- FUNNY ----- */
      { id: 'applause', name: 'Applause', cat: 'funny', description: 'A burst of crowd applause and cheering for wins and announcements.', dur: 3, pop: 86, added: '2026-11-09', tags: 'clap applause crowd cheering ovation', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 52; i++) {
          N(c, o, { at: Math.random() * 2.5, dur: 0.05 + Math.random() * 0.05, vol: 0.13 + Math.random() * 0.17, f: 1100 + Math.random() * 1600, q: 1.2 });
        }
      } },
      { id: 'laugh', name: 'Laugh Track', cat: 'funny', description: 'A sitcom laugh track for jokes that deserve an audience.', dur: 2.4, pop: 84, added: '2026-11-07', tags: 'laugh haha laughing funny sitcom', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var times = [0, 0.27, 0.54, 0.81, 1.15], i;
        for (i = 0; i < times.length; i++) {
          var f = 520 - i * 28, d = i === 4 ? 0.5 : 0.19;
          T(c, o, { f: f, f2: f * 0.6, type: 'sawtooth', at: times[i], dur: d, vol: 0.3 });
          T(c, o, { f: f / 2, f2: f * 0.32, type: 'triangle', at: times[i], dur: d, vol: 0.22 });
        }
      } },
      { id: 'crickets', name: 'Crickets', cat: 'funny', description: 'Awkward crickets for jokes that bombed and long, silent pauses.', dur: 2.8, pop: 89, added: '2026-11-05', tags: 'crickets silence awkward joke bombed', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var g, i; for (g = 0; g < 4; g++) for (i = 0; i < 4; i++) {
          T(c, o, { f: 4200, at: g * 0.68 + i * 0.075, dur: 0.05, vol: 0.1 });
        }
      } },
      { id: 'drumroll', name: 'Drumroll', cat: 'funny', description: 'A snare drumroll that builds suspense before the big reveal.', dur: 2.4, pop: 80, added: '2026-11-03', tags: 'drumroll suspense announcement reveal', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var t = 0, gap = 0.1;
        while (t < 1.7) { N(c, o, { at: t, dur: 0.03, vol: 0.3, f: 1700, q: 1 }); t += gap; gap = Math.max(0.022, gap * 0.88); }
        N(c, o, { at: 1.85, dur: 0.55, vol: 0.32, ft: 'highpass', f: 5200 });
        T(c, o, { f: 523, type: 'triangle', at: 1.85, dur: 0.4, vol: 0.3 });
      } },
      { id: 'rimshot', name: 'Rimshot', cat: 'funny', description: 'Ba-dum-tss — the rimshot that punctuates a punchline.', dur: 1, pop: 87, added: '2026-11-01', tags: 'rimshot ba dum tss joke drum', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.05, vol: 0.55, f: 1800, q: 1 });
        N(c, o, { at: 0.18, dur: 0.05, vol: 0.55, f: 1800, q: 1 });
        N(c, o, { at: 0.37, dur: 0.55, vol: 0.3, ft: 'highpass', f: 6000 });
        T(c, o, { f: 5200, at: 0.37, dur: 0.4, vol: 0.07 });
      } },
      { id: 'slide-whistle', name: 'Slide Whistle', cat: 'funny', description: 'A cartoon slide whistle that swoops up and down with the fall.', dur: 1.5, pop: 66, added: '2026-10-30', tags: 'slide whistle cartoon fall up down', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 600, f2: 1450, at: 0, dur: 0.6, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1450, f2: 480, at: 0.62, dur: 0.75, vol: 0.4, curve: 'lin' });
      } },
      { id: 'party-horn', name: 'Party Horn', cat: 'funny', description: 'A kazoo party horn for birthdays, celebrations and confetti moments.', dur: 1.2, pop: 72, added: '2026-10-28', tags: 'party horn celebration birthday kazoo', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 290, f2: 540, type: 'sawtooth', at: 0, dur: 0.95, vol: 0.36 });
        T(c, o, { f: 145, f2: 270, type: 'square', at: 0, dur: 0.95, vol: 0.18 });
        N(c, o, { at: 0, dur: 0.9, vol: 0.08, f: 900, q: 2 });
      } },
      { id: 'duck-squeak', name: 'Rubber Duck', cat: 'funny', description: 'A rubber duck squeak for cute interruptions and bath-time comedy.', dur: 0.6, pop: 63, added: '2026-10-26', tags: 'duck squeak rubber toy bath', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 880, f2: 1450, at: 0, dur: 0.13, vol: 0.4 });
        T(c, o, { f: 880, f2: 1450, at: 0.22, dur: 0.16, vol: 0.42 });
      } },
      { id: 'clown-horn', name: 'Clown Horn', cat: 'funny', description: 'A clown horn honk for circus energy and silly entrances.', dur: 1, pop: 68, added: '2026-10-24', tags: 'clown horn honk circus awooga', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 370, type: 'square', at: 0, dur: 0.18, vol: 0.32 });
        T(c, o, { f: 740, type: 'sawtooth', at: 0, dur: 0.18, vol: 0.14 });
        T(c, o, { f: 330, type: 'square', at: 0.3, dur: 0.34, vol: 0.34 });
        T(c, o, { f: 660, type: 'sawtooth', at: 0.3, dur: 0.34, vol: 0.15 });
      } },
      { id: 'bubble-pop', name: 'Bubble Pop', cat: 'funny', description: 'A soft bubble pop for clicks, taps and tiny interface moments.', dur: 0.35, pop: 61, added: '2026-12-02', tags: 'pop bubble click blip', scenes: ['funny'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 380, f2: 950, at: 0, dur: 0.09, vol: 0.6 });
        N(c, o, { at: 0, dur: 0.05, vol: 0.2, ft: 'highpass', f: 2500 });
      } },
      /* ----- DISCORD ----- */
      { id: 'ping', name: 'Notification Ping', cat: 'discord', description: 'A notification ping for mentions, messages and Discord alerts.', dur: 0.8, pop: 96, added: '2026-10-22', tags: 'ping notification discord alert ding message', scenes: ['discord'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 880, type: 'triangle', at: 0, dur: 0.14, vol: 0.5 });
        T(c, o, { f: 1318, type: 'triangle', at: 0.11, dur: 0.4, vol: 0.5 });
        T(c, o, { f: 2637, at: 0.11, dur: 0.25, vol: 0.12 });
      } },
      { id: 'message-pop', name: 'Message Pop', cat: 'discord', description: 'A short message pop for DMs and chat notifications.', dur: 0.4, pop: 83, added: '2026-10-20', tags: 'message pop dm notification chat', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 520, f2: 940, at: 0, dur: 0.08, vol: 0.5 });
        T(c, o, { f: 940, f2: 700, at: 0.08, dur: 0.16, vol: 0.35 });
      } },
      { id: 'voice-join', name: 'Voice Join', cat: 'discord', description: 'A friendly two-tone chime for joining a voice channel.', dur: 0.9, pop: 79, added: '2026-10-18', tags: 'join voice channel user joined hello', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 659, type: 'triangle', at: 0, dur: 0.22, vol: 0.45 });
        T(c, o, { f: 988, type: 'triangle', at: 0.16, dur: 0.4, vol: 0.45 });
      } },
      { id: 'voice-leave', name: 'Voice Leave', cat: 'discord', description: 'A descending chime for leaving a voice channel or saying goodbye.', dur: 0.9, pop: 77, added: '2026-10-16', tags: 'leave voice channel user left bye disconnect', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 988, type: 'triangle', at: 0, dur: 0.22, vol: 0.45 });
        T(c, o, { f: 659, type: 'triangle', at: 0.16, dur: 0.4, vol: 0.45 });
      } },
      { id: 'mute-blip', name: 'Mute Toggle', cat: 'discord', description: 'A tiny mute toggle blip for mic checks and quick muting.', dur: 0.45, pop: 65, added: '2026-10-14', tags: 'mute unmute mic toggle blip', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 196, type: 'square', at: 0, dur: 0.14, vol: 0.3 });
        N(c, o, { at: 0, dur: 0.03, vol: 0.25, ft: 'highpass', f: 3000 });
      } },
      { id: 'call-ring', name: 'Incoming Call', cat: 'discord', description: 'An incoming call ringtone for fake calls and stream alerts.', dur: 3.4, pop: 71, added: '2026-10-12', tags: 'ring ringtone call incoming phone', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 1.7].forEach(function (at) {
          T(c, o, { f: 440, at: at, dur: 0.95, vol: 0.16 });
          T(c, o, { f: 480, at: at, dur: 0.95, vol: 0.16 });
        });
      } },
      { id: 'typing', name: 'Typing Clicks', cat: 'discord', description: 'Keyboard typing clicks for chat scenes and thinking-out-loud moments.', dur: 1.7, pop: 69, added: '2026-10-10', tags: 'typing keyboard clicks chat writing', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var times = [0, 0.14, 0.31, 0.44, 0.62, 0.75, 0.95, 1.1, 1.28, 1.45], i;
        for (i = 0; i < times.length; i++) N(c, o, { at: times[i], dur: 0.025, vol: 0.28, ft: 'highpass', f: 2800 });
      } },
      { id: 'ping-spam', name: 'Ping Spam', cat: 'discord', description: 'A rapid burst of notification pings for troll moments and ping spam jokes.', dur: 1.6, pop: 81, added: '2026-12-08', tags: 'ping spam everyone annoying notifications troll', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          T(c, o, { f: 880, type: 'triangle', at: i * 0.24, dur: 0.1, vol: 0.42 });
          T(c, o, { f: 1318, type: 'triangle', at: i * 0.24 + 0.08, dur: 0.16, vol: 0.42 });
        }
      } },
      { id: 'stream-start', name: 'Stream Start', cat: 'discord', description: 'A go-live chime for starting a stream or opening a show.', dur: 1.3, pop: 64, added: '2026-12-04', tags: 'stream go live start chime twitch', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.13, dur: 0.45, vol: 0.4 });
        });
      } },
      { id: 'disconnect', name: 'Disconnect', cat: 'discord', description: 'A disconnect tone for dropped calls, errors and going offline.', dur: 1, pop: 76, added: '2026-10-08', tags: 'disconnect dropped call error offline', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 620, f2: 140, type: 'square', at: 0, dur: 0.7, vol: 0.26 });
        N(c, o, { at: 0.55, dur: 0.2, vol: 0.3, ft: 'lowpass', f: 400 });
      } },
      /* ----- GAMING ----- */
      { id: 'coin', name: 'Coin Collect', cat: 'gaming', description: 'A retro coin collect chime for pickups, points and rewards.', dur: 0.55, pop: 91, added: '2026-10-06', tags: 'coin collect pickup money game item', scenes: ['gaming'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 988, type: 'square', at: 0, dur: 0.08, vol: 0.3 });
        T(c, o, { f: 1319, type: 'square', at: 0.08, dur: 0.38, vol: 0.3 });
      } },
      { id: 'power-up', name: 'Power Up', cat: 'gaming', description: 'A rising power-up arpeggio for upgrades and item pickups.', dur: 1, pop: 85, added: '2026-10-04', tags: 'power up powerup item upgrade game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047, 1319].forEach(function (f, i) {
          T(c, o, { f: f, type: 'square', at: i * 0.09, dur: 0.3, vol: 0.26 });
        });
      } },
      { id: 'game-over', name: 'Game Over', cat: 'gaming', description: 'A retro game over jingle for defeats and last lives lost.', dur: 1.9, pop: 92, added: '2026-10-02', tags: 'game over lose died fail retro', scenes: ['gaming'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [392, 370, 349, 311].forEach(function (f, i) {
          T(c, o, { f: f, f2: i === 3 ? f * 0.85 : f, type: 'triangle', at: i * 0.32, dur: i === 3 ? 0.7 : 0.3, vol: 0.45 });
        });
      } },
      { id: 'victory', name: 'Victory Fanfare', cat: 'gaming', description: 'A victory fanfare for level completes, wins and triumphs.', dur: 1.7, pop: 88, added: '2026-09-30', tags: 'victory win fanfare triumph level complete', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var seq = [[523, 0], [523, 0.16], [523, 0.32], [659, 0.48], [784, 0.72], [659, 0.96], [784, 1.12]];
        seq.forEach(function (n) { T(c, o, { f: n[0], type: 'square', at: n[1], dur: n[1] >= 1.12 ? 0.55 : 0.2, vol: 0.27 }); });
      } },
      { id: 'laser', name: 'Laser Zap', cat: 'gaming', description: 'A sci-fi laser zap for shots, blasters and pew-pew moments.', dur: 0.45, pop: 78, added: '2026-09-28', tags: 'laser zap pew shoot sci-fi blaster', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1650, f2: 110, type: 'sawtooth', at: 0, dur: 0.32, vol: 0.38 });
      } },
      { id: 'explosion', name: 'Explosion', cat: 'gaming', description: 'A punchy explosion boom for blasts, bombs and dramatic impacts.', dur: 1.3, pop: 84, added: '2026-09-26', tags: 'explosion boom bomb blast bang', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.15, vol: 0.85, ft: 'lowpass', f: 950, f2: 90 });
        T(c, o, { f: 120, f2: 28, at: 0, dur: 1.05, vol: 0.8 });
      } },
      { id: 'jump', name: 'Jump', cat: 'gaming', description: 'A platformer jump blip for hops, bounces and retro games.', dur: 0.4, pop: 73, added: '2026-09-24', tags: 'jump boing platformer hop game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 210, f2: 720, type: 'square', at: 0, dur: 0.3, vol: 0.3, curve: 'lin' });
      } },
      { id: 'damage-hit', name: 'Damage Hit', cat: 'gaming', description: 'A short damage hit thud for punches, hits and ouch moments.', dur: 0.35, pop: 67, added: '2026-12-02', tags: 'hit damage hurt ouch punch game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.14, vol: 0.6, f: 300, q: 0.7 });
        T(c, o, { f: 150, f2: 55, at: 0, dur: 0.22, vol: 0.7 });
      } },
      { id: 'level-up', name: 'Level Up', cat: 'gaming', description: 'A level-up jingle for achievements, unlocks and rewards.', dur: 1.2, pop: 86, added: '2026-09-22', tags: 'level up achievement unlock reward rpg', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 587, 659, 784, 880, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.1, dur: 0.4, vol: 0.4 });
        });
      } },
      { id: 'countdown', name: 'Countdown Beeps', cat: 'gaming', description: 'Countdown beeps with a final go tone for races and timers.', dur: 2.7, pop: 75, added: '2026-09-20', tags: 'countdown beeps race start timer 3 2 1 go', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.62, 1.24].forEach(function (at) { T(c, o, { f: 880, at: at, dur: 0.16, vol: 0.5 }); });
        T(c, o, { f: 1318, at: 1.86, dur: 0.72, vol: 0.55 });
      } },
      /* ----- CLASSROOM ----- */
      { id: 'ding', name: 'Correct Ding', cat: 'classroom', description: 'A bright correct-answer ding for quizzes and right answers.', dur: 1.1, pop: 90, added: '2026-09-18', tags: 'ding correct right answer quiz bell', scenes: ['classroom'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1568, at: 0, dur: 0.95, vol: 0.45 });
        T(c, o, { f: 2093, at: 0, dur: 0.6, vol: 0.16 });
        T(c, o, { f: 2637, at: 0, dur: 0.35, vol: 0.08 });
      } },
      { id: 'buzzer', name: 'Wrong Buzzer', cat: 'classroom', description: 'A harsh wrong-answer buzzer for game shows and failed guesses.', dur: 1.1, pop: 89, added: '2026-09-16', tags: 'buzzer wrong answer error game show quiz', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 138, type: 'square', at: 0, dur: 0.95, vol: 0.42 });
        T(c, o, { f: 146, type: 'sawtooth', at: 0, dur: 0.95, vol: 0.3 });
      } },
      { id: 'school-bell', name: 'School Bell', cat: 'classroom', description: 'A ringing school bell for class changes and dismissal.', dur: 2.5, pop: 81, added: '2026-09-14', tags: 'school bell ring class dismissed lesson', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          T(c, o, { f: 1244, at: i * 0.36, dur: 0.3, vol: 0.38 });
          T(c, o, { f: 1866, at: i * 0.36, dur: 0.2, vol: 0.14 });
        }
      } },
      { id: 'doorbell', name: 'Doorbell', cat: 'classroom', description: 'A ding-dong doorbell for visitors, deliveries and pranks.', dur: 1.5, pop: 74, added: '2026-09-12', tags: 'doorbell ding dong door visitor home', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 659, at: 0, dur: 0.55, vol: 0.45 });
        T(c, o, { f: 1318, at: 0, dur: 0.3, vol: 0.12 });
        T(c, o, { f: 523, at: 0.45, dur: 0.9, vol: 0.45 });
        T(c, o, { f: 1047, at: 0.45, dur: 0.45, vol: 0.12 });
      } },
      { id: 'alarm-clock', name: 'Alarm Clock', cat: 'classroom', description: 'Beeping alarm clock tones for wake-ups and timer alerts.', dur: 1.7, pop: 70, added: '2026-09-10', tags: 'alarm clock beeping wake up timer alert', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) T(c, o, { f: 1047, type: 'square', at: i * 0.26, dur: 0.17, vol: 0.3 });
      } },
      { id: 'attention-chime', name: 'Attention Chime', cat: 'classroom', description: 'A gentle attention chime for classrooms and quiet-please moments.', dur: 1.5, pop: 62, added: '2026-09-08', tags: 'attention chime teacher quiet please listen', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [784, 988, 1175].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.26, dur: 0.55, vol: 0.4 });
        });
      } },
      { id: 'quiz-winner', name: 'Quiz Winner', cat: 'classroom', description: 'A quiz winner jingle for champions, prizes and correct streaks.', dur: 1.6, pop: 68, added: '2026-09-06', tags: 'winner quiz correct jingle prize champion', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.14, dur: 0.4, vol: 0.42 });
        });
        T(c, o, { f: 1319, type: 'triangle', at: 0.58, dur: 0.7, vol: 0.4 });
      } },
      { id: 'chalk-squeak', name: 'Chalk Squeak', cat: 'classroom', description: 'A chalkboard squeak that sets teeth on edge in any classroom.', dur: 0.8, pop: 55, added: '2026-12-06', tags: 'chalk squeak blackboard nails scratch teacher', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.55, vol: 0.16, f: 2700, f2: 3700, q: 11 });
        T(c, o, { f: 3100, f2: 3500, at: 0, dur: 0.5, vol: 0.05, curve: 'lin' });
      } },
      /* ----- HORROR ----- */
      { id: 'thunder', name: 'Thunder Crack', cat: 'horror', description: 'A rolling thunder crack for storms and scary scene changes.', dur: 3, pop: 83, added: '2026-09-04', tags: 'thunder storm lightning rain scary weather', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.16, vol: 0.8, ft: 'highpass', f: 1800 });
        N(c, o, { at: 0.08, dur: 2.5, vol: 0.65, ft: 'lowpass', f: 170, a: 0.3 });
        T(c, o, { f: 54, at: 0.08, dur: 2.2, vol: 0.4, a: 0.3 });
      } },
      { id: 'synth-scream', name: 'Synth Scream', cat: 'horror', description: 'A synthesized scream for jump scares and horror moments.', dur: 1.5, pop: 72, added: '2026-12-07', tags: 'scream scary shriek horror yell', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1250, f2: 280, type: 'sawtooth', at: 0, dur: 1.25, vol: 0.3 });
        T(c, o, { f: 1330, f2: 320, type: 'sawtooth', at: 0, dur: 1.25, vol: 0.22 });
        N(c, o, { at: 0, dur: 1.1, vol: 0.14, f: 1600, f2: 480, q: 3 });
      } },
      { id: 'heartbeat', name: 'Heartbeat', cat: 'horror', description: 'A tense heartbeat pulse for suspense and hiding scenes.', dur: 2.3, pop: 79, added: '2026-09-02', tags: 'heartbeat heart pulse tense suspense body', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 1.05].forEach(function (at) {
          T(c, o, { f: 64, at: at, dur: 0.2, vol: 0.95, a: 0.015 });
          T(c, o, { f: 54, at: at + 0.24, dur: 0.17, vol: 0.75, a: 0.015 });
        });
      } },
      { id: 'creaky-door', name: 'Creaky Door', cat: 'horror', description: 'A creaky haunted-house door hinge for spooky entrances.', dur: 1.9, pop: 66, added: '2026-08-31', tags: 'creaky door haunted house old hinge scary', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var steps = [0, 0.22, 0.5, 0.85, 1.2], freqs = [95, 130, 105, 155, 120], i;
        for (i = 0; i < steps.length; i++) {
          T(c, o, { f: freqs[i], f2: freqs[i] * 1.25, type: 'sawtooth', at: steps[i], dur: 0.3, vol: 0.2 });
          N(c, o, { at: steps[i], dur: 0.28, vol: 0.1, f: 750, q: 8 });
        }
      } },
      { id: 'evil-laugh', name: 'Evil Laugh', cat: 'horror', description: 'A villain evil laugh — muahaha — for schemes and Halloween.', dur: 2.7, pop: 87, added: '2026-08-29', tags: 'evil laugh villain muahaha witch halloween', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var times = [0, 0.42, 0.84], i;
        for (i = 0; i < times.length; i++) {
          T(c, o, { f: 165, f2: 105, type: 'sawtooth', at: times[i], dur: 0.32, vol: 0.42 });
        }
        T(c, o, { f: 150, f2: 62, type: 'sawtooth', at: 1.32, dur: 1.15, vol: 0.46 });
      } },
      { id: 'jumpscare', name: 'Jumpscare Sting', cat: 'horror', description: 'A sudden jumpscare sting that hits out of nowhere.', dur: 1, pop: 94, added: '2026-08-27', tags: 'jumpscare scare sting sudden horror loud', scenes: ['horror'], featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1108, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.34, a: 0.003 });
        T(c, o, { f: 1175, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.34, a: 0.003 });
        T(c, o, { f: 220, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.3, a: 0.003 });
        N(c, o, { at: 0, dur: 0.5, vol: 0.4, ft: 'highpass', f: 3000, a: 0.003 });
      } },
      { id: 'ghost-wail', name: 'Ghost Wail', cat: 'horror', description: 'A ghostly wail for haunted houses and spooky ambience.', dur: 2.5, pop: 69, added: '2026-12-03', tags: 'ghost wail spirit haunted spooky moan', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 580, f2: 920, at: 0, dur: 1.1, vol: 0.34, a: 0.25 });
        T(c, o, { f: 920, f2: 430, at: 1.1, dur: 1.25, vol: 0.34 });
        T(c, o, { f: 1160, f2: 860, at: 0, dur: 2.3, vol: 0.07, a: 0.4 });
      } },
      { id: 'bell-toll', name: 'Ominous Bell Toll', cat: 'horror', description: 'An ominous bell toll for doom, midnight and dark omens.', dur: 3, pop: 71, added: '2026-08-25', tags: 'bell toll church ominous doom midnight clock', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [[0, 0.55], [1.45, 0.4]].forEach(function (s) {
          T(c, o, { f: 98, at: s[0], dur: 1.4, vol: s[1] });
          T(c, o, { f: 147, at: s[0], dur: 1.0, vol: s[1] * 0.5 });
          T(c, o, { f: 196, at: s[0], dur: 0.7, vol: s[1] * 0.32 });
          T(c, o, { f: 294, at: s[0], dur: 0.4, vol: s[1] * 0.18 });
        });
      } },
      { id: 'record-rewind', name: 'Record Rewind', cat: 'meme', description: 'A fast vinyl rewind whoosh for flashbacks, edits and do-overs.', dur: 1.1, pop: 78, added: '2026-12-25', tags: 'rewind vinyl reverse flashback edit', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 7; i++) { N(c, o, { at: i * 0.13, dur: 0.12, vol: 0.42, f: 700 + i * 420, f2: 2400 - i * 180, q: 6 }); } T(c, o, { f: 300, f2: 1400, type: 'sawtooth', at: 0, dur: 0.95, vol: 0.12 });
      } },
      { id: 'cartoon-slip', name: 'Cartoon Slip', cat: 'meme', description: 'A slippery cartoon slide-and-thud for pratfalls and wipeouts.', dur: 1.2, pop: 73, added: '2026-12-25', tags: 'slip fall cartoon pratfall thud', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 900, f2: 220, at: 0, dur: 0.55, vol: 0.42, curve: 'lin' }); T(c, o, { f: 120, f2: 45, at: 0.6, dur: 0.45, vol: 0.8 }); N(c, o, { at: 0.6, dur: 0.25, vol: 0.3, ft: 'lowpass', f: 500 });
      } },
      { id: 'epic-riser', name: 'Epic Riser', cat: 'meme', description: 'A rising synth sweep that builds to a trailer-style hit.', dur: 2.2, pop: 81, added: '2026-12-25', tags: 'riser build trailer sweep hype', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 110, f2: 880, type: 'sawtooth', at: 0, dur: 1.7, vol: 0.22, a: 0.4 }); N(c, o, { at: 0, dur: 1.7, vol: 0.14, ft: 'highpass', f: 300, f2: 5000, a: 0.4 }); T(c, o, { f: 65, f2: 34, at: 1.75, dur: 0.45, vol: 0.9 });
      } },
      { id: 'dramatic-piano', name: 'Dramatic Piano Hit', cat: 'meme', description: 'A low dramatic piano-style chord hit for shocking announcements.', dur: 1.8, pop: 76, added: '2026-12-25', tags: 'piano dramatic chord shock announcement', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [110, 130.8, 164.8, 220].forEach(function (f) { T(c, o, { f: f, type: 'triangle', at: 0, dur: 1.6, vol: 0.34 }); T(c, o, { f: f * 2, at: 0, dur: 0.7, vol: 0.1 }); });
      } },
      { id: 'squeaky-toy', name: 'Squeaky Toy', cat: 'funny', description: 'A dog-toy squeak for cute interruptions and pet comedy.', dur: 0.7, pop: 68, added: '2026-12-25', tags: 'squeak toy dog pet cute', scenes: ['funny'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1600, f2: 2300, at: 0, dur: 0.16, vol: 0.36 }); T(c, o, { f: 2300, f2: 1500, at: 0.2, dur: 0.2, vol: 0.34 }); T(c, o, { f: 1700, f2: 2400, at: 0.45, dur: 0.14, vol: 0.3 });
      } },
      { id: 'whoopee-cushion', name: 'Whoopee Cushion', cat: 'funny', description: 'A whoopee-cushion raspberry for pranks and classroom chaos.', dur: 1.0, pop: 79, added: '2026-12-25', tags: 'whoopee cushion prank raspberry funny', scenes: ['funny'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 9; i++) { T(c, o, { f: 90 + (i % 3) * 22, f2: 55, type: 'sawtooth', at: i * 0.09, dur: 0.1, vol: 0.44 }); } N(c, o, { at: 0, dur: 0.85, vol: 0.16, ft: 'lowpass', f: 420 });
      } },
      { id: 'cartoon-snore', name: 'Cartoon Snore', cat: 'funny', description: 'A cartoon snore loop for sleepy characters and boring meetings.', dur: 2.4, pop: 64, added: '2026-12-25', tags: 'snore sleep cartoon boring tired', scenes: ['funny'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 1.2].forEach(function (at) { N(c, o, { at: at, dur: 0.55, vol: 0.4, f: 320, f2: 180, q: 2, a: 0.18 }); T(c, o, { f: 85, f2: 60, type: 'sawtooth', at: at, dur: 0.55, vol: 0.24, a: 0.18 }); N(c, o, { at: at + 0.7, dur: 0.35, vol: 0.18, f: 900, q: 1, a: 0.1 }); });
      } },
      { id: 'popcorn-pop', name: 'Popcorn Pop', cat: 'funny', description: 'A burst of popcorn pops for movie nights and snack breaks.', dur: 1.6, pop: 62, added: '2026-12-25', tags: 'popcorn pop movie snack burst', scenes: ['funny'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 16; i++) { var at = Math.random() * 1.3; T(c, o, { f: 700 + Math.random() * 900, f2: 300, at: at, dur: 0.07, vol: 0.3 }); N(c, o, { at: at, dur: 0.05, vol: 0.2, f: 2600, q: 1 }); }
      } },
      { id: 'screen-share-chime', name: 'Screen Share Chime', cat: 'discord', description: 'A soft two-note chime for starting a screen share or stream segment.', dur: 0.9, pop: 71, added: '2026-12-25', tags: 'screen share chime stream start present', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 784, type: 'triangle', at: 0, dur: 0.35, vol: 0.4 }); T(c, o, { f: 1047, type: 'triangle', at: 0.22, dur: 0.55, vol: 0.4 });
      } },
      { id: 'message-whoosh', name: 'Message Whoosh', cat: 'discord', description: 'A quick whoosh for sending a message, swipe or transition.', dur: 0.6, pop: 74, added: '2026-12-25', tags: 'whoosh send message swipe transition', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.45, vol: 0.45, f: 500, f2: 3400, q: 1.5 }); T(c, o, { f: 600, f2: 1500, at: 0, dur: 0.4, vol: 0.1 });
      } },
      { id: 'boost-sparkle', name: 'Boost Sparkle', cat: 'discord', description: 'A sparkly arpeggio for server boosts, rewards and celebrations.', dur: 1.2, pop: 77, added: '2026-12-25', tags: 'boost sparkle reward celebration server', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [1047, 1319, 1568, 2093].forEach(function (f, i) { T(c, o, { f: f, type: 'triangle', at: i * 0.14, dur: 0.55, vol: 0.32 }); });
      } },
      { id: 'mic-test-beep', name: 'Mic Test Beep', cat: 'discord', description: 'A clean mic-test beep for checking levels before a call or stream.', dur: 0.8, pop: 66, added: '2026-12-25', tags: 'mic test beep check levels call', scenes: ['discord'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 880, at: 0, dur: 0.5, vol: 0.4, a: 0.01 }); T(c, o, { f: 1760, at: 0, dur: 0.5, vol: 0.08, a: 0.01 });
      } },
      { id: 'checkpoint-chime', name: 'Checkpoint Chime', cat: 'gaming', description: 'A checkpoint chime for saves, respawns and progress markers.', dur: 1.1, pop: 80, added: '2026-12-25', tags: 'checkpoint save respawn progress game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [659, 988].forEach(function (f, i) { T(c, o, { f: f, type: 'square', at: i * 0.18, dur: 0.6, vol: 0.2 }); T(c, o, { f: f * 2, at: i * 0.18, dur: 0.4, vol: 0.08 }); });
      } },
      { id: 'health-pickup', name: 'Health Pickup', cat: 'gaming', description: 'A warm health-pickup shimmer for heals and item grabs.', dur: 1.0, pop: 75, added: '2026-12-25', tags: 'health pickup heal item restore game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784].forEach(function (f, i) { T(c, o, { f: f, type: 'triangle', at: i * 0.12, dur: 0.65, vol: 0.34 }); });
      } },
      { id: 'sword-swing', name: 'Sword Swing', cat: 'gaming', description: 'A sharp sword swing whoosh for melee attacks and edits.', dur: 0.7, pop: 83, added: '2026-12-25', tags: 'sword swing slash melee attack game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.4, vol: 0.55, f: 3600, f2: 700, q: 2 }); T(c, o, { f: 1900, f2: 500, type: 'sawtooth', at: 0, dur: 0.35, vol: 0.1 });
      } },
      { id: 'boss-warning', name: 'Boss Warning', cat: 'gaming', description: 'A two-tone boss warning alarm for big fights and danger moments.', dur: 1.8, pop: 84, added: '2026-12-25', tags: 'boss warning alarm danger fight game', scenes: ['gaming'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.45, 0.9].forEach(function (at) { T(c, o, { f: 392, type: 'square', at: at, dur: 0.32, vol: 0.3 }); T(c, o, { f: 311, type: 'square', at: at + 0.16, dur: 0.32, vol: 0.3 }); });
      } },
      { id: 'thinking-tick', name: 'Thinking Clock Tick', cat: 'classroom', description: 'A ticking clock for quizzes, timers and thinking time.', dur: 2.0, pop: 72, added: '2026-12-25', tags: 'clock tick timer quiz thinking classroom', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 8; i++) { T(c, o, { f: i % 2 ? 1500 : 1900, at: i * 0.24, dur: 0.045, vol: 0.32 }); N(c, o, { at: i * 0.24, dur: 0.03, vol: 0.14, f: 3200, q: 1 }); }
      } },
      { id: 'page-turn', name: 'Page Turn', cat: 'classroom', description: 'A soft page turn for reading, lessons and transitions.', dur: 0.8, pop: 61, added: '2026-12-25', tags: 'page turn book reading lesson paper', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.55, vol: 0.34, f: 900, f2: 2600, q: 0.8, a: 0.12 }); N(c, o, { at: 0.35, dur: 0.3, vol: 0.18, f: 2400, f2: 1100, q: 0.8 });
      } },
      { id: 'presentation-click', name: 'Presentation Click', cat: 'classroom', description: 'A presentation remote click for slide changes and talks.', dur: 0.4, pop: 63, added: '2026-12-25', tags: 'presentation click slide remote talk', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.05, vol: 0.55, f: 2400, q: 1 }); T(c, o, { f: 1250, at: 0, dur: 0.12, vol: 0.25 }); N(c, o, { at: 0.18, dur: 0.05, vol: 0.45, f: 2000, q: 1 });
      } },
      { id: 'hand-raise-chime', name: 'Hand Raise Chime', cat: 'classroom', description: 'A gentle chime for questions, hand raises and attention checks.', dur: 0.9, pop: 67, added: '2026-12-25', tags: 'hand raise question chime attention class', scenes: ['classroom'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1319, type: 'triangle', at: 0, dur: 0.7, vol: 0.36 }); T(c, o, { f: 2637, at: 0, dur: 0.4, vol: 0.1 });
      } },
      { id: 'owl-hoot', name: 'Owl Hoot', cat: 'horror', description: 'A distant owl hoot for night scenes and haunted woods.', dur: 1.6, pop: 70, added: '2026-12-25', tags: 'owl hoot night woods haunted', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.75].forEach(function (at, i) { T(c, o, { f: 392, f2: 349, type: 'triangle', at: at, dur: i ? 0.6 : 0.4, vol: 0.42, a: 0.08 }); });
      } },
      { id: 'wind-howl', name: 'Wind Howl', cat: 'horror', description: 'A howling wind gust for storms, moors and spooky ambience.', dur: 2.6, pop: 74, added: '2026-12-25', tags: 'wind howl storm gust spooky ambience', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 2.4, vol: 0.4, f: 420, f2: 1150, q: 6, a: 0.7 }); T(c, o, { f: 310, f2: 620, at: 0.3, dur: 1.8, vol: 0.07, a: 0.6 });
      } },
      { id: 'music-box-creep', name: 'Creepy Music Box', cat: 'horror', description: 'A slow, detuned music-box melody for creepy dollhouse scenes.', dur: 2.8, pop: 82, added: '2026-12-25', tags: 'music box creepy melody dollhouse horror', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [1047, 784, 880, 659, 784].forEach(function (f, i) { T(c, o, { f: f * 1.003, at: i * 0.5, dur: 0.85, vol: 0.3 }); T(c, o, { f: f * 3, at: i * 0.5, dur: 0.3, vol: 0.05 }); });
      } },
      { id: 'whisper-whoosh', name: 'Whisper Whoosh', cat: 'horror', description: 'A breathy whisper whoosh for ghostly passes and jump-scare builds.', dur: 1.4, pop: 76, added: '2026-12-25', tags: 'whisper ghost whoosh breath scary', scenes: ['horror'], featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.15, vol: 0.36, f: 1400, f2: 700, q: 3, a: 0.35 }); N(c, o, { at: 0.55, dur: 0.7, vol: 0.22, f: 2100, f2: 900, q: 4, a: 0.2 });
      } },
      { id: 'dog-bark', name: 'Dog Bark', cat: 'funny', description: 'A double woof dog bark for pet jokes, doorbell pranks and attention-grabbing moments.', dur: 1.2, pop: 82, added: '2026-12-26', tags: 'dog bark barking woof pet puppy', scenes: ['funny'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.42].forEach(function (at) { T(c, o, { f: 420, f2: 180, type: 'sawtooth', at: at, dur: 0.24, vol: 0.5 }); T(c, o, { f: 840, f2: 360, type: 'square', at: at, dur: 0.2, vol: 0.18 }); N(c, o, { at: at, dur: 0.18, vol: 0.3, f: 1100, f2: 500, q: 1.2 }); });
      } },
      { id: 'long-fart', name: 'Long Fart', cat: 'meme', description: 'A long, drawn-out cartoon fart that keeps going well past the point of politeness.', dur: 2.4, pop: 78, added: '2026-12-26', tags: 'long fart funny gross prank toot', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 22; i++) { T(c, o, { f: 58 + ((i * 29) % 40), f2: 42, type: 'sawtooth', at: i * 0.1, dur: 0.12, vol: 0.48 }); } N(c, o, { at: 0, dur: 2.2, vol: 0.18, ft: 'lowpass', f: 360 });
      } },
      { id: 'wet-fart', name: 'Wet Fart', cat: 'meme', description: 'A wet, squelchy cartoon fart for maximum gross-out comedy timing.', dur: 1.4, pop: 74, added: '2026-12-26', tags: 'wet fart funny gross prank squelch', scenes: ['meme'], featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        var i; for (i = 0; i < 10; i++) { T(c, o, { f: 95 - i * 4, f2: 50, type: 'sawtooth', at: i * 0.12, dur: 0.13, vol: 0.46 }); N(c, o, { at: i * 0.12, dur: 0.09, vol: 0.26, f: 700 - i * 40, q: 2 }); }
      } },
    ];
