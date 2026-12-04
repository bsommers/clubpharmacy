// L8 Bakery (16-bit): cream wall, brick ovens with glowing mouths, bread racks, cake cases, hanging BAKERY sign. (pixel-stages-b)
import { px, opx } from '../pix.js';
import { makeStage, FT, bricks, fluoro, rack, sign, text, hash } from './_tiles-b.js';

const LOAF = ['orange3', 'orange2', 'tan4', 'brown4'];
function oven(c, x, y) {
  bricks(c, x, y, 52, FT - y, 'red2', 'red1', 'ink1'); px(c, x, y, 52, 2, 'red4'); px(c, x - 1, y - 1, 54, 1, 'ink0');
  opx(c, x + 8, y + 22, 36, 24, 'ink1'); px(c, x + 10, y + 24, 32, 20, 'orange2');
  for (let k = 0; k < 3; k++) { opx(c, x + 13 + k * 10, y + 34, 8, 6, 'orange4'); px(c, x + 14 + k * 10, y + 35, 6, 1, 'yellow4'); }
  px(c, x + 6, y + 50, 40, 3, 'grey4'); px(c, x + 6, y + 53, 40, 1, 'grey1'); opx(c, x + 20, y + 6, 12, 8, 'grey2'); px(c, x + 22, y + 8, 3, 3, 'red4');
  px(c, x + 23, y + FT - y - 8 - 0, 6, 0, 'ink0');
}
function cakes(c, x, y) {
  opx(c, x, y + 14, 60, 22, 'white3'); px(c, x, y + 30, 60, 6, 'white1');
  opx(c, x + 2, y, 56, 14, 'blue5'); px(c, x + 3, y + 1, 54, 1, 'white5');
  const cols = ['pink4', 'yellow4', 'brown3'];
  for (let k = 0; k < 3; k++) { const cx = x + 5 + k * 18; opx(c, cx, y + 6, 15, 8, cols[k]); px(c, cx, y + 6, 15, 2, 'white5'); px(c, cx + 6, y + 3, 3, 3, 'red3'); }
}
function paint(c, w, h) {
  px(c, 0, 22, w, h - 22, 'tan5');
  for (let y = 22; y < h; y += 8) px(c, 0, y, w, 1, 'tan4'); for (let x = 0; x < w; x += 16) for (let y = 22; y < h; y += 16) px(c, x + (((y - 22) / 16) & 1 ? 8 : 0), y, 1, 8, 'tan4');
  px(c, 0, 22, w, 2, 'tan2'); px(c, 0, h - 14, w, 14, 'tan3'); px(c, 0, h - 14, w, 1, 'tan5'); px(c, 0, h - 3, w, 3, 'brown2');   // wainscot + baseboard
  for (let i = 0; i < 3; i++) { oven(c, 20 + i * 250, 56); }
  rack(c, 90, 52, 44, 62, LOAF, 1); rack(c, 340, 52, 44, 62, LOAF, 9); rack(c, 590, 52, 44, 62, LOAF, 5);
  cakes(c, 150, 78); cakes(c, 400, 78); cakes(c, 650, 78);
  sign(c, 'FRESH BREAD', 140, 40, 'orange4', 'brown1'); sign(c, 'CAKES', 405, 40, 'pink4', 'purple1'); sign(c, 'MUFFIN MAN', 640, 40, 'yellow4', 'brown1');
  // ceiling beam + hanging BAKERY sign
  px(c, 0, 0, w, 22, 'brown1'); px(c, 0, 18, w, 4, 'brown3'); px(c, 0, 21, w, 1, 'ink0'); for (let x = 0; x < w; x += 64) px(c, x, 0, 3, 22, 'brown2');
  for (let x = 40; x < w; x += 190) fluoro(c, x, 14);
  px(c, 352, 22, 1, 6, 'ink3'); px(c, 392, 22, 1, 6, 'ink3'); opx(c, 342, 28, 60, 14, 'red3'); px(c, 343, 29, 58, 2, 'red4');
  text(c, 'BAKERY', 358, 33, 'white5');
}
const far = (c, w, h) => { px(c, 0, 0, w, h, 'brown0'); for (let x = 0; x < w; x += 48) { px(c, x, 0, 2, h, 'brown1'); px(c, x, 8 + (hash(x) * 4 | 0), 48, 2, 'brown1'); }
  for (let x = 12; x < w; x += 96) { px(c, x, 30, 26, 2, 'ink2'); px(c, x + 2, 24, 8, 6, 'orange1'); px(c, x + 14, 22, 8, 8, 'brown2'); } };
export const PSTAGE = makeStage({
  id: 'l08-bakery', far: { s: 0.3, paint: far },
  wall: { paint, dyn(c, ox, t) { for (let i = 0; i < 3; i++) { const on = ((t * 4 + i) | 0) & 1; px(c, ox + 20 + i * 250 + 10, 56 + 26, 32, 1, on ? 'yellow3' : 'orange4'); px(c, ox + 20 + i * 250 + 11, 56 + 27, 3, 3, 'yellow5'); } } },
  floor: { a: 'tan3', b: 'tan2', ln: 'brown2' },
  fg: { every: 1100, paint(c, x) { px(c, x, 0, 6, 28, 'brown3'); px(c, x, 0, 2, 28, 'brown4'); px(c, x + 5, 0, 1, 28, 'ink0'); sign(c, 'SALE', x - 6, 24, 'red3', 'white5'); } },
});
