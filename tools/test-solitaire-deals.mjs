import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSolitaire } from '../res/sites/solitaire/solitaire-core.js';
import { DEAL_POOLS } from '../res/sites/solitaire/deal-pools.js';
import { chooseVerifiedDeal, isVerifiedDeal } from '../res/sites/solitaire/verified-deals.js';

const proofs = JSON.parse(readFileSync(new URL('./solitaire-proofs.json', import.meta.url), 'utf8'));

// 直接执行记录的具体动作，不调用提示、自动归位或生成器；出错时报告牌局和步骤。
async function replay(seed, draw, scoring, autoFlip, proof) {
    const game = await createSolitaire({ seed, draw, scoring, autoFlip });
    const actions = proof.split(' ');
    for (const [i, step] of actions.entries()) {
        let ok;
        if (step === 'd') ok = game.draw();
        else if (step === 'r') ok = game.recycle();
        else if (/^f[0-6]$/.test(step)) {
            if (autoFlip) continue;
            ok = game.flip(Number(step[1]));
        } else {
            assert.match(step, /^(w|t[0-6]|h[0-3]):(t[0-6]|h[0-3])(:[0-9]+)?$/);
            const [from, to, count = 1] = step.split(':');
            ok = game.move(from, to, Number(count));
        }
        if (!ok) assert.fail(`第 ${seed} 局 ${draw}/${scoring}/${autoFlip} 第 ${i + 1} 步不合法：${step}`);
    }
    const end = game.state();
    assert.equal(end.seed, seed);
    assert.equal(end.maxPasses, scoring === 'vegas' ? draw : 0);
    if (end.maxPasses) assert.ok(end.pass <= end.maxPasses);
    assert.equal(end.status, 'won', `第 ${seed} 局未胜利`);
    assert.deepEqual(end.foundations.map(slot => slot.rank), [13, 13, 13, 13]);
}

test('可解牌局：四个牌池各不少于 64 局，编号全局唯一，证明逐一对应', () => {
    assert.deepEqual(Object.keys(DEAL_POOLS).sort(), ['standard1', 'standard3', 'vegas1', 'vegas3']);
    assert.deepEqual(Object.keys(proofs).sort(), Object.keys(DEAL_POOLS).sort());
    const seeds = Object.values(DEAL_POOLS).flat();
    assert.equal(new Set(seeds).size, seeds.length);
    for (const [key, pool] of Object.entries(DEAL_POOLS)) {
        assert.ok(pool.length >= 64);
        assert.equal(pool.length, proofs[key].length);
    }
});

for (const draw of [1, 3]) {
    for (const scoring of ['standard', 'none', 'vegas']) {
        const key = (scoring === 'none' ? 'standard' : scoring) + draw;
        test(`可解牌局：翻 ${draw} 张 / ${scoring}，逐局验证自动和手动翻开均可胜利`, async () => {
            for (const [i, seed] of DEAL_POOLS[key].entries()) {
                await replay(seed, draw, scoring, false, proofs[key][i]);
                await replay(seed, draw, scoring, true, proofs[key][i]);
            }
        });
    }
}

test('可解牌局：按规则选池，穷举抽取下标，任何上一局均不会立即重复', t => {
    let index = 0;
    t.mock.method(crypto, 'getRandomValues', buffer => buffer.fill(index));
    for (const draw of [1, 3]) {
        for (const scoring of ['standard', 'none', 'vegas']) {
            const pool = DEAL_POOLS[(scoring === 'none' ? 'standard' : scoring) + draw];
            for (const seed of Object.values(DEAL_POOLS).flat()) {
                assert.equal(isVerifiedDeal(seed, draw, scoring), pool.includes(seed));
            }
            for (const previous of [undefined, 2147483647, ...pool]) {
                const expected = pool.filter(seed => seed !== previous);
                const actual = new Set();
                for (index = 0; index < expected.length; index++) {
                    actual.add(chooseVerifiedDeal(draw, scoring, previous));
                }
                assert.deepEqual(actual, new Set(expected));
            }
        }
    }
    assert.throws(() => chooseVerifiedDeal(2, 'standard'), RangeError);
    assert.throws(() => chooseVerifiedDeal(3, 'unknown'), RangeError);
});
