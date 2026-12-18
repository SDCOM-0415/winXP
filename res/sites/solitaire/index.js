// Klondike adapted from Stillplay (MIT). See README.md and ../stillplay/LICENSE.
import { chooseVerifiedDeal, isVerifiedDeal } from './verified-deals.js';
import { createSolitaire } from './solitaire-core.js';
import { createCardTable } from '../stillplay/card-table.js';
import { cardName } from '../stillplay/cards.js';

const SETTINGS_KEY = 'stillplay-solitaire-options';
const LAST_DEAL_KEY = 'stillplay-solitaire-last-random';
const BANK_KEY = 'stillplay-solitaire-bank';
const DEFAULTS = { draw: 3, scoring: 'standard', timed: true, cumulative: false, autoFlip: true, autoPlay: false, verifiedOnly: false };
const FOUNDATIONS = ['h0', 'h1', 'h2', 'h3'];
const COLUMNS = ['t0', 't1', 't2', 't3', 't4', 't5', 't6'];

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const money = (value) => `${value < 0 ? '−' : ''}$${Math.abs(value)}`;
const validDeal = (value) => Number.isInteger(value) && value >= 1 && value <= 2147483647;

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
}
function loadSettings() {
  const saved = readJSON(SETTINGS_KEY, {});
  const settings = { ...DEFAULTS };
  if (saved.draw === 1 || saved.draw === 3) settings.draw = saved.draw;
  if (['standard', 'vegas', 'none'].includes(saved.scoring)) settings.scoring = saved.scoring;
  for (const key of ['timed', 'cumulative', 'autoFlip', 'autoPlay', 'verifiedOnly']) if (typeof saved[key] === 'boolean') settings[key] = saved[key];
  return settings;
}
function randomDeal(exclude) {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  const skip = Number.isInteger(exclude) && exclude >= 1 && exclude <= 1000000;
  const seed = values[0] % (skip ? 999999 : 1000000) + 1;
  return skip && seed >= exclude ? seed + 1 : seed;
}

function pileLabel(id) {
  if (id === 's') return '发牌堆';
  if (id === 'w') return '废牌堆';
  const n = Number(id[1]) + 1;
  return id[0] === 'h' ? `第 ${n} 个收牌堆` : `第 ${n} 列`;
}

function makePile(id) {
  const foundation = id[0] === 'h';
  const pile = document.createElement('div');
  pile.className = foundation ? 'sol-pile sol-foundation' : 'sol-pile sol-column';
  pile.dataset.pileId = id;
  const slot = document.createElement('button');
  slot.className = 'sol-slot';
  slot.dataset.ctTarget = '';
  slot.setAttribute('aria-label', pileLabel(id) + (foundation ? '，请放 A' : '，请放 K'));
  if (foundation) slot.textContent = 'A';
  pile.append(slot);
  return pile;
}

export async function mountSolitaire(host) {
  const settings = loadSettings();
  const requestedDeal = Number(new URLSearchParams(location.search).get('deal'));
  function nextRandomDeal(previous = readJSON(LAST_DEAL_KEY, 0)) {
    const seed = settings.verifiedOnly
      ? chooseVerifiedDeal(settings.draw, settings.scoring, previous)
      : randomDeal(previous);
    writeJSON(LAST_DEAL_KEY, seed);
    return seed;
  }
  const explicit = validDeal(requestedDeal);
  const seed = explicit ? requestedDeal : nextRandomDeal();
  const engine = await createSolitaire({ seed, ...settings });
  let started = null;
  let finishedSeconds = null;
  let ticker = null;
  let wonReported = false;
  let running = null;
  let opening = null;
  let bankStart = settings.cumulative && settings.scoring === 'vegas' ? readJSON(BANK_KEY, 0) : 0;

  const $ = (selector) => host.querySelector(selector);
  $('.sol-top').append(...FOUNDATIONS.map(makePile));
  $('.sol-tableau').append(...COLUMNS.map(makePile));
  const felt = $('.sol-felt');
  const messageEl = $('.sol-message');
  function announce(text) { messageEl.textContent = text; }
  const noHintMessage = '当前未找到可推进的走法，可以撤消或重新发牌。';
  const lossMessage = '游戏失败：当前局面已无解，可以撤消或重新发牌。';
  let checker, checkerFailed = false, checking = false, queued = null;
  let revision = 0, provedLoss = -1, shownLoss = -1;

  function showProvedLoss() {
    if (provedLoss !== revision || shownLoss === revision || opening || $('dialog[open]')) return;
    shownLoss = revision;
    stopRunning();
    table.showHint(null, null);
    announce(lossMessage);
    showDialog('loss');
  }

  function failChecker() {
    checkerFailed = true;
    checker?.terminate();
    checker = null;
    checking = false;
    if (queued?.afterMove && !engine.hint()) announce(noHintMessage);
    queued = null;
  }

  function sendCheck() {
    if (checking || !queued) return;
    try {
      if (!checker) {
        const url = new URL('./loss-worker.js', import.meta.url);
        url.search = new URL(import.meta.url).search;
        checker = new Worker(url, { type: 'module' });
        checker.addEventListener('error', event => { event.preventDefault(); failChecker(); });
        checker.addEventListener('messageerror', failChecker);
        checker.addEventListener('message', ({ data }) => {
          checking = false;
          if (data.revision === revision) {
            if (data.result === 'lost') {
              provedLoss = revision;
              showProvedLoss();
            } else if (data.result === 'unknown' && data.afterMove && !engine.hint()) announce(noHintMessage);
          }
          sendCheck();
        });
      }
      checking = true;
      checker.postMessage(queued);
      queued = null;
    } catch { failChecker(); }
  }

  function checkPosition(state, { afterMove = true, skip = false } = {}) {
    ++revision;
    queued = null;
    if (skip || state.status === 'won') return;
    if (checkerFailed) {
      if (afterMove && !engine.hint()) announce(noHintMessage);
      return;
    }
    queued = { revision, state, afterMove };
    sendCheck();
  }

  const elapsed = () => finishedSeconds ?? (started ? Math.floor((Date.now() - started) / 1000) : 0);

  const pileElement = (id) => host.querySelector(`[data-pile-id="${id}"]`);
  const table = createCardTable(felt, {
    cardClass: 'sol-card',
    piles: [
      { id: 's', element: pileElement('s'), row: 0, label: '发牌堆', depth: true },
      { id: 'w', element: pileElement('w'), row: 0, label: '废牌堆', fan: 'right', fanOffset: 0.2 },
      ...FOUNDATIONS.map((id) => ({ id, element: pileElement(id), row: 0, label: pileLabel(id) })),
      ...COLUMNS.map((id) => ({
        id, element: pileElement(id), row: 1, label: pileLabel(id), fan: 'down', compress: true,
        faceDownOffset: (height) => Math.max(4, height * 0.1), faceUpOffset: (height) => Math.max(12, height * 0.27),
      })),
    ],
    canPick(pile, index) {
      const state = engine.state();
      if (pile[0] === 't') return index >= state.hidden[Number(pile[1])];
      if (pile === 'w') return index === state.waste.length - 1;
      if (pile[0] === 'h') return index === state.foundations[Number(pile[1])].rank - 1;
      return false;
    },
    canDrop: (from, to) => engine.canMove(from.pile, to, from.count),
    drop: (from, to) => performMove(from.pile, to, from.count),
    activate(pile, index) {
      if (pile === 's') { action('draw'); return; }
      const state = engine.state();
      if (pile[0] === 't' && state.tableau[Number(pile[1])].length && !state.autoFlip) {
        const column = Number(pile[1]);
        if (engine.flip(column)) { startClock(); after(); return; }
      }
      if (index < 0) announce(pile[0] === 't' ? '空列只能放 K。' : pile[0] === 'h' ? '请先将 A 放入收牌堆。' : '废牌堆为空。请单击发牌堆翻牌。');
      else announce('这张牌尚未翻开。');
    },
    autoMove(pile, index) {
      const state = engine.state();
      const top = pile === 'w' ? state.waste.length - 1 : pile[0] === 't' ? state.tableau[Number(pile[1])].length - 1 : -2;
      if (index !== top) return false;
      const slot = FOUNDATIONS.find((id) => engine.canMove(pile, id, 1));
      return slot ? performMove(pile, slot, 1) : false;
    },
    cardLabel(card, faceUp, pile, index) {
      if (pile === 's') return stockLabel;
      if (!faceUp) return `背面朝上的牌，${pileLabel(pile)}`;
      return `${cardName(card)}，${pileLabel(pile)}${pile[0] === 't' ? `第 ${index + 1} 张` : ''}`;
    },
    announce,
    messages: {
      pick: (from) => {
        const card = cardAt(from.pile, from.index);
        return `已选${cardName(card)}${from.count > 1 ? `等 ${from.count} 张牌` : ''}，请选择目标。`;
      },
      cancel: () => '已放回。',
      illegal: (from, to) => to ? `${cardName(cardAt(from.pile, from.index))}不能放在${pileLabel(to)}。` : '已放回原处。',
    },
  });

  function cardAt(pile, index) {
    const state = engine.state();
    if (pile === 'w') return state.waste[index];
    if (pile === 's') return state.stock[index];
    if (pile[0] === 'h') { const slot = state.foundations[Number(pile[1])]; return slot.suit * 13 + index; }
    return state.tableau[Number(pile[1])][index];
  }

  let stockLabel = '';
  function pileState(state) {
    // Worked out once per sync rather than once per stock card.
    stockLabel = `发牌堆，剩余 ${state.stock.length} 张，每次翻 ${state.draw} 张。`;
    const piles = {
      s: state.stock.map((card) => ({ card, faceUp: false })),
      w: { cards: state.waste, fan: Math.max(1, state.wasteFan) },
    };
    state.foundations.forEach((slot, i) => { piles[`h${i}`] = Array.from({ length: slot.rank }, (_, rank) => slot.suit * 13 + rank); });
    state.tableau.forEach((column, i) => { piles[`t${i}`] = column.map((card, row) => ({ card, faceUp: row >= state.hidden[i] })); });
    return piles;
  }
  function dealOrder(state) {
    const order = [];
    for (let row = 0; row < 7; row++) for (let column = row; column < 7; column++) order.push(state.tableau[column][row]);
    return order;
  }

  function score(state) {
    if (state.scoring === 'none') return null;
    if (state.scoring === 'vegas') return bankStart + state.score;
    return settings.timed ? engine.timedScore(elapsed()) : state.score;
  }
  // Writes only what changed, so the once-a-second clock never restyles the window.
  const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  let stockExhausted = null;
  function renderClock(state = engine.state()) {
    const value = score(state);
    const scoreEl = $('.sol-status-score');
    scoreEl.hidden = value === null;
    if (value !== null) setText(scoreEl, `得分：${state.scoring === 'vegas' ? money(value) : value.toLocaleString('en')}`);
    const timeEl = $('.sol-status-time');
    timeEl.hidden = !settings.timed;
    setText(timeEl, `时间：${clock(elapsed())}`);
  }
  function renderChrome(state = engine.state()) {
    for (const button of host.querySelectorAll('[data-action="undo"]')) button.disabled = state.moves === 0;
    for (const button of host.querySelectorAll('[data-action="finish"]')) button.disabled = !state.canAutoFinish;
    setText($('.sol-status-moves'), `步数：${state.moves}`);
    renderClock(state);
    const stock = pileElement('s');
    const exhausted = !state.stock.length && !state.canRecycle;
    if (exhausted !== stockExhausted) {
      stockExhausted = exhausted;
      stock.classList.toggle('sol-stock-done', exhausted);
      stock.querySelector('.sol-stock-icon').textContent = exhausted ? '⊘' : '↻';
    }
    const label = exhausted ? '本局无法继续翻牌' : state.waste.length ? '回收废牌堆' : '发牌堆';
    stock.querySelector('.sol-slot').setAttribute('aria-label', label);
    if (state.scoring === 'vegas' && settings.cumulative) writeJSON(BANK_KEY, bankStart + state.score);
  }
  function update(animate = true) {
    const state = engine.state();
    renderChrome(state);
    return table.sync(pileState(state), { animate });
  }

  function startClock() {
    if (started || finishedSeconds !== null) return;
    started = Date.now();
    ticker = setInterval(() => { renderClock(); }, 1000);
  }
  function stopClock() {
    finishedSeconds = elapsed();
    clearInterval(ticker);
    ticker = null;
  }
  function resetClock() {
    clearInterval(ticker);
    ticker = null;
    started = null;
    finishedSeconds = null;
  }
  function stopRunning() { if (running) clearTimeout(running); running = null; }

  function performMove(from, to, count) {
    stopRunning();
    const before = engine.state();
    const length = from === 'w' ? before.waste.length : from[0] === 't' ? before.tableau[Number(from[1])].length : before.foundations[Number(from[1])].rank;

    const card = cardAt(from, length - count);
    if (!engine.move(from, to, count)) return false;
    startClock();
    announce(to[0] === 'h' ? `${cardName(card)}已归位。` : `已将 ${count} 张牌移至${pileLabel(to)}。`);
    after();
    return true;
  }
  function turnStock() {
    stopRunning();
    const turned = engine.stock();
    if (!turned) {
      table.shake('s', -1);
      announce('本局无法继续翻牌。');
      return;
    }
    startClock();
    if (turned === 'recycle') {
      const state = engine.state();
      announce(state.maxPasses ? `正在翻第 ${state.pass} 遍，共 ${state.maxPasses} 遍。` : '废牌已放回发牌堆。');
    }
    after();
  }
  function after() {
    const state = engine.state();
    const sync = update();
    checkPosition(state);
    if (state.status === 'won') { celebrate(sync); return; }
    if (state.canAutoFinish) announce('可以自动收牌了，请按 F。');
    if (settings.autoPlay) running = setTimeout(autoPlayStep, 170);
  }
  function autoPlayStep() {
    running = null;
    if (!engine.autoMove()) return;
    after();
  }
  function finish() {
    stopRunning();
    if (!engine.state().canAutoFinish) { announce('暂时无法自动收牌。'); return; }
    startClock();
    announce('正在自动收牌…');
    const step = () => {
      running = null;

      const done = engine.finishStep();
      if (!done) { checkPosition(engine.state()); return; }
      const state = engine.state();
      if (state.status === 'won') { checkPosition(state); celebrate(update()); return; }
      if (table.reducedMotion) step();
      else { update(); running = setTimeout(step, done === 'move' ? 95 : 140); }
    };
    step();
  }

  async function celebrate(syncPromise) {
    if (wonReported) return;
    wonReported = true;
    stopClock();
    const state = engine.state();
    const final = score(state);
    announce('所有牌均已归位。');
    await syncPromise;
    if (!wonReported) return;
    await table.cascade({ piles: FOUNDATIONS });
    if (!wonReported) return;
    // The shared cascade keeps its final frame. Restore the real cards before
    // opening the result so dismissing it with Esc leaves a usable table.
    table.clearCascade();
    announce('所有牌均已归位。按 F2 再发一局。');
    const summary = [`第 ${state.seed} 局`, `${state.moves} 步`];
    if (settings.timed) summary.push(`用时 ${clock(finishedSeconds)}`);
    if (final !== null) summary.push(`得分 ${state.scoring === 'vegas' ? money(final) : final}`);
    $('.sol-result').textContent = summary.join('，');
    showDialog('win');
  }

  function dealMessage(state, markVerified = settings.verifiedOnly) {
    return markVerified && isVerifiedDeal(state.seed, state.draw, state.scoring)
      ? '已发牌（保证可解），祝您好运！'
      : '已发牌，祝您好运！';
  }

  function newGame(seed = nextRandomDeal(engine.state().seed)) {
    stopRunning();
    closeMenus();
    table.clearCascade();
    if (settings.scoring === 'vegas' && settings.cumulative) bankStart = readJSON(BANK_KEY, 0);
    else bankStart = 0;
    const state = engine.newGame(seed, { draw: settings.draw, scoring: settings.scoring, autoFlip: settings.autoFlip });
    resetClock();
    wonReported = false;

    announce(dealMessage(state));
    renderChrome(state);
    opening = table.deal(pileState(state), { from: 's', order: dealOrder(state), stagger: 26 })
      .finally(() => { opening = null; showProvedLoss(); });
    checkPosition(state, { afterMove: false, skip: isVerifiedDeal(seed, state.draw, state.scoring) });
    return opening;
  }
  /** Take back one move. Returns whether there was a move to take back. */
  function undo() {
    stopRunning();
    if (!engine.undo()) { announce('没有可以撤消的操作。'); return false; }
    if (wonReported) {
      wonReported = false;
      finishedSeconds = null;
      table.clearCascade();
      if (started) ticker = setInterval(() => renderClock(), 1000);
    }
    announce('已撤消上一步。');
    update();
    checkPosition(engine.state());
    return true;
  }
  function hint() {
    const suggestion = engine.hint();
    if (!suggestion) {
      table.showHint(null, null);
      announce(provedLoss === revision ? lossMessage : noHintMessage);
      return false;
    }
    const state = engine.state();
    if (suggestion.action === 'draw' || suggestion.action === 'recycle') {
      table.showHint({ pile: 's', index: Math.max(0, state.stock.length - 1), count: 1 }, null);
      announce(suggestion.action === 'draw' ? '试试翻发牌堆。' : '试试把废牌放回发牌堆。');
      return true;
    }
    if (suggestion.action === 'flip') {
      const id = `t${suggestion.column}`;
      table.showHint({ pile: id, index: state.tableau[suggestion.column].length - 1, count: 1 }, null);
      announce(`请翻开${pileLabel(id)}的顶牌。`);
      return true;
    }
    const from = suggestion.from.type === 'waste' ? 'w' : `${suggestion.from.type[0] === 't' ? 't' : 'h'}${suggestion.from.index}`;
    const to = `${suggestion.to.type === 'tableau' ? 't' : 'h'}${suggestion.to.index}`;
    const length = from === 'w' ? state.waste.length : from[0] === 't' ? state.tableau[suggestion.from.index].length : state.foundations[suggestion.from.index].rank;
    const index = length - suggestion.count;
    table.showHint({ pile: from, index, count: suggestion.count }, to);
    announce(`试试将${cardName(cardAt(from, index))}${suggestion.count > 1 ? '及其上方的牌' : ''}移至${pileLabel(to)}。`);
    return true;
  }

  const menubar = $('.xp-card-menubar');
  function closeMenus(except) {
    for (const menu of menubar.querySelectorAll('details[open]')) {
      if (menu !== except) menu.open = false;
    }
  }

  function showDialog(name) {
    closeMenus();
    const dialog = $(`[data-dialog="${name}"]`);
    if (name === 'deal') {
      dialog.querySelector('input').value = String(engine.state().seed);
      dialog.querySelector('[data-deal-error]').textContent = '输入相同的编号可重玩同一局。';
    }
    if (name === 'loss') {
      dialog.querySelector('[data-action="loss-undo"]').disabled = engine.state().moves === 0;
    }
    if (name === 'options') {
      const form = dialog.querySelector('form');
      form.elements.draw.value = String(settings.draw);
      form.elements.scoring.value = settings.scoring;
      for (const key of ['timed', 'cumulative', 'autoFlip', 'autoPlay', 'verifiedOnly']) form.elements[key].checked = settings[key];
    }
    dialog.showModal();
    if (name === 'deal') dialog.querySelector('input').select();
  }

  async function action(name) {
    closeMenus();
    $('dialog[open]')?.close();
    // F2 先将旧牌收回，再绘制开局快照。若此时直接翻牌，快照会覆盖第一次操作。
    if (name !== 'exit' && name !== 'cancel-dialog') {
      while (opening) await opening;
    }
    if (name === 'loss-undo') undo();
    else if (name === 'loss-redeal') newGame();
    else if (name === 'loss-view') announce(lossMessage);
    else if (name === 'draw') turnStock();
    else if (name === 'new') newGame();
    else if (name === 'same') newGame(engine.state().seed);
    else if (name === 'deal' || name === 'options' || name === 'help' || name === 'about') showDialog(name);
    else if (name === 'undo') undo();
    else if (name === 'hint') hint();
    else if (name === 'finish') finish();
    else if (name === 'exit') {
      if (parent !== window) parent.postMessage({ action: 'solitaire-exit' }, location.origin);
      else window.close();
    }
  }

  function submit(event) {
    const form = event.target;
    if (form.dataset.form === 'deal') {
      event.preventDefault();
      const value = Number(form.elements.deal.value);
      if (!validDeal(value)) { form.querySelector('[data-deal-error]').textContent = '请输入 1 到 2147483647 之间的整数。'; return; }
      form.closest('dialog').close();
      newGame(value);
    } else if (form.dataset.form === 'options') {
      event.preventDefault();
      const next = {
        draw: Number(form.elements.draw.value) === 3 ? 3 : 1,
        scoring: form.elements.scoring.value,
        timed: form.elements.timed.checked,
        cumulative: form.elements.cumulative.checked,
        autoFlip: form.elements.autoFlip.checked,
        autoPlay: form.elements.autoPlay.checked,
        verifiedOnly: form.elements.verifiedOnly.checked,
      };
      const rulesChanged = next.draw !== settings.draw || next.scoring !== settings.scoring;
      const verifiedRedeal = next.verifiedOnly && (!settings.verifiedOnly || rulesChanged);
      const redeal = rulesChanged || next.autoFlip !== settings.autoFlip;
      if (!next.cumulative) writeJSON(BANK_KEY, 0);
      Object.assign(settings, next);
      writeJSON(SETTINGS_KEY, settings);
      form.closest('dialog').close();
      if (verifiedRedeal) newGame();
      else if (redeal) newGame(engine.state().seed);
      else { bankStart = settings.cumulative && settings.scoring === 'vegas' ? bankStart : 0; renderChrome(); }
    }
  }

  function keydown(event) {
    if ($('dialog[open]') || event.defaultPrevented || event.isComposing) return;
    const open = $('details[open]');
    const key = event.key.toLowerCase();
    if (event.altKey && (key === 'g' || key === 'h')) {
      event.preventDefault();
      const menu = menubar.querySelectorAll('details')[key === 'g' ? 0 : 1];
      closeMenus(menu);
      menu.open = !menu.open;
      menu.querySelector('summary').focus();
      return;
    }
    if (open) {
      if (event.key === 'Escape') {
        event.preventDefault();
        open.querySelector('summary').focus();
        closeMenus();
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const items = [...open.querySelectorAll('button:not(:disabled)')];
        const at = items.indexOf(document.activeElement);
        const next = event.key === 'ArrowDown' ? at + 1 : (at < 0 ? -1 : at - 1);
        items[(next + items.length) % items.length]?.focus();
        return;
      }
    }
    if (event.key === 'F2') { event.preventDefault(); action('new'); }
    else if (event.key === 'F1') { event.preventDefault(); action('help'); }
    else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && key === 'z') { event.preventDefault(); action('undo'); }
    else if (event.ctrlKey || event.metaKey || event.altKey) return;
    else if (key === 'h') { event.preventDefault(); action('hint'); }
    else if (key === 'f' && engine.state().canAutoFinish) { event.preventDefault(); action('finish'); }
    else if (key === 'd') { event.preventDefault(); action('draw'); }
  }

  host.addEventListener('pointerdown', event => closeMenus(event.target.closest('details')));
  host.addEventListener('click', event => {
    const summary = event.target.closest('summary');
    if (summary) closeMenus(summary.parentElement);
    const button = event.target.closest('[data-action]');
    if (button && !button.disabled) action(button.dataset.action);
  });
  host.addEventListener('submit', submit);
  document.addEventListener('keydown', keydown);
  window.addEventListener('blur', () => closeMenus());
  for (const dialog of host.querySelectorAll('dialog')) dialog.addEventListener('close', showProvedLoss);
  $('dialog[data-dialog="loss"]').addEventListener('cancel', () => announce(lossMessage));
  renderChrome();
  const initial = engine.state();
  announce(settings.verifiedOnly ? dealMessage(initial) : '拖动纸牌或单击选择，双击归位。');
  opening = table.deal(pileState(initial), { from: 's', order: dealOrder(initial), stagger: 26 })
    .finally(() => { opening = null; showProvedLoss(); });
  checkPosition(initial, { afterMove: false, skip: isVerifiedDeal(seed, initial.draw, initial.scoring) });
  await opening;
}
