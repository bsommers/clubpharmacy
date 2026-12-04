// L11 Break rooms: lockers, vending machines, fridge, bulletin board, wall clock, linoleum. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, hangSign, eachTile, wallBase, floorBase, ceilingLights, makeStage } from './_shared-b.js';

const INK = '#1e2420', FL = VIEW.floorTop;
const LOCK = ['#4a7fb0', '#5a9a72', '#b0643a', '#7a6ab0'];

function lockers(ctx, x, s, i) {
  const n = 5, lw = 40 * s, h = 190 * s, y = FL - h, c = LOCK[((i % 4) + 4) & 3];
  for (let k = 0; k < n; k++) { const lx = x + k * lw; box(ctx, lx, y, lw, h, c, INK, 3);
    for (let v = 0; v < 4; v++) line(ctx, lx + 8 * s, y + 14 * s + v * 4 * s, lx + lw - 8 * s, y + 14 * s + v * 4 * s, INK, 1.5);
    box(ctx, lx + lw - 12 * s, y + 90 * s, 5 * s, 18 * s, '#ddd', INK, 1.5);
    if (hash(i, k) < 0.4) box(ctx, lx + 6 * s, y + 44 * s, 20 * s, 14 * s, '#f8f0c8', INK, 1.5); }
}
function vending(ctx, x, s, i, t) {
  const w = 110 * s, h = 190 * s, y = FL - h;
  box(ctx, x, y, w, h, '#b41e2c', INK, 3); box(ctx, x + 8 * s, y + 12 * s, w - 40 * s, h - 60 * s, '#1c2a38', INK, 2);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(ctx, x + 12 * s + c * 22 * s, y + 18 * s + r * 30 * s, 16 * s, 22 * s, ['#e8c53a', '#4aa8e0', '#e86a3a', '#6ac878'][(r + c + i) & 3], INK, 1.5);
  box(ctx, x + w - 26 * s, y + 20 * s, 18 * s, 50 * s, '#222', INK, 2); circ(ctx, x + w - 17 * s, y + 30 * s, 3 * s, hash(i, 1) < 0.5 || (t * 2 | 0) & 1 ? '#5f5' : '#252', null);
  box(ctx, x + 14 * s, y + h - 36 * s, w - 28 * s, 22 * s, '#111', INK, 2);
  text(ctx, 'SNAX', x + w / 2, y + h - 6 * s, 12 * s, '#fff');
}
function fridge(ctx, x, s, i) {
  const w = 80 * s, h = 170 * s, y = FL - h; box(ctx, x, y, w, h, '#e6ecef', INK, 3); line(ctx, x, y + 60 * s, x + w, y + 60 * s, INK, 3);
  box(ctx, x + w - 12 * s, y + 14 * s, 5 * s, 30 * s, '#999', INK, 1.5); box(ctx, x + w - 12 * s, y + 76 * s, 5 * s, 50 * s, '#999', INK, 1.5);
  box(ctx, x + 14 * s, y + 90 * s, 28 * s, 22 * s, '#f6e27a', INK, 1.5); text(ctx, 'NO!', x + 28 * s, y + 101 * s, 9 * s, '#c22');
}
function board(ctx, x, s, i) {
  box(ctx, x, FL - 230 * s, 150 * s, 100 * s, '#b58a5a', '#6a4a2a', 5);
  for (let k = 0; k < 6; k++) { const px = x + 12 * s + (k % 3) * 46 * s, py = FL - 220 * s + Math.floor(k / 3) * 44 * s; box(ctx, px, py, 36 * s, 32 * s, ['#fff', '#fde88a', '#bfe3ff'][k % 3], INK, 1.5); circ(ctx, px + 18 * s, py + 4 * s, 2.5 * s, '#d22', null); }
}
function clock(ctx, x, y, s, t) { circ(ctx, x, y, 26 * s, '#fff', INK, 3); const a = t * 0.2; line(ctx, x, y, x + Math.sin(a) * 18 * s, y - Math.cos(a) * 18 * s, INK, 2.5); line(ctx, x, y, x + Math.sin(a / 12) * 12 * s, y - Math.cos(a / 12) * 12 * s, INK, 3.5); }

export const STAGE = makeStage({
  id: 'l11-breakrooms', name: 'break rooms', palette: { wall: '#cfd8c4', floor: '#a8a28c', accent: '#b41e2c', trim: '#1e2420' },
  layers: [
    { s: 0.35, draw(ctx, camX) { ctx.fillStyle = '#bcc6b0'; ctx.fillRect(0, 0, VIEW.w, VIEW.floorTop); ceilingLights(ctx, camX, 0.35, { y: 20, period: 280 }); } },
  ],
  drawBackWall(ctx, camX, view, t) {
    wallBase(ctx, camX, { wall: '#d3dcc8', band: '#8fa482', bandH: 48, seam: 'rgba(40,60,30,0.10)', seamEvery: 180 });
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, 0, VIEW.w, 30);
    eachTile(camX, BACK_S, 340, 220, (sx, i, s) => {
      const k = ((i % 4) + 4) % 4;
      if (k === 0) lockers(ctx, sx, s, i); else if (k === 1) { vending(ctx, sx, s, i, t); vending(ctx, sx + 120 * s, s, i + 1, t); }
      else if (k === 2) { fridge(ctx, sx, s, i); board(ctx, sx + 110 * s, s, i); clock(ctx, sx + 260 * s, 120, s, t); }
      else { lockers(ctx, sx, s, i + 2); hangSign(ctx, sx + 100 * s, 70, 220, 42, 'BREAK ROOM', '#b41e2c', '#fff', INK); }
    });
  },
  drawFloor(ctx, camX) { floorBase(ctx, camX, { base: '#a9a38f', alt: '#9c967f', line: 'rgba(40,36,24,0.22)', xEvery: 100, zRows: 8, checker: true }); },
  drawForeground(ctx, camX) {
    eachTile(camX, 1.2, 1400, 100, (sx, i) => { if (hash(i, 2) < 0.5) return; ctx.globalAlpha = 0.75; // hanging motivational poster
      line(ctx, sx, 0, sx, 40, INK, 3); rbox(ctx, sx - 40, 40, 130, 70, 5, '#f4efe0', INK, 3); text(ctx, 'TEAMWORK', sx + 25, 62, 17, '#2a6aa0'); text(ctx, '(MOSTLY)', sx + 25, 88, 15, '#b41e2c'); ctx.globalAlpha = 1; });
  },
});
