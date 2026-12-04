// Pixel gang: rat-grunt, fencing-ferret, ferret-captain, parkway-raccoon, big-ringtail, toilet-hat (+ shared ratHead). Owner pixel-villains.
import { px } from '../../pix.js';
import { blk, tline, eye, biped } from './rig.js';

const sway = (a) => ((a.t || 0) * 3 | 0) & 1;
/** Rat head centred at (x,y): o {r, er, fur, snout, ear, earIn, red, angry, helm(ctx,x,y,r)}. */
export function ratHead(ctx, x, y, m, o) {
  const r = o.r, er = o.er || 3, atk = m === 'atk', sn = o.sn || 5;
  blk(ctx, x - r, y - r - er + 1, er + 1, er + 1, o.ear); px(ctx, x - r + 1, y - r - er + 2, er - 1, er - 1, o.earIn);
  blk(ctx, x - 1, y - r - er, er + 1, er + 1, o.ear); px(ctx, x, y - r - er + 1, er - 1, er - 1, o.earIn);
  blk(ctx, x - r, y - r + 1, 2 * r, 2 * r - 2, o.fur);
  blk(ctx, x + r - 3, y - 1, sn, 4, o.snout || o.fur);
  px(ctx, x + r + sn - 4, y - 1, 2, 2, 'pink3');
  eye(ctx, x + 1, y - 3, m, o.red ? 'red' : 'white');
  if (o.angry && m !== 'ko' && m !== 'calm') { px(ctx, x, y - 5, 2, 1, 'ink0'); px(ctx, x + 2, y - 4, 3, 1, 'ink0'); }
  if (atk) { px(ctx, x + r - 2, y + 3, sn - 1, 3, 'red1'); px(ctx, x + r - 2, y + 3, 2, 1, 'white5'); px(ctx, x + r + 1, y + 3, 2, 1, 'white5'); }
  else px(ctx, x + r - 1, y + 3, 2, 2, 'white5');
  if (o.helm) o.helm(ctx, x, y, r);
}
const rod = (ctx, x, y, d, len, spec, w = 2) => tline(ctx, x, y, Math.round(x + d[0] * len), Math.round(y + d[1] * len), w, spec);

// ---- rat grunt: scrap helmet, club ----
const RAT = { legH: 9, legW: 3, torH: 12, torW: 9, hipDx: 2, armLen: 8, armW: 3, fur: 'brown3', body: 'steel3', shoe: 'brown1', hand: 'pink4', headUp: 5, thick: 10,
  head: (c, x, y, m) => ratHead(c, x, y, m, { r: 5, er: 2, fur: 'brown3', snout: 'brown4', ear: 'brown3', earIn: 'pink4', angry: true,
    helm: (cc, hx, hy, r) => { blk(cc, hx - r, hy - r - 1, 2 * r, 4, 'steel3'); px(cc, hx - r + 1, hy - r + 1, 2 * r - 2, 1, 'ink0'); px(cc, hx + 1, hy - r - 1, 1, 1, 'white5'); } }),
  tail: (c, x, y, f, a) => tline(c, x, y, x - 5, y + (sway(a) ? -4 : -2), 2, 'pink4'),
  torsoFx: (c, x, y, w, h) => { px(c, x + 1, y + 4, w - 2, 1, 'ink0'); px(c, x + 2, y + 1, 1, 1, 'white5'); px(c, x + w - 3, y + 1, 1, 1, 'white5'); },
  weapon: (c, x, y, d) => { rod(c, x, y, d, 11, 'brown3'); const e = [Math.round(x + d[0] * 12), Math.round(y + d[1] * 12)]; blk(c, e[0] - 1, e[1] - 1, 4, 4, 'steel4'); } };

// ---- ferrets ----
function ferretHead(c, x, y, m, cap) {
  const r = 5;
  blk(c, x - r + 1, y - r - 1, 3, 3, 'tan4'); blk(c, x - 1, y - r - 2, 3, 3, 'tan4');
  blk(c, x - r, y - r + 1, 2 * r, 2 * r - 2, 'tan4'); blk(c, x + r - 2, y, 5, 4, 'tan5'); px(c, x + r + 1, y, 2, 2, 'ink0');
  px(c, x, y - 3, 8, 3, 'brown1'); eye(c, x + 2, y - 3, m, 'white');
  if (m === 'atk') { px(c, x + r - 1, y + 3, 4, 2, 'red1'); } else px(c, x + r - 1, y + 3, 3, 1, 'ink0');
  if (!cap) { for (let i = -r; i <= r + 3; i += 2) px(c, x + i, y - r + 1, 1, 2 * r - 1, 'steel4'); px(c, x - r, y - 1, 2 * r + 4, 1, 'steel4'); px(c, x - r, y + 2, 2 * r + 4, 1, 'steel4'); px(c, x - r, y - r + 1, 2 * r + 4, 1, 'steel5'); }
  else { blk(c, x - r - 1, y - r - 3, 2 * r + 4, 3, 'blue2'); blk(c, x - r - 3, y - r - 1, 2 * r + 8, 2, 'blue1'); px(c, x - r - 3, y - r, 2 * r + 8, 1, 'yellow3'); px(c, x + 1, y - r - 2, 2, 2, 'yellow4'); px(c, x - r, y - 3, r + 1, 1, 'ink0'); px(c, x + 2, y - 4, 3, 3, 'ink0'); }
}
const FER = { legH: 15, legW: 3, torH: 16, torW: 8, hipDx: 2, armLen: 11, armW: 3, fur: 'white3', body: 'white4', shoe: 'brown2', hand: 'brown1', headUp: 6, thick: 9, stride: 3,
  head: (c, x, y, m) => ferretHead(c, x, y, m, false),
  tail: (c, x, y, f, a) => { tline(c, x, y, x - 6, y - (sway(a) ? 4 : 2), 3, 'tan4'); },
  torsoFx: (c, x, y, w) => { px(c, x + 2, y + 2, 1, 9, 'steel3'); px(c, x + 4, y + 5, 2, 2, 'red3'); },
  weapon: (c, x, y, d) => { rod(c, x, y, d, 22, 'steel4', 1); px(c, x - 1, y - 1, 3, 3, 'yellow4'); } };
const CAPT = { ...FER, legH: 21, legW: 4, torH: 21, torW: 12, hipDx: 3, armLen: 14, armW: 4, fur: 'blue2', body: 'blue2', shoe: 'ink2', hand: 'tan4', headUp: 8, thick: 12, shoeW: 6,
  head: (c, x, y, m) => ferretHead(c, x, y, m, true),
  tail: (c, x, y, f, a) => tline(c, x, y, x - 7, y - (sway(a) ? 5 : 3), 4, 'tan4'),
  torsoFx: (c, x, y, w, h) => { tline(c, x + 2, y + 1, x + w - 3, y + h - 2, 2, 'red3'); for (const k of [3, 8, 13]) px(c, x + w - 4, y + k, 2, 2, 'yellow4'); },
  weapon: (c, x, y, d) => { rod(c, x, y, d, 22, 'steel5', 2); blk(c, x - 2, y - 2, 5, 3, 'yellow3'); } };

// ---- raccoons ----
function coonHead(c, x, y, m, big) {
  const r = big ? 8 : 6, fur = big ? 'grey3' : 'grey4';
  if (!big) blk(c, x - r - 2, y - r + 1, 5, 2 * r - 1, 'purple3');
  blk(c, x - r + 1, y - r - 2, 4, 4, fur); blk(c, x + 1, y - r - 2, 4, 4, fur);
  blk(c, x - r, y - r + 1, 2 * r, 2 * r - 2, fur); blk(c, x + r - 3, y, 5, 4, 'white3'); px(c, x + r, y, 2, 2, 'ink0');
  px(c, x, y - 4, r + 3, 4, 'ink2'); eye(c, x + 2, y - 3, m, 'white');
  if (m === 'atk') { px(c, x + r - 2, y + 3, 4, 3, 'red1'); px(c, x + r - 2, y + 3, 2, 1, 'white5'); } else px(c, x + r - 2, y + 3, 4, 1, 'ink0');
}
function ringTail(c, x, y, a, big) {
  const n = big ? 5 : 4, w = big ? 5 : 4, s = sway(a); let px0 = x, py0 = y;
  for (let i = 0; i < n; i++) { const nx = px0 - 3, ny = py0 - 3 + (s && i > 1 ? 1 : 0); tline(c, px0, py0, nx, ny, w, i & 1 ? 'ink3' : (big ? 'grey3' : 'grey4')); px0 = nx; py0 = ny; }
}
const RACC = { legH: 14, legW: 3, torH: 16, torW: 10, hipDx: 3, armLen: 11, armW: 4, fur: 'ink3', body: 'purple3', shoe: 'white4', hand: 'ink2', headUp: 7, thick: 11, shoeW: 5,
  head: (c, x, y, m) => coonHead(c, x, y, m, false), tail: (c, x, y, f, a) => ringTail(c, x, y, a, false),
  torsoFx: (c, x, y, w) => { blk(c, x + 2, y + 9, w - 4, 4, 'purple2'); } };
const BIGR = { ...RACC, legH: 23, legW: 6, torH: 28, torW: 20, hipDx: 5, armLen: 17, armW: 6, fur: 'grey2', body: 'grey3', shoe: 'ink2', hand: 'grey2', headUp: 9, thick: 20, shoeW: 8,
  head: (c, x, y, m) => coonHead(c, x, y, m, true), tail: (c, x, y, f, a) => ringTail(c, x, y, a, true),
  torsoFx: (c, x, y, w, h) => { px(c, x + 3, y + 1, w - 6, h - 3, 'white3'); px(c, x + 3, y + h - 2, w - 6, 1, 'white2'); for (let i = 0; i < 5; i++) px(c, x + 4 + i * 2, y + 3 + (i < 3 ? i : 4 - i) * 2, 1, 1, 'yellow4'); blk(c, x + (w >> 1) - 1, y + 9, 3, 3, 'yellow3'); } };

// ---- toilet hat ----
function toiletHead(c, x, y, m, a) {
  const r = 6;
  blk(c, x - r - 6, y - r - 9, 7, 13, 'white3'); px(c, x - r - 7, y - r - 7, 9, 1, 'white2');                  // tank behind
  blk(c, x - r, y - r + 1, 2 * r, 2 * r - 2, 'skinL4'); px(c, x + r, y, 2, 2, 'skinL3');
  eye(c, x + 1, y - 2, m, 'white'); eye(c, x + 5, y - 2, m, 'white');
  if (m !== 'ko' && m !== 'calm') { px(c, x, y - 4, 4, 1, 'ink0'); px(c, x + 5, y - 4, 4, 1, 'ink0'); }
  px(c, x + 2, y + 2, 6, 2, 'brown2');                                                                          // moustache
  if (m === 'atk') px(c, x + 3, y + 4, 4, 2, 'red1'); else px(c, x + 3, y + 5, 4, 1, 'ink0');
  blk(c, x - r - 1, y - r - 6, 2 * r + 4, 6, 'white4');                                                       // bowl hat
  px(c, x - r + 1, y - r - 5, 2 * r, 1, 'blue4'); px(c, x - r + 2, y - r - 4, 2 * r - 2, 1, 'blue3');
  const d = ((a.t || 0) * 3 | 0) % 3; px(c, x + r + 3, y - r - 3 + d * 3, 1, 2, 'blue4');                        // drip
}
const TOIL = { legH: 15, legW: 3, torH: 17, torW: 10, hipDx: 3, armLen: 12, armW: 3, fur: 'green2', body: 'green3', shoe: 'brown1', hand: 'skinL4', headUp: 6, thick: 11, shoeW: 5,
  head: toiletHead,
  torsoFx: (c, x, y, w) => { px(c, x + (w >> 1), y, 1, 17, 'green1'); blk(c, x + 2, y + 6, 4, 4, 'green2'); },
  weapon: (c, x, y, d) => { rod(c, x, y, d, 14, 'brown3'); const e = [Math.round(x + d[0] * 15), Math.round(y + d[1] * 15)]; blk(c, e[0] - 2, e[1] - 2, 5, 5, 'red3'); } };

const mk = (id, name, height, width, cfg) => ({ id, name, height, width, draw: (ctx, a) => biped(ctx, a, cfg) });
export const GANG = [
  mk('rat-grunt', 'Rat Grunt', 34, 22, RAT),
  mk('fencing-ferret', 'Fencing Ferret', 44, 26, FER),
  mk('ferret-captain', 'Ferret Captain', 64, 36, CAPT),
  mk('parkway-raccoon', 'Parkway Raccoon', 47, 28, RACC),
  mk('big-ringtail', 'Big Ringtail', 72, 44, BIGR),
  mk('toilet-hat', 'Toilet Hat', 58, 30, TOIL),
];
