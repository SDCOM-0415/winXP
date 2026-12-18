# 纸牌（Klondike）

规则引擎、牌桌交互及图形来自 [Stillplay](https://github.com/btahir/stillplay/tree/5b2051477345b165f611253dc61f3a6d9ca75002)（[MIT，Stillplay contributors](../stillplay/LICENSE)）。原始文件为 `cores/solitaire.{c,wasm}`、`src/solitaire-core.js`、`src/solitaire-ui.js` 等。新版沿用原有“纸牌”窗口和退出协议，重新制作了中文菜单、帮助、选项、状态栏与绿色牌桌布局。旧版为 [98.js js-solitaire](https://github.com/1j01/98/tree/master/programs/js-solitaire) 移植。

默认一次翻三张牌，自动翻开露出的底牌。可改为一次翻一张、手动翻牌、自动归位；支持标准计分、拉斯维加斯计分（可累计）和不计分。按 F2 发牌、D 翻牌、H 提示、Ctrl+Z 撤消；双击归位，能自动收牌时按 F。可通过菜单「选择牌局」重玩指定编号。

页面纯静态，所有依赖均在站内；正常部署不需要重新编译。需要更新规则时，按上游方式在本目录使用带 wasm-ld 的 Clang：

```sh
clang --target=wasm32 -O2 -nostdlib -fno-builtin -Wl,--no-entry -Wl,--export-all -Wl,--strip-all solitaire.c -o solitaire.wasm
```
