/* 红心大战。逐牌回放和换牌改编自 Stillplay hearts-ui.js，许可见 ../stillplay/LICENSE。 */
import { createHearts } from './hearts-core.js?v=3.3.1';
import { createCardTable } from '../stillplay/card-table.js?v=3.3.1';
import { cardName } from '../stillplay/cards.js?v=3.3.1';

const $ = id => document.getElementById(id);
const opponents = [1, 2, 3];
const names = ['你', '左家', '对家', '右家'];
const seats = ['seat-bottom', 'seat-left', 'seat-top', 'seat-right'].map($);
const chosen = new Set();
const zeros = () => [0, 0, 0, 0];
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const status = text => { $('status').textContent = text; };
const playsOf = state => state.tricks.flatMap(trick => trick.plays).concat(state.trick);
const suit = card => Math.floor(card / 13);
const element = card => $('table').querySelector('[data-card="' + card + '"]');
let engine, state, view, table, epoch = 0, busy = true;

// 状态机可能已经算完几墩，牌桌只显示动画播放到的那一步。电脑手牌一直用匿名牌背。
function piles() {
  const result = { hand: view.hands[0], trick: view.trick.map(play => play.card), drop: [] };
  for (const seat of opponents) {
    result['o' + seat] = view.hands[seat].map(key => ({
      key, card: typeof key === 'number' ? key : 0, faceUp: false,
    }));
  }
  return result;
}

function fan(count, w, h, pile) {
  const vertical = pile.id === 'o1' || pile.id === 'o3';
  const step = pile.id === 'hand' ? Math.min(w * .60, (innerWidth - w - 16) / 12) : w * .16;
  return Array.from({ length: count }, (_, i) => vertical
    ? { x: 0, y: Math.round(i * h * .085) }
    : { x: Math.round((i - (count - 1) / 2) * step), y: 0 });
}

function trickLayout(count, w, h) {
  const offsets = [[0, h * .53], [-w * 1.06, 0], [0, -h * .53], [w * 1.06, 0]];
  return view.trick.map(({ seat }) => ({ x: offsets[seat][0], y: offsets[seat][1] }));
}

function createTable() {
  return createCardTable($('table'), {
    piles: [
      { id: 'hand', element: $('hand'), label: '你的手牌', layout: fan },
      ...opponents.map(seat => ({
        id: 'o' + seat, element: $('o' + seat), label: names[seat], layout: fan, passive: true,
      })),
      { id: 'trick', element: $('trick'), label: '本墩', layout: trickLayout, passive: true },
      { id: 'drop', element: $('drop'), label: '出牌区', passive: true },
    ],
    activateOnTap: true,
    canPick: id => id === 'hand' && !busy && $('dialog').hidden ? 1 : false,
    canDrop: (from, to) => !busy && $('dialog').hidden && (to === 'drop' || to === 'trick')
      && !illegal(view.hands[0][from.index]),
    drop: from => activate(from.pile, from.index),
    activate,
    autoMove: (id, index) => {
      // 传牌时双击只选择一次，不要在第二下又取消选择。
      if (!busy && id === 'hand' && state.phase === 'pass' && chosen.has(view.hands[0][index])) return true;
      return activate(id, index);
    },
    cardLabel: (card, up, id) => up ? cardName(card) : names[Number(id.slice(1))] + '的手牌',
    decorate: (el, { card, pile }) => decorate(el, card, pile === 'hand'),
    messages: { illegal: from => illegal(view.hands[0][from.index]) || '请把牌拖到牌桌中央。' },
    announce: text => status(view.settled
      ? state.winners.map(i => names[i]).join('、') + '获胜！按键或单击可跳过庆祝动画。'
      : text),
  });
}

function decorate(el, card, inHand) {
  const canAct = inHand && !busy;
  const selected = canAct && chosen.has(card);
  el.classList.toggle('selected', selected);
  el.classList.toggle('playable', canAct && (state.phase === 'pass' || state.legal.includes(card)));
  el.classList.toggle('dim', canAct && state.phase === 'play' && !state.legal.includes(card));
  el.setAttribute('aria-pressed', String(selected));
  if (!inHand) el.classList.remove('received');
}

function markTurn(seat) {
  seats.forEach((node, player) => {
    node.querySelector('.name').textContent = names[player] + '（' + view.hands[player].length + ' 张）';
    node.classList.toggle('turn', seat === player);
  });
}

function scoreTable(details) {
  const rows = names.map((name, seat) => {
    const total = view.previous[seat] + view.points[seat];
    return '<tr><td>' + name + '</td>' + (details ? '<td>' + view.previous[seat] + '</td>' : '') +
      '<td>' + view.points[seat] + '</td><td>' + total + '</td></tr>';
  });
  return '<table><thead><tr><th>玩家</th>' + (details ? '<th>此前累计</th>' : '') +
    '<th>本局</th><th>' + (view.settled ? '总分' : '暂计总分') +
    '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
}

function updateScore() {
  $('scoreboard').innerHTML = scoreTable(false);
  if ($('live-score')) $('live-score').innerHTML = scoreTable(true);
}

function controls() {
  const passing = !busy && state.phase === 'pass';
  $('passbar').hidden = !passing;
  if (passing) {
    $('pass-text').textContent = '第 ' + view.round + ' 局：选择 3 张牌传给' + names[state.passTo];
    $('pass-btn').textContent = '传牌（' + chosen.size + '/3）';
    $('pass-btn').disabled = chosen.size !== 3;
  }
  for (const el of $('hand').querySelectorAll('.ct-card')) decorate(el, Number(el.dataset.card), true);
}

function illegal(card) {
  if (state.phase === 'pass') return chosen.size === 3 && !chosen.has(card) ? '请先取消一张已选的牌。' : '';
  if (state.legal.includes(card)) return '';
  if (state.trick.length) {
    const led = suit(state.trick[0].card);
    if (state.cards.some(c => suit(c) === led)) return '必须跟' + ['梅花', '方块', '红心', '黑桃'][led] + '。';
  }
  if (!state.tricksPlayed) return state.trick.length ? '第一墩不能垫分牌。' : '第一墩必须先出梅花 2。';
  return '红心未破，不能领出红心。';
}

function activate(pile, index) {
  if (busy || pile !== 'hand' || index < 0 || !$('dialog').hidden) return false;
  const card = view.hands[0][index];
  if (card === undefined) return false;
  const reason = illegal(card);
  if (reason) {
    status(reason);
    table.shake('hand', index);
    return false;
  }
  if (state.phase === 'pass') {
    if (chosen.has(card)) chosen.delete(card);
    else chosen.add(card);
    controls();
    status(chosen.size === 3 ? '请单击“传牌”交换手牌。' : '已选择 ' + chosen.size + ' 张，单击已选的牌可取消选择。');
    return true;
  }
  const start = state.tricks.length * 4 + state.trick.length;
  if (!engine.play(card)) return false;
  state = engine.state();
  run(wait => animatePlays(start, wait));
  return true;
}

// 新对局可随时中断动画。每次等待结束都检查批次，旧电脑回合不能再改新牌局。
function run(animate) {
  const token = ++epoch;
  busy = true;
  controls();
  async function wait(value) {
    if (typeof value === 'number') {
      if (!table.reducedMotion) await new Promise(resolve => setTimeout(resolve, value));
    } else await value;
    if (token !== epoch) throw new Error('牌局已切换');
  }
  animate(wait).then(() => {
    if (token !== epoch || view.settled) return;
    busy = false;
    controls();
    markTurn(state.phase === 'play' ? 0 : null);
    if (state.phase === 'play') {
      status('第 ' + (state.tricksPlayed + 1) + ' 墩：轮到你' +
        (state.trick.length ? '跟牌' : '领出') + (state.heartsBroken ? '（红心已破）' : '') + '。');
    } else status('单击或拖动 3 张手牌，再单击“传牌”。');
  }).catch(error => {
    if (token === epoch) failure(error);
  });
}

function deal() {
  chosen.clear();
  $('dialog').hidden = true;
  $('menu-new').disabled = $('menu-score').disabled = $('menu-help').disabled = false;
  state = engine.state();
  view = {
    hands: [state.cards.slice(), ...opponents.map(seat => Array.from({ length: 13 }, (_, i) => seat + ':' + i))],
    trick: [], previous: state.scores.slice(), points: zeros(), round: state.handNumber + 1, settled: false,
  };
  table?.destroy();
  table = createTable();
  updateScore();
  markTurn(null);
  status('第 ' + view.round + ' 局：正在发牌…');
  run(async wait => {
    const order = [];
    for (let i = 0; i < 13; i++) for (const seat of [1, 2, 3, 0]) order.push(view.hands[seat][i]);
    await wait(table.deal(piles(), { from: 'trick', order, stagger: 14 }));
    if (state.passDirection === 'hold') {
      status('本局不传牌，梅花 2 先出。');
      await wait(600);
      await animatePlays(0, wait);
    }
  });
}

function pass() {
  if (busy || chosen.size !== 3 || !engine.pass([...chosen])) return;
  const to = state.passTo;
  state = engine.state();
  chosen.clear();
  run(async wait => {
    status('正在交换手牌…');
    // 只把将要收到的三张牌背绑定到真实牌号，另外两家之间交换的牌仍匿名。
    const from = 4 - to;
    const slots = [2, 6, 10];
    slots.forEach((slot, i) => { view.hands[from][slot] = state.received[i]; });
    await wait(table.sync(piles(), { animate: false }));
    const outgoing = [state.passed, ...opponents.map(seat => slots.map(i => view.hands[seat][i]))];
    for (const seat of opponents) {
      view.hands[seat] = view.hands[seat].filter((_, i) => !slots.includes(i))
        .concat(outgoing[(seat + 4 - to) % 4]);
    }
    view.hands[0] = state.cards.slice();
    await wait(table.sync(piles(), { duration: 390 }));
    for (const card of state.received) element(card)?.classList.add('received');
    status(names[from] + '传来：' + state.received.map(cardName).join('、') + '。');
    await wait(720);
    $('hand').querySelectorAll('.received').forEach(el => el.classList.remove('received'));
    await animatePlays(0, wait);
  });
}

async function animatePlays(start, wait) {
  const plays = playsOf(state);
  for (let i = start; i < plays.length; i++) {
    const { seat, card } = plays[i];
    const hand = view.hands[seat];
    if (i % 4 === 0) status('第 ' + (i / 4 + 1) + ' 墩：' + names[seat] + '领出。');
    if (seat !== 0) {
      markTurn(seat);
      await wait(135);
      if (!hand.includes(card)) {
        hand[hand.findIndex(key => typeof key === 'string')] = card;
        await wait(table.sync(piles(), { animate: false }));
      }
    }
    hand.splice(hand.indexOf(card), 1);
    view.trick.push(plays[i]);
    markTurn(seat);
    await wait(table.sync(piles(), { duration: 250 }));
    if (i % 4 === 3) await takeTrick(Math.floor(i / 4), wait);
  }
  if (state.phase === 'handOver' || state.phase === 'gameOver') await finishHand(wait);
}

async function takeTrick(index, wait) {
  const { winner, points, plays } = state.tricks[index];
  markTurn(winner);
  element(plays.find(play => play.seat === winner).card).classList.add('winner');
  status('第 ' + (index + 1) + ' 墩：' + names[winner] + '获胜' + (points ? '，吃 ' + points + ' 分' : '') + '。');
  view.points[winner] += points;
  updateScore();
  await wait(780);
  if (!table.reducedMotion) {
    const target = seats[winner].querySelector('.name').getBoundingClientRect();
    await wait(Promise.all(plays.map(({ card }, i) => {
      const el = element(card);
      const start = el.getBoundingClientRect();
      const x = target.left + target.width / 2 - start.left - start.width / 2;
      const y = target.top + target.height / 2 - start.top - start.height / 2;
      const base = el.style.transform;
      return el.animate([
        { transform: base, opacity: 1 },
        { transform: base + ' translate(' + x + 'px,' + y + 'px) scale(.55)', opacity: 0 },
      ], { duration: 320, delay: 20 * i, easing: 'ease-in', fill: 'forwards' }).finished;
    })));
  }
  view.trick = [];
  await wait(table.sync(piles(), { animate: false }));
}

async function finishHand(wait) {
  view.settled = true;
  view.points = state.lastHand.points;
  updateScore();
  markTurn(null);
  $('menu-score').disabled = $('menu-help').disabled = true;
  const ending = state.phase === 'gameOver';
  const moon = state.lastHand.moon;
  const winners = state.winners.map(i => names[i]).join('、');
  if (ending && !table.reducedMotion) {
    // 从获胜者处发出四张 A，点按即可跳过庆祝。
    const winner = state.winners[0];
    const id = winner === 0 ? 'hand' : 'o' + winner;
    await wait(table.sync({ ...piles(), [id]: [0, 13, 26, 39] }, { animate: false }));
    await wait(table.cascade({ piles: [id], interval: 155 }));
    await wait(table.sync(piles(), { animate: false }));
  }
  const title = ending ? '对局结束' : '第 ' + view.round + ' 局结束';
  status(title + (ending ? '：' + winners + '获胜！' : '。'));
  showDialog(title, (moon === null ? '' : names[moon] + '全收，其余三家各加 26 分！<br>') +
    scoreTable(true) + (ending ? '<b>' + winners + '获胜！</b>' : ''),
    ending ? '再来一局' : '下一局', ending ? newGame : () => { if (engine.nextHand()) deal(); });
}

function closeMenus() {
  document.querySelectorAll('#menubar details[open]').forEach(menu => { menu.open = false; });
}
function showDialog(title, html, label = '确定', action = null) {
  closeMenus();
  $('title').textContent = title;
  $('dialog').querySelector('.body').innerHTML = html;
  $('accept').textContent = label;
  $('accept').onclick = () => {
    $('dialog').hidden = true;
    if (action) action();
    else table?.focusPile('hand');
  };
  $('dialog').hidden = false;
  $('accept').focus();
}
function newGame() {
  engine.newGame({ seed: seed() });
  deal();
}
function failure(error) {
  console.error(error);
  showDialog('红心大战', '无法加载或继续本局游戏。请重新加载牌桌。', '重新加载', () => location.reload());
}
$('menu-new').onclick = newGame;
$('pass-btn').onclick = pass;
$('menu-score').onclick = () => showDialog('记分板',
  '<div id="live-score">' + scoreTable(true) + '</div>每墩更新，全收在局末结算。总分低者胜。');
$('menu-help').onclick = () => showDialog('游戏规则',
  '每家 13 张，逐局向左家、右家、对家传 3 张，第四局不传牌。<br>' +
  '梅花 2 先出，有领出花色必须跟牌。第一墩尽量不垫分牌。<br>' +
  '红心未破时，除非手里只有红心，否则不能领出红心。<br>' +
  '红心每张 1 分，黑桃 Q 为 13 分。全收则其余三家各加 26 分。<br>' +
  '有人总分达到 100 时结算，最低分者胜。<br>' +
  '单击或拖到中央出牌，也可用左右方向键选牌、回车出牌。');
document.addEventListener('pointerdown', event => {
  for (const menu of document.querySelectorAll('#menubar details[open]')) {
    if (!menu.contains(event.target)) menu.open = false;
  }
}, true);
$('menubar').addEventListener('click', event => {
  if (event.target.closest('button')) closeMenus();
});
document.addEventListener('keydown', event => {
  if (!$('dialog').hidden) {
    if (event.key === 'Tab') { event.preventDefault(); $('accept').focus(); }
    if (event.key === 'Escape' && $('accept').textContent === '确定') {
      event.preventDefault();
      $('accept').click();
    }
    return;
  }
  if (event.key === 'Escape') closeMenus();
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  const menu = { F1: 'menu-help', F2: 'menu-new', F4: 'menu-score' }[event.key];
  if (menu) {
    event.preventDefault();
    $(menu).click();
  }
  const card = event.target.closest('#hand .ct-card');
  if (!card || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const index = Number(card.dataset.index);
  const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: view.hands[0].length - 1 };
  element(view.hands[0][next[event.key]])?.focus({ preventScroll: true });
}, true);

createHearts({ seed: seed() }).then(game => {
  engine = game;
  deal();
}).catch(failure);
