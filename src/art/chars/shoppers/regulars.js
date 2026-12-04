// The 13 regular shoppers/patients as specs for the parametric human drawer (art-shoppers).
import { INK, shade, osc, shape, ellipse, circle, poly, rrect } from '../../vec.js';
import { capTop, hardHat, beanie, cart, cartDrop, sampleTray, couponFan, bulkPack, rxSlip, tissueBox, germs, crutch, lugWrench, flourSack, wreath, lunchBox, blender, palletJack, GY } from './props.js';

const tx = (ctx, s, x, y, px, col) => { ctx.fillStyle = col; ctx.font = `bold ${px}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(s, x, y); };
const apron = (col, trim) => (ctx, G) => { const { trRx: rx, trY: y } = G; rrect(ctx, -rx * 0.8, y - 14, rx * 1.9, 52, 5, col); rrect(ctx, -rx * 0.5, y - 8, rx * 1.2, 14, 3, shade(col, -0.18), { line: 2 }); if (trim) { ctx.fillStyle = trim; for (let i = 0; i < 4; i++) ctx.fillRect(-rx * 0.8 + 4 + i * (rx * 0.5), y - 12, 4, 48); } };

export const REGULARS = [
  { id: 'cart-rammer', name: 'Cart Rammer', h: 168, skin: '#e0ac82', hairC: '#3a2a1a', shirt: '#2f6fb5', pants: '#6a7a50', stripe: '#fff', mood: 'angry', stache: '#3a2a1a', prop: cart, drop: cartDrop, top: capTop('#d33'), sweat: true },
  { id: 'sample-hog', name: 'Sample Hog', h: 150, w: 1.45, belly: 1, skin: '#f0c8a0', hair: 'short', hairC: '#7a4a22', shirt: '#f2c230', pants: '#5a4a7a', cheeks: true, mood: 'angry', prop: sampleTray,
    body: (ctx, G) => { for (const [x, y] of [[-6, -22], [8, -30], [3, -8]]) { rrect(ctx, x - 3, y, 6, 6, 1, '#e8b94a', { line: 1.5 }); } },
    top: (ctx, G) => { ctx.beginPath(); ctx.moveTo(G.hx + 0.45 * G.hr, G.hy + 0.62 * G.hr); ctx.lineTo(G.hx + 1.5 * G.hr, G.hy + 0.5 * G.hr); ctx.lineWidth = 2.5; ctx.strokeStyle = '#8a6a3a'; ctx.stroke(); } },
  { id: 'coupon-clipper', name: 'Coupon Clipper', h: 148, w: 0.95, skin: '#f1cfae', hair: 'bun', hairC: '#c9c9cf', shirt: '#8a4fa8', pants: '#3f6d6a', glasses: true, mood: 'smug', prop: couponFan, shoe: '#6a4a3a',
    body: (ctx, G) => { rrect(ctx, -G.trRx * 0.2, G.trY - 22, G.trRx * 0.4, 50, 2, '#f0e4f4', { line: 2 }); } },
  { id: 'bulk-buyer', name: 'Bulk Buyer', h: 176, w: 1.4, belly: 1, skin: '#b9825c', hair: 'bald', hairC: '#2a1a10', hairSides: true, shirt: '#3aa07a', pants: '#3a3f55', mood: 'angry', stache: '#2a1a10', prop: bulkPack, sweat: false },
  { id: 'impatient-patient', name: 'Impatient Patient', h: 168, w: 0.85, patient: true, skin: '#e9c3a0', hair: 'tuft', hairC: '#6a4a2a', shirt: '#9bc9e6', pants: '#e8e8f0', shoe: '#d8cfc0', mood: 'angry', sweat: true, prop: rxSlip, eyeBags: true,
    body: (ctx, G) => { for (const [x, y] of [[-5, -50], [4, -40], [-4, -26], [5, -14], [-3, -4]]) circle(ctx, x, y, 2, '#6fa6c6', { noStroke: true }); rrect(ctx, G.trRx * 0.55, G.trY - 30, 8, 58, 3, '#7a5a3a', { line: 2 }); } },
  { id: 'coughing-patient', name: 'Coughing Patient', h: 160, w: 1.05, patient: true, sick: true, skin: '#eac7a4', hair: 'curly', hairC: '#8a8a90', shirt: '#7a62b8', pants: '#5a5470', shoe: '#a98', mood: 'sick', noseC: '#e04a4a', eyeBags: true, prop: tissueBox,
    body: (ctx, G) => { ctx.fillStyle = '#4a3a80'; ctx.fillRect(-G.trRx, G.trY + 6, G.trRx * 2, 5); poly(ctx, [[-2, G.trY - 30], [10, G.trY - 4], [2, G.trY - 2]], '#a392d8', { line: 1.5 }); },
    front: germs },
  { id: 'crutch-swinger', name: 'Crutch Swinger', h: 165, patient: true, cast: true, skin: '#d9a47a', hair: 'short', hairC: '#222', shirt: '#e8e2d0', pants: '#4a5a78', mood: 'angry', prop: crutch, sweat: true,
    body: (ctx, G) => { poly(ctx, [[-G.trRx, G.trY - 26], [-G.trRx * 0.3, G.trY - 26], [G.trRx * 0.8, G.trY + 8], [G.trRx * 0.2, G.trY + 14]], '#c9d6e8', { line: 2 }); } },
  { id: 'lug-nut-larry', name: 'Lug Nut Larry', h: 170, w: 1.15, skin: '#e0b48c', hair: 'short', hairC: '#3a2a1a', shirt: '#3a6ea5', pants: '#3a6ea5', shoe: '#5a4a3a', beard: '#4a3626', mood: 'angry', prop: lugWrench, top: capTop('#c9302c'), sleeve: 'long',
    body: (ctx, G) => { rrect(ctx, G.trRx * 0.15, G.trY - 18, 16, 9, 2, '#fff', { line: 1.5 }); tx(ctx, 'LARRY', G.trRx * 0.15 + 8, G.trY - 11, 5, '#c33'); ctx.fillStyle = 'rgba(30,30,30,0.35)'; ctx.fillRect(-G.trRx * 0.7, G.trY + 6, 9, 5); } },
  { id: 'flour-flinger', name: 'Flour Flinger', h: 160, w: 1.15, skin: '#f0cba8', hair: 'short', hairC: '#6a4a2a', shirt: '#fafafa', pants: '#3a3a3a', mood: 'angry', blush: true, prop: flourSack, stache: '#c8a070',
    top: (ctx, G) => { const { hx, hy, hr } = G; shape(ctx, (c) => { c.moveTo(hx - 0.9 * hr, hy - 0.55 * hr); c.bezierCurveTo(hx - 1.4 * hr, hy - 1.7 * hr, hx - 0.3 * hr, hy - 2.2 * hr, hx + 0.1 * hr, hy - 1.7 * hr); c.bezierCurveTo(hx + 0.8 * hr, hy - 2.1 * hr, hx + 1.5 * hr, hy - 1.2 * hr, hx + 1.0 * hr, hy - 0.55 * hr); c.closePath(); }, '#fff'); },
    body: apron('#f2a0b5') },
  { id: 'wreath-hurler', name: 'Wreath Hurler', h: 162, w: 1.1, skin: '#e4b48e', hair: 'short', hairC: '#7a3a1a', shirt: '#c0392b', pants: '#33406b', sleeve: 'long', mood: 'angry', beard: '#7a3a1a', prop: wreath, top: beanie('#2f8f46', '#fff'),
    body: (ctx, G) => { ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 8 - 4, G.trY - 30); ctx.lineTo(i * 8 - 4, G.trY + 30); } ctx.lineWidth = 2; ctx.strokeStyle = '#2a0e0a'; ctx.stroke(); ctx.beginPath(); for (let j = -2; j <= 2; j++) { ctx.moveTo(-G.trRx, G.trY + j * 12); ctx.lineTo(G.trRx, G.trY + j * 12); } ctx.stroke(); rrect(ctx, -G.trRx * 0.9, G.trY - 34, G.trRx * 1.9, 10, 5, '#d8d0c0', { line: 2 }); } },
  { id: 'break-bob', name: 'Break Bob', h: 164, w: 1.1, belly: 1, skin: '#d8a880', hair: 'short', hairC: '#2a2a2a', shirt: '#d94040', pants: '#b8a880', shoe: '#444', mood: 'smug', prop: lunchBox, stache: '#2a2a2a', sweat: false,
    body: (ctx, G) => { ctx.beginPath(); ctx.moveTo(-3, G.trY - 34); ctx.lineTo(2, G.trY - 8); ctx.lineTo(8, G.trY - 34); ctx.lineWidth = 2.5; ctx.strokeStyle = '#e8c020'; ctx.stroke(); rrect(ctx, -2, G.trY - 10, 24, 14, 2, '#fff', { line: 2 }); tx(ctx, "I'M ON", 10, G.trY - 3, 5, '#d22'); tx(ctx, 'BREAK', 10, G.trY + 2.5, 5, '#d22'); } },
  { id: 'demo-dan', name: 'Demo Dan', h: 166, skin: '#e8b890', hair: 'slick', hairC: '#222', shirt: '#fafafa', pants: '#2b2b3a', mood: 'smug', prop: blender, shoe: '#222', stache: '#222', teeth: true,
    body: apron('#fafafa', '#e04a4a'),
    top: (ctx, G) => { const { hx, hy, hr } = G; ctx.beginPath(); ctx.moveTo(hx - 0.9 * hr, hy - 0.1 * hr); ctx.quadraticCurveTo(hx - 0.9 * hr, hy + 0.9 * hr, hx + 0.3 * hr, hy + 0.9 * hr); ctx.lineTo(hx + 0.6 * hr, hy + 0.9 * hr); ctx.lineWidth = 2; ctx.strokeStyle = '#333'; ctx.stroke(); circle(ctx, hx + 0.6 * hr, hy + 0.9 * hr, 3, '#333', { noStroke: true }); } },
  { id: 'pallet-jockey', name: 'Pallet Jockey', h: 172, w: 1.2, skin: '#c99870', hair: 'short', hairC: '#222', shirt: '#f08a1c', pants: '#334', shoe: '#6a5a3a', mood: 'angry', prop: palletJack, top: hardHat(), stache: '#222',
    body: (ctx, G) => { ctx.fillStyle = '#e8f0a8'; ctx.fillRect(-G.trRx, G.trY - 8, G.trRx * 2, 5); ctx.fillRect(-G.trRx * 0.8, G.trY + 14, G.trRx * 1.6, 5); } },
];
for (const r of REGULARS) { r.sleeve = r.sleeve || 'short'; }
