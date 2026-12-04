// Ned the Pharmacist, 16-bit: shoulder-length light-brown hair, full beard, white short-sleeve zip coat (notched lapels, pockets,
// mid-thigh hem) over a lavender shirt with rolled sleeves, grey jeans, brown boots, clip-on badge (blue/white/green; only 3 px wide at 48 px tall, too small to carry the word "Ned").
// 48 px tall, facing right, feet at (0,0).
import { drawHuman } from './rig.js';

// head rows = pre (cols 0-4) + face (cols 5-12) + post (cols 13-14); long hair falls on the back (left) side
const hr = (pre, face, post) => pre + face + post;
const HEAD = [
  '....ooooooo....',
  '..ooHHHHHHHoo..',
  '.oHHhhhhhhhhHo.',
  '.ohhhhhhhhhhho.',
  '.ohhhhhhsssshho',
  hr('.ohhh', 'gggssggg', 'so'),
  hr('.ohhd', 'ssssssss', 'o.'),
  hr('.ohhd', 'ssssssss', 'o.'),
  hr('.ohhd', 'ssssssss', 'so'),
  hr('.ohhd', 'gssssssg', 'o.'),
  hr('.ohhg', 'gggggggg', 'o.'),
  hr('.ohhg', 'gggggggg', 'o.'),
  hr('.ohhg', 'gggdddgg', 'o.'),
  hr('.ohhH', 'GGGGGGGG', 'o.'),
];
const TORSO = [
  '.oooooooooo.',
  'owwwwwWWvVvo',
  'owwwwwWvvVWo',
  'owwwwwWvvdWo',
  'owwwwWBBBdWo',
  'owwwwwyyydWo',
  'owwwwwyyydWo',
  'owwwwwGGGdWo',
  'owwwwwwwwdWo',
  'owwwwwwwwdwo',
  'owwwwwwwwdwo',
  'owwwwwwwwdwo',
  'owsssswwwdwo',
  'owsWWswwwdwo',
  'owsWWswwwdwo',
  'owsWWswwwdwo',
  'owssssswwdwo',
  'owwwwwwwwdwo',
  'owwwwwwwwdso',
  'owwwwwwwwdso',
  'osssssssssso',
  'oooooooooooo',
];
const LEG = { o: 'ink0', H: 'brown4', h: 'brown5', g: 'brown3', G: 'brown2', s: 'skinL4', d: 'skinL3', e: 'skinL2', k: 'skinL1' };
const TLEG = { o: 'ink0', w: 'white4', W: 'white5', s: 'white3', d: 'white2', v: 'purple5', V: 'purple4', B: 'blue3', y: 'white5', G: 'green3' };

export const NED_LOOK = {
  k: 1, thick: 7, hipY: 17, hip: [1, -3], shY: 32, shX: 0, legW: 3, armW: 3, armL: 15, handS: 3,
  leg: { c: 'grey2', hi: 'grey3', lo: 'grey1' }, arm: { c: 'purple5', hi: 'white5', lo: 'purple4' }, hand: 'skinL4',
  shoe: { w: 6, h: 3, c: 'brown3', s: 'ink2' },
  torso: { rows: TORSO, leg: TLEG, x: -6, y: -35 },
  head: { rows: HEAD, leg: LEG, x: -6, y: -48, eyes: [{ x: 5, y: 6 }, { x: 10, y: 6 }], mouth: { x: 9, y: 12, w: 3 } },
  eyeBg: 'white5',
  prop: { rows: ['WWW', 'bbb', 'bcb', 'bbb'], leg: { W: 'white5', b: 'orange4', c: 'orange2' } },
};

export const ned = { id: 'ned', height: 48, width: 20, draw(ctx, a) { drawHuman(ctx, a, NED_LOOK); } };
