// L8 Bakery: warm cream wall, brick ovens, bread racks, sheet cakes, hanging BAKERY sign. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, poly, hangSign, eachTile, wallBase, floorBase, racking, ceilingLights, makeStage, shade } from './_shared-b.js';

const INK = '#2a1c14', FL = VIEW.floorTop;
const BREADS = ['#c98a3c', '#b5702a', '#d9a352', '#9a5a22'];

function oven(ctx, x, s, t) {
  const w = 150 * s, h = 190 * s, y = FL - h;
  box(ctx, x, y, w, h, '#8c4a38', INK, 3);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) box(ctx, x + 6 * s + c * (w - 12 * s) / 4, y + 8 * s + r * 12 * s, (w - 12 * s) / 4 - 2, 10 * s, (r + c) & 1 ? '#a35a44' : '#7a3e2f');
  rbox(ctx, x + 14 * s, y + 70 * s, w - 28 * s, 80 * s, 10, '#2a1a14', INK, 3);
  const glow = 0.6 + 0.4 * Math.sin(t * 5 + x * 0.01);
  rbox(ctx, x + 22 * s, y + 80 * s, w - 44 * s, 60 * s, 8, `rgba(255,${Math.round(150 + 60 * glow)},40,0.95)`);
  for (let k = 0; k < 3; k++) circ(ctx, x + 40 * s + k * 36 * s, y + 118 * s, 10 * s, BREADS[k], INK, 2);
  box(ctx, x + 10 * s, y + 156 * s, w - 20 * s, 8 * s, '#ccc', INK, 2);
  for (let k = 0; k < 3; k++) circ(ctx, x + 30 * s + k * 45 * s, y + 175 * s, 5 * s, '#e8d9a0', INK, 2);
}
function breadRack(ctx, x, s, i) {
  const w = 110 * s, h = 150 * s, y = FL - h;
  box(ctx, x, y, 5 * s, h, '#5c4a3c', INK, 2); box(ctx, x + w - 5 * s, y, 5 * s, h, '#5c4a3c', INK, 2);
  for (let l = 0; l < 4; l++) { const yy = y + 12 * s + l * 34 * s; box(ctx, x, yy + 20 * s, w, 5 * s, '#7a6450', INK, 2);
    for (let k = 0; k < 3; k++) { rbox(ctx, x + 8 * s + k * 32 * s, yy + 4 * s, 28 * s, 16 * s, 8, BREADS[(i + l + k) & 3], INK, 2); line(ctx, x + 16 * s + k * 32 * s, yy + 8 * s, x + 20 * s + k * 32 * s, yy + 16 * s, INK, 1.5); } }
}
function cakeCase(ctx, x, s, i) {
  const w = 190 * s, h = 80 * s, y = FL - 110 * s;
  box(ctx, x, FL - 40 * s, w, 40 * s, '#e8dcc8', INK, 3);
  box(ctx, x, y, w, h, 'rgba(190,225,240,0.5)', INK, 3);
  const cols = ['#f4b6c8', '#f8f0d8', '#7a4a32', '#f6e27a'];
  for (let k = 0; k < 3; k++) { const cx = x + 10 * s + k * 60 * s; box(ctx, cx, y + 40 * s, 52 * s, 34 * s, cols[(i + k) & 3], INK, 2);
    box(ctx, cx, y + 36 * s, 52 * s, 8 * s, '#fff', INK, 2); circ(ctx, cx + 26 * s, y + 30 * s, 5 * s, '#d8203c', INK, 2); }
}

export const STAGE = makeStage({
  id: 'l08-bakery', name: 'bakery', palette: { wall: '#e8d4aa', floor: '#c9a27a', accent: '#c8102e', trim: '#8c4a38' },
  layers: [
    { s: 0.3, draw(ctx, camX) { ctx.fillStyle = '#dcc79a'; ctx.fillRect(0, 0, VIEW.w, VIEW.floorTop); racking(ctx, camX, 0.3, { post: '#9a8460', beam: '#b09a74', boxes: ['#c9b58a', '#b79e70', '#d4c39a', '#a98f66'], top: 60, y1: 380, levels: 4, period: 260 }); } },
    { s: 0.55, draw(ctx, camX, view, t) { ceilingLights(ctx, camX, 0.55, { y: 14, col: '#fff7dc', period: 340 }); } },
  ],
  drawBackWall(ctx, camX, view, t) {
    wallBase(ctx, camX, { wall: '#ead7ae', band: '#b9835a', bandH: 64, seam: 'rgba(120,80,40,0.12)', seamEvery: 200, top: 0 });
    // subway-tile strip
    eachTile(camX, BACK_S, 40, 10, (sx, i) => { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(sx, FL - 140, 38 * BACK_S, 28 * BACK_S); });
    eachTile(camX, BACK_S, 380, 200, (sx, i, s) => {
      const k = ((i % 3) + 3) % 3;
      if (k === 0) oven(ctx, sx, s, t); else if (k === 1) breadRack(ctx, sx + 20, s, i); else cakeCase(ctx, sx, s, i);
      if (i % 4 === 0) hangSign(ctx, sx + 80 * s, 70, 190, 44, 'BAKERY', '#c8102e', '#fff6d6', INK);
      else if (i % 4 === 2) hangSign(ctx, sx + 80 * s, 74, 210, 40, 'FRESH BAKED', '#f2c14e', '#5a2a14', INK);
    });
  },
  drawFloor(ctx, camX) { floorBase(ctx, camX, { base: '#c9a27a', alt: '#b98f66', line: 'rgba(60,35,20,0.25)', xEvery: 140, zRows: 6, checker: true }); },
  drawForeground(ctx, camX, view, t) {
    eachTile(camX, 1.2, 1500, 100, (sx, i) => { if (hash(i, 8) < 0.5) return; // hanging flour-sack banner
      line(ctx, sx, 0, sx, 150, INK, 3); line(ctx, sx + 70, 0, sx + 70, 150, INK, 3);
      ctx.globalAlpha = 0.85; rbox(ctx, sx - 10, 150, 100, 60, 6, '#f6ead0', INK, 3); text(ctx, 'FLOUR', sx + 40, 180, 24, '#8c4a38'); ctx.globalAlpha = 1; });
  },
});
