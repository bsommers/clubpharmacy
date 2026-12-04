// L7 Rotisserie: warm orange/brown, spinning chickens behind glass, heat-lamp glow, steam.
import { makeStage, box, ell, text, rng, INK } from './_shared-a.js';
export const STAGE = makeStage({
  id: 'l07-rotisserie', name: 'rotisserie', period: 540, wallH: 270, lightTint: '#ffe2a8', lightCone: 0.085,
  palette: { wall: '#9a5a32', floor: '#b09a7e', accent: '#ff7a1a', ink: '#3a1a0c' },
  ceil: '#2a160e', haze: '#8a4a2a', truss: '#43261a',
  floor: { base: '#b39d80', far: '#8a6a4a', seam: 240, refl: 'rgba(255,190,110,0.20)', seamCol: 'rgba(70,30,10,0.25)' },
  signs: [{ text: 'HOT & READY', fill: '#e0521a', w: 250 }, { text: 'ROTISSERIE', fill: '#f2b632', tc: '#3a1a0c', w: 240 }, { text: 'WHOLE BIRD $4.99', fill: '#8a1f1f', w: 320 }],
  wall(c, x0, x1) { box(c, x0, -270, x1 - x0, 270, '#9a5a32', 0); c.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = -260; y < -30; y += 22) c.fillRect(x0, y, x1 - x0, 3); box(c, x0, -270, x1 - x0, 12, '#ff7a1a', 0); box(c, x0, -30, x1 - x0, 30, '#5a3320', 0); },
  bay(c, i, x, r, t) {
    box(c, x + 30, -130, 480, 130, '#3a3a40', 3); box(c, x + 40, -250, 460, 124, '#1a1210', 3);
    for (let w = 0; w < 3; w++) { const ox = x + 56 + w * 148; box(c, ox, -240, 132, 104, '#4a2a18', 2.5); const ph = t * 2.2 + w + i;
      c.strokeStyle = '#999'; c.lineWidth = 3; c.beginPath(); c.moveTo(ox + 6, -188); c.lineTo(ox + 126, -188); c.stroke();
      for (let k = 0; k < 3; k++) { const cx = ox + 24 + k * 42; ell(c, cx, -188, 15, 22, '#d98a3a', 2.5); ell(c, cx - 4 + Math.cos(ph + k) * 7, -196 + Math.sin(ph + k) * 4, 4, 6, '#f2c46a', 0); ell(c, cx + 4 + Math.sin(ph * 1.3 + k) * 6, -180, 3, 5, '#a8561f', 0); }
      box(c, ox, -240, 132, 8, '#ffb347', 0); c.fillStyle = 'rgba(255,160,60,0.22)'; c.fillRect(ox + 2, -232, 128, 96); }
    box(c, x + 160, -300, 220, 40, '#e0521a', 3); text(c, 'HOT & READY', x + 270, -280, 22, '#fff');
    for (let s = 0; s < 3; s++) { const ph = (t * 0.5 + s * 0.33 + r() * 0) % 1; c.globalAlpha = 0.35 * (1 - ph); ell(c, x + 100 + s * 160 + Math.sin(ph * 6 + s) * 8, -260 - ph * 70, 12 + ph * 10, 8 + ph * 8, '#fff', 0); } c.globalAlpha = 1;
  },
  over(c, x0, x1, t) { // heat-lamp glow washing the wall
    for (let i = Math.floor(x0 / 540); i * 540 < x1; i++) { const x = i * 540 + 270, f = 0.9 + Math.sin(t * 7 + i) * 0.05; for (const [rx, ry, a] of [[300, 210, 0.05], [200, 150, 0.06], [110, 90, 0.08]]) { c.fillStyle = `rgba(255,150,50,${a * f})`; c.beginPath(); c.ellipse(x, -170, rx, ry, 0, 0, 7); c.fill(); } }
  },
  floorOver(c, camX, t) { c.fillStyle = 'rgba(255,140,40,0.09)'; c.fillRect(0, 392, 1280, 308); const g = c.createLinearGradient(0, 392, 0, 520); g.addColorStop(0, 'rgba(255,170,70,0.18)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 392, 1280, 130); },
});
