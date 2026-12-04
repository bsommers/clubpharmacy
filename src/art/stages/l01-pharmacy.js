// L1 Pharmacy: clinical teal/white, counter windows, pill-bottle shelving, vaccine fridge.
import { makeStage, box, ell, text, racking, rng, INK } from './_shared-a.js';
// Fill (and optionally ink-outline) a group of same-colour rects with one path each instead of one fillRect+strokeRect per rect.
function rects(c, fill, lw, n, gen) {
  c.beginPath(); gen((x, y, w, h) => c.rect(x, y, w, h));
  c.fillStyle = fill; c.fill();
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
}
const PILL_COLS = ['#e8782a', '#e8782a', '#f2b632', '#d6455d', '#2a6fb0'];
// One shelf of 22 pill bottles drawn in 4 batched passes (colour fills, body outlines, cap fills, cap outlines): same pixels and order as per-bottle box() calls, ~90 fewer draw calls.
function shelfPills(c, x, s, r) {
  const y = -86 - s * 52, byCol = {};
  for (let p = 0; p < 22; p++) { const col = PILL_COLS[(p * 7 + s * 3 + (r() * 3 | 0)) % 5]; (byCol[col] || (byCol[col] = [])).push(x + 40 + p * 21); }
  c.lineWidth = 2; c.strokeStyle = INK;
  c.beginPath();
  for (const col in byCol) { c.beginPath(); for (const px of byCol[col]) c.rect(px, y - 26, 14, 26); c.fillStyle = col; c.fill(); }
  c.beginPath(); for (const col in byCol) for (const px of byCol[col]) c.rect(px, y - 26, 14, 26);
  c.stroke();
  c.beginPath(); for (const col in byCol) for (const px of byCol[col]) c.rect(px - 1, y - 31, 16, 7);
  c.fillStyle = '#f5f5f5'; c.fill(); c.stroke();
}
export const STAGE = makeStage({
  id: 'l01-pharmacy', name: 'pharmacy', period: 560, wallH: 270, lightTint: '#e9fff8', lightCone: 0.08,
  palette: { wall: '#cfe6e2', floor: '#bfc6c4', accent: '#1f9d8b', ink: '#103a36' },
  ceil: '#243a40', haze: '#7fa6a6', truss: '#33484c',
  floor: { base: '#c4cbc9', far: '#9fb0ae', refl: 'rgba(255,255,255,0.16)', seamCol: 'rgba(20,70,70,0.22)', kind: 'checker', alt: 'rgba(31,157,139,0.10)', seam: 150, zStep: 75 },
  signs: [{ text: 'PICK UP', fill: '#1f9d8b', w: 180 }, { text: 'DROP OFF', fill: '#2a6fb0', w: 200 }, { text: 'FLU SHOTS', fill: '#d6455d', w: 220 }, { text: 'Rx ONLY', fill: '#f2b632', tc: '#2b2b2b', w: 170 }],
  wall(c, x0, x1) { box(c, x0, -270, x1 - x0, 270, '#cfe6e2', 0); box(c, x0, -270, x1 - x0, 12, '#1f9d8b', 0); box(c, x0, -34, x1 - x0, 34, '#9fc3bd', 0); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) c.fillRect(x, -258, 3, 224); },
  bay(c, i, x, r, t) {
    const k = ((i % 3) + 3) % 3;
    if (k === 0) { // pharmacy counter with two windows
      box(c, x + 40, -120, 440, 120, '#f4f7f6', 3); box(c, x + 40, -128, 440, 14, '#1f9d8b', 3);
      for (let w = 0; w < 2; w++) { const wx = x + 80 + w * 200; box(c, wx, -230, 160, 100, '#8fd0dd', 3); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(wx + 20, -230); c.lineTo(wx + 70, -230); c.lineTo(wx + 30, -130); c.lineTo(wx, -130); c.fill(); }
      text(c, w0(i) ? 'PICK UP' : 'DROP OFF', x + 160, -170, 20, '#fff'); box(c, x + 150, -268, 220, 40, '#1f9d8b', 3); text(c, 'Mams Pharmacy', x + 260, -248, 22, '#fff');
      ell(c, x + 430, -150, 16, 16, '#e8f8f4', 2.5); text(c, 'Rx', x + 430, -150, 14, '#1f9d8b');
    } else if (k === 1) { // pill shelving wall
      for (let s = 0; s < 4; s++) { box(c, x + 30, -80 - s * 52, 480, 7, '#8d98a0', 2); shelfPills(c, x, s, r); }
      box(c, x + 30, -300, 480, 36, '#2a6fb0', 3); text(c, 'COUGH & COLD', x + 270, -282, 22, '#fff');
    } else { // vaccine cooler + chairs
      box(c, x + 60, -200, 150, 200, '#e9eef0', 3); box(c, x + 72, -188, 126, 150, '#a7e1f0', 2.5); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x + 80, -184, 14, 140);
      rects(c, '#ffffff', 2, 12, (add) => { for (let s = 0; s < 3; s++) for (let p = 0; p < 4; p++) add(x + 86 + p * 28, -80 - s * 40, 16, 28); });
      text(c, 'FLU SHOTS', x + 135, -228, 20, '#d6455d');
      // chairs: seats, backs, legs each batched across the 3 chairs (they do not overlap, so order is unchanged)
      rects(c, '#2a6fb0', 2, 3, (add) => { for (let q = 0; q < 3; q++) add(x + 280 + q * 70, -50, 50, 12); });
      rects(c, '#3b82cc', 2, 3, (add) => { for (let q = 0; q < 3; q++) add(x + 284 + q * 70, -88, 42, 38); });
      rects(c, INK, 0, 6, (add) => { for (let q = 0; q < 3; q++) { add(x + 286 + q * 70, -38, 6, 38); add(x + 318 + q * 70, -38, 6, 38); } });
    }
  },
});
function w0(i) { return (i & 1) === 0; }
