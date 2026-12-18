import { DEAL_POOLS } from './deal-pools.js';

function poolFor(draw, scoring) {
    if ((draw !== 1 && draw !== 3) || !['none', 'standard', 'vegas'].includes(scoring)) {
        throw new RangeError('未知的纸牌规则');
    }
    // 不计分和标准计分均可无限回收，拉斯维加斯则有一遍或三遍的限制。
    return DEAL_POOLS[(scoring === 'vegas' ? 'vegas' : 'standard') + draw];
}

export function isVerifiedDeal(seed, draw, scoring) {
    return poolFor(draw, scoring).includes(seed);
}

export function chooseVerifiedDeal(draw, scoring, previousSeed) {
    const pool = poolFor(draw, scoring);
    const skip = pool.indexOf(previousSeed);
    // 直接跳过刚发过的编号，不反复抽取，即使随机数连续相同也不会卡住。
    const choices = skip === -1 ? pool.length : pool.length - 1;
    const index = crypto.getRandomValues(new Uint32Array(1))[0] % choices;
    return pool[skip !== -1 && index >= skip ? index + 1 : index];
}
