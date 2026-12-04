// The 6 human bosses (art-shoppers): big, exaggerated, unique specs for the parametric drawer.
import { INK, shade, osc, shape, ellipse, circle, poly, rrect, limb } from '../../vec.js';
import { held } from './props.js';

const tx = (ctx, s, x, y, px, col) => { ctx.fillStyle = col; ctx.font = `bold ${px}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(s, x, y); };

const stanchion = (ctx, G) => held(ctx, G.F, 1, (c) => {
  limb(c, 0, 0, 0, 78, 3, 3, '#d8a820'); circle(c, 0, 82, 7, '#f0c030'); rrect(c, -9, -3, 18, 6, 2, '#d8a820');
  c.beginPath(); c.moveTo(0, 74); c.quadraticCurveTo(-14, 96, -4, 112); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#c0252d'; c.stroke(); });

const hotdogCrown = (ctx, G) => { const { hx, hy, hr } = G;
  for (let i = -2; i <= 2; i++) poly(ctx, [[hx + i * 0.38 * hr - 0.2 * hr, hy - 0.8 * hr], [hx + i * 0.38 * hr, hy - (1.55 - Math.abs(i) * 0.15) * hr], [hx + i * 0.38 * hr + 0.2 * hr, hy - 0.8 * hr]], '#f4c242');
  ellipse(ctx, hx, hy - 1.0 * hr, 1.0 * hr, 0.34 * hr, -0.05, '#e9b25a'); ellipse(ctx, hx, hy - 1.08 * hr, 0.95 * hr, 0.2 * hr, -0.05, '#c0392b');
  ctx.beginPath(); for (let i = -4; i <= 4; i++) ctx.lineTo(hx + i * 0.2 * hr, hy - 1.08 * hr + (i % 2 ? -3 : 3)); ctx.lineWidth = 2; ctx.strokeStyle = '#f2d21c'; ctx.stroke(); };

const sodaScepter = (ctx, G) => held(ctx, G.F, 1, (c) => {
  poly(c, [[-9, 28], [9, 28], [13, 74], [-13, 74]], '#e03a3a'); rrect(c, -15, 70, 30, 6, 2, '#fff'); rrect(c, -11, 18, 22, 10, 3, '#fff'); poly(c, [[-5, 40], [5, 40], [7, 60], [-7, 60]], '#fff', { noStroke: true });
  c.beginPath(); c.moveTo(0, 18); c.lineTo(4, -2); c.lineTo(10, -10); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#f5f5f5'; c.stroke(); });

function pileTray(ctx, G) { const h = G.F, x = h.x + 18, y = h.y - 10 - 2 * Math.max(0, G.k);
  ellipse(ctx, x, y + 4, 34, 8, 0, '#b8bdc2'); ellipse(ctx, x, y, 30, 6, 0, '#e8ecef', { noStroke: true });
  for (let i = -3; i <= 3; i++) { const yy = y - 8 - (3 - Math.abs(i)) * 5; rrect(ctx, x + i * 8 - 4, yy, 8, 8, 1, i % 2 ? '#e8b94a' : '#d99a4a', { line: 1.5 }); ctx.beginPath(); ctx.moveTo(x + i * 8, yy); ctx.lineTo(x + i * 8 + 1, yy - 12); ctx.lineWidth = 2; ctx.strokeStyle = '#8a6a3a'; ctx.stroke(); } }

function receiptWhip(ctx, G) { if (G.lie > 0.3) return; const h = G.F, k = Math.max(0, G.k), len = 150 + 60 * k, n = 14;
  ctx.save(); ctx.translate(h.x, h.y); ctx.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n, x = 10 + u * len * (0.35 + 0.65 * (k > 0.3 ? 1 : 0.5)), y = (G.p.lie ? 0 : 1) * (k > 0.3 ? Math.sin(u * 7 + G.t * 6) * 8 * u : 20 + u * 60 + Math.sin(u * 9 + G.t * 3) * 6 * u); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#fbfbf2'; ctx.stroke(); ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeStyle = '#8a8a8a'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }

function lunchBags(ctx, G) { const bag = (x, y, rot, col) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); poly(ctx, [[-13, 0], [13, 0], [15, 36], [-15, 36]], col); poly(ctx, [[-13, 0], [-6, -8], [6, -8], [13, 0]], shade(col, 0.15), { line: 2 }); rrect(ctx, 2, 14, 10, 12, 1, '#e04a4a', { noStroke: true }); ctx.restore(); };
  bag(G.F.x + 14, G.F.y - 6, 0.1, '#c9a06a'); poly(ctx, [[G.F.x + 6, G.F.y - 10], [G.F.x + 26, G.F.y - 14], [G.F.x + 28, G.F.y - 4]], '#d9b86a', { line: 2 }); }

export const BOSSES = [
  { id: 'line-cutter-lou', name: 'Line-Cutter Lou', h: 200, w: 1.1, arm: 1.1, skin: '#e8b48a', hair: 'slick', hairC: '#16120e', shirt: '#e8b422', pants: '#e8b422', shoe: '#222', sleeve: 'long', shades: true, mood: 'smug', stache: '#16120e', prop: stanchion,
    body: (ctx, G) => { poly(ctx, [[-4, G.trY - 34], [3, G.trY + 20], [12, G.trY - 34]], '#fff', { line: 2 }); poly(ctx, [[2, G.trY - 30], [-2, G.trY - 14], [2, G.trY + 6], [6, G.trY - 14]], '#c0252d', { line: 2 }); ctx.beginPath(); ctx.arc(2, G.trY - 34, 14, 0.2, Math.PI - 0.2); ctx.lineWidth = 3; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); },
    top: (ctx, G) => { const { hx, hy, hr } = G; rrect(ctx, hx + 0.9 * hr, hy + 0.55 * hr, 0.6 * hr, 0.14 * hr, 2, '#fff', { noStroke: true }); } },
  { id: 'combo-king', name: 'Combo King', h: 225, w: 1.6, belly: 1, skin: '#f0b890', hair: 'short', hairC: '#7a3a1a', shirt: '#b8232f', pants: '#7a1a24', shoe: '#e8c030', sleeve: 'long', mood: 'angry', beard: '#7a3a1a', cheeks: true, prop: sodaScepter, top: hotdogCrown,
    back: (ctx, G) => { poly(ctx, [[-24, -102], [-48, 20], [-6, 10], [4, -90]], '#7a1a24'); },
    body: (ctx, G) => { rrect(ctx, -G.trRx * 0.28, G.trY - 34, G.trRx * 0.8, 68, 6, '#fafafa', { line: 2 }); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(G.trRx * 0.12, G.trY - 30 + i * 14, 2.5, 0, 6.3); ctx.fill(); } circle(ctx, -G.trRx * 0.75, G.trY - 28, 7, '#e8c030'); } },
  { id: 'sample-hog-supreme', name: 'Sample Hog Supreme', h: 250, w: 1.95, belly: 1.5, torsoH: 1.05, arm: 0.95, skin: '#f0c4a0', hair: 'short', hairC: '#6a3a1a', shirt: '#f4f4f0', pants: '#4a4466', shoe: '#222', cheeks: true, headW: 1.1, mood: 'angry', blush: true, prop: pileTray,
    body: (ctx, G) => { poly(ctx, [[-G.trRx * 0.9, G.trY - 30], [G.trRx * 1.1, G.trY - 30], [G.trRx * 1.2, G.trY + 40], [-G.trRx * 0.9, G.trY + 44]], '#fff', { line: 2 }); for (const [x, y, c] of [[-10, -28, '#e04a4a'], [14, -10, '#f2c230'], [-20, 2, '#6a3a1a'], [6, 14, '#e04a4a']]) circle(ctx, x, y, 5, c, { noStroke: true }); for (const [x, y] of [[-12, -16], [10, 4], [-4, 22], [20, -22]]) { rrect(ctx, x - 3, y, 6, 6, 1, '#e8b94a', { line: 1.2 }); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9); ctx.lineWidth = 1.8; ctx.strokeStyle = '#8a6a3a'; ctx.stroke(); } },
    top: (ctx, G) => { const { hx, hy, hr } = G; shape(ctx, (c) => { c.moveTo(hx - 0.95 * hr, hy - 0.6 * hr); c.bezierCurveTo(hx - 1.5 * hr, hy - 2.1 * hr, hx + 1.4 * hr, hy - 2.1 * hr, hx + 0.95 * hr, hy - 0.6 * hr); c.closePath(); }, '#fff'); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(hx + i * 0.35 * hr, hy - 1.5 * hr); ctx.lineTo(hx + i * 0.45 * hr, hy - 2.1 * hr); ctx.lineWidth = 2; ctx.strokeStyle = '#8a6a3a'; ctx.stroke(); circle(ctx, hx + i * 0.45 * hr, hy - 2.15 * hr, 3.5, '#c0392b', { line: 1.5 }); } } },
  { id: 'return-ranter', name: 'Return Ranter', h: 196, w: 0.9, arm: 1.1, skin: '#ea8a70', hair: 'wild', hairC: '#c8451c', shirt: '#7a5fb8', pants: '#3a3a4a', shoe: '#444', sleeve: 'long', mood: 'angry', glasses: true, prop: receiptWhip, blush: false, eyeBags: true,
    body: (ctx, G) => { rrect(ctx, G.trRx * 0.25, G.trY - 22, 16, 9, 2, '#fff', { line: 1.5 }); tx(ctx, 'RETURN', G.trRx * 0.25 + 8, G.trY - 15, 5, '#c33'); },
    top: (ctx, G) => { const { hx, hy, hr } = G; for (let i = 0; i < 3; i++) { const u = ((G.t * 1.5 + i / 3) % 1); circle(ctx, hx - 0.3 * hr + i * 0.4 * hr, hy - 1.3 * hr - u * 20, 5 + u * 5, '#f4f4f4', { alpha: 0.8 * (1 - u), noStroke: true }); } } },
  { id: 'cake-colossus', name: 'Cake Colossus', h: 260, w: 1.9, belly: 0.5, torsoH: 1.1, arm: 1.0, skin: '#f8dcae', hair: 'bald', shirt: '#f48fb1', pants: '#8a5a3a', shoe: '#6a3a22', mood: 'angry', cheeks: true, headW: 1.05, blush: true,
    body: (ctx, G) => { const rx = G.trRx, y = G.trY;
      for (const [w, yy, hh, c] of [[1.18, y + 26, 42, '#f48fb1'], [0.95, y + 2, 30, '#fff4f0'], [0.7, y - 16, 22, '#a8dcf0']]) { rrect(ctx, -rx * w, yy - hh / 2, rx * w * 2.1, hh, 6, c); ctx.beginPath(); ctx.moveTo(-rx * w + 4, yy - hh / 2 + 7); for (let i = 0; i < 6; i++) { const x = -rx * w + 6 + i * (rx * w * 2.0 / 6); ctx.quadraticCurveTo(x + 4, yy - hh / 2 + 7 + (i % 2 ? 10 : 5), x + 9, yy - hh / 2 + 7); } ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#e04a4a', '#f2c230', '#3aa0e0', '#58a83e'][i % 4]; ctx.fillRect(-rx * 0.9 + (i * 13) % (rx * 1.9), y - 28 + (i * 7) % 50, 4, 2); } },
    top: (ctx, G) => { const { hx, hy, hr } = G; shape(ctx, (c) => { c.ellipse(hx, hy - 0.75 * hr, 1.0 * hr, 0.3 * hr, 0, 0, Math.PI * 2); }, '#fff'); for (let i = -1; i <= 1; i++) { const x = hx + i * 0.5 * hr; rrect(ctx, x - 2.5, hy - 1.9 * hr, 5, 1.0 * hr, 1, ['#e04a4a', '#f2c230', '#3aa0e0'][i + 1]); const f = 1 + 0.2 * osc(G.t, 4, i * 0.3); poly(ctx, [[x - 3, hy - 1.9 * hr], [x, hy - 1.9 * hr - 11 * f], [x + 3, hy - 1.9 * hr]], '#ffb020', { line: 1.5 }); } } },
  { id: 'lunch-thief', name: 'Lunch Thief', h: 190, w: 1.0, skin: '#e2b48c', hair: 'short', hairC: '#1a1a1a', shirt: '#4a8a4a', pants: '#2a2a3a', shoe: '#222', mood: 'smug', top: (ctx, G) => { const { hx, hy, hr } = G; rrect(ctx, hx - 0.2 * hr, hy - 0.42 * hr, 1.35 * hr, 0.45 * hr, 5, '#111'); circle(ctx, hx + 0.25 * hr, hy - 0.2 * hr, 0.12 * hr, '#fff', { noStroke: true }); circle(ctx, hx + 0.8 * hr, hy - 0.2 * hr, 0.12 * hr, '#fff', { noStroke: true }); ctx.beginPath(); ctx.moveTo(hx - 0.2 * hr, hy - 0.2 * hr); ctx.lineTo(hx - 1.2 * hr, hy - 0.4 * hr - 4); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke(); },
    prop: lunchBags,
    body: (ctx, G) => { rrect(ctx, -G.trRx, G.trY - 34, G.trRx * 2.1, 58, 4, '#d94040', { line: 2 }); rrect(ctx, G.trRx * 0.25, G.trY - 24, 12, 7, 1, '#fff', { line: 1.2 }); for (const [x, y, w2] of [[-G.trRx * 0.4, G.trY + 8, 14]]) { ctx.save(); ctx.translate(G.B.x - 10, G.B.y + 6); poly(ctx, [[-10, 0], [10, 0], [12, 28], [-12, 28]], '#c9a06a'); poly(ctx, [[-10, 0], [-4, -6], [4, -6], [10, 0]], '#dbb67e', { line: 2 }); rrect(ctx, -4, 8, 12, 10, 1, '#58a8e0', { noStroke: true }); ctx.restore(); } } },
];
