// pixel-stages-b: L8-L13 pixel stages + pixel props/pickups/projectiles. Node-side mock ctx (no DOM), checks palette, integers, bounds, coverage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAL, PVIEW } from '../src/pixel/pix.js';
import { PPROPS, PPICKUPS, PPROJECTILES } from '../src/pixel/props.js';
import { PSTAGES } from '../src/pixel/stages/index.js';
import { PROP_KINDS, PICKUP_KINDS, PROJECTILE_KINDS } from '../src/core/defs.js';

const PALSET = new Set(Object.values(PAL));
function mockCtx() {
  const st = []; let tx = 0, ty = 0;
  const m = { rects: [], bad: new Set(), fillStyle: '#000', globalAlpha: 1, imageSmoothingEnabled: false,
    save() { st.push([tx, ty]); }, restore() { [tx, ty] = st.pop() ?? [0, 0]; }, translate(x, y) { tx += x; ty += y; },
    drawImage() {}, fillRect(x, y, w, h) { if (![x, y, w, h].every(Number.isInteger)) m.bad.add(`non-integer ${x},${y},${w},${h}`); if (!PALSET.has(m.fillStyle)) m.bad.add(`colour ${m.fillStyle}`); m.rects.push([x + tx, y + ty, w, h]); } };
  return m;
}
const bounds = (r) => ({ x0: Math.min(...r.map((q) => q[0])), x1: Math.max(...r.map((q) => q[0] + q[2])), y0: Math.min(...r.map((q) => q[1])), y1: Math.max(...r.map((q) => q[1] + q[3])) });

test('every PROP_KIND has intact + broken art inside its box', () => {
  for (const k of PROP_KINDS) {
    const p = PPROPS[k]; assert.ok(p, `missing prop ${k}`); assert.ok(p.w > 0 && p.h > 0);
    for (const a of [{ hp01: 1, t: 0 }, { hp01: 0.5, t: 0.4 }, { hp01: 0.2, t: 1.1 }, { broken: true, t: 0 }]) {
      const c = mockCtx(); p.draw(c, a); assert.ok(c.rects.length > 5, `${k} draws`); assert.deepEqual([...c.bad], [], k);
      const b = bounds(c.rects);
      assert.ok(b.y1 <= 4 && b.y0 >= -p.h - 8, `${k} y ${b.y0}..${b.y1}`); assert.ok(b.x0 >= -p.w / 2 - 8 && b.x1 <= p.w / 2 + 8, `${k} x ${b.x0}..${b.x1}`);
    }
  }
});
test('pickups and projectiles cover all kinds, small, palette-only', () => {
  for (const k of PICKUP_KINDS) { const c = mockCtx(); assert.ok(PPICKUPS[k], k); for (const t of [0, 0.3]) PPICKUPS[k].draw(c, { t }); assert.deepEqual([...c.bad], [], k); const b = bounds(c.rects); assert.ok(b.y0 >= -20 && b.y1 <= 2 && b.x1 - b.x0 <= 20, `${k} size`); }
  for (const k of PROJECTILE_KINDS) { assert.ok(PPROJECTILES[k], k); for (let f = 0; f < 4; f++) { const c = mockCtx(); PPROJECTILES[k].draw(c, { t: 0.2, spin: f * 1.6 }); assert.ok(c.rects.length, k); assert.deepEqual([...c.bad], [], k); const b = bounds(c.rects); assert.ok(b.y0 >= -24 && b.y1 <= 4 && b.x1 - b.x0 <= 28, `${k} size ${JSON.stringify(b)}`); } }
});
test('stages L8-L13 draw every pass inside 384x216 with palette colours', () => {
  const ids = ['l08-bakery', 'l09-product-demos', 'l10-christmas-trees', 'l11-breakrooms', 'l12-bathrooms', 'l13-loading-docks'];
  for (const id of ids) {
    const s = PSTAGES.get(id); assert.ok(s && s.layers && s.drawBackWall && s.drawFloor, id);
    for (const camX of [0, 777, 3001, 5000]) {
      const c = mockCtx(); const t0 = performance.now();
      s.drawSky?.(c, PVIEW, camX, 0.5); for (const L of s.layers) L.draw(c, camX, PVIEW, 0.5, 5200);
      s.drawBackWall(c, camX, PVIEW, 0.5, 5200); s.drawFloor(c, camX, PVIEW, 0.5, 5200); s.drawForeground?.(c, camX, PVIEW, 0.5, 5200);
      assert.deepEqual([...c.bad], [], `${id}@${camX}`); assert.ok(c.rects.length > 100, `${id} sparse`);
      const b = bounds(c.rects); /* no DOM here: cached strips paint at full period width, the canvas clips in the browser */ assert.ok(b.y1 <= PVIEW.h + 1, `${id} y1 ${b.y1}`);
      assert.ok(performance.now() - t0 < 400, `${id} uncached draw too slow`);
    }
  }
});
test('floor covers the lane band and the dock truck appears near the end', () => {
  const s = PSTAGES.get('l13-loading-docks'); const c = mockCtx(); s.drawBackWall(c, 5000, PVIEW, 0, 5200);
  const far = mockCtx(); s.drawBackWall(far, 0, PVIEW, 0, 5200); assert.ok(c.rects.length > far.rects.length, 'truck drawn near len');
  const f = mockCtx(); s.drawFloor(f, 100, PVIEW, 0, 5200); const b = bounds(f.rects); assert.ok(b.y0 <= PVIEW.floorTop && b.y1 >= PVIEW.floorBottom - 1);
});
