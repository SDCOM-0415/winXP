/* Adapted from Stillplay FreeCell. See ../stillplay/README.md and LICENSE. */
import { createFreecell } from './freecell-core.js?v=3.3.1';
import { createCardTable } from '../stillplay/card-table.js?v=3.3.1';
import { PATHS, cardName } from '../stillplay/cards.js?v=3.3.1';

const suits = ['梅花', '方块', '红桃', '黑桃'];
const red = card => [1, 2].includes(Math.floor(card / 13));
const buildsOn = (card, below) => card % 13 + 1 === below % 13 && red(card) !== red(below);
const toPile = ref => ({column: 'c', freecell: 'f', foundation: 'h'})[ref.type] + ref.index;
const randomDeal = () => 1 + Math.floor(Math.random() * 1000000);
const validDeal = n => Number.isInteger(n) && n >= 1 && n <= 1000000;
const byId = id => document.getElementById(id);

function makePiles() {
  const piles = [];
  function add(id, label, row, suit) {
    const element = document.createElement('div');
    const target = document.createElement('button');
    target.setAttribute('aria-label', label);
    target.setAttribute('data-ct-target', '');
    if (suit !== undefined) {
      target.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[suit]}" fill="currentColor"/></svg>`;
    }
    element.append(target);
    byId(row ? 'columns' : 'cells').append(element);
    const pile = { id, element, label, row };
    if (row) Object.assign(pile, { fan: 'down', grow: true, faceUpOffset: .26, compress: true });
    piles.push(pile);
  }
  for (let i = 0; i < 4; i++) add('f' + i, `第 ${i + 1} 个空当`, 0);
  for (let i = 0; i < 4; i++) add('h' + i, suits[i] + '基础堆', 0, i);
  for (let i = 0; i < 8; i++) add('c' + i, `第 ${i + 1} 列`, 1);
  return piles;
}

function pileState(state) {
  const piles = {};
  state.freecells.forEach((id, i) => { piles['f' + i] = id === null ? [] : [id]; });
  state.foundations.forEach((rank, i) => {
    piles['h' + i] = Array.from({ length: rank }, (_, r) => i * 13 + r);
  });
  state.columns.forEach((cards, i) => { piles['c' + i] = cards; });
  return piles;
}

export async function start() {
  const requested = Number(new URLSearchParams(location.search).get('deal'));
  const engine = await createFreecell({ deal: validDeal(requested) ? requested : randomDeal() });
  const felt = document.querySelector('main');
  const piles = makePiles();
  const labels = new Map(piles.map(pile => [pile.id, pile.label]));
  const announce = text => { byId('message').textContent = text; };
  let started = Date.now();
  let state = engine.state();
  let board = pileState(state);
  let autoTimer;
  let dealing = false;
  let pendingDeal;

  const table = createCardTable(felt, {
    piles,
    canPick(pile, index) {
      if (dealing || state.status === 'won') return false;
      if (pile[0] === 'f') return true;
      if (pile[0] !== 'c') return false;
      const cards = board[pile];
      for (let i = index + 1; i < cards.length; i++) if (!buildsOn(cards[i], cards[i - 1])) return false;
      return true;
    },
    canDrop: (from, to) => engine.canMove(from.pile, to, from.count),
    drop: (from, to) => move(from.pile, to, from.count),
    activate(pile, index) {
      if (state.status === 'won' || dealing) return;
      if (pile[0] === 'c' && index >= 0) announce('只能一起移动红黑交替、点数递减的牌。');
      else announce(pile[0] === 'h' ? '基础堆按花色从 A 到 K 排列。' : '请先选择要移动的牌。');
    },
    autoMove(pile, index) {
      if (dealing || pile[0] === 'h' || index !== board[pile].length - 1) return false;
      const home = 'h' + Math.floor(board[pile][index] / 13);
      if (engine.canMove(pile, home)) return move(pile, home);
      const free = state.freecells.indexOf(null);
      return pile[0] === 'c' && free >= 0 && move(pile, 'f' + free);
    },
    cardLabel: (id, faceUp, pile) => cardName(id) + '，' + labels.get(pile),
    announce,
    messages: {
      pick: from => `已选${cardName(board[from.pile][from.index])}${from.count > 1 ? '等 ' + from.count + ' 张牌' : ''}，请选择目标位置。`,
      cancel: () => '已取消选择。',
      illegal: () => '不能这样移动。请检查牌序、空当和空列数量。',
    },
  });

  function updateTime() {
    const seconds = Math.floor((Date.now() - started) / 1000);
    byId('time').textContent = `用时 ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function updateInfo() {
    const done = state.foundations.reduce((a, b) => a + b, 0);
    byId('moves').textContent = `步数 ${state.moves}　已收 ${done}/52`;
    byId('deal-number').textContent = `局号 ${state.deal}`;
    document.querySelector('[data-action="undo"]').disabled = !state.moves;
    updateTime();
  }
  async function celebrate(finalState, motion) {
    await motion;
    if (finalState !== state) return;
    await table.cascade({ piles: ['h0', 'h1', 'h2', 'h3'], interval: 150 });
    if (finalState !== state) return; // A new game or undo can interrupt the cascade.
    table.clearCascade();
    const text = `恭喜，你赢了第 ${state.deal} 局！共 ${state.moves} 步，${byId('time').textContent}。`;
    announce(text);
    byId('result').textContent = text;
    showDialog('won');
  }
  function render() {
    state = engine.state();
    board = pileState(state);
    updateInfo();
    const motion = table.sync(board);
    if (state.status === 'won') celebrate(state, motion);
  }
  function move(from, to, count = 1) {
    clearTimeout(autoTimer);
    if (!engine.move(from, to, count)) return false;
    announce(to[0] === 'h' ? '已送入基础堆。' : '双击可将牌送入基础堆或空当。');
    render();
    return true;
  }
  async function deal(number) {
    if (dealing) { pendingDeal = number; return; }
    clearTimeout(autoTimer);
    table.clearCascade();
    table.select(null);
    started = Date.now();
    if (number !== undefined) state = engine.newGame(number);
    board = pileState(state);
    updateInfo();
    announce('拖动或单击移动，双击送入基础堆或空当。');
    const order = [];
    for (let row = 0; row < 7; row++) {
      for (const col of state.columns) if (col[row] !== undefined) order.push(col[row]);
    }
    const from = { x: (felt.clientWidth - piles[0].element.clientWidth) / 2, y: felt.clientHeight + 8 };
    dealing = true;
    try {
      await table.deal(board, { from, order, stagger: 14 });
    } finally {
      dealing = false;
      if (pendingDeal !== undefined) {
        const next = pendingDeal;
        pendingDeal = undefined;
        deal(next);
      }
    }
  }
  function autoFinish() {
    let moved = 0;
    function step() {
      if (engine.autoMove()) {
        moved++;
        announce('正在收牌…');
        render();
        if (state.status !== 'won') autoTimer = setTimeout(step, 160);
      } else announce(moved ? `已收起 ${moved} 张牌。` : '当前没有可以安全收起的牌。');
    }
    step();
  }
  function hint() {
    const suggestion = engine.hint();
    if (!suggestion) return announce('没有可用的移动，请尝试撤消。');
    const from = toPile(suggestion.from);
    const to = toPile(suggestion.to);
    const count = suggestion.count;
    const index = board[from].length - count;
    table.showHint({ pile: from, index, count }, to);
    announce(`试着把${cardName(board[from][index])}${count > 1 ? '这一组牌' : ''}移到${labels.get(to)}。`);
  }

  function showDialog(id) {
    if (id === 'deal') {
      byId('number').value = state.deal;
      byId('error').textContent = '';
    }
    byId(id).showModal();
    if (id === 'deal') byId('number').select();
  }
  function action(name) {
    clearTimeout(autoTimer);
    document.querySelector('dialog[open]')?.close();
    if (name === 'close') return;
    if (name === 'help' || name === 'about' || name === 'deal') return showDialog(name);
    if (name === 'new') return deal(randomDeal());
    if (name === 'restart') return deal(state.deal);
    if (dealing) return;
    table.select(null);
    if (name === 'undo' && engine.undo()) {
      table.clearCascade();
      announce('已撤消上一步。');
      render();
    }
    if (state.status === 'won') return;
    if (name === 'hint') hint();
    if (name === 'auto') autoFinish();
  }

  byId('deal-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = byId('number');
    const number = Number(input.value);
    if (!/^\d+$/.test(input.value.trim()) || !validDeal(number)) {
      byId('error').textContent = '请输入 1 至 1000000 之间的整数。';
      input.select();
      return;
    }
    byId('deal').close();
    deal(number);
  });
  const menus = document.querySelectorAll('details');
  function closeMenus(except) {
    for (const menu of menus) if (menu !== except) menu.open = false;
  }
  document.addEventListener('pointerdown', event => {
    clearTimeout(autoTimer);
    closeMenus(event.target.closest('details'));
  }, true);
  document.addEventListener('click', event => {
    closeMenus(event.target.closest('summary')?.parentElement);
    const button = event.target.closest('[data-action]');
    if (button) action(button.dataset.action);
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented) return;
    const key = event.key.toLowerCase();
    if (document.querySelector('dialog[open]')) {
      if (byId('won').open && (key === 'y' || key === 'n')) action(key === 'y' ? 'new' : 'close');
      return;
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey && (key === 'g' || key === 'h')) {
      event.preventDefault();
      const menu = menus[key === 'g' ? 0 : 1];
      closeMenus(menu);
      menu.open = true;
      menu.querySelector('button').focus();
      return;
    }
    const open = document.querySelector('details[open]');
    if (open && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      const items = [...open.querySelectorAll('button:enabled')];
      const index = items.indexOf(document.activeElement);
      const next = event.key === 'ArrowDown' ? index + 1 : (index <= 0 ? items.length : index) - 1;
      items[next % items.length].focus();
      event.preventDefault();
      return;
    }
    if (open && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const item = [...open.querySelectorAll('button:enabled u')].find(el => el.textContent.toLowerCase() === key);
      if (item) {
        event.preventDefault();
        item.closest('button').click();
        return;
      }
    }
    let name;
    if (key === 'escape') {
      open?.querySelector('summary').focus();
      closeMenus();
      table.select(null);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && key === 'z') name = 'undo';
    else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
      name = { f1: 'help', f2: 'new', h: 'hint' }[key];
    }
    if (name) {
      event.preventDefault();
      closeMenus();
      if (!event.repeat) action(name);
    }
  });
  setInterval(() => { if (state.status !== 'won') updateTime(); }, 1000);
  await deal();
}
