// Parametric cartoon human drawer (art-shoppers). One rig, many people: body type, skin, hair, outfit, accessory, prop.
// Design space is 165 units tall; spec.h scales the whole figure (bosses 190-260). Faces right, feet at (0,0).
import { INK, shade, ease, clamp, osc, shape, ellipse, circle, poly, rrect, limb, chain } from '../../vec.js';
import { bipedPose } from '../../biped.js';

export const D = 165;
export function mix(a, b, k) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = (s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
}
/** strike amount 0..1 for attack/throw poses (-ve = windup). */
export function strike(pose, ph) {
  if (pose === 'attack1' || pose === 'attack2') return ph < 0.3 ? -ease(ph / 0.3) * 0.5 : ph < 0.55 ? 1 : 1 - ease((ph - 0.55) / 0.45);
  if (pose === 'attack3') return ph < 0.35 ? -ease(ph / 0.35) : ph < 0.6 ? 1 : 1 - ease((ph - 0.6) / 0.4);
  if (pose === 'throw') return ph < 0.4 ? -ease(ph / 0.4) : 1 - ease((ph - 0.4) / 0.6) * 0.6;
  return 0;
}
const ATTACK = new Set(['attack1', 'attack2', 'attack3', 'special', 'throw', 'jumpAttack', 'taunt']);

function face(ctx, G) {
  const { sp, hx, hy, hr, mood } = G, ey = hy - 0.12 * hr, ex1 = hx + 0.22 * hr, ex2 = hx + 0.7 * hr, ew = '#fff';
  if (mood === 'out') { // closed / x eyes
    for (const x of [ex1, ex2]) { ctx.beginPath(); ctx.moveTo(x - 4, ey - 4); ctx.lineTo(x + 4, ey + 4); ctx.moveTo(x + 4, ey - 4); ctx.lineTo(x - 4, ey + 4); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
  } else if (mood === 'happy') { // ^ ^ eyes
    for (const x of [ex1, ex2]) { ctx.beginPath(); ctx.arc(x, ey + 3, 0.2 * hr, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
  } else {
    const r = 0.21 * hr * (mood === 'ouch' ? 1.2 : 1);
    for (const x of [ex1, ex2]) { circle(ctx, x, ey, r, ew, { line: 1.8 }); circle(ctx, x + 0.08 * hr, ey + (mood === 'sick' ? 0.04 * hr : 0), 0.11 * hr, INK, { noStroke: true }); }
    if (sp.eyeBags) for (const x of [ex1, ex2]) { ctx.beginPath(); ctx.arc(x, ey + 0.2 * hr, 0.2 * hr, 0.2, Math.PI - 0.2); ctx.lineWidth = 1.5; ctx.strokeStyle = shade(G.skin, -0.45); ctx.stroke(); }
    // brows
    const a = mood === 'angry' || mood === 'shout' ? 1 : mood === 'sick' || mood === 'worried' ? -1 : mood === 'smug' ? 0.4 : 0.1;
    ctx.beginPath(); ctx.lineWidth = 3; ctx.strokeStyle = sp.brow || shade(G.hairC, -0.2);
    ctx.moveTo(ex1 - 0.22 * hr, ey - 0.33 * hr - a * 0.12 * hr); ctx.lineTo(ex1 + 0.2 * hr, ey - 0.33 * hr + a * 0.16 * hr);
    ctx.moveTo(ex2 - 0.2 * hr, ey - 0.33 * hr + a * 0.16 * hr); ctx.lineTo(ex2 + 0.22 * hr, ey - 0.33 * hr - a * 0.12 * hr); ctx.stroke();
  }
  circle(ctx, hx + 1.0 * hr, hy + 0.12 * hr, 0.17 * hr, mix(G.skin, sp.noseC || '#d9776a', sp.noseC ? 0.7 : 0.2), { line: 1.8 }); // nose
  const mx = hx + 0.5 * hr, my = hy + 0.52 * hr;
  if (mood === 'happy') shape(ctx, (c) => c.arc(mx, my - 3, 0.42 * hr, 0.05, Math.PI - 0.05), '#8a2434', { line: 2 });
  else if (mood === 'shout' || mood === 'angry') { ellipse(ctx, mx, my, 0.36 * hr, mood === 'shout' ? 0.28 * hr : 0.16 * hr, 0, '#6b1420', { line: 2 }); if (sp.teeth !== false) rrect(ctx, mx - 0.3 * hr, my - 0.28 * hr * (mood === 'shout' ? 1 : 0.55), 0.6 * hr, 0.11 * hr, 1, '#fff', { noStroke: true }); }
  else if (mood === 'ouch') ellipse(ctx, mx, my + 1, 0.2 * hr, 0.26 * hr, 0, '#6b1420', { line: 2 });
  else if (mood === 'out') { ctx.beginPath(); ctx.moveTo(mx - 0.25 * hr, my + 2); ctx.lineTo(mx + 0.25 * hr, my + 2); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
  else { ctx.beginPath(); if (mood === 'sick' || mood === 'worried') { ctx.moveTo(mx - 0.3 * hr, my + 3); ctx.quadraticCurveTo(mx, my - 4, mx + 0.3 * hr, my + 3); } else if (mood === 'smug') { ctx.moveTo(mx - 0.3 * hr, my); ctx.quadraticCurveTo(mx + 0.1 * hr, my + 0.3 * hr, mx + 0.4 * hr, my - 0.15 * hr); } else { ctx.moveTo(mx - 0.3 * hr, my); ctx.lineTo(mx + 0.3 * hr, my); } ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
}

function hair(ctx, G, back) {
  const { sp, hx, hy, hr, hairC } = G, st = sp.hair || 'short';
  if (st === 'bald') { if (!back && sp.hairSides) { ellipse(ctx, hx - 0.85 * hr, hy - 0.1 * hr, 0.25 * hr, 0.4 * hr, 0, hairC); } return; }
  if (back) {
    if (st === 'long') ellipse(ctx, hx - 0.35 * hr, hy + 0.55 * hr, 1.05 * hr, 1.5 * hr, 0, hairC);
    else if (st === 'curly') for (const [dx, dy] of [[-0.9, -0.2], [-0.7, -0.8], [0, -1.05], [0.7, -0.85], [-0.95, 0.4]]) circle(ctx, hx + dx * hr, hy + dy * hr, 0.45 * hr, hairC);
    else if (st === 'bun') circle(ctx, hx - 0.85 * hr, hy - 0.95 * hr, 0.42 * hr, hairC);
    else if (st === 'wild') for (const [dx, dy] of [[-1, 0], [-0.8, -0.9], [0, -1.3], [0.9, -1], [-1.1, 0.6]]) poly(ctx, [[hx + dx * hr * 0.5, hy + dy * hr * 0.5], [hx + dx * hr * 1.5 - 4, hy + dy * hr * 1.5 - 8], [hx + dx * hr * 1.5 + 8, hy + dy * hr * 1.5 + 2]], hairC);
    return;
  }
  if (st === 'curly' || st === 'wild') return; // already volume behind; add fringe line
  shape(ctx, (c) => { c.arc(hx - 0.06 * hr, hy, hr * 1.04, Math.PI * 0.92, Math.PI * (st === 'slick' ? 1.98 : 2.12)); c.quadraticCurveTo(hx + hr * 0.5, hy - hr * (st === 'slick' ? 0.75 : 0.35), hx - hr * 0.9, hy - hr * 0.1); }, hairC);
  if (st === 'tuft') poly(ctx, [[hx - 0.2 * hr, hy - 0.95 * hr], [hx + 0.1 * hr, hy - 1.55 * hr], [hx + 0.5 * hr, hy - 0.9 * hr]], hairC);
}

/** Draw one human. a = {pose, phase, t, flash, variant, hp01}. sp = spec (see regulars.js). */
export function drawHuman(ctx, a, sp) {
  const pose = a.pose || 'idle', ph = a.phase || 0, t = a.t || 0, p = bipedPose(pose, ph, t);
  const calm = pose === 'calm', sick = sp.sick ? 1 : 0;
  const skin = sp.sick ? mix(sp.skin, '#9fc98a', 0.4) : sp.skin;
  const mood = calm ? 'happy' : pose === 'hurt' ? 'ouch' : (pose === 'down' || pose === 'ko') ? 'out' : (pose === 'getup' ? 'ouch' : ATTACK.has(pose) && pose !== 'taunt' && (pose === 'special' || strike(pose, ph) > 0.3) ? 'shout' : pose === 'taunt' ? 'smug' : sp.mood || 'angry');
  const w = sp.w || 1, hr = (sp.hr || 0.115) * D, hairC = sp.hairC || '#5a3b22';
  const shirt = sp.shirt || '#c0392b', pants = sp.pants || '#2c3e63', shoe = sp.shoe || '#f0f0ea', sleeve = sp.sleeve || 'short';
  const lenLeg = 0.225 * D, hipY = -2 * lenLeg - p.bob, k = strike(pose, ph);
  const G = { sp, p, pose, ph, t, k, mood, skin, hairC, hr, D, w, shirt, pants, a, lie: p.lie, hipY };
  const s = (sp.h || D) / D;
  ctx.save(); ctx.scale(s, s);
  if (p.lie > 0) { ctx.translate(0, -p.lie * 20 * w); ctx.rotate(-p.lie * Math.PI / 2); }
  if (sp.back) sp.back(ctx, G);
  ctx.translate(0, hipY);
  const lw = 0.05 * D * Math.min(w, 1.3) + 1.5;
  for (const [leg, dx, tone] of [[p.legB, -0.055 * D * w, -0.25], [p.legF, 0.055 * D * w, 0]]) {
    const kn = chain(dx, 0, leg[0], lenLeg, leg[1], lenLeg), c = shade(pants, tone);
    limb(ctx, dx, 0, kn.ex, kn.ey, lw + 2, lw, c); limb(ctx, kn.ex, kn.ey, kn.hx, kn.hy - 4, lw, lw * 0.75, c);
    if (sp.cast && dx > 0) rrect(ctx, kn.ex - 7, kn.ey - 14, 15, 36, 6, '#f4f4ee');
    ellipse(ctx, kn.hx + 0.04 * D, kn.hy - 2, 0.07 * D, 0.032 * D, 0, shade(shoe, tone * 0.6));
  }
  ctx.save();
  ctx.rotate(p.lean);
  const sx = p.spin ? (Math.abs(Math.cos(p.spin)) < 0.15 ? 0.15 : Math.cos(p.spin)) : 1; if (p.spin) ctx.scale(sx, 1);
  const shY = -0.325 * D, trY = -0.17 * D, trRx = 0.098 * D * w, trRy = 0.2 * D * (sp.torsoH || 1);
  G.shY = shY; G.trRx = trRx; G.trY = trY;
  const armLen = [0.175 * D * (sp.arm || 1), 0.16 * D * (sp.arm || 1)], aw = 0.034 * D * Math.min(w, 1.25) + 1;
  const arm = (ar, dx, tone) => {
    const k2 = chain(dx, shY, ar[0], armLen[0], ar[1], armLen[1]), sc = shade(shirt, tone), fc = sleeve === 'long' ? sc : shade(skin, tone);
    limb(ctx, dx, shY, k2.ex, k2.ey, aw + 1.5, aw, sc); limb(ctx, k2.ex, k2.ey, k2.hx, k2.hy, aw, aw * 0.8, fc);
    circle(ctx, k2.hx, k2.hy, aw * 1.05, shade(skin, tone));
    return { x: k2.hx, y: k2.hy, ang: ar[0] + ar[1], ex: k2.ex, ey: k2.ey };
  };
  // back arm first, then torso
  G.B = arm(p.armB, -0.04 * D * w, -0.25);
  const tx = (sp.belly || 0) * 0.02 * D;
  ellipse(ctx, tx, trY, trRx, trRy, 0, shirt);
  if (sp.stripe) shape(ctx, (c) => c.ellipse(tx, trY + 0.02 * D, trRx * 0.99, trRy * 0.22, 0, 0, Math.PI * 2), sp.stripe, { noStroke: true });
  if (sp.body) sp.body(ctx, G);
  if (sp.patient && calm) { // white prescription bag hugged to the chest
    rrect(ctx, 0.0 * D, trY - 0.12 * D, 0.2 * D, 0.2 * D, 4, '#fafafa'); rrect(ctx, 0.0 * D, trY - 0.12 * D, 0.2 * D, 0.05 * D, 2, '#e04a4a');
    ctx.fillStyle = '#d33'; ctx.fillRect(0.085 * D, trY - 0.03 * D, 0.03 * D, 0.1 * D); ctx.fillRect(0.05 * D, trY + 0.005 * D, 0.1 * D, 0.03 * D);
  }
  // head
  ctx.save(); ctx.translate(0, shY + 0.02 * D); ctx.rotate(p.head);
  G.hx = 0.025 * D; G.hy = -0.1 * D; const hx = G.hx, hy = G.hy;
  rrect(ctx, hx - 0.03 * D, hy + hr * 0.7, 0.07 * D, 0.06 * D, 2, shade(skin, -0.12), { noStroke: true });
  hair(ctx, G, true);
  ellipse(ctx, hx, hy, hr * (sp.headW || 1), hr, 0, skin);
  if (sp.cheeks) ellipse(ctx, hx + 0.55 * hr, hy + 0.35 * hr, 0.55 * hr, 0.5 * hr, 0, skin, { noStroke: true });
  if (sp.blush) circle(ctx, hx + 0.5 * hr, hy + 0.35 * hr, 0.22 * hr, '#e8808a', { noStroke: true, alpha: 0.6 });
  face(ctx, G);
  if (sp.stache) ellipse(ctx, hx + 0.65 * hr, hy + 0.33 * hr, 0.45 * hr, 0.14 * hr, 0.1, sp.stache);
  if (sp.beard) shape(ctx, (c) => { c.ellipse(hx + 0.35 * hr, hy + 0.55 * hr, 0.85 * hr, 0.6 * hr, 0, 0.1, Math.PI - 0.1); }, sp.beard);
  hair(ctx, G, false);
  if (sp.glasses) { for (const x of [hx + 0.22 * hr, hx + 0.7 * hr]) circle(ctx, x, hy - 0.12 * hr, 0.3 * hr, 'rgba(255,255,255,0.25)', { line: 2 }); }
  if (sp.shades) rrect(ctx, hx - 0.1 * hr, hy - 0.42 * hr, 1.25 * hr, 0.42 * hr, 3, '#111');
  if (sp.top) sp.top(ctx, G);
  if (calm) { const by = hy - 1.5 * hr - 4 * Math.abs(osc(t, 1.5)); shape(ctx, (c) => { c.moveTo(hx + 1.1 * hr, by + 9); c.bezierCurveTo(hx + 0.4 * hr, by - 1, hx + 0.9 * hr, by - 9, hx + 1.1 * hr, by - 2); c.bezierCurveTo(hx + 1.3 * hr, by - 9, hx + 1.8 * hr, by - 1, hx + 1.1 * hr, by + 9); }, '#ff5a7a', { line: 2 }); }
  if (sp.sweat && !calm) { const sy = hy - 0.7 * hr + (t * 14 % 10); shape(ctx, (c) => { c.moveTo(hx - 0.7 * hr, sy - 6); c.quadraticCurveTo(hx - 0.7 * hr - 4, sy + 2, hx - 0.7 * hr, sy + 3); c.quadraticCurveTo(hx - 0.7 * hr + 4, sy + 2, hx - 0.7 * hr, sy - 6); }, '#8fd3f4', { line: 1.5 }); }
  ctx.restore();
  G.F = arm(p.armF, 0.045 * D * w, 0);
  if (sp.front) sp.front(ctx, G);
  if (sp.prop && !(sp.patient && calm)) sp.prop(ctx, G);
  ctx.restore(); // lean/spin
  ctx.restore(); // hipY? (translate persisted inside outer save)
  if (p.lie > 0.3 && sp.drop) { ctx.save(); ctx.scale(s, s); sp.drop(ctx, G); ctx.restore(); }
}
