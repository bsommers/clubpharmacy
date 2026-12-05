// Ned the Pharmacist: shoulder-length light-brown hair, full beard, white short-sleeve zip coat over a lavender shirt, grey jeans, brown boots, clip-on badge reading "Ned".
import { poly, shape, rrect, ellipse, circle, shade, INK, osc } from '../../vec.js';
import { drawBiped, safeDraw } from './rig.js';

export const NED_PAL = { coat: '#f6f6f4', shirt: '#c4b6e2', tie: '#9a8cc4', hair: '#a97c50', beard: '#7b4f2c', skin: '#f2c8a4', pants: '#4a4d54', shoe: '#6b4426', bottle: '#f08a1c', strap: '#6b4a2a' };
const P = NED_PAL, COAT_SH = shade(P.coat, -0.14), SKIN_SH = shade(P.skin, -0.14);

function eyeLine(ctx, x, y, w) { ctx.beginPath(); ctx.moveTo(x - w, y - w); ctx.lineTo(x + w, y + w); ctx.moveTo(x + w, y - w); ctx.lineTo(x - w, y + w); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }

function head(ctx, env) {
  const { e, t, shY } = env, cy = shY - 24;
  ctx.save(); ctx.translate(0, cy);
  // long hair behind head (falls to the shoulders), neck, ear
  shape(ctx, (c) => { c.moveTo(-6, -18); c.quadraticCurveTo(-26, -16, -25, 6); c.lineTo(-26, 26); c.lineTo(-8, 28); c.lineTo(2, 12); c.closePath(); }, shade(P.hair, -0.18));
  ellipse(ctx, -2, 18, 7, 8, 0, SKIN_SH);
  ellipse(ctx, 0, 0, 19, 21, 0, P.skin);
  circle(ctx, 20, 4, 3.4, P.skin); // nose
  ellipse(ctx, -14, 3, 3.6, 5, 0, SKIN_SH);
  // hair on top, parted in the middle, with a side lock framing the face
  shape(ctx, (c) => { c.ellipse(-1, -3, 20.5, 19, 0, Math.PI, Math.PI * 2); c.quadraticCurveTo(16, -10, 13, 2); c.quadraticCurveTo(6, -14, 1, -17); c.quadraticCurveTo(-8, -12, -13, -2); c.lineTo(-20, 10); c.lineTo(-21, -3); }, P.hair);
  const w = osc(t, 0.9) * 1.2;
  ctx.beginPath(); ctx.moveTo(1, -21); ctx.quadraticCurveTo(2 + w, -14, 1, -12); ctx.lineWidth = 1.6; ctx.strokeStyle = shade(P.hair, -0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -17); ctx.quadraticCurveTo(-14, -10, -17, 8); ctx.lineWidth = 1.4; ctx.stroke();
  // full beard
  shape(ctx, (c) => { c.moveTo(-9, 4); c.quadraticCurveTo(-10, 26, 8, 30); c.quadraticCurveTo(22, 28, 22, 6); c.quadraticCurveTo(20, 8, 17, 8); c.lineTo(6, 8); c.quadraticCurveTo(-2, 8, -9, 4); }, P.beard);
  ellipse(ctx, 12, 11, 7, 2.2, 0, shade(P.beard, -0.2));
  // eyes
  const ey = -3.5;
  for (const x of [5, 15.5]) {
    if (e.eyes === 'open') { circle(ctx, x, ey, e.wide ? 3 : 2.2, '#fff', { line: 0.01, noStroke: true }); circle(ctx, x + 1.2, ey, e.wide ? 1.4 : 1.7, INK, { noStroke: true }); }
    else if (e.eyes === 'shut' || e.eyes === 'squint') { ctx.beginPath(); ctx.moveTo(x - 3, ey); ctx.lineTo(x + 3, ey + (e.eyes === 'squint' ? 1 : 0)); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    else if (e.eyes === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 2, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    else if (e.eyes === 'x') eyeLine(ctx, x, ey, 2.6);
  }
  // brows
  const k = e.brow * 3;
  ctx.beginPath(); ctx.moveTo(0, -11 - k); ctx.lineTo(9, -10 + k); ctx.moveTo(11, -10 + k); ctx.lineTo(20, -11 - k); ctx.lineWidth = 2.6; ctx.strokeStyle = P.beard; ctx.stroke();
  // mouth sits in the beard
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
  const sw = 2 + 8 * swing + air - p.lean * 22 + 3 * osc(t, 1.3) + (env.pose === 'hurt' ? 8 : 0);
  const hem = hipY + 34;
  for (const [d, col] of [[7, COAT_SH], [0, shade(P.coat, -0.05)]]) {
    const o = sw * (1 + d * 0.03), fl = 3 * osc(t, 1.7, d * 0.2);
    shape(ctx, (c) => { c.moveTo(-14, hipY - 14); c.quadraticCurveTo(-18 - o * 0.5, hipY + 10, -22 - o, hem + fl); c.lineTo(-6 - o * 0.6 + d, hem + 3 - fl); c.quadraticCurveTo(-2, hipY + 18, 2, hipY - 12); }, col);
  }
}

function torso(ctx, env) {
  const { hipY, shY } = env, hemY = hipY + 32;
  // lavender shirt under the open collar
  poly(ctx, [[-4, shY - 6], [14, shY - 6], [12, hipY + 6], [-2, hipY + 6]], P.shirt);
  // white coat: back panel then front panel with zip opening, hem at mid-thigh
  shape(ctx, (c) => { c.moveTo(-17, shY - 2); c.lineTo(-18, hipY); c.lineTo(-21, hemY); c.lineTo(-2, hemY + 2); c.lineTo(0, hipY); c.lineTo(-2, shY + 2); c.lineTo(-8, shY - 4); c.closePath(); }, P.coat);
  shape(ctx, (c) => { c.moveTo(17, shY - 2); c.lineTo(19, hipY); c.lineTo(22, hemY - 2); c.lineTo(3, hemY + 3); c.lineTo(3, hipY); c.lineTo(5, shY + 2); c.lineTo(9, shY - 4); c.closePath(); }, P.coat);
  // short sleeve caps
  shape(ctx, (c) => { c.moveTo(-17, shY - 3); c.lineTo(-19, shY + 14); c.lineTo(-5, shY + 15); c.lineTo(-4, shY - 1); c.closePath(); }, P.coat);
  shape(ctx, (c) => { c.moveTo(17, shY - 3); c.lineTo(20, shY + 14); c.lineTo(5, shY + 15); c.lineTo(4, shY - 1); c.closePath(); }, P.coat);
  // notched lapels + collar
  poly(ctx, [[-4, shY - 6], [-1, shY + 3], [1, shY + 20], [-7, shY + 8], [-7, shY - 2]], COAT_SH);
  poly(ctx, [[9, shY - 6], [6, shY + 3], [4, shY + 20], [13, shY + 8], [13, shY - 2]], COAT_SH);
  poly(ctx, [[-6, shY - 7], [3, shY - 1], [-2, shY + 1], [-9, shY - 1]], P.coat, { line: 1.8 });
  poly(ctx, [[12, shY - 7], [4, shY - 1], [8, shY + 1], [14, shY - 1]], P.coat, { line: 1.8 });
  // shirt buttons
  for (const y of [shY + 6, shY + 13]) circle(ctx, 2.5, y, 0.9, '#f4efe4', { noStroke: true });
  // zip
  ctx.beginPath(); ctx.moveTo(2.5, shY + 20); ctx.lineTo(3, hemY + 1); ctx.lineWidth = 1.6; ctx.strokeStyle = '#b8bcc4'; ctx.stroke();
  rrect(ctx, 1.6, shY + 19, 2.8, 4, 1, '#8c929c', { noStroke: true });
  // chest pocket (his left, far side), lower patch pockets
  rrect(ctx, 8, shY + 8, 8, 9, 1.4, COAT_SH, { line: 1.6 });
  rrect(ctx, -15, hipY + 4, 10, 13, 2, COAT_SH, { line: 1.8 });
  rrect(ctx, 8, hipY + 4, 10, 13, 2, COAT_SH, { line: 1.8 });
  // clip-on name badge, his right chest: blue band, white body, green strip, no text
  // flush on the coat (about 2x the old area): white body, thin blue top band, bold "Ned" filling the white
  ctx.beginPath(); ctx.moveTo(-8, shY + 6); ctx.lineTo(-8, shY + 11); ctx.lineWidth = 1.8; ctx.strokeStyle = '#8c929c'; ctx.stroke();
  rrect(ctx, -17.5, shY + 11, 21, 14, 1, '#fff', { line: 1.4 });
  ctx.fillStyle = '#2a64b8'; ctx.fillRect(-16.8, shY + 11.7, 19.6, 2.2);
  ctx.save(); ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
  ctx.fillText('Ned', -7, shY + 19.6, 18.6); ctx.restore();
  // waist shadow
  ctx.beginPath(); ctx.moveTo(-19, hipY + 3); ctx.lineTo(21, hipY + 3); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.stroke();
}

const NED = {
  legSeg: 39, armSeg: 27, torsoH: 52, hipW: 8, shoulderX: 11, thick: 30,
  legR: [8.5, 7], armR: [7.6, 6.2], legFill: P.pants, legBack: shade(P.pants, -0.18), armFill: P.coat, armFill2: P.shirt, handFill: P.skin,
  shoe: (ctx, x, y) => { shape(ctx, (c) => { c.moveTo(x - 6, y - 12); c.lineTo(x - 6, y); c.lineTo(x + 19, y); c.quadraticCurveTo(x + 21, y - 6, x + 12, y - 8); c.lineTo(x + 6, y - 12); c.closePath(); }, P.shoe); rrect(ctx, x - 7, y - 3, 27, 4, 1.5, '#2c2118', { line: 1.4 }); ctx.beginPath(); ctx.moveTo(x + 5, y - 9); ctx.lineTo(x + 9, y - 6); ctx.moveTo(x + 8, y - 11); ctx.lineTo(x + 12, y - 8); ctx.lineWidth = 1.2; ctx.strokeStyle = '#d9c7a8'; ctx.stroke(); },
  hand: (ctx, x, y) => { circle(ctx, x, y, 6.2, P.skin); },
  back, torso, head,
};

export const ned = {
  id: 'ned', name: 'Ned the Pharmacist', height: 172, width: 60, palette: P,
  draw: safeDraw((ctx, a) => drawBiped(ctx, a, NED)),
};
