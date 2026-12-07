# Soundboard 首版移动体验与验收复核

## 复核范围

本次静态复核覆盖以下页面类型：

- 首页：`index.html`
- 分类页：`categories/discord/index.html`、`categories/tiktok/index.html`、`categories/streaming/index.html`、`categories/editing/index.html`、`categories/classic-memes/index.html`
- 场景页：`discord/index.html`、`tiktok/index.html`、`streaming/index.html`、`editing/index.html`
- 全部声音落地页：`sounds/*/index.html`
- 法务页：`legal/index.html`
- 联系页：`contact/index.html`

复核内容包含移动端响应式布局、键盘操作结构、浏览器原生播放与 MP3 下载、分享链接复制、页面 title 与 meta description、canonical、robots 与 sitemap 覆盖、素材来源及许可记录、禁用文案和外部 CDN 依赖。

## 可重复校验命令

在仓库根目录执行：

```sh
python3 scripts/validate-catalog.py
python3 scripts/validate-site.py
test -f docs/shipsite/changes/soundboard-review.md
```

判定规则：前两条命令必须以退出码 `0` 结束，文件存在检查也必须以退出码 `0` 结束。任一命令非零退出均表示本轮验收未通过，不应将预览、部署或外部服务状态记为已完成。

目录校验负责检查目录字段、slug、分类、素材文件映射、确定性 MP3 帧以及逐项来源、许可和署名记录。全站校验负责检查页面集合、唯一 title 与 meta description、canonical、首页搜索和趋势区块、分类及场景集合、声音页播放/下载/分享内容、署名信息、robots、sitemap、禁用文案和外部依赖。

## 静态复核结论

- 所有索引页面均引用仓库内共享的 `styles.css`；共享样式包含 `700px` 移动断点、单列声音网格、移动导航、可见焦点、跳转链接和减少动态效果规则。
- 首页包含带标签的站内搜索框、场景入口、趋势榜和本周新增区域；搜索结果支持键盘聚焦。
- 声音落地页使用原生 `audio controls` 播放本地 MP3，并提供带 `download` 属性的 MP3 链接和原生 `button` 分享复制操作。
- 移动端导航采用按钮、`aria-expanded`、`aria-controls` 和 Escape 关闭结构；关闭状态不可聚焦，页面提供“跳到主要内容”链接。
- 每个目录条目均要求包含来源类型、来源 URL、许可类型、许可 URL、署名要求布尔值和署名文本；校验器同时要求这些记录可由署名文档追溯。
- 全站校验器拒绝外部脚本、样式表和音频源，并拒绝竞品名称、绝对化营销措辞以及未经核实的搜索量或流量数字。

## 运行时证据记录方式

仓库运行时或 CI 按上述三条命令执行校验，退出码和标准输出作为本轮可重复证据。命令未执行前，不预先将预览、部署、设备实测或外部剪贴板权限状态记为完成。

## 已知非阻塞限制

- 当前证据来自静态源码与自动化校验，不包含真机浏览器截图或部署后的网络请求记录。
- 分享按钮优先使用安全上下文中的 Clipboard API；不支持时回退到用户手势触发的 `execCommand("copy")`。若浏览器同时禁用两种能力，界面会提示用户手动复制。
- 声音页使用浏览器原生音频控件，实际声音输出仍取决于浏览器、操作系统音频设备和站点响应头环境。
