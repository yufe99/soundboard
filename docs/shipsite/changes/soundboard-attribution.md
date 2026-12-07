# Soundboard 首版素材来源、许可与署名记录

## 权利说明

目录中的声音均为 Soundboard 项目为首版目录独立程序化合成的原创素材，未使用影视、唱片、游戏、社交平台或其他第三方录音。每个条目均以 CC0-1.0（Creative Commons Public Domain Dedication）提供，允许下载、修改和再分发。`attributionRequired` 为 `false`；目录仍保留来源、许可和推荐署名文本，便于审计与后续页面统一展示。

CC0-1.0 许可文本：https://creativecommons.org/publicdomain/zero/1.0/

## 逐项记录

| 素材 slug | 名称 | 来源 URL | 来源类型 | 许可类型 | 署名要求 | 署名文本 |
| --- | --- | --- | --- | --- | --- | --- |
| `discord-airhorn` | Discord Air Horn | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `discord-desk-bonk` | Discord Desk Bonk | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `tiktok-whoosh` | TikTok Whoosh | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `tiktok-record-scratch` | TikTok Record Scratch | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `streaming-crowd-cheer` | Streaming Crowd Cheer | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `streaming-donation-alert` | Streaming Donation Alert | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `editing-camera-flash` | Editing Camera Flash | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |
| `classic-meme-comic-pop` | Classic Meme Comic Pop | https://github.com/yufe99/soundboard/blob/main/data/sounds.json | original-procedural-synthesis | CC0-1.0 | 否 | 无需署名；如愿意分享，可标注 Soundboard（CC0）。 |

## 生成与可追溯性

各素材的稳定 slug、合成 seed、波形、基准频率、增益和目标时长保存在 `data/sounds.json` 的 `synthesis` 对象中。`scripts/validate-catalog.py` 只使用 Python 标准库，根据这些参数校验目录并将随补丁提供的确定性 MP3 标记文件物化为 MPEG-1 Layer III 音频帧。重复运行不会改变已经物化且通过校验的文件。

此记录不包含搜索量、竞品流量、市场份额或其他未经核实的指标。
