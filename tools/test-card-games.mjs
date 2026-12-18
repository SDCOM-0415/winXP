import test from 'node:test';
import assert from 'node:assert/strict';
import { dropZone, pickDropTarget } from '../res/sites/stillplay/card-table.js';
import { createSolitaire } from '../res/sites/solitaire/solitaire-core.js';
import { createFreecell } from '../res/sites/freecell/freecell-core.js';
import { createSpider } from '../res/sites/spider/spider-core.js';
import { createHearts } from '../res/sites/hearts/hearts-core.js';

test('牌桌：指针落入非法牌堆时不误吸附邻近牌堆', () => {
    const bounds = (left, top, fan = 'none') => dropZone({
        left, top, right: left + 80, bottom: top + 112, cardW: 80, cardH: 112, fan
    });
    const underPointer = { id: 'waste', legal: false, ...bounds(90, 0) };
    const overlapping = { id: 'column', ...bounds(90, 140, 'down') };
    const held = { left: 92, top: 65, right: 172, bottom: 177 };
    assert.equal(pickDropTarget(held, { x: 130, y: 90 }, [underPointer, overlapping]), null);
    assert.equal(pickDropTarget(held, { x: 130, y: 165 }, [underPointer, overlapping]), 'column');
});

test('纸牌：一张与三张抽牌、撤销和标准初始计分', async () => {
    const one = await createSolitaire({ seed: 98, draw: 1, scoring: 'standard' });
    const three = await createSolitaire({ seed: 98, draw: 3, scoring: 'standard' });
    const initial = three.state();
    assert.deepEqual(one.state().tableau, initial.tableau);
    assert.equal(initial.score, 0);
    assert.equal(one.draw(), true);
    assert.equal(three.draw(), true);
    assert.equal(one.state().waste.length, 1);
    assert.equal(three.state().waste.length, 3);
    assert.equal(three.undo(), true);
    assert.deepEqual(three.state().waste, initial.waste);
});

test('空当接龙：经典第 1 局、无效落点拒绝和撤销', async () => {
    const game = await createFreecell({ deal: 1 });
    const initial = game.state();
    assert.equal(initial.columns.flat().length, 52);
    assert.deepEqual(initial.columns[0], [23, 25, 40, 3, 41, 18, 44]);
    assert.equal(game.move('c0', 'c1'), false);
    assert.equal(game.move('c5', 'f0'), true);
    assert.notEqual(game.state().freecells[0], null);
    assert.equal(game.undo(), true);
    assert.deepEqual(game.state().columns, initial.columns);
});

test('蜘蛛纸牌：三种花色的牌量、补牌与计分', async () => {
    for (const suits of [1, 2, 4]) {
        const game = await createSpider({ seed: 20, suits });
        const initial = game.state({ reveal: true });
        const cards = initial.columns.flat().concat(initial.stockCards);
        assert.equal(cards.length, 104);
        assert.equal(new Set(cards.map(card => card.uid)).size, 104);
        assert.equal(new Set(cards.map(({ card }) => Math.floor(card / 13))).size, suits);
        assert.equal(initial.score, 500);
        assert.equal(game.deal(), true);
        assert.equal(game.state().stock, 40);
        assert.equal(game.state().score, 499);
    }
});

test('红心大战：传牌、十三墩与每局 26 分', async () => {
    const game = await createHearts({ seed: 11 });
    const initial = game.state();
    assert.deepEqual(initial.handSizes, [13, 13, 13, 13]);
    assert.equal(game.pass([initial.cards[0], initial.cards[0], initial.cards[1]]), false);
    assert.equal(game.pass(initial.cards.slice(0, 3)), true);
    for (let move = 0; game.state().phase === 'play' && move < 13; move++) {
        assert.equal(game.play(game.state().legal[0]), true);
    }
    const state = game.state();
    assert.equal(state.phase, 'handOver');
    assert.equal(state.tricks.length, 13);
    assert.equal(new Set(state.tricks.flatMap(trick => trick.plays.map(play => play.card))).size, 52);
    assert.equal(state.tricks.reduce((total, trick) => total + trick.points, 0), 26);
});
