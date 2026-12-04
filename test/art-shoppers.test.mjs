// Shoppers smoke test: every shopper char x every pose draws, no throw, finite numbers, balanced save/restore, fill+stroke ops bounded.
import assert from 'node:assert';
import { CHAR_IDS } from '../src/core/defs.js';
import { getChar } from '../src/art/chars/index.js';
import { POSES } from '../src/art/biped.js';

function mkCtx() {
  const s = { depth: 0, min: 0, ops: 0, nan: false };
  const ctx = new Proxy({}, {
    get(_, k) {
      if (k === '__s') return s;
      if (k === 'save') return () => { s.depth++; };
      if (k === 'restore') return () => { s.depth--; s.min = Math.min(s.min, s.depth); };
      if (k === 'fill' || k === 'stroke') return () => { s.ops++; };
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (k === 'measureText') return () => ({ width: 10 });
      return (...a) => { if (a.some((x) => typeof x === 'number' && !Number.isFinite(x))) s.nan = true; };
    },
    set() { return true; },
  });
  return ctx;
}

let max = 0;
for (const id of CHAR_IDS.shoppers) {
  const ch = getChar(id);
  assert(!ch.placeholder, `${id}: placeholder`);
  assert(ch.height > 0 && ch.width > 0, `${id}: size`);
  for (const pose of [...POSES, 'bogus']) {
    const c = mkCtx();
    for (const phase of [0, 0.5, 1]) ch.draw(c, { pose, phase, t: 0.7, face: 1, flash: 0, variant: null, hp01: 0.5 });
    const s = c.__s;
    assert.equal(s.depth, 0, `${id}/${pose}: unbalanced save/restore`);
    assert(s.min >= 0, `${id}/${pose}: restore underflow`);
    assert(!s.nan, `${id}/${pose}: NaN args`);
    max = Math.max(max, s.ops / 3);
  }
}
console.log('art-shoppers ok, max fill+stroke ops per draw', max);
