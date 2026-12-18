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

规则和落点回归：`node --test tools/test-card-games.mjs`。
