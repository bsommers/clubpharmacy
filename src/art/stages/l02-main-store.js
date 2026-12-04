// L2 Main store floor: classic warehouse. Tall racking, pallets of bulk goods, orange/navy.
import { makeStage, box, racking, pallet, text, rng } from './_shared-a.js';
export const STAGE = makeStage({
  id: 'l02-main-store', name: 'main store', period: 600, wallH: 120, lightTint: '#fffbea', lightCone: 0.075,
  palette: { wall: '#6d7480', floor: '#a9a59a', accent: '#e8782a', ink: '#1c2540' },
  ceil: '#1a1d28', haze: '#4a4f5c', truss: '#2a2e3a',
  floor: { base: '#aaa69b', far: '#85837c', seam: 300 },
  signs: [{ text: 'BULK BUYS', fill: '#e8782a', w: 210 }, { text: 'ELECTRONICS', fill: '#2a4fa0', w: 250 }, { text: 'PAPER GOODS', fill: '#2e8a4f', w: 250 }, { text: 'MEMBER MARK-DOWN', fill: '#c8102e', w: 340 }],
  wall(c, x0, x1) { box(c, x0, -120, x1 - x0, 120, '#7a808c', 0); box(c, x0, -120, x1 - x0, 8, '#e8782a', 0); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) c.fillRect(x, -112, 3, 112); },
  bay(c, i, x, r) {
    const cols = [['#c99a5b', '#b88547', '#d8b074'], ['#e9e6dd', '#d5d1c4', '#f6f3ea'], ['#3b6fb0', '#2a4fa0', '#8fb3e0']][((i % 3) + 3) % 3];
    racking(c, x + 20, 270, 400, { tiers: 4, cols, seed: i + 11, up: '#2f4f9f', beam: '#e8782a' });
    racking(c, x + 310, 250, 380, { tiers: 4, cols: ['#d9534f', '#e8c45a', '#6fae6a', '#8e6bbf'], seed: i + 41, up: '#2f4f9f', beam: '#e8782a' });
    const pc = ['#e9e6dd', '#c99a5b', '#3b6fb0'][((i + 1) % 3 + 3) % 3];
    pallet(c, x + 120 + r() * 40, 120, 40 + r() * 40, pc, { wrap: true, label: ((i % 2) ? '48 ROLLS' : '24 PACK'), ls: 15 });
    pallet(c, x + 455, 110, 28 + r() * 30, '#c99a5b', { label: 'MEGA', ls: 15 });
  },
});
