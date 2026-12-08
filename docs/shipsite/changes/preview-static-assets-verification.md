# 预览静态资源复测报告

- 变更：修复预览静态资源伺服（`/assets/catalog.js` 等静态路径被回退到首页 HTML 导致首页搜索失效）
- 复测基准提交：`d86d625d6350c8822416d4f270258088559503ae`（`shipsite/change-chg-2f32bb6f40264ad9b32b-v2`）
- 报告日期：2026-12-06
- 部署范围：仅预览环境；未发布上线、未做域名检查、未付款。

## 1. 仓库侧代码核验（本次执行可直接核验）

### 1.1 Worker 静态路由实现（`_worker.js`）

`fetch` 入口按以下规则分流：

- 精确匹配 `/assets/catalog.js`、`/scripts/soundboard.js`、`/styles.css`，以及前缀 `/assets/audio/` 且后缀 `.mp3` 的路径，判定为受支持静态资源。
- 静态资源直接 `env.ASSETS.fetch(request)` 取仓库真实文件；取不到（`!response.ok`）时返回 404 `Not Found`，不回退 `index.html`。
- 静态响应按扩展名覆写 `Content-Type`：`.js → application/javascript`、`.mp3 → audio/mpeg`、`.css → text/css`。
- 其余路由（`/`、`/categories/<slug>/`、`/sounds/<slug>/` 等 SPA 路由）回退到 `/index.html`（`text/html`）。

结论：Worker 代码满足「静态路径按真实文件伺服并返回正确 Content-Type，非静态路由回退 index.html」的修复契约。

### 1.2 部署配置（`wrangler.toml`）

- `main = "_worker.js"`，Worker 为请求入口。
- `[assets]`：`directory = "."`、`binding = "ASSETS"`、`run_worker_first = true`、`not_found_handling = "none"`。
- `run_worker_first = true` 使 Worker 先于静态资源接管请求，因此 `/assets/catalog.js` 等静态路径会进入 `_worker.js` 的静态分支并按真实文件伺服——平台部署配置可以（且已配置为）使 Worker 接管静态请求，仓库内未发现导致静态路径回退到 `index.html` 的配置错误。

### 1.3 仓库契约测试（`tests/worker-static-routing.test.mjs`）

测试以 mock 的 `ASSETS` 绑定断言：

- 四组受支持静态资源（`/assets/catalog.js`、`/scripts/soundboard.js`、`/styles.css`、`/assets/audio/<首个 .mp3>`）返回 200、正确 Content-Type，响应体与仓库文件一致且不等于 `index.html`，且直接请求原路径（不回退）。
- `/assets/catalog.js` 响应体包含 `window.SOUNDBOARD_CATALOG`。
- 缺失的受支持静态资源返回 404 且不回退 `index.html`。
- `/`、`/categories/discord/`、`/sounds/discord-airhorn/` 等非静态路由回退 `index.html`（`text/html`）。

## 2. 预览重新部署与复测清单

重新部署仅面向预览环境。部署后按下列清单复测（GET/HEAD 检查 + 浏览器验收）：

- [ ] `GET /assets/catalog.js` 返回 `application/javascript`，响应体包含 `window.SOUNDBOARD_CATALOG`
- [ ] `GET`/`HEAD /assets/audio/<name>.mp3` 返回 `audio/mpeg`
- [ ] `GET /styles.css` 返回 `text/css`
- [ ] `GET /scripts/soundboard.js` 返回 `application/javascript`
- [ ] 首页搜索 `airhorn` 出结果（不再提示「没有找到匹配的声音」）
- [ ] 首页搜索 `horn` 出结果
- [ ] 趋势榜区块有内容
- [ ] 本周新增区块有内容
- [ ] Discord 分类页正常渲染
- [ ] `/sounds/discord-airhorn/` 正常渲染，试听/下载/分享链接可用

## 3. 复测结果

- 仓库侧核验：通过（见第 1 节）。修复实现（`_worker.js` 静态分支 + `wrangler.toml` 的 `run_worker_first = true`）已就位，仓库内不存在「平台部署配置无法使 Worker 接管静态请求」的配置错误。
- 预览侧复测：本次任务执行环境中代理没有部署与浏览器工具，无法亲自执行预览部署与浏览器复测，故预览侧各项标记为「未验证」，不声称修复成功。预览部署与 GET/HEAD、浏览器验收由平台运行时在本补丁之后执行并记录，最终以运行时检查结果为准。

## 4. 边界声明

- 部署范围仅预览环境，未发布上线。
- 未做域名检查。
- 未付款。
- 未修改任何页面内容（`index.html`、`assets/catalog.js`、`assets/audio/*.mp3`、`styles.css`、`scripts/soundboard.js` 均未改动）。
