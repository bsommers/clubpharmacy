// Pete's gang: rat-grunt, fencing-ferret, ferret-captain, parkway-raccoon, big-ringtail, toilet-hat.
import { INK, shade, shape, ellipse, circle, poly, rrect, limb, osc, clamp } from '../../vec.js';
import { biped, tail, eye } from './rig.js';
import { ratHead } from './ratface.js';

const sc = (ctx, k, fn) => { ctx.save(); ctx.scale(k, k); fn(); ctx.restore(); };
const line = (ctx, x1, y1, x2, y2, w = 2, col = INK) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

// ---------------- rat grunt ----------------
const RG = { fur: '#6e625a', ear: '#a86a68', earIn: '#d89a98', armour: '#8d9096', dark: '#3b3d3a' };
const rgHead = (ctx, p, m, a) => ratHead(ctx, m, { r: 17, fur: RG.fur, ear: RG.ear, earIn: RG.earIn, er: .6, eyeCol: '#e0262e', eyeWhite: '#fff', open: m === 'atk' ? 1 : 0, angry: true,
  helm: (c, r) => { shape(c, (x) => { x.moveTo(-r * 1.0, -r * .1); x.lineTo(-r * .9, -r * .95); x.lineTo(r * .8, -r * .95); x.lineTo(r * .95, -r * .1); }, RG.armour); line(c, -r * .9, -r * .55, r * .9, -r * .55, 2); circle(c, -r * .55, -r * .78, 1.8, '#ddd', { line: 1 }); circle(c, r * .5, -r * .78, 1.8, '#ddd', { line: 1 }); } });
const RAT = { legs: [14, 14], legR: [6, 5], legCol: RG.fur, shoeCol: '#3a2a22', hipDx: 6, tor: 32, tw: 13, torCol: RG.fur, hunch: .22, armLen: [18, 18], armR: [4.5, 4], armCol: RG.fur, handCol: '#d9a0a0', thick: 28, headAt: [8, -9],
  head: rgHead, tail: (c, x, y, p, a) => tail(c, x, y, 5, 10, 3.2, '#e8a0a0', -1.3, -.22, .3, a.t || 0),
  torsoFx: (c, pt, p, a, m, lean) => { const q = pt(.55, 2); c.save(); c.translate(q[0], q[1]); c.rotate(lean); poly(c, [[-11, -14], [12, -13], [11, 8], [-10, 10]], RG.armour); line(c, -11, 0, 11, 0, 2); circle(c, -6, -8, 1.8, '#ddd', { line: 1 }); circle(c, 6, -8, 1.8, '#ddd', { line: 1 }); c.restore(); },
  weapon: (c, x, y, ang) => { const dx = Math.sin(ang), dy = Math.cos(ang); limb(c, x - dx * 8, y - dy * 8, x + dx * 34, y + dy * 34, 2.6, 2.6, '#7b6a58'); circle(c, x + dx * 36, y + dy * 36, 5, '#9a8a78'); } };

// ---------------- ferrets ----------------
const FE = { fur: '#c4a574', dark: '#4a3a2a', white: '#f2f2f2', steel: '#b8bcc4' };
function ferretHead(ctx, m, cap) {
  const r = 16;
  circle(ctx, -r * .65, -r * .75, r * .38, FE.fur); circle(ctx, -r * .1, -r * .85, r * .38, FE.fur);
  ellipse(ctx, 0, 0, r * 1.05, r * .85, 0, FE.fur); ellipse(ctx, r * .75, r * .25, r * .55, r * .38, 0, '#efe0c4');
  circle(ctx, r * 1.25, r * .12, r * .13, '#222', { noStroke: true });
  ellipse(ctx, r * .3, -r * .12, r * .7, r * .32, 0, FE.dark);
  eye(ctx, r * .34, -r * .12, r * .17, m, '#111', '#fff');
  if (m === 'atk' || m === 'grin') { ellipse(ctx, r * .8, r * .55, r * .4, r * .16, 0, '#4a1020'); }
  else line(ctx, r * .45, r * .55, r * 1.0, r * .5, 2);
  if (!cap) { // wire fencing mask
    shape(ctx, (c) => { c.ellipse(r * .25, -r * .05, r * 1.0, r * 1.0, 0, 0, Math.PI * 2); }, null, { line: 2.5, stroke: '#7a7e86' });
    for (const x of [-.4, 0, .4, .8]) line(ctx, r * (.25 + x), -r * .9, r * (.25 + x * .9), r * .85, 1, '#7a7e86');
    for (const y of [-.4, .2, .6]) line(ctx, -r * .6, r * y, r * 1.2, r * y, 1, '#7a7e86');
  } else { // captain: tricorn hat, eyepatch
    poly(ctx, [[-r * 1.3, -r * .5], [-r * .2, -r * 1.6], [r * 1.35, -r * .5], [r * .2, -r * .8]], '#1c2a4f'); line(ctx, -r * 1.3, -r * .5, r * 1.35, -r * .5, 2.5, '#e0b030');
    circle(ctx, r * .08, -r * 1.0, 2.4, '#e0b030', { line: 1 }); line(ctx, -r * .1, -r * .35, r * .75, -r * .1, 2);
  }
}
function foil(len, grip, guard, blade) { return (c, x, y, ang) => { const dx = Math.sin(ang), dy = Math.cos(ang); limb(c, x - dx * grip, y - dy * grip, x + dx * len, y + dy * len, 1.8, .8, blade); circle(c, x + dx * 6, y + dy * 6, guard, '#d4a838', { line: 2 }); }; }
const FER = { legs: [26, 26], legR: [6.5, 5.5], legCol: '#ececec', shoeCol: '#5a4636', hipDx: 7, tor: 48, tw: 14, torCol: FE.white, hunch: .1, armLen: [26, 26], armR: [5, 4.5], armCol: FE.white, handCol: FE.dark, thick: 28, headAt: [11, -10],
  head: (c, p, m) => ferretHead(c, m, false), tail: (c, x, y, p, a) => tail(c, x, y, 6, 12, 4.2, FE.fur, -1.4, -.12, .2, a.t || 0),
  torsoFx: (c, pt, p, a, m, lean) => { const q = pt(.5, 0); c.save(); c.translate(q[0], q[1]); c.rotate(lean); line(c, -10, -22, 10, 16, 2, '#9aa'); circle(c, 3, -2, 2, '#c33', { line: 1 }); c.restore(); },
  weapon: foil(72, 6, 6, '#c8ccd4') };
const CAPT = { ...FER, legCol: '#20315d', shoeCol: '#1a1a1a', torCol: '#20315d', armCol: '#20315d', handCol: FE.fur, tw: 15, tor: 50, tail: (c, x, y, p, a) => tail(c, x, y, 6, 12, 4.2, FE.fur, -1.4, -.12, .2, a.t || 0),
  head: (c, p, m) => ferretHead(c, m, true), weapon: (c, x, y, ang) => { const dx = Math.sin(ang), dy = Math.cos(ang); limb(c, x - dx * 6, y - dy * 6, x + dx * 62, y + dy * 62, 3, 1.5, '#d0d4dc'); circle(c, x + dx * 6, y + dy * 6, 6, '#d4a838', { line: 2 }); },
  torsoFx: (c, pt, p, a, m, lean) => { const q = pt(.5, 0); c.save(); c.translate(q[0], q[1]); c.rotate(lean); poly(c, [[-12, -24], [-4, -24], [14, 22], [6, 24]], '#b3262e'); for (const y of [-14, -2, 10]) circle(c, 6, y, 2, '#e0b030', { line: 1 }); ellipse(c, 0, -26, 9, 4, 0, '#e0b030'); c.restore(); } };

// ---------------- raccoons ----------------
const RC = { fur: '#8e8e94', dark: '#2e2e34', light: '#e6e6ea', hood: '#6b3fa0' };
function coonHead(ctx, m, big) {
  const r = big ? 20 : 17, fur = big ? '#6c6a72' : RC.fur;
  if (!big) { ellipse(ctx, -r * .9, -r * .4, r * .75, r * .9, -.3, RC.hood); }
  poly(ctx, [[-r * .9, -r * .5], [-r * .8, -r * 1.35], [-r * .2, -r * .8]], fur); poly(ctx, [[0, -r * .8], [r * .3, -r * 1.4], [r * .65, -r * .5]], fur);
  ellipse(ctx, 0, 0, r * 1.05, r * .9, 0, fur);
  ellipse(ctx, r * .8, r * .25, r * .55, r * .38, 0, RC.light); circle(ctx, r * 1.3, r * .12, r * .14, '#111', { noStroke: true });
  shape(ctx, (c) => { c.moveTo(-r * .55, -r * .35); c.quadraticCurveTo(r * .3, -r * .75, r * 1.0, -r * .25); c.quadraticCurveTo(r * .4, r * .15, -r * .55, r * .1); }, RC.dark, { line: 2 });
  eye(ctx, r * .38, -r * .24, r * .16, m, '#111', '#fff');
  if (m === 'atk' || m === 'grin') { ellipse(ctx, r * .8, r * .62, r * .42, r * .17, 0, '#4a1020'); rrect(ctx, r * .98, r * .5, r * .12, r * .2, 1, '#fff', { line: 1.5 }); }
  else line(ctx, r * .45, r * .6, r * 1.0, r * .55, 2);
  if (big) { rrect(ctx, r * .84, r * .5, 3, 4, 1, '#e0b030', { line: 1 }); }
}
function ringTail(ctx, x, y, p, a, big) {
  const n = big ? 6 : 5, len = big ? 14 : 11; let px = x, py = y, ang = -1.5, r = big ? 9 : 7; const t = a.t || 0;
  for (let i = 0; i < n; i++) { ang += (big ? .14 : -.2) + .18 * Math.sin(t * 2.5 - i * .8); const nx = px + Math.sin(ang) * len, ny = py + Math.cos(ang) * len; limb(ctx, px, py, nx, ny, r, r * .94, i % 2 ? '#2e2e34' : (big ? '#8a8890' : '#a8a8ae')); px = nx; py = ny; r *= .94; }
}
const pocket = (c, pt, p, a, m, lean) => { const q = pt(.3, 4); c.save(); c.translate(q[0], q[1]); c.rotate(lean); poly(c, [[-9, -4], [10, -4], [12, 8], [-11, 8]], shade(RC.hood, -.2)); c.restore(); };
const RACC = { legs: [26, 26], legR: [7, 6], legCol: '#3a3a44', shoeCol: '#e8e8e8', hipDx: 8, tor: 50, tw: 17, torCol: RC.hood, hunch: .14, armLen: [26, 27], armR: [6, 5.5], armCol: RC.hood, handCol: RC.dark, thick: 34, headAt: [11, -9],
  head: (c, p, m) => coonHead(c, m, false), tail: (c, x, y, p, a) => ringTail(c, x, y, p, a, false), torsoFx: pocket };
const BIGR = { ...RACC, legs: [24, 24], legR: [10, 8.5], legCol: '#3b3a42', shoeCol: '#232323', hipDx: 10, tor: 52, tw: 24, torCol: '#6c6a72', armCol: '#6c6a72', armR: [10, 8.5], armLen: [27, 27], handCol: '#4a4850', hunch: .1, thick: 44,
  head: (c, p, m) => coonHead(c, m, true), tail: (c, x, y, p, a) => ringTail(c, x, y, p, a, true),
  torsoFx: (c, pt, p, a, m, lean) => { const q = pt(.5, 0); c.save(); c.translate(q[0], q[1]); c.rotate(lean); poly(c, [[-20, -26], [20, -26], [22, 24], [-22, 24]], '#d8d8d8'); poly(c, [[-20, -26], [-8, -26], [0, -12], [8, -26], [20, -26], [14, -10], [-14, -10]], '#6c6a72', { noStroke: true });
    shape(c, (x) => { x.moveTo(-12, -26); x.quadraticCurveTo(0, 6, 12, -26); }, null, { line: 4, stroke: '#e0b030' }); circle(c, 0, -2, 7, '#f2c21b', { line: 2 }); c.restore(); } };

// ---------------- toilet hat ----------------
const TH = { suit: '#5f7a4a', skin: '#d9a77c', porc: '#f4f6f6' };
function toiletHead(ctx, m, a) {
  const t = a.t || 0;
  ellipse(ctx, 0, 0, 17, 18, 0, TH.skin); circle(ctx, 16, 3, 4, shade(TH.skin, -.08), { line: 2 });
  eye(ctx, 5, 0, 4, m, '#111', '#fff'); eye(ctx, 14, 0, 3.5, m, '#111', '#fff');
  if (m !== 'ko' && m !== 'calm') { line(ctx, 0, -7, 9, -4, 3); line(ctx, 18, -6, 10, -4, 3); }
  if (m === 'atk' || m === 'grin') ellipse(ctx, 10, 11, 6, 4, 0, '#4a1020'); else line(ctx, 5, 11, 15, 10, 2);
  line(ctx, 5, 7, 16, 7, 3, '#5a3b22');
  // the toilet: tank behind, bowl on top as a hat
  rrect(ctx, -34, -64, 24, 40, 5, TH.porc); rrect(ctx, -31, -69, 18, 6, 3, '#dfe3e3'); rrect(ctx, -37, -56, 8, 4, 2, '#c8c8c8');
  shape(ctx, (c) => { c.moveTo(-22, -22); c.lineTo(-18, -44); c.quadraticCurveTo(0, -56, 26, -42); c.lineTo(24, -22); c.closePath(); }, TH.porc);
  ellipse(ctx, 2, -38, 22, 6, -.06, '#e9eded'); ellipse(ctx, 3, -38, 14, 3, -.06, '#8ec3d6', { line: 1.5 });
  rrect(ctx, -23, -26, 49, 7, 3, '#d8b890');
  const dp = (t * 1.2) % 1; circle(ctx, 28, -36 + dp * 22, 2.2, '#8ec3d6', { line: 1 });
}
const TOILET = { legs: [30, 30], legR: [7.5, 6.5], legCol: '#4d633c', shoeCol: '#3a2a22', hipDx: 8, tor: 56, tw: 17, torCol: TH.suit, hunch: .06, armLen: [28, 30], armR: [6, 5.5], armCol: TH.suit, handCol: TH.skin, thick: 36, headAt: [8, -11],
  head: (c, p, m, a) => toiletHead(c, m, a),
  torsoFx: (c, pt, p, a, m, lean) => { const q = pt(.55, 0); c.save(); c.translate(q[0], q[1]); c.rotate(lean); line(c, 0, -28, 0, 26, 2, '#3f5530'); rrect(c, -9, -4, 16, 12, 2, '#4d633c', { line: 2 }); ellipse(c, 8, 16, 4, 7, 0, '#6b8a52', { noStroke: true }); c.restore(); },
  weapon: (c, x, y, ang) => { const dx = Math.sin(ang), dy = Math.cos(ang), ex = x + dx * 54, ey = y + dy * 54; limb(c, x - dx * 10, y - dy * 10, ex, ey, 2.6, 2.6, '#8a5a2b'); ellipse(c, ex + dx * 5, ey + dy * 5, 6, 13, ang - Math.PI / 2, '#d33'); } };

const mk = (id, name, height, width, palette, fn) => ({ id, name, height, width, palette, draw: fn });
export const GANG = [
  mk('rat-grunt', 'Rat Grunt', 110, 56, RG, (c, a) => biped(c, a, RAT)),
  mk('fencing-ferret', 'Fencing Ferret', 140, 70, FE, (c, a) => biped(c, a, FER)),
  mk('ferret-captain', 'Ferret Captain', 210, 100, FE, (c, a) => sc(c, 1.42, () => biped(c, a, CAPT))),
  mk('parkway-raccoon', 'Parkway Raccoon', 150, 80, RC, (c, a) => biped(c, a, RACC)),
  mk('big-ringtail', 'Big Ringtail', 235, 140, RC, (c, a) => sc(c, 1.5, () => biped(c, a, BIGR))),
  mk('toilet-hat', 'Toilet Hat', 185, 80, TH, (c, a) => biped(c, a, TOILET)),
];
