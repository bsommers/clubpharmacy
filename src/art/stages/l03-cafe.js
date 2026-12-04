// L3 Food court: red/yellow, hot-dog stand, soda fountain, menu boards, picnic tables.
import { makeStage, box, ell, text, rng, INK } from './_shared-a.js';
export const STAGE = makeStage({
  id: 'l03-cafe', name: 'cafe', period: 560, wallH: 280, lightTint: '#fff3c4', lightCone: 0.085,
  palette: { wall: '#f1d9a8', floor: '#c9b48a', accent: '#d6362b', ink: '#4a1410' },
  ceil: '#3a1f1a', haze: '#a3664c', truss: '#4a2a22',
  floor: { base: '#d1bb8d', far: '#a98e64', kind: 'checker', alt: 'rgba(214,54,43,0.20)', seam: 120, zStep: 60, refl: 'rgba(255,240,200,0.18)', seamCol: 'rgba(80,40,20,0.2)' },
  signs: [{ text: 'HOT DOGS $1.50', fill: '#d6362b', w: 300 }, { text: 'SODA REFILLS', fill: '#2a8fd0', w: 250 }, { text: 'CAFE', fill: '#f2b632', tc: '#4a1410', w: 150 }],
  wall(c, x0, x1) { box(c, x0, -280, x1 - x0, 280, '#f1d9a8', 0); box(c, x0, -280, x1 - x0, 14, '#d6362b', 0); c.fillStyle = '#d6362b'; for (let x = Math.floor(x0 / 70) * 70; x < x1; x += 140) c.fillRect(x, -266, 70, 266); c.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = Math.floor(x0 / 70) * 70; x < x1; x += 140) c.fillRect(x, -266, 70, 266); box(c, x0, -30, x1 - x0, 30, '#8c5a3c', 0); },
  bay(c, i, x, r, t) {
    const k = ((i % 2) + 2) % 2;
    if (k === 0) { // hot dog stand
      box(c, x + 40, -110, 300, 110, '#f4efe0', 3); box(c, x + 40, -122, 300, 14, '#8c5a3c', 3);
      c.fillStyle = '#d6362b'; c.strokeStyle = INK; c.lineWidth = 3; for (let a = 0; a < 6; a++) { c.fillStyle = a & 1 ? '#fff6dd' : '#d6362b'; c.beginPath(); c.moveTo(x + 30 + a * 52, -250); c.lineTo(x + 82 + a * 52, -250); c.lineTo(x + 86 + a * 52, -205); c.lineTo(x + 26 + a * 52, -205); c.closePath(); c.fill(); c.stroke(); }
      box(c, x + 70, -200, 8, 80, INK, 0); box(c, x + 302, -200, 8, 80, INK, 0);
      for (let h = 0; h < 4; h++) { const hx = x + 100 + h * 52; box(c, hx, -140, 40, 14, '#e9b46a', 2); box(c, hx + 2, -146, 36, 8, '#c2452d', 2); }
      box(c, x + 130, -300, 160, 40, '#d6362b', 3); text(c, 'DOG HOUSE', x + 210, -280, 22, '#fff');
      for (let s = 0; s < 3; s++) { const sy = -250 - ((t * 24 + s * 20) % 60); ctx0(c, 0.25 - ((t * 24 + s * 20) % 60) / 300); ell(c, x + 120 + s * 60, sy, 10, 6, '#fff', 0); c.globalAlpha = 1; }
    } else { // soda fountain + menu + picnic tables
      box(c, x + 30, -130, 200, 130, '#cfd6dc', 3); box(c, x + 30, -160, 200, 36, '#2a8fd0', 3);
      for (let n = 0; n < 4; n++) { const nx = x + 52 + n * 44; box(c, nx, -200, 28, 40, ['#d6362b', '#2e9a4f', '#f2b632', '#8e4bbf'][n], 2.5); box(c, nx + 10, -176, 8, 34, '#555', 2); box(c, nx + 2, -100, 24, 36, 'rgba(180,230,255,0.8)', 2); }
      box(c, x + 270, -270, 240, 150, '#2b2b2b', 3); text(c, 'MENU', x + 390, -250, 18, '#f2b632'); for (let l = 0; l < 4; l++) { c.fillStyle = '#fff'; c.fillRect(x + 285, -228 + l * 26, 90 + (l * 37) % 60, 6); c.fillRect(x + 460, -228 + l * 26, 30, 6); }
      box(c, x + 280, -50, 220, 10, '#8c5a3c', 3); box(c, x + 300, -40, 8, 40, INK, 0); box(c, x + 472, -40, 8, 40, INK, 0);
    }
  },
});
function ctx0(c, a) { c.globalAlpha = Math.max(0, a); }
