// Perring Parkway Pete (190 px) + variant 'forklift' (Pete driving a yellow forklift).
import { INK, shade, shape, ellipse, circle, poly, rrect, limb, ease, osc, clamp } from '../../vec.js';
import { biped, tail, eye } from './rig.js';
import { ratHead } from './ratface.js';

const P = { fur: '#3a342f', fur2: '#4a423b', ear: '#a86a68', earIn: '#c98a88', eyes: '#e0262e', teeth: '#f1ead8', armour: '#6b6e6a', armour2: '#3b3d3a', tail: '#e8a0a0', yellow: '#f2c21b' };

function head(ctx, p, m, a) {
  const rage = (a.hp01 ?? 1) < .34;
  ratHead(ctx, m, { r: 25, fur: P.fur2, ear: P.ear, earIn: P.earIn, er: .95, eyeCol: P.eyes, eyeWhite: P.eyes, glow: '#ffe9a0', angry: true, open: m === 'atk' ? 1 : m === 'hurt' ? .6 : rage ? .5 : 0 });
  if (m === 'idle' || m === 'atk' || m === 'grin') { ctx.save(); ctx.globalAlpha = rage ? .5 : .25; circle(ctx, 9, -4, rage ? 15 : 12, '#ff3030', { noStroke: true }); ctx.restore(); }
}
function torsoFx(ctx, pt, p, a, m, lean) {
  const c = pt(.58, 3), s = Math.sin(lean), k = Math.cos(lean);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(lean);
  poly(ctx, [[-16, -26], [18, -24], [20, 6], [-2, 22], [-18, 8]], P.armour);
  poly(ctx, [[-16, -26], [18, -24], [14, -14], [-14, -16]], P.armour2);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(19, -2); ctx.stroke();
  for (const [x, y] of [[-10, -20], [10, -19], [12, 8], [-9, 5]]) circle(ctx, x, y, 2.4, '#c9c9c0', { line: 1.5 });
  rrect(ctx, -6, 0, 10, 9, 2, '#e0b030', { line: 2 });
  ctx.restore();
}
function pTail(ctx, x, y, p, a) { tail(ctx, x, y, 7, 15, 5, P.tail, -1.25, -.2, .28, a.t || 0); }

const PETE = { legs: [34, 34], legR: [9, 7], legCol: P.fur, shoeCol: '#2a2420', hipDx: 9, tor: 64, tw: 19, torCol: P.fur2, hunch: .32, shoulderF: .88,
  armLen: [32, 34], armR: [6.5, 5.5], armCol: P.fur2, handCol: '#8a6d62', thick: 40, headAt: [12, -13], head, tail: pTail, torsoFx };

function forklift(ctx, a) {
  const t = a.t || 0, pose = a.pose, ph = clamp(a.phase || 0, 0, 1);
  const K = ph < .3 ? -ease(ph / .3) * .5 : ph < .55 ? 1 : 1 - ease((ph - .55) / .45);
  const atk = /^attack|^throw|^special/.test(pose), lunge = atk ? 16 * K : 0;
  const lie = pose === 'down' || pose === 'ko' ? 1 : pose === 'getup' ? 1 - ease(ph) : 0;
  const roll = pose === 'walk' ? t * 7 : 0, bounce = pose === 'walk' ? Math.abs(osc(t, 3.6)) * 2.5 : 0;
  const lift = pose === 'attack3' || pose === 'throw' ? 14 + 62 * Math.max(0, K) : pose === 'taunt' ? 14 + 40 * Math.abs(osc(t, 1.5)) : 14;
  ctx.save();
  ctx.translate(lunge, -bounce);
  if (lie) { ctx.translate(-34, 0); ctx.rotate(-lie * .5); ctx.translate(34, 0); }
  // mast, forks and pallet (front, +x)
  rrect(ctx, 52, -190, 9, 190, 2, '#4a4d52'); rrect(ctx, 66, -lift - 34, 6, 40, 2, '#6a6d72');
  poly(ctx, [[64, -lift], [140, -lift], [140, -lift - 6], [64, -lift - 6]], '#8b8f95');
  if (pose !== 'ko' && pose !== 'down' && !(pose === 'throw' && ph > .5) && !(pose === 'attack3' && ph > .55)) {
    rrect(ctx, 76, -lift - 22, 70, 16, 2, '#b07a3c'); for (const x of [90, 108, 126]) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -lift - 22); ctx.lineTo(x, -lift - 6); ctx.stroke(); }
  }
  // chassis
  poly(ctx, [[-70, -22], [-70, -78], [-48, -88], [-20, -66], [52, -66], [58, -22]], P.yellow);
  rrect(ctx, -60, -74, 14, 12, 3, shade(P.yellow, -.25)); ctx.fillStyle = '#c33'; ctx.fillRect(-66, -48, 8, 8);
  rrect(ctx, -34, -78, 40, 12, 4, '#2c2c30'); // seat
  const wheel = (x, y, r) => { circle(ctx, x, y, r, '#222'); circle(ctx, x, y, r * .5, '#9a9a9a'); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(roll) * r * .5, y + Math.sin(roll) * r * .5); ctx.lineTo(x - Math.cos(roll) * r * .5, y - Math.sin(roll) * r * .5); ctx.stroke(); };
  wheel(30, -22, 22); wheel(-44, -15, 15);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, -66); ctx.lineTo(-22, -204); ctx.stroke();
  ctx.strokeStyle = P.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, -66); ctx.lineTo(-22, -204); ctx.stroke();
  biped(ctx, a, { ...PETE, noLegs: true, noLie: true, hipY: -78, hipDx: 0, seatLeg: (c, p, y0) => { limb(c, -6, y0, 14, y0 - 2, 8, 7, P.fur); limb(c, 14, y0 - 2, 20, y0 + 28, 7, 6, P.fur); ellipse(c, 27, y0 + 30, 11, 5, 0, '#2a2420'); } });
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(34, -66); ctx.lineTo(34, -204); ctx.stroke();
  ctx.strokeStyle = P.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(34, -66); ctx.lineTo(34, -204); ctx.stroke();
  rrect(ctx, -34, -210, 82, 8, 3, P.yellow);
  ctx.restore();
}

export const PETE_CHARS = [{
  id: 'pete', name: 'Perring Parkway Pete', height: 190, width: 90, variantWidth: { forklift: 170 }, palette: P,
  draw(ctx, a) { if (a.variant === 'forklift') forklift(ctx, a); else biped(ctx, a, PETE); },
}];
