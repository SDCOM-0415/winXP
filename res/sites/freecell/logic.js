// 空当接龙核心逻辑（纯函数，浏览器与 Node 测试共用）
// 规则：8 列牌阵、4 个空当、4 个基础堆；牌阵按红黑交替降序叠放，
// 基础堆按同花色从 A 升序；一次可搬运的牌数受空当与空列数量限制。
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FreeCellLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var SUITS = ["S", "H", "D", "C"];
  function isRed(card) { return card.suit === "H" || card.suit === "D"; }
  function makeDeck() {
    var deck = [];
    SUITS.forEach(function (s) {
      for (var r = 1; r <= 13; r++) deck.push({ suit: s, rank: r });
    });
    return deck;
  }
  // 带种子的伪随机（同一局号可复现，与原版按局号开局类似）
  function seededRng(seed) {
    var state = (seed >>> 0) || 1;
    return function () {
      state = (state * 1103515245 + 12345) & 0x7fffffff;
      return state / 0x80000000;
    };
  }
  function shuffle(deck, rng) {
    var a = deck.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // 发牌：8 列，前 4 列 7 张、后 4 列 6 张
  function deal(seed) {
    var rng = typeof seed === "number" ? seededRng(seed) : Math.random;
    var deck = shuffle(makeDeck(), rng);
    var columns = [[], [], [], [], [], [], [], []];
    deck.forEach(function (card, i) { columns[i % 8].push(card); });
    return {
      columns: columns,
      freeCells: [null, null, null, null],
      foundations: { S: [], H: [], D: [], C: [] }
    };
  }
  // 能否叠到牌阵列顶：红黑交替、点数小 1；空列可放任意牌
  function canPlaceOnColumn(card, column) {
    if (!column.length) return true;
    var top = column[column.length - 1];
    return isRed(card) !== isRed(top) && card.rank === top.rank - 1;
  }
  // 能否进基础堆：同花色、点数大 1（空堆放 A）
  function canPlaceOnFoundation(card, foundation) {
    if (!foundation.length) return card.rank === 1;
    var top = foundation[foundation.length - 1];
    return card.suit === top.suit && card.rank === top.rank + 1;
  }
  // 一段牌是否构成合法序列（红黑交替降序）
  function isSequence(cards) {
    for (var i = 1; i < cards.length; i++) {
      if (isRed(cards[i]) === isRed(cards[i - 1]) || cards[i].rank !== cards[i - 1].rank - 1) return false;
    }
    return true;
  }
  // 一次最多可搬运张数：(空当数 + 1) × 2^空列数；搬到空列时空列少算一个
  function maxMovable(state, toEmptyColumn) {
    var free = state.freeCells.filter(function (c) { return !c; }).length;
    var empty = state.columns.filter(function (c) { return !c.length; }).length;
    if (toEmptyColumn && empty > 0) empty -= 1;
    return (free + 1) * Math.pow(2, empty);
  }
  // 校验并执行移动。move: {from:{type:'column'|'free', index, count}, to:{type:'column'|'free'|'foundation', index?}}
  // 成功返回新 state（不改原 state），失败返回 null
  function applyMove(state, move) {
    var next = JSON.parse(JSON.stringify(state));
    var cards;
    if (move.from.type === "column") {
      var col = next.columns[move.from.index];
      var count = move.from.count || 1;
      if (count > col.length) return null;
      cards = col.slice(col.length - count);
      if (!isSequence(cards)) return null;
    } else if (move.from.type === "free") {
      var cell = next.freeCells[move.from.index];
      if (!cell) return null;
      cards = [cell];
    } else return null;

    if (move.to.type === "column") {
      if (move.from.type === "column" && move.from.index === move.to.index) return null;
      var dest = next.columns[move.to.index];
      if (!canPlaceOnColumn(cards[0], dest)) return null;
      if (cards.length > maxMovable(state, dest.length === 0)) return null;
    } else if (move.to.type === "free") {
      if (cards.length !== 1 || next.freeCells[move.to.index]) return null;
    } else if (move.to.type === "foundation") {
      if (cards.length !== 1) return null;
      if (!canPlaceOnFoundation(cards[0], next.foundations[cards[0].suit])) return null;
    } else return null;

    if (move.from.type === "column") next.columns[move.from.index].length -= cards.length;
    else next.freeCells[move.from.index] = null;
    if (move.to.type === "column") next.columns[move.to.index] = next.columns[move.to.index].concat(cards);
    else if (move.to.type === "free") next.freeCells[move.to.index] = cards[0];
    else next.foundations[cards[0].suit].push(cards[0]);
    return next;
  }
  function isWin(state) {
    return SUITS.every(function (s) { return state.foundations[s].length === 13; });
  }
  // 安全自动收牌判定：两门异色基础堆都已收到 rank-1 以上时收牌不会卡局
  function isSafeToFoundation(state, card) {
    if (!canPlaceOnFoundation(card, state.foundations[card.suit])) return false;
    if (card.rank <= 2) return true;
    var opposite = isRed(card) ? ["S", "C"] : ["H", "D"];
    return opposite.every(function (s) { return state.foundations[s].length >= card.rank - 1; });
  }
  return {
    SUITS: SUITS, isRed: isRed, makeDeck: makeDeck, seededRng: seededRng,
    shuffle: shuffle, deal: deal, canPlaceOnColumn: canPlaceOnColumn,
    canPlaceOnFoundation: canPlaceOnFoundation, isSequence: isSequence,
    maxMovable: maxMovable, applyMove: applyMove, isWin: isWin,
    isSafeToFoundation: isSafeToFoundation
  };
});
