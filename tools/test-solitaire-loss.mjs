import test from 'node:test';
import assert from 'node:assert/strict';
import { createSolitaire } from '../res/sites/solitaire/solitaire-core.js';
import { proveSolitaire } from '../res/sites/solitaire/loss-proof.js';

// Give the deterministic node cap priority over wall time on slow CI machines.
const prove = state => proveSolitaire(state, { maxNodes: 12000, maxMs: 5000 });

function play(game, ...steps) {
    for (const step of steps) {
        assert.ok(Array.isArray(step) ? game.move(...step) : game[step](), String(step));
    }
}

test('死局证明：第 1 局 19 步，无限遍数的无效翻牌和回收仍可穷尽', async () => {
    for (const scoring of ['standard', 'none']) {
        const game = await createSolitaire({ seed: 1, draw: 3, scoring });
        play(game, ['t4', 't0'], 'draw', 'draw', ['w', 'h0'], 'draw', ['w', 't1'], ['w', 'h0'],
            'draw', 'draw', ['w', 't1'], ['t5', 't1'], 'draw', ['w', 'h0'], ['w', 't2'],
            'draw', ['w', 't3'], 'draw', ['w', 't6']);
        const before = game.state();
        assert.equal(prove(before), 'lost');
        play(game, 'recycle');
        const state = game.state();
        assert.equal(state.moves, 19);
        assert.equal(state.stock.length, 16);
        assert.equal(prove(state), 'lost');
        assert.deepEqual(state, game.state());
        assert.ok(game.undo());
        assert.deepEqual(before, game.state());
    }
});

test('死局证明：第 1151 局提示已空，实际可以从收牌堆连借两张、挪列、回收后获胜', async () => {
    const game = await createSolitaire({ seed: 1151, draw: 3 });
    play(game, 'draw', 'draw', ['w', 't0'], ['w', 't4'], ['w', 'h0'], 'draw', 'draw',
        ['w', 'h0'], ['w', 't0'], ['t6', 't0'], ['t6', 'h1'], ['t1', 'h1'], 'draw',
        'draw', ['w', 't2'], 'draw', 'draw', 'recycle', 'draw', 'draw', 'draw',
        ['w', 'h2'], 'draw', 'draw', 'draw', ['w', 'h2'], ['w', 'h2'], ['t2', 'h2'],
        ['t0', 't6', 4], ['t4', 't0', 2]);
    assert.equal(game.hint(), null);
    assert.equal(game.state().stock.length, 0);
    assert.equal(prove(game.state()), 'won');
    // Independent legal replay in the actual WASM, not just a predicted result.
    play(game, ['h2', 't2'], ['h2', 't6'], ['t1', 't6']);
    for (let i = 0; i < 200 && game.state().status !== 'won'; i++) {
        const move = game.hint();
        assert.ok(move);
        if (move.action === 'move') play(game, [move.from, move.to, move.count]);
        else play(game, move.action);
    }
    assert.equal(game.state().status, 'won');
});

test('死局证明：发牌堆暂空不等于失败，按翻一张与翻三张的拉斯维加斯遍数区分', async () => {
    const game = await createSolitaire({ seed: 113, draw: 1 });
    for (const scoring of ['standard', 'vegas']) {
        game.newGame(113, { scoring });
        play(game, ...Array(24).fill('draw'));
        assert.equal(prove(game.state()), scoring === 'standard' ? 'won' : 'lost');
    }
    game.newGame(1029, { draw: 3, scoring: 'vegas' });
    const pass = Array(8).fill('draw');
    play(game, ...pass, 'recycle', ...pass);
    const second = game.state();
    assert.equal(second.pass, 2);
    assert.equal(prove(second), 'won');
    play(game, 'recycle', ...pass);
    const third = game.state();
    assert.deepEqual(second.waste, third.waste);
    assert.equal(third.pass, 3);
    assert.equal(prove(third), 'lost');
});

test('死局证明：手动翻开与自动翻开同样可解，不能修改玩家的暗牌', async () => {
    const game = await createSolitaire({ seed: 6, draw: 3, autoFlip: false });
    play(game, ['t5', 't4']);
    const unflipped = game.state();
    assert.equal(unflipped.hidden[5], unflipped.tableau[5].length);
    assert.equal(prove(unflipped), 'won');
    assert.deepEqual(unflipped, game.state());
    assert.ok(game.flip(5));
    assert.equal(prove(game.state()), 'won');
});

test('死局证明：节点、时间预算不足或快照不完整均不判负', async () => {
    const game = await createSolitaire({ seed: 7241, draw: 3 });
    play(game, ['t3', 't0']);
    const state = game.state();
    assert.ok(game.canMove('t0', 't3'));
    assert.equal(proveSolitaire(state, { maxNodes: 1 }), 'unknown');
    assert.equal(proveSolitaire(state, { maxMs: 0 }), 'unknown');
    assert.equal(prove({ ...state, stock: state.stock.slice(1) }), 'unknown');
    assert.equal(prove(state), 'lost');
});

test('死局证明：已验证的牌局也可能因错过拉斯维加斯废牌而失败，撤消可恢复', async () => {
    const game = await createSolitaire({ seed: 506156, draw: 1, scoring: 'vegas' });
    play(game, 'draw', 'draw', ['w', 't1'], ['t3', 't1'], 'draw', 'draw', 'draw',
        ['w', 'h0'], 'draw', 'draw', ['w', 'h0'], 'draw', ['w', 't6'], 'draw', 'draw');
    const before = game.state();
    assert.ok(game.canMove('w', 'h1'));
    assert.ok(game.draw()); // Once this card is buried, Vegas draw-one cannot recycle.
    assert.equal(prove(game.state()), 'lost');
    assert.ok(game.undo());
    assert.deepEqual(game.state(), before);
    play(game, ['w', 'h1']);
    for (let i = 0; i < 320 && game.state().status !== 'won'; i++) {
        const move = game.hint();
        assert.ok(move);
        if (move.action === 'move') play(game, [move.from, move.to, move.count]);
        else play(game, move.action);
    }
    assert.equal(game.state().status, 'won');
});
