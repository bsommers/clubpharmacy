// L12 Bathrooms: white tile walls, stalls, sinks + mirrors, flickering light. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, hangSign, eachTile, wallBase, floorBase, ceilingLights, makeStage } from './_shared-b.js';

const INK = '#18242a', FL = VIEW.floorTop;
const DOORS = ['#4a8fa6', '#5a9a8a', '#7a8fb0'];

function stalls(ctx, x, s, i) {
  const n = 3, w = 70 * s, h = 175 * s, y = FL - h - 18 * s;
  for (let k = 0; k < n; k++) { const sx = x + k * w, c = DOORS[(i + k + 30) % 3];
    box(ctx, sx, y, w, h, c, INK, 3); box(ctx, sx + 6 * s, y + 10 * s, w - 12 * s, h - 20 * s, shadeCol(c), null);
    box(ctx, sx + w - 18 * s, y + 80 * s, 8 * s, 14 * s, hash(i, k) < 0.5 ? '#d22' : '#2c2', INK, 1.5);
    box(ctx, sx + w / 2 - 6 * s, y + h, 12 * s, 18 * s, '#6a7a82', INK, 1.5); // feet gap sliver
  }
}
const shadeCol = (c) => 'rgba(255,255,255,0.12)';
function sinks(ctx, x, s, i, t) {
  for (let k = 0; k < 2; k++) { const sx = x + k * 120 * s;
    rbox(ctx, sx, FL - 200 * s, 90 * s, 100 * s, 10, '#cfe8f0', INK, 4); line(ctx, sx + 14 * s, FL - 190 * s, sx + 40 * s, FL - 170 * s, 'rgba(255,255,255,0.8)', 3); // mirror shine
    box(ctx, sx + 6 * s, FL - 80 * s, 78 * s, 18 * s, '#f6f6f6', INK, 3); box(ctx, sx + 38 * s, FL - 96 * s, 14 * s, 16 * s, '#aab', INK, 2);
    box(ctx, sx + 16 * s, FL - 62 * s, 58 * s, 52 * s, '#e8eef0', INK, 3); }
}
function dryer(ctx, x, s) { rbox(ctx, x, FL - 150 * s, 40 * s, 30 * s, 6, '#d8d8e0', INK, 3); }

export const STAGE = makeStage({
  id: 'l12-bathrooms', name: 'bathrooms', palette: { wall: '#e4eef0', floor: '#b8cdd2', accent: '#4a8fa6', trim: '#18242a' },
  layers: [
    { s: 0.35, draw(ctx, camX) { ctx.fillStyle = '#d4e2e6'; ctx.fillRect(0, 0, VIEW.w, VIEW.floorTop); } },
  ],
  drawBackWall(ctx, camX, view, t) {
    wallBase(ctx, camX, { wall: '#e6f0f2', band: '#9fc0c8', bandH: 90 });
    // tile grid
    ctx.strokeStyle = 'rgba(40,80,90,0.16)'; ctx.lineWidth = 1; ctx.beginPath();
    eachTile(camX, BACK_S, 48, 4, (sx) => { ctx.moveTo(sx, 0); ctx.lineTo(sx, FL); });
    for (let y = 20; y < FL; y += 40 * BACK_S) { ctx.moveTo(0, y); ctx.lineTo(VIEW.w, y); } ctx.stroke();
    eachTile(camX, BACK_S, 330, 220, (sx, i, s) => {
      if (((i % 2) + 2) % 2 === 0) stalls(ctx, sx, s, i); else { sinks(ctx, sx, s, i, t); dryer(ctx, sx + 260 * s, s); }
      if (i % 3 === 0) hangSign(ctx, sx + 100 * s, 60, 170, 40, 'RESTROOMS', '#4a8fa6', '#fff', INK);
    });
  },
  drawFloor(ctx, camX) { floorBase(ctx, camX, { base: '#c4d6da', alt: '#aac2c8', line: 'rgba(30,70,80,0.30)', xEvery: 60, zRows: 12, checker: true }); },
  drawForeground(ctx, camX, view, t) {
    // flickering fluorescent: darkness pulse + a strip of light
    const f = Math.sin(t * 23) * Math.sin(t * 7.3) + Math.sin(t * 41);
    const off = f > 1.1;
    ctx.fillStyle = off ? 'rgba(10,20,30,0.34)' : 'rgba(10,20,30,0.08)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    eachTile(camX, 1.2, 700, 100, (sx, i) => { const dead = hash(i, 5) < 0.3 && off; ctx.fillStyle = dead ? '#555a60' : '#f6fbff'; ctx.fillRect(sx, 0, 160, 9); });
    // dripping tap puddle glints near the front
    eachTile(camX, 1.1, 520, 40, (sx, i) => { if (hash(i, 6) < 0.5) return; ctx.fillStyle = 'rgba(190,225,240,0.35)'; ctx.beginPath(); ctx.ellipse(sx + 40, 690, 46, 8, 0, 0, 6.3); ctx.fill(); });
  },
});
