// L5 Rotating Specials: loud magenta/yellow clearance, starbursts, bunting, odd pallets.
import { makeStage, box, ell, text, pallet, rng, INK } from './_shared-a.js';
const star = (c, x, y, r, n, fill) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const rr = k & 1 ? r * 0.68 : r, a = (k / (n * 2)) * Math.PI * 2; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); };
export const STAGE = makeStage({
  id: 'l05-specials', name: 'rotating specials', period: 520, wallH: 260, lightTint: '#fff0ff', lightCone: 0.08,
  palette: { wall: '#7a2a7a', floor: '#a79aa8', accent: '#ffd21f', ink: '#2a0f2a' },
  ceil: '#240f2a', haze: '#6a2f6f', truss: '#3a1f44',
  floor: { base: '#aa9cab', far: '#7d6a80', kind: 'checker', alt: 'rgba(255,210,31,0.18)', seam: 130, zStep: 65, refl: 'rgba(255,240,255,0.12)' },
  signs: [{ text: 'THIS WEEK ONLY', fill: '#ffd21f', tc: '#2a0f2a', w: 300 }, { text: 'CLEARANCE', fill: '#e0245e', w: 230 }, { text: 'WHILE SUPPLIES LAST', fill: '#1f9bd0', w: 360 }],
  wall(c, x0, x1, t) {
    box(c, x0, -260, x1 - x0, 260, '#8a2f8a', 0); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = Math.floor(x0 / 90) * 90; x < x1; x += 180) c.fillRect(x, -260, 90, 260); box(c, x0, -30, x1 - x0, 30, '#ffd21f', 0);
    c.strokeStyle = '#2a0f2a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, -250); for (let x = Math.floor(x0 / 130) * 130; x < x1 + 130; x += 130) c.quadraticCurveTo(x + 65, -215, x + 130, -250); c.stroke();
    for (let x = Math.floor(x0 / 65) * 65; x < x1; x += 65) { const k = ((x / 65) % 4 + 4) % 4; c.fillStyle = ['#ffd21f', '#e0245e', '#1f9bd0', '#7ed957'][k]; const sy = -250 + Math.sin(((x % 130) / 130) * Math.PI) * 28 + 2; c.beginPath(); c.moveTo(x, sy); c.lineTo(x + 22, sy); c.lineTo(x + 11, sy + 28); c.fill(); c.stroke(); }
  },
  bay(c, i, x, r, t) {
    const bob = Math.sin(t * 3 + i) * 3; star(c, x + 140, -190 + bob, 70, 12, '#ffd21f'); text(c, ((i & 1) ? '50% OFF' : 'MARK-DOWN'), x + 140, -190 + bob, 18, '#e0245e');
    pallet(c, x + 270, 130, 70, '#1f9bd0', { wrap: true, label: 'POOL FLOATS', ls: 13 }); pallet(c, x + 270, 110, 40, '#e0245e', { label: 'GNOMES', ls: 14 }); 
    box(c, x + 20, -70, 190, 56, '#e8e2d2', 3); box(c, x + 20, -76, 190, 8, '#ffd21f', 3); for (let k = 0; k < 6; k++) box(c, x + 30 + k * 30, -100 - r() * 20, 22, 36, ['#e0245e', '#7ed957', '#1f9bd0'][k % 3], 2);
    box(c, x + 400, -80, 100, 80, '#e0245e', 3); text(c, 'BIN', x + 450, -50, 22, '#fff'); for (let k = 0; k < 3; k++) ell(c, x + 420 + k * 28, -88, 12, 12, ['#ffd21f', '#7ed957', '#fff'][k], 2);
  },
  floorOver(c, camX, t) { c.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 16; k++) { const x = (k * 197 + t * 40 * (1 + k % 3)) % 1280, y = 400 + ((k * 61 + t * 55) % 290); c.fillRect(x, y, 5, 3); } },
});
