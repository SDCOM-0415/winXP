// 离线执行 node tools/generate-solitaire-deals.mjs。浏览器只需生成的编号表。
// 提示仅用于寻找候选路径。只有将完整的操作序列交给独立的游戏实例，
// 在每种适用设置下逐步合法执行、最终四堆全部收齐，才能收录该局。
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createSolitaire, loadSolitaireReplay } from '../res/sites/solitaire/solitaire-core.js';

const size = 64;
const pools = {};
const proofs = {};
const game = await createSolitaire();
let cursor = 0;

function candidate(seed, draw, scoring) {
    // 明确记录所有翻开动作，自动模式重放时由相应的移动自动完成。
    game.newGame(seed, { draw, scoring, autoFlip: false });
    for (let step = 0; step < 320; step++) {
        const next = game.hint();
        if (!next) break;
        if (next.action === 'move') assert.ok(game.move(next.from, next.to, next.count));
        else if (next.action === 'flip') assert.ok(game.flip(next.column));
        else if (next.action === 'draw') assert.ok(game.draw());
        else if (next.action === 'recycle') assert.ok(game.recycle());
        else throw new Error('未知操作');
    }
    return game.state().status === 'won' ? game.replay() : null;
}

async function verify(replay) {
    const modes = replay.scoring === 'vegas' ? ['vegas'] : ['standard', 'none'];
    for (const scoring of modes) {
        for (const autoFlip of [true, false]) {
            const actions = replay.actions.filter(action => !autoFlip || action.type !== 'flip');
            // loadSolitaireReplay 遇到非法操作会抛错，不调用提示或自动收牌。
            const check = await loadSolitaireReplay({ ...replay, scoring, autoFlip, actions });
            const end = check.state();
            assert.equal(end.status, 'won');
            assert.ok(end.foundations.every(slot => slot.rank === 13));
        }
    }
}

function pile({ type, index }) {
    if (type === 'waste') return 'w';
    return (type === 'tableau' ? 't' : 'h') + index;
}

// d 翻牌；r 回收；f2 翻开第 3 列；t2:h1 / w:t0 / t4:t1:3 表示来源、目标和可选张数。
function encode(action) {
    if (action.type === 'draw') return 'd';
    if (action.type === 'recycle') return 'r';
    if (action.type === 'flip') return 'f' + action.column;
    return pile(action.from) + ':' + pile(action.to) + (action.count > 1 ? ':' + action.count : '');
}

for (const scoring of ['standard', 'vegas']) {
    for (const draw of [1, 3]) {
        const key = scoring + draw;
        pools[key] = [];
        proofs[key] = [];
        while (pools[key].length < size) {
            // 步长与 100 万互质，整个筛选过程不重复使用候选编号。
            if (cursor >= 1000000) throw new Error('没有找到足够的已验证牌局');
            const seed = 1 + (1729 + 104729 * cursor++) % 1000000;
            const replay = candidate(seed, draw, scoring);
            if (!replay) continue;
            await verify(replay);
            pools[key].push(seed);
            proofs[key].push(replay.actions.map(encode).join(' '));
        }
    }
}

// 只在全部校验通过后写出文件；证明按编号表的下标一一对应，不再维护第二份编号。
const rows = ['// 由 tools/generate-solitaire-deals.mjs 离线生成。', 'export const DEAL_POOLS = {'];
for (const [key, seeds] of Object.entries(pools)) {
    rows.push('    ' + key + ': [');
    for (let i = 0; i < seeds.length; i += 8) rows.push('        ' + seeds.slice(i, i + 8).join(', ') + ',');
    rows.push('    ],');
}
rows.push('};', '');
await writeFile(new URL('../res/sites/solitaire/deal-pools.js', import.meta.url), rows.join('\n'));
await writeFile(new URL('./solitaire-proofs.json', import.meta.url), JSON.stringify(proofs, null, 2) + '\n');
