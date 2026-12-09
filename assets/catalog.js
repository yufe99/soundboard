/* ================================================================
   Soundboard catalog — 56 self-authored synthesized sounds across
   the five scenes (discord, tiktok, streaming, editing, classic).
   The first ten entries mirror data/sounds.json; the remaining
   entries extend the catalog with additional synthesized sounds.
   Each entry carries id (slug), name, category, description (梗说明),
   tags, scenes, dur (seconds), added, pop (趋势榜热度排序值),
   featured (编辑精选/趋势榜来源) and newThisWeek (本周新增来源),
   plus license / attribution for the landing-page 署名.
   play(ctx, out) synthesizes the sound live with the Web Audio API;
   it calls the T()/N() helpers defined in scripts/soundboard.js and
   is only invoked on user tap, after both files have loaded.
   window.SOUNDBOARD_CATALOG is the canonical global consumed by
   scripts/soundboard.js; var SOUNDS is kept as a backwards-compatible
   alias. index.html keeps loading this file via <script src>.
   ================================================================ */
var SOUNDS = [
      { id: 'discord-haha', name: 'Discord Haha', category: 'discord', description: 'Discord 语音聊天里的一声短促 Haha!，适合在队友做出搞笑操作时秒回。', tags: 'discord voice funny laugh haha', scenes: ['discord'], dur: 1.8, added: '2026-12-06', pop: 980, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.16, 0.32].forEach(function (at, i) {
          T(c, o, { f: 520 - i * 50, f2: 430 - i * 50, type: 'sawtooth', at: at, dur: 0.16, vol: 0.4 });
        });
        T(c, o, { f: 420, f2: 320, type: 'sawtooth', at: 0.48, dur: 0.22, vol: 0.42 });
      } },
      { id: 'discord-bruh', name: 'Discord Bruh', category: 'discord', description: 'Discord 语音里的一声无奈 Bruh，适合对离谱操作做出 deadpan 反应。', tags: 'discord voice funny reaction bruh', scenes: ['discord'], dur: 1.2, added: '2026-12-06', pop: 760, featured: false, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 220, f2: 90, type: 'sawtooth', at: 0, dur: 0.9, vol: 0.45 });
        T(c, o, { f: 110, type: 'triangle', at: 0, dur: 0.9, vol: 0.25 });
      } },
      { id: 'tiktok-ding', name: 'TikTok Ding', category: 'tiktok', description: 'TikTok 剪辑里的一声清脆 Ding，常用于强调笑点或转场落点。', tags: 'tiktok edit chime transition ding', scenes: ['tiktok'], dur: 0.9, added: '2026-12-06', pop: 1150, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1568, at: 0, dur: 0.75, vol: 0.45 });
        T(c, o, { f: 2093, at: 0, dur: 0.5, vol: 0.16 });
        T(c, o, { f: 2637, at: 0, dur: 0.3, vol: 0.08 });
      } },
      { id: 'tiktok-whoosh', name: 'TikTok Whoosh', category: 'tiktok', description: 'TikTok 转场用的 Whoosh 风声，适合快速切换画面时铺底。', tags: 'tiktok edit whoosh transition wind', scenes: ['tiktok'], dur: 1.4, added: '2026-12-06', pop: 720, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.2, vol: 0.4, ft: 'bandpass', f: 400, f2: 3200, q: 1.2 });
      } },
      { id: 'streaming-raid', name: 'Streaming Raid', category: 'streaming', description: '直播间被raid时的一声 Raid! 警报，用于提示主播与观众刷进来的热度。', tags: 'streaming alert hype raid alert', scenes: ['streaming'], dur: 1.6, added: '2026-12-06', pop: 1100, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.45].forEach(function (at) {
          T(c, o, { f: 880, at: at, dur: 0.16, vol: 0.4 });
          T(c, o, { f: 1175, at: at + 0.2, dur: 0.24, vol: 0.4 });
        });
      } },
      { id: 'streaming-hype', name: 'Streaming Hype', category: 'streaming', description: '直播间高光时刻的一声 Hype! 欢呼，适合击杀或翻盘时使用。', tags: 'streaming hype cheer reaction victory', scenes: ['streaming'], dur: 1.5, added: '2026-12-06', pop: 690, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.12, dur: 0.35, vol: 0.4 });
        });
        N(c, o, { at: 0.5, dur: 0.6, vol: 0.2, ft: 'highpass', f: 1200 });
      } },
      { id: 'editing-whoosh', name: 'Editing Whoosh', category: 'editing', description: '剪辑软件里常用的快速 Whoosh 转场声，适合动作片段衔接。', tags: 'editing transition whoosh sfx film', scenes: ['editing'], dur: 1.1, added: '2026-12-06', pop: 1050, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.0, vol: 0.45, ft: 'bandpass', f: 300, f2: 3500, q: 1.5 });
      } },
      { id: 'editing-zoom', name: 'Editing Zoom', category: 'editing', description: '剪辑里的 Zoom 推进音效，适合在特写或强调画面时使用。', tags: 'editing zoom sfx transition push', scenes: ['editing'], dur: 0.8, added: '2026-12-06', pop: 640, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 220, f2: 1300, at: 0, dur: 0.6, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1300, f2: 900, at: 0.6, dur: 0.2, vol: 0.25 });
      } },
      { id: 'classic-pepe-laugh', name: 'Classic Pepe Laugh', category: 'classic', description: '经典 Pepe 梗风格的笑声，适用于表情包语境下的轻松互动。', tags: 'classic meme pepe laugh funny', scenes: ['classic'], dur: 2.0, added: '2026-12-06', pop: 1200, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.22, 0.44].forEach(function (at, i) {
          T(c, o, { f: 420 - i * 40, f2: 300 - i * 30, type: 'sawtooth', at: at, dur: 0.18, vol: 0.4 });
        });
        T(c, o, { f: 300, f2: 220, type: 'sawtooth', at: 0.66, dur: 0.3, vol: 0.42 });
      } },
      { id: 'classic-doge', name: 'Classic Doge', category: 'classic', description: 'Doge 梗风格的 such wow 音效，用于表达夸张惊讶或调侃。', tags: 'classic meme doge wow such', scenes: ['classic'], dur: 1.3, added: '2026-12-06', pop: 700, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 300, f2: 900, at: 0, dur: 0.5, vol: 0.35, curve: 'lin' });
        T(c, o, { f: 900, f2: 500, at: 0.5, dur: 0.6, vol: 0.4 });
      } },
      { id: 'discord-oom', name: 'Discord Oom', category: 'discord', description: 'Discord 语音里的一声低音 Oom，适合在队友整活时垫底造气氛。', tags: 'discord voice funny oom bass', scenes: ['discord'], dur: 1.0, added: '2026-11-13', pop: 640, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 180, f2: 90, type: 'sawtooth', at: 0, dur: 0.9, vol: 0.45 });
      } },
      { id: 'discord-lol', name: 'Discord LOL', category: 'discord', description: 'Discord 语音里的一声拖长 LOL，适合对离谱操作笑出声。', tags: 'discord voice funny lol laugh', scenes: ['discord'], dur: 1.3, added: '2026-11-13', pop: 780, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 400, f2: 300, type: 'sawtooth', at: 0, dur: 0.5, vol: 0.4 });
        T(c, o, { f: 380, f2: 280, type: 'sawtooth', at: 0.55, dur: 0.6, vol: 0.38 });
      } },
      { id: 'discord-peak', name: 'Discord Peak', category: 'discord', description: 'Discord 语音里的一声 Peak!，用于夸奖队友的极限操作。', tags: 'discord voice hype peak', scenes: ['discord'], dur: 1.1, added: '2026-11-20', pop: 660, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 500, f2: 900, type: 'triangle', at: 0, dur: 0.5, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 900, type: 'triangle', at: 0.5, dur: 0.4, vol: 0.35 });
      } },
      { id: 'discord-ratio', name: 'Discord Ratio', category: 'discord', description: 'Discord 语音里的一声 Ratio 提示，适合在语音辩论中占上风时播放。', tags: 'discord voice funny ratio', scenes: ['discord'], dur: 0.9, added: '2026-11-20', pop: 590, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 880, at: 0, dur: 0.18, vol: 0.4 });
        T(c, o, { f: 660, at: 0.22, dur: 0.2, vol: 0.38 });
      } },
      { id: 'discord-skibidi', name: 'Discord Skibidi', category: 'discord', description: 'Skibidi 梗风格的洗脑合成音，适合在语音频道整活刷屏。', tags: 'discord voice meme skibidi', scenes: ['discord'], dur: 1.5, added: '2026-11-27', pop: 520, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.3, 0.6].forEach(function (at, i) {
          T(c, o, { f: 600 + i * 120, at: at, dur: 0.22, vol: 0.35 });
        });
      } },
      { id: 'discord-rizz', name: 'Discord Rizz', category: 'discord', description: 'Rizz 梗风格的一声 Rizz!，适合在语音里调侃队友的情商。', tags: 'discord voice meme rizz', scenes: ['discord'], dur: 1.0, added: '2026-11-27', pop: 480, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 300, f2: 700, type: 'sawtooth', at: 0, dur: 0.6, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 700, type: 'triangle', at: 0.6, dur: 0.3, vol: 0.35 });
      } },
      { id: 'discord-vibe', name: 'Discord Vibe', category: 'discord', description: 'Discord 语音里的一声 Vibe 提示音，适合确认队友在线开黑。', tags: 'discord voice notification vibe', scenes: ['discord'], dur: 0.8, added: '2026-12-01', pop: 420, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 784, at: 0, dur: 0.3, vol: 0.35 });
        T(c, o, { f: 1047, at: 0.3, dur: 0.3, vol: 0.3 });
      } },
      { id: 'discord-nocap', name: 'Discord No Cap', category: 'discord', description: 'No Cap 梗风格的一声强调音，适合表达「绝对真实」。', tags: 'discord voice meme nocap', scenes: ['discord'], dur: 0.9, added: '2026-12-01', pop: 380, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 440, f2: 880, type: 'square', at: 0, dur: 0.4, vol: 0.3 });
        T(c, o, { f: 880, at: 0.4, dur: 0.35, vol: 0.32 });
      } },
      { id: 'discord-mid', name: 'Discord Mid', category: 'discord', description: 'Mid 梗风格的一声吐槽音，适合评价平平无奇的操作。', tags: 'discord voice meme mid', scenes: ['discord'], dur: 0.8, added: '2026-12-04', pop: 340, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 350, f2: 260, type: 'sawtooth', at: 0, dur: 0.35, vol: 0.35 });
        T(c, o, { f: 260, f2: 200, type: 'sawtooth', at: 0.4, dur: 0.3, vol: 0.3 });
      } },
      { id: 'discord-bell', name: 'Discord Bell', category: 'discord', description: 'Discord 频道里的一声清脆铃音，适合 @ 提醒队友注意。', tags: 'discord voice notification bell', scenes: ['discord'], dur: 0.7, added: '2026-12-06', pop: 940, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1568, at: 0, dur: 0.4, vol: 0.4 });
        T(c, o, { f: 2093, at: 0.05, dur: 0.3, vol: 0.2 });
      } },
      { id: 'tiktok-slap', name: 'TikTok Slap', category: 'tiktok', description: 'TikTok 剪辑里的一声脆响耳光，适合打脸反转桥段。', tags: 'tiktok edit slap funny', scenes: ['tiktok'], dur: 0.6, added: '2026-12-06', pop: 900, featured: true, newThisWeek: true, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.25, vol: 0.5, ft: 'highpass', f: 1500 });
        T(c, o, { f: 200, f2: 60, type: 'sawtooth', at: 0, dur: 0.3, vol: 0.4 });
      } },
      { id: 'tiktok-ba-dum-tss', name: 'TikTok Ba Dum Tss', category: 'tiktok', description: 'TikTok 常用的一声 Ba Dum Tss 悬念音，适合反转前铺垫。', tags: 'tiktok edit suspense ba-dum', scenes: ['tiktok'], dur: 1.2, added: '2026-11-13', pop: 560, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 220, f2: 180, type: 'triangle', at: 0, dur: 0.4, vol: 0.4 });
        T(c, o, { f: 440, type: 'triangle', at: 0.45, dur: 0.5, vol: 0.35 });
      } },
      { id: 'tiktok-oh-no', name: 'TikTok Oh No', category: 'tiktok', description: 'TikTok 剪辑里的一声 Oh No 下坠音，适合翻车瞬间。', tags: 'tiktok edit oh no fail', scenes: ['tiktok'], dur: 1.0, added: '2026-11-20', pop: 620, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 500, f2: 300, type: 'sawtooth', at: 0, dur: 0.4, vol: 0.4 });
        T(c, o, { f: 300, f2: 180, type: 'sawtooth', at: 0.45, dur: 0.45, vol: 0.38 });
      } },
      { id: 'tiktok-buss-it', name: 'TikTok Buss It', category: 'tiktok', description: 'Buss It 梗风格的一声节奏强调，适合舞蹈卡点剪辑。', tags: 'tiktok edit dance buss it', scenes: ['tiktok'], dur: 1.4, added: '2026-11-20', pop: 540, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.35, 0.7].forEach(function (at) {
          T(c, o, { f: 300, at: at, dur: 0.2, vol: 0.4, type: 'square' });
        });
      } },
      { id: 'tiktok-siren', name: 'TikTok Siren', category: 'tiktok', description: 'TikTok 剪辑里的一声 Siren 警报，适合危险或高潮桥段。', tags: 'tiktok edit siren alert', scenes: ['tiktok'], dur: 1.6, added: '2026-11-27', pop: 500, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 700, f2: 900, type: 'sawtooth', at: 0, dur: 0.5, vol: 0.35 });
        T(c, o, { f: 900, f2: 700, type: 'sawtooth', at: 0.55, dur: 0.5, vol: 0.35 });
      } },
      { id: 'tiktok-corn', name: 'TikTok Corn Pop', category: 'tiktok', description: 'Corn 梗风格的一声欢快上行音，适合萌宠或美食剪辑。', tags: 'tiktok edit corn happy', scenes: ['tiktok'], dur: 1.8, added: '2026-11-27', pop: 460, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [523, 659, 784, 1047].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.3, dur: 0.4, vol: 0.35 });
        });
      } },
      { id: 'tiktok-glitch', name: 'TikTok Glitch', category: 'tiktok', description: 'TikTok 剪辑里的一声 Glitch 故障音，适合卡点变装。', tags: 'tiktok edit glitch transition', scenes: ['tiktok'], dur: 0.9, added: '2026-12-01', pop: 400, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.5, vol: 0.4, ft: 'highpass', f: 2000 });
        T(c, o, { f: 1200, f2: 300, type: 'square', at: 0.1, dur: 0.3, vol: 0.3 });
      } },
      { id: 'tiktok-slide', name: 'TikTok Slide', category: 'tiktok', description: 'TikTok 转场用的一声 Slide 滑音，适合镜头平移衔接。', tags: 'tiktok edit slide transition', scenes: ['tiktok'], dur: 1.1, added: '2026-12-01', pop: 360, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 300, f2: 1200, at: 0, dur: 0.8, vol: 0.35, curve: 'lin' });
      } },
      { id: 'tiktok-wow', name: 'TikTok Wow', category: 'tiktok', description: 'TikTok 剪辑里的一声 Wow 惊叹音，适合高能名场面收尾。', tags: 'tiktok edit wow hype', scenes: ['tiktok'], dur: 0.8, added: '2026-12-04', pop: 320, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 400, f2: 900, type: 'triangle', at: 0, dur: 0.5, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 900, at: 0.5, dur: 0.25, vol: 0.35 });
      } },
      { id: 'tiktok-pop', name: 'TikTok Pop', category: 'tiktok', description: 'TikTok 剪辑里的一声 Pop 弹跳音，适合贴纸或文字弹出。', tags: 'tiktok edit pop bounce', scenes: ['tiktok'], dur: 0.7, added: '2026-12-04', pop: 280, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 800, f2: 400, type: 'triangle', at: 0, dur: 0.25, vol: 0.4 });
        T(c, o, { f: 500, f2: 250, type: 'triangle', at: 0.3, dur: 0.25, vol: 0.35 });
      } },
      { id: 'streaming-pog', name: 'Streaming Pog', category: 'streaming', description: '直播间里的一声 Pog 惊叹，适合精彩操作瞬间刷屏。', tags: 'streaming pog hype reaction', scenes: ['streaming'], dur: 0.9, added: '2026-11-13', pop: 870, featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 880, at: 0, dur: 0.2, vol: 0.4 });
        T(c, o, { f: 1175, at: 0.22, dur: 0.3, vol: 0.4 });
      } },
      { id: 'streaming-wow', name: 'Streaming Wow', category: 'streaming', description: '直播间里的一声 Wow 欢呼，适合击杀或翻盘时刻。', tags: 'streaming wow hype cheer', scenes: ['streaming'], dur: 1.0, added: '2026-11-13', pop: 600, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 500, f2: 1000, type: 'triangle', at: 0, dur: 0.5, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1000, type: 'triangle', at: 0.5, dur: 0.35, vol: 0.35 });
      } },
      { id: 'streaming-l-ratio', name: 'Streaming L + Ratio', category: 'streaming', description: '直播间里的一声 L + Ratio 提示，适合在弹幕互喷时幽默回击。', tags: 'streaming l ratio funny', scenes: ['streaming'], dur: 0.9, added: '2026-11-20', pop: 570, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 660, at: 0, dur: 0.25, vol: 0.4 });
        T(c, o, { f: 440, at: 0.3, dur: 0.3, vol: 0.38 });
      } },
      { id: 'streaming-kekw', name: 'Streaming KEKW', category: 'streaming', description: 'KEKW 梗风格的一声爆笑音，适合主播被整蛊时回敬。', tags: 'streaming kekw laugh funny', scenes: ['streaming'], dur: 1.2, added: '2026-11-20', pop: 530, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [0, 0.25, 0.5].forEach(function (at, i) {
          T(c, o, { f: 350 + i * 80, f2: 300 + i * 60, type: 'sawtooth', at: at, dur: 0.22, vol: 0.38 });
        });
      } },
      { id: 'streaming-clip', name: 'Streaming Clip It', category: 'streaming', description: '直播间里的一声 Clip It 快门音，适合标记精彩瞬间。', tags: 'streaming clip shutter', scenes: ['streaming'], dur: 0.8, added: '2026-11-27', pop: 490, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 2000, at: 0, dur: 0.08, vol: 0.4 });
        T(c, o, { f: 1600, at: 0.18, dur: 0.08, vol: 0.38 });
        T(c, o, { f: 1200, at: 0.36, dur: 0.1, vol: 0.35 });
      } },
      { id: 'streaming-donation', name: 'Streaming Donation Thank You', category: 'streaming', description: '直播间里的一声 Donation 致谢音，适合感谢舰长与礼物。', tags: 'streaming donation thank you', scenes: ['streaming'], dur: 1.5, added: '2026-11-27', pop: 450, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 523, at: 0, dur: 0.3, vol: 0.35 });
        T(c, o, { f: 659, at: 0.3, dur: 0.3, vol: 0.35 });
        T(c, o, { f: 784, at: 0.6, dur: 0.5, vol: 0.35 });
      } },
      { id: 'streaming-crowd', name: 'Streaming Crowd Roar', category: 'streaming', description: '直播间里的一声观众欢呼浪，适合满屏弹幕的高光时刻。', tags: 'streaming crowd cheer roar', scenes: ['streaming'], dur: 1.8, added: '2026-12-01', pop: 410, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.4, vol: 0.4, ft: 'lowpass', f: 800, f2: 400 });
      } },
      { id: 'streaming-tear', name: 'Streaming Gamer Tear', category: 'streaming', description: '直播间里的一声 Gamer Tear 落泪音，适合被队友气到无语。', tags: 'streaming gamer tear funny', scenes: ['streaming'], dur: 1.1, added: '2026-12-01', pop: 370, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 600, f2: 300, type: 'sine', at: 0, dur: 0.9, vol: 0.35 });
      } },
      { id: 'streaming-gong', name: 'Streaming Gong', category: 'streaming', description: '直播间里的一声 Gong 锣音，适合节目效果开场。', tags: 'streaming gong opener', scenes: ['streaming'], dur: 1.4, added: '2026-12-04', pop: 330, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 262, type: 'triangle', at: 0, dur: 1.2, vol: 0.4 });
      } },
      { id: 'editing-impact', name: 'Editing Impact', category: 'editing', description: '剪辑里的一声 Impact 撞击音，适合动作大片卡点。', tags: 'editing impact hit cinematic', scenes: ['editing'], dur: 0.8, added: '2026-11-13', pop: 840, featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 120, f2: 45, type: 'sawtooth', at: 0, dur: 0.6, vol: 0.5 });
        N(c, o, { at: 0, dur: 0.3, vol: 0.35, ft: 'highpass', f: 1200 });
      } },
      { id: 'editing-clank', name: 'Editing Clank', category: 'editing', description: '剪辑里的一声 Clank 金属撞击，适合机械或科幻转场。', tags: 'editing clank metal hit', scenes: ['editing'], dur: 0.7, added: '2026-11-13', pop: 580, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 1200, f2: 800, type: 'square', at: 0, dur: 0.3, vol: 0.35 });
        T(c, o, { f: 900, at: 0.32, dur: 0.25, vol: 0.3 });
      } },
      { id: 'editing-riser', name: 'Editing Risers', category: 'editing', description: '剪辑里的 Risers 上行铺垫音，适合高潮前的张力积累。', tags: 'editing riser buildup tension', scenes: ['editing'], dur: 1.6, added: '2026-11-20', pop: 550, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 200, f2: 1600, at: 0, dur: 1.4, vol: 0.35, curve: 'lin' });
      } },
      { id: 'editing-sweep', name: 'Editing Sweep', category: 'editing', description: '剪辑里的一声 Sweep 扫频音，适合科幻或转场铺底。', tags: 'editing sweep whoosh sci-fi', scenes: ['editing'], dur: 1.3, added: '2026-11-20', pop: 510, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 1.1, vol: 0.4, ft: 'bandpass', f: 300, f2: 3500, q: 1.2 });
      } },
      { id: 'editing-glitch', name: 'Editing Glitch', category: 'editing', description: '剪辑里的一声 Glitch 故障音，适合赛博朋克风格卡点。', tags: 'editing glitch cyber transition', scenes: ['editing'], dur: 0.9, added: '2026-11-27', pop: 470, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.4, vol: 0.45, ft: 'highpass', f: 2500 });
        T(c, o, { f: 1500, f2: 400, type: 'square', at: 0.2, dur: 0.3, vol: 0.3 });
      } },
      { id: 'editing-vinyl', name: 'Editing Vinyl Scratch', category: 'editing', description: '剪辑里的一声 Vinyl Scratch 搓碟音，适合复古转场。', tags: 'editing vinyl scratch retro', scenes: ['editing'], dur: 1.0, added: '2026-11-27', pop: 430, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 800, f2: 1400, at: 0, dur: 0.4, vol: 0.35, curve: 'lin' });
        T(c, o, { f: 1400, f2: 600, at: 0.42, dur: 0.4, vol: 0.35, curve: 'lin' });
      } },
      { id: 'editing-bass-drop', name: 'Editing Bass Drop', category: 'editing', description: '剪辑里的一声 Bass Drop 重低音下坠，适合 EDM 高潮。', tags: 'editing bass drop edm', scenes: ['editing'], dur: 1.4, added: '2026-12-01', pop: 390, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 150, f2: 40, type: 'sawtooth', at: 0.3, dur: 0.9, vol: 0.5 });
      } },
      { id: 'editing-windup', name: 'Editing Wind Up', category: 'editing', description: '剪辑里的一声 Wind Up 蓄力音，适合出招前的铺垫。', tags: 'editing windup tension power', scenes: ['editing'], dur: 1.2, added: '2026-12-01', pop: 350, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 200, f2: 900, type: 'triangle', at: 0, dur: 0.9, vol: 0.35, curve: 'lin' });
        T(c, o, { f: 900, at: 0.95, dur: 0.2, vol: 0.4 });
      } },
      { id: 'editing-snap', name: 'Editing Snap', category: 'editing', description: '剪辑里的一声 Snap 脆响，适合强调或打勾反馈。', tags: 'editing snap check click', scenes: ['editing'], dur: 0.5, added: '2026-12-04', pop: 310, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 2000, at: 0, dur: 0.1, vol: 0.4 });
      } },
      { id: 'classic-lenny', name: 'Classic Lenny', category: 'classic', description: '经典 Lenny 脸梗风格的一声挑眉音，适合意味深长的回复。', tags: 'classic meme lenny face', scenes: ['classic'], dur: 0.9, added: '2026-11-13', pop: 810, featured: true, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 500, at: 0, dur: 0.2, vol: 0.35 });
        T(c, o, { f: 400, at: 0.25, dur: 0.25, vol: 0.35 });
      } },
      { id: 'classic-smug', name: 'Classic Smug', category: 'classic', description: 'Smug 猫脸梗风格的一声得意音，适合嘲讽式回复。', tags: 'classic meme smug cat', scenes: ['classic'], dur: 1.0, added: '2026-11-13', pop: 550, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 350, f2: 500, type: 'triangle', at: 0, dur: 0.5, vol: 0.35, curve: 'lin' });
        T(c, o, { f: 500, at: 0.55, dur: 0.35, vol: 0.33 });
      } },
      { id: 'classic-this-is-fine', name: 'Classic This Is Fine', category: 'classic', description: 'This Is Fine 梗风格的一声淡定音，适合火警现场的幽默吐槽。', tags: 'classic meme this is fine', scenes: ['classic'], dur: 1.3, added: '2026-11-20', pop: 520, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 440, at: 0, dur: 0.4, vol: 0.35 });
        T(c, o, { f: 415, at: 0.45, dur: 0.4, vol: 0.33 });
        T(c, o, { f: 392, at: 0.9, dur: 0.35, vol: 0.3 });
      } },
      { id: 'classic-rickroll', name: 'Classic Rickroll', category: 'classic', description: 'Rickroll 梗风格的一声走音响，适合整活跳转。', tags: 'classic meme rickroll bait', scenes: ['classic'], dur: 1.8, added: '2026-11-20', pop: 480, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [330, 392, 440, 494].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.35, dur: 0.45, vol: 0.35 });
        });
      } },
      { id: 'classic-sad-affe', name: 'Classic Sad Affe', category: 'classic', description: 'Sad Affe 梗风格的一声委屈音，适合卖惨整活。', tags: 'classic meme sad affe', scenes: ['classic'], dur: 1.2, added: '2026-11-27', pop: 440, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 400, f2: 280, type: 'sine', at: 0, dur: 0.5, vol: 0.35 });
        T(c, o, { f: 280, f2: 200, type: 'sine', at: 0.55, dur: 0.5, vol: 0.33 });
      } },
      { id: 'classic-nyan', name: 'Classic Nyan', category: 'classic', description: 'Nyan Cat 梗风格的一声喵喵上行音，适合卖萌循环。', tags: 'classic meme nyan cat', scenes: ['classic'], dur: 2.0, added: '2026-11-27', pop: 400, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        [659, 784, 988, 1319].forEach(function (f, i) {
          T(c, o, { f: f, type: 'triangle', at: i * 0.4, dur: 0.5, vol: 0.3 });
        });
      } },
      { id: 'classic-pepe-pew', name: 'Classic Pepe Pew', category: 'classic', description: 'Pepe 梗风格的一声 Pew 激光音，适合科幻整活。', tags: 'classic meme pepe pew laser', scenes: ['classic'], dur: 0.8, added: '2026-12-01', pop: 360, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        N(c, o, { at: 0, dur: 0.4, vol: 0.4, ft: 'bandpass', f: 2000, f2: 600, q: 2 });
        T(c, o, { f: 1200, f2: 300, type: 'sawtooth', at: 0.05, dur: 0.5, vol: 0.3 });
      } },
      { id: 'classic-surprised', name: 'Classic Surprised', category: 'classic', description: '惊讶表情梗风格的一声尖音，适合名场面定格。', tags: 'classic meme surprised', scenes: ['classic'], dur: 0.9, added: '2026-12-04', pop: 320, featured: false, newThisWeek: false, license: 'self-authored', attribution: 'Self-authored by Soundboard (soundboard.guru).', play: function (c, o) {
        T(c, o, { f: 600, f2: 1000, type: 'triangle', at: 0, dur: 0.4, vol: 0.4, curve: 'lin' });
        T(c, o, { f: 1000, at: 0.4, dur: 0.3, vol: 0.35 });
      } }
    ];

window.SOUNDBOARD_CATALOG = SOUNDS;
