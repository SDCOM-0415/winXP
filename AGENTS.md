# winXP 项目守则

本项目是网页版 Windows XP 复刻（winxp.sdcom.top），代码在 CNB 与 GitHub 同步，推 CNB 后自动同步 GitHub 并经 EdgeOne 部署上线。

## 提交与推送

- 每完成一处逻辑改动就 commit 一次，commit message 写清改了什么（如 `fix: 任务管理器图标修复`）。同一功能改两次就提交两次，不要把多处改动攒成一个大 commit。
- commit 后不要立即 push。一个工作批次全部改完、验证通过后，最后统一 push 一次，节省 EdgeOne 构建时间。
- push 到 CNB（`cnb` remote），不要直接推 GitHub；CNB 会自动同步 GitHub 并部署。
- 提交身份：`SDCOM <sdcom@sdcom.top>`。
- hashed 副本与主文件同步修改，改主文件时同步对应的 hashed 副本。

## 缓存版本

- **唯一版本源是 `js/index.js` 的 `self.CURRENT_APP_VERSION`**。整批代码统一推送前仅改这一行升一次 patch；不要每个 commit 都升版本，禁止全仓批量替换、写死资源版本、手改 SW 缓存名或生成带版本号的副本。
- 动态资源使用 `window.CURRENT_APP_VERSION` 组装 `?v=`；静态 HTML 的受管资源放在 `<template>…</template><script>xpAssets()</script>` 内，子页面先引入 `/js/frame.js`。新增静态 ES 模块依赖保留相对路径，并在 `js/index.js` 的 import map 列表登记目标文件。CSS 中需要刷新版本的图片使用入口设置的完整 URL 变量。
- `sw.js` 用 `importScripts("/js/index.js")` 读取同一个版本，保留 `updateViaCache: "none"` 让浏览器能检测到仅入口改变的更新。只清理项目旧静态缓存，禁止借升级清除 IndexedDB、虚拟磁盘或用户设置。
- 提交前验证版本号单一来源、资源版本映射及 Service Worker 行为。缓存逻辑变更时在同一站点用旧版建立缓存及测试文件，切换新版并刷新，核对 BIOS、资源请求、SW 缓存和文件内容；再仅改入口版本重复验证。
- 不改 TinyMCE 内部版本号。
- 纯文档改动不升缓存版本。

## 测试

- 测试文件、测试夹具和测试工具不得提交到 Git。需要验证时在仓库外运行，不要重新添加 `tools/` 目录。
- 改动完成后在浏览器实测验证核心可见元素（桌面图标、开始菜单、窗口标题与图标等）无缺失、无破图，再统一推送。

## 汉化

- 没有汉化的内容全部汉化，UI 文案中文。
- BIOS 保持英文风格；品牌名、专有名词保留原文。
- 汉化只改显示文案，不改内部路径、localStorage/registry 键名等内部标识。

## 还原

- 不要用 PIL 等方式重绘中文“开始”按钮，保留原素材。
- 提示一律用网页内 XP 风格对话框，禁止浏览器原生 `alert`/`confirm`/`prompt`。
- 真实硬件数据（CPU、内存、电池、网络等）读得到才显示，读不到才兜底，不编造型号。
- Service Worker 保持旧版行为：普通 `/sw.js` 注册、cache-first；不要带版本参数注册，不要做版本校验绕缓存。

## 流程

- 重启 = 刷新进 BIOS；bootloader 3 秒倒计时，倒计时结束或按 Enter 立即切启动画面，绝不无限卡在菜单。
- 更新安装流程任何异常都必须能进桌面，加超时兜底，不卡进度。
- 帮助中心不自启，保留手动入口。
- 移动端适配不是强制要求。
