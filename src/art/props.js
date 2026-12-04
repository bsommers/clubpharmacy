// Props, pickups, projectiles (art-stages-b). Base at origin (y up = negative), facing right, cheap path ops, no shadowBlur.
import { box, rbox, circ, line, poly, text } from './stages/_shared-b.js';

const INK = '#1a1a22';
export const PROPS = {};
export const PICKUPS = {};
export const PROJECTILES = {};

const cracks = (ctx, w, h, hp01) => { if (hp01 >= 0.67) return; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(-w * 0.1, -h * 0.8); ctx.lineTo(0, -h * 0.55); ctx.lineTo(-w * 0.12, -h * 0.35);
  if (hp01 < 0.34) { ctx.moveTo(0, -h * 0.55); ctx.lineTo(w * 0.2, -h * 0.4); ctx.lineTo(w * 0.15, -h * 0.15); } ctx.stroke(); };
/** Generic wreck: low pile of shards in the prop's colours, plus a few flung bits. */
function wreck(ctx, w, h, c1, c2, extra) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, -2, w * 0.5, 7, 0, 0, 6.3); ctx.fill();
  poly(ctx, [-w * 0.45, 0, -w * 0.3, -h * 0.2, -w * 0.05, -h * 0.12, w * 0.15, -h * 0.26, w * 0.4, -h * 0.1, w * 0.46, 0], c1, INK, 3);
  poly(ctx, [-w * 0.2, -h * 0.1, 0, -h * 0.3, w * 0.12, -h * 0.1], c2, INK, 2);
  poly(ctx, [-w * 0.55, 0, -w * 0.46, -h * 0.07, -w * 0.38, 0], c2, INK, 2); poly(ctx, [w * 0.5, 0, w * 0.58, -h * 0.06, w * 0.62, 0], c1, INK, 2);
  if (extra) extra(ctx, w, h);
}
function def(kind, w, h, c1, c2, intact, extra) {
  PROPS[kind] = { w, h, draw(ctx, a = {}) {
    if (a.broken) { wreck(ctx, w, h, c1, c2, extra); return; }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0, -1, w * 0.52, 6, 0, 0, 6.3); ctx.fill();
    intact(ctx, w, h, a.t ?? 0); cracks(ctx, w, h, a.hp01 ?? 1);
  } };
}

def('cart', 90, 70, '#9aa4b0', '#c8102e', (c, w, h) => {
  poly(c, [-w * 0.5, -h * 0.95, w * 0.5, -h * 0.95, w * 0.38, -h * 0.35, -w * 0.38, -h * 0.35], '#c9d2dc', INK, 3);
  for (let i = 1; i < 4; i++) line(c, -w * 0.5 + i * w * 0.25, -h * 0.9, -w * 0.38 + i * w * 0.19, -h * 0.4, '#8a94a0', 1.5);
  line(c, -w * 0.5, -h * 0.95, -w * 0.62, -h * 1.1, INK, 4); box(c, -w * 0.38, -h * 0.35, w * 0.76, 6, '#8a94a0', INK, 2);
  circ(c, -w * 0.28, -9, 8, '#222', INK, 2); circ(c, w * 0.28, -9, 8, '#222', INK, 2); box(c, -w * 0.2, -h * 0.8, 14, 14, '#c8102e', INK, 2); });
def('shelf-endcap', 90, 130, '#b9c0cc', '#f2c14e', (c, w, h) => {
  box(c, -w / 2, -h, w, h, '#8a94a8', INK, 3); for (let r = 0; r < 4; r++) { box(c, -w / 2 + 4, -h + 8 + r * 30, w - 8, 4, '#566', null);
    for (let k = 0; k < 3; k++) box(c, -w / 2 + 8 + k * 26, -h + 8 + r * 30 - 22, 22, 22, ['#f2c14e', '#c8102e', '#2f7fd8'][(r + k) % 3], INK, 2); }
  box(c, -w / 2 + 6, -h - 14, w - 12, 14, '#c8102e', INK, 2); text(c, 'SALE', 0, -h - 7, 11, '#fff'); });
def('sample-table', 100, 70, '#e8e8f0', '#e0452c', (c, w, h) => {
  box(c, -w / 2, -h * 0.62, w, 8, '#f4f4f8', INK, 3); box(c, -w / 2 + 6, -h * 0.55, w - 12, h * 0.55, '#e0452c', INK, 3); box(c, -w / 2 + 4, -h * 0.62, 3, 0, null);
  for (let k = 0; k < 4; k++) { circ(c, -w * 0.3 + k * w * 0.2, -h * 0.72, 7, '#f6e27a', INK, 2); circ(c, -w * 0.3 + k * w * 0.2, -h * 0.72, 3, '#d8203c', null); } });
def('cafe-table', 70, 80, '#a07040', '#d8c8a8', (c, w, h) => {
  box(c, -4, -h * 0.7, 8, h * 0.7, '#555', INK, 2); box(c, -w * 0.3, -6, w * 0.6, 6, '#555', INK, 2);
  c.beginPath(); c.ellipse(0, -h * 0.72, w * 0.5, 10, 0, 0, 6.3); c.fillStyle = '#d8c8a8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  box(c, -4, -h * 0.72 - 14, 8, 14, '#c8102e', INK, 1.5); box(c, w * 0.15, -h * 0.72 - 10, 10, 10, '#fff', INK, 1.5); });
def('tire-stack', 70, 90, '#2a2a30', '#aab', (c, w, h) => {
  for (let i = 0; i < 4; i++) { const y = -4 - i * 21; c.beginPath(); c.ellipse(0, y - 8, w * 0.5, 12, 0, 0, 6.3); c.fillStyle = '#26262c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#26262c'; c.fillRect(-w / 2, y - 8, w, 14); line(c, -w / 2, y - 8, -w / 2, y + 6, INK, 3); line(c, w / 2, y - 8, w / 2, y + 6, INK, 3); }
  c.beginPath(); c.ellipse(0, -4 - 3 * 21 - 8, w * 0.5, 12, 0, 0, 6.3); c.fillStyle = '#3a3a42'; c.fill(); c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(0, -4 - 3 * 21 - 8, w * 0.22, 5, 0, 0, 6.3); c.fillStyle = '#aab'; c.fill(); });
def('pallet', 100, 40, '#b58a5a', '#8c6a42', (c, w, h) => {
  box(c, -w / 2, -h * 0.5, w, 8, '#c49a6a', INK, 2); for (let k = 0; k < 3; k++) box(c, -w / 2 + k * (w - 14) / 2, -h * 0.5 + 8, 14, h * 0.5 - 8, '#8c6a42', INK, 2);
  box(c, -w / 2, -h * 0.5 - 8, w, 8, '#b58a5a', INK, 2); for (let k = 0; k < 4; k++) line(c, -w / 2 + 10 + k * 26, -h * 0.5 - 8, -w / 2 + 10 + k * 26, -h * 0.5, INK, 1.5); });
def('display-tv', 90, 100, '#1a1c2a', '#2f7fd8', (c, w, h, t) => {
  box(c, -w / 2, -h * 0.85, w, h * 0.6, '#101018', INK, 3); const hh = (t * 60) % 360; box(c, -w / 2 + 6, -h * 0.85 + 6, w - 12, h * 0.6 - 12, `hsl(${hh},65%,55%)`);
  box(c, -4, -h * 0.25, 8, h * 0.2, '#555', INK, 2); box(c, -w * 0.25, -h * 0.05, w * 0.5, 6, '#555', INK, 2); line(c, -w * 0.3, -h * 0.8, -w * 0.1, -h * 0.55, 'rgba(255,255,255,0.7)', 3); });
def('cake-stand', 70, 100, '#f4b6c8', '#f8f0d8', (c, w, h) => {
  box(c, -3, -h * 0.4, 6, h * 0.4, '#ccc', INK, 2); box(c, -w * 0.3, -6, w * 0.6, 6, '#ccc', INK, 2); c.beginPath(); c.ellipse(0, -h * 0.4, w * 0.5, 7, 0, 0, 6.3); c.fillStyle = '#eee'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  box(c, -w * 0.38, -h * 0.75, w * 0.76, h * 0.33, '#f8f0d8', INK, 3); box(c, -w * 0.38, -h * 0.82, w * 0.76, h * 0.1, '#f4b6c8', INK, 2); circ(c, 0, -h * 0.88, 6, '#d8203c', INK, 2); circ(c, -w * 0.2, -h * 0.84, 4, '#d8203c', INK, 1.5); });
def('tree-small', 60, 100, '#1d6a3e', '#5a3a22', (c, w, h, t) => {
  box(c, -5, -14, 10, 14, '#5a3a22', INK, 2); for (let k = 0; k < 3; k++) { const y = -12 - k * 28, tw = w * (1 - k * 0.27); poly(c, [-tw / 2, y, tw / 2, y, 0, y - 44], k & 1 ? '#237a46' : '#1d6a3e', INK, 3); }
  const tw = Math.sin(t * 5) > 0; circ(c, -8, -30, 3.5, tw ? '#ff4040' : '#a22', null); circ(c, 8, -58, 3.5, tw ? '#a82' : '#ffd24a', null); circ(c, 0, -88, 5, '#ffd24a', INK, 1.5); });
def('wreath-rack', 90, 120, '#1d6a3e', '#c8102e', (c, w, h) => {
  line(c, -w / 2, 0, -w / 2 + 6, -h, '#7a5a3a', 5); line(c, w / 2, 0, w / 2 - 6, -h, '#7a5a3a', 5); box(c, -w / 2, -h, w, 6, '#7a5a3a', INK, 2);
  for (let k = 0; k < 2; k++) { const x = -w * 0.22 + k * w * 0.44, y = -h * 0.55; circ(c, x, y, 24, null, '#1d6a3e', 12); circ(c, x, y, 24, null, '#2c9a58', 3); poly(c, [x - 8, y + 22, x, y + 28, x + 8, y + 22, x + 4, y + 36, x - 4, y + 36], '#c8102e', INK, 1.5); } });
def('vending', 76, 130, '#b41e2c', '#1c2a38', (c, w, h, t) => {
  box(c, -w / 2, -h, w, h, '#b41e2c', INK, 3); box(c, -w / 2 + 6, -h + 8, w - 28, h - 40, '#1c2a38', INK, 2);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) box(c, -w / 2 + 9 + k * 14, -h + 12 + r * 22, 10, 16, ['#e8c53a', '#4aa8e0', '#e86a3a', '#6ac878'][(r + k) & 3], INK, 1);
  box(c, w / 2 - 20, -h + 14, 14, 34, '#222', INK, 2); circ(c, w / 2 - 13, -h + 22, 3, (t * 2 | 0) & 1 ? '#5f5' : '#252'); box(c, -w / 2 + 10, -26, w - 20, 16, '#111', INK, 2); });
def('trash-can', 44, 60, '#7a8590', '#444', (c, w, h) => {
  poly(c, [-w / 2, -h, w / 2, -h, w * 0.4, 0, -w * 0.4, 0], '#8a95a0', INK, 3); for (let k = 0; k < 3; k++) line(c, -w * 0.3 + k * w * 0.3, -h * 0.9, -w * 0.25 + k * w * 0.25, -4, '#5a656e', 2);
  box(c, -w * 0.56, -h - 6, w * 1.12, 8, '#a0aab4', INK, 3); poly(c, [-6, -h - 6, 2, -h - 18, 10, -h - 6], '#e8e0c8', INK, 1.5); });
def('mop-bucket', 50, 70, '#e8c53a', '#2f7fd8', (c, w, h) => {
  poly(c, [-w / 2, -h * 0.5, w / 2, -h * 0.5, w * 0.38, 0, -w * 0.38, 0], '#e8c53a', INK, 3); c.beginPath(); c.ellipse(0, -h * 0.5, w / 2, 6, 0, 0, 6.3); c.fillStyle = '#6ab0e0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  line(c, w * 0.15, -h * 0.5, w * 0.3, -h * 1.3, '#a07040', 5); for (let k = 0; k < 5; k++) line(c, w * 0.3, -h * 1.3, w * 0.2 + k * 6, -h * 1.3 - 14, '#ddd', 3); circ(c, -w * 0.28, -5, 5, '#222', INK, 2); circ(c, w * 0.28, -5, 5, '#222', INK, 2); });
def('crate', 64, 56, '#b58a5a', '#8c6a42', (c, w, h) => {
  box(c, -w / 2, -h, w, h, '#b58a5a', INK, 3); box(c, -w / 2 + 6, -h + 6, w - 12, h - 12, '#c49a6a', INK, 2); line(c, -w / 2 + 6, -h + 6, w / 2 - 6, -6, '#8c6a42', 4); line(c, w / 2 - 6, -h + 6, -w / 2 + 6, -6, '#8c6a42', 4); });
def('rx-counter-bin', 70, 70, '#f6f6fa', '#c8102e', (c, w, h) => {
  box(c, -w / 2, -h, w, h, '#f6f6fa', INK, 3); box(c, -w / 2, -h, w, 12, '#c8102e', INK, 3); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { box(c, -w / 2 + 6 + k * 21, -h + 20 + r * 24, 17, 16, '#e0e6f0', INK, 2); circ(c, -w / 2 + 14.5 + k * 21, -h + 28 + r * 24, 3, '#c8102e'); }
  box(c, -8, -h - 8, 16, 8, '#2f7fd8', INK, 2); });
def('chicken-warmer', 90, 80, '#c98a3c', '#c8102e', (c, w, h, t) => {
  box(c, -w / 2, -h * 0.35, w, h * 0.35, '#8a94a0', INK, 3); poly(c, [-w / 2, -h * 0.35, w / 2, -h * 0.35, w * 0.4, -h * 0.9, -w * 0.4, -h * 0.9], 'rgba(220,235,245,0.55)', INK, 3);
  for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(-w * 0.25 + k * w * 0.25, -h * 0.5, 12, 9, 0.3, 0, 6.3); c.fillStyle = '#c98a3c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); circ(c, -w * 0.25 + k * w * 0.25 + 12, -h * 0.5 - 5, 3, '#f0e0c0', INK, 1.5); }
  circ(c, -w * 0.3, -h * 0.17, 5, `rgba(255,${100 + 80 * Math.abs(Math.sin(t * 3))},40,1)`); });

// ---------- pickups (bob + glint) ----------
const bob = (t) => Math.sin(t * 3) * 4, glint = (c, x, y, t, r = 7) => { const k = (Math.sin(t * 4) + 1) / 2; c.globalAlpha = 0.4 + 0.6 * k; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.25, y - r * 0.25); c.lineTo(x + r, y); c.lineTo(x + r * 0.25, y + r * 0.25); c.lineTo(x, y + r); c.lineTo(x - r * 0.25, y + r * 0.25); c.lineTo(x - r, y); c.lineTo(x - r * 0.25, y - r * 0.25); c.closePath(); c.fill(); c.globalAlpha = 1; };
const pick = (kind, fn) => { PICKUPS[kind] = { draw(c, a = {}) { const t = a.t ?? 0; c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(0, -1, 14, 4, 0, 0, 6.3); c.fill(); c.save(); c.translate(0, -16 + bob(t)); fn(c, t); c.restore(); } }; };
pick('chicken', (c, t) => { c.save(); c.rotate(-0.5); rbox(c, -4, -4, 16, 8, 3, '#f0e0c0', INK, 2); c.restore(); c.beginPath(); c.ellipse(-3, 0, 14, 11, 0.3, 0, 6.3); c.fillStyle = '#c98a3c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(-6, -3, 4, 0, 6.3); c.fillStyle = '#e0a860'; c.fill(); glint(c, 8, -12, t); });
pick('sample', (c, t) => { box(c, -12, 2, 24, 8, '#fff', INK, 2); poly(c, [-9, 2, 9, 2, 7, -6, -7, -6], '#e8e0d0', INK, 2); circ(c, 0, -10, 6, '#f6c04a', INK, 2); line(c, 0, -16, 0, -6, '#a07040', 2); glint(c, 11, -14, t); });
pick('coffee', (c, t) => { poly(c, [-9, -10, 9, -10, 7, 10, -7, 10], '#f4f0e6', INK, 2); box(c, -9, -3, 18, 8, '#8a5a32', INK, 2); box(c, -10, -14, 20, 5, '#222', INK, 2); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -18); c.quadraticCurveTo(-7, -24, -3, -28); c.moveTo(4, -18); c.quadraticCurveTo(0, -25, 4, -30); c.stroke(); glint(c, 12, -10, t, 6); });
pick('pills', (c, t) => { rbox(c, -10, -8, 20, 20, 4, '#f08a2a', INK, 2); rbox(c, -11, -14, 22, 7, 3, '#fff', INK, 2); box(c, -6, -1, 12, 8, '#fff', null); line(c, 0, 0, 0, 7, '#c8102e', 3); line(c, -3.5, 3.5, 3.5, 3.5, '#c8102e', 3); glint(c, 11, -14, t); });
pick('carrot', (c, t) => { poly(c, [-9, -6, 9, -6, 1, 16], '#f08a2a', INK, 2); line(c, -4, -2, 3, -1, '#c0601a', 1.5); line(c, -2, 4, 3, 3, '#c0601a', 1.5); poly(c, [-6, -6, -9, -16, -3, -10, 0, -18, 3, -10, 9, -16, 6, -6], '#3aa84a', INK, 2); glint(c, 11, -4, t); });
pick('cape', (c, t) => { poly(c, [-10, -12, 10, -12, 14, 12, 4, 8, 0, 14, -4, 8, -14, 12], '#c8102e', INK, 2); circ(c, 0, -12, 4, '#f6e27a', INK, 2); const w = Math.sin(t * 5) * 2; line(c, -6, -2, -8 + w, 8, 'rgba(0,0,0,0.25)', 2); glint(c, 12, -14, t); });
pick('cash', (c, t) => { for (let k = 0; k < 2; k++) { c.save(); c.rotate(-0.15 + k * 0.3); rbox(c, -14, -7, 28, 14, 2, k ? '#7ac47a' : '#5aa85a', INK, 2); circ(c, 0, 0, 4, '#e8f4e0', INK, 1.5); c.restore(); } text(c, '$', 0, 1, 11, '#1a4a1a'); glint(c, 12, -10, t); });

// ---------- projectiles (origin = centre, spin = radians) ----------
const proj = (kind, fn) => { PROJECTILES[kind] = { draw(c, a = {}) { c.save(); c.rotate(a.spin ?? 0); fn(c, a.t ?? 0); c.restore(); } }; };
proj('rx-bag', (c) => { rbox(c, -11, -14, 22, 28, 3, '#f4f4f8', INK, 2.5); box(c, -11, -14, 22, 7, '#c8102e', INK, 2); line(c, -11, -7, 11, -7, INK, 2); circ(c, 0, 4, 4, '#c8102e'); line(c, -6, 4, 6, 4, '#fff', 2); });
proj('coupon', (c) => { box(c, -14, -8, 28, 16, '#f6e27a', INK, 2); c.setLineDash([3, 3]); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-11, -5, 22, 10); c.setLineDash([]); text(c, '50%', 0, 1, 9, '#c8102e'); });
proj('germ', (c, t) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(c, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 15, Math.sin(a) * 15, '#3a7a2a', 3); circ(c, Math.cos(a) * 15, Math.sin(a) * 15, 3, '#7ad24a', INK, 1.5); }
  circ(c, 0, 0, 10, '#7ad24a', INK, 2.5); circ(c, -3, -2, 2, '#fff'); circ(c, 4, -2, 2, '#fff'); circ(c, -3, -2, 1, INK); circ(c, 4, -2, 1, INK); line(c, -4, 4, 4, 4, INK, 1.5); });
proj('flour', (c) => { rbox(c, -12, -15, 24, 30, 4, '#f4ecd8', INK, 2.5); box(c, -12, -8, 24, 10, '#c8102e', INK, 2); text(c, 'FLOUR', 0, -3, 6, '#fff'); for (let k = 0; k < 5; k++) circ(c, -10 + k * 5, 18 + (k & 1) * 3, 2.2, 'rgba(255,255,255,0.8)'); });
proj('wreath', (c) => { circ(c, 0, 0, 14, null, '#1d6a3e', 9); circ(c, 0, 0, 14, null, '#2c9a58', 2); circ(c, 0, 0, 18, null, INK, 1.5); poly(c, [-6, 12, 0, 16, 6, 12, 3, 22, -3, 22], '#c8102e', INK, 1.5); circ(c, 10, -10, 2.5, '#ffd24a'); circ(c, -11, -7, 2.5, '#ff4040'); });
proj('lugnut', (c) => { poly(c, [-8, -14, 8, -14, 15, 0, 8, 14, -8, 14, -15, 0], '#aab', INK, 2.5); circ(c, 0, 0, 5, '#555', INK, 2); line(c, -8, -14, 0, 0, 'rgba(255,255,255,0.5)', 2); });
proj('toothpick', (c) => { line(c, -16, 0, 16, 0, '#d8b068', 4); line(c, -16, 0, 16, 0, INK, 1); circ(c, -17, 0, 4, '#c8102e', INK, 1.5); poly(c, [14, -2, 22, 0, 14, 2], '#d8b068', INK, 1); });
proj('donut', (c) => { circ(c, 0, 0, 15, '#d89a50', INK, 2.5); circ(c, 0, 0, 13, '#f4b6c8'); circ(c, 0, 0, 5, '#fff', INK, 2); for (const [x, y, col] of [[-8, -6, '#2f7fd8'], [6, -9, '#f6e27a'], [9, 3, '#2fa86a'], [-5, 8, '#c8102e']]) line(c, x, y, x + 3, y + 2, col, 2.5); });
proj('tire', (c) => { circ(c, 0, 0, 20, '#222228', INK, 3); circ(c, 0, 0, 12, '#3a3a44', INK, 2); circ(c, 0, 0, 5, '#aab', INK, 2); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(c, Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 20, Math.sin(a) * 20, '#555', 2); } });
proj('plunger', (c) => { line(c, -22, 0, 4, 0, '#a07040', 5); line(c, -22, 0, 4, 0, INK, 1); poly(c, [4, -12, 20, -14, 20, 14, 4, 12], '#c8102e', INK, 2.5); c.beginPath(); c.ellipse(20, 0, 3, 14, 0, 0, 6.3); c.fillStyle = '#e04050'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); });
proj('pallet', (c) => { box(c, -22, -12, 44, 7, '#c49a6a', INK, 2); box(c, -22, 5, 44, 7, '#c49a6a', INK, 2); for (let k = 0; k < 3; k++) box(c, -22 + k * 18, -5, 8, 10, '#8c6a42', INK, 2); });
proj('ring-beam', (c, t) => { const p = 1 + 0.15 * Math.sin(t * 20); circ(c, 0, 0, 18 * p, null, 'rgba(120,230,255,0.45)', 10); circ(c, 0, 0, 18 * p, null, '#bff6ff', 4); circ(c, 0, 0, 18 * p, null, '#fff', 1.5); circ(c, 0, 0, 24 * p, null, 'rgba(120,230,255,0.4)', 2); });
