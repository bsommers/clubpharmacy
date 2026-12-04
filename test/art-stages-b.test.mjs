// Smoke test: every stage/prop/pickup/projectile draws without throwing against a recording mock 2D context.
import { STAGES } from '../src/art/stages/index.js';
import { PROPS, PICKUPS, PROJECTILES } from '../src/art/props.js';
import { PROP_KINDS, PICKUP_KINDS, PROJECTILE_KINDS } from '../src/core/defs.js';
const mk = () => { let n = 0; const h = { get(_, k) { if (k === 'count') return n; if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
  if (typeof k === 'string' && /^(fillStyle|strokeStyle|lineWidth|font|textAlign|textBaseline|globalAlpha|lineJoin)$/.test(k)) return ''; return () => { n++; }; }, set() { return true; } }; return new Proxy({}, h); };
let fail = 0; const ck = (c, m) => { if (!c) { fail++; console.error('FAIL', m); } };
const V = { w: 1280, h: 720 };
for (const id of ['l08-bakery', 'l09-product-demos', 'l10-christmas-trees', 'l11-breakrooms', 'l12-bathrooms', 'l13-loading-docks']) {
  const s = STAGES.get(id); ck(s && s.drawBackWall && s.drawFloor, id);
  for (const cam of [0, 1777, 5400]) { const c = mk(); const t0 = performance.now();
    s.drawSky?.(c, V, cam, 1); s.layers.forEach((l) => l.draw(c, cam, V, 1, 6000)); s.drawBackWall(c, cam, V, 1, 6000); s.drawFloor(c, cam, V, 1, 6000); s.drawForeground?.(c, cam, V, 1, 6000);
    ck(c.count > 50, id + ' draws'); if (performance.now() - t0 > 20) console.warn(id, 'slow', performance.now() - t0); }
}
for (const k of PROP_KINDS) for (const broken of [false, true]) { const c = mk(); PROPS[k].draw(c, { broken, t: 1, hp01: 0.3 }); ck(c.count > 3 && PROPS[k].w > 0 && PROPS[k].h > 0, k + broken); }
for (const k of PICKUP_KINDS) PICKUPS[k].draw(mk(), { t: 1 });
for (const k of PROJECTILE_KINDS) PROJECTILES[k].draw(mk(), { t: 1, spin: 1 });
console.log(fail ? 'FAILED' : 'art-stages-b ok'); process.exit(fail ? 1 : 0);
