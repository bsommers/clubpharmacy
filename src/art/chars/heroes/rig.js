// Shared humanoid rig for the hero characters: pose timing from biped.js, per-character drawing hooks.
// Characters draw facing right, feet at (0,0), up = -y. Never throws on unknown poses.
import { bipedPose } from '../../biped.js';
import { limb, chain, circle, ellipse, clamp, osc, INK } from '../../vec.js';

const AIR = new Set(['jump', 'jumpAttack', 'down', 'ko', 'getup', 'special']);

/** Facial expression derived from pose (used by every head). */
export function expr(pose, phase, t) {
  const blink = ((t / 3.1) % 1) < 0.04;
  const e = { eyes: blink ? 'shut' : 'open', brow: 0, mouth: 'smile', wide: 0 };
  switch (pose) {
    case 'attack1': case 'attack2': case 'attack3': case 'jumpAttack': case 'throw':
      e.brow = 1; e.mouth = phase > 0.28 && phase < 0.65 ? 'shout' : 'grit'; e.eyes = 'open'; break;
    case 'special': e.brow = 1; e.mouth = 'shout'; e.eyes = 'open'; break;
    case 'hurt': e.brow = -1; e.mouth = 'o'; e.wide = 1; e.eyes = phase < 0.5 ? 'squint' : 'open'; break;
    case 'down': case 'ko': e.eyes = 'x'; e.mouth = 'o'; e.brow = -1; break;
    case 'getup': e.eyes = 'squint'; e.mouth = 'grit'; e.brow = -0.5; break;
    case 'calm': e.eyes = 'happy'; e.mouth = 'smile'; e.brow = -0.3; break;
    case 'taunt': e.mouth = 'smirk'; e.brow = 0.35; e.eyes = 'open'; break;
    case 'jump': e.mouth = 'open'; e.brow = 0.4; break;
    case 'walk': e.mouth = 'flat'; e.brow = 0.4; break;
    default: e.mouth = 'flat'; e.brow = 0.25;
  }
  return e;
}

/**
 * c = { legSeg, armSeg, torsoH, hipW, legR:[a,b], armR:[a,b], legFill, armFill, shoe(ctx,x,y,fill?), hand(ctx,x,y,side,p),
 *       shoeFill, handFill, back(ctx,env), torso(ctx,env), head(ctx,env), over(ctx,env), headY, shoulderX, thick,
 *       flyOnSpecial, tweak(p,a), legBack, legFront }
 * env = { p, a, t, e (expression), hipY, shY, ph }
 */
export function drawBiped(ctx, a, c) {
  const pose = a?.pose || 'idle', ph = a?.phase ?? 0, t = a?.t ?? 0;
  const p = bipedPose(pose, ph, t);
  if (c.tweak) c.tweak(p, a, pose);
  const hipY = -c.legSeg * 2, shY = hipY - c.torsoH;
  const fly = c.flyOnSpecial && pose === 'special';
  const env = { p, a, t, ph, pose, e: expr(pose, ph, t), hipY, shY, fly, variant: a?.variant };

  // legs first (needed to ground the figure)
  const hw = c.hipW;
  const legs = [[p.legB, -hw, c.legBack || c.legFill], [p.legF, hw, c.legFront || c.legFill]].map(([l, dx, fill]) => {
    const k = chain(dx, hipY, l[0], c.legSeg, l[1], c.legSeg); return { k, dx, fill };
  });
  let ground = 0;
  if (!AIR.has(pose)) ground = -Math.max(legs[0].k.hy, legs[1].k.hy); // lowest foot lands on y=0
  ctx.save();
  if (fly) { ctx.translate(0, -52 - p.bob); }
  else if (p.lie > 0) { ctx.translate(0, -(c.thick || 26) * 0.5 * p.lie); ctx.rotate(-p.lie * Math.PI / 2); }
  if (!fly) ctx.translate(0, ground - p.bob);
  if (fly) { ctx.translate(0, hipY); ctx.rotate(1.38); ctx.translate(0, -hipY); }
  const sx = pose === 'special' && !fly ? (Math.abs(Math.cos(p.spin)) < 0.18 ? 0.18 : Math.cos(p.spin)) : 1;
  if (sx !== 1) ctx.scale(sx, 1);

  c.back?.(ctx, env);
  const arm = (ar, dx, side) => {
    const k = chain(dx, shY + 8, ar[0], c.armSeg, ar[1], c.armSeg);
    limb(ctx, dx, shY + 8, k.ex, k.ey, c.armR[0], c.armR[1], c.armFill);
    limb(ctx, k.ex, k.ey, k.hx, k.hy, c.armR[1], c.armR[1] - 0.8, c.armFill2 || c.armFill);
    if (c.hand) c.hand(ctx, k.hx, k.hy, side, env, ar); else circle(ctx, k.hx, k.hy, c.armR[1] + 1.2, c.handFill);
    env['hand' + side] = [k.hx, k.hy];
  };
  const leg = (L) => {
    const { k, dx } = L;
    limb(ctx, dx, hipY, k.ex, k.ey, c.legR[0], c.legR[1], L.fill);
    limb(ctx, k.ex, k.ey, k.hx, k.hy, c.legR[1], c.legR[1] - 1, L.fill);
    if (c.shoe) c.shoe(ctx, k.hx, k.hy, env); else ellipse(ctx, k.hx + 5, k.hy - 2, 12, 6, 0, c.shoeFill);
  };
  // upper body leans around the hip
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean + (fly ? 0 : 0)); ctx.translate(0, -hipY);
  arm(p.armB, -c.shoulderX, 'B');
  ctx.restore();
  leg(legs[0]); leg(legs[1]);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean); ctx.translate(0, -hipY);
  c.torso(ctx, env);
  ctx.save(); ctx.translate(c.neckX || 0, shY); ctx.rotate(p.head + (fly ? -0.25 : 0)); ctx.translate(0, -shY);
  c.head(ctx, env);
  ctx.restore();
  arm(p.armF, c.shoulderX, 'F');
  c.over?.(ctx, env);
  ctx.restore();
  ctx.restore();
}
export { osc, clamp, INK };

/** Wrap a draw body: art must never throw in-game; tests set globalThis.__HEROES_STRICT to see errors. */
export function safeDraw(fn) {
  return (ctx, a) => { try { fn(ctx, a || {}); } catch (err) { if (globalThis.__HEROES_STRICT) throw err; globalThis.__heroesError = String(err && err.stack || err); } };
}
