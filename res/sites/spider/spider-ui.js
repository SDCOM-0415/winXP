/**
 * 蜘蛛纸牌。规则、发牌、收牌与回弹改编自 Stillplay。
 * 许可证与来源：../stillplay/LICENSE、../stillplay/README.md。
 * t0…t9 为牌列，s 为牌叠，r0…r7 存放已完成的同花顺。
 */
import { createSpider } from './spider-core.js?v=3.3.1';
import { createCardTable } from '../stillplay/card-table.js?v=3.3.1';
import { cardSvg, cardName, suitSvg, RANKS } from '../stillplay/cards.js?v=3.3.1';

const SUIT_WORDS = { 1: '初级（一种花色）', 2: '中级（两种花色）', 4: '高级（四种花色）' };
const SETTINGS_KEY = 'stillplay-spider-options';
const COLUMNS = Array.from({ length: 10 }, (_, i) => `t${i}`);
const RUN_PILES = Array.from({ length: 8 }, (_, i) => `r${i}`);
const SUIT_CHOICES = [1, 2, 4];
const validDeal = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const rankOf = (card) => card % 13;
const suitOf = (card) => Math.floor(card / 13);

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
}
function loadSettings() {
  const saved = readJSON(SETTINGS_KEY, {});
  return { suits: SUIT_CHOICES.includes(saved.suits) ? saved.suits : 1 };
}
function randomDeal() {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % 1000000 + 1;
}
/*
 * Card faces. Each face carries two drawings: the shared full face, and a
 * compact face with a big rank and suit in the top band for very narrow
 * tables. CSS picks one; the compact one is hidden by an attribute so the
 * win cascade (which draws the SVG without our CSS) always shows the full face.
 */
function compactFace(card) {
  const suit = suitOf(card);
  const rank = RANKS[rankOf(card)];
  return '<g class="sp-face-compact" display="none">'
    + '<rect x=".6" y=".6" width="68.8" height="96.8" rx="3" fill="#fffefa" stroke="#6b6c63" stroke-width="1.6"/>'
    + `<text x="4" y="29" font-family="Arial,Helvetica,sans-serif" font-size="${rank === '10' ? 27 : 32}" font-weight="bold" letter-spacing="${rank === '10' ? -3 : 0}" fill="currentColor">${rank}</text>`
    + suitSvg(suit, 44, 6, 22)
    + suitSvg(suit, 17, 46, 36)
    + '</g>';
}
function faceSvg(card) {
  const full = cardSvg(card);
  const open = full.indexOf('>') + 1;
  const close = full.lastIndexOf('</svg>');
  return `${full.slice(0, open)}<g class="sp-face-full">${full.slice(open, close)}</g>${compactFace(card)}</svg>`;
}

const pileLabel = id => id === 's' ? '待发牌叠' : id[0] === 'r' ? `第 ${Number(id[1]) + 1} 组` : `第 ${Number(id.slice(1)) + 1} 列`;

export async function mountSpider() {
  const settings = loadSettings();
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('deal'));
  const engine = await createSpider({ seed: validDeal(seed) ? seed : randomDeal(), suits: settings.suits });
  let ticket = 0; // bumps on every action so a slow two-step animation never syncs a stale state
  let faces = new Map(); // uid → face id 0–51, fixed for a deal
  let runs = []; // completed runs, in order: { suit, uids (king first), column }
  let shown = new Map(); // uid → faceUp, as last drawn
  let needsCardTimer = 0;
  let opening = null;

  const host = document.body;
  const $ = selector => host.querySelector(selector);
  const felt = $('.sp-felt');
  const tableau = $('.sp-tableau');
  tableau.innerHTML = COLUMNS.map(id =>
    `<div class="sp-pile sp-column" data-pile-id="${id}"><button class="sp-slot" data-ct-target aria-label="${pileLabel(id)}，空列"></button></div>`
  ).join('');
  $('.sp-done-area').insertAdjacentHTML('beforeend', RUN_PILES.map((id, i) =>
    `<div class="sp-pile sp-done" data-pile-id="${id}" style="--sp-run:${i}"></div>`
  ).join(''));
  const compact = () => host.clientWidth <= 520;
  function announce(text) { $('.sp-message').textContent = text; }

  /*
   * Column fanning. Face-down cards squeeze first, then face-up cards, so a
   * long column always ends above the stock row and nothing leaves the window.
   * Returns pixel gaps (always ≥ 1, which card-table reads as pixels).
   */
  function columnGaps(pile) {
    const h = pile.cardH;
    const entries = pile.entries;
    const covered = entries.slice(0, -1);
    const downGaps = covered.filter((entry) => !entry.faceUp).length;
    const upGaps = covered.length - downGaps;
    const bottom = tableau.getBoundingClientRect().bottom;
    const memo = `${entries.length}:${downGaps}:${pile.oy}:${h}:${bottom}`;
    if (pile.spiderGaps?.memo === memo) return pile.spiderGaps;
    let down = Math.max(3, h * 0.1);
    let up = h * (compact() ? 0.34 : 0.27);
    const available = bottom - pile.oy - h;
    const need = () => downGaps * down + upGaps * up;
    if (need() > available && downGaps) down = Math.max(Math.min(down, Math.max(2, h * 0.035)), (available - upGaps * up) / downGaps);
    if (need() > available && upGaps) up = (available - downGaps * down) / upGaps;
    if (need() > available && downGaps) down = Math.max(0, available - upGaps * up) / downGaps;
    pile.spiderGaps = { memo, down: Math.max(1, down), up: Math.max(1, up) };
    return pile.spiderGaps;
  }
  // The stock: one back per deal left, stepping left from the corner. The next deal is on top, at the right.
  function stockLayout(count, width) {
    const groups = Math.ceil(count / 10);
    const step = width * 0.2;
    return Array.from({ length: count }, (_, index) => ({ x: -(groups - 1 - Math.floor(index / 10)) * step, y: 0 }));
  }

  const pileElement = (id) => host.querySelector(`[data-pile-id="${id}"]`);
  const table = createCardTable(felt, {
    cardClass: 'sp-card',
    renderFace: faceSvg,
    piles: [
      ...COLUMNS.map((id) => ({
        id, element: pileElement(id), row: 0, label: pileLabel(id), fan: 'down',
        faceDownOffset: (height, pile) => columnGaps(pile).down,
        faceUpOffset: (height, pile) => columnGaps(pile).up,
      })),
      { id: 's', element: pileElement('s'), row: 1, label: pileLabel('s'), layout: stockLayout },
      ...RUN_PILES.map((id) => ({ id, element: pileElement(id), row: 1, label: pileLabel(id), passive: true })),
    ],
    canPick(pile, index) {
      if (pile[0] !== 't') return false;
      const column = engine.state().columns[Number(pile.slice(1))];
      return column[index]?.faceUp && index >= column.length - engine.movableCount(Number(pile.slice(1)));
    },
    canDrop: (from, to) => from.pile[0] === 't' && to[0] === 't' && engine.canMove(Number(from.pile.slice(1)), Number(to.slice(1)), from.count),
    drop: (from, to) => performMove(Number(from.pile.slice(1)), Number(to.slice(1)), from.count),
    activate(pile, index) {
      if (pile === 's') { action('deal-row'); return; }
      if (pile[0] === 'r') announce(`已收齐 ${runs.length} 组。`);
      else if (index < 0) announce('任何单张牌或同花顺都可以移到空列。');
      else if (!engine.state().columns[Number(pile.slice(1))][index]?.faceUp) announce('移走压在上面的牌即可翻开这张牌。');
      else announce('只有同花顺才能一起移动。');
    },
    autoMove(pile, index) {
      if (pile[0] !== 't') return false;
      const from = Number(pile.slice(1));
      const column = engine.state().columns[from];
      const count = column.length - index;
      if (!column[index]?.faceUp || count > engine.movableCount(from)) return false;
      const to = bestTarget(from, count);
      return to === null ? false : performMove(from, to, count);
    },
    cardLabel(card, faceUp, pile, index) {

      if (pile === 's') return '发下一行牌';
      if (pile[0] === 'r') return `已完成的${pileLabel(pile)}`;
      return `${pileLabel(pile)}，第 ${index + 1} 张，${faceUp ? cardName(card) : '牌背'}`;
    },
    announce,
    messages: {
      pick: from => `已选中${cardName(faceAt(from.pile, from.index))}${from.count > 1 ? '等 ' + from.count + ' 张牌' : ''}，请指定目标列。`,
      cancel: () => '已取消选择。',
      illegal: (from, to) => {
        if (!to) return '不能移到这里，已放回原位。';
        const card = faceAt(from.pile, from.index);
        if (rankOf(card) === 12) return 'K 只能移到空列。';
        return `${cardName(card)} 只能放在 ${RANKS[rankOf(card) + 1]} 上或移到空列。`;
      },
    },
  });

  function faceAt(pile, index) {
    if (pile[0] !== 't') return null;
    const entry = engine.state().columns[Number(pile.slice(1))][index];
    return entry ? faces.get(entry.uid) : null;
  }
  /** Where a double-click sends a run: onto its own suit, then any higher card, then an empty column. */
  function bestTarget(from, count) {
    const state = engine.state();
    const lead = faces.get(state.columns[from][state.columns[from].length - count].uid);
    let best = null, bestScore = -1;
    state.columns.forEach((column, to) => {
      if (to === from || !engine.canMove(from, to, count)) return;
      const top = column.at(-1);
      const score = !top ? 1 : suitOf(faces.get(top.uid)) === suitOf(lead) ? 3 : 2;
      if (score > bestScore) { best = to; bestScore = score; }
    });
    return best;
  }

  /* ── state → piles ─────────────────────────────────────────────────────── */
  function readFaces(source) {
    const full = source.state({ reveal: true });
    const map = new Map();
    for (const column of full.columns) for (const entry of column) map.set(entry.uid, entry.card);
    for (const entry of full.stockCards) map.set(entry.uid, entry.card);
    return map;
  }
  function stockUids() { return engine.state({ reveal: true }).stockCards.map((entry) => entry.uid); }

  /**
   * Keeps `runs` in step with the core. Cards that are on neither the table
   * nor the stock have left in a run. New ones are grouped by the column the
   * run finished on, so the run can be shown there before it flies home.
   */
  function updateRuns(state, { kind = null, change = null, before = null } = {}) {
    const present = new Set(stockUids());
    for (const column of state.columns) for (const entry of column) present.add(entry.uid);
    const missing = new Set([...faces.keys()].filter((uid) => !present.has(uid)));
    runs = runs.filter((run) => run.uids.every((uid) => missing.has(uid)));
    const assigned = new Set(runs.flatMap((run) => run.uids));
    const fresh = [...missing].filter((uid) => !assigned.has(uid));
    if (!fresh.length) return [];
    const columns = change?.completed ?? [];
    const groups = new Map(columns.map((column) => [column, []]));
    const loose = [];
    for (const uid of fresh) {
      let column = null;
      if (kind === 'move' && columns.length === 1) column = columns[0];
      else if (kind === 'deal' && before) column = before.column.get(uid) ?? before.dealtTo.get(uid) ?? null;
      if (groups.has(column)) groups.get(column).push(uid); else loose.push(uid);
    }
    const made = [];
    for (const [column, uids] of groups) if (uids.length === 13) made.push({ column, uids });
    else loose.push(...uids);
    // Anything left (a loaded replay, an unusual layout): one card of each rank per suit.
    const bySuit = new Map();
    for (const uid of loose) {
      const suit = suitOf(faces.get(uid));
      if (!bySuit.has(suit)) bySuit.set(suit, []);
      bySuit.get(suit).push(uid);
    }
    for (const uids of bySuit.values()) {
      while (uids.length >= 13) {
        const run = [];
        for (let rank = 12; rank >= 0; rank--) {
          const at = uids.findIndex((uid) => rankOf(faces.get(uid)) === rank);
          if (at >= 0) run.push(...uids.splice(at, 1));
        }
        made.push({ column: null, uids: run });
      }
    }
    for (const run of made) {
      run.uids.sort((a, b) => rankOf(faces.get(b)) - rankOf(faces.get(a)));
      run.suit = suitOf(faces.get(run.uids[0]));
    }
    // Keep the core's order of completion.
    const ordered = [];
    for (const suit of state.completed.slice(runs.length)) {
      const at = made.findIndex((run) => run.suit === suit);
      if (at >= 0) ordered.push(...made.splice(at, 1));
    }
    ordered.push(...made);
    runs.push(...ordered);
    return ordered;
  }

  /** Card-table piles for a state. `hold` keeps fresh runs on their columns for one beat. */
  function piles(state, hold = []) {
    const result = {};
    state.columns.forEach((column, i) => {
      result[`t${i}`] = column.map((entry) => ({ key: entry.uid, card: entry.faceUp ? faces.get(entry.uid) : null, faceUp: entry.faceUp }));
    });
    for (const run of hold) {
      const column = result[`t${run.column}`];
      const under = column.at(-1);
      if (under && shown.get(under.key) === false) { under.faceUp = false; under.card = null; }
      column.push(...run.uids.map((uid) => ({ key: uid, card: faces.get(uid), faceUp: true })));
    }
    result.s = stockUids().map((uid) => ({ key: uid, card: null, faceUp: false }));
    RUN_PILES.forEach((id, i) => {
      const run = runs[i];
      result[id] = run && !hold.includes(run) ? run.uids.slice().reverse().map((uid) => ({ key: uid, card: faces.get(uid), faceUp: true })) : [];
    });
    return result;
  }
  function remember(view) {
    shown = new Map();
    for (const list of Object.values(view)) for (const item of list) shown.set(item.key, item.faceUp);
    return view;
  }
  const draw = (view, options = {}) => table.sync(remember(view), options);
  const dealOut = (view, options) => table.deal(remember(view), options);
  function snapshotBefore() {
    const state = engine.state();
    const column = new Map();
    state.columns.forEach((list, i) => list.forEach((entry) => column.set(entry.uid, i)));
    const stock = stockUids();
    const dealtTo = new Map();
    for (let i = 0; i < 10 && i < stock.length; i++) dealtTo.set(stock[stock.length - 1 - i], i);
    return { column, dealtTo, stock };
  }

  /* ── chrome ────────────────────────────────────────────────────────────── */
  function renderChrome(state = engine.state()) {
    $('.sp-mode').textContent = SUIT_WORDS[state.suits];
    $('[data-action="undo"]').disabled = !state.canUndo;
    $('[data-action="deal-row"]').disabled = !state.stock;
    $('[data-action="hint"]').disabled = state.status === 'won';
    $('.sp-status-progress').textContent = `已收齐：${state.completed.length}/8　剩余：${state.dealsLeft} 行`;
    $('.sp-status-score').textContent = `得分：${state.score}`;
    $('.sp-status-moves').textContent = `步数：${state.moves}`;
    $('.sp-done-area').setAttribute('aria-label', `已收齐 ${state.completed.length} 组`);
    $('.sp-done-area').classList.toggle('sp-done-some', state.completed.length > 0);
  }

  function performMove(from, to, count) {
    const before = snapshotBefore();
    if (!engine.move(from, to, count)) return false;
    announce(`已将 ${count} 张牌从第 ${from + 1} 列移到第 ${to + 1} 列。`);
    after('move', before);
    return true;
  }

  function dealRow() {
    const state = engine.state();
    if (!state.stock) { announce('已经没有剩余的牌了。'); return; }
    if (!state.canDeal) {
      const empty = state.columns.flatMap((column, i) => column.length ? [] : [i]);
      table.shake('s', state.stock - 1);
      markEmpty(empty);
      announce('请先填满所有空列，再发下一行牌。');
      return;
    }
    const before = snapshotBefore();
    table.select(null);
    engine.deal();
    announce('已发下一行牌。');
    after('deal', before);
  }

  function markEmpty(columns) {
    clearTimeout(needsCardTimer);
    for (const id of COLUMNS) pileElement(id).classList.remove('sp-needs-card');
    if (!columns.length) return;
    void felt.offsetWidth;
    for (const i of columns) pileElement(`t${i}`).classList.add('sp-needs-card');
    needsCardTimer = setTimeout(() => { for (const id of COLUMNS) pileElement(id).classList.remove('sp-needs-card'); }, 1800);
  }

  /** After a move or a deal: animate it, then send any finished run home. */
  async function after(kind, before) {
    const mine = ++ticket;
    const state = engine.state();
    const change = engine.lastChange();
    const fresh = updateRuns(state, { kind, change, before });
    renderChrome(state);
    const dealt = kind === 'deal' ? before.stock.slice(-10).reverse() : null;
    const dealOptions = dealt ? { order: dealt, stagger: 42 } : {};
    const motion = !table.reducedMotion;
    const held = fresh.filter((run) => run.column !== null);
    if (held.length && motion) {
      await draw(piles(state, held), dealOptions);
      if (mine !== ticket) return;
      await wait(140);
      if (mine !== ticket) return;

      announce(`收齐 ${fresh.length} 组，得 ${100 * fresh.length} 分。`);
      await draw(piles(state), { order: held.flatMap((run) => run.uids.slice().reverse()), stagger: 26 });
    } else {
      if (fresh.length) announce(`收齐 ${fresh.length} 组，得 ${100 * fresh.length} 分。`);
      await draw(piles(state), dealOptions);
    }
    if (mine !== ticket) return;
    if (state.status === 'won') {
      announce('已收齐八组，恭喜你赢了！');
      await table.cascade({ piles: RUN_PILES, limit: 24 });
      if (mine !== ticket) return;
      $('#result-message').textContent = `恭喜，你赢了！本局得分：${state.score}，步数：${state.moves}。`;
      // 级联结束后共享牌桌会保留最后一帧；回到牌桌前要还原被隐藏的牌。
      table.clearCascade();
      announce('已收齐八组，恭喜你赢了！');
      if (!$('dialog[open]')) $('#result').showModal();
    } else if (!state.hasMoves) {
      announce('当前无有效移动。请尝试撤销或重新开始。');
    }
  }

  function dealOrder(state) {
    const order = [];
    for (let row = 0; row < 6; row++) state.columns.forEach((column) => { if (column[row]) order.push(column[row].uid); });
    return order;
  }

  function start(state) {
    ticket++;
    table.select(null);
    markEmpty([]);
    runs = [];
    faces = readFaces(engine);
    renderChrome(state);
    announce('双击可自动移牌。按 M 获取提示。');
    opening = dealOut(piles(state), { from: 's', order: dealOrder(state), stagger: 18 })
      .finally(() => { opening = null; });
    return opening;
  }

  function undo() {
    if (!engine.undo()) { announce('已回到开局，无法再撤销。'); return; }
    ticket++;
    table.select(null);
    markEmpty([]);
    const state = engine.state();
    updateRuns(state);
    renderChrome(state);
    announce('已撤销上一步。');
    draw(piles(state));
  }

  function hint() {
    const state = engine.state();
    if (state.status === 'won') return;
    const suggestion = engine.hint();
    if (!suggestion) { announce('当前无有效移动。请尝试撤销或重新开始。'); return; }
    if (suggestion.type === 'deal') {
      table.showHint({ pile: 's', index: state.stock - 1, count: 1 }, null);
      announce('请从右下角的牌叠发下一行牌。');
      return;
    }
    const { from, to, count } = suggestion;
    const index = state.columns[from].length - count;
    table.showHint({ pile: `t${from}`, index, count }, `t${to}`);
    announce(`将第 ${from + 1} 列的 ${count} 张牌移到第 ${to + 1} 列。`);
  }

  function closeMenus(except) {
    for (const menu of host.querySelectorAll('details[open]')) if (menu !== except) menu.open = false;
  }
  async function action(name) {
    closeMenus();
    $('dialog[open]')?.close();
    // 重玩会先收拢旧牌。如果在此时补牌，稍后的开局快照会把新牌覆盖掉。
    if (['same', 'deal-row', 'undo', 'hint'].includes(name)) {
      while (opening) await opening;
    }
    if (name === 'new') {
      $('#difficulty').elements.suits.value = String(settings.suits);
      $('#new').showModal();
    } else if (name === 'same') start(engine.newGame({ seed: engine.state().seed, suits: settings.suits }));
    else if (name === 'help' || name === 'about') $('#' + name).showModal();
    else if (name === 'undo') undo();
    else if (name === 'hint') hint();
    else if (name === 'deal-row') dealRow();
  }
  host.addEventListener('pointerdown', event => closeMenus(event.target.closest('details')));
  host.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (button) action(button.dataset.action);
    else closeMenus(event.target.closest('details'));
  });
  window.addEventListener('blur', () => closeMenus());
  $('#difficulty').addEventListener('submit', async event => {
    event.preventDefault();
    const suits = Number(event.target.elements.suits.value);
    if (!SUIT_CHOICES.includes(suits)) return;
    $('#new').close();
    while (opening) await opening;
    settings.suits = suits;
    writeJSON(SETTINGS_KEY, settings);
    start(engine.newGame({ seed: randomDeal(), suits }));
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || $('dialog[open]') || event.altKey) return;
    const menu = $('details[open]');
    if (event.key === 'Escape' && menu) {
      menu.querySelector('summary').focus();
      closeMenus();
      return;
    }
    if (menu && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const items = [...menu.querySelectorAll('button:not(:disabled)')];
      const at = items.indexOf(document.activeElement);
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      items[at === -1 && direction < 0 ? items.length - 1 : (at + direction + items.length) % items.length]?.focus();
      return;
    }
    const key = event.key.toLowerCase();
    const shortcut = event.ctrlKey || event.metaKey
      ? (key === 'z' && !event.shiftKey ? 'undo' : null)
      : { f2: 'new', f1: 'help', m: 'hint', h: 'hint', d: 'deal-row' }[key];
    if (!shortcut) return;
    event.preventDefault();
    if (!event.repeat) action(shortcut);
  });

  await start(engine.state());
}
