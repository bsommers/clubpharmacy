// Pixel heroes: every CHAR_IDS.heroes id x every pose x 3 phases (x variants) draws without throwing,
// uses only integer fillRect calls and only PAL colours, and stays cheap.
import assert from 'node:assert';
import { PCHARS } from '../src/pixel/chars/heroes.js';
import { PAL } from '../src/pixel/pix.js';
import { CHAR_IDS } from '../src/core/defs.js';
import { POSES } from '../src/art/biped.js';
import { LOOKS } from '../src/pixel/chars/heroes/cast.js';
import { NED_LOOK } from '../src/pixel/chars/heroes/ned.js';

const PAL_SET = new Set(Object.values(PAL));
function mockCtx() {
  const st = { rects: 0, nonInt: 0, badColour: 0, other: [], fillStyle: '#000', minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, nonPos: 0 };
  const ctx = {
    get fillStyle() { return st.fillStyle; },
    set fillStyle(v) { st.fillStyle = v; },
    fillRect(x, y, w, h) {
      st.rects++;
      if (![x, y, w, h].every(Number.isInteger)) st.nonInt++;
      if (!(w > 0 && h > 0)) st.nonPos++;
      if (!PAL_SET.has(st.fillStyle)) st.badColour++;
      st.minX = Math.min(st.minX, x); st.maxX = Math.max(st.maxX, x + w); st.minY = Math.min(st.minY, y); st.maxY = Math.max(st.maxY, y + h);
    },
  };
  return new Proxy(ctx, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol') return undefined; return () => { st.other.push(String(k)); }; }, set(t, k, v) { if (k !== 'fillStyle') st.other.push('set:' + String(k)); t[k] = v; return true; } }) && { ctx: new Proxy(ctx, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol') return undefined; return () => { st.other.push(String(k)); }; }, set(t, k, v) { if (k !== 'fillStyle') st.other.push('set:' + String(k)); t[k] = v; return true; } }), st };
}

const byId = new Map(PCHARS.map((c) => [c.id, c]));
assert.deepStrictEqual([...byId.keys()].sort(), [...CHAR_IDS.heroes].sort(), 'PCHARS covers exactly CHAR_IDS.heroes');

for (const id of CHAR_IDS.heroes) {
  const ch = byId.get(id);
  assert.ok(ch.height > 0 && ch.width > 0 && typeof ch.draw === 'function', id);
  const variants = id === 'tripper-dipper' ? [undefined, 'hypnotised'] : [undefined];
  for (const variant of variants) {
    let maxRects = 0;
    for (const pose of [...POSES, 'bogus-pose']) for (const phase of [0, 0.5, 1]) for (const t of [0, 0.37]) {
      const { ctx, st } = mockCtx();
      ch.draw(ctx, { pose, phase, t: t + phase, face: 1, flash: 0, variant, hp01: phase === 1 ? 0.1 : 1 });
      const tag = `${id}${variant ? ':' + variant : ''} ${pose} ph=${phase}`;
      assert.ok(st.rects > 10, `${tag}: draws something`);
      assert.strictEqual(st.nonInt, 0, `${tag}: only integer fillRect`);
      assert.strictEqual(st.nonPos, 0, `${tag}: positive sizes`);
      assert.strictEqual(st.badColour, 0, `${tag}: only PAL colours`);
      assert.deepStrictEqual(st.other, [], `${tag}: rects only (no ${st.other[0]})`);
      assert.ok(st.minY >= -ch.height - 12 && st.maxY <= 3, `${tag}: stays near the feet box (${st.minY}..${st.maxY})`);
      maxRects = Math.max(maxRects, st.rects);
    }
    assert.ok(maxRects < 900, `${id}: draw cost ${maxRects} rects`);
  }
}
// missing / partial args never throw
for (const ch of PCHARS) { const { ctx } = mockCtx(); ch.draw(ctx, undefined); ch.draw(ctx, {}); }
// sprite grids are rectangular and only use legend keys
for (const [id, L] of Object.entries({ ...LOOKS, ned: NED_LOOK })) for (const n of ['head', 'torso']) {
  const r = L[n].rows, w = r[0].length;
  r.forEach((s, i) => { assert.strictEqual(s.length, w, `${id} ${n} row ${i}`); for (const c of s) assert.ok(c === '.' || c in L[n].leg, `${id} ${n} row ${i} char ${c}`); });
  for (const c of Object.values(L[n].leg)) assert.ok(c in PAL, `${id} legend colour ${c}`);
}
console.log('pixel-heroes: ok');
