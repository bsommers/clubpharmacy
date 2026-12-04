// Ned the Pharmacist: the star. Lab-coat with swinging tails, glinting glasses, pill-bottle bandolier.
import { poly, shape, rrect, ellipse, circle, shade, INK, osc } from '../../vec.js';
import { drawBiped, safeDraw } from './rig.js';

export const NED_PAL = { coat: '#f4f4f0', shirt: '#2a9d8f', tie: '#7a1f2b', hair: '#5a3b22', skin: '#e9b48a', pants: '#24385e', shoe: '#fafafa', bottle: '#f08a1c', strap: '#6b4a2a' };
const P = NED_PAL, COAT_SH = shade(P.coat, -0.14), SKIN_SH = shade(P.skin, -0.14);

function eyeLine(ctx, x, y, w) { ctx.beginPath(); ctx.moveTo(x - w, y - w); ctx.lineTo(x + w, y + w); ctx.moveTo(x + w, y - w); ctx.lineTo(x - w, y + w); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }

function head(ctx, env) {
  const { e, t, shY } = env, cy = shY - 24;
  ctx.save(); ctx.translate(0, cy);
  // neck + ear
  ellipse(ctx, -2, 18, 7, 8, 0, SKIN_SH);
  ellipse(ctx, -17, 2, 4.5, 6, 0, P.skin);
  // hair back + face
  ellipse(ctx, 0, 0, 19, 21, 0, P.skin);
  circle(ctx, 20, 4, 3.6, P.skin); // nose
  // hair cap with a hairline sweep and a cowlick
  shape(ctx, (c) => { c.ellipse(-1, -3, 20, 19, 0, Math.PI, Math.PI * 2); c.quadraticCurveTo(14, -12, 8, -10); c.quadraticCurveTo(-4, -16, -14, -6); c.lineTo(-20, -3); }, P.hair);
  const w = osc(t, 0.9) * 2;
  poly(ctx, [[-4, -20], [1 + w, -33], [7, -19]], P.hair);
  // glasses
  const lx = [-1, 10.5];
  for (const x of lx) rrect(ctx, x, -9, 11.5, 10.5, 3, 'rgba(225,242,248,0.9)', { line: 2.6 });
  ctx.beginPath(); ctx.moveTo(10.5, -5); ctx.lineTo(11.5, -5); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -5); ctx.lineTo(-17, -6); ctx.stroke();
  // eyes
  const ey = -3.5;
  for (const x of [4.5, 16]) {
    if (e.eyes === 'open') { circle(ctx, x, ey, e.wide ? 3 : 2.2, '#fff', { line: 0.01, noStroke: true }); circle(ctx, x + 1.2, ey, e.wide ? 1.4 : 1.7, INK, { noStroke: true }); }
    else if (e.eyes === 'shut' || e.eyes === 'squint') { ctx.beginPath(); ctx.moveTo(x - 3, ey); ctx.lineTo(x + 3, ey + (e.eyes === 'squint' ? 1 : 0)); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    else if (e.eyes === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 2, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    else if (e.eyes === 'x') eyeLine(ctx, x, ey, 2.6);
  }
  // glint: a white streak sweeping across the lenses, stronger when angry
  const g = ((t * 0.55) % 1), big = e.brow > 0.5;
  if (g < 0.3 || big) {
    const gx = big ? 2 + 4 * Math.abs(osc(t, 2)) : -1 + g * 70;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (const x of lx) { const px = x + 2 + ((gx + 40) % 8); ctx.beginPath(); ctx.moveTo(px, -8); ctx.lineTo(px + 2.4, -8); ctx.lineTo(px - 2, 0); ctx.lineTo(px - 4.4, 0); ctx.fill(); }
  }
  // brows
  const k = e.brow * 3;
  ctx.beginPath(); ctx.moveTo(-1, -15 - k); ctx.lineTo(9, -14 + k); ctx.moveTo(11, -14 + k); ctx.lineTo(21, -15 - k); ctx.lineWidth = 3.2; ctx.strokeStyle = P.hair; ctx.stroke();
  // moustache + mouth
  poly(ctx, [[4, 9.5], [12, 7.5], [20, 9.5], [16, 13], [10, 11], [5, 13]], '#4a2f1a');
  const m = e.mouth;
  if (m === 'shout' || m === 'o' || m === 'open') { ellipse(ctx, 12, 18, m === 'o' ? 3.5 : 6, m === 'o' ? 4.5 : 5, 0, '#7a1f2b'); if (m === 'shout') rrect(ctx, 7, 14, 10, 3, 1, '#fff', { noStroke: true }); }
  else if (m === 'grit') { rrect(ctx, 6, 14, 12, 5, 2, '#fff', { line: 2 }); ctx.beginPath(); ctx.moveTo(12, 14); ctx.lineTo(12, 19); ctx.lineWidth = 1; ctx.stroke(); }
  else { ctx.beginPath(); if (m === 'smile') { ctx.moveTo(6, 16); ctx.quadraticCurveTo(12, 21, 19, 15); } else if (m === 'smirk') { ctx.moveTo(6, 17); ctx.quadraticCurveTo(14, 18, 20, 13); } else { ctx.moveTo(7, 17); ctx.lineTo(18, 16.5); } ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  if (env.pose === 'hurt' || env.pose === 'getup') { ellipse(ctx, -9, -20, 2.4, 4, 0.4, '#8fd3f4'); }
  ctx.restore();
}

function back(ctx, env) {
  // coat tails: two panels behind the legs, flapping with motion
  const { p, t, hipY } = env;
  const swing = Math.abs(p.legF[0] - p.legB[0]);
  const air = env.pose === 'jump' || env.pose === 'jumpAttack' ? 14 : 0;
  const sw = 3 + 15 * swing + air - p.lean * 22 + 3 * osc(t, 1.3) + (env.pose === 'hurt' ? 8 : 0);
  const hem = hipY + 50;
  for (const [d, col] of [[7, COAT_SH], [0, shade(P.coat, -0.05)]]) {
    const o = sw * (1 + d * 0.03), fl = 3 * osc(t, 1.7, d * 0.2);
    shape(ctx, (c) => { c.moveTo(-14, hipY - 14); c.quadraticCurveTo(-18 - o * 0.5, hipY + 10, -22 - o, hem + fl); c.lineTo(-6 - o * 0.6 + d, hem + 3 - fl); c.quadraticCurveTo(-2, hipY + 18, 2, hipY - 12); }, col);
  }
}

function torso(ctx, env) {
  const { hipY, shY, p, e } = env, hemY = hipY + 48;
  // teal shirt + tie under the open coat
  poly(ctx, [[-14, shY], [14, shY], [12, hipY + 6], [-12, hipY + 6]], P.shirt);
  // coat body with front opening
  shape(ctx, (c) => { c.moveTo(-17, shY - 2); c.lineTo(-18, hipY); c.lineTo(-21, hemY); c.lineTo(-2, hemY + 2); c.lineTo(3, hipY + 8); c.lineTo(-1, shY + 4); c.lineTo(-8, shY - 4); c.closePath(); }, P.coat);
  shape(ctx, (c) => { c.moveTo(17, shY - 2); c.lineTo(19, hipY); c.lineTo(23, hemY - 2); c.lineTo(4, hemY + 3); c.lineTo(7, hipY + 8); c.lineTo(8, shY + 6); c.lineTo(10, shY - 4); c.closePath(); }, P.coat);
  // lapels and collar
  poly(ctx, [[-8, shY - 4], [-1, shY + 4], [2, shY + 18], [-6, shY + 10]], COAT_SH);
  poly(ctx, [[10, shY - 4], [8, shY + 6], [5, shY + 18], [14, shY + 8]], COAT_SH);
  poly(ctx, [[-4, shY - 6], [4, shY + 1], [-1, shY + 2]], '#fff', { line: 2 });
  poly(ctx, [[9, shY - 6], [3, shY + 1], [7, shY + 3]], '#fff', { line: 2 });
  // tie
  poly(ctx, [[2, shY + 1], [6, shY + 1], [7.5, shY + 24], [4, shY + 29], [1, shY + 24]], P.tie, { line: 2 });
  // name tag
  rrect(ctx, 9, shY + 18, 10, 6, 1, '#fff', { line: 1.6 }); ctx.fillStyle = '#2a64b8'; ctx.fillRect(9.8, shY + 18.8, 8.4, 1.6); ctx.fillStyle = INK; ctx.fillRect(11, shY + 21.6, 6, 1);
  // pockets
  rrect(ctx, -15, hipY - 4, 9, 11, 2, COAT_SH, { line: 2 });
  // pill-bottle bandolier: strap from left shoulder to right hip with bottles
  const x1 = -14, y1 = shY + 2, x2 = 16, y2 = hipY + 12, ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 3.4; ctx.strokeStyle = P.strap; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const f = (i + 0.7) / 5.4, x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2 + 0.15 * osc(env.t, 1.1, i * 0.3) * (env.pose === 'walk' ? 1 : 0.3));
    rrect(ctx, -3.6, -2, 7.2, 10.5, 1.6, P.bottle, { line: 1.8 });
    ctx.fillStyle = '#fff'; ctx.fillRect(-4, -4.4, 8, 3); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(-4, -4.4, 8, 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(-2.4, 2, 4.8, 3.6);
    ctx.restore();
  }
  // belt-ish waist shadow
  ctx.beginPath(); ctx.moveTo(-19, hipY + 3); ctx.lineTo(21, hipY + 3); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
}

const NED = {
  legSeg: 39, armSeg: 27, torsoH: 52, hipW: 8, shoulderX: 11, thick: 30,
  legR: [8.5, 7], armR: [7.6, 6.2], legFill: P.pants, legBack: shade(P.pants, -0.18), armFill: P.coat, armFill2: P.coat, handFill: P.skin,
  shoe: (ctx, x, y) => { ellipse(ctx, x + 6, y - 4, 13, 6.5, 0, P.shoe); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 18, y); ctx.lineWidth = 2; ctx.strokeStyle = '#9aa'; ctx.stroke(); },
  hand: (ctx, x, y, side) => { circle(ctx, x, y, 6.2, P.skin); if (side === 'F') { ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 4, y - 2); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); } },
  back, torso, head,
};

export const ned = {
  id: 'ned', name: 'Ned the Pharmacist', height: 172, width: 60, palette: P,
  draw: safeDraw((ctx, a) => drawBiped(ctx, a, NED)),
};
