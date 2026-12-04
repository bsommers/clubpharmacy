// L3 Food court / cafe (16-bit): red/yellow, hot-dog stand, soda fountain, menu board, picnic tables.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, flat, disc, sign, px, drawText, BAY } from './_tiles-a.js';

export const PSTAGE = makePStage({
  id: 'l03-cafe',
  sky: ['brown0', 'brown1', 'brown1'],
  far: (c) => ceilingStrip(c, { truss: 'brown', glow: 'yellow5' }),
  mid: (c) => farRacks(c, 30, 30, 'brown2', 'brown1'),
  wall(c) {
    wallBase(c, 40, 'tan5', 'red3', 'tan4', 'brown2');
    px(c, 0, 76, 384, 38, 'tan4'); px(c, 0, 76, 384, 1, 'ink0');                         // wainscot
    for (let x = 0; x < 384; x += 8) px(c, x, 77, 4, 37, 'tan3');                          // striped panels
    // bay 0: hot-dog stand
    let x = 0;
    blk(c, x + 12, 86, 100, 28, 'red'); px(c, x + 12, 96, 100, 2, 'red5');
    for (let s = 0; s < 8; s++) { px(c, x + 12 + s * 13, 70, 7, 6, s & 1 ? 'white5' : 'red3'); px(c, x + 12 + s * 13, 76, 7, 4, s & 1 ? 'white5' : 'red3'); }   // awning
    px(c, x + 10, 68, 104, 2, 'ink0'); px(c, x + 10, 80, 104, 1, 'ink0');
    flat(c, x + 24, 56, 76, 10, 'red3'); drawText(c, 'DOG HOUSE', x + 62, 58, 'yellow5', { align: 'center' });
    for (let d = 0; d < 4; d++) { px(c, x + 22 + d * 22, 88, 16, 4, 'orange4'); px(c, x + 22 + d * 22, 87, 16, 1, 'ink0'); px(c, x + 22 + d * 22, 92, 16, 1, 'ink0'); px(c, x + 24 + d * 22, 88, 12, 2, 'red4'); }
    px(c, x + 14, 104, 96, 8, 'steel3'); px(c, x + 14, 104, 96, 1, 'steel5');
    // bay 1: soda fountain with cups
    x = BAY;
    blk(c, x + 24, 78, 80, 36, 'steel'); px(c, x + 28, 98, 72, 12, 'ink2');
    for (let n = 0; n < 4; n++) { const nx = x + 32 + n * 18; px(c, nx, 82, 10, 12, 'ink0'); px(c, nx + 1, 83, 8, 10, ['red', 'blue', 'green', 'orange'][n] + '3'); px(c, nx + 1, 83, 2, 10, ['red', 'blue', 'green', 'orange'][n] + '5'); px(c, nx + 3, 94, 4, 4, 'steel4'); }
    sign(c, x + 18, 52, 92, 'SODA REFILLS', 'blue', 'white5');
    for (let k = 0; k < 3; k++) { px(c, x + 6 + k * 3, 103, 5, 11, 'ink0'); px(c, x + 7 + k * 3, 104, 3, 9, k & 1 ? 'red4' : 'white4'); }
    // bay 2: menu board + picnic table
    x = BAY * 2;
    flat(c, x + 12, 50, 70, 44, 'ink1'); px(c, x + 12, 50, 70, 1, 'brown4'); drawText(c, 'MENU', x + 47, 53, 'yellow4', { align: 'center' });
    for (let l = 0; l < 4; l++) { px(c, x + 17, 62 + l * 8, 30 + (l * 9) % 16, 2, 'white4'); px(c, x + 62, 62 + l * 8, 14, 2, 'yellow4'); }
    sign(c, x + 6, 100, 58, 'HOT DOGS $1.50', 'red', 'white5');
    blk(c, x + 76, 98, 44, 5, 'brown'); px(c, x + 80, 103, 3, 11, 'ink0'); px(c, x + 114, 103, 3, 11, 'ink0'); px(c, x + 79, 103, 1, 11, 'brown2'); px(c, x + 78, 106, 38, 2, 'brown2');
    disc(c, x + 100, 90, 4, 'yellow'); px(c, x + 99, 94, 2, 4, 'brown2');
  },
  floor: { ramp: ['tan2', 'tan3', 'tan4'], alt: ['red1', 'red2', 'red2'], seamCol: ['tan1', 'tan1', 'tan2'], seam: 120, zStep: 60 },
  fgSigns: [{ text: 'CAFE', bg: 'yellow', fg: 'red0' }, { text: 'HOT DOGS $1.50', bg: 'red' }],
});
