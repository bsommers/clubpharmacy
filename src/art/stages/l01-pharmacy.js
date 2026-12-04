// L1 Pharmacy: clinical teal/white, counter windows, pill-bottle shelving, vaccine fridge.
import { makeStage, box, ell, text, racking, rng, INK } from './_shared-a.js';
const pill = (c, x, y, col) => { box(c, x, y - 26, 14, 26, col, 2); box(c, x - 1, y - 31, 16, 7, '#f5f5f5', 2); };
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
      for (let s = 0; s < 4; s++) { box(c, x + 30, -80 - s * 52, 480, 7, '#8d98a0', 2); for (let p = 0; p < 22; p++) pill(c, x + 40 + p * 21, -86 - s * 52, ['#e8782a', '#e8782a', '#f2b632', '#d6455d', '#2a6fb0'][(p * 7 + s * 3 + (r() * 3 | 0)) % 5]); }
      box(c, x + 30, -300, 480, 36, '#2a6fb0', 3); text(c, 'COUGH & COLD', x + 270, -282, 22, '#fff');
    } else { // vaccine cooler + chairs
      box(c, x + 60, -200, 150, 200, '#e9eef0', 3); box(c, x + 72, -188, 126, 150, '#a7e1f0', 2.5); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x + 80, -184, 14, 140);
      for (let s = 0; s < 3; s++) for (let p = 0; p < 4; p++) box(c, x + 86 + p * 28, -80 - s * 40, 16, 28, '#ffffff', 2);
      text(c, 'FLU SHOTS', x + 135, -228, 20, '#d6455d'); 
      for (let q = 0; q < 3; q++) { const qx = x + 280 + q * 70; box(c, qx, -50, 50, 12, '#2a6fb0', 2); box(c, qx + 4, -88, 42, 38, '#3b82cc', 2); box(c, qx + 6, -38, 6, 38, INK, 0); box(c, qx + 38, -38, 6, 38, INK, 0); }
    }
  },
});
function w0(i) { return (i & 1) === 0; }
