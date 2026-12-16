# winXP 项目守则

本项目是网页版 Windows XP 复刻（winxp.sdcom.top），代码在 CNB 与 GitHub 同步，推 CNB 后自动同步 GitHub 并经 EdgeOne 部署上线。

## 提交与推送

- 每完成一处逻辑改动就 commit 一次，commit message 写清改了什么（如 `fix: 任务管理器图标修复`）。同一功能改两次就提交两次，不要把多处改动攒成一个大 commit。
- commit 后不要立即 push。一个工作批次全部改完、验证通过后，最后统一 push 一次，节省 EdgeOne 构建时间。
- push 到 CNB（`cnb` remote），不要直接推 GitHub；CNB 会自动同步 GitHub 并部署。
- 提交身份：`SDCOM <sdcom@sdcom.top>`。
- hashed 副本与主文件同步修改，改主文件时同步对应的 hashed 副本。

## 缓存版本

- 统一推送前升一次缓存版本 patch 并全同步（`?v=` 引用、动态加载、import 链、iframe 页面、Service Worker、`CURRENT_APP_VERSION`），不要每个 commit 都升版本。
- 不改 TinyMCE 内部版本号。
- 纯文档改动不升缓存版本。

## 测试

- 本地测试固定端口 8932，在仓库目录起静态服务。
- 优先经北京 https 隧道 https://winxp-testcn.sdcom.top 复测（有 https 安全上下文，和正式站环境一致）；新加坡 http 隧道 http://winxp-test.sdcom.top 备用。
- 不用 playwright/无头浏览器，用真实浏览器经隧道验证；正式域名只确认部署。
- 本地服务与隧道只在修改测试时开启，测完关闭节省资源；不要常驻，不要巡检自动拉起。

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
