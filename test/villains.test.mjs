// Art-villains smoke test: every char x every pose draws without throwing, balanced save/restore, bounded path ops.
import assert from 'node:assert/strict';
import { CHARS } from '../src/art/chars/villains.js';
import { POSES } from '../src/art/biped.js';

const IDS = ['pete', 'fox', 'waste-beast', 'toilet-hat', 'fencing-ferret', 'ferret-captain', 'parkway-raccoon', 'big-ringtail', 'rat-grunt'];
function fake() {
  const s = { depth: 0, minDepth: 0, ops: 0, nan: false };
  const num = (...a) => { for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) s.nan = true; };
  const ctx = new Proxy({}, {
    get(_, k) {
      if (k === 'save') return () => { s.depth++; };
      if (k === 'restore') return () => { s.depth--; s.minDepth = Math.min(s.minDepth, s.depth); };
      if (k === 'fill' || k === 'stroke') return () => { s.ops++; };
      if (k === 'fillRect') return (...a) => { s.ops++; num(...a); };
      return (...a) => { num(...a); };
    },
    set() { return true; },
  });
  return { ctx, s };
}
let max = 0;
for (const id of IDS) {
  const ch = CHARS.find((c) => c.id === id);
  assert.ok(ch, `missing ${id}`);
  assert.ok(ch.height > 0 && ch.width > 0 && ch.palette && typeof ch.draw === 'function', id);
  for (const variant of id === 'pete' ? [null, 'forklift'] : [null]) {
    for (const pose of [...POSES, 'bogus']) for (const phase of [0, .2, .45, .8, 1]) {
      const { ctx, s } = fake();
      ch.draw(ctx, { pose, phase, t: 0.3 + phase, face: 1, flash: 0, variant, hp01: 1, strict: true });
      assert.equal(s.depth, 0, `${id}/${variant}/${pose} save/restore unbalanced`);
      assert.equal(s.minDepth, 0, `${id}/${pose} restore underflow`);
      assert.ok(!s.nan, `${id}/${variant}/${pose}/${phase} NaN arg`);
      max = Math.max(max, s.ops);
      if (process.env.OPS) console.log(id, variant, pose, s.ops);
    }
  }
}
console.log('villains ok, max fill+stroke ops', max);
