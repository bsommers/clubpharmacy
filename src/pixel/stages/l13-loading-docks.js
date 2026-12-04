// L13 Loading docks (16-bit): grey wall, roll-up dock doors, bumpers, hazard stripes, forklift lane, Pete's hijacked truck at the end. (pixel-stages-b)
import { px, opx, PVIEW, PX } from '../pix.js';
import { makeStage, FT, fluoro, sign, text, hazard, wallSX } from './_tiles-b.js';

function dock(c, x, n, open) {
  opx(c, x, 40, 44, 66, 'ink1'); const lift = open ? 40 : 6;
  px(c, x + 1, 41 + lift, 42, 62 - lift, open ? 'ink2' : 'grey3');
  if (!open) for (let y = 41 + lift; y < 104; y += 4) { px(c, x + 1, y, 42, 1, 'grey4'); px(c, x + 1, y + 3, 42, 1, 'grey2'); }
  else { px(c, x + 1, 41, 42, 4, 'grey4'); for (let y = 41; y < 41 + 5; y += 2) px(c, x + 1, y, 42, 1, 'grey2'); px(c, x + 6, 70, 32, 30, 'steel1'); }
  px(c, x - 4, 40, 4, 66, 'yellow3'); px(c, x + 44, 40, 4, 66, 'yellow3'); hazard(c, x - 4, 106, 52, 5);
  opx(c, x - 2, 98, 6, 8, 'ink2'); opx(c, x + 40, 98, 6, 8, 'ink2'); px(c, x + 17, 31, 10, 8, 'ink0'); text(c, String(n), x + 20, 33, 'yellow4');
  px(c, x + 10, 36, 24, 2, 'yellow2');
}
function paint(c, w, h) {
  px(c, 0, 22, w, h - 22, 'grey4'); for (let x = 0; x < w; x += 24) px(c, x, 22, 1, h - 22, 'grey3'); for (let y = 30; y < h; y += 20) px(c, 0, y, w, 1, 'grey3');
  px(c, 0, h - 8, w, 8, 'grey2'); px(c, 0, h - 8, w, 1, 'grey4'); hazard(c, 0, h - 4, w, 4);
  px(c, 0, 0, w, 22, 'steel1'); px(c, 0, 21, w, 1, 'ink0'); for (let x = 0; x < w; x += 6) px(c, x, 0 + (x / 6 & 1), 2, 20, 'steel2'); for (let x = 0; x < w; x += 140) fluoro(c, x + 20, 14);
  for (let i = 0; i < 5; i++) { dock(c, 18 + i * 150, i + 1, i === 2); }
  sign(c, 'RECEIVING', 280, 26, 'orange3', 'ink0'); sign(c, 'NO PARKING', 570, 26, 'red3', 'white5'); sign(c, 'DOCK SAFETY', 20, 26, 'green3', 'white5');
  for (let i = 0; i < 6; i++) { const bx = 6 + i * 130 + 60; px(c, bx, 94, 3, 14, 'yellow3'); px(c, bx, 94, 1, 14, 'yellow5'); px(c, bx, 94, 3, 2, 'ink0'); }
}
const far = (c, w, h) => { px(c, 0, 0, w, h, 'steel0'); for (let x = 0; x < w; x += 64) { px(c, x, 0, 3, h, 'steel1'); px(c, x, 20, 64, 2, 'steel1'); px(c, x + 14, 40, 30, 70, 'ink2'); } };
function truck(c, sx, t) {   // Pete's hijacked truck: rear view, doors flung open, big bobbing "PETE'S" decal
  const bob = ((t * 3) | 0) & 1;
  px(c, sx - 2, 112, 84, 5, 'ink1'); opx(c, sx, 56 + bob, 80, 54, 'red4'); px(c, sx + 1, 57 + bob, 78, 2, 'red5'); px(c, sx + 1, 98 + bob, 78, 12, 'red2');
  opx(c, sx + 8, 62 + bob, 64, 36, 'ink1'); px(c, sx + 10, 64 + bob, 60, 32, 'ink2'); for (let i = 0; i < 4; i++) px(c, sx + 12 + i * 15, 64 + bob, 1, 32, 'ink3');
  opx(c, sx - 10, 60 + bob, 10, 46, 'red3'); opx(c, sx + 80, 60 + bob, 10, 46, 'red3'); opx(c, sx + 6, 100 + bob, 14, 6, 'white3'); px(c, sx + 60, 101 + bob, 12, 3, 'yellow4');
  opx(c, sx + 8, 112, 18, 8, 'ink2'); opx(c, sx + 54, 112, 18, 8, 'ink2'); text(c, "PETE'S", sx + 26, 100 + bob, 'white5');
}
export const PSTAGE = makeStage({
  id: 'l13-loading-docks', far: { s: 0.3, paint: far },
  wall: { paint,
    dyn(c, ox, t) { const on = ((t * 2) | 0) & 1; for (let i = 0; i < 5; i++) px(c, ox + 18 + i * 150 + 22, 29, 1, 1, on ? 'red4' : 'red1'); },
    end(c, camX, len, t) { const sx = wallSX(len - 260, camX); if (sx > -100 && sx < 400) truck(c, sx, t); } },
  floor: { a: 'grey3', b: 'grey2', ln: 'grey1' },
  floorExtra(c, camX) { for (const u of [0.18, 0.82]) { const y = PVIEW.floorTop + Math.round(u * (PVIEW.floorBottom - PVIEW.floorTop)); for (let x = -((camX * 0.3) | 0) % 24; x < 384; x += 24) px(c, x, y, 14, 1, 'yellow3'); } },
  fg: { every: 1200, paint(c, x) { px(c, x, 0, 6, 40, 'yellow3'); for (let k = 0; k < 40; k += 8) px(c, x, k, 6, 4, 'ink1'); px(c, x, 0, 1, 40, 'yellow5'); } },
});
