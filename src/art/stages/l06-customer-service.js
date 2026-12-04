// L6 Customer Service / Returns: beige + blue, long counter, NOW SERVING board, queue ropes, towers of returned boxes.
import { makeStage, box, ell, text, rng, INK } from './_shared-a.js';
export const STAGE = makeStage({
  id: 'l06-customer-service', name: 'customer service', period: 560, wallH: 275, lightTint: '#f3f6ff', lightCone: 0.07,
  palette: { wall: '#d8cfba', floor: '#b7b0a2', accent: '#2f5fa8', ink: '#1d2a44' },
  ceil: '#2a2d36', haze: '#7b7f8c', truss: '#363a46',
  floor: { base: '#b9b2a4', far: '#8e897d', seam: 280, lanes: 'rgba(47,95,168,0.55)', laneZ: [120, 200] },
  signs: [{ text: 'RETURNS', fill: '#2f5fa8', w: 190 }, { text: 'COMPLAINTS', fill: '#c0392b', w: 240 }, { text: 'MEMBERSHIP', fill: '#2e8a4f', w: 240 }, { text: 'NO RECEIPT? NO.', fill: '#555', w: 300 }],
  wall(c, x0, x1) { box(c, x0, -275, x1 - x0, 275, '#d8cfba', 0); box(c, x0, -275, x1 - x0, 12, '#2f5fa8', 0); box(c, x0, -34, x1 - x0, 34, '#a69d88', 0); c.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = Math.floor(x0 / 100) * 100; x < x1; x += 200) c.fillRect(x, -262, 100, 228); },
  bay(c, i, x, r, t) {
    box(c, x + 20, -110, 520, 110, '#8b6a43', 3); box(c, x + 14, -122, 532, 16, '#f2eee2', 3);
    for (let w = 0; w < 3; w++) { const wx = x + 50 + w * 165; box(c, wx, -230, 130, 100, '#9cc9e0', 3); box(c, wx + 40, -290 + 0, 50, 44, '#2f5fa8', 3); text(c, String(w + 1 + (((i % 5) + 5) % 5) * 3), wx + 65, -268, 28, '#fff'); box(c, wx + 20, -128, 90, 8, '#444', 0); }
    box(c, x + 380, -260, 150, 44, '#111', 3); const n = 40 + (((i % 7) + 7) % 7) + Math.floor(t / 5) % 30; text(c, 'NOW SERVING ' + String(n).padStart(3, '0'), x + 455, -238, 13, '#ff4d3d');
    ell(c, x + 20, -300, 22, 22, '#f5f5f5', 2.5); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 20, -300); c.lineTo(x + 20 + Math.sin(t * 0.7) * 8, -312); c.moveTo(x + 20, -300); c.lineTo(x + 30, -300); c.stroke();
    for (let b = 0; b < 3; b++) { const bx = x + 570 - 20, by = -16 - b * 38; box(c, bx + (b & 1) * 8, by - 34, 60, 34, '#c9a36b', 2.5); box(c, bx + (b & 1) * 8 + 24, by - 34, 12, 34, 'rgba(255,255,255,0.4)', 0); }
  },
  floorOver(c, camX) { // queue stanchions with rope along the floor
    for (let i = Math.floor((camX - 100) / 160); i * 160 < camX + 1400; i++) { const a = project2(i * 160, 120, camX), b = project2((i + 1) * 160, 120, camX); c.strokeStyle = '#a82b2b'; c.lineWidth = 3 * a.s; c.beginPath(); c.moveTo(a.sx, a.sy - 28 * a.s); c.lineTo(b.sx, b.sy - 28 * b.s); c.stroke(); c.fillStyle = '#c9b037'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(a.sx - 3 * a.s, a.sy - 34 * a.s, 6 * a.s, 34 * a.s); ell(c, a.sx, a.sy - 36 * a.s, 6 * a.s, 5 * a.s, '#c9b037', 1.5); }
  },
});
import { project } from '../../core/view.js';
function project2(x, z, camX) { return project(x, 0, z, camX); }
