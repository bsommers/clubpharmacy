// Pixel allies and NPCs: Super Colby, Tripper Dipper (+ hypnotised), Lady Melanie, Sam Wilner, Dumb Bunny. Same rig as Ned.
import { drawHuman } from './rig.js';

const j = (...p) => p.join('');
const rep = (c, n) => c.repeat(n);
const mk = (id, height, width, look) => ({ id, height, width, draw(ctx, a) { drawHuman(ctx, a, look); } });
const wave = (t, i, s = 6) => (Math.floor(t * s + i / 3) & 1);

// ---------------- Super Colby (34 px): chubby orange tabby, blue shirt, red/yellow shield "C", orange cape ----------------
const CB_HEAD = [
  '..oo....oo...', '.oOOo..oOOo..', 'oOOOOoooOOOOo', 'oOOSOOOOOSOOo', 'oOOOOOOOOOOOo', 'oOOOOOOOOOOOo', 'oOOOOOOOOOOOo',
  j('oD', 'OOOOOO', 'mmmp', 'o'), j('oD', 'OOOOO', 'mmmmm', 'o'), j('.oD', 'OOOOOO', 'mmm', 'o'), '..oooooooooo.',
];
const CB_TORSO = [
  '..oooooooooo..', '.oBbbbbbbbbbbo', j('oB', 'bbbb', 'yyyy', 'bbb', 'o'), j('oB', 'bbbb', 'yrry', 'bbb', 'o'), j('oB', 'bbbb', 'yryy', 'bbb', 'o'),
  j('oB', 'bbbb', 'yrry', 'bbb', 'o'), j('oB', 'bbbbb', 'yy', 'bbbd', 'o'), j('oB', rep('b', 10), 'do'), j('oB', rep('b', 10), 'do'),
  j('ob', rep('b', 10), 'do'), j('od', rep('d', 11), 'o'), j('.o', rep('d', 10), 'o.'), '..oooooooooo..',
];
const COLBY = {
  k: 0.7, thick: 8, hipY: 10, hip: [1, -3], shY: 21, shX: 0, legW: 3, armW: 3, armL: 11, handS: 3,
  leg: { c: 'orange4', hi: 'orange5', lo: 'orange3' }, arm: { c: 'blue3', hi: 'blue4', lo: 'blue2' }, hand: 'orange4',
  shoe: { w: 5, h: 2, c: 'orange4' },
  torso: { rows: CB_TORSO, leg: { o: 'ink0', b: 'blue3', B: 'blue4', d: 'blue2', y: 'yellow4', r: 'red3' }, x: -7, y: -24 },
  head: { rows: CB_HEAD, leg: { o: 'ink0', O: 'orange4', D: 'orange3', S: 'orange2', m: 'orange5', p: 'pink3' }, x: -6, y: -34, eyes: [{ x: 3, y: 4 }, { x: 8, y: 4 }], mouth: { x: 8, y: 8, w: 3 } },
  eyeBg: 'white5', pupil: 'green3',
  back(ctx, e) {
    if (e.P.lie) return;
    const { R } = e.m;
    for (let i = 0; i < 13; i++) { const y = -23 + i, xr = -7, xl = -9 - Math.floor(i / 3) - wave(e.t, i); R(xl - 1, y, 1, 1, 'ink0'); R(xl, y, xr - xl + 1, 1, i < 2 ? 'orange3' : i % 2 ? 'orange2' : 'orange3'); }
  },
};

// ---------------- Tripper Dipper (39 px): brown tabby, green+black suit, domino mask, white gloves, ring emblem ----------------
const TD_HEAD = [
  '..oo.....oo..', '.oBBo...oBBo.', 'oBBBBooooBBBo', 'oBSBBBBBBBSBo', 'oBBBgggggBBBo', 'oBBBgggggBBBo', 'oBBBgggggBBBo',
  j('oD', 'BBBBB', 'mmmp', 'o'), j('oD', 'BBBB', 'mmmmm', 'o'), j('.oD', 'BBBBB', 'mmm', 'o'), '..oooooooooo.',
];
const TD_TORSO = [
  '..oooooooooo.', '.oggggggggggo', j('og', 'ggg', 'eeeee', 'ggo'), j('og', 'gg', 'eGGGGGe', 'go'), j('og', 'gg', 'eG', 'ggg', 'Ge', 'go'),
  j('og', 'gg', 'eG', 'ggg', 'Ge', 'go'), j('og', 'gg', 'eGGGGGe', 'go'), j('og', 'ggg', 'eeeee', 'ggo'), j('oi', rep('g', 9), 'io'),
  j('oi', rep('g', 9), 'io'), j('oi', rep('i', 9), 'io'), j('oi', rep('i', 9), 'io'), j('oi', rep('i', 9), 'io'), '.oooooooooooo',
];
const TD_HEAD_FIX = TD_HEAD.map((r) => r.padEnd(13, '.'));
const TRIPPER = {
  k: 0.85, thick: 7, hipY: 14, hip: [1, -3], shY: 27, shX: 0, legW: 3, armW: 3, armL: 13, handS: 3, canHypno: true,
  leg: { c: 'ink2', hi: 'ink3', lo: 'ink1' }, arm: { c: 'green2', hi: 'green3', lo: 'green1' }, hand: 'white5',
  shoe: { w: 6, h: 3, c: 'ink2' },
  torso: { rows: TD_TORSO.map((r) => r.padEnd(13, '.')), leg: { o: 'ink0', g: 'green2', G: 'green4', e: 'green5', i: 'ink2' }, x: -6, y: -29 },
  head: { rows: TD_HEAD_FIX, leg: { o: 'ink0', B: 'brown4', S: 'brown2', D: 'brown3', m: 'tan5', p: 'pink3', g: 'green2' }, x: -6, y: -39, eyes: [{ x: 4, y: 4 }, { x: 8, y: 4 }], mouth: { x: 8, y: 8, w: 3 } },
  eyeBg: 'white5', pupil: 'ink0',
  tweak(p, a, pose) {
    if (a && a.variant === 'hypnotised') { // sleepwalker: arms out, head drooped, slow shuffle
      if (pose === 'idle' || pose === 'walk' || pose === 'enter' || !pose) { p.fa = [14, 3]; p.ba = [13, 5]; p.hy = 2; p.hx = 1; p.lean = 2; p.bob = 0; if (pose === 'walk') { const f = Math.floor((a.t || 0) * 3) & 1; p.fl = [f ? 3 : -2, 0, 0]; p.bl = [f ? -3 : 2, 0, 0]; } }
    }
  },
  back(ctx, e) { // tail
    if (e.P.lie) return;
    const { m, t } = e, w = Math.floor(t * 3) & 1;
    m.limb([[-5, -13], [-9, -13 - w], [-11, -20 + w]], 2, 'brown4', null, 'brown2');
  },
};

// ---------------- Lady Melanie (42 px): grey curls, glasses, paper cup hat, blue cardigan, floral blouse, khakis ----------------
const ML_HEAD = [
  '.....ooooo....', '.....oWWWo....', '.....oWWWo....', '..ooooooooooo.', '.oGGGGGGGGGGo.', 'oGGgGGGGGGGGGo', 'oGgGssssssssoo', j('oGGGs', 'sss', 'oo', 'sss', 'o'),
  j('oGgDs', 'sss', 'oo', 'sss', 'o'), j('.oGDs', 'sss', 'oo', 'sss', 'o'), '.ooGsooooooooo', j('.oGGsssssssspo'), j('.oGGsssskkksso'), '..oooooooooooo',
];
const ML_TORSO = [
  '.oooooooooo.', 'obbbbbbbppbo', 'obbbbbbpFpbo', 'obbbbbbFpFbo', 'obbBbbbpFpbo', 'obbBbbbbbbbo', 'obbBbbbbbbbo', 'obbbbbbbbbdo', 'obbbbbbbbbdo', 'obbbbbbbbbdo',
  'oddddddddddo', '.oooooooooo.',
];
const MEL = {
  k: 0.9, thick: 7, hipY: 15, hip: [1, -3], shY: 27, shX: 0, legW: 3, armW: 3, armL: 13, handS: 3,
  leg: { c: 'tan4', hi: 'tan5', lo: 'tan3' }, arm: { c: 'blue3', hi: 'blue4', lo: 'blue2' }, hand: 'skinL4',
  shoe: { w: 6, h: 3, c: 'brown3' },
  torso: { rows: ML_TORSO, leg: { o: 'ink0', b: 'blue3', B: 'blue4', d: 'blue2', p: 'pink4', F: 'yellow4' }, x: -6, y: -30 },
  head: { rows: ML_HEAD, leg: { o: 'ink0', W: 'white5', G: 'white2', g: 'white4', s: 'skinL4', D: 'skinL3', k: 'skinL1', p: 'skinL3' }, x: -7, y: -43, eyes: [{ x: 5, y: 7 }, { x: 10, y: 7 }], mouth: { x: 9, y: 12, w: 3 } },
  eyeBg: 'white5', pupil: 'ink0',
  front(ctx, e, hx, hy) { const { R } = e.m; R(hx + 6, hy, 3, 1, 'red3'); R(hx + 5, hy + 2, 5, 1, 'white3'); }, // cup rim stripe
};

// ---------------- Detective Sam Wilner (48 px): dark canvas jacket, badge patch, grey scarf, jeans, stubble ----------------
const SM_HEAD = [
  '....oooooo.....', '..ooHhhhhhoo...', '.ohhhhhhhhhho..', '.ohhhhhhhhhhho.', '.ohhhhssssssso.', '.ohhhsssssssso.', j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'), j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'), j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'),
  '.ohsoooooooooo.', '.ohssssssssssdo', '.ohsssbbbsbbsbo', '.ohsbbbbkkkbbso', '..ooooooooooo..',
];
const SM_TORSO = [
  '.oooooooooo.', 'oggggggGGGGo', 'oggggggGyGgo', 'ogJJggggGGgo', 'ogJJJgggggdo', 'ogggggggggdo', 'ogggggggggdo', 'ogggggggggdo', 'ogggggggggdo',
  'ogggggggggdo', 'ogggggggggdo', 'ogggggggggdo', 'oddddddddddo', 'oooooooooooo',
];
const SAM = {
  k: 1, thick: 7, hipY: 15, hip: [1, -3], shY: 33, shX: 0, legW: 3, armW: 3, armL: 15, handS: 3,
  leg: { c: 'blue2', hi: 'blue3', lo: 'blue1' }, arm: { c: 'brown2', hi: 'brown3', lo: 'brown1' }, hand: 'skinL3',
  shoe: { w: 6, h: 3, c: 'brown3' },
  torso: { rows: SM_TORSO, leg: { o: 'ink0', g: 'brown2', G: 'brown3', d: 'brown1', y: 'yellow4', J: 'grey4' }, x: -6, y: -36 },
  head: { rows: SM_HEAD, leg: { o: 'ink0', H: 'ink4', h: 'ink3', s: 'skinL3', d: 'skinL2', b: 'skinL2', k: 'skinL1' }, x: -6, y: -49, eyes: [{ x: 5, y: 6 }, { x: 10, y: 6 }], mouth: { x: 9, y: 12, w: 3 } },
  eyeBg: 'white5', pupil: 'ink0',
};

// ---------------- Dumb Bunny (31 px): vintage rubber-face plush rabbit, cream body, pink inner ears, cross-eyed ----------------
const DB_HEAD = [
  '..oo..oo.....', '.oPPo.oPPo...', '.oPPo.oPPo...', '.oPPo.oPPo...', '.oCCooCCo....', '.oCCCCCCCooo.', 'oCCCCCCCCCCCo', 'oCCCCCCCCCCCo',
  'oCCCCCCCCCCCo', 'oCCCCCCCCCCCo', j('oC', rep('C', 7), 'rr', 'Co'), j('oC', rep('C', 6), 'pppp', 'o'), j('.oC', rep('C', 9), 'o'), '..ooooooooo..',
];
const DB_TORSO = [
  '.oooooooooo.', 'oCCCCCCCCCCo', 'oCCCCCCCCCdo', 'oCCCCCCCCCdo', 'oCCCCSCCCCdo', 'oCCCCSCCCCdo', 'oddddddddddo', '.oooooooooo.',
];
const BUNNY = {
  k: 0.6, thick: 6, hipY: 8, hip: [1, -3], shY: 15, shX: 0, legW: 3, armW: 3, armL: 9, handS: 3,
  leg: { c: 'tan5', hi: 'white5', lo: 'tan4' }, arm: { c: 'tan5', hi: 'white5', lo: 'tan4' }, hand: 'tan5',
  shoe: { w: 5, h: 2, c: 'pink4' },
  torso: { rows: DB_TORSO, leg: { o: 'ink0', C: 'tan5', d: 'tan4', S: 'tan3' }, x: -6, y: -16 },
  head: { rows: DB_HEAD, leg: { o: 'ink0', C: 'tan5', P: 'pink4', r: 'red3', p: 'pink3' }, x: -6, y: -31, eyes: [{ x: 3, y: 7, p: 'r' }, { x: 8, y: 7, p: 'l' }], mouth: { x: 9, y: 11, w: 2 } },
  eyeBg: 'white5', pupil: 'ink0',
};

export const colby = mk('super-colby', 34, 20, COLBY);
export const tripper = mk('tripper-dipper', 39, 20, TRIPPER);
export const melanie = mk('lady-melanie', 42, 20, MEL);
export const sam = mk('sam-wilner', 48, 20, SAM);
export const bunny = mk('dumb-bunny', 31, 18, BUNNY);
export const LOOKS = { 'super-colby': COLBY, 'tripper-dipper': TRIPPER, 'lady-melanie': MEL, 'sam-wilner': SAM, 'dumb-bunny': BUNNY };
