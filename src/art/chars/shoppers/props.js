// Props and hats for shoppers (art-shoppers). All coordinates are in the 165-unit design space, hip-frame (hip = 0,0, ground = +74).
import { INK, shade, osc, shape, ellipse, circle, poly, rrect, limb } from '../../vec.js';
import { strike } from './human.js';

export const GY = 74;
export const clampA = (v, a, b) => Math.max(a, Math.min(b, v));
/** Draw an item whose local +y runs along the arm (flip = 0..1 turns it to point the other way while the arm hangs). */
export function held(ctx, h, flip, fn) { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(-(h.ang + Math.PI * flip * (1 - clampA(h.ang / 1.5, 0, 1)))); fn(ctx); ctx.restore(); }
const text = (ctx, s, x, y, px, col) => { ctx.fillStyle = col; ctx.font = `bold ${px}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(s, x, y); };

export function capTop(col, brimCol) {
  return (ctx, G) => { const { hx, hy, hr } = G;
    shape(ctx, (c) => { c.arc(hx - 1, hy - 1, hr * 1.06, Math.PI * 1.02, Math.PI * 2.0); c.closePath(); }, col);
    rrect(ctx, hx + 0.45 * hr, hy - 0.62 * hr, 1.0 * hr, 0.2 * hr, 3, brimCol || shade(col, -0.2)); };
}
export const hardHat = (col = '#f3c316') => (ctx, G) => { const { hx, hy, hr } = G;
  shape(ctx, (c) => { c.arc(hx, hy - 2, hr * 1.1, Math.PI * 1.0, Math.PI * 2.0); c.closePath(); }, col); rrect(ctx, hx - hr * 1.2, hy - 0.2 * hr - 4, hr * 2.6, 0.2 * hr, 3, shade(col, -0.2)); rrect(ctx, hx - 0.15 * hr, hy - 1.15 * hr, 0.4 * hr, 0.9 * hr, 2, shade(col, -0.2), { noStroke: true }); };
export const beanie = (col, pom) => (ctx, G) => { const { hx, hy, hr } = G;
  shape(ctx, (c) => { c.arc(hx - 1, hy - 2, hr * 1.1, Math.PI * 1.0, Math.PI * 2.0); c.closePath(); }, col); rrect(ctx, hx - hr * 1.1, hy - 0.62 * hr, hr * 2.15, 0.28 * hr, 4, shade(col, -0.2)); circle(ctx, hx - 0.1 * hr, hy - 1.25 * hr, 0.3 * hr, pom || '#fff'); };

function cartShape(ctx, off, g) {
  const t = g - 70, b = g - 30; // basket top / bottom
  rrect(ctx, off - 6, t - 22, 18, 22, 2, '#d94f3a'); rrect(ctx, off + 14, t - 16, 16, 16, 2, '#58a83e'); // goods
  shape(ctx, (c) => { c.moveTo(off - 24, t); c.lineTo(off + 36, t); c.lineTo(off + 26, b); c.lineTo(off - 14, b); c.closePath(); }, '#dfe6ea');
  ctx.beginPath(); for (let i = 1; i < 4; i++) { const y = t + (b - t) * i / 4; ctx.moveTo(off - 24 + 10 * i / 4, y); ctx.lineTo(off + 36 - 10 * i / 4, y); }
  for (let i = 1; i < 5; i++) { const x = off - 24 + 60 * i / 5; ctx.moveTo(x, t); ctx.lineTo(x - 2 + i * 0.8, b); } ctx.lineWidth = 1.3; ctx.strokeStyle = '#7d8a93'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(off - 24, t); ctx.lineTo(off - 30, t - 8); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  circle(ctx, off - 8, g - 8, 7, '#444'); circle(ctx, off + 18, g - 8, 7, '#444'); circle(ctx, off - 8, g - 8, 2.5, '#bbb', { noStroke: true });
}
export function cart(ctx, G) {
  const off = 50 + 16 * Math.max(0, G.k); if (G.lie > 0.3) return; cartShape(ctx, off, GY);
  ctx.beginPath(); ctx.moveTo(off - 30, GY - 78); ctx.lineTo(G.F.x, G.F.y); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#9aa7b0'; ctx.stroke();
  circle(ctx, G.F.x, G.F.y, 5, G.skin);
}
export function cartDrop(ctx) { ctx.translate(95, 0); ctx.rotate(-0.55); cartShape(ctx, 0, 0); }

export function sampleTray(ctx, G) {
  const h = G.F, x = h.x + 12, y = h.y - 6;
  ellipse(ctx, x, y + 3, 22, 6, 0, '#cfd3d6'); ellipse(ctx, x, y, 18, 4, 0, '#eef0f1', { noStroke: true });
  for (const dx of [-10, 0, 10]) { rrect(ctx, x + dx - 4, y - 9, 8, 8, 1, '#f1c24d', { line: 2 }); ctx.beginPath(); ctx.moveTo(x + dx, y - 9); ctx.lineTo(x + dx + 1, y - 19); ctx.lineWidth = 2; ctx.strokeStyle = '#8a6a3a'; ctx.stroke(); }
}
export function couponFan(ctx, G) {
  const h = G.F, cols = ['#e04a4a', '#f3c316', '#fff', '#58a83e', '#e04a4a'], wob = 0.06 * osc(G.t, 1.2);
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(wob);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-0.9 + i * 0.45); rrect(ctx, -7, -44, 14, 44, 2, cols[i], { line: 2 }); ctx.fillStyle = '#222'; ctx.fillRect(-4, -38, 8, 2); ctx.fillRect(-4, -32, 6, 2); ctx.restore(); }
  circle(ctx, 0, 0, 5, G.skin); ctx.restore();
}
export function bulkPack(ctx, G) {
  const off = 18 + 10 * Math.max(0, G.k), x = off, y = -58, w = 52, hgt = 84;
  rrect(ctx, x, y, w, hgt, 5, '#e6f1f8'); 
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const cx = x + 13 + c * 26, cy = y + 14 + r * 19; circle(ctx, cx, cy, 8.5, '#fff', { line: 2 }); circle(ctx, cx, cy, 3, '#caa', { line: 1.5 }); }
  rrect(ctx, x + 6, y + hgt - 18, w - 12, 14, 3, '#e04a4a', { line: 2 }); text(ctx, '48', x + w / 2, y + hgt - 7, 12, '#fff');
}
export function rxSlip(ctx, G) {
  const h = G.F, w = 0.12 * osc(G.t, 2.4);
  ctx.save(); ctx.translate(h.x + 4, h.y - 4); ctx.rotate(w); rrect(ctx, -9, -34, 22, 32, 2, '#fffef5'); text(ctx, 'Rx', 2, -18, 11, '#d33');
  ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(9, -10); ctx.moveTo(-5, -6); ctx.lineTo(7, -6); ctx.lineWidth = 1.2; ctx.strokeStyle = '#777'; ctx.stroke(); ctx.restore();
}
export function tissueBox(ctx, G) {
  const h = G.F;
  ctx.save(); ctx.translate(h.x + 6, h.y - 4);
  poly(ctx, [[-6, -12], [-2, -26], [3, -14], [7, -28], [11, -12]], '#fff', { line: 2 }); rrect(ctx, -10, -14, 26, 18, 3, '#4aa8c8'); ellipse(ctx, 3, -12, 9, 2.5, 0, '#1d5f7a', { noStroke: true });
  ctx.restore();
}
export function germs(ctx, G) { // cough cloud on strikes
  if (G.k < 0.3) return; const hx = G.hx + 0, f = G.k;
  for (const [dx, dy, r] of [[34, -88, 9], [48, -80, 12], [62, -92, 10], [52, -100, 7]]) circle(ctx, dx + 10 * f, dy, r, '#9bd66f', { alpha: 0.75, line: 1.5 });
}
export function crutch(ctx, G) {
  held(ctx, G.F, 0.0, (c) => { limb(c, -2, -6, 3, 92, 3.5, 2.5, '#c68b4e'); rrect(c, -12, -9, 24, 7, 3, '#8a5a2b'); circle(c, 3, 93, 4.5, '#333'); });
}
export function lugWrench(ctx, G) {
  held(ctx, G.F, 1, (c) => { limb(c, 0, 0, 0, 62, 3.4, 3.4, '#9aa3ab'); circle(c, 0, 66, 7, '#b8c0c7'); limb(c, -13, 66, 13, 66, 3, 3, '#9aa3ab'); limb(c, 0, 53, 0, 79, 3, 3, '#9aa3ab'); circle(c, 0, 66, 2.5, '#555', { noStroke: true }); });
}
export function flourSack(ctx, G) {
  const h = G.F, up = G.k > 0 ? 1 : 0;
  held(ctx, h, 0, (c) => { poly(c, [[-3, 0], [3, 0], [2, 6], [-2, 6]], '#c9b184', { line: 2 }); ellipse(c, 0, 24, 15, 19, 0, '#f4f1e8'); rrect(c, -9, 17, 18, 11, 2, '#d7533a', { line: 1.5 }); text(c, 'FLOUR', 0, 26, 6, '#fff'); });
  if (G.k > 0.4) for (const [dx, dy, r] of [[34, -40, 8], [50, -34, 11], [66, -44, 8]]) circle(ctx, dx, dy, r, '#fbfaf5', { alpha: 0.85, noStroke: true });
}
export function wreath(ctx, G) {
  const spin = G.k > 0.2 ? G.t * 9 : 0;
  held(ctx, G.F, 0, (c) => { c.translate(0, 20); c.rotate(spin); c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#2f8f46'; c.stroke();
    for (let i = 0; i < 5; i++) { const a = i * 1.26; circle(c, Math.cos(a) * 15, Math.sin(a) * 15, 2.4, '#e03a3a', { noStroke: true }); }
    poly(c, [[0, 14], [-9, 24], [-4, 26], [0, 18], [4, 26], [9, 24]], '#d62d2d', { line: 2 }); });
}
export function lunchBox(ctx, G) {
  held(ctx, G.F, 0, (c) => { c.beginPath(); c.arc(0, 8, 7, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); rrect(c, -14, 10, 28, 20, 3, '#3e7ccc'); rrect(c, -14, 10, 28, 6, 2, '#2c5aa0', { noStroke: true }); circle(c, 0, 20, 2.5, '#ddd', { noStroke: true }); });
}
export function blender(ctx, G) {
  const h = G.F; ctx.save(); ctx.translate(h.x + 10, h.y - 6);
  rrect(ctx, -9, -4, 18, 8, 2, '#333'); poly(ctx, [[-8, -4], [8, -4], [11, -34], [-11, -34]], 'rgba(190,235,245,0.8)'); poly(ctx, [[-7.5, -5], [7.5, -5], [9.5, -20], [-9.5, -20]], '#f08a3c', { noStroke: true }); rrect(ctx, -12, -38, 24, 5, 2, '#555');
  ctx.restore();
}
export function palletJack(ctx, G) {
  const off = 44 + 18 * Math.max(0, G.k); if (G.lie > 0.3) return;
  rrect(ctx, off - 6, GY - 14, 74, 7, 2, '#8a8f95'); rrect(ctx, off + 8, GY - 38, 44, 24, 2, '#c99a5b'); ctx.beginPath(); ctx.moveTo(off + 8, GY - 26); ctx.lineTo(off + 52, GY - 26); ctx.lineWidth = 1.5; ctx.strokeStyle = '#7a5a2b'; ctx.stroke();
  rrect(ctx, off - 12, GY - 34, 14, 26, 3, '#f0a020'); circle(ctx, off + 62, GY - 6, 5, '#333'); circle(ctx, off - 2, GY - 6, 6, '#333');
  ctx.beginPath(); ctx.moveTo(off - 6, GY - 32); ctx.lineTo(G.F.x, G.F.y); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#f0a020'; ctx.stroke();
  circle(ctx, G.F.x, G.F.y, 5, G.skin);
}
