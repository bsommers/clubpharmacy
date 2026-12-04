// L5 Rotating Specials (16-bit): loud magenta/yellow clearance, starbursts, bunting, odd pallets.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, disc, sign, pallet, px, drawText, BAY } from './_tiles-a.js';

function star(c, cx, cy, r, col) {   // chunky 8-point starburst from rects
  px(c, cx - r - 1, cy - 3, r * 2 + 3, 7, 'ink0'); px(c, cx - 3, cy - r - 1, 7, r * 2 + 3, 'ink0');
  px(c, cx - r, cy - 2, r * 2 + 1, 5, col + 3); px(c, cx - 2, cy - r, 5, r * 2 + 1, col + 3);
  const d = Math.floor(r * 0.7); px(c, cx - d, cy - d, d * 2 + 1, d * 2 + 1, col + 3); px(c, cx - d, cy - d, d * 2 + 1, 1, col + 4);
}
const FLAGS = ['yellow', 'red', 'blue', 'green', 'orange'];

export const PSTAGE = makePStage({
  id: 'l05-specials',
  sky: ['purple0', 'purple1', 'purple1'],
  far: (c) => ceilingStrip(c, { truss: 'purple', glow: 'pink5' }),
  mid: (c) => farRacks(c, 28, 34, 'purple2', 'purple1'),
  wall(c) {
    wallBase(c, 36, 'purple3', 'yellow3', 'purple2', 'purple1');
    for (let x = 0; x < 384; x += 6) { px(c, x, 41, 3, 1, 'yellow4'); }                       // marquee dashes
    // bunting across the whole strip (wraps cleanly: 384 / 12 = 32 flags)
    for (let i = 0; i < 32; i++) { const x = i * 12, sag = Math.round(Math.sin((i / 32) * Math.PI * 6) * 3) + 4; px(c, x, 43 + sag - 1, 12, 1, 'ink0'); px(c, x + 1, 44 + sag, 10, 3, FLAGS[i % 5] + '3'); px(c, x + 3, 47 + sag, 6, 2, FLAGS[i % 5] + '3'); px(c, x + 5, 49 + sag, 2, 1, FLAGS[i % 5] + '2'); }
    let x = 0;                                                                                  // bay 0: starburst + sale sign
    star(c, x + 40, 72, 17, 'yellow'); drawText(c, '50%', x + 40, 67, 'red3', { align: 'center' }); drawText(c, 'OFF', x + 40, 74, 'red3', { align: 'center' });
    sign(c, x + 70, 60, 52, 'CLEARANCE', 'red', 'white5');
    pallet(c, x + 14, 114, 52); blk(c, x + 15, 92, 50, 18, 'blue'); drawText(c, 'POOL FLOATS', x + 40, 98, 'white5', { align: 'center' });
    for (let k = 0; k < 3; k++) disc(c, x + 22 + k * 14, 89, 5, FLAGS[k]);
    x = BAY;                                                                                    // bay 1: gnome pallet + bin
    pallet(c, x + 10, 114, 40); blk(c, x + 11, 100, 38, 10, 'red'); drawText(c, 'GNOMES', x + 30, 103, 'white5', { align: 'center' });
    for (let g = 0; g < 3; g++) { px(c, x + 16 + g * 11, 88, 6, 10, 'ink0'); px(c, x + 17 + g * 11, 92, 4, 5, 'blue3'); px(c, x + 17 + g * 11, 89, 4, 3, 'red4'); px(c, x + 17 + g * 11, 91, 4, 2, 'white5'); }
    blk(c, x + 70, 90, 50, 24, 'red'); drawText(c, 'BIN', x + 95, 98, 'white5', { align: 'center' });
    for (let k = 0; k < 3; k++) disc(c, x + 80 + k * 14, 88, 5, ['yellow', 'green', 'white'][k]);
    sign(c, x + 20, 56, 90, 'THIS WEEK ONLY', 'yellow', 'purple0');
    x = BAY * 2;                                                                                // bay 2: starburst + banner
    star(c, x + 88, 74, 15, 'pink'); drawText(c, 'MARK-', x + 88, 68, 'white5', { align: 'center' }); drawText(c, 'DOWN', x + 88, 75, 'white5', { align: 'center' });
    sign(c, x + 6, 56, 60, 'WHILE SUPPLIES', 'blue', 'white5');
    pallet(c, x + 10, 114, 50); blk(c, x + 12, 86, 46, 24, 'yellow'); px(c, x + 12, 96, 46, 2, 'yellow4');
  },
  dyn(ctx, off, t) {    // chasing marquee bulbs along the trim
    const ph = Math.floor(t * 4) & 3, o = ((off % 384) + 384) % 384;
    for (let i = 0; i < 64; i++) { const bx = i * 6 - o + (i * 6 - o < 0 ? 384 : 0); px(ctx, bx, 41, 3, 1, (i & 3) === ph ? 'white5' : 'yellow2'); }
  },
  floor: { ramp: ['purple2', 'purple3', 'purple3'], alt: ['purple1', 'purple2', 'purple2'], seamCol: ['purple0', 'purple1', 'purple1'], seam: 130, zStep: 65 },
  fgSigns: [{ text: 'THIS WEEK ONLY', bg: 'yellow', fg: 'purple0' }, { text: 'CLEARANCE', bg: 'pink' }],
});
