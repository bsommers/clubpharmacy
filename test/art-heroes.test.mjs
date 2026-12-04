// Smoke test: every hero draws every pose with a recording ctx, never throws, stays cheap.
globalThis.__HEROES_STRICT = true;
const { CHARS } = await import("../src/art/chars/heroes.js");
import { POSES } from '../src/art/biped.js';
import assert from 'node:assert';
function mockCtx() {
  const st = { ops: 0, bad: 0 };
  const h = { get(_, k) { if (k === '__st') return st; if (typeof k === 'symbol') return undefined;
      if (['fillStyle','strokeStyle','lineWidth','globalAlpha'].includes(k)) return h._v?.[k] ?? 1;
      return (...args) => { if (['moveTo','lineTo','arc','ellipse','quadraticCurveTo','bezierCurveTo','roundRect','fillRect','strokeRect'].includes(k)) { st.ops++; if (args.some((x) => typeof x === 'number' && !Number.isFinite(x))) st.bad++; } return undefined; }; },
    set(_, k, v) { (h._v ||= {})[k] = v; return true; } };
  return new Proxy({}, h);
}
const want = process.env.PARTIAL ? ['ned'] : ['ned','super-colby','cujo','kujo','tripper-dipper','lady-melanie','sam-wilner','dumb-bunny'];
for (const id of want) assert(CHARS.find((c) => c.id === id), 'missing ' + id);
let max = 0;
for (const ch of CHARS) for (const variant of [null, 'hypnotised']) for (const pose of [...POSES, 'bogus']) for (const phase of [0, 0.2, 0.45, 0.8, 1]) {
  const c = mockCtx(); ch.draw(c, { pose, phase, t: 0.37 + phase, face: 1, flash: 0, variant, hp01: 1 });
  assert.equal(c.__st.bad, 0, `${ch.id}/${pose}: NaN coordinate`);
  max = Math.max(max, c.__st.ops);
  assert(c.__st.ops > 5, `${ch.id}/${pose}: draws nothing`);
}
console.log('art-heroes ok; max path ops', max);
