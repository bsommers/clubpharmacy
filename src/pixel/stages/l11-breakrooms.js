// L11 Break rooms (16-bit): green-grey wall, lockers, vending machines, corkboard, wall clock, microwave counter. (pixel-stages-b)
import { px, opx } from '../pix.js';
import { makeStage, FT, fluoro, sign, text, tiles, hash } from './_tiles-b.js';

function lockers(c, x, y, n) {
  for (let i = 0; i < n; i++) { const lx = x + i * 14, col = i & 1 ? 'steel3' : 'steel4'; opx(c, lx, y, 13, 58, col); px(c, lx + 1, y + 1, 1, 56, 'steel5');
    for (let v = 0; v < 3; v++) px(c, lx + 3 + v * 3, y + 5, 2, 1, 'ink1'); px(c, lx + 9, y + 24, 2, 5, 'grey5'); px(c, lx + 2, y + 40, 9, 1, 'steel2'); px(c, lx + 2, y + 52, 9, 1, 'steel2'); }
  px(c, x - 1, y - 3, n * 14 + 1, 3, 'steel2');
}
function vending(c, x, y) {
  opx(c, x, y, 28, 58, 'red3'); px(c, x + 1, y + 1, 26, 2, 'red4'); opx(c, x + 3, y + 6, 17, 38, 'ink2');
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) px(c, x + 5 + k * 5, y + 8 + r * 9, 3, 6, ['blue4', 'orange4', 'green4', 'yellow4'][(r + k) & 3]);
  px(c, x + 22, y + 8, 4, 8, 'grey2'); px(c, x + 23, y + 10, 2, 2, 'green5'); px(c, x + 5, y + 47, 17, 6, 'ink1'); text(c, 'SODA', x + 6, y + 2, 'white5');
}
function paint(c, w, h) {
  px(c, 0, 22, w, h - 22, 'green5'); for (let y = 22; y < h - 14; y += 16) px(c, 0, y, w, 1, 'green4'); px(c, 0, h - 16, w, 16, 'green3'); px(c, 0, h - 16, w, 1, 'green5'); px(c, 0, h - 3, w, 3, 'grey2');
  px(c, 0, 0, w, 22, 'grey1'); px(c, 0, 21, w, 1, 'ink0'); for (let x = 0; x < w; x += 128) fluoro(c, x + 30, 10);
  lockers(c, 14, 56, 6); lockers(c, 330, 56, 5); vending(c, 130, 56); vending(c, 168, 56); vending(c, 520, 56);
  // corkboard + notices
  opx(c, 210, 40, 46, 30, 'brown4'); px(c, 211, 41, 44, 28, 'tan3');
  for (let i = 0; i < 4; i++) { const nx = 214 + i * 10, cc = ['white5', 'yellow4', 'pink4', 'blue5'][i]; px(c, nx, 44 + (i & 1) * 12, 8, 9, cc); px(c, nx + 3, 44 + (i & 1) * 12, 2, 1, 'red3'); }
  // microwave counter + table
  opx(c, 410, 84, 72, 6, 'tan3'); px(c, 412, 90, 68, 24, 'brown3'); px(c, 412, 90, 68, 1, 'brown1'); opx(c, 418, 70, 18, 14, 'grey4'); px(c, 420, 72, 10, 9, 'ink1'); px(c, 432, 73, 2, 6, 'green4');
  opx(c, 450, 76, 12, 8, 'steel4'); px(c, 452, 78, 3, 3, 'red5'); opx(c, 466, 72, 10, 12, 'white4'); px(c, 468, 75, 6, 2, 'blue3');
  sign(c, 'BREAK ROOM', 280, 28, 'green2', 'white5'); sign(c, 'WASH UP!', 600, 40, 'blue3', 'white5');
  opx(c, 640, 56, 16, 16, 'white5'); px(c, 647, 59, 2, 6, 'ink0'); px(c, 647, 64, 5, 1, 'ink0');
  opx(c, 560, 38, 26, 18, 'white4'); text(c, 'MENU', 563, 41, 'red2'); px(c, 563, 48, 20, 1, 'grey3'); px(c, 563, 51, 14, 1, 'grey3');
}
const far = (c, w, h) => { px(c, 0, 0, w, h, 'green0'); for (let x = 0; x < w; x += 80) { px(c, x, 20, 2, h - 20, 'green1'); px(c, x + 10, 40, 44, 50, 'steel1'); px(c, x + 12, 42, 40, 46, 'steel0'); } };
export const PSTAGE = makeStage({
  id: 'l11-breakrooms', far: { s: 0.3, paint: far },
  wall: { paint, dyn(c, ox, t) { px(c, ox + 646, 62 + 0, 1, 1, 'ink0'); const f = ((t * 2) | 0) & 1; px(c, ox + 173, 64, 3, 3, f ? 'green5' : 'yellow4'); px(c, ox + 535, 64, 3, 3, f ? 'yellow4' : 'green5'); } },
  floor: { a: 'tan5', b: 'tan4', ln: 'tan2' },
  fg: { every: 1000, paint(c, x) { px(c, x, 0, 7, 34, 'green2'); px(c, x, 0, 2, 34, 'green4'); px(c, x + 6, 0, 1, 34, 'ink0'); opx(c, x - 6, 8, 19, 7, 'yellow4'); text(c, 'WET', x - 4, 9, 'ink0'); } },
});
