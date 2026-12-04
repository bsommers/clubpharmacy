// Pixel quadrupeds: fox (variant 'chicken') and waste-beast. Owner pixel-villains.
import { px } from '../../pix.js';
import { blk, tline, eye, quad } from './rig.js';

const sw = (a) => ((a.t || 0) * 3 | 0) & 1;

// ---- fox ----
function foxHead(c, x, y, m, a) {
  blk(c, x - 6, y - 11, 4, 6, 'orange3'); px(c, x - 5, y - 9, 2, 3, 'brown1'); blk(c, x - 1, y - 12, 4, 7, 'orange3'); px(c, x, y - 10, 2, 3, 'brown1');
  blk(c, x - 6, y - 5, 11, 10, 'orange3'); blk(c, x + 4, y - 1, 8, 5, 'orange3'); px(c, x + 11, y - 1, 2, 2, 'ink0');
  px(c, x - 1, y + 3, 7, 2, 'tan5'); eye(c, x + 1, y - 3, m, 'dot');
  if (m !== 'ko' && m !== 'calm') px(c, x, y - 5, 4, 1, 'ink0');
  if (m === 'atk') { px(c, x + 5, y + 3, 7, 3, 'red1'); px(c, x + 5, y + 3, 1, 1, 'white5'); px(c, x + 9, y + 3, 1, 1, 'white5'); }
  if (a.variant === 'chicken') { blk(c, x + 8, y + 3, 7, 5, 'orange2'); px(c, x + 9, y + 4, 4, 1, 'orange3'); px(c, x + 15, y + 5, 4, 1, 'white5'); px(c, x + 18, y + 4, 1, 3, 'white5'); }
}
const FOX = { legH: 12, legW: 3, bodyW: 26, bodyH: 11, fur: 'orange3', leg: 'orange3', paw: 'brown1', belly: 'tan5', neck: [24, 3], head: foxHead,
  tail: (c, x, y, f, a) => { const s = sw(a); tline(c, x + 2, y + 2, x - 6, y - 3 - s, 5, 'orange3'); blk(c, x - 12, y - 8 - s, 5, 5, 'white4'); } };

// ---- waste beast ----
function lionHead(c, x, y, m) {
  blk(c, x - 13, y - 11, 26, 22, 'brown2'); px(c, x - 15, y - 5, 2, 10, 'ink0'); px(c, x - 14, y - 5, 2, 10, 'brown2'); px(c, x - 11, y - 14, 18, 3, 'brown2');
  blk(c, x - 7, y - 7, 15, 15, 'tan3'); blk(c, x + 3, y, 10, 7, 'tan4'); px(c, x + 11, y, 3, 2, 'ink0');
  blk(c, x - 6, y - 10, 4, 4, 'tan3'); blk(c, x + 3, y - 10, 4, 4, 'tan3');
  eye(c, x - 1, y - 4, m, 'dot'); if (m !== 'ko' && m !== 'calm') px(c, x - 2, y - 6, 6, 1, 'ink0');
  if (m === 'atk') { px(c, x + 3, y + 5, 10, 5, 'red1'); px(c, x + 4, y + 5, 2, 2, 'white5'); px(c, x + 10, y + 5, 2, 2, 'white5'); } else px(c, x + 4, y + 6, 8, 1, 'ink0');
}
function goat(c, x, y, nx, ny, m, a, ph) {
  const hx = x + (((a.t || 0) * 2 + ph | 0) & 1), hy = y;
  tline(c, nx, ny, hx, hy + 3, 5, 'white3');
  tline(c, hx - 2, hy - 4, hx - 4, hy - 9, 2, 'tan5'); tline(c, hx + 1, hy - 4, hx + 1, hy - 10, 2, 'tan5');
  blk(c, hx - 4, hy - 4, 9, 8, 'white3'); blk(c, hx + 3, hy, 6, 5, 'white4'); px(c, hx + 8, hy + 1, 1, 2, 'ink0'); px(c, hx + 5, hy + 5, 1, 3, 'white2');
  if (m === 'ko') { px(c, hx - 1, hy - 2, 2, 2, 'ink0'); } else { px(c, hx - 1, hy - 2, 3, 2, 'yellow4'); px(c, hx, hy - 2, 1, 2, 'ink0'); }
  if (m === 'atk') px(c, hx + 4, hy + 4, 5, 2, 'red1');
}
const WASTE = { legH: 22, legW: 8, bodyW: 48, bodyH: 22, fur: 'tan3', leg: 'tan3', paw: 'brown2', belly: 'tan4', neck: [46, 8], head: lionHead,
  tail: (c, x, y, f, a) => { for (let s = 0; s < 2; s++) { let sx = x + 1, sy = y + 6 + s * 5; const w = sw(a) ^ s; for (let i = 0; i < 3; i++) { const nx = sx - 4, ny = sy - 5 + (w && i ? 1 : 0); tline(c, sx, sy, nx, ny, 3, 'green3'); sx = nx; sy = ny; } blk(c, sx - 2, sy - 3, 4, 3, 'green3'); px(c, sx - 1, sy - 2, 1, 1, 'yellow5'); } },
  extra: (c, bx, by, f, a) => {
    blk(c, bx + 4, by + 3, 6, 5, 'green4'); blk(c, bx + 14, by + 12, 4, 4, 'green4'); px(c, bx + 31, by + 2, 4, 2, 'green4');
    const m = f.mode; goat(c, bx + 16, by - 15, bx + 16, by + 4, m, a, 0); goat(c, bx + 32, by - 19, bx + 30, by + 4, m, a, 1);
  } };

export const BEASTS = [
  { id: 'fox', name: 'The Fox', height: 38, width: 58, draw: (c, a) => quad(c, a, FOX) },
  { id: 'waste-beast', name: 'The Waste Beast', height: 74, width: 84, draw: (c, a) => quad(c, a, WASTE) },
];
