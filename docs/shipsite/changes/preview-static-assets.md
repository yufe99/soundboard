# 预览静态资源路由调查报告

调查基准提交：`1892c41f00ac6433e53bc091cb3989945967f0a8`（main 分支）
调查日期：2026-12-06
调查范围：预览环境对 `/assets/catalog.js`、`/assets/audio/*.mp3`、`/styles.css`、`/scripts/soundboard.js` 的处理方式。只做分析，不修改页面内容、不发布上线、不检查域名、不付款。

## 1. 结论摘要

预览上 `GET /assets/catalog.js` 返回 200，但响应体是首页 `index.html`（`Content-Type: text/html`），导致浏览器把 HTML 当 JS 解析，`window.SOUNDBOARD_CATALOG` 未挂载，首页搜索「没有找到匹配的声音」，趋势榜和本周新增为空。根因是：仓库 main 分支没有 `wrangler.toml`，Worker 由平台（ShipSite）部署，其路由把 `/assets/*` 等静态路径也回退到 SPA `index.html`，没有把静态文件按真实文件伺服。

## 2. 仓库静态文件真实路径与正确 Content-Type

以下路径在仓库 main 分支根目录下真实存在（基准提交 `1892c41f`）：

| 请求路径 | 仓库真实文件 | 正确 Content-Type |
|---|---|---|
| `/assets/catalog.js` | `assets/catalog.js` | `application/javascript` |
| `/assets/audio/<name>.mp3` | `assets/audio/<name>.mp3` | `audio/mpeg` |
| `/styles.css` | `styles.css` | `text/css` |
| `/scripts/soundboard.js` | `scripts/soundboard.js` | `application/javascript` |

说明：
- `assets/catalog.js` 是首页搜索、趋势榜、本周新增的数据源，浏览器加载后必须挂载 `window.SOUNDBOARD_CATALOG`。
- `assets/audio/*.mp3` 是各声音的试听与下载资源，单声音落地页（如 `/sounds/discord-airhorn/`）的试听/下载/分享链接依赖它。
- `styles.css` 与 `scripts/soundboard.js` 是样式与交互脚本，同样需要按真实文件伺服并返回正确 MIME。

## 3. 当前错误回退的原因

1. 仓库 main 分支根目录只有 `index.html`、`styles.css`、`data`、`categories`、`sounds` 等站点文件与 `README.md`、`.github/workflows/shipsite-check.yml`，**没有 `wrangler.toml`**。
2. 预览上的 Worker 不是由仓库内配置定义的，而是由平台（ShipSite）部署；其路由规则把 `/assets/*`、`/styles.css`、`/scripts/soundboard.js` 等静态路径也回退到 SPA `index.html`。
3. 因此 `GET /assets/catalog.js` 虽然返回 200，但内容是 `index.html`，`Content-Type` 是 `text/html`；浏览器按 JS 解析失败，`window.SOUNDBOARD_CATALOG` 未定义，搜索、趋势榜、本周新增全部失效。
4. 部署配置来源：平台侧 Worker 路由（仓库内不可见、不可写），仓库内可写的配置入口目前不存在——后续修复需要在仓库内新增 Worker 配置（如 `wrangler.toml` 或 `_worker.js`/`functions/` 路由），或由平台侧调整路由，使静态路径按真实文件伺服。

## 4. 后续实现所需的确切文件路径

修复应只改 Worker 的静态资源伺服，不改任何页面内容。所需写入/新增的仓库路径（均为可写范围）：

- `wrangler.toml`（新增）：定义 Worker 路由，让 `/assets/catalog.js`、`/assets/audio/*.mp3`、`/styles.css`、`/scripts/soundboard.js` 按仓库真实文件伺服并返回正确 Content-Type；其余非静态路由继续回退到 `index.html`。
- 或 `_worker.js` / `functions/**`（新增）：在 Worker fetch 入口里对静态路径直接读取仓库文件并设置 `Content-Type`，其余路径回退 `index.html`。

静态文件本身（只读，无需修改）：
- `assets/catalog.js`
- `assets/audio/*.mp3`
- `styles.css`
- `scripts/soundboard.js`
- `index.html`（回退目标，不修改）

## 5. 实施建议

1. 在仓库内新增 Worker 配置（优先 `wrangler.toml`，其次 `_worker.js` 或 `functions/` 路由）。
2. 路由规则：仅 `/assets/catalog.js`、`/assets/audio/*.mp3`、`/styles.css`、`/scripts/soundboard.js` 按仓库真实文件伺服，并设置正确 Content-Type（js→`application/javascript`，mp3→`audio/mpeg`，css→`text/css`）。
3. 其余路由（如 `/`、`/sounds/<slug>/`、`/categories/<slug>/` 等 SPA 路由）继续回退到 `index.html`。
4. 不修改 `index.html`、`assets/catalog.js`、`assets/audio/*.mp3`、`styles.css`、`scripts/soundboard.js` 的任何内容。
5. 修复后重新部署预览，再按第 6 节清单复测。

## 6. 预览重新部署与复测清单

重新部署预览（平台侧 Worker 部署，不发布上线）后，逐项复测：

- [ ] `GET /assets/catalog.js` 返回 `application/javascript`，响应体包含 `window.SOUNDBOARD_CATALOG`。
- [ ] `GET /assets/audio/<name>.mp3` 返回 `audio/mpeg`，可正常播放。
- [ ] `GET /styles.css` 返回 `text/css`。
- [ ] `GET /scripts/soundboard.js` 返回 `application/javascript`。
- [ ] 首页搜索 `airhorn` 出结果（不再提示「没有找到匹配的声音」）。
- [ ] 首页搜索 `horn` 出结果。
- [ ] 趋势榜区块有内容。
- [ ] 本周新增区块有内容。
- [ ] Discord 分类页正常渲染。
- [ ] 单声音落地页 `/sounds/discord-airhorn/` 正常渲染，试听/下载/分享链接可用。

## 7. 边界声明

本报告只做调查与分析，不包含上线发布、域名检查或付款操作；引用的仓库路径均在基准提交 `1892c41f` 上真实存在或明确标记为平台外部配置（平台侧 Worker 路由为平台外部配置，仓库内不可见）。