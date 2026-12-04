// Super Colby, Tripper Dipper, Lady Melanie, Sam Wilner, Dumb Bunny (humanoid-rig characters).
import { poly, shape, rrect, ellipse, circle, limb, chain, shade, INK, osc, lerp } from '../../vec.js';
import { drawBiped, safeDraw } from './rig.js';

const line = (ctx, pts, w = 2, col = INK) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); };
const arc = (ctx, x, y, r, a0, a1, w = 2, col = INK) => { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); };

/** Generic eyes/brows/mouth driven by the shared expression. o = {x1,x2,y,r, iris, brow} */
function eyes(ctx, e, o) {
  for (const x of [o.x1, o.x2]) {
    if (e.eyes === 'open') { ellipse(ctx, x, o.y, o.r, o.r * 1.15, 0, '#fff', { line: 2 }); if (o.iris) ellipse(ctx, x + (o.px ?? 1.5) * (x === o.x1 ? 1 : -1 * (o.cross ? 1 : -1)), o.y + 0.5, o.r * 0.7, o.r * 0.9, 0, o.iris, { noStroke: true });
      circle(ctx, x + (o.cross ? (x === o.x1 ? 2 : -2) : 1.6), o.y, o.r * (e.wide ? 0.3 : 0.45), INK, { noStroke: true }); circle(ctx, x - 1, o.y - 2, 1.3, '#fff', { noStroke: true }); }
    else if (e.eyes === 'happy') arc(ctx, x, o.y + 2, o.r * 0.8, Math.PI * 1.1, Math.PI * 1.9, 2.4);
    else if (e.eyes === 'x') { line(ctx, [x - 3, o.y - 3, x + 3, o.y + 3], 2); line(ctx, [x + 3, o.y - 3, x - 3, o.y + 3], 2); }
    else line(ctx, [x - o.r * 0.8, o.y, x + o.r * 0.8, o.y + (e.eyes === 'squint' ? 1 : 0)], 2.4);
  }
  const k = e.brow * 3.2, b = o.brow || 0;
  if (o.brows !== false) { line(ctx, [o.x1 - 4, o.y - o.r - 4 - k - b, o.x1 + 4, o.y - o.r - 3 + k - b], 2.8, o.browCol || INK); line(ctx, [o.x2 - 3, o.y - o.r - 3 + k - b, o.x2 + 5, o.y - o.r - 4 - k - b], 2.8, o.browCol || INK); }
}

function spiral(ctx, x, y, r, t) {
  circle(ctx, x, y, r, '#fff', { line: 2 });
  ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = i * 0.45 + t * 6, rr = r * 0.9 * i / 28; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.lineWidth = 1.8; ctx.strokeStyle = '#6a2fa0'; ctx.stroke();
}

// ---------------------------------------------------------------- cats
function catHead(ctx, env, o) {
  const { e, t } = env, rx = o.rx || 22, ry = o.ry || 19, hyp = env.variant === 'hypnotised' && o.hypno;
  const ear = (sx) => { poly(ctx, [[sx - 8, -ry + 6], [sx + 1, -ry - 14 + 0 * t], [sx + 9, -ry + 3]], o.fur); poly(ctx, [[sx - 4, -ry + 3], [sx + 1, -ry - 8], [sx + 5, -ry + 2]], '#f3a1b0', { noStroke: true }); };
  ear(-9); ear(12);
  ellipse(ctx, 0, 0, rx, ry, 0, o.fur);
  if (o.cheek) ellipse(ctx, -2, 5, rx - 5, ry - 7, 0, shade(o.fur, -0.12), { noStroke: true });
  // forehead stripes
  for (const dx of [-6, 1, 8]) line(ctx, [dx, -ry + 1, dx + 1, -ry + 8], 2.4, o.stripe);
  line(ctx, [-rx + 1, 2, -rx + 7, 3], 2.4, o.stripe); line(ctx, [-rx + 1, 8, -rx + 7, 8], 2.4, o.stripe);
  // muzzle
  ellipse(ctx, 13, 7, 10, 7.5, 0, o.cream);
  poly(ctx, [[18, 2], [24, 2.5], [21, 6.5]], '#e87a8e', { line: 1.6 });
  // eyes
  if (hyp) { spiral(ctx, 5, -3, 6.2, t); spiral(ctx, 17, -3, 6.2, t); }
  else if (!o.mask) eyes(ctx, e, { x1: 5, x2: 17, y: -3, r: 5.4, iris: o.eye, brows: true, brow: 0 });
  // mouth
  const m = e.mouth;
  if (m === 'shout' || m === 'o' || m === 'open') ellipse(ctx, 15, 12.5, m === 'o' ? 3 : 5, m === 'o' ? 3.6 : 4.5, 0, '#7a1f2b');
  else if (m === 'grit') { rrect(ctx, 9, 11, 11, 4, 1.5, '#fff', { line: 1.8 }); }
  else { ctx.beginPath(); if (m === 'smile' || m === 'smirk') { ctx.moveTo(10, 11); ctx.quadraticCurveTo(14, 15, 17, 11); ctx.moveTo(17, 11); ctx.quadraticCurveTo(21, 14, 24, 10); } else { ctx.moveTo(11, 12); ctx.lineTo(23, 11); } ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke(); }
  // whiskers
  line(ctx, [20, 8, 31, 5, 20, 9, 31, 11], 1.3);
}

function catTail(ctx, env, o) {
  const { t, p } = env, w = osc(t, 0.8) * 0.35 + (env.pose === 'walk' ? 0.2 : 0);
  let x = -16, y = o.y, ang = Math.PI * 1.05 + 0.1 + w * 0.4 - p.lean;
  for (let i = 0; i < 4; i++) {
    const nx = x + Math.cos(ang) * o.seg, ny = y + Math.sin(ang) * o.seg;
    limb(ctx, x, y, nx, ny, o.r - i * 0.6, o.r - i * 0.6 - 0.6, i === 3 ? o.tip : i % 2 ? o.ring : o.fur);
    x = nx; y = ny; ang -= 0.35 + w * 0.35;
  }
}

// Super Colby: chubby orange tabby, blue shirt, shield emblem, orange cape.
export const COLBY = { fur: '#e8963c', stripe: '#c76a1f', cream: '#fbe5c8', shirt: '#3f77bd', shield: '#e0392b', emblem: '#f4d12e', cape: '#f26a10', eye: '#8fc04a' };
const CB = COLBY;
const colbyRig = {
  legSeg: 20, armSeg: 15, torsoH: 38, hipW: 9, shoulderX: 13, thick: 40, neckX: 2, flyOnSpecial: true,
  legR: [9, 7.5], armR: [7.5, 6.5], legFill: CB.fur, legBack: shade(CB.fur, -0.12), armFill: CB.shirt, armFill2: CB.shirt, handFill: CB.cream,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 4, y - 3, 10, 6, 0, CB.cream); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 7.5, CB.cream); },
  tweak(p, a, pose) { if (pose === 'special') { p.armF = [3.0, 0]; p.armB = [3.1, 0]; p.legF = [-0.25, -0.1]; p.legB = [-0.4, -0.2]; p.bob = 0; } },
  back(ctx, env) {
    const { t, p, shY, hipY } = env, fl = osc(t, 1.4) * 4, sp = Math.abs(p.legF[0] - p.legB[0]) * 14 + (env.pose === 'jump' ? 8 : 0);
    if (env.fly) { const f = osc(t, 5) * 4; shape(ctx, (c) => { c.moveTo(-12, shY + 4); c.lineTo(12, shY + 4); c.quadraticCurveTo(18 + f, shY + 60, 10 - f, shY + 140); c.lineTo(-10 + f, shY + 134); c.quadraticCurveTo(-20 - f, shY + 60, -12, shY + 4); }, CB.cape); line(ctx, [0, shY + 8, f * 0.5, shY + 130], 2, shade(CB.cape, -0.3)); }
    else shape(ctx, (c) => { c.moveTo(-6, shY + 2); c.lineTo(8, shY + 2); c.quadraticCurveTo(-8, hipY - 6, -34 - sp, hipY + 24 + fl); c.lineTo(-18 - sp * 0.6, hipY + 32 - fl); c.quadraticCurveTo(-20, hipY, -14, shY + 8); }, CB.cape);
    catTail(ctx, env, { y: hipY + 2, seg: 11, r: 5.5, fur: CB.fur, ring: CB.stripe, tip: CB.cream });
  },
  torso(ctx, env) {
    const { hipY, shY } = env, cy = (hipY + shY) / 2;
    ellipse(ctx, 0, cy + 3, 22, 24, 0, CB.shirt);
    ellipse(ctx, 6, cy + 14, 12, 8, 0, CB.cream, { alpha: 0 });
    // shield emblem with a C
    shape(ctx, (c) => { c.moveTo(-3, cy - 12); c.lineTo(17, cy - 12); c.lineTo(17, cy + 2); c.quadraticCurveTo(14, cy + 14, 7, cy + 18); c.quadraticCurveTo(0, cy + 14, -3, cy + 2); c.closePath(); }, CB.shield, { line: 2.4 });
    arc(ctx, 7, cy + 1, 6, Math.PI * 0.3, Math.PI * 1.7, 3.4, CB.emblem);
    // belt line
    line(ctx, [-19, hipY - 2, 19, hipY - 2], 3, shade(CB.shirt, -0.4));
  },
  head(ctx, env) { ctx.save(); ctx.translate(4, env.shY - 20); catHead(ctx, env, { fur: CB.fur, stripe: CB.stripe, cream: CB.cream, eye: CB.eye, rx: 24, ry: 21, cheek: true }); ctx.restore(); },
};
export const colby = { id: 'super-colby', name: 'Super Colby', height: 120, width: 60, palette: CB, draw: safeDraw((ctx, a) => drawBiped(ctx, a, colbyRig)) };

// Tripper Dipper: brown tabby in a green-and-black hero suit, domino mask, glowing ring emblem.
export const TRIPPER = { fur: '#8a5a33', stripe: '#4d2f18', cream: '#e8d3b0', suit: '#2f9d5a', black: '#1d2a22', glove: '#fff', mask: '#2f9d5a', ring: '#9dffcf', eye: '#e0c14a' };
const TD = TRIPPER;
const tripperRig = {
  legSeg: 30, armSeg: 21, torsoH: 42, hipW: 8, shoulderX: 11, thick: 30, neckX: 2,
  legR: [7.5, 6.2], armR: [6.2, 5.4], legFill: TD.black, armFill: TD.suit, armFill2: TD.suit, handFill: TD.glove,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 5, y - 4, 11.5, 6, 0, TD.suit); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 7, TD.glove); },
  tweak(p, a, pose) { if (a && a.variant === 'hypnotised') { // sleepwalker: arms out, head drooped, slow shuffle
      if (pose === 'idle' || pose === 'enter') { p.armF = [1.45, -0.1]; p.armB = [1.35, -0.1]; p.head = 0.2; p.lean = 0.08; }
      if (pose === 'walk') { p.armF = [1.45, -0.1]; p.armB = [1.35, -0.1]; p.head = 0.18; } } },
  back(ctx, env) { catTail(ctx, env, { y: env.hipY + 2, seg: 13, r: 4.6, fur: TD.fur, ring: TD.stripe, tip: TD.stripe }); },
  torso(ctx, env) {
    const { hipY, shY } = env, cy = (hipY + shY) / 2;
    shape(ctx, (c) => { c.moveTo(-15, shY + 2); c.quadraticCurveTo(0, shY - 5, 15, shY + 2); c.lineTo(13, hipY + 4); c.lineTo(-13, hipY + 4); c.closePath(); }, TD.suit);
    poly(ctx, [[-14, hipY - 6], [14, hipY - 6], [13, hipY + 4], [-13, hipY + 4]], TD.black, { noStroke: true });
    line(ctx, [-14, hipY - 6, 14, hipY - 6], 3, INK);
    // original glowing ring emblem
    circle(ctx, 4, cy - 2, 8.5, TD.black, { line: 2 }); arc(ctx, 4, cy - 2, 5.4, 0, Math.PI * 2, 3, TD.ring);
    circle(ctx, 4, cy - 2, 2, '#fff', { noStroke: true });
    // black collar/shoulder stripes
    poly(ctx, [[-15, shY + 2], [-9, shY], [-9, shY + 10], [-15, shY + 10]], TD.black, { noStroke: true });
  },
  head(ctx, env) {
    ctx.save(); ctx.translate(3, env.shY - 19);
    catHead(ctx, env, { fur: TD.fur, stripe: TD.stripe, cream: TD.cream, eye: TD.eye, rx: 20, ry: 18, mask: true, hypno: true });
    // domino mask over the eyes (drawn on top of the whites for hero look, but under spiral eyes)
    if (env.variant !== 'hypnotised') { shape(ctx, (c) => { c.moveTo(-1, -9.5); c.quadraticCurveTo(10, -12.5, 24, -7.5); c.lineTo(24, 3.5); c.quadraticCurveTo(12, 4.5, -1, 2); c.closePath(); }, TD.mask, { alpha: 0.78, line: 1.6 }); eyes(ctx, env.e, { x1: 5, x2: 17, y: -3, r: 4.6, brows: false }); }
    else ctx.globalAlpha = 1;
    ctx.restore();
  },
};
export const tripper = { id: 'tripper-dipper', name: 'Tripper Dipper', height: 138, width: 54, palette: TD, draw: safeDraw((ctx, a) => drawBiped(ctx, a, tripperRig)) };

// ---------------------------------------------------------------- Lady Melanie
export const MELANIE = { hair: '#c9cdd2', skin: '#efc3a0', cardi: '#4a7fc4', blouse: '#fbeee6', pants: '#c8b48a', shoe: '#8a6a4a', cup: '#f5f1e8' };
const ML = MELANIE;
const melRig = {
  legSeg: 33, armSeg: 22, torsoH: 46, hipW: 8, shoulderX: 11, thick: 30,
  legR: [7.5, 6.2], armR: [6.4, 5.4], legFill: ML.pants, legBack: shade(ML.pants, -0.15), armFill: ML.cardi, armFill2: ML.cardi, handFill: ML.skin,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 5, y - 4, 11.5, 6, 0, ML.shoe); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 5.6, ML.skin); },
  back(ctx, env) { const { shY } = env; for (const [x, y, r] of [[-16, shY - 22, 9], [-18, shY - 12, 8], [-12, shY - 32, 8], [-15, shY - 2, 7]]) circle(ctx, x, y, r, ML.hair); },
  torso(ctx, env) {
    const { hipY, shY } = env;
    shape(ctx, (c) => { c.moveTo(-15, shY + 2); c.quadraticCurveTo(0, shY - 6, 15, shY + 2); c.lineTo(17, hipY + 12); c.lineTo(-17, hipY + 12); c.closePath(); }, ML.cardi);
    poly(ctx, [[-4, shY - 1], [12, shY - 1], [10, hipY + 12], [-1, hipY + 12]], ML.blouse, { line: 2 });
    for (const [x, y] of [[0, shY + 10], [6, shY + 18], [2, shY + 28], [8, shY + 33]]) { circle(ctx, x, y, 2.1, '#e58aa3', { noStroke: true }); circle(ctx, x, y, 0.8, '#f7d34a', { noStroke: true }); }
    for (const y of [shY + 8, shY + 22, shY + 36]) circle(ctx, -4, y, 1.7, '#f4efe8', { line: 1.2 });
  },
  head(ctx, env) {
    const { e, t, shY } = env; ctx.save(); ctx.translate(2, shY - 22);
    ellipse(ctx, -2, 18, 6, 7, 0, shade(ML.skin, -0.1));
    // curly hair mass behind and on top
    for (const [x, y, r] of [[-12, -4, 9], [-8, -15, 9], [3, -19, 9], [13, -14, 8], [-14, 7, 7]]) circle(ctx, x, y, r, ML.hair);
    ellipse(ctx, 0, 0, 17, 19, 0, ML.skin); circle(ctx, 18, 3, 3.2, ML.skin);
    for (const [x, y, r] of [[-4, -17, 6], [6, -18, 6], [13, -13, 5.5], [-12, -9, 6]]) circle(ctx, x, y, r, ML.hair);
    // glasses + eyes
    for (const x of [0, 10.5]) ellipse(ctx, x + 5, -3, 5.6, 5.4, 0, 'rgba(225,240,248,0.85)', { line: 2.2 });
    line(ctx, [10.6, -3, 9.8, -3], 2); line(ctx, [-0.5, -4, -14, -6], 2);
    eyes(ctx, e, { x1: 5.5, x2: 15.5, y: -3, r: 2.4, brows: true, browCol: '#8a8f96', brow: 4 });
    ellipse(ctx, 6, 9, 3.5, 2, 0, '#f0a0a0', { noStroke: true, alpha: 0.7 });
    const m = e.mouth;
    if (m === 'shout' || m === 'o' || m === 'open') ellipse(ctx, 12, 13, m === 'o' ? 3 : 4.5, 3.6, 0, '#a03040');
    else { ctx.beginPath(); ctx.moveTo(7, 12); ctx.quadraticCurveTo(12, m === 'flat' ? 13 : 17, 18, 11.5); ctx.lineWidth = 2; ctx.strokeStyle = '#a03040'; ctx.stroke(); }
    // paper cup perched on top, wobbling
    ctx.save(); ctx.translate(-1, -28); ctx.rotate(0.12 * osc(t, 0.7) + env.p.head * -1);
    poly(ctx, [[-9, -13], [9, -13], [6.5, 2], [-6.5, 2]], ML.cup, { line: 2.4 }); rrect(ctx, -9.6, -15.5, 19.2, 4, 1.8, '#fff', { line: 2.2 });
    poly(ctx, [[-8, -7], [8, -7], [7.2, -2], [-7.2, -2]], '#d2432f', { noStroke: true });
    ctx.restore(); ctx.restore();
  },
};
export const melanie = { id: 'lady-melanie', name: 'Lady Melanie', height: 150, width: 54, palette: ML, draw: safeDraw((ctx, a) => drawBiped(ctx, a, melRig)) };

// ---------------------------------------------------------------- Detective Sam Wilner
export const SAM = { jacket: '#4b4a3c', jacketSh: '#38372b', scarf: '#9aa0a6', jeans: '#3f5f8f', skin: '#d9a07a', hair: '#2d2018', boot: '#3a2a20', badge: '#e4c04a' };
const SM = SAM;
const samRig = {
  legSeg: 39, armSeg: 27, torsoH: 52, hipW: 8.5, shoulderX: 12, thick: 32,
  legR: [8.5, 7], armR: [7.6, 6.4], legFill: SM.jeans, legBack: shade(SM.jeans, -0.18), armFill: SM.jacket, armFill2: SM.jacket, handFill: SM.skin,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 6, y - 5, 13, 7, 0, SM.boot); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 6, SM.skin); },
  back(ctx, env) { const { t, shY } = env, w = osc(t, 1.1) * 2 + Math.abs(env.p.legF[0] - env.p.legB[0]) * 9; poly(ctx, [[-8, shY + 2], [-14 - w, shY + 6], [-22 - w * 1.4, shY + 24 + w], [-12, shY + 14]], shade(SM.scarf, -0.2)); },
  torso(ctx, env) {
    const { hipY, shY } = env;
    shape(ctx, (c) => { c.moveTo(-18, shY); c.quadraticCurveTo(0, shY - 8, 18, shY); c.lineTo(20, hipY + 18); c.lineTo(-20, hipY + 18); c.closePath(); }, SM.jacket);
    line(ctx, [4, shY + 2, 4, hipY + 18], 2.2); poly(ctx, [[-2, shY - 1], [3, shY + 12], [8, shY - 1]], SM.jacketSh, { line: 2 });
    for (const y of [shY + 16, shY + 30]) circle(ctx, 7, y, 1.8, '#c8c2a8', { line: 1.2 });
    rrect(ctx, -14, hipY - 2, 11, 12, 2, SM.jacketSh, { line: 2 });
    // badge patch on the chest
    shape(ctx, (c) => { c.moveTo(-14, shY + 12); c.lineTo(-5, shY + 12); c.lineTo(-5, shY + 20); c.lineTo(-9.5, shY + 25); c.lineTo(-14, shY + 20); c.closePath(); }, SM.badge, { line: 2 }); circle(ctx, -9.5, shY + 17, 2, SM.jacket, { noStroke: true });
    // scarf
    shape(ctx, (c) => { c.moveTo(-14, shY - 2); c.quadraticCurveTo(0, shY - 8, 14, shY - 2); c.lineTo(15, shY + 6); c.quadraticCurveTo(0, shY + 12, -15, shY + 6); c.closePath(); }, SM.scarf);
    poly(ctx, [[8, shY + 5], [16, shY + 8], [14, shY + 26], [7, shY + 24]], SM.scarf, { line: 2 });
  },
  head(ctx, env) {
    const { e, shY } = env; ctx.save(); ctx.translate(2, shY - 24);
    ellipse(ctx, -2, 18, 7, 8, 0, shade(SM.skin, -0.12)); ellipse(ctx, -16, 3, 4, 5.5, 0, SM.skin);
    ellipse(ctx, 0, 0, 18.5, 21, 0, SM.skin); circle(ctx, 19.5, 4, 3.4, SM.skin);
    shape(ctx, (c) => { c.ellipse(-1, -3, 19.5, 19, 0, Math.PI, Math.PI * 2); c.quadraticCurveTo(14, -9, 6, -13); c.quadraticCurveTo(-6, -11, -14, -4); c.lineTo(-19, -3); }, SM.hair);
    // stubble
    ctx.fillStyle = 'rgba(40,28,20,0.55)'; for (const [x, y] of [[6, 12], [10, 15], [14, 13], [2, 16], [0, 11], [-5, 14], [17, 11], [9, 19]]) ctx.fillRect(x, y, 1.6, 1.6);
    eyes(ctx, e, { x1: 4.5, x2: 15, y: -3, r: 3.2, brows: true, browCol: SM.hair, brow: 3 });
    line(ctx, [4, -12, -1, -12.5], 0.01);
    const m = e.mouth;
    if (m === 'shout' || m === 'o' || m === 'open') ellipse(ctx, 12, 15, m === 'o' ? 3 : 5.5, 4.5, 0, '#7a1f2b');
    else if (m === 'grit') rrect(ctx, 6, 12, 12, 5, 2, '#fff', { line: 2 });
    else { ctx.beginPath(); ctx.moveTo(6, 15); ctx.lineTo(13, 15.5); ctx.quadraticCurveTo(18, 15, m === 'smile' || m === 'smirk' ? 19 : 18, m === 'smile' || m === 'smirk' ? 12.5 : 14.5); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  },
};
export const sam = { id: 'sam-wilner', name: 'Detective Sam Wilner', height: 172, width: 58, palette: SM, draw: safeDraw((ctx, a) => drawBiped(ctx, a, samRig)) };

// ---------------------------------------------------------------- Dumb Bunny
export const BUNNY = { body: '#f4e7c8', shade: '#dcc9a0', ear: '#f2a3b6', paint: '#c2283a', nose: '#e0607a' };
const DB = BUNNY;
const bunnyRig = {
  legSeg: 16, armSeg: 14, torsoH: 34, hipW: 9, shoulderX: 12, thick: 40, neckX: 2,
  legR: [8.5, 7.5], armR: [6.4, 5.6], legFill: DB.body, legBack: DB.shade, armFill: DB.body, armFill2: DB.body, handFill: DB.body,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 5, y - 4, 11, 6.5, 0, DB.body); ellipse(ctx, x + 6, y - 3, 5, 3, 0, DB.ear, { noStroke: true }); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 6.2, DB.body); },
  back(ctx, env) { circle(ctx, -20, env.hipY - 2 + osc(env.t, 1.2) * 1.5, 8, '#fff'); },
  torso(ctx, env) {
    const { hipY, shY } = env, cy = (hipY + shY) / 2;
    ellipse(ctx, 0, cy + 2, 21, 23, 0, DB.body);
    ellipse(ctx, 3, cy + 6, 12, 14, 0, shade(DB.body, 0.2), { noStroke: true });
    // stitched seam down the plush tummy
    ctx.setLineDash([3, 3]); line(ctx, [3, cy - 8, 3, cy + 18], 1.4, '#8a7a5a'); ctx.setLineDash([]);
    // little bow tie
    poly(ctx, [[-1, shY + 1], [-9, shY - 3], [-9, shY + 6]], DB.paint, { line: 2 }); poly(ctx, [[-1, shY + 1], [7, shY - 3], [7, shY + 6]], DB.paint, { line: 2 }); circle(ctx, -1, shY + 1, 2.4, '#8f1a2a');
  },
  head(ctx, env) {
    const { e, t, shY } = env, fl = osc(t, 0.9) * 0.1; ctx.save(); ctx.translate(3, shY - 22);
    // long floppy ears with pink insides, flopping with movement
    for (const [x, d] of [[-8, 0], [6, 1]]) { ctx.save(); ctx.translate(x, -14); ctx.rotate(-0.15 - fl * (d ? -1 : 1) - env.p.lean * 1.2 - (env.pose === 'jump' ? 0.5 : 0)); ellipse(ctx, 0, -17, 7.5, 20, 0, DB.body); ellipse(ctx, 0, -17, 3.8, 15, 0, DB.ear, { noStroke: true }); ctx.restore(); }
    ellipse(ctx, 0, 0, 23, 20, 0, DB.body);
    // painted rubber face: cross-eyed
    const o = { x1: 5, x2: 17, y: -3, r: 6, cross: true, brows: false };
    eyes(ctx, e, o);
    circle(ctx, 22, 5, 3.2, DB.nose, { line: 2 });
    circle(ctx, -1, 7, 3.6, '#f3a1b0', { noStroke: true, alpha: 0.7 }); circle(ctx, 13, 9, 3, '#f3a1b0', { noStroke: true, alpha: 0.6 });
    const m = e.mouth;
    if (m === 'shout' || m === 'o' || m === 'open') { ellipse(ctx, 15, 13, m === 'o' ? 3.5 : 6, 5, 0, '#7a1f2b'); rrect(ctx, 13, 8.5, 5, 4, 1, '#fff', { line: 1.4 }); }
    else { ctx.beginPath(); ctx.moveTo(8, 12); ctx.quadraticCurveTo(15, 18, 23, 11); ctx.lineWidth = 2.4; ctx.strokeStyle = DB.paint; ctx.stroke(); rrect(ctx, 14.5, 13, 5, 5, 1, '#fff', { line: 1.6 }); }
    ctx.restore();
  },
};
export const bunny = { id: 'dumb-bunny', name: 'Dumb Bunny', height: 112, width: 52, palette: DB, draw: safeDraw((ctx, a) => drawBiped(ctx, a, bunnyRig)) };
