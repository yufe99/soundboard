/* ================================================================
   Soundboard catalog — all 56 sounds.
   Each entry: id, name, cat (category), dur (seconds), pop
   (editorial popularity score 1-100, drives the Trending shelf),
   added (YYYY-MM-DD the sound joined the board, drives the
   New-this-week shelf), tags (search keywords) and play(ctx, out),
   which synthesizes the sound live with the Web Audio API.
   Play functions call the T()/N() helpers defined in index.html;
   they are only invoked on user tap, after both files have loaded.
   ================================================================ */
var SOUNDS = [
      /* ----- MEME ----- */
      { id: 'airhorn', name: 'Airhorn', cat: 'meme', dur: 1.5, pop: 98, added: '2026-11-27', tags: 'mlg horn blast loud', play: function (c, o) {
        [0, 0.62].forEach(function (at) {
          T(c, o, { f: 466, f2: 440, type: 'sawtooth', at: at, dur: 0.52, vol: 0.42 });
          T(c, o, { f: 932, f2: 880, type: 'sawtooth', at: at, dur: 0.52, vol: 0.2 });
          T(c, o, { f: 233, type: 'square', at: at, dur: 0.52, vol: 0.16 });
        });
      } },
      { id: 'vine-boom', name: 'Vine Boom', cat: 'meme', dur: 1.7, pop: 97, added: '2026-11-25', tags: 'boom bass deep shock reveal', play: function (c, o) {
        T(c, o, { f: 165, f2: 36, at: 0, dur: 1.5, vol: 0.95 });
        T(c, o, { f: 55, at: 0, dur: 1.5, vol: 0.5 });
        N(c, o, { at: 0, dur: 0.4, vol: 0.22, ft: 'lowpass', f: 320 });
      } },
      { id: 'bruh', name: 'Bruh', cat: 'meme', dur: 0.8, pop: 95, added: '2026-11-23', tags: 'bruh moment fail deadpan', play: function (c, o) {
        T(c, o, { f: 175, f2: 82, type: 'sawtooth', at: 0, dur: 0.6, vol: 0.45 });
        T(c, o, { f: 88, f2: 48, type: 'square', at: 0, dur: 0.6, vol: 0.25 });
      } },
      { id: 'sad-trombone', name: 'Sad Trombone', cat: 'meme', dur: 3.6, pop: 93, added: '2026-11-21', tags: 'wah wah fail womp sad trombone', play: function (c, o) {
        var notes = [233, 220, 208, 196], i;
        for (i = 0; i < 3; i++) {
          T(c, o, { f: notes[i], f2: notes[i] * 0.93, type: 'sawtooth', at: i * 0.55, dur: 0.5, vol: 0.34 });
          T(c, o, { f: notes[i] / 2, type: 'triangle', at: i * 0.55, dur: 0.5, vol: 0.2 });
        }
        T(c, o, { f: 196, f2: 150, type: 'sawtooth', at: 1.65, dur: 1.7, vol: 0.36 });
        T(c, o, { f: 98, f2: 75, type: 'triangle', at: 1.65, dur: 1.7, vol: 0.2 });
      } },
      { id: 'record-scratch', name: 'Record Scratch', cat: 'meme', dur: 1.2, pop: 88, added: '2026-11-19', tags: 'scratch dj freeze rewind vinyl', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          N(c, o, { at: i * 0.14, dur: 0.11, vol: 0.5, f: i % 2 ? 2400 : 900, f2: i % 2 ? 900 : 2400, q: 5 });
        }
      } },
      { id: 'fart', name: 'Fart', cat: 'meme', dur: 1.0, pop: 90, added: '2026-11-17', tags: 'fart funny gross prank toot', play: function (c, o) {
        var i; for (i = 0; i < 8; i++) {
          T(c, o, { f: 65 + ((i * 37) % 45), f2: 45, type: 'sawtooth', at: i * 0.095, dur: 0.11, vol: 0.5 });
        }
        N(c, o, { at: 0, dur: 0.8, vol: 0.2, ft: 'lowpass', f: 380 });
      } },
      { id: 'boing', name: 'Cartoon Boing', cat: 'meme', dur: 0.9, pop: 74, added: '2026-11-15', tags: 'boing spring cartoon bounce', play: function (c, o) {
        T(c, o, { f: 140, f2: 720, at: 0, dur: 0.32, vol: 0.55 });
        T(c, o, { f: 720, f2: 180, at: 0.32, dur: 0.45, vol: 0.5 });
      } },
      { id: 'dun-dun', name: 'Dun Dun Duuun', cat: 'meme', dur: 1.9, pop: 85, added: '2026-11-13', tags: 'dramatic dun dun duuun shock sting', play: function (c, o) {
        T(c, o, { f: 98, type: 'triangle', at: 0, dur: 0.38, vol: 0.7 });
        T(c, o, { f: 98, type: 'triangle', at: 0.45, dur: 0.38, vol: 0.7 });
        T(c, o, { f: 65, f2: 38, type: 'triangle', at: 0.9, dur: 0.95, vol: 0.85 });
        N(c, o, { at: 0.9, dur: 0.5, vol: 0.2, ft: 'lowpass', f: 300 });
      } },
      { id: 'plot-twist', name: 'Plot Twist Sting', cat: 'meme', dur: 1.3, pop: 70, added: '2026-12-05', tags: 'sting drama suspense hit', play: function (c, o) {
        [0, 0.16, 0.32].forEach(function (at) {
          T(c, o, { f: 233, type: 'sawtooth', at: at, dur: 0.13, vol: 0.3 });
          T(c, o, { f: 277, type: 'sawtooth', at: at, dur: 0.13, vol: 0.3 });
        });
        T(c, o, { f: 233, type: 'sawtooth', at: 0.55, dur: 0.65, vol: 0.32 });
        T(c, o, { f: 277, type: 'sawtooth', at: 0.55, dur: 0.65, vol: 0.32 });
      } },
      { id: 'bass-drop', name: 'Bass Drop', cat: 'meme', dur: 1.8, pop: 82, added: '2026-11-11', tags: 'edm drop bass wub dubstep', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.5, vol: 0.16, ft: 'highpass', f: 400, f2: 4200 });
        T(c, o, { f: 320, f2: 38, at: 0.5, dur: 1.2, vol: 0.95 });
        T(c, o, { f: 160, f2: 40, type: 'square', at: 0.5, dur: 0.7, vol: 0.25 });
      } },

      /* ----- FUNNY ----- */
      { id: 'applause', name: 'Applause', cat: 'funny', dur: 3.0, pop: 86, added: '2026-11-09', tags: 'clap applause crowd cheering ovation', play: function (c, o) {
        var i; for (i = 0; i < 52; i++) {
          N(c, o, { at: Math.random() * 2.5, dur: 0.05 + Math.random() * 0.05, vol: 0.13 + Math.random() * 0.17, f: 1100 + Math.random() * 1600, q: 1.2 });
        }
      } },
      { id: 'laugh', name: 'Laugh Track', cat: 'funny', dur: 2.4, pop: 84, added: '2026-11-07', tags: 'laugh haha laughing funny sitcom', play: function (c, o) {
        var times = [0, 0.27, 0.54, 0.81, 1.15], i;
        for (i = 0; i < times.length; i++) {
          var f = 520 - i * 28, d = i === 4 ? 0.5 : 0.19;
          T(c, o, { f: f, f2: f * 0.6, type: 'sawtooth', at: times[i], dur: d, vol: 0.3 });
          T(c, o, { f: f / 2, f2: f * 0.32, type: 'triangle', at: times[i], dur: d, vol: 0.22 });
        }
      } },
      { id: 'crickets', name: 'Crickets', cat: 'funny', dur: 2.8, pop: 89, added: '2026-11-05', tags: 'crickets silence awkward joke bombed', play: function (c, o) {
        var g, i; for (g = 0; g < 4; g++) for (i = 0; i < 4; i++) {
          T(c, o, { f: 4200, at: g * 0.68 + i * 0.075, dur: 0.05, vol: 0.1 });
        }
      } },
      { id: 'drumroll', name: 'Drumroll', cat: 'funny', dur: 2.4, pop: 80, added: '2026-11-03', tags: 'drumroll suspense announcement reveal', play: function (c, o) {
        var t = 0, gap = 0.1;
        while (t < 1.7) { N(c, o, { at: t, dur: 0.03, vol: 0.3, f: 1700, q: 1 }); t += gap; gap = Math.max(0.022, gap * 0.88); }
        N(c, o, { at: 1.85, dur: 0.55, vol: 0.32, ft: 'highpass', f: 5200 });
        T(c, o, { f: 523, type: 'triangle', at: 1.85, dur: 0.4, vol: 0.3 });
      } },
      { id: 'rimshot', name: 'Rimshot', cat: 'funny', dur: 1.0, pop: 87, added: '2026-11-01', tags: 'rimshot ba dum tss joke drum', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.05, vol: 0.55, f: 1800, q: 1 });
        N(c, o, { at: 0.18, dur: 0.05, vol: 0.55, f: 1800, q: 1 });
        N(c, o, { at: 0.37, dur: 0.55, vol: 0.3, ft: 'highpass', f: 6000 });
        T(c, o, { f: 5200, at: 0.37, dur: 0.4, vol: 0.07 });
      } },
      { id: 'slide-whistle', name: 'Slide Whistle', cat: 'funny', dur: 1.5, pop: 66, added: '2026-10-30', tags: 'slide whistle cartoon fall up down', play: function (c, o) {
        T(c, o, { f: 600, f2: 1450, at: 0, dur: 0.6, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1450, f2: 480, at: 0.62, dur: 0.75, vol: 0.4, curve: 'lin' });
      } },
      { id: 'party-horn', name: 'Party Horn', cat: 'funny', dur: 1.2, pop: 72, added: '2026-10-28', tags: 'party horn celebration birthday kazoo', play: function (c, o) {
        T(c, o, { f: 290, f2: 540, type: 'sawtooth', at: 0, dur: 0.95, vol: 0.36 });
        T(c, o, { f: 145, f2: 270, type: 'square', at: 0, dur: 0.95, vol: 0.18 });
        N(c, o, { at: 0, dur: 0.9, vol: 0.08, f: 900, q: 2 });
      } },
      { id: 'duck-squeak', name: 'Rubber Duck', cat: 'funny', dur: 0.6, pop: 63, added: '2026-10-26', tags: 'duck squeak rubber toy bath', play: function (c, o) {
        T(c, o, { f: 880, f2: 1450, at: 0, dur: 0.13, vol: 0.4 });
        T(c, o, { f: 880, f2: 1450, at: 0.22, dur: 0.16, vol: 0.42 });
      } },
      { id: 'clown-horn', name: 'Clown Horn', cat: 'funny', dur: 1.0, pop: 68, added: '2026-10-24', tags: 'clown horn honk circus awooga', play: function (c, o) {
        T(c, o, { f: 370, type: 'square', at: 0, dur: 0.18, vol: 0.32 });
        T(c, o, { f: 740, type: 'sawtooth', at: 0, dur: 0.18, vol: 0.14 });
        T(c, o, { f: 330, type: 'square', at: 0.3, dur: 0.34, vol: 0.34 });
        T(c, o, { f: 660, type: 'sawtooth', at: 0.3, dur: 0.34, vol: 0.15 });
      } },
      { id: 'bubble-pop', name: 'Bubble Pop', cat: 'funny', dur: 0.35, pop: 61, added: '2026-12-02', tags: 'pop bubble click blip', play: function (c, o) {
        T(c, o, { f: 380, f2: 950, at: 0, dur: 0.09, vol: 0.6 });
        N(c, o, { at: 0, dur: 0.05, vol: 0.2, ft: 'highpass', f: 2500 });
      } },

      /* ----- DISCORD ----- */
      { id: 'ping', name: 'Notification Ping', cat: 'discord', dur: 0.8, pop: 96, added: '2026-10-22', tags: 'ping notification discord alert ding message', play: function (c, o) {
        T(c, o, { f: 880, type: 'triangle', at: 0, dur: 0.14, vol: 0.5 });
        T(c, o, { f: 1318, type: 'triangle', at: 0.11, dur: 0.4, vol: 0.5 });
        T(c, o, { f: 2637, at: 0.11, dur: 0.25, vol: 0.12 });
      } },
      { id: 'message-pop', name: 'Message Pop', cat: 'discord', dur: 0.4, pop: 83, added: '2026-10-20', tags: 'message pop dm notification chat', play: function (c, o) {
        T(c, o, { f: 520, f2: 940, at: 0, dur: 0.08, vol: 0.5 });
        T(c, o, { f: 940, f2: 700, at: 0.08, dur: 0.16, vol: 0.35 });
      } },
      { id: 'voice-join', name: 'Voice Join', cat: 'discord', dur: 0.9, pop: 79, added: '2026-10-18', tags: 'join voice channel user joined hello', play: function (c, o) {
        T(c, o, { f: 659, type: 'triangle', at: 0, dur: 0.22, vol: 0.45 });
        T(c, o, { f: 988, type: 'triangle', at: 0.16, dur: 0.4, vol: 0.45 });
      } },
      { id: 'voice-leave', name: 'Voice Leave', cat: 'discord', dur: 0.9, pop: 77, added: '2026-10-16', tags: 'leave voice channel user left bye disconnect', play: function (c, o) {
        T(c, o, { f: 988, type: 'triangle', at: 0, dur: 0.22, vol: 0.45 });
        T(c, o, { f: 659, type: 'triangle', at: 0.16, dur: 0.4, vol: 0.45 });
      } },
      { id: 'mute-blip', name: 'Mute Toggle', cat: 'discord', dur: 0.45, pop: 65, added: '2026-10-14', tags: 'mute unmute mic toggle blip', play: function (c, o) {
        T(c, o, { f: 196, type: 'square', at: 0, dur: 0.14, vol: 0.3 });
        N(c, o, { at: 0, dur: 0.03, vol: 0.25, ft: 'highpass', f: 3000 });
      } },
      { id: 'call-ring', name: 'Incoming Call', cat: 'discord', dur: 3.4, pop: 71, added: '2026-10-12', tags: 'ring ringtone call incoming phone', play: function (c, o) {
        [0, 1.7].forEach(function (at) {
          T(c, o, { f: 440, at: at, dur: 0.95, vol: 0.16 });
          T(c, o, { f: 480, at: at, dur: 0.95, vol: 0.16 });
        });
      } },
      { id: 'typing', name: 'Typing Clicks', cat: 'discord', dur: 1.7, pop: 69, added: '2026-10-10', tags: 'typing keyboard clicks chat writing', play: function (c, o) {
        var times = [0, 0.14, 0.31, 0.44, 0.62, 0.75, 0.95, 1.1, 1.28, 1.45], i;
        for (i = 0; i < times.length; i++) N(c, o, { at: times[i], dur: 0.025, vol: 0.28, ft: 'highpass', f: 2800 });
      } },
      { id: 'ping-spam', name: 'Ping Spam', cat: 'discord', dur: 1.6, pop: 81, added: '2026-12-08', tags: 'ping spam everyone annoying notifications troll', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          T(c, o, { f: 880, type: 'triangle', at: i * 0.24, dur: 0.1, vol: 0.42 });
          T(c, o, { f: 1318, type: 'triangle', at: i * 0.24 + 0.08, dur: 0.16, vol: 0.42 });
        }
      } },
      { id: 'stream-start', name: 'Stream Start', cat: 'discord', dur: 1.3, pop: 64, added: '2026-12-04', tags: 'stream go live start chime twitch', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.13, dur: 0.45, vol: 0.4 });
        });
      } },
      { id: 'disconnect', name: 'Disconnect', cat: 'discord', dur: 1.0, pop: 76, added: '2026-10-08', tags: 'disconnect dropped call error offline', play: function (c, o) {
        T(c, o, { f: 620, f2: 140, type: 'square', at: 0, dur: 0.7, vol: 0.26 });
        N(c, o, { at: 0.55, dur: 0.2, vol: 0.3, ft: 'lowpass', f: 400 });
      } },

      /* ----- GAMING ----- */
      { id: 'coin', name: 'Coin Collect', cat: 'gaming', dur: 0.55, pop: 91, added: '2026-10-06', tags: 'coin collect pickup money game item', play: function (c, o) {
        T(c, o, { f: 988, type: 'square', at: 0, dur: 0.08, vol: 0.3 });
        T(c, o, { f: 1319, type: 'square', at: 0.08, dur: 0.38, vol: 0.3 });
      } },
      { id: 'power-up', name: 'Power Up', cat: 'gaming', dur: 1.0, pop: 85, added: '2026-10-04', tags: 'power up powerup item upgrade game', play: function (c, o) {
        [523, 659, 784, 1047, 1319].forEach(function (f, i) {
          T(c, o, { f: f, type: 'square', at: i * 0.09, dur: 0.3, vol: 0.26 });
        });
      } },
      { id: 'game-over', name: 'Game Over', cat: 'gaming', dur: 1.9, pop: 92, added: '2026-10-02', tags: 'game over lose died fail retro', play: function (c, o) {
        [392, 370, 349, 311].forEach(function (f, i) {
          T(c, o, { f: f, f2: i === 3 ? f * 0.85 : f, type: 'triangle', at: i * 0.32, dur: i === 3 ? 0.7 : 0.3, vol: 0.45 });
        });
      } },
      { id: 'victory', name: 'Victory Fanfare', cat: 'gaming', dur: 1.7, pop: 88, added: '2026-09-30', tags: 'victory win fanfare triumph level complete', play: function (c, o) {
        var seq = [[523, 0], [523, 0.16], [523, 0.32], [659, 0.48], [784, 0.72], [659, 0.96], [784, 1.12]];
        seq.forEach(function (n) { T(c, o, { f: n[0], type: 'square', at: n[1], dur: n[1] >= 1.12 ? 0.55 : 0.2, vol: 0.27 }); });
      } },
      { id: 'laser', name: 'Laser Zap', cat: 'gaming', dur: 0.45, pop: 78, added: '2026-09-28', tags: 'laser zap pew shoot sci-fi blaster', play: function (c, o) {
        T(c, o, { f: 1650, f2: 110, type: 'sawtooth', at: 0, dur: 0.32, vol: 0.38 });
      } },
      { id: 'explosion', name: 'Explosion', cat: 'gaming', dur: 1.3, pop: 84, added: '2026-09-26', tags: 'explosion boom bomb blast bang', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.15, vol: 0.85, ft: 'lowpass', f: 950, f2: 90 });
        T(c, o, { f: 120, f2: 28, at: 0, dur: 1.05, vol: 0.8 });
      } },
      { id: 'jump', name: 'Jump', cat: 'gaming', dur: 0.4, pop: 73, added: '2026-09-24', tags: 'jump boing platformer hop game', play: function (c, o) {
        T(c, o, { f: 210, f2: 720, type: 'square', at: 0, dur: 0.3, vol: 0.3, curve: 'lin' });
      } },
      { id: 'damage-hit', name: 'Damage Hit', cat: 'gaming', dur: 0.35, pop: 67, added: '2026-12-02', tags: 'hit damage hurt ouch punch game', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.14, vol: 0.6, f: 300, q: 0.7 });
        T(c, o, { f: 150, f2: 55, at: 0, dur: 0.22, vol: 0.7 });
      } },
      { id: 'level-up', name: 'Level Up', cat: 'gaming', dur: 1.2, pop: 86, added: '2026-09-22', tags: 'level up achievement unlock reward rpg', play: function (c, o) {
        [523, 587, 659, 784, 880, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.1, dur: 0.4, vol: 0.4 });
        });
      } },
      { id: 'countdown', name: 'Countdown Beeps', cat: 'gaming', dur: 2.7, pop: 75, added: '2026-09-20', tags: 'countdown beeps race start timer 3 2 1 go', play: function (c, o) {
        [0, 0.62, 1.24].forEach(function (at) { T(c, o, { f: 880, at: at, dur: 0.16, vol: 0.5 }); });
        T(c, o, { f: 1318, at: 1.86, dur: 0.72, vol: 0.55 });
      } },

      /* ----- CLASSROOM ----- */
      { id: 'ding', name: 'Correct Ding', cat: 'classroom', dur: 1.1, pop: 90, added: '2026-09-18', tags: 'ding correct right answer quiz bell', play: function (c, o) {
        T(c, o, { f: 1568, at: 0, dur: 0.95, vol: 0.45 });
        T(c, o, { f: 2093, at: 0, dur: 0.6, vol: 0.16 });
        T(c, o, { f: 2637, at: 0, dur: 0.35, vol: 0.08 });
      } },
      { id: 'buzzer', name: 'Wrong Buzzer', cat: 'classroom', dur: 1.1, pop: 89, added: '2026-09-16', tags: 'buzzer wrong answer error game show quiz', play: function (c, o) {
        T(c, o, { f: 138, type: 'square', at: 0, dur: 0.95, vol: 0.42 });
        T(c, o, { f: 146, type: 'sawtooth', at: 0, dur: 0.95, vol: 0.3 });
      } },
      { id: 'school-bell', name: 'School Bell', cat: 'classroom', dur: 2.5, pop: 81, added: '2026-09-14', tags: 'school bell ring class dismissed lesson', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) {
          T(c, o, { f: 1244, at: i * 0.36, dur: 0.3, vol: 0.38 });
          T(c, o, { f: 1866, at: i * 0.36, dur: 0.2, vol: 0.14 });
        }
      } },
      { id: 'doorbell', name: 'Doorbell', cat: 'classroom', dur: 1.5, pop: 74, added: '2026-09-12', tags: 'doorbell ding dong door visitor home', play: function (c, o) {
        T(c, o, { f: 659, at: 0, dur: 0.55, vol: 0.45 });
        T(c, o, { f: 1318, at: 0, dur: 0.3, vol: 0.12 });
        T(c, o, { f: 523, at: 0.45, dur: 0.9, vol: 0.45 });
        T(c, o, { f: 1047, at: 0.45, dur: 0.45, vol: 0.12 });
      } },
      { id: 'alarm-clock', name: 'Alarm Clock', cat: 'classroom', dur: 1.7, pop: 70, added: '2026-09-10', tags: 'alarm clock beeping wake up timer alert', play: function (c, o) {
        var i; for (i = 0; i < 6; i++) T(c, o, { f: 1047, type: 'square', at: i * 0.26, dur: 0.17, vol: 0.3 });
      } },
      { id: 'attention-chime', name: 'Attention Chime', cat: 'classroom', dur: 1.5, pop: 62, added: '2026-09-08', tags: 'attention chime teacher quiet please listen', play: function (c, o) {
        [784, 988, 1175].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.26, dur: 0.55, vol: 0.4 });
        });
      } },
      { id: 'quiz-winner', name: 'Quiz Winner', cat: 'classroom', dur: 1.6, pop: 68, added: '2026-09-06', tags: 'winner quiz correct jingle prize champion', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.14, dur: 0.4, vol: 0.42 });
        });
        T(c, o, { f: 1319, type: 'triangle', at: 0.58, dur: 0.7, vol: 0.4 });
      } },
      { id: 'chalk-squeak', name: 'Chalk Squeak', cat: 'classroom', dur: 0.8, pop: 55, added: '2026-12-06', tags: 'chalk squeak blackboard nails scratch teacher', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.55, vol: 0.16, f: 2700, f2: 3700, q: 11 });
        T(c, o, { f: 3100, f2: 3500, at: 0, dur: 0.5, vol: 0.05, curve: 'lin' });
      } },

      /* ----- HORROR ----- */
      { id: 'thunder', name: 'Thunder Crack', cat: 'horror', dur: 3.0, pop: 83, added: '2026-09-04', tags: 'thunder storm lightning rain scary weather', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.16, vol: 0.8, ft: 'highpass', f: 1800 });
        N(c, o, { at: 0.08, dur: 2.5, vol: 0.65, ft: 'lowpass', f: 170, a: 0.3 });
        T(c, o, { f: 54, at: 0.08, dur: 2.2, vol: 0.4, a: 0.3 });
      } },
      { id: 'synth-scream', name: 'Synth Scream', cat: 'horror', dur: 1.5, pop: 72, added: '2026-12-07', tags: 'scream scary shriek horror yell', play: function (c, o) {
        T(c, o, { f: 1250, f2: 280, type: 'sawtooth', at: 0, dur: 1.25, vol: 0.3 });
        T(c, o, { f: 1330, f2: 320, type: 'sawtooth', at: 0, dur: 1.25, vol: 0.22 });
        N(c, o, { at: 0, dur: 1.1, vol: 0.14, f: 1600, f2: 480, q: 3 });
      } },
      { id: 'heartbeat', name: 'Heartbeat', cat: 'horror', dur: 2.3, pop: 79, added: '2026-09-02', tags: 'heartbeat heart pulse tense suspense body', play: function (c, o) {
        [0, 1.05].forEach(function (at) {
          T(c, o, { f: 64, at: at, dur: 0.2, vol: 0.95, a: 0.015 });
          T(c, o, { f: 54, at: at + 0.24, dur: 0.17, vol: 0.75, a: 0.015 });
        });
      } },
      { id: 'creaky-door', name: 'Creaky Door', cat: 'horror', dur: 1.9, pop: 66, added: '2026-08-31', tags: 'creaky door haunted house old hinge scary', play: function (c, o) {
        var steps = [0, 0.22, 0.5, 0.85, 1.2], freqs = [95, 130, 105, 155, 120], i;
        for (i = 0; i < steps.length; i++) {
          T(c, o, { f: freqs[i], f2: freqs[i] * 1.25, type: 'sawtooth', at: steps[i], dur: 0.3, vol: 0.2 });
          N(c, o, { at: steps[i], dur: 0.28, vol: 0.1, f: 750, q: 8 });
        }
      } },
      { id: 'evil-laugh', name: 'Evil Laugh', cat: 'horror', dur: 2.7, pop: 87, added: '2026-08-29', tags: 'evil laugh villain muahaha witch halloween', play: function (c, o) {
        var times = [0, 0.42, 0.84], i;
        for (i = 0; i < times.length; i++) {
          T(c, o, { f: 165, f2: 105, type: 'sawtooth', at: times[i], dur: 0.32, vol: 0.42 });
        }
        T(c, o, { f: 150, f2: 62, type: 'sawtooth', at: 1.32, dur: 1.15, vol: 0.46 });
      } },
      { id: 'jumpscare', name: 'Jumpscare Sting', cat: 'horror', dur: 1.0, pop: 94, added: '2026-08-27', tags: 'jumpscare scare sting sudden horror loud', play: function (c, o) {
        T(c, o, { f: 1108, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.34, a: 0.003 });
        T(c, o, { f: 1175, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.34, a: 0.003 });
        T(c, o, { f: 220, type: 'sawtooth', at: 0, dur: 0.8, vol: 0.3, a: 0.003 });
        N(c, o, { at: 0, dur: 0.5, vol: 0.4, ft: 'highpass', f: 3000, a: 0.003 });
      } },
      { id: 'ghost-wail', name: 'Ghost Wail', cat: 'horror', dur: 2.5, pop: 69, added: '2026-12-03', tags: 'ghost wail spirit haunted spooky moan', play: function (c, o) {
        T(c, o, { f: 580, f2: 920, at: 0, dur: 1.1, vol: 0.34, a: 0.25 });
        T(c, o, { f: 920, f2: 430, at: 1.1, dur: 1.25, vol: 0.34 });
        T(c, o, { f: 1160, f2: 860, at: 0, dur: 2.3, vol: 0.07, a: 0.4 });
      } },
      { id: 'bell-toll', name: 'Ominous Bell Toll', cat: 'horror', dur: 3.0, pop: 71, added: '2026-08-25', tags: 'bell toll church ominous doom midnight clock', play: function (c, o) {
        [[0, 0.55], [1.45, 0.4]].forEach(function (s) {
          T(c, o, { f: 98, at: s[0], dur: 1.4, vol: s[1] });
          T(c, o, { f: 147, at: s[0], dur: 1.0, vol: s[1] * 0.5 });
          T(c, o, { f: 196, at: s[0], dur: 0.7, vol: s[1] * 0.32 });
          T(c, o, { f: 294, at: s[0], dur: 0.4, vol: s[1] * 0.18 });
        });
      } }
    ];
