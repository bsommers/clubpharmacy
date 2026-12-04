// L6 Customer Service / Returns (16-bit): beige + blue, long counter, NOW SERVING board, queue ropes, towers of returned boxes.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, flat, sign, px, drawText, BAY } from './_tiles-a.js';

const BOXC = ['tan', 'white', 'tan', 'brown'];
const tower = (c, x, base, n) => { for (let i = 0; i < n; i++) { const w = 22 - (i % 3) * 3; blk(c, x + ((22 - w) >> 1), base - (i + 1) * 9, w, 8, BOXC[i % 4]); px(c, x + 10, base - (i + 1) * 9 + 3, 3, 1, 'brown2'); } };

export const PSTAGE = makePStage({
  id: 'l06-customer-service',
  sky: ['steel0', 'steel1', 'steel1'],
  far: (c) => ceilingStrip(c, { truss: 'steel', glow: 'white5' }),
  mid: (c) => farRacks(c, 30, 30, 'tan1', 'steel1'),
  wall(c) {
    wallBase(c, 38, 'tan5', 'blue3', 'tan4', 'blue1');
    px(c, 0, 78, 384, 1, 'tan3');
    // bay 0: long counter with windows and a stack of returns
    let x = 0;
    blk(c, x + 4, 92, 120, 22, 'blue'); px(c, x + 4, 92, 120, 3, 'white4'); px(c, x + 6, 98, 116, 1, 'blue2');
    for (let w = 0; w < 2; w++) { flat(c, x + 12 + w * 58, 58, 46, 28, 'blue5'); px(c, x + 14 + w * 58, 60, 4, 24, 'white5'); px(c, x + 12 + w * 58, 86, 46, 3, 'white3'); }
    sign(c, x + 22, 46, 80, 'RETURNS', 'blue', 'white5');
    // bay 1: NOW SERVING board
    x = BAY;
    flat(c, x + 16, 44, 96, 40, 'ink1'); px(c, x + 16, 44, 96, 1, 'steel4');
    drawText(c, 'NOW SERVING', x + 64, 48, 'yellow4', { align: 'center' });
    flat(c, x + 40, 58, 48, 22, 'ink0'); // digits are painted in dyn() so they can tick over
    px(c, x + 62, 84, 4, 6, 'steel3');
    for (let p = 0; p < 4; p++) { px(c, x + 14 + p * 28, 100, 2, 14, 'steel4'); px(c, x + 14 + p * 28, 100, 1, 14, 'steel5'); blk(c, x + 12 + p * 28, 98, 6, 3, 'yellow'); if (p < 3) { px(c, x + 18 + p * 28, 103, 22, 1, 'red3'); px(c, x + 18 + p * 28, 104, 22, 1, 'red2'); } }
    // bay 2: towers of returned boxes + sign
    x = BAY * 2;
    for (let n = 0; n < 4; n++) tower(c, x + 6 + n * 28, 114, 5 + ((n * 3) % 4));
    sign(c, x + 12, 40, 100, 'NO RECEIPT? NO PROBLEM', 'blue', 'white5');
  },
  dyn(ctx, off, t) {   // ticket number that ticks over
    const n = 40 + (Math.floor(t * 0.7) % 9), o = ((off % 384) + 384) % 384;
    for (let dx = -o; dx < 384; dx += 384) drawText(ctx, String(n), dx + BAY + 64, 62, ((Math.floor(t * 2) & 1) ? 'red4' : 'red3'), { size: 'big', align: 'center' });
  },
  floor: { ramp: ['tan2', 'tan3', 'tan3'], seamCol: ['tan1', 'tan1', 'tan2'], seam: 280, lanes: [{ color: 'blue3', z: [120, 200] }] },
  fgSigns: [{ text: 'RETURNS', bg: 'blue' }, { text: 'NOW SERVING', bg: 'blue' }],
});
