# 纸牌（Klondike）

规则引擎、牌桌交互及图形来自 [Stillplay](https://github.com/btahir/stillplay/tree/5b2051477345b165f611253dc61f3a6d9ca75002)（[MIT，Stillplay contributors](../stillplay/LICENSE)）。原始文件为 `cores/solitaire.{c,wasm}`、`src/solitaire-core.js`、`src/solitaire-ui.js` 等。新版沿用原有“纸牌”窗口和退出协议，重新制作了中文菜单、帮助、选项、状态栏与绿色牌桌布局。旧版为 [98.js js-solitaire](https://github.com/1j01/98/tree/master/programs/js-solitaire) 移植。

默认一次翻三张牌，自动翻开露出的底牌。可改为一次翻一张、手动翻牌、自动归位；支持标准计分、拉斯维加斯计分（可累计）和不计分。按 F2 发牌、D 翻牌、H 提示、Ctrl+Z 撤消；双击归位，能自动收牌时按 F。可通过菜单「选择牌局」重玩指定编号。

## 可解牌局与失败判定

「只发保证可解的牌局」默认关闭。开启后，随机发牌按翻牌张数和拉斯维加斯遍数限制，从四个各含 64 局的牌池选择，不会紧接着再发同一局。指定编号和重玩本局不换号。牌池由 `node tools/generate-solitaire-deals.mjs` 离线生成；只有完整操作序列能用现有 WASM 规则重放到四堆归位才可收录。运行时只载入编号，不读取解法夹具。

失败判定在 Web Worker 中搜索，状态去重只合并规则上等价的局面。只有穷尽仍找不到胜利路径才会弹出「游戏失败」，节点或时间用尽不作失败判定。当前局可能在玩家走错后无解，即使开局已有合法解法。

验证：`node --test tools/test-card-games.mjs tools/test-solitaire-deals.mjs tools/test-solitaire-loss.mjs`。

页面纯静态，所有依赖均在站内；正常部署不需要重新编译。需要更新规则时，按上游方式在本目录使用带 wasm-ld 的 Clang：

```sh
clang --target=wasm32 -O2 -nostdlib -fno-builtin -Wl,--no-entry -Wl,--export-all -Wl,--strip-all solitaire.c -o solitaire.wasm
```
