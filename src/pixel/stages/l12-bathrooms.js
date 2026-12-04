// L12 Bathrooms (16-bit): teal tile walls, stall doors, mirrors over sinks, hand dryers, checker floor. (pixel-stages-b)
import { px, opx } from '../pix.js';
import { makeStage, FT, fluoro, sign, text, tiles } from './_tiles-b.js';

function stalls(c, x, n) {
  for (let i = 0; i < n; i++) { const sx = x + i * 30, col = ['blue3', 'teal3', 'blue4'][i % 3];
    opx(c, sx, 52, 28, 60, col); px(c, sx + 1, 53, 26, 1, 'white5'); px(c, sx + 2, 54, 1, 56, 'white3'); px(c, sx, 52 + 56, 28, 4, 'ink2');
    opx(c, sx + 20, 80, 4, 2, 'red3'); px(c, sx + 4, 62, 20, 1, 'ink1'); px(c, sx + 4, 66, 20, 1, 'ink1'); px(c, sx + 12, 58, 4, 3, 'white5'); }
}
function sinks(c, x, n) {
  for (let i = 0; i < n; i++) { const sx = x + i * 38; opx(c, sx + 4, 36, 28, 28, 'steel5'); px(c, sx + 5, 37, 26, 26, 'blue5'); px(c, sx + 8, 40, 8, 1, 'white5'); px(c, sx + 9, 42, 5, 1, 'white5');
    px(c, sx + 5, 62, 26, 1, 'steel3'); opx(c, sx + 2, 76, 32, 8, 'white4'); px(c, sx + 5, 78, 26, 3, 'steel3'); px(c, sx + 17, 70, 2, 6, 'grey4'); px(c, sx + 15, 69, 6, 2, 'grey5');
    px(c, sx + 4, 84, 28, 20, 'white3'); px(c, sx + 4, 84, 28, 1, 'white5'); }
}
function paint(c, w, h) {
  tiles(c, 0, 22, w, h - 22, 'teal5', 'white5', 'teal3', 8); px(c, 0, h - 18, w, 18, 'teal3'); px(c, 0, h - 18, w, 1, 'teal5'); px(c, 0, h - 3, w, 3, 'teal1');
  px(c, 0, 0, w, 22, 'grey3'); px(c, 0, 21, w, 1, 'ink0'); for (let x = 0; x < w; x += 128) fluoro(c, x + 40, 12);
  stalls(c, 14, 5); sinks(c, 190, 3); stalls(c, 330, 4); sinks(c, 470, 3); stalls(c, 600, 5);
  // hand dryers
  for (const x of [320, 460, 586]) { opx(c, x, 64, 8, 12, 'grey4'); px(c, x + 2, 76, 4, 2, 'ink1'); }
  sign(c, 'RESTROOMS', 160, 28, 'blue3', 'white5'); sign(c, 'WASH HANDS', 540, 28, 'teal2', 'white5');
  opx(c, 306, 38, 12, 12, 'blue4'); px(c, 311, 41, 2, 3, 'white5'); px(c, 310, 44, 4, 5, 'white5'); opx(c, 450, 38, 12, 12, 'pink4'); px(c, 455, 41, 2, 3, 'white5'); px(c, 454, 44, 4, 5, 'white5');
}
const far = (c, w, h) => { px(c, 0, 0, w, h, 'teal0'); for (let x = 0; x < w; x += 48) { px(c, x, 0, 1, h, 'teal1'); px(c, x, 30, 48, 1, 'teal1'); } for (let x = 8; x < w; x += 96) px(c, x, 8, 28, 3, 'white1'); };
export const PSTAGE = makeStage({
  id: 'l12-bathrooms', far: { s: 0.3, paint: far },
  wall: { paint, dyn(c, ox, t) { for (const sx of [194, 270, 346 + 138, 560]) { const k = ((t * 3 + sx) | 0) % 4; if (k === 0) px(c, ox + sx + 18, 72, 1, 3, 'blue4'); if (k === 1) px(c, ox + sx + 18, 74, 1, 2, 'blue4'); } } },
  floor: { a: 'teal5', b: 'white4', ln: 'teal2' },
  fg: { every: 950, paint(c, x) { px(c, x, 0, 3, 26, 'steel3'); px(c, x, 0, 1, 26, 'steel5'); opx(c, x - 8, 20, 19, 9, 'yellow4'); text(c, 'WET', x - 6, 22, 'ink0'); } },
});
