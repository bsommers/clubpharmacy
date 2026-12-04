// L4 Tire shop (16-bit): charcoal + safety yellow, open roll-up bays showing the sunny parking lot, tire racks.
import { makePStage, blk, disc, sign, px, drawText, W, BAY } from './_tiles-a.js';

const tire = (c, x, y, r) => { disc(c, x, y, r, 'grey'); disc(c, x, y, Math.max(1, r - 3), 'ink'); disc(c, x, y, Math.max(1, r - 5), 'steel'); };
function car(c, x, y, col) {                                    // tiny parked car silhouette
  px(c, x, y - 7, 28, 6, 'ink0'); px(c, x + 1, y - 6, 26, 4, col + 3); px(c, x + 6, y - 12, 14, 6, 'ink0'); px(c, x + 7, y - 11, 12, 5, col + 3); px(c, x + 8, y - 11, 4, 4, 'blue5'); px(c, x + 13, y - 11, 5, 4, 'blue5');
  px(c, x + 3, y - 3, 6, 4, 'ink0'); px(c, x + 19, y - 3, 6, 4, 'ink0');
}
const CARS = ['red', 'blue', 'white', 'green', 'yellow'];

export const PSTAGE = makePStage({
  id: 'l04-tire-shop',
  sky: ['ink1', 'ink2', 'ink2'],
  far(c) {   // sky + parking lot seen through the bays, drawn as the far layer so wall windows reveal it
    px(c, 0, 0, W, 62, 'blue4'); px(c, 0, 40, W, 22, 'blue5'); px(c, 0, 62, W, 20, 'blue5');
    for (let x = 6; x < W; x += 110) { px(c, x, 22, 34, 6, 'white5'); px(c, x + 6, 18, 20, 6, 'white5'); px(c, x + 4, 28, 28, 2, 'white3'); }
    px(c, 0, 84, W, 34, 'grey3'); px(c, 0, 84, W, 2, 'green3'); px(c, 0, 82, W, 2, 'green4');
    for (let x = 4; x < W; x += 48) px(c, x, 104, 26, 2, 'white5');
    for (let i = 0, x = 10; x < W; x += 94, i++) { car(c, x, 100, CARS[i % 5]); px(c, x + 60, 58, 2, 28, 'steel3'); px(c, x + 56, 54, 10, 4, 'white4'); }
  },
  wall(c) {
    px(c, 0, 8, W, 38, 'ink2'); px(c, 0, 8, W, 1, 'ink0');                                    // dark ceiling band above the bays
    for (let bay = 0; bay < 3; bay++) {
      const x = bay * BAY;
      px(c, x, 46, 12, 72, 'grey2'); px(c, x, 46, 1, 72, 'grey1'); px(c, x + 11, 46, 1, 72, 'grey4'); px(c, x + 116, 46, 12, 72, 'grey2'); px(c, x + 116, 46, 1, 72, 'grey1'); px(c, x + 127, 46, 1, 72, 'grey4');
      px(c, x + 12, 40, 104, 4, 'ink0');
      for (let h = 0; h < 8; h++) { px(c, x + 12 + h * 14, 44, 7, 3, 'yellow3'); px(c, x + 19 + h * 14, 44, 7, 3, 'ink1'); }   // hazard header
      px(c, x + 12, 47, 104, 5, 'grey4'); px(c, x + 12, 47, 104, 1, 'grey5');                    // rolled-up door
      for (let g = 0; g < 3; g++) px(c, x + 12, 49 + g * 2, 104, 1, 'grey3');
      // the opening is left transparent; fill the lower wall under it with a kerb and bay number
      px(c, x + 12, 110, 104, 8, 'grey2'); px(c, x + 12, 110, 104, 1, 'ink0');
      drawText(c, 'BAY ' + (bay + 1), x + 64, 36, 'yellow3', { align: 'center' });
    }
    // tire rack in bay 0 front-left, stacks in bay 2, bollards
    blk(c, 15, 70, 40, 44, 'blue'); for (let s = 0; s < 3; s++) { px(c, 15, 83 + s * 14, 40, 2, 'orange3'); for (let n = 0; n < 3; n++) tire(c, 24 + n * 12, 78 + s * 14, 5); }
    for (let s = 0; s < 4; s++) { blk(c, 2 * BAY + 80, 104 - s * 6, 28, 6, 'ink'); px(c, 2 * BAY + 86, 105 - s * 6, 16, 2, 'ink4'); }
    for (const bx of [BAY + 24, BAY + 100]) { blk(c, bx, 98, 4, 16, 'yellow'); px(c, bx, 104, 4, 2, 'ink0'); }
    sign(c, BAY + 30, 58, 68, 'TIRE CENTER', 'yellow', 'ink0');
    sign(c, 2 * BAY + 24, 58, 56, 'OIL & LUBE', 'blue', 'white5');
  },
  floor: { ramp: ['grey3', 'grey4', 'grey4'], seamCol: ['grey2', 'grey3', 'grey3'], seam: 260, speck: 'grey5', lanes: [{ color: 'yellow3', z: [18, 285], dash: 0 }] },
  fgSigns: [{ text: 'FREE ROTATION', bg: 'red' }, { text: 'TIRE CENTER', bg: 'yellow', fg: 'ink0' }],
});
