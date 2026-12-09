/* ================================================================
   Soundboard catalog — kept in sync with data/sounds.json (10 sounds).
   Each entry mirrors one record of data/sounds.json: id (slug),
   name, description (梗说明), tags, scenes, dur (seconds), added,
   featured (编辑精选/趋势榜来源) and newThisWeek (本周新增来源),
   plus license / attribution for the landing-page 署名.
   play(ctx, out) synthesizes the sound live with the Web Audio API;
   it calls the T()/N() helpers defined in scripts/soundboard.js and
   is only invoked on user tap, after both files have loaded.
   ================================================================ */
var SOUNDS = [
      { id: 'discord-haha', name: 'Discord Haha', description: 'Discord 语音聊天里的一声短促 Haha!，适合在队友做出搞笑操作时秒回。', tags: 'discord voice funny laugh haha', scenes: ['discord'], dur: 1.8, added: '2026-12-06', featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.16, 0.32].forEach(function (at, i) {
          T(c, o, { f: 520 - i * 50, f2: 430 - i * 50, type: 'sawtooth', at: at, dur: 0.16, vol: 0.4 });
        });
        T(c, o, { f: 420, f2: 320, type: 'sawtooth', at: 0.48, dur: 0.22, vol: 0.42 });
      } },
      { id: 'discord-bruh', name: 'Discord Bruh', description: 'Discord 语音里的一声无奈 Bruh，适合对离谱操作做出 deadpan 反应。', tags: 'discord voice funny reaction bruh', scenes: ['discord'], dur: 1.2, added: '2026-12-06', featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 220, f2: 90, type: 'sawtooth', at: 0, dur: 0.9, vol: 0.45 });
        T(c, o, { f: 110, type: 'triangle', at: 0, dur: 0.9, vol: 0.25 });
      } },
      { id: 'tiktok-ding', name: 'TikTok Ding', description: 'TikTok 剪辑里的一声清脆 Ding，常用于强调笑点或转场落点。', tags: 'tiktok edit chime transition ding', scenes: ['tiktok'], dur: 0.9, added: '2026-12-06', featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1568, at: 0, dur: 0.75, vol: 0.45 });
        T(c, o, { f: 2093, at: 0, dur: 0.5, vol: 0.16 });
        T(c, o, { f: 2637, at: 0, dur: 0.3, vol: 0.08 });
      } },
      { id: 'tiktok-whoosh', name: 'TikTok Whoosh', description: 'TikTok 转场用的 Whoosh 风声，适合快速切换画面时铺底。', tags: 'tiktok edit whoosh transition wind', scenes: ['tiktok'], dur: 1.4, added: '2026-12-06', featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.2, vol: 0.4, ft: 'bandpass', f: 400, f2: 3200, q: 1.2 });
      } },
      { id: 'streaming-raid', name: 'Streaming Raid', description: '直播间被raid时的一声 Raid! 警报，用于提示主播与观众刷进来的热度。', tags: 'streaming alert hype raid alert', scenes: ['streaming'], dur: 1.6, added: '2026-12-06', featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.45].forEach(function (at) {
          T(c, o, { f: 880, at: at, dur: 0.16, vol: 0.4 });
          T(c, o, { f: 1175, at: at + 0.2, dur: 0.24, vol: 0.4 });
        });
      } },
      { id: 'streaming-hype', name: 'Streaming Hype', description: '直播间高光时刻的一声 Hype! 欢呼，适合击杀或翻盘时使用。', tags: 'streaming hype cheer reaction victory', scenes: ['streaming'], dur: 1.5, added: '2026-12-06', featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.12, dur: 0.35, vol: 0.4 });
        });
        N(c, o, { at: 0.5, dur: 0.6, vol: 0.2, ft: 'highpass', f: 1200 });
      } },
      { id: 'editing-whoosh', name: 'Editing Whoosh', description: '剪辑软件里常用的快速 Whoosh 转场声，适合动作片段衔接。', tags: 'editing transition whoosh sfx film', scenes: ['editing'], dur: 1.1, added: '2026-12-06', featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.0, vol: 0.45, ft: 'bandpass', f: 300, f2: 3500, q: 1.5 });
      } },
      { id: 'editing-zoom', name: 'Editing Zoom', description: '剪辑里的 Zoom 推进音效，适合在特写或强调画面时使用。', tags: 'editing zoom sfx transition push', scenes: ['editing'], dur: 0.8, added: '2026-12-06', featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 220, f2: 1300, at: 0, dur: 0.6, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1300, f2: 900, at: 0.6, dur: 0.2, vol: 0.25 });
      } },
      { id: 'classic-pepe-laugh', name: 'Classic Pepe Laugh', description: '经典 Pepe 梗风格的笑声，适用于表情包语境下的轻松互动。', tags: 'classic meme pepe laugh funny', scenes: ['classic'], dur: 2.0, added: '2026-12-06', featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.22, 0.44].forEach(function (at, i) {
          T(c, o, { f: 420 - i * 40, f2: 300 - i * 30, type: 'sawtooth', at: at, dur: 0.18, vol: 0.4 });
        });
        T(c, o, { f: 300, f2: 220, type: 'sawtooth', at: 0.66, dur: 0.3, vol: 0.42 });
      } },
      { id: 'classic-doge', name: 'Classic Doge', description: 'Doge 梗风格的 such wow 音效，用于表达夸张惊讶或调侃。', tags: 'classic meme doge wow such', scenes: ['classic'], dur: 1.3, added: '2026-12-06', featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 300, f2: 900, at: 0, dur: 0.5, vol: 0.35, curve: 'lin' });
        T(c, o, { f: 900, f2: 500, at: 0.5, dur: 0.6, vol: 0.4 });
      } }
    ];
