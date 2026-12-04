// 16-bit props, pickups and projectiles (ARCHITECTURE.md §14). Base at origin (y up = negative), centred in x, facing right. (pixel-stages-b)
// Sizes are the vector sizes x0.3. Palette names only, integer rects, discrete frames.
import { px, opx } from './pix.js';

export const PPROPS = {}; export const PPICKUPS = {}; export const PPROJECTILES = {};

const shadow = (c, w) => { const a = c.globalAlpha; c.globalAlpha = a * 0.35; px(c, -((w / 2) | 0) - 1, -2, w + 2, 3, 'ink0'); c.globalAlpha = a; };
function cracks(c, w, h, hp) {
  if (hp >= 0.67) return; const x = -(w >> 2);
  px(c, x, -h + 5, 1, 2, 'ink0'); px(c, x + 1, -h + 7, 1, 2, 'ink0'); px(c, x, -h + 9, 1, 2, 'ink0'); px(c, x - 1, -h + 11, 1, 2, 'ink0');
  if (hp < 0.34) { px(c, x + 2, -h + 9, 2, 1, 'ink0'); px(c, x + 4, -h + 10, 2, 1, 'ink0'); px(c, x + 6, -h + 11, 1, 3, 'ink0'); }
}
/** Wreck pile: low heap in the prop's two colours plus a few flung bits. */
function wreck(c, w, h, c1, c2, extra) {
  const hw = w >> 1, top = Math.max(3, (h / 4) | 0);
  shadow(c, w);
  px(c, -hw, -3, w, 3, 'ink0'); px(c, -hw + 1, -4, w - 2, 3, c1);
  px(c, -hw + 3, -top - 1, w - 8, top - 2, 'ink0'); px(c, -hw + 4, -top, w - 10, top - 3, c2);
  px(c, -hw + 4, -top, w - 10, 1, c1); px(c, 1, -top - 3, 5, 3, 'ink0'); px(c, 2, -top - 2, 3, 1, c1);
  px(c, -hw - 3, -2, 3, 2, 'ink0'); px(c, -hw - 2, -2, 1, 1, c2); px(c, hw, -2, 4, 2, 'ink0'); px(c, hw + 1, -2, 2, 1, c1);
  px(c, -4, -top - 4, 2, 1, c1); px(c, 5, -top - 5, 1, 1, c2);
  if (extra) extra(c, w, h);
}
function def(kind, w, h, c1, c2, intact, extra) {
  PPROPS[kind] = { w, h, draw(c, a = {}) {
    if (a.broken) { wreck(c, w, h, c1, c2, extra); return; }
    shadow(c, w); intact(c, a.t ?? 0, w, h); cracks(c, w, h, a.hp01 ?? 1);
  } };
}

def('cart', 27, 21, 'steel3', 'red3', (c, t) => {
  opx(c, -13, -19, 24, 2, 'steel4');                                                // handle
  px(c, -13, -17, 1, 3, 'ink0'); opx(c, -11, -15, 21, 9, 'steel5'); px(c, -10, -14, 19, 1, 'white5');
  for (let x = -8; x < 10; x += 4) px(c, x, -14, 1, 8, 'steel3'); px(c, -10, -10, 19, 1, 'steel3');
  px(c, -9, -17, 5, 2, 'red3'); px(c, -3, -17, 4, 2, 'yellow4');                     // goods peeking out
  opx(c, -9, -5, 17, 1, 'steel2'); opx(c, -9, -3, 3, 3, 'ink2'); opx(c, 5, -3, 3, 3, 'ink2');
});
def('shelf-endcap', 27, 39, 'blue3', 'orange3', (c) => {
  opx(c, -13, -38, 27, 37, 'blue3'); px(c, -12, -37, 25, 1, 'blue5'); px(c, -12, -35, 25, 5, 'red3'); px(c, -12, -35, 25, 1, 'red4');
  for (let r = 0; r < 3; r++) { const y = -28 + r * 9; px(c, -12, y + 7, 25, 2, 'steel3'); px(c, -12, y + 9, 25, 1, 'steel1');
    for (let i = 0; i < 4; i++) { opx(c, -11 + i * 6, y + 1, 5, 6, ['yellow4', 'orange4', 'green4', 'pink4'][(i + r) & 3]); px(c, -10 + i * 6, y + 2, 3, 1, 'white5'); } }
});
def('sample-table', 30, 21, 'white3', 'red3', (c) => {
  px(c, -14, -8, 2, 7, 'steel2'); px(c, 11, -8, 2, 7, 'steel2'); opx(c, -14, -12, 28, 5, 'white4'); px(c, -13, -11, 26, 1, 'white5');
  px(c, -14, -7, 28, 2, 'red3'); opx(c, -9, -17, 6, 5, 'tan4'); px(c, -8, -16, 4, 1, 'tan5'); opx(c, -1, -16, 5, 4, 'orange4'); opx(c, 6, -18, 5, 6, 'white5'); px(c, 7, -17, 3, 1, 'red3'); px(c, -3, -20, 1, 3, 'steel4');
});
def('cafe-table', 21, 24, 'white3', 'blue3', (c) => {
  opx(c, -9, -20, 19, 3, 'white4'); px(c, -8, -19, 17, 1, 'white5'); px(c, -1, -17, 3, 13, 'steel3'); px(c, -1, -17, 1, 13, 'steel5');
  opx(c, -6, -4, 13, 2, 'steel2'); px(c, -5, -8, 1, 5, 'steel3'); px(c, 5, -8, 1, 5, 'steel3'); opx(c, -3, -24, 3, 4, 'red3'); px(c, 3, -23, 3, 3, 'yellow4');
});
def('tire-stack', 21, 27, 'grey2', 'grey4', (c) => {
  for (let i = 0; i < 4; i++) { const y = -7 - i * 6, o = (i & 1) * 1; opx(c, -9 + o, y, 19, 6, 'ink2'); px(c, -8 + o, y + 1, 17, 1, 'grey3'); px(c, -8 + o, y + 4, 17, 1, 'ink0');
    for (let x = -7; x < 8; x += 3) px(c, x + o, y + 2, 1, 2, 'ink0'); }
  opx(c, -4, -27, 9, 2, 'steel4'); px(c, -3, -26, 7, 1, 'steel5');
});
def('pallet', 30, 12, 'tan3', 'tan5', (c) => {
  opx(c, -14, -11, 29, 3, 'tan4'); px(c, -13, -10, 27, 1, 'tan5'); for (const x of [-14, -2, 11]) opx(c, x, -8, 4, 5, 'tan3'); opx(c, -14, -3, 29, 3, 'tan4');
  for (let x = -9; x < 14; x += 6) px(c, x, -10, 1, 1, 'tan2');
});
def('display-tv', 27, 30, 'ink3', 'blue4', (c, t) => {
  opx(c, -12, -29, 25, 17, 'ink2'); const f = ((t * 5) | 0) % 4, sc = ['blue4', 'teal4', 'pink4', 'yellow4'][f]; px(c, -10, -27, 21, 13, sc); px(c, -10, -27, 21, 2, 'white4'); px(c, -8 + f * 4, -22, 6, 4, 'white5');
  px(c, -1, -12, 3, 4, 'steel2'); opx(c, -9, -8, 19, 5, 'steel3'); px(c, -8, -7, 17, 1, 'steel5'); px(c, 9, -26, 2, 2, 'red4');
});
def('cake-stand', 21, 30, 'pink4', 'white4', (c) => {
  px(c, -1, -14, 3, 10, 'steel3'); opx(c, -8, -4, 17, 3, 'steel4');
  opx(c, -9, -17, 19, 5, 'pink4'); px(c, -9, -17, 19, 2, 'white5'); opx(c, -7, -23, 15, 6, 'yellow4'); px(c, -7, -23, 15, 2, 'white5'); opx(c, -5, -28, 11, 5, 'brown3'); px(c, -5, -28, 11, 2, 'white5');
  px(c, 0, -31, 1, 3, 'ink0'); px(c, -1, -32, 3, 2, 'red4'); px(c, 4, -16, 2, 2, 'red3'); px(c, -6, -16, 2, 2, 'red3');
});
def('tree-small', 18, 30, 'green3', 'green1', (c, t) => {
  opx(c, -2, -5, 5, 5, 'brown3'); opx(c, -7, -13, 15, 9, 'green2'); opx(c, -5, -20, 11, 8, 'green3'); opx(c, -3, -26, 7, 7, 'green3');
  px(c, -6, -12, 5, 1, 'green4'); px(c, -4, -19, 4, 1, 'green5'); px(c, -2, -25, 3, 1, 'green5'); px(c, 0, -30, 1, 2, 'yellow4'); px(c, -1, -29, 3, 1, 'yellow4');
  const f = ((t * 2) | 0) & 1; px(c, -5, -9, 1, 1, f ? 'red4' : 'yellow4'); px(c, 4, -10, 1, 1, f ? 'yellow4' : 'blue4'); px(c, -2, -16, 1, 1, f ? 'blue4' : 'red4'); px(c, 3, -18, 1, 1, 'red4'); px(c, 0, -22, 1, 1, f ? 'yellow4' : 'pink4');
});
def('wreath-rack', 27, 36, 'green3', 'red3', (c) => {
  px(c, -12, -35, 2, 34, 'brown3'); px(c, 11, -35, 2, 34, 'brown3'); px(c, -12, -35, 1, 34, 'brown5'); opx(c, -13, -35, 27, 2, 'brown4'); opx(c, -13, -3, 27, 2, 'brown3');
  for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) { const x = -9 + i * 11, y = -31 + r * 14; opx(c, x, y, 9, 9, 'green3'); px(c, x + 2, y + 2, 5, 5, 'brown1'); px(c, x + 2, y + 2, 5, 1, 'green1'); px(c, x + 3, y + 8, 3, 2, 'red4'); px(c, x + 1, y + 1, 1, 1, 'red5'); px(c, x + 7, y + 3, 1, 1, 'red5'); }
});
def('vending', 23, 39, 'red3', 'steel4', (c, t) => {
  opx(c, -11, -38, 23, 37, 'red3'); px(c, -10, -37, 21, 2, 'red4'); opx(c, -9, -33, 14, 24, 'ink2');
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) px(c, -8 + k * 4, -32 + r * 8, 3, 6, ['blue4', 'orange4', 'green4', 'yellow4', 'pink4'][(r * 3 + k) % 5]);
  px(c, 7, -33, 4, 7, 'grey2'); px(c, 8, -31, 2, 2, ((t * 2) | 0) & 1 ? 'green5' : 'green2'); px(c, 8, -28, 2, 1, 'red4'); opx(c, -9, -7, 15, 5, 'ink1'); px(c, -9, -7, 15, 1, 'steel3');
});
def('trash-can', 13, 18, 'steel3', 'steel5', (c) => {
  opx(c, -6, -14, 13, 14, 'steel3'); px(c, -5, -13, 2, 12, 'steel5'); px(c, 2, -13, 1, 12, 'steel2'); for (const y of [-10, -6]) px(c, -5, y, 11, 1, 'steel2');
  opx(c, -7, -17, 15, 3, 'steel4'); px(c, -6, -16, 13, 1, 'steel5'); px(c, 2, -19, 4, 2, 'white4'); px(c, -3, -19, 3, 3, 'yellow4');
});
def('mop-bucket', 15, 21, 'yellow3', 'blue3', (c) => {
  opx(c, -6, -10, 13, 10, 'yellow3'); px(c, -5, -9, 2, 8, 'yellow5'); px(c, -5, -9, 11, 1, 'yellow5'); px(c, -5, -6, 11, 3, 'blue4'); px(c, -5, -6, 11, 1, 'blue5');
  px(c, 4, -22, 1, 14, 'brown4'); px(c, 4, -22, 1, 1, 'ink0'); for (let i = 0; i < 4; i++) px(c, 1 + i, -12 - (i & 1), 1, 3, 'white4'); opx(c, -5, -2, 3, 2, 'ink2'); opx(c, 3, -2, 3, 2, 'ink2');
});
def('crate', 19, 17, 'tan3', 'tan5', (c) => {
  opx(c, -9, -16, 19, 16, 'tan3'); px(c, -8, -15, 17, 1, 'tan5'); for (const y of [-12, -6]) px(c, -8, y, 17, 2, 'tan2');
  px(c, -8, -15, 3, 14, 'tan4'); px(c, 6, -15, 3, 14, 'tan4'); for (let i = 0; i < 14; i++) px(c, -7 + i, -14 + i, 1, 1, 'tan1'); px(c, -3, -13, 1, 1, 'ink0'); px(c, 5, -4, 1, 1, 'ink0');
});
def('rx-counter-bin', 21, 21, 'white3', 'green3', (c) => {
  opx(c, -9, -12, 19, 12, 'white4'); px(c, -8, -11, 17, 1, 'white5'); px(c, -8, -2, 17, 2, 'steel3'); opx(c, -7, -9, 15, 6, 'green3'); px(c, -6, -8, 13, 1, 'green5');
  px(c, -1, -8, 3, 4, 'white5'); px(c, 0, -7, 1, 2, 'green3');                                         // pill-cross label
  for (let i = 0; i < 3; i++) { opx(c, -8 + i * 6, -19, 4, 7, ['orange4', 'orange3', 'yellow4'][i]); px(c, -8 + i * 6, -19, 4, 2, 'white5'); }
});
def('chicken-warmer', 27, 24, 'orange3', 'yellow3', (c, t) => {
  opx(c, -13, -11, 27, 11, 'steel3'); px(c, -12, -10, 25, 1, 'steel5'); px(c, -12, -4, 25, 3, 'steel1'); px(c, -3, -3, 1, 1, 'red4');
  opx(c, -12, -22, 25, 12, 'orange4'); px(c, -11, -21, 23, 9, 'yellow4'); px(c, -11, -21, 23, 1, 'white5'); px(c, -11, -14, 23, 2, 'orange3');
  for (let i = 0; i < 3; i++) { opx(c, -9 + i * 7, -19, 6, 5, 'orange3'); px(c, -8 + i * 7, -18, 2, 1, 'yellow5'); px(c, -5 + i * 7, -15, 2, 1, 'white4'); }
  if (((t * 3) | 0) & 1) px(c, 2, -26, 1, 3, 'white3'); else px(c, -2, -25, 1, 3, 'white3');
});

// ------------------------------- pickups -------------------------------
const pk = (kind, draw) => { PPICKUPS[kind] = { draw(c, a = {}) { const bob = ((a.t ?? 0) * 4 | 0) & 1; c.save(); c.translate(0, -bob); px(c, -4, -1 + bob, 9, 1, 'ink0'); draw(c, a.t ?? 0); c.restore(); } }; };
pk('chicken', (c) => { opx(c, -5, -10, 8, 8, 'orange3'); px(c, -4, -9, 4, 2, 'orange5'); px(c, -3, -6, 2, 2, 'orange2'); opx(c, 2, -8, 5, 4, 'white4'); px(c, 6, -9, 2, 2, 'white5'); px(c, 6, -5, 2, 2, 'white5'); px(c, 3, -7, 1, 1, 'white2'); });
pk('sample', (c) => { opx(c, -6, -5, 12, 4, 'white4'); px(c, -5, -4, 10, 1, 'white5'); opx(c, -4, -9, 4, 4, 'orange4'); opx(c, 1, -10, 4, 5, 'yellow4'); px(c, -3, -8, 1, 1, 'white5'); px(c, 2, -9, 1, 1, 'white5'); });
pk('coffee', (c, t) => { opx(c, -4, -10, 8, 9, 'white5'); px(c, -3, -7, 6, 3, 'brown3'); px(c, -3, -9, 6, 1, 'red3'); opx(c, 4, -8, 3, 4, 'white4'); px(c, 5, -7, 1, 2, 'ink0'); px(c, -2 + (((t * 3) | 0) & 1), -13, 1, 3, 'white3'); px(c, 1, -12 + (((t * 3) | 0) & 1), 1, 2, 'white3'); });
pk('pills', (c, t) => { opx(c, -5, -11, 10, 4, 'orange4'); px(c, -4, -10, 8, 1, 'orange5'); opx(c, -5, -8, 10, 7, 'white4'); px(c, -4, -7, 8, 1, 'white5'); px(c, -1, -5, 3, 1, 'green3'); px(c, 0, -6, 1, 3, 'green3'); if (((t * 4) | 0) & 1) px(c, 6, -11, 1, 1, 'white5'); });
pk('carrot', (c) => { px(c, -4, -11, 2, 3, 'green4'); px(c, -2, -12, 2, 3, 'green3'); px(c, 0, -11, 2, 2, 'green4'); opx(c, -3, -9, 7, 3, 'orange4'); opx(c, -2, -7, 5, 3, 'orange3'); opx(c, -1, -5, 3, 3, 'orange3'); px(c, -2, -9, 3, 1, 'orange5'); });
pk('cape', (c, t) => { const w = ((t * 3) | 0) & 1; opx(c, -5, -11, 11, 9, 'red3'); px(c, -4, -10, 9, 1, 'red5'); px(c, -5 + w, -3, 3, 2, 'red3'); px(c, 2 - w, -3, 3, 2, 'red3'); opx(c, -2, -9, 5, 5, 'yellow4'); px(c, -1, -8, 3, 1, 'yellow5'); px(c, 0, -7, 1, 2, 'red3'); });
pk('cash', (c, t) => { opx(c, -6, -9, 12, 7, 'green3'); px(c, -5, -8, 10, 1, 'green5'); opx(c, -2, -8, 5, 5, 'green4'); px(c, 0, -7, 1, 3, 'green1'); px(c, -5, -4, 2, 1, 'green1'); px(c, 4, -4, 1, 1, 'green1'); if (((t * 4) | 0) & 1) px(c, 6, -10, 1, 1, 'yellow5'); });

// ------------------------------ projectiles ------------------------------
const fr = (a) => ((Math.floor(((a.spin ?? 0) / (Math.PI / 2)) % 4) + 4) & 3);   // 4 discrete spin frames
const pj = (kind, draw) => { PPROJECTILES[kind] = { draw(c, a = {}) { draw(c, fr(a), a.t ?? 0); } }; };
pj('rx-bag', (c, f) => { const w = f & 1 ? 8 : 11; opx(c, -(w >> 1), -9, w, 9, 'white4'); px(c, -(w >> 1) + 1, -8, w - 2, 1, 'white5'); px(c, -(w >> 1), -9, w, 2, 'orange4'); if (!(f & 1)) { px(c, -3, -5, 7, 1, 'blue3'); px(c, -3, -3, 5, 1, 'blue3'); px(c, 1, -6, 1, 3, 'red3'); } });
pj('coupon', (c, f) => { const h = [6, 4, 2, 4][f]; opx(c, -6, -(h + 3), 12, h, 'yellow4'); if (h > 3) { px(c, -5, -(h + 2), 10, 1, 'yellow5'); px(c, -4, -(h + 1), 3, 1, 'red3'); } });
pj('germ', (c, f, t) => { const p = f & 1; opx(c, -4, -9, 8, 8, 'green4'); px(c, -3, -8, 3, 1, 'green5'); for (const [x, y] of [[-6, -6], [5, -6], [0, -11], [0, 1]]) px(c, x + (p ? (x > 0 ? -1 : x < 0 ? 1 : 0) : 0), y, 1, 1, 'green3'); px(c, -2, -6, 2, 2, 'ink0'); px(c, 1, -6, 2, 2, 'ink0'); px(c, -1, -3, 3, 1, 'ink0'); });
pj('flour', (c, f) => { opx(c, -5, -12, 11, 12, 'white4'); px(c, -4, -11, 9, 2, 'white5'); px(c, -3, -7, 7, 4, 'red3'); px(c, -2, -6, 5, 1, 'white5'); px(c, 7 + f, -9 - f, 2, 2, 'white3'); px(c, 8 - (f & 1) * 4, -4, 1, 1, 'white5'); px(c, -8, -8 + f, 1, 1, 'white3'); });
pj('wreath', (c, f) => { const w = f & 1 ? 8 : 13; opx(c, -(w >> 1), -(w >> 1) - 5, w, w, 'green3'); px(c, -(w >> 1) + 2, -(w >> 1) - 3, w - 4, w - 4, 'ink1'); px(c, -(w >> 1) + 2, -(w >> 1) - 3, w - 4, 1, 'green1'); px(c, -1, -2 - (w >> 1) * 0 - 0, 3, 2, 'red4'); px(c, -(w >> 1), -(w >> 1) - 5, 2, 1, 'green5'); });
pj('lugnut', (c, f) => { opx(c, -3, -8, 7, 7, 'steel4'); px(c, -2, -7, 5, 1, 'steel5'); px(c, -1, -5, 3, 3, 'ink2'); if (f & 1) { px(c, -3, -5, 1, 1, 'ink0'); px(c, 3, -5, 1, 1, 'ink0'); } else { px(c, -1, -8, 3, 1, 'ink0'); px(c, -1, -1, 3, 1, 'ink0'); } });
pj('toothpick', (c, f) => { if (f & 1) { px(c, -1, -10, 2, 9, 'tan5'); px(c, -1, -10, 2, 1, 'red3'); } else { opx(c, -5, -6, 11, 2, 'tan5'); px(c, -5, -6, 2, 2, 'red3'); px(c, 5, -6, 1, 2, 'tan4'); } });
pj('donut', (c, f) => { const sq = f & 1; opx(c, -5, -8 + sq, 11, 8 - sq * 3, 'orange4'); px(c, -4, -7 + sq, 9, 3, 'pink4'); px(c, -4, -7 + sq, 9, 1, 'pink5'); if (!sq) { px(c, -1, -5, 3, 2, 'ink1'); px(c, -3, -6, 1, 1, 'white5'); px(c, 3, -5, 1, 1, 'yellow5'); } });
pj('tire', (c, f) => { opx(c, -8, -16, 17, 17, 'ink2'); px(c, -5, -13, 11, 11, 'ink0'); px(c, -3, -11, 7, 7, 'steel4'); px(c, -1, -9, 3, 3, 'steel2');
  const sp = [[-7, -9], [7, -9], [0, -16], [0, 0]][f]; px(c, sp[0], sp[1], 2, 2, 'grey5'); px(c, -7, -8, 1, 5, 'grey3'); });
pj('plunger', (c, f) => { px(c, -7, -5, 10, 1, 'brown4'); px(c, -7, -6, 10, 1, 'brown2'); opx(c, 3, -9, 5, 8, 'red3'); px(c, 4, -8, 1, 5, 'red5'); px(c, 6, -7, 1, 5, 'red1'); if (f & 1) px(c, -8, -4, 2, 1, 'white3'); });
pj('pallet', (c, f) => { opx(c, -11, -8, 23, 3, 'tan4'); for (const x of [-11, -1, 9]) opx(c, x, -5, 3, 4, 'tan3'); opx(c, -11, -1, 23, 2, 'tan4'); px(c, -10, -7, 21, 1, 'tan5'); if (f & 1) px(c, -12, -9, 2, 1, 'tan3'); else px(c, 12, -2, 2, 1, 'tan3'); });
pj('ring-beam', (c, f, t) => { const g = ((t * 8) | 0) & 1; for (let i = 0; i < 3; i++) { const x = -9 + i * 6 + (f & 1) * 2; px(c, x, -14, 3, 1, 'green5'); px(c, x - 1, -13, 1, 6, 'green4'); px(c, x + 3, -13, 1, 6, 'green4'); px(c, x, -7, 3, 1, 'green5'); px(c, x + 1, -12, 1, 4, g ? 'green3' : 'green1'); }
  px(c, -10, -11, 20, 2, g ? 'yellow5' : 'white5'); px(c, -12, -10, 24, 1, 'green5'); });
