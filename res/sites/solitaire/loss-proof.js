// Loss is a reachability result, never a failed hint. Search only a local
// snapshot; neither hidden cards nor the computed moves are returned to the UI.
const suit = card => Math.floor(card / 13);
const rank = card => card % 13 + 1;
const red = card => suit(card) === 1 || suit(card) === 2;
const buildsOn = (card, below) => rank(card) + 1 === rank(below) && red(card) !== red(below);
const fits = (card, column) => column.length ? buildsOn(card, column.at(-1)) : rank(card) === 13;

// Face-down cards are encoded as ~id. Even for manual flip, turning an
// exposed back immediately preserves reachability: no other move can touch
// that column until flipped, so the flip commutes with all intervening moves.
function expose(column) {
  if (column.at(-1) < 0) column[column.length - 1] = ~column.at(-1);
  return column;
}

function snapshot(state) {
  const { tableau, hidden, foundations, stock, waste, draw, maxPasses, pass, scoring } = state;
  if (![1, 3].includes(draw) || !['standard', 'none', 'vegas'].includes(scoring) ||
      maxPasses !== (scoring === 'vegas' ? draw : 0) ||
      !Number.isInteger(pass) || (maxPasses && (pass < 1 || pass > maxPasses)) ||
      tableau.length !== 7 || hidden.length !== 7 || foundations.length !== 4) return null;

  // Slots accepting an ace are interchangeable. A suit's current rank
  // determines every card in that foundation, including the next retrievable one.
  const home = [0, 0, 0, 0];
  const cards = [...stock, ...waste, ...tableau.flat()];
  for (const { suit, rank } of foundations) {
    if (rank === 0 && suit === null) continue;
    if (!Number.isInteger(suit) || suit < 0 || suit > 3 || home[suit] ||
        !Number.isInteger(rank) || rank < 1 || rank > 13) return null;
    home[suit] = rank;
    for (let i = 0; i < rank; i++) cards.push(suit * 13 + i);
  }
  if (cards.length !== 52 || new Set(cards).size !== 52 ||
      cards.some(c => !Number.isInteger(c) || c < 0 || c >= 52)) return null;

  const columns = [];
  for (let i = 0; i < 7; i++) {
    const down = hidden[i];
    const pile = tableau[i];
    if (!Number.isInteger(down) || down < 0 || down > pile.length) return null;
    // Validate the invariant used when moving any face-up suffix.
    for (let j = down + 1; j < pile.length; j++) {
      if (!buildsOn(pile[j], pile[j - 1])) return null;
    }
    columns.push(expose(pile.map((card, j) => j < down ? ~card : card)));
  }
  // Waste from bottom to top, followed by stock from top to bottom.
  // Turning over the waste resets the cursor without changing this order.
  return { columns, home, deck: waste.concat(stock.slice().reverse()),
    cursor: waste.length, remaining: maxPasses ? maxPasses - pass : -1 };
}

function key({ columns, home, deck, cursor, remaining }) {
  // Complete, delimiter-separated integers, not a lossy fingerprint.
  // Column labels, scores, timers and waste fan size do not affect legality.
  const piles = columns.map(pile => pile.join(',')).sort();
  return [remaining, cursor, deck.join(','), home.join(','), ...piles].join('|');
}

// Contract consecutive draw/recycle actions into the next waste play.
// Other actions commute with these turns: they never touch stock or waste.
// In unlimited mode all later full passes repeat the first recycled order.
function* wasteTops({ deck, cursor, remaining }, draw) {
  if (!deck.length) return;
  if (cursor) yield { cursor, remaining };
  let recycled = false;
  for (;;) {
    while (cursor < deck.length) {
      cursor = Math.min(cursor + draw, deck.length);
      yield { cursor, remaining };
    }
    if (!remaining || (remaining === -1 && recycled)) return;
    if (remaining > 0) remaining--;
    recycled = true;
    cursor = 0;
  }
}

function* successors(position, draw) {
  const { columns, home, deck } = position;
  // The stack processes home moves first. Ordering never removes a branch.
  const sendHome = [];
  function place(card, rest) {
    if (rank(card) !== home[suit(card)] + 1) return;
    const next = home.slice();
    next[suit(card)]++;
    sendHome.push({ ...rest, home: next });
  }

  // A foundation can give back its top card even if this loses points.
  for (let i = 0; i < 4; i++) {
    if (!home[i]) continue;
    const card = i * 13 + home[i] - 1;
    for (let to = 0; to < 7; to++) {
      if (!fits(card, columns[to])) continue;
      const next = columns.slice();
      next[to] = columns[to].concat(card);
      const ranks = home.slice();
      ranks[i]--;
      yield { ...position, columns: next, home: ranks };
    }
  }

  for (const top of wasteTops(position, draw)) {
    const index = top.cursor - 1;
    const card = deck[index];
    const rest = { columns, home, deck: deck.slice(0, index).concat(deck.slice(index + 1)),
      cursor: index, remaining: top.remaining };
    place(card, rest);
    for (let to = 0; to < 7; to++) {
      if (!fits(card, columns[to])) continue;
      const next = columns.slice();
      next[to] = columns[to].concat(card);
      yield { ...rest, columns: next };
    }
  }

  for (let from = 0; from < 7; from++) {
    const pile = columns[from];
    for (let start = pile.length - 1; start >= 0 && pile[start] >= 0; start--) {
      const rest = columns.slice();
      rest[from] = expose(pile.slice(0, start));
      if (start === pile.length - 1) place(pile[start], { ...position, columns: rest });
      for (let to = 0; to < 7; to++) {
        if (from === to || !fits(pile[start], columns[to])) continue;
        const next = rest.slice();
        next[to] = columns[to].concat(pile.slice(start));
        yield { ...position, columns: next };
      }
    }
  }
  yield* sendHome;
}

// A bounded, non-recursive graph search. The sole negative certificate is
// exhaustion of the entire reachable component. Cutoffs never mean failure.
export function proveSolitaire(state, { maxNodes = 4000, maxMs = 40 } = {}) {
  if (!(maxNodes > 0 && maxMs > 0)) return 'unknown';
  const deadline = performance.now() + maxMs;
  const initial = snapshot(state);
  if (!initial) return 'unknown';
  const seen = new Set([key(initial)]);
  const pending = [initial];
  while (pending.length) {
    if (performance.now() >= deadline) return 'unknown';
    const here = pending.pop();
    if (here.home.every(rank => rank === 13)) return 'won';
    for (const next of successors(here, state.draw)) {
      const id = key(next);
      if (seen.has(id)) continue;
      if (seen.size >= maxNodes) return 'unknown';
      seen.add(id);
      pending.push(next);
    }
  }
  return performance.now() >= deadline ? 'unknown' : 'lost';
}
