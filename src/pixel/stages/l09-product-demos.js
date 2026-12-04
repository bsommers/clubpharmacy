// L9 Product demos (16-bit): bright blue-white wall, demo booths with banners, TV wall with flickering screens. (pixel-stages-b)
import { px, opx } from '../pix.js';
import { makeStage, FT, fluoro, rack, sign, text, hash } from './_tiles-b.js';

const SCR = ['blue4', 'teal4', 'pink4', 'yellow4', 'green4'];
function tvWall(c, x, y) { opx(c, x, y, 72, 40, 'ink2'); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) opx(c, x + 2 + i * 17, y + 2 + j * 19, 15, 17, SCR[(i * 2 + j) % 5]); }
function booth(c, x, y, name, bc, fc) {
  px(c, x + 2, y - 36, 2, 36, 'steel2'); px(c, x + 56, y - 36, 2, 36, 'steel2');
  opx(c, x, y - 40, 60, 14, bc); px(c, x + 1, y - 39, 58, 1, 'white4'); text(c, name, x + 30 - ((name.length * 4 - 1) >> 1), y - 36, fc);
  opx(c, x + 4, y - 14, 52, 14, 'white3'); px(c, x + 4, y - 14, 52, 2, 'white5'); px(c, x + 4, y - 3, 52, 3, 'blue2');
  opx(c, x + 12, y - 22, 8, 8, 'steel4'); opx(c, x + 30, y - 21, 6, 7, 'orange3'); opx(c, x + 42, y - 24, 6, 10, 'pink3');
}
function paint(c, w, h) {
  px(c, 0, 22, w, h - 22, 'blue5'); for (let x = 0; x < w; x += 32) px(c, x, 22, 1, h - 22, 'white5'); px(c, 0, h - 16, w, 16, 'white3'); px(c, 0, h - 16, w, 1, 'white5'); px(c, 0, h - 3, w, 3, 'steel2');
  px(c, 0, 0, w, 22, 'grey2'); px(c, 0, 21, w, 1, 'ink0'); for (let x = 0; x < w; x += 96) { fluoro(c, x + 20, 12); px(c, x, 0, 3, 22, 'grey1'); }
  for (let i = 0; i < 3; i++) { const x = 30 + i * 250; booth(c, x, h - 6, ['BLENDER', 'VACUUM', 'GRILL'][i], ['red3', 'blue3', 'green3'][i], 'white5'); }
  tvWall(c, 110, 50); tvWall(c, 366, 50); tvWall(c, 622, 50);
  // banners hung from the ceiling
  const bn = ['TRY IT!', 'AMAZING!', 'FREE TASTE', 'BUY 2!'], bc = ['yellow3', 'pink3', 'orange3', 'teal3'];
  for (let i = 0; i < 4; i++) { const x = 16 + i * 190; px(c, x + 4, 22, 1, 4, 'ink3'); px(c, x + 30, 22, 1, 4, 'ink3'); sign(c, bn[i], x, 26, bc[i], 'ink0'); }
}
const far = (c, w, h) => { px(c, 0, 0, w, h, 'steel0'); for (let x = 0; x < w; x += 64) { px(c, x, 0, 2, h, 'steel1'); rack(c, x + 8, 30, 46, 80, ['steel3', 'blue3', 'grey3'], x); } };
export const PSTAGE = makeStage({
  id: 'l09-product-demos', far: { s: 0.3, paint: far },
  wall: { paint, dyn(c, ox, t) { for (let k = 0; k < 3; k++) { const x = [110, 366, 622][k] + ox; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const f = ((t * 6 + i * 3 + j * 5 + k) | 0) % 5; px(c, x + 3 + i * 17, y0(j) + 1, 13, 3, SCR[f]); px(c, x + 3 + i * 17, y0(j) + 8 + ((hash(f + i) * 6) | 0), 13, 2, 'white5'); } } } },
  floor: { a: 'white2', b: 'white3', ln: 'steel3' },
  fg: { every: 1000, paint(c, x) { px(c, x, 0, 8, 40, 'steel3'); px(c, x, 0, 2, 40, 'steel5'); px(c, x + 7, 0, 1, 40, 'ink0'); px(c, x - 4, 4, 16, 3, 'yellow3'); } },
});
function y0(j) { return 52 + j * 19; }
