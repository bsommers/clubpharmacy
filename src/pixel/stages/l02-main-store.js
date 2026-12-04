// L2 Main store floor (16-bit): classic warehouse, tall racking, pallets of bulk goods, orange/navy.
import { makePStage, ceilingStrip, farRacks, wallBase, blk, flat, rack, pallet, sign, px, drawText, BAY } from './_tiles-a.js';

const BOXC = ['tan', 'orange', 'blue', 'white', 'green', 'tan', 'red'];
const stock = (c, x, y, w, h, s) => { let bx = x; let i = s * 3; while (bx + 8 < x + w) { const bw = 9 + ((i * 5) % 7), bh = Math.min(h, 10 + ((i * 3) % 6)); blk(c, bx, y + h - bh, bw, bh, BOXC[i % BOXC.length]); bx += bw + 2; i++; } };

export const PSTAGE = makePStage({
  id: 'l02-main-store',
  sky: ['steel0', 'steel1', 'steel1'],
  far: (c) => ceilingStrip(c, { truss: 'steel', glow: 'yellow5' }),
  mid: (c) => farRacks(c, 24, 40, 'steel2', 'steel1'),
  wall(c) {
    wallBase(c, 36, 'grey4', 'orange3', 'grey3', 'blue1');
    // bay 0 + bay 2: tall racking full of boxes; bay 1: pallets of paper goods under a sign
    rack(c, 6, 40, 116, 74, 4, stock);
    sign(c, 18, 30, 92, 'BULK BUYS', 'orange', 'white5');
    const x = BAY;
    for (let p = 0; p < 2; p++) {
      const px0 = x + 8 + p * 58; pallet(c, px0, 114, 50);
      blk(c, px0 + 1, 76, 48, 34, 'white'); px(c, px0 + 1, 90, 48, 1, 'white2'); px(c, px0 + 1, 100, 48, 1, 'white2');
      blk(c, px0 + 12, 70, 26, 5, 'white'); drawText(c, p ? '48 ROLLS' : '24 PACK', px0 + 25, 82, 'blue2', { align: 'center' });
    }
    sign(c, x + 14, 56, 100, 'PAPER GOODS', 'green', 'white5');
    const x2 = BAY * 2;
    rack(c, x2 + 6, 40, 116, 74, 4, (cc, rx, ry, rw, rh, s) => { for (let i = 0; i + 14 < rw; i += 17) { flat(cc, rx + i, ry + rh - 12, 15, 11, 'ink2'); px(cc, rx + i + 1, ry + rh - 11, 13, 9, s & 1 ? 'blue4' : 'teal3'); px(cc, rx + i + 2, ry + rh - 10, 4, 1, 'white5'); } });
    sign(c, x2 + 18, 30, 92, 'ELECTRONICS', 'blue', 'white5');
  },
  floor: { ramp: ['grey2', 'grey3', 'grey4'], seamCol: ['grey1', 'grey2', 'grey2'], seam: 300, speck: 'grey5' },
  fgSigns: [{ text: 'MEMBER MARK-DOWN', bg: 'red' }, { text: 'BULK BUYS', bg: 'orange' }],
});
