// L10 Christmas tree lot (16-bit): night sky, snow, string lights, tree rows behind a fence, snowy parking lot. (pixel-stages-b)
import { px, opx } from '../pix.js';
import { makeStage, FT, W, hash, mod, sign, lamp } from './_tiles-b.js';

function tree(c, x, y, h, big) {
  const tiers = Math.max(2, (h / 9) | 0);
  px(c, x - 1, y - 3, 3, 3, 'brown2');
  for (let k = 0; k < tiers; k++) { const ty = y - 3 - (k + 1) * ((h - 3) / tiers | 0), hw = Math.round((tiers - k) * (big ? 3.4 : 2.4)) + 2, th = ((h - 3) / tiers | 0) + 3;
    for (let r = 0; r < th; r++) { const ww = Math.max(1, Math.round(hw * (r + 1) / th)); px(c, x - ww, ty + r, ww * 2 + 1, 1, r > th - 3 ? 'green1' : (r < 2 ? 'green4' : 'green2')); px(c, x - ww, ty + r, 1, 1, 'ink0'); px(c, x + ww, ty + r, 1, 1, 'ink0'); }
    px(c, x - 1, ty + 1, 1, 1, 'green5'); }
  px(c, x, y - h - 1, 1, 2, 'yellow4'); px(c, x - 1, y - h, 3, 1, 'yellow4');
}
const sky = (c, w, h) => { const b = ['ink0', 'blue0', 'blue0', 'blue1', 'blue1', 'blue2']; for (let i = 0; i < 6; i++) px(c, 0, ((h * i) / 6) | 0, w, Math.ceil(h / 6) + 1, b[i]);
  for (let i = 0; i < 40; i++) px(c, (hash(i) * w) | 0, (hash(i + 99) * 70) | 0, 1, 1, 'white4'); px(c, 300, 14, 12, 12, 'yellow5'); px(c, 303, 12, 6, 16, 'yellow5'); px(c, 306, 14, 6, 12, 'blue1'); };
const hills = (c, w, h) => { for (let x = 0; x < w; x++) { const hh = 22 + Math.round(8 * Math.sin(x / 40) + 5 * Math.sin(x / 13)); px(c, x, h - hh, 1, hh, 'blue1'); px(c, x, h - hh, 1, 1, 'white2'); }
  for (let x = 8; x < w; x += 22 + ((hash(x) * 12) | 0)) tree(c, x, h - 8, 22 + ((hash(x + 3) * 8) | 0), false); };
const mid = (c, w, h) => { for (let x = 10; x < w; x += 30) { tree(c, x, h - 4, 30 + ((hash(x) * 10) | 0), false); px(c, x - 8, h - 4, 18, 4, 'white3'); } };
function wall(c, w, h) {
  px(c, 0, 52, w, h - 52, 'white0'); px(c, 0, 52, w, 1, 'white4');
  for (let x = 6; x < w; x += 28) { const k = (hash(x * 3) * 3) | 0; tree(c, x + 10, h - 8, 36 + k * 6, true); }
  for (let x = 0; x < w; x += 12) for (let y = 70; y < h - 6; y += 12) { px(c, x, y, 12, 1, 'steel3'); px(c, x + ((y / 12) & 1 ? 6 : 0), y, 1, 12, 'steel3'); }   // chain-link
  for (let x = 0; x < w; x += 96) { px(c, x, 62, 3, h - 62, 'steel2'); px(c, x, 62, 1, h - 62, 'steel4'); }
  px(c, 0, h - 6, w, 6, 'white3'); px(c, 0, h - 6, w, 1, 'white5'); px(c, 0, h - 1, w, 1, 'steel1');
  sign(c, 'TREE LOT', 330, 58, 'green3', 'white5'); sign(c, 'FRESH CUT', 70, 58, 'red3', 'white5'); sign(c, '$ 40 ALL', 600, 58, 'yellow4', 'red1');
}
export const PSTAGE = makeStage({
  id: 'l10-christmas-trees',
  sky: { paint: sky, dyn(c, t) { for (let i = 0; i < 6; i++) if (((t * 2 + i * 1.7) | 0) % 3 === 0) px(c, 40 + i * 57, 8 + (i * 13) % 40, 1, 1, 'white5'); } },
  far: { s: 0.25, paint: hills }, mid: { s: 0.5, paint: mid },
  wall: { paint: wall, dyn(c, ox, t) { for (let x = 0; x < 768; x += 8) { const sy = 46 + Math.round(Math.sin(x / 8 * 0.9) * 2); const cc = ['red4', 'yellow4', 'green4', 'blue4'][(x / 8 + ((t * 2) | 0)) & 3]; px(c, ox + x, sy, 8, 1, 'ink2'); px(c, ox + x + 3, sy + 1, 2, 2, cc); } } },
  floor: { a: 'grey2', b: 'grey1', ln: 'grey0', row(c, sx, y, tw, wi, band) { if (hash(wi * 7 + band * 3) > 0.93) px(c, sx + 1, y, Math.max(1, tw - 2), 1, 'white1'); } },
  floorExtra(c, camX) { for (let i = -1; i < 9; i++) { const wx = Math.floor(camX / 380) * 380 + i * 380; const sx = 192 + Math.round((wx - camX - 640) * 0.9 * 0.3); px(c, sx, 150, 3, 38, 'yellow3'); } },
  fg: { every: 900, paint(c, x) { px(c, x, 0, 4, 60, 'brown2'); px(c, x, 0, 1, 60, 'brown4'); for (let k = 0; k < 8; k++) px(c, x + 4 + k * 3, 4 + ((k & 1) ? 2 : 0), 2, 2, ['red4', 'yellow4', 'green4', 'blue4'][k & 3]); } },
  fgDyn(c, camX, t) { for (let i = 0; i < 36; i++) { const x = mod(Math.floor(hash(i) * W + t * (6 + (i % 5)) * 3 - camX * 0.1), W), y = mod(Math.floor(hash(i + 50) * 216 + t * (14 + (i % 4) * 4)), 216); px(c, x, y, 1, 1, i & 1 ? 'white5' : 'white3'); } },
});
