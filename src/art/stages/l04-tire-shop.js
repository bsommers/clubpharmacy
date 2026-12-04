// L4 Tire shop: charcoal + safety yellow, open roll-up garage bays showing the sunny parking lot, tire racks.
import { makeStage, box, ell, text, cells, rng, INK } from './_shared-a.js';
const tire = (c, x, y, r, hub = '#9aa0a8') => { ell(c, x, y, r, r, '#23242a', 2.5); ell(c, x, y, r * 0.55, r * 0.55, '#3a3c44', 2); ell(c, x, y, r * 0.3, r * 0.3, hub, 2); };
const car = (c, x, col) => { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, -22); c.lineTo(x + 8, -42); c.lineTo(x + 38, -50); c.lineTo(x + 70, -50); c.lineTo(x + 96, -40); c.lineTo(x + 112, -34); c.lineTo(x + 112, -22); c.closePath(); c.fill(); c.stroke(); box(c, x + 40, -48, 44, 14, 'rgba(190,230,250,0.9)', 2); ell(c, x + 26, -20, 10, 10, '#222', 2); ell(c, x + 88, -20, 10, 10, '#222', 2); };
export const STAGE = makeStage({
  id: 'l04-tire-shop', name: 'tire shop', period: 520, wallH: 230, lightTint: '#fff8d6', lightCone: 0.07,
  palette: { wall: '#4b4f58', floor: '#8a8a86', accent: '#f2c200', ink: '#16171b' },
  ceil: '#1c1d22', truss: '#2b2d34', lightPeriod: 400,
  floor: { base: '#8b8b86', far: '#6b6b68', seam: 260, lanes: 'rgba(242,194,0,0.8)', laneZ: [18, 285], refl: 'rgba(255,255,255,0.09)' },
  signs: [{ text: 'TIRE CENTER', fill: '#f2c200', tc: '#16171b', w: 240 }, { text: 'FREE ROTATION', fill: '#d6362b', w: 270 }, { text: 'OIL & LUBE', fill: '#2a6fb0', w: 210 }],
  far(c, x0, x1, t, s) { // sky + parking lot seen through the bays (own screen-filling backdrop)
    c.fillStyle = '#7fc8f0'; c.fillRect(x0, -900, x1 - x0, 900); c.fillStyle = '#d9f0fb'; c.fillRect(x0, -330, x1 - x0, 330);
    cells(c, x0, x1, 700, (k, i, x, r) => { k.fillStyle = 'rgba(255,255,255,0.9)'; k.beginPath(); k.ellipse(x + 200, -560 + r() * 60, 90, 28, 0, 0, 7); k.ellipse(x + 260, -580 + r() * 60, 60, 24, 0, 0, 7); k.fill(); }, 2, 100);
    c.fillStyle = '#6b6f78'; c.fillRect(x0, -140, x1 - x0, 140); c.fillStyle = '#f5f5f5'; cells(c, x0, x1, 200, (k, i, x) => { k.fillRect(x + 40, -70, 90, 6); }, 4);
    cells(c, x0, x1, 560, (k, i, x, r) => { car(k, x + 40 + r() * 120, ['#c8321e', '#2a5fa0', '#e8e8e8', '#2d8a52', '#f2b632'][(r() * 5) | 0]); k.strokeStyle = '#555'; k.lineWidth = 6; k.beginPath(); k.moveTo(x + 400, -140); k.lineTo(x + 400, -330); k.stroke(); box(k, x + 380, -340, 40, 12, '#f2f2f2', 2); }, 6, 100);
    box(c, x0, -150, x1 - x0, 14, '#3f8a45', 0);
  },
  wall(c, x0, x1, t) {
    box(c, x0, -500, x1 - x0, 270, '#33353c', 0); // dark interior ceiling band above bays
    cells(c, x0, x1, 520, (k, i, x) => {
      box(k, x - 10, -230, 80, 230, '#4b4f58', 3); box(k, x - 10, -230, 80, 230, 'rgba(0,0,0,0)', 0);
      box(k, x - 10, -262, 560, 40, '#5a5e68', 3); // header over bay
      k.fillStyle = '#f2c200'; for (let h = 0; h < 12; h++) { k.beginPath(); k.moveTo(x + h * 46, -262); k.lineTo(x + h * 46 + 24, -262); k.lineTo(x + h * 46 + 8, -222); k.lineTo(x + h * 46 - 16, -222); k.fill(); }
      box(k, x + 70, -250, 380, 26, '#9aa0a8', 3); for (let g = 0; g < 4; g++) { k.fillStyle = 'rgba(0,0,0,0.25)'; k.fillRect(x + 70, -244 + g * 6, 380, 2); } // rolled-up door
      text(k, 'BAY ' + (((i % 9) + 9) % 9 + 1), x + 260, -274, 18, '#f2c200');
    }, 8, 120);
  },
  bay(c, i, x, r) {
    // tire racks in front of the pillars + stack of tires in the bay
    box(c, x - 30, -150, 100, 150, '#2f6fb5', 3); for (let s = 0; s < 3; s++) { box(c, x - 30, -50 - s * 50, 100, 6, '#e8782a', 2); for (let n = 0; n < 3; n++) tire(c, x - 10 + n * 32, -78 - s * 50, 16); }
    for (let s = 0; s < 4 + (r() * 3 | 0); s++) { box(c, x + 440, -16 - s * 16, 76, 16, '#23242a', 2.5); box(c, x + 458, -14 - s * 16, 40, 5, '#3a3c44', 0); }
    for (const bx of [x + 90, x + 420]) { box(c, bx, -44, 10, 44, '#f2c200', 2.5); box(c, bx, -30, 10, 7, '#16171b', 0); }
  },
});
