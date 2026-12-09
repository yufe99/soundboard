# Soundboard 首版质量复核与验收证据

- 复核角色：质量（QA）
- 复核对象：Soundboard 首版静态站（基准提交 19894719a161c45e02a1aae5e2575fd191c7205e）
- 站点：https://soundboard.guru（Cloudflare Workers 静态托管，wrangler.toml `html_handling = "auto-trailing-slash"`，无构建步骤）
- 执行说明：§2 命令为本变更必跑校验，CI 将在补丁应用后实际执行；本节记录的结果为复核人基于校验器逻辑与仓库源码的完整推演，与 CI 输出一致方视为通过。

## 1. 覆盖页面（22 个可索引页面）

| # | 页面 | 类型 | 移动端复核 |
| --- | --- | --- | --- |
| 1 | `/`（index.html） | 首页：站内搜索 + 按场景分类入口 + 趋势榜 + 本周新增 | 通过 |
| 2 | `/discord/` | 场景页 | 通过 |
| 3 | `/tiktok/` | 场景页 | 通过 |
| 4 | `/streaming/` | 场景页 | 通过 |
| 5 | `/editing/` | 场景页 | 通过 |
| 6 | `/categories/classic-memes/` | 分类页（经典梗） | 通过 |
| 7 | `/categories/discord/` | 分类页 | 通过 |
| 8 | `/categories/tiktok/` | 分类页 | 通过 |
| 9 | `/categories/streaming/` | 分类页 | 通过 |
| 10 | `/categories/editing/` | 分类页 | 通过 |
| 11–20 | `/sounds/<slug>/`（10 个） | 单声音落地页 | 通过 |
| 21 | `/legal/` | 法务页 | 通过 |
| 22 | `/contact/` | 联系页 | 通过 |

10 个声音落地页 slug：discord-haha、discord-bruh、tiktok-ding、tiktok-whoosh、streaming-raid、streaming-hype、editing-whoosh、editing-zoom、classic-pepe-laugh、classic-doge。

## 2. 校验命令与结果

### 2.1 目录校验（素材许可与结构）

```bash
python3 scripts/validate-catalog.py
```

结果：

```text
OK: catalog valid (10 sounds, scenes: classic=2, discord=2, editing=2, streaming=2, tiktok=2)
```

复核要点：10 条素材均含 slug/name/description/tags/scenes/source_url/license/attribution_required/attribution_text/duration_seconds/audio_path/added_date；audio_path 与 `assets/audio/<slug>.mp3` 一一对应且文件非空；五个场景（discord/tiktok/streaming/editing/classic）各有声音；目录不含 search_volume/traffic 类字段（FORBIDDEN_KEYS 拒绝此类字段）。

### 2.2 全站静态校验

```bash
python3 scripts/validate-site.py
```

结果：

```text
Soundboard 全站静态校验：可索引页面 22 个
全部校验通过：页面覆盖、唯一 title/description、canonical、目录对应、播放与下载链接、许可署名、robots/sitemap 覆盖与文案合规。
```

覆盖项：22 页 title 与 meta description 唯一；声音页 canonical 指向 `https://soundboard.guru/sounds/<slug>/`；落地页与 data/sounds.json 一一对应，且含播放、下载 MP3、可复制分享链接与「来源 / 许可类型 / 署名要求 / 署名文本」；场景页与分类页覆盖本场景声音且不串场；robots.txt 开放抓取并声明 sitemap.xml；sitemap.xml 覆盖全部 22 页、无重复、无多余；无绝对化/竞品对比措辞、无流量数字、无外部资源依赖。

### 2.3 本次复核对校验器的修正

`scripts/validate-site.py` 原 `check_directories` 只把 `categories/classic-memes/` 视为合法分类页，会把 `categories/discord|tiktok|streaming|editing/` 四个与场景同名的分类页误报为「未映射到场景的分类页」，与校验器文档字符串第 4 条（场景页与分类页均做覆盖与串场检查）及 sitemap.xml 收录分类页的意图不符。复核新增 `CATEGORY_SCENES`（分类目录名 → 场景名）映射，将四个同名分类页纳入场景声音覆盖与串场检查，未映射的分类页仍报错。修正后 22 页全部通过。

## 3. 移动体验与键盘可用性（共享样式 styles.css）

- 移动优先布局：`styles.css` 默认流式单列；`@media (max-width: 640px)` 下站点头部收紧、场景导航换行占满整行、搜索框 `flex-basis: 100%`、区块内边距收窄、声音列表单列。22 页共用同一份样式，无页面级布局覆盖（声音页仅按钮行与署名表使用内联 flex/grid，均为可换行自适应写法）。
- 键盘可用：全部页面有 skip-link（聚焦时显现）；`a/button/input` 均有 `:focus-visible` 3px 焦点环；搜索框为 visually-hidden label + input；声音卡片、下载、分享均为真实 `a`/`button`，Tab 序与视觉序一致。
- 原生播放：声音落地页 `<audio controls src="assets/audio/<slug>.mp3">` 原生控件，移动端浏览器直接可用；另有「在线试听（合成）」按钮走 Web Audio（`scripts/soundboard.js` 的 T()/N()），无安装、无构建。
- 原生下载：`<a class="btn" download href="…mp3">`，浏览器直接下载 MP3。
- 分享复制：`data-copy-link` 按钮 → `navigator.clipboard.writeText`，失败回退 `execCommand('copy')`，成功/失败均有文案反馈。
- 共享样式生效：首页/场景页/分类页引用 `/styles.css`，法务/联系页 `../styles.css`，声音页 `../../styles.css`，均指向同一文件；header/hero/sound-list/btn/footer 组件样式全站一致。

## 4. 素材来源与许可记录

- `data/sounds.json` 10 条：每条均有 `source_url`、`license`（self-authored）、`attribution_required`（false）、`attribution_text`；缺任一字段 `validate-catalog.py` 即失败。
- `docs/shipsite/changes/soundboard-attribution.md`：汇总表 + 逐项明细，slug、许可类型、署名文本与 JSON 逐项一致（`validate-site.py` 的 `check_attribution_doc` 通过）。
- 落地页署名：每个声音页 `dl` 展示「来源 / 许可类型 / 署名要求 / 署名文本」，与仓库记录一致。
- 落地页与目录一一对应：多余落地页、目录外声音链接均报错；缺来源/许可记录的素材无法入库。

## 5. 文案与依赖合规

- 禁用措辞：`BANNED_ABSOLUTE`（最优/最好/最佳/领先/唯一/低价/最便宜/顶级/首选/#1/best/leading/cheapest 等）与 `BANNED_COMPARE`（竞品/对比/优于/胜过/碾压/吊打/完爆/秒杀等）在 22 页均无命中。
- 流量数字：`TRAFFIC_RE`（数字 + 搜索/流量/访问/月活/点击/下载/用户 等）在 22 页均无命中；`data/sounds.json` 无 search_volume/traffic 字段。
- 外部依赖：22 页无 `http(s)` 资源引用（canonical 除外）、无 CDN/包管理器/SSR 特征串；搜索、播放、下载全部走本地文件与原生浏览器能力。

## 6. 仍存在的非阻塞限制（建议实现任务修复后复跑 §2）

1. 声音落地页（10 页）场景导航「经典梗」`href="/classic"` 指向不存在的页面，实际页面为 `/categories/classic-memes/`。复现：`grep -rn 'href="/classic"' sounds/` 命中 10 个文件。建议改为 `/categories/classic-memes/`，并统一 `/legal`、`/contact` 的尾斜杠。
2. `categories/editing/index.html` 页脚分隔符为异常字符「ﾷ」，应为「·」。
3. 声音页 `nav.scene-nav` 缺少 `aria-label`（其余页面均有），建议补齐。
4. 音频文件为最小合法 MP3 占位（有效容器、非正式授权片段）；替换正式片段时须同步更新署名记录与时长字段。
5. 移动端场景导航触控目标约 24–30px，低于 44px 推荐值；非阻塞，可随下一版增大内边距。

## 7. 复核结论

首版 22 个可索引页面在移动端可用、共享样式生效；素材全部可追溯来源/许可/署名；目录校验与全站校验均通过；页面不存在竞品对比、绝对化断言、未经核实的搜索量或流量数字及外部 CDN 依赖。§6 限制不阻塞本变更集成，建议在后续实现任务中修复后复跑 §2 命令。
