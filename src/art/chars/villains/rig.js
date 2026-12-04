// Shared rigs for the villain modules: biped (uses bipedPose) and quad (own gait). Art-villains owned.
import { INK, shade, shape, ellipse, circle, poly, limb, chain, clamp, osc, ease } from '../../vec.js';
import { bipedPose } from '../../biped.js';

export function mood(pose) {
  if (pose === 'down' || pose === 'ko') return 'ko';
  if (pose === 'hurt') return 'hurt';
  if (/^attack|^jumpAttack|^special|^throw/.test(pose)) return 'atk';
  if (pose === 'taunt') return 'grin';
  if (pose === 'calm') return 'calm';
  return 'idle';
}

/** Eye at (x,y) radius r; reacts to mood (X when KO, squint when hurt, happy arc when calm). */
export function eye(ctx, x, y, r, m, iris = '#111', white = '#fff', glow) {
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (m === 'ko') { ctx.beginPath(); ctx.moveTo(x - r * .7, y - r * .7); ctx.lineTo(x + r * .7, y + r * .7); ctx.moveTo(x + r * .7, y - r * .7); ctx.lineTo(x - r * .7, y + r * .7); ctx.stroke(); return; }
  if (m === 'hurt') { ctx.beginPath(); ctx.moveTo(x - r, y - r * .7); ctx.lineTo(x + r * .5, y); ctx.lineTo(x - r, y + r * .7); ctx.stroke(); return; }
  if (m === 'calm') { ctx.beginPath(); ctx.arc(x, y + r * .4, r * .9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); return; }
  ellipse(ctx, x, y, r, r * 1.15, 0, white);
  circle(ctx, x + r * .3, y + r * .05, r * .55, iris, { noStroke: true });
  if (glow) circle(ctx, x + r * .3, y + r * .05, r * .2, glow, { noStroke: true });
}

/** Chain of tapered capsules curling: base angle (0=down, pi/2=+x), per-segment curl and sway. */
export function tail(ctx, x, y, n, len, r0, col, ang, curl, sway, t, tipCol) {
  let px = x, py = y, r = r0;
  for (let i = 0; i < n; i++) {
    ang += curl + sway * Math.sin(t * 3 - i * .8);
    const nx = px + Math.sin(ang) * len, ny = py + Math.cos(ang) * len, nr = r * (tipCol ? .92 : .8);
    limb(ctx, px, py, nx, ny, r, nr, i === n - 1 && tipCol ? tipCol : col); px = nx; py = ny; r = nr;
  }
  return [px, py];
}

/** White prescription bag hugged on 'calm'. */
export function bag(ctx, x, y, s = 1) {
  poly(ctx, [[x - 9 * s, y - 12 * s], [x + 9 * s, y - 12 * s], [x + 11 * s, y + 12 * s], [x - 11 * s, y + 12 * s]], '#fff');
  ctx.fillStyle = '#d33'; ctx.fillRect(x - 2 * s, y - 6 * s, 4 * s, 12 * s); ctx.fillRect(x - 6 * s, y - 2 * s, 12 * s, 4 * s);
}

const shoe = (ctx, x, y, col) => ellipse(ctx, x + 5, y - 2, 11, 5.5, 0, col);

/**
 * Generic upright rig. o: {legs:[thigh,shin], legR, legCol, shoeCol, hipDx, tor, tw, torCol, hunch, shoulderF, armLen:[u,l], armR, armCol, handCol,
 * thick, headAt:[x,y], head(ctx,p,m,a), tail(ctx,x,y,p,a,m), torsoFx(ctx,pt,p,a,m), weapon(ctx,hx,hy,ang,p,m,a), backWeapon, lowerFx}
 * Returns {pt, p, m} so callers can add extras. Feet at y=0.
 */
export function biped(ctx, a, o) {
  const p = bipedPose(a.pose, a.phase, a.t), m = mood(a.pose), t = a.t || 0;
  const [th, sh] = o.legs, [r1, r2] = o.legR || [9, 7], legL = th + sh, tor = o.tor, tw = o.tw;
  const y0 = (o.hipY ?? -legL) - p.bob, lean = p.lean + (o.hunch || 0), sn = Math.sin(lean), cs = Math.cos(lean);
  const pt = (f, dx = 0) => [sn * tor * f + cs * dx, y0 - cs * tor * f + sn * dx];
  ctx.save();
  if (p.lie && !o.noLie) { ctx.translate(0, -p.lie * (o.thick || 30) / 2); ctx.rotate(-p.lie * Math.PI / 2); }
  if (p.spin) { let sx = Math.cos(p.spin); if (Math.abs(sx) < .12) sx = sx < 0 ? -.12 : .12; ctx.scale(sx, 1); }
  const hd = o.hipDx ?? 8, legCol = o.legCol, shoeCol = o.shoeCol || shade(legCol, -.3);
  const leg = (L, dx) => {
    const k = chain(dx, y0, L[0], th, L[1], sh);
    limb(ctx, k.ex, k.ey, k.hx, k.hy, r1 * .85, r2, legCol); limb(ctx, dx, y0, k.ex, k.ey, r1, r1 * .85, legCol);
    circle(ctx, k.ex, k.ey, r1 * .7, legCol, { noStroke: true }); (o.shoe || shoe)(ctx, k.hx, k.hy, shoeCol);
  };
  const [ar1, ar2] = o.armR || [7, 6], [al1, al2] = o.armLen, armCol = o.armCol || o.torCol, handCol = o.handCol || o.skin || armCol;
  const arm = (A, dx, weapon) => {
    const s = pt(o.shoulderF ?? .85, dx), k = chain(s[0], s[1], A[0], al1, A[1], al2);
    limb(ctx, s[0], s[1], k.ex, k.ey, ar1, ar1 * .85, armCol); limb(ctx, k.ex, k.ey, k.hx, k.hy, ar1 * .85, ar2, armCol);
    circle(ctx, k.ex, k.ey, ar1 * .6, armCol, { noStroke: true });
    if (weapon && o.weapon) o.weapon(ctx, k.hx, k.hy, 1.57 + (A[0] + A[1] - 1.55) * .5, p, m, a);
    circle(ctx, k.hx, k.hy, ar2 + 1.5, handCol);
  };
  if (o.tail) { const s = pt(.08, -tw * .7); o.tail(ctx, s[0], s[1], p, a, m); }
  if (!o.noLegs) leg(p.legB, -hd); arm(p.armB, -tw * .5, o.backWeapon);
  const c = pt(.5); ellipse(ctx, c[0], c[1], tw, tor / 2 + 3, lean, o.torCol);
  if (!o.noLegs) leg(p.legF, hd);
  if (o.seatLeg) o.seatLeg(ctx, p, y0);
  if (o.torsoFx) o.torsoFx(ctx, pt, p, a, m, lean);
  if (m === 'calm') { const b = pt(.55, tw * .8); bag(ctx, b[0], b[1]); }
  const h = pt(1, 0); ctx.save(); ctx.translate(h[0] + o.headAt[0], h[1] + o.headAt[1]); ctx.rotate(p.head); o.head(ctx, p, m, a); ctx.restore();
  arm(p.armF, tw * .5, true);
  ctx.restore();
  return { pt, p, m };
}

export function quadPose(pose, ph0 = 0, t = 0) {
  const ph = clamp(ph0, 0, 1);
  const q = { bob: 0, pitch: 0, dx: 0, fN: [0, 0], fF: [0, 0], rN: [0, 0], rF: [0, 0], hx: 0, hy: 0, hr: 0, mouth: 0, tail: 0, lie: 0, spin: 0 };
  const K = ph < .3 ? -ease(ph / .3) * .5 : ph < .55 ? 1 : 1 - ease((ph - .55) / .45), k = Math.max(0, K), kb = Math.max(0, -K);
  switch (pose) {
    case 'walk': { const w = osc(t, 1.8), b1 = -.35 * Math.max(0, -w) - .05, b2 = -.35 * Math.max(0, w) - .05;
      q.fN = [.5 * w, b1]; q.rF = [.5 * w, b1]; q.fF = [-.5 * w, b2]; q.rN = [-.5 * w, b2]; q.bob = Math.abs(osc(t, 3.6)) * 3; q.pitch = .03 * osc(t, 1.8); q.tail = .3 * osc(t, 1.8); break; }
    case 'attack1': case 'attack2': case 'throw': { const L = pose === 'attack2' ? 'fF' : 'fN';
      q[L] = [.3 + 1.3 * k, -.9 * (1 - k)]; q.dx = 16 * K; q.pitch = .1 * k - .12 * kb; q.hx = 8 * K; q.mouth = .5 * k; q.rN = [-.3, -.1]; q.rF = [.3, -.1]; break; }
    case 'attack3': q.fN = [.2 + 1.2 * k - .7 * kb, -.4]; q.fF = [.1 + 1.0 * k - .9 * kb, -.4]; q.dx = 30 * k - 12 * kb; q.pitch = .22 * k - .45 * kb; q.mouth = k; q.bob = 8 * k; q.hy = 8 * k - 6 * kb; break;
    case 'jump': q.fN = [-.7, -.5]; q.fF = [-.9, -.5]; q.rN = [.6, -.8]; q.rF = [.4, -.8]; q.pitch = -.1; break;
    case 'jumpAttack': q.fN = [1.4, -.2]; q.fF = [1.2, -.2]; q.rN = [-.2, -1.1]; q.rF = [-.4, -1]; q.pitch = .15; q.mouth = .8; break;
    case 'hurt': { const h = 1 - ph; q.dx = -12 * h; q.pitch = -.2 * h; q.hr = -.3 * h; q.hy = -6 * h; q.mouth = .6 * h; q.fN = [-.4 * h, -.3]; q.fF = [-.2 * h, -.3]; break; }
    case 'down': case 'ko': { const w = pose === 'down' ? osc(t, 2) : 0; q.lie = 1; q.fN = [.4 + .2 * w, 0]; q.fF = [.2 - .2 * w, 0]; q.rN = [.3 - .2 * w, 0]; q.rF = [.1 + .2 * w, 0]; break; }
    case 'getup': q.lie = 1 - ease(ph); q.fN = [.5 * (1 - ph), -.6]; break;
    case 'special': q.spin = ph * Math.PI * 4; q.bob = 6 * Math.sin(ph * Math.PI); q.fN = [1, -.5]; q.fF = [-1, -.5]; q.rN = [.8, -.6]; q.rF = [-.8, -.6]; q.mouth = .7; break;
    case 'taunt': q.pitch = -.4; q.fN = [1.3 + .3 * osc(t, 3), -.2]; q.fF = [1 - .3 * osc(t, 3), -.3]; q.mouth = .6 * Math.abs(osc(t, 2)); q.bob = 2; q.hy = -4; break;
    case 'calm': q.pitch = -.18; q.fN = [.9, -1.6]; q.fF = [.8, -1.6]; q.hr = -.1; q.bob = 3 * Math.abs(osc(t, 1.5)); q.tail = .5 * osc(t, 2); break;
    default: q.bob = 1.5 * osc(t, .6); q.tail = .15 * osc(t, .6); q.fN = [.05, -.05]; q.fF = [-.05, -.05];
  }
  return q;
}

/**
 * Quadruped rig. o: {legH, bodyRx, bodyRy, shoulderX, hipX, legR, legCol, pawCol, thick, body(ctx,q,m,a), head(ctx,q,m,a), neck:[x,y] from body centre,
 * tail(ctx,x,y,q,a,m), extra(ctx,q,m,a) drawn after head}. Feet at y=0, facing +x.
 */
export function quad(ctx, a, o) {
  const q = quadPose(a.pose, a.phase, a.t), m = mood(a.pose), t = a.t || 0, half = o.legH / 2, lr = o.legR || 8;
  const cy = -o.legH - o.bodyRy * .72 - q.bob, ly = cy + o.bodyRy * .45;
  ctx.save();
  if (q.lie) { ctx.translate(0, -q.lie * (o.thick || o.bodyRy * 2) / 2); ctx.rotate(-q.lie * Math.PI / 2); }
  if (q.spin) { let sx = Math.cos(q.spin); if (Math.abs(sx) < .12) sx = sx < 0 ? -.12 : .12; ctx.scale(sx, 1); }
  ctx.translate(q.dx, 0);
  const leg = (L, x) => { const k = chain(x, ly, L[0], half, L[1], half);
    limb(ctx, k.ex, k.ey, k.hx, k.hy, lr * .8, lr * .7, o.legCol); limb(ctx, x, ly, k.ex, k.ey, lr, lr * .8, o.legCol);
    circle(ctx, k.ex, k.ey, lr * .6, o.legCol, { noStroke: true }); ellipse(ctx, k.hx + 3, k.hy - 1, lr * 1.1, lr * .7, 0, o.pawCol || o.legCol); };
  const pivot = o.hipX, upper = (fn) => { ctx.save(); ctx.translate(pivot, cy); ctx.rotate(q.pitch); ctx.translate(-pivot, -cy); fn(); ctx.restore(); };
  leg(q.rF, o.hipX - 6);
  if (o.tail) o.tail(ctx, o.hipX - o.bodyRx * .85, cy - o.bodyRy * .2, q, a, m);
  upper(() => { leg(q.fF, o.shoulderX - 8); ctx.save(); ctx.translate(0, cy); o.body(ctx, q, m, a); ctx.restore(); });
  leg(q.rN, o.hipX + 6);
  upper(() => {
    leg(q.fN, o.shoulderX + 6);
    if (m === 'calm') bag(ctx, o.shoulderX + 24, cy + o.bodyRy * .1, 1.2);
    ctx.save(); ctx.translate(o.neck[0] + q.hx, cy + o.neck[1] + q.hy); ctx.rotate(q.hr); o.head(ctx, q, m, a); ctx.restore();
    if (o.extra) o.extra(ctx, q, m, a, cy);
  });
  ctx.restore();
  return { q, m };
}
