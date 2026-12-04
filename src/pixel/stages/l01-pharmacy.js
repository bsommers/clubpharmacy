// L1 Pharmacy (16-bit): clinical teal/white, counter windows, pill-bottle shelving, vaccine fridge.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, flat, disc, sign, px, drawText, BAY, FT } from './_tiles-a.js';

const PILLS = ['orange', 'orange', 'yellow', 'red', 'blue'];
function bottle(c, x, y, col) { px(c, x, y - 1, 5, 9, 'ink0'); px(c, x + 1, y, 3, 7, col + 3); px(c, x + 1, y, 1, 7, col + 4); px(c, x, y - 3, 5, 3, 'ink0'); px(c, x + 1, y - 2, 3, 1, 'white5'); }

export const PSTAGE = makePStage({
  id: 'l01-pharmacy',
  sky: ['steel0', 'steel1', 'steel1'],
  far: (c) => ceilingStrip(c, { truss: 'steel', glow: 'teal5' }),
  mid: (c) => farRacks(c, 30, 28, 'teal1', 'steel1'),
  wall(c) {
    wallBase(c, 44, 'teal5', 'teal3', 'white5', 'teal2');
    px(c, 0, 82, 384, 22, 'white4'); px(c, 0, 82, 384, 1, 'white5');       // lower white panelling
    // bay 0: pharmacy counter with two windows
    let x = 0;
    px(c, x + 6, 100, 116, 13, 'ink0'); px(c, x + 7, 101, 114, 12, 'white4'); px(c, x + 7, 101, 114, 2, 'teal3'); px(c, x + 7, 111, 114, 2, 'white2');
    for (let w = 0; w < 2; w++) {
      const wx = x + 12 + w * 54;
      flat(c, wx, 60, 44, 32, 'blue4'); px(c, wx + 1, 61, 42, 12, 'blue5'); px(c, wx + 6, 62, 3, 28, 'white5'); px(c, wx + 12, 62, 1, 28, 'white5'); px(c, wx, 92, 44, 3, 'white2'); px(c, wx - 1, 92, 46, 1, 'ink0');
      drawText(c, w ? 'DROP OFF' : 'PICK UP', wx + 22, 96, 'teal1', { align: 'center' });
    }
    flat(c, x + 14, 47, 100, 11, 'teal3'); px(c, x + 15, 48, 98, 1, 'teal4'); drawText(c, 'MAMS PHARMACY', x + 64, 50, 'white5', { align: 'center' });
    // bay 1: pill shelving wall
    x = BAY;
    for (let s = 0; s < 4; s++) {
      const sy = 56 + s * 14;
      px(c, x + 4, sy + 9, 120, 3, 'ink0'); px(c, x + 5, sy + 9, 118, 1, 'steel4'); px(c, x + 5, sy + 10, 118, 1, 'steel2');
      for (let p = 0; p < 20; p++) bottle(c, x + 6 + p * 6, sy, PILLS[(p * 7 + s * 3) % 5]);
    }
    sign(c, x + 14, 46, 100, 'COUGH & COLD', 'blue', 'white5');
    // bay 2: vaccine fridge + waiting chairs
    x = BAY * 2;
    flat(c, x + 8, 58, 40, 56, 'white4'); px(c, x + 8, 58, 40, 1, 'white5'); px(c, x + 11, 62, 34, 42, 'blue5'); px(c, x + 12, 63, 4, 40, 'white5'); px(c, x + 11, 62, 34, 1, 'steel3');
    for (let s = 0; s < 3; s++) for (let p = 0; p < 4; p++) { px(c, x + 18 + p * 7, 68 + s * 11, 5, 8, 'white5'); px(c, x + 18 + p * 7, 68 + s * 11, 5, 2, 'red3'); }
    px(c, x + 14, 107, 28, 2, 'steel3');
    sign(c, x + 4, 46, 48, 'FLU SHOTS', 'red', 'white5');
    for (let q = 0; q < 3; q++) { const qx = x + 62 + q * 20; blk(c, qx, 92, 16, 10, 'blue'); blk(c, qx + 1, 82, 14, 9, 'blue'); px(c, qx + 2, 103, 2, 11, 'ink0'); px(c, qx + 12, 103, 2, 11, 'ink0'); }
    disc(c, x + 112, 70, 7, 'white', 'ink0'); drawText(c, 'RX', x + 112, 68, 'teal3', { align: 'center' });
  },
  dyn(ctx, off, t) {   // blinking "ticket ready" lamp over each counter window
    const on = Math.floor(t * 2) & 1;
    for (let dx = -(((off % 384) + 384) % 384); dx < 384; dx += 384) px(ctx, dx + 64, 57, 3, 2, on ? 'green4' : 'green1');
  },
  floor: { ramp: ['white1', 'white2', 'white3'], alt: ['white2', 'white3', 'white4'], seamCol: ['white0', 'white1', 'white1'], seam: 150, zStep: 75 },
  fgSigns: [{ text: 'PICK UP', bg: 'teal' }, { text: 'FLU SHOTS', bg: 'red' }],
});
