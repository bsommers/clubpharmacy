// Ned the Pharmacist, 16-bit: white knee-length lab coat, teal shirt, maroon tie, rectangular glasses, cowlick, moustache,
// pill-bottle bandolier, name tag, navy slacks, white sneakers.  48 px tall, facing right, feet at (0,0).
import { drawHuman } from './rig.js';

const j = (...p) => p.join('');
const HEAD = [
  '.....oo........',
  '....oHHoooo....',
  '..ooHHhhhhhoo..',
  '.ohhhhhhhhhhho.',
  '.ohhhhhhssssso.',
  '.ohhoooooooooo.',
  j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'),
  j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'),
  j('.ohdo', 'sss', 'oo', 'sss', 'o', '.'),
  '.ohsoooooooooo.',
  '.ohssssssssssdo',
  '.ohsssssggggggo',
  '.ohssssssskksso',
  '..ooooooooooo..',
];
const TORSO = [
  '.oooooooooo.',
  'owwwwwWuttto',
  'opwwwwWutrto',
  'owpwwwWdtrto',
  'owwpwwWdtrto',
  'owwbpwWdtrto',
  'ownnbpWdtrto',
  'owwwbbpdtrto',
  'owwwwwwpttto',
  'owwwwwwdpwwo',
  'owwwwwwdwpwo',
  'owwwwwwdwbpo',
  'owwwwwwdwbbo',
  'owwwwwwdwwwo',
  'owwwwwwdwwwo',
  'owwwwwwdwwwo',
  'owwwwwwdwwso',
  'owwwwwsdwwso',
  'owwwwwsdwsso',
  'oswwwssdssso',
  'ossssssdssso',
  'oooooooooooo',
];
const LEG = { o: 'ink0', H: 'brown4', h: 'brown3', g: 'brown2', s: 'skinL4', d: 'skinL3', e: 'skinL2', k: 'skinL1' };
const TLEG = { o: 'ink0', w: 'white4', W: 'white5', s: 'white3', d: 'white2', t: 'teal3', u: 'teal2', r: 'red1', p: 'brown2', b: 'orange3', n: 'blue3' };

export const NED_LOOK = {
  k: 1, thick: 7, hipY: 17, hip: [1, -3], shY: 32, shX: 0, legW: 3, armW: 3, armL: 15, handS: 3,
  leg: { c: 'blue2', hi: 'blue3', lo: 'blue1' }, arm: { c: 'white4', hi: 'white5', lo: 'white2' }, hand: 'skinL4',
  shoe: { w: 6, h: 3, c: 'white4', s: 'grey3' },
  torso: { rows: TORSO, leg: TLEG, x: -6, y: -35 },
  head: { rows: HEAD, leg: LEG, x: -6, y: -48, eyes: [{ x: 5, y: 6 }, { x: 10, y: 6 }], mouth: { x: 9, y: 12, w: 3 } },
  eyeBg: 'white5',
  prop: { rows: ['WWW', 'bbb', 'bcb', 'bbb'], leg: { W: 'white5', b: 'orange4', c: 'orange2' } },
};

export const ned = { id: 'ned', height: 48, width: 20, draw(ctx, a) { drawHuman(ctx, a, NED_LOOK); } };
