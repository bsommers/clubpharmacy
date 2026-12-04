// Quadruped villains: fox (L7 boss) and waste-beast (L12 boss; lion body, two goat heads, snake tails).
import { INK, shade, shape, ellipse, circle, poly, rrect, limb, osc } from '../../vec.js';
import { quad, eye } from './rig.js';

const line = (ctx, x1, y1, x2, y2, w = 2, col = INK) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

// ---------------- fox ----------------
const FX = { fur: '#e8772e', cream: '#f6e6c8', sock: '#3a2a22', tip: '#fff' };
const FOX = {
  legH: 40, bodyRx: 46, bodyRy: 23, shoulderX: 28, hipX: -28, legR: 7, legCol: FX.fur, pawCol: FX.sock, thick: 46, neck: [48, -12],
  tail(ctx, x, y, q, a) { const s = Math.sin((a.t || 0) * 3) * .12 + (q.tail || 0) * .5; ctx.save(); ctx.translate(x, y); ctx.rotate(-.5 + s);
    ellipse(ctx, -20, -6, 28, 13, -.25, FX.fur); ellipse(ctx, -44, -14, 12, 9, -.4, FX.tip); ctx.restore(); },
  body(ctx) { ellipse(ctx, 0, 0, 46, 23, 0, FX.fur); ellipse(ctx, 4, 12, 36, 9, 0, FX.cream, { noStroke: true }); },
  head(ctx, q, m, a) {
    poly(ctx, [[-12, -12], [-8, -38], [6, -16]], FX.fur); poly(ctx, [[-10, -16], [-7, -31], [1, -17]], FX.sock, { noStroke: true });
    poly(ctx, [[2, -14], [12, -36], [18, -10]], FX.fur);
    ellipse(ctx, 0, 0, 19, 16, 0, FX.fur);
    poly(ctx, [[8, -4], [38, 5], [34, 10], [8, 12]], FX.fur);
    poly(ctx, [[2, 8], [-8, 20], [6, 14], [14, 18], [14, 8]], FX.cream);
    const o = q.mouth || 0; if (o > .1) poly(ctx, [[10, 9], [34, 9], [30, 9 + 10 * o], [12, 12 + 12 * o]], '#4a1020');
    circle(ctx, 38, 5, 3.6, '#111', { noStroke: true });
    eye(ctx, 13, -3, 4.2, m, '#111', '#fff3a8');
    if (m === 'idle' || m === 'grin' || m === 'atk') line(ctx, 7, -9, 19, -6, 3);
    if (a.variant === 'chicken') { ellipse(ctx, 40, 16, 13, 8, .3, '#a8541e'); line(ctx, 48, 20, 60, 28, 4, '#f1ead8'); }
  },
};

// ---------------- waste beast ----------------
const WB = { fur: '#c9953f', mane: '#7a4a1e', goat: '#d8d0c0', horn: '#e8dcb8', snake: '#5fa84a', slime: '#8fd14f' };
function goat(ctx, x, y, nx, ny, q, m, t, ph) {
  const hx = x + Math.sin(t * 1.4 + ph) * 5, hy = y + Math.cos(t * 1.1 + ph) * 3;
  limb(ctx, nx, ny, hx, hy + 8, 13, 9, WB.goat);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(.1 * Math.sin(t * 1.4 + ph) - (q.hr || 0));
  limb(ctx, -4, -12, -12, -34, 4, 2.5, WB.horn); limb(ctx, 4, -12, 0, -36, 4, 2.5, WB.horn);
  ellipse(ctx, -14, -2, 11, 5, .5, WB.goat);
  ellipse(ctx, 0, 0, 15, 14, 0, WB.goat); ellipse(ctx, 14, 6, 11, 8, 0, shade(WB.goat, .15));
  if (q.mouth > .1) ellipse(ctx, 17, 12, 8, 3 + 5 * q.mouth, 0, '#4a1020');
  eye(ctx, 5, -3, 4, m, '#111', '#ffe98a'); if (m !== 'ko' && m !== 'hurt' && m !== 'calm') rrect(ctx, 4, -6, 3, 6, 1, '#111', { noStroke: true });
  poly(ctx, [[17, 12], [14, 26], [22, 14]], shade(WB.goat, -.1));
  ctx.restore();
}
const WASTE = {
  legH: 62, bodyRx: 84, bodyRy: 46, shoulderX: 52, hipX: -52, legR: 16, legCol: WB.fur, pawCol: shade(WB.fur, -.15), thick: 96, neck: [100, -4],
  tail(ctx, x, y, q, a) { const t = a.t || 0;
    for (let s = 0; s < 2; s++) { let px = x - 4, py = y + 14 * s, ang = -1.1 - .5 * s, r = 6; for (let i = 0; i < 4; i++) { ang += -.18 + .35 * Math.sin(t * 3 + i * .9 + s * 2) + (q.tail || 0) * .2; const nx = px + Math.sin(ang) * 18, ny = py + Math.cos(ang) * 18; limb(ctx, px, py, nx, ny, r, r * .85, WB.snake); px = nx; py = ny; r *= .85; }
      ellipse(ctx, px - 4, py - 3, 9, 6, ang - 1.4, WB.snake); circle(ctx, px - 2, py - 5, 1.8, '#ff0', { noStroke: true }); }
  },
  body(ctx) { ellipse(ctx, 0, 0, 84, 46, 0, WB.fur); ellipse(ctx, 6, 24, 66, 16, 0, shade(WB.fur, .25), { noStroke: true });
    circle(ctx, -40, -10, 13, WB.slime, { line: 2, alpha: .85 }); circle(ctx, -25, 8, 7, WB.slime, { line: 2 }); ellipse(ctx, 30, -26, 10, 5, 0, WB.slime, { line: 2 }); },
  head(ctx, q, m) {
    shape(ctx, (c) => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 36 : 46; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, WB.mane);
    circle(ctx, 6, 2, 29, WB.fur); ellipse(ctx, 20, 12, 17, 13, 0, shade(WB.fur, .3));
    circle(ctx, -14, -26, 9, WB.fur); circle(ctx, 14, -26, 9, WB.fur);
    ellipse(ctx, 28, 3, 6, 4.5, 0, '#222', { noStroke: true });
    if (q.mouth > .1 || m === 'atk') { ellipse(ctx, 22, 22, 15, 5 + 10 * Math.max(q.mouth, m === 'atk' ? .8 : 0), 0, '#4a1020'); poly(ctx, [[14, 17], [18, 27], [22, 17]], '#fff', { line: 1.5 }); }
    else line(ctx, 14, 20, 30, 18, 2.5);
    eye(ctx, 12, -8, 5.2, m, '#111', '#fff3a8');
    if (m !== 'ko' && m !== 'calm') line(ctx, 3, -17, 22, -11, 4);
  },
  extra(ctx, q, m, a, cy) { const t = a.t || 0;
    goat(ctx, -2, cy - 82, -12, cy - 30, q, m, t, 0); goat(ctx, 44, cy - 90, 30, cy - 34, q, m, t, 2);
  },
};

export const BEASTS = [
  { id: 'fox', name: 'The Fox', height: 130, width: 150, palette: FX, draw: (c, a) => quad(c, a, FOX) },
  { id: 'waste-beast', name: 'The Waste Beast', height: 235, width: 230, palette: WB, draw: (c, a) => quad(c, a, WASTE) },
];
