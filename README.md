# WinXP

Web 版 Windows XP 桌面复刻，部署于 https://winxp.sdcom.top

当前版本基于 Reborn XP（作者 Quenq，https://quenq.com/apps/reborn-xp），经作者许可使用，在此致谢。界面已做中文化，移除了应用商店。

旧 React 版保存在 `react-legacy` 分支。

## 本地运行

纯静态站，任意静态服务器伺服根目录即可：

```bash
python3 -m http.server 8932
```

## 纸牌游戏

纸牌、空当接龙、蜘蛛纸牌、红心大战移植自 [Stillplay](https://github.com/btahir/stillplay)（MIT）。本项目保留中文 XP 窗口和各自的游戏菜单，静态分发规则的 C 源码与 WASM，不需要额外构建。详见 [上游版本与许可](res/sites/stillplay/README.md)。

## MSN 真人账号

注册时，用户名为 5 至 32 位英文字母或数字，也可在首位之后使用点、下划线和短横线，不区分大小写。昵称（显示名称）去掉首尾空白后须为 5 至 32 个字符，不得包含控制字符。密码为 8 至 128 位，首尾空格计入密码。昵称和密码均按 Unicode 码点计数。

新限制仅在注册、修改昵称或设置新密码时生效。旧用户名仍可登录和添加好友；只换头像无需改昵称。规则更新不会使已有会话失效。主动改密后仍须重新登录。本地机器人不受这些规则限制。
