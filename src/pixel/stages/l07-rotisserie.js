// L7 Rotisserie (16-bit): hot orange glow, rotating rotisserie rows, heat lamps, sauce shelves, HOT & READY signs.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, flat, disc, sign, pallet, px, drawText, BAY } from './_tiles-a.js';

function bird(c, x, y, frame) {   // golden roast chicken, frame flips glaze highlight to fake rotation
  px(c, x - 1, y - 1, 12, 10, 'ink0'); px(c, x, y, 10, 8, 'orange3'); px(c, x + 1, y + 1, 8, 4, 'orange4');
  px(c, x + (frame ? 2 : 6), y + 1, 2, 2, 'yellow4'); px(c, x, y + 5, 10, 3, 'brown3'); px(c, x + 8, y + 2, 4, 3, 'orange3'); px(c, x + 8, y + 2, 4, 1, 'ink0');
}
export const PSTAGE = makePStage({
  id: 'l07-rotisserie',
  sky: ['brown0', 'brown1', 'red0'],
  far: (c) => ceilingStrip(c, { truss: 'brown', glow: 'orange5' }),
  mid: (c) => farRacks(c, 30, 30, 'red1', 'brown1'),
  wall(c) {
    wallBase(c, 38, 'orange4', 'red3', 'orange3', 'brown2');
    px(c, 0, 76, 384, 38, 'brown3'); px(c, 0, 76, 384, 1, 'ink0');
    for (let y = 80; y < 114; y += 8) for (let x = (y / 8 & 1) * 8; x < 384; x += 16) px(c, x, y, 7, 7, 'brown4');   // brick wainscot
    // bay 0: rotisserie oven row with glowing window
    let x = 0;
    blk(c, x + 8, 66, 112, 48, 'steel'); flat(c, x + 14, 72, 100, 26, 'ink1'); px(c, x + 15, 73, 98, 24, 'orange2');
    px(c, x + 14, 102, 100, 3, 'red3'); for (let k = 0; k < 6; k++) px(c, x + 20 + k * 16, 107, 6, 3, 'ink0');
    sign(c, x + 14, 52, 100, 'ROTISSERIE', 'yellow', 'brown1');
    // bay 1: heated display case with stacked sauce shelf above
    x = BAY;
    blk(c, x + 10, 88, 108, 26, 'steel'); flat(c, x + 14, 92, 100, 14, 'orange5'); px(c, x + 14, 92, 100, 2, 'white5');
    for (let s = 0; s < 2; s++) { px(c, x + 12, 66 + s * 12, 104, 3, 'ink0'); for (let b = 0; b < 12; b++) { px(c, x + 14 + b * 8, 58 + s * 12, 5, 8, 'ink0'); px(c, x + 15 + b * 8, 59 + s * 12, 3, 6, ['red', 'orange', 'yellow'][(b + s) % 3] + '3'); } }
    sign(c, x + 14, 44, 100, 'HOT & READY', 'red', 'white5');
    // bay 2: heat-lamp rail + sauce shelf + pallet of charcoal
    x = BAY * 2;
    for (let l = 0; l < 3; l++) { px(c, x + 14 + l * 34, 58, 3, 12, 'steel3'); blk(c, x + 8 + l * 34, 70, 16, 6, 'red'); }
    pallet(c, x + 8, 114, 50); blk(c, x + 10, 92, 46, 18, 'brown'); drawText(c, 'COAL', x + 33, 98, 'tan4', { align: 'center' });
    sign(c, x + 62, 90, 60, 'WHOLE BIRD $4.99', 'red', 'white5');
  },
  dyn(ctx, off, t) {   // two rows of birds spin (2-frame glaze flip) + heat-lamp flicker
    const fr = Math.floor(t * 4) & 1, o = ((off % 384) + 384) % 384;
    for (let dx = -o; dx < 384; dx += 384) { for (let k = 0; k < 6; k++) bird(ctx, dx + 20 + k * 16, 78, (k + fr) & 1); px(ctx, dx + BAY + 14, 96, 1, 1, 'ink0'); for (let l = 0; l < 3; l++) px(ctx, dx + BAY * 2 + 10 + l * 34, 77 + fr, 12, 1, fr ? 'orange4' : 'yellow4'); }
  },
  floor: { ramp: ['brown2', 'brown3', 'brown3'], alt: ['brown1', 'brown2', 'brown2'], seamCol: ['brown0', 'brown1', 'brown1'], seam: 140, zStep: 70 },
  fgSigns: [{ text: 'HOT & READY', bg: 'orange' }, { text: 'ROTISSERIE', bg: 'yellow', fg: 'brown1' }],
});
