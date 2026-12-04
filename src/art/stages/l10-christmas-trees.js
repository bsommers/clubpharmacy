// L10 Christmas tree lot (outdoor, night): sky, string lights, falling snow, tree rows, parking lot. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, poly, eachTile, floorBase, makeStage, screenXAt, project, floorY } from './_shared-b.js';

const INK = '#0c1020', FL = VIEW.floorTop;
const skyGrad = new WeakMap();
function sky(ctx) {
  let g = skyGrad.get(ctx);
  if (!g) { g = ctx.createLinearGradient(0, 0, 0, FL); g.addColorStop(0, '#0a1030'); g.addColorStop(0.6, '#1c2c5c'); g.addColorStop(1, '#3a4a7c'); skyGrad.set(ctx, g); }
  return g;
}
function tree(ctx, x, base, h, col, snow) {
  const w = h * 0.5;
  for (let k = 0; k < 3; k++) { const y0 = base - h * (0.28 + k * 0.3), tw = w * (1 - k * 0.28), th = h * 0.42;
    poly(ctx, [x - tw / 2, y0, x + tw / 2, y0, x, y0 - th], col, INK, 2);
    if (snow) poly(ctx, [x - tw * 0.16, y0 - th * 0.55, x + tw * 0.16, y0 - th * 0.55, x, y0 - th], 'rgba(235,245,255,0.85)'); }
  box(ctx, x - 5, base - h * 0.28, 10, h * 0.28, '#5a3a22', INK, 2);
}
// Far silhouette row: same geometry as tree(), batched into 3 paths (fill, ink outline, snow caps) instead of ~8 draw calls per tree.
function forest(ctx, camX, s, period, margin, base, h0, hVar, seed, col) {
  const tris = [], snow = [], trunks = [];
  eachTile(camX, s, period, margin, (x, i) => {
    const h = h0 + hash(i, seed) * hVar, w = h * 0.5;
    for (let k = 0; k < 3; k++) { const y0 = base - h * (0.28 + k * 0.3), tw = w * (1 - k * 0.28), th = h * 0.42;
      tris.push(x - tw / 2, y0, x + tw / 2, y0, x, y0 - th); snow.push(x - tw * 0.16, y0 - th * 0.55, x + tw * 0.16, y0 - th * 0.55, x, y0 - th); }
    trunks.push(x - 5, base - h * 0.28, 10, h * 0.28);
  });
  ctx.beginPath(); for (let i = 0; i < tris.length; i += 6) { ctx.moveTo(tris[i], tris[i + 1]); ctx.lineTo(tris[i + 2], tris[i + 3]); ctx.lineTo(tris[i + 4], tris[i + 5]); ctx.closePath(); }
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < snow.length; i += 6) { ctx.moveTo(snow[i], snow[i + 1]); ctx.lineTo(snow[i + 2], snow[i + 3]); ctx.lineTo(snow[i + 4], snow[i + 5]); ctx.closePath(); }
  ctx.fillStyle = 'rgba(235,245,255,0.85)'; ctx.fill();
  ctx.beginPath(); for (let i = 0; i < trunks.length; i += 4) ctx.rect(trunks[i], trunks[i + 1], trunks[i + 2], trunks[i + 3]);
  ctx.fillStyle = '#5a3a22'; ctx.fill(); ctx.stroke();
}
const LIGHT = ['#ff4040', '#ffd24a', '#5aff7a', '#58b8ff'];
function stringLights(ctx, camX, s, y, sag, t) {
  eachTile(camX, s, 180, 20, (sx, i) => {
    const w = 180 * s; ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, y); ctx.quadraticCurveTo(sx + w / 2, y + sag * 2, sx + w, y); ctx.stroke();
    for (let k = 1; k < 6; k++) { const u = k / 6, bx = sx + w * u, by = y + sag * 2 * u * (1 - u) * 2, on = ((Math.floor(t * 2.2) + k + i) & 1) === 0;
      circ(ctx, bx, by + 4, on ? 5 : 4, LIGHT[(k + i) & 3], INK, 1.5); if (on) { ctx.globalAlpha = 0.25; circ(ctx, bx, by + 4, 11, LIGHT[(k + i) & 3]); ctx.globalAlpha = 1; } }
  });
}
function lampPost(ctx, x, s) { box(ctx, x, FL - 230 * s, 6 * s, 230 * s, '#2a3040', INK, 2); box(ctx, x - 20 * s, FL - 236 * s, 46 * s, 8 * s, '#2a3040', INK, 2);
  ctx.fillStyle = 'rgba(255,240,170,0.16)'; poly(ctx, [x - 20 * s, FL - 228 * s, x + 26 * s, FL - 228 * s, x + 90 * s, FL, x - 84 * s, FL], 'rgba(255,240,170,0.10)'); circ(ctx, x + 3 * s, FL - 230 * s, 6 * s, '#fff6b0'); }

export const STAGE = makeStage({
  id: 'l10-christmas-trees', name: 'christmas tree lot', palette: { wall: '#1c2c5c', floor: '#3a3e4c', accent: '#2f9a4a', trim: '#0c1020' },
  drawSky(ctx, view, camX, t) {
    ctx.fillStyle = sky(ctx); ctx.fillRect(0, 0, VIEW.w, FL + 4);
    ctx.fillStyle = '#ffffe6'; for (let i = 0; i < 70; i++) { const x = (hash(i, 1) * 1400 - camX * 0.04 + 1400) % 1280, y = hash(i, 2) * 260, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.globalAlpha = 0.35 + 0.5 * tw; ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1;
    const mx = ((900 - camX * 0.03) % 1500 + 1500) % 1500 - 100; circ(ctx, mx, 90, 38, '#f4f0d0'); circ(ctx, mx + 12, 82, 36, '#0e1638');
  },
  layers: [
    { s: 0.25, draw(ctx, camX) { eachTile(camX, 0.25, 90, 40, (sx, i) => tree(ctx, sx, FL - 20, 120 + hash(i, 3) * 70, '#0f2a24', true)); } },
    { s: 0.5, draw(ctx, camX, view, t) { eachTile(camX, 0.5, 200, 60, (sx, i) => tree(ctx, sx, FL - 4, 150 + hash(i, 4) * 80, '#164a34', true)); stringLights(ctx, camX, 0.5, 60, 14, t); } },
  ],
  drawBackWall(ctx, camX, view, t) {
    // chain-link fence + tree rack + snowy ground strip + lamp posts
    ctx.fillStyle = '#e8eef8'; ctx.fillRect(0, FL - 14, VIEW.w, 14);
    ctx.strokeStyle = 'rgba(180,200,225,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = -40; x < VIEW.w + 40; x += 14) { ctx.moveTo(x, FL - 130); ctx.lineTo(x + 130, FL - 14); ctx.moveTo(x + 130, FL - 130); ctx.lineTo(x, FL - 14); } ctx.stroke();
    ctx.fillStyle = 'rgba(12,16,32,0.0)';
    eachTile(camX, BACK_S, 170, 80, (sx, i, s) => { const h = 110 + hash(i, 5) * 60; tree(ctx, sx + 40 * s, FL - 8, h * s * 1.2, i & 1 ? '#1d6a3e' : '#237a46', true);
      if (hash(i, 6) < 0.5) { circ(ctx, sx + 40 * s, FL - 8 - h * s * 0.6, 4, '#ff4040', INK, 1); circ(ctx, sx + 28 * s, FL - 8 - h * s * 0.4, 4, '#ffd24a', INK, 1); } });
    eachTile(camX, BACK_S, 700, 120, (sx, i, s) => lampPost(ctx, sx + 300 * s, s));
    eachTile(camX, BACK_S, 1100, 200, (sx, i, s) => { rbox(ctx, sx, FL - 130 * s, 260 * s, 52 * s, 6, '#c8102e', INK, 3); text(ctx, 'TREES  $20', sx + 130 * s, FL - 104 * s, 24 * s, '#fff'); box(ctx, sx + 20 * s, FL - 78 * s, 6 * s, 78 * s, '#5a3a22', INK, 2); box(ctx, sx + 234 * s, FL - 78 * s, 6 * s, 78 * s, '#5a3a22', INK, 2); });
    stringLights(ctx, camX, BACK_S, FL - 190, 12, t);
  },
  drawFloor(ctx, camX) {
    floorBase(ctx, camX, { base: '#3a3e4c', alt: '#444858', line: 'rgba(255,255,255,0.0)', xEvery: 240, zRows: 3, checker: false,
      stripes: [{ every: 240, off: 0, w: 8, col: 'rgba(240,240,240,0.65)' }] });
    // snow dusting + oil stains
    ctx.fillStyle = 'rgba(235,245,255,0.18)'; ctx.fillRect(0, VIEW.floorTop, VIEW.w, 14);
    eachTile(camX, 1, 410, 40, (sx, i) => { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(sx + 60, floorY(60 + hash(i, 1) * 200), 34, 6, 0, 0, 6.3); ctx.fill(); });
  },
  drawForeground(ctx, camX, view, t) {
    stringLights(ctx, camX, 1.2, 28, 18, t);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) { const z = hash(i, 11), sz = 1.5 + z * 3.2, x = (hash(i, 12) * 1400 + Math.sin(t * 0.8 + i) * 24 - camX * (0.3 + z * 0.5) + 14000) % 1360 - 40, y = ((hash(i, 13) * 760 + t * (50 + z * 90)) % 760) - 20;
      ctx.fillRect(x, y, sz, sz); }
  },
});
