// Cujo and Kujo: caped mastiffs. Quadruped with its own gait but the shared pose names.
// walk = trot, attack = lunge/bite, special = bark shockwave.
import { poly, shape, rrect, ellipse, circle, limb, chain, shade, INK, osc, ease, clamp } from '../../vec.js';
import { safeDraw } from './rig.js';

const line = (ctx, pts, w = 2, col = INK) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); };

export const CUJO = { fur: '#c89a63', dark: '#8a6238', muzzle: '#3b2a1c', belly: '#e6c796', cape: '#d8312b', capeIn: '#8f1d1a', collar: '#6b4326', eye: '#2a1a10', spikes: false };
export const KUJO = { fur: '#6a4a30', dark: '#2b1d14', muzzle: '#1c1410', belly: '#8a6a4c', cape: '#1c1c22', capeIn: '#b3202a', collar: '#2a2a2e', eye: '#ff3030', spikes: true };

function params(pose, ph, t) {
  const q = { dx: 0, hx: 0, hy: 0, jaw: 0.1, lift: 0, rot: 0, rear: 0, front: 0, trot: 0, tail: 0.5, ring: 0, lie: 0, sit: 0, tongue: 0, brow: 0, tuck: 0, spread: 0 };
  switch (pose) {
    case 'walk': q.trot = 1; q.hy = osc(t, 3.6) * 1.5; q.lift = Math.abs(osc(t, 3.6)) * 2.5; q.tail = 1; break;
    case 'attack1': case 'attack2': case 'attack3': {
      const big = pose === 'attack3', k = ph < 0.3 ? -ease(ph / 0.3) : ph < 0.55 ? 1 : 1 - ease((ph - 0.55) / 0.45);
      q.dx = k > 0 ? 18 * k * (big ? 1.4 : 1) : 9 * k; q.hx = k > 0 ? 18 * k : 8 * k; q.hy = k > 0 ? 6 * k : -5 * k; q.jaw = k > 0 ? (ph < 0.45 ? 0.95 * k : 0.1) : 0.15 + 0.4 * -k;
      q.rot = -0.12 * k; q.lift = big ? Math.max(0, k) * 14 : 0; q.rear = k < 0 ? -k : 0; q.front = k > 0 ? k : 0; q.brow = 1; q.tail = 1.4; break; }
    case 'jump': q.tuck = 1; q.hy = -4; q.tail = 1; break;
    case 'jumpAttack': q.tuck = 0.6; q.rot = 0.28; q.hx = 14; q.hy = 8; q.jaw = 0.95; q.dx = 6; q.brow = 1; break;
    case 'hurt': { const k = 1 - ph; q.dx = -10 * k; q.hx = -8 * k; q.hy = -14 * k; q.rot = 0.25 * k; q.jaw = 0.7 * k; q.brow = -1; q.tail = 0.1; q.lift = 2 * k; break; }
    case 'down': case 'ko': q.lie = 1; q.jaw = 0.25; q.tongue = 1; q.brow = -1; break;
    case 'getup': q.lie = 1 - ease(ph); q.brow = -0.5; q.jaw = 0.2; break;
    case 'special': { const k = clamp(ph * 3, 0, 1); q.sit = 0.5 * k; q.rot = 0.18 * k; q.hy = -12 * k; q.hx = -4 * k; q.jaw = 0.5 + 0.5 * Math.abs(osc(t, 6)); q.ring = ph; q.brow = 1; q.tail = 1.5; break; }
    case 'throw': { const k = ph < 0.4 ? -ease(ph / 0.4) : 1 - ease((ph - 0.4) / 0.6) * 0.5; q.hy = -16 * Math.max(0, -k) + 6 * Math.max(0, k); q.hx = 10 * k; q.jaw = k > 0 ? 0.8 : 0.1; q.brow = 1; break; }
    case 'taunt': q.front = -1; q.rear = 0; q.hx = 6; q.hy = 8; q.jaw = 0.4 + 0.5 * Math.abs(osc(t, 4)); q.tail = 2; q.dx = 4; q.brow = 0.5; break; // play-bow bark
    case 'calm': q.sit = 1; q.tongue = 1; q.jaw = 0.55; q.tail = 1.6; q.hy = -4; break;
    default: q.hy = osc(t, 0.7) * 1.2; q.jaw = 0.08; q.tail = 0.7; q.brow = 0.2;
  }
  return q;
}

function dogDraw(ctx, a, C) {
  const pose = a.pose, ph = a.phase ?? 0, t = a.t ?? 0, q = params(pose, ph, t);
  const air = pose === 'jump' || pose === 'jumpAttack';
  ctx.save();
  // lying on its back with paws in the air (down/ko), flipping about the body centre
  if (q.lie > 0) { ctx.translate(0, -44); ctx.rotate(-Math.PI * q.lie * 0.97); ctx.translate(0, 44); }
  const bodyY = -58 - q.lift + (q.sit ? 6 * q.sit : 0);
  ctx.translate(q.dx, 0);
  const rot = q.rot - q.sit * 0.32 + (q.front < 0 ? 0.3 : 0);
  ctx.save(); ctx.translate(0, bodyY); ctx.rotate(rot);

  // ---------- tail (wags) 
  const wag = osc(t, 1.6 * q.tail) * 0.5 * (q.tail > 0 ? 1 : 0);
  limb(ctx, -44, -6, -64, -22 - 8 * wag + (q.tail > 1 ? -8 : 0), 7, 3.5, C.fur);
  ctx.restore();

  // ---------- legs (drawn about the un-rotated frame so paws stay planted)
  const legs = [['b', -34, 0], ['f', 30, 0]];
  const swing = (off) => (q.trot ? 0.7 * Math.sin((t * 2.2 + off) * Math.PI * 2) : 0);
  const spec = [
    { x: -36, off: 0.5, back: true, far: true }, { x: 22, off: 0, back: false, far: true },
    { x: -26, off: 0, back: true, far: false }, { x: 34, off: 0.5, back: false, far: false },
  ];
  const drawLeg = (L) => {
    let a1 = swing(L.off), a2 = -Math.max(0, -a1) * 0.9 - 0.05;
    if (q.tuck) { a1 = L.back ? -0.6 * q.tuck : 0.9 * q.tuck; a2 = -1.3 * q.tuck; }
    if (q.sit && L.back) { a1 = 1.2 * q.sit; a2 = -2.2 * q.sit; }
    if (q.sit && !L.back) { a1 = -0.05; a2 = 0; }
    if (q.front < 0 && !L.back) { a1 = 0.2; a2 = 0; }
    if (q.front > 0 && !L.back) { a1 = 0.9 * q.front; a2 = -0.5 * q.front; }
    if (q.rear > 0 && L.back) { a1 = -0.3 * q.rear; a2 = -0.3; }
    if (q.lie) { a1 = (L.back ? -0.4 : 0.5) + 0.3 * osc(t, 1.5, L.x * 0.01); a2 = -0.5; }
    const hipX = L.x, hipY = bodyY + 10 + (q.sit && L.back ? 6 : 0), fill = L.far ? shade(C.fur, -0.22) : C.fur;
    const k = chain(hipX, hipY, a1, 24, a2, 24 - (q.sit && L.back ? 8 : 0));
    limb(ctx, hipX, hipY, k.ex, k.ey, 9, 6.5, fill); limb(ctx, k.ex, k.ey, k.hx, k.hy, 6.5, 6, fill);
    ellipse(ctx, k.hx + 3, k.hy - 1, 8, 5, 0, C.belly);
  };
  drawLeg(spec[0]); drawLeg(spec[1]);

  // ---------- body, cape, head
  ctx.save(); ctx.translate(0, bodyY); ctx.rotate(rot);
  // cape streaming back from the neck
  const fl = osc(t, 1.7) * 4, run = (q.trot ? 8 : 0) + (q.dx > 8 ? 10 : 0);
  // torso
  ellipse(ctx, -2, 0, 50, 27, 0, C.fur);
  ellipse(ctx, 2, 14, 34, 11, 0, C.belly, { noStroke: true });
  for (const [x, y] of [[-26, -18], [-14, -22], [-2, -23]]) line(ctx, [x, y, x + 3, y + 10], 3, C.dark);
  shape(ctx, (c) => { c.moveTo(24, -24); c.quadraticCurveTo(0, -38 - fl * 0.5, -44 - run, -16 + fl); c.lineTo(-62 - run * 1.3, 6 + fl * 1.4); c.quadraticCurveTo(-30, 16 + fl, -6, 8); c.quadraticCurveTo(14, -4, 26, -6); c.closePath(); }, C.cape);
  poly(ctx, [[24, -9], [-6, 8], [-30, 12 + fl * 0.8], [-60 - run * 1.2, 6 + fl * 1.3], [-36, -2], [4, -2]], C.capeIn, { noStroke: true });
  line(ctx, [26, -22, 20, -6], 3, '#d8b040');
  ctx.restore();
  drawLeg(spec[2]); drawLeg(spec[3]);

  // ---------- head with jaw
  ctx.save(); ctx.translate(0, bodyY); ctx.rotate(rot);
  const hx = 44 + q.hx, hy = -18 + q.hy;
  ctx.translate(hx, hy); ctx.rotate(-q.sit * 0.0 + (q.front < 0 ? 0.3 : 0));
  // lower jaw (opens by q.jaw)
  const jr = q.jaw * 0.7;
  ctx.save(); ctx.translate(8, 12); ctx.rotate(jr); poly(ctx, [[0, 0], [22, -1], [26, 8], [4, 10]], C.muzzle); 
  if (q.jaw > 0.35) { poly(ctx, [[6, 0], [24, 0], [24, -3], [6, -3]], '#b3283a', { noStroke: true }); poly(ctx, [[18, 0], [21, -5], [23, 0]], '#fff', { line: 1.2 }); }
  if (q.tongue || q.jaw > 0.45) { ellipse(ctx, 14, 6 + (q.tongue ? 6 : 0), 6, q.tongue ? 9 : 4, 0, '#e8566a', { line: 1.8 }); }
  ctx.restore();
  // skull + upper muzzle
  ellipse(ctx, 0, 0, 25, 22, 0, C.fur);
  shape(ctx, (c) => { c.moveTo(6, -6); c.lineTo(30, -4); c.quadraticCurveTo(36, 2, 30, 11); c.lineTo(6, 12); c.closePath(); }, C.muzzle);
  ellipse(ctx, 5, 0, 17, 10, 0, C.belly, { noStroke: true, alpha: 0 });
  poly(ctx, [[27, -6], [35, -4], [33, 1], [27, 0]], '#111', { line: 1.6 }); // nose
  if (q.jaw > 0.45) poly(ctx, [[22, 12], [24.5, 17], [27, 12]], '#fff', { line: 1.2 }); // fang
  // collar around the neck
  shape(ctx, (c) => { c.ellipse(-12, 8, 9, 17, 0.15, 0, Math.PI * 2); }, C.collar);
  if (C.spikes) for (const y of [-6, 3, 12, 20]) poly(ctx, [[-17, y], [-24, y - 3], [-18, y + 4]], '#d0d0d8', { line: 1.8 });
  else circle(ctx, -9, 20, 3.2, '#d8b040', { line: 1.6 });
  // wrinkly brow + eye
  const bw = q.brow;
  line(ctx, [2, -12 - bw * 2, 16, -9 + bw * 4], 4, C.dark);
  if (pose === 'down' || pose === 'ko') { line(ctx, [8, -5, 14, 1, 8, 1, 14, -5], 2.2); }
  else if (pose === 'hurt') { line(ctx, [7, -3, 15, -1], 3); }
  else { circle(ctx, 11, -4, 5, '#fff', { line: 2 }); circle(ctx, 12.5, -4, q.brow > 0.5 ? 2.6 : 3, C.eye, { noStroke: true }); circle(ctx, 11.5, -5, 1, '#fff', { noStroke: true }); }
  // big floppy ear
  const e = osc(t, 1.1) * 0.08 + (q.trot ? 0.3 : 0) + (pose === 'hurt' ? -0.4 : 0);
  ctx.save(); ctx.translate(-8, -14); ctx.rotate(0.5 + e); ellipse(ctx, 0, 8, 8.5, 15, 0, C.dark); ctx.restore();
  ctx.restore();
  ctx.restore();
  // bark shockwave rings in front of the mouth
  if (pose === 'special' && q.ring > 0.1) {
    const r = q.ring, ox = 82 + q.dx;
    for (let i = 0; i < 3; i++) { const f = clamp(r * 1.4 - i * 0.22, 0, 1); if (f <= 0) continue; ctx.save(); ctx.globalAlpha = 1 - f * 0.7; ctx.lineWidth = 6 - i; ctx.strokeStyle = i % 2 ? '#fff' : '#ffd23f';
      ctx.beginPath(); ctx.arc(ox - 40 + f * 60, -64, 14 + f * 60 + i * 4, -0.9, 0.9); ctx.stroke(); ctx.restore(); }
  }
}

export const cujo = { id: 'cujo', name: 'Cujo', height: 96, width: 150, palette: CUJO, draw: safeDraw((ctx, a) => dogDraw(ctx, a, CUJO)) };
export const kujo = { id: 'kujo', name: 'Kujo', height: 98, width: 150, palette: KUJO, draw: safeDraw((ctx, a) => dogDraw(ctx, a, KUJO)) };
