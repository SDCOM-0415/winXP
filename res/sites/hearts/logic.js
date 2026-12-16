// 红心大战核心逻辑（纯函数，浏览器与 Node 测试共用）
// 规则：四人各 13 张，梅花 2 先出，必须跟花色；红心每张 1 分、黑桃 Q 13 分，
// 分低者胜；有人一局吃满 26 分（全收）则其余三家各加 26 分；总分有人达到 100 时对局结束。
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.HeartsLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var SUITS = ["S", "H", "D", "C"]; // 黑桃 红心 方块 梅花
  function makeDeck() {
    var deck = [];
    SUITS.forEach(function (s) {
      for (var r = 2; r <= 14; r++) deck.push({ suit: s, rank: r });
    });
    return deck;
  }
  function shuffle(deck, rng) {
    rng = rng || Math.random;
    var a = deck.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sortHand(hand) {
    var order = { C: 0, D: 1, S: 2, H: 3 };
    return hand.slice().sort(function (a, b) {
      return order[a.suit] - order[b.suit] || a.rank - b.rank;
    });
  }
  // 发牌：返回 4 手牌（每手 13 张，已排序）
  function deal(rng) {
    var deck = shuffle(makeDeck(), rng);
    var hands = [[], [], [], []];
    deck.forEach(function (card, i) { hands[i % 4].push(card); });
    return hands.map(sortHand);
  }
  function isPoint(card) {
    return card.suit === "H" || (card.suit === "S" && card.rank === 12);
  }
  function cardPoints(card) {
    if (card.suit === "H") return 1;
    if (card.suit === "S" && card.rank === 12) return 13;
    return 0;
  }
  function trickPoints(trick) {
    return trick.reduce(function (sum, play) { return sum + cardPoints(play.card); }, 0);
  }
  // 一墩的赢家下标（trick: [{player, card}]，第一张为领出花色）
  function trickWinner(trick) {
    var leadSuit = trick[0].card.suit;
    var best = trick[0];
    trick.forEach(function (play) {
      if (play.card.suit === leadSuit && play.card.rank > best.card.rank) best = play;
    });
    return best.player;
  }
  // 合法出牌：hand 手牌，trick 当前墩，opts {firstTrick, heartsBroken}
  function legalMoves(hand, trick, opts) {
    opts = opts || {};
    if (!trick || trick.length === 0) {
      // 领出：第一墩必须出梅花 2（若在手中）
      var twoClubs = hand.filter(function (c) { return c.suit === "C" && c.rank === 2; });
      if (opts.firstTrick && twoClubs.length) return twoClubs;
      if (!opts.heartsBroken) {
        var nonHearts = hand.filter(function (c) { return c.suit !== "H"; });
        if (nonHearts.length) return nonHearts;
      }
      return hand.slice();
    }
    var leadSuit = trick[0].card.suit;
    var follow = hand.filter(function (c) { return c.suit === leadSuit; });
    if (follow.length) return follow;
    // 无该花色可垫牌；第一墩有非分牌时不得垫分牌
    if (opts.firstTrick) {
      var safe = hand.filter(function (c) { return !isPoint(c); });
      if (safe.length) return safe;
    }
    return hand.slice();
  }
  // 一局计分：taken 为四家吃到的牌数组；全收（26 分）时其余三家各 +26
  function scoreRound(taken) {
    var raw = taken.map(function (cards) {
      return cards.reduce(function (s, c) { return s + cardPoints(c); }, 0);
    });
    var moon = raw.indexOf(26);
    if (moon >= 0) return raw.map(function (_, i) { return i === moon ? 0 : 26; });
    return raw;
  }
  // 对局是否结束：有人总分 >= 100；返回赢家下标（总分最低），未结束返回 -1
  function matchWinner(totals) {
    if (!totals.some(function (t) { return t >= 100; })) return -1;
    var best = 0;
    totals.forEach(function (t, i) { if (t < totals[best]) best = i; });
    return best;
  }
  // AI 选传牌：优先传黑桃 Q/A/K，其次高红心与短门高牌
  function aiChoosePass(hand) {
    var scored = hand.map(function (c) {
      var suitCount = hand.filter(function (x) { return x.suit === c.suit; }).length;
      var score = c.rank;
      if (c.suit === "S" && c.rank === 12) score += 100;
      else if (c.suit === "S" && c.rank > 12) score += 60;
      if (c.suit === "H") score += 20;
      if (suitCount <= 2) score += 15; // 做缺门
      return { card: c, score: score };
    }).sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 3).map(function (x) { return x.card; });
  }
  // AI 出牌（简单启发式）：跟花色时尽量不赢带分的墩；垫牌优先黑桃 Q 与高红心
  function aiChoosePlay(hand, trick, opts) {
    var legal = legalMoves(hand, trick, opts);
    var byRank = legal.slice().sort(function (a, b) { return a.rank - b.rank; });
    if (!trick || trick.length === 0) {
      // 领出：出最小的非红心牌；手中有黑桃 A/K 且 Q 未出时避免领黑桃
      var safe = byRank.filter(function (c) { return !(c.suit === "S" && c.rank > 12); });
      return (safe.length ? safe : byRank)[0];
    }
    var leadSuit = trick[0].card.suit;
    var following = legal[0].suit === leadSuit && hand.some(function (c) { return c.suit === leadSuit; });
    if (following) {
      var currentBest = Math.max.apply(null, trick.filter(function (p) { return p.card.suit === leadSuit; }).map(function (p) { return p.card.rank; }));
      var queenRisk = leadSuit === "S" && trick.some(function (p) { return p.card.suit === "S" && p.card.rank === 12; });
      var under = byRank.filter(function (c) { return c.rank < currentBest; });
      // 墩里有分、或黑桃 Q 在墩里、或自己握黑桃 A/K 而 Q 未出：尽量垫在赢家之下
      var holdHighSpade = leadSuit === "S" && legal.some(function (c) { return c.rank > 12; });
      if ((trickPoints(trick) > 0 || queenRisk || holdHighSpade) && under.length) return under[under.length - 1];
      if (trick.length === 3 && trickPoints(trick) === 0) return byRank[byRank.length - 1]; // 最后一手无分可大
      return byRank[0];
    }
    // 垫牌：黑桃 Q > 黑桃 A/K > 高红心 > 最高牌
    var priority = function (c) {
      if (c.suit === "S" && c.rank === 12) return 100;
      if (c.suit === "S" && c.rank > 12) return 90 + c.rank;
      if (c.suit === "H") return 50 + c.rank;
      return c.rank;
    };
    return legal.slice().sort(function (a, b) { return priority(b) - priority(a); })[0];
  }
  return {
    SUITS: SUITS, makeDeck: makeDeck, shuffle: shuffle, sortHand: sortHand,
    deal: deal, isPoint: isPoint, cardPoints: cardPoints, trickPoints: trickPoints,
    trickWinner: trickWinner, legalMoves: legalMoves, scoreRound: scoreRound,
    matchWinner: matchWinner, aiChoosePass: aiChoosePass, aiChoosePlay: aiChoosePlay
  };
});
