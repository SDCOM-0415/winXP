# 红心大战

本目录的 `hearts.c`、`hearts.wasm` 和 `hearts-core.js` 来自 [Stillplay 5b20514](https://github.com/btahir/stillplay/tree/5b2051477345b165f611253dc61f3a6d9ca75002)，保留上游预编译模块及相应源码；仅调整 JS 适配器的同源模块路径与缓存参数。版权和 MIT 许可见 [../stillplay/LICENSE](../stillplay/LICENSE)。部署仍为纯静态，无需构建。

`hearts.js` 按上游 `src/hearts-ui.js` 的逐牌回放方式接入共享牌桌，保留本项目的中文窗口、逐墩记分、传牌方向、全收和 100 分结算。引擎会一次算出多张电脑出牌，界面只在对应牌墩出完后写入可见分数，不提前显示后续牌或重复计分。传牌时单击选择或拖至桌面中央，出牌时可直接单击、拖放或按回车。双击按出一张牌处理，不改变跟牌规则。
