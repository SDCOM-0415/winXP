import test from 'node:test';
import assert from 'node:assert/strict';
import { dropZone, pickDropTarget } from '../res/sites/stillplay/card-table.js';
import { createSolitaire, parseLocation } from '../res/sites/solitaire/solitaire-core.js';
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

// 固定重放真实操作，不由待测的提示算法选择测试路径。
function playSolitaire(game, ...steps) {
    for (const step of steps) {
        const ok = Array.isArray(step) ? game.move(...step) : game[step]();
        assert.equal(ok, true, `无法执行：${step}`);
    }
}

function expectMove(game, from, to, count = 1) {
    assert.deepEqual(game.hint(), {
        action: 'move', from: parseLocation(from), to: parseLocation(to), count
    });
    assert.equal(game.move(from, to, count), true);
}

test('纸牌提示：第 1 局固定 19 步后不再循环翻牌，预演不改变牌局或撤消记录', async () => {
    for (const scoring of ['standard', 'none']) {
        const game = await createSolitaire({ seed: 1, draw: 3, scoring, autoFlip: true });
        playSolitaire(game,
            ['t4', 't0'], 'draw', 'draw', ['w', 'h0'], 'draw', ['w', 't1'], ['w', 'h0'],
            'draw', 'draw', ['w', 't1'], ['t5', 't1'], 'draw', ['w', 'h0'], ['w', 't2'],
            'draw', ['w', 't3'], 'draw', ['w', 't6']);
        const beforeRecycle = game.state();
        assert.equal(game.recycle(), true);
        const state = game.state();
        assert.deepEqual([state.moves, state.pass, state.stock.length, state.waste.length], [19, 2, 16, 0]);
        assert.deepEqual(state.hidden, [0, 1, 2, 3, 3, 4, 6]);
        assert.equal(game.hint(), null);
        assert.deepEqual(game.state(), state);
        assert.equal(game.undo(), true);
        assert.deepEqual(game.state(), beforeRecycle);
        assert.equal(game.hint(), null); // 不应建议第 19 步的无效回收
        assert.equal(game.recycle(), true); // 仍允许手动翻完一轮，包括最后不满三张的牌组
        for (let i = 0; i < 6; i++) {
            assert.equal(game.draw(), true);
            assert.equal(game.hint(), null);
        }
    }
});

test('纸牌提示：三张模式取走一张后，按回收后的新顺序查找可打的废牌，遵守拉斯维加斯三遍上限', async () => {
    for (const pass of [2, 3]) {
        const game = await createSolitaire({ seed: 10820, draw: 3, scoring: 'vegas' });
        for (let i = 1; i < pass; i++) {
            for (let j = 0; j < 8; j++) assert.equal(game.draw(), true);
            assert.equal(game.recycle(), true);
        }
        playSolitaire(game, 'draw', ['w', 't6']);
        // 还剩 21 张，废牌堆 2 张。本遍没有可打的牌，下一遍第 2 次才能翻出方块 7。
        const canRecycle = pass < 3;
        for (let i = 0; i < 7; i++) {
            assert.deepEqual(game.hint(), canRecycle ? { action: 'draw' } : null);
            assert.equal(game.draw(), true);
        }
        assert.deepEqual(game.hint(), canRecycle ? { action: 'recycle' } : null);
        assert.equal(game.recycle(), canRecycle);
        if (canRecycle) {
            playSolitaire(game, 'draw', 'draw');
            expectMove(game, 'w', 't0');
        }
    }
});

test('纸牌提示：回收后最后一组不足三张，仍能翻出唯一可打的牌', async () => {
    const game = await createSolitaire({ seed: 1177, draw: 3 });
    playSolitaire(game, 'draw', ['w', 't5']);
    for (let i = 0; i < 7; i++) assert.equal(game.draw(), true);
    assert.equal(game.recycle(), true);
    for (let i = 0; i < 8; i++) {
        assert.deepEqual(game.hint(), { action: 'draw' });
        assert.equal(game.draw(), true);
    }
    assert.equal(game.state().wasteFan, 2);
    expectMove(game, 'w', 't3');
});

test('纸牌提示：翻三张会错过的 A 在翻一张时可打，拉斯维加斯翻一张仅限一遍', async () => {
    const game = await createSolitaire({ seed: 383, draw: 3 });
    assert.equal(game.hint(), null);
    game.newGame(383, { draw: 1, scoring: 'vegas' });
    for (let i = 0; i < 8; i++) {
        assert.deepEqual(game.hint(), { action: 'draw' });
        assert.equal(game.draw(), true);
    }
    expectMove(game, 'w', 'h0');

    // 第 113 局略过前 20 张，剩下 4 张都不可打，只有回收后才有机会。
    for (const scoring of ['standard', 'vegas']) {
        game.newGame(113, { scoring });
        for (let i = 0; i < 20; i++) assert.equal(game.draw(), true);
        assert.deepEqual(game.hint(), scoring === 'vegas' ? null : { action: 'draw' });
        for (let i = 0; i < 4; i++) assert.equal(game.draw(), true);
        assert.deepEqual(game.hint(), scoring === 'vegas' ? null : { action: 'recycle' });
        assert.equal(game.recycle(), scoring !== 'vegas');
    }
});

test('纸牌提示：拆出部分牌列后能归位，从收牌堆移回后能翻开暗牌或接住废牌', async () => {
    const game = await createSolitaire({ seed: 75136, draw: 3 });
    playSolitaire(game, ['t2', 'h0'], ['t5', 't6'], ['t5', 'h0'], ['t1', 't6'], ['t1', 'h0'], ['t3', 't1']);
    expectMove(game, 't6', 't3', 2);
    expectMove(game, 't6', 'h0');

    game.newGame(539873);
    playSolitaire(game, ['t4', 't3'], ['t4', 'h0'], ['t6', 'h0'], ['t6', 'h0'], ['t6', 'h1']);
    const hidden = game.state().hidden[4];
    expectMove(game, 'h0', 't0');
    expectMove(game, 't4', 't0');
    assert.equal(game.state().hidden[4], hidden - 1);

    game.newGame(103161);
    playSolitaire(game, ['t4', 'h0'], ['t5', 'h0'], ['t5', 'h0']);
    expectMove(game, 'h0', 't0');
    assert.equal(game.canMove('t0', 'h0'), true); // 可以立即送回，但应留着接住稍后翻出的牌
    for (let i = 0; i < 4; i++) {
        assert.deepEqual(game.hint(), { action: 'draw' });
        assert.equal(game.draw(), true);
    }
    expectMove(game, 'w', 't0');
});

test('纸牌提示：不建议整列 K 平移、两列往返或把 A 从收牌堆搬出再归位', async () => {
    const game = await createSolitaire({ seed: 940906, draw: 3 });
    playSolitaire(game, ['t1', 'h0'], ['t1', 'h1']);
    assert.equal(game.canMove('t0', 't1'), true);
    assert.equal(game.hint(), null);
    game.newGame(7241);
    playSolitaire(game, ['t3', 't0']);
    assert.equal(game.canMove('t0', 't3'), true);
    assert.equal(game.hint(), null);
    game.newGame(1781);
    playSolitaire(game, ['t1', 'h0']);
    assert.equal(game.canMove('h0', 't6'), true);
    assert.equal(game.hint(), null);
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
