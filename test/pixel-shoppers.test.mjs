// Every pixel shopper draws every pose: no throw, integer rects only, palette colours only, sane bounds and cost.
import assert from 'node:assert';
import { PCHARS } from '../src/pixel/chars/shoppers.js';
import { drawPHuman } from '../src/pixel/chars/shoppers/human.js';
import { REGULARS, BOSSES } from '../src/pixel/chars/shoppers/specs.js';
import { POSES } from '../src/art/biped.js';
import { PAL } from '../src/pixel/pix.js';
import { CHAR_IDS } from '../src/core/defs.js';

const want = CHAR_IDS.shoppers;
assert.equal(want.length, 19);
for (const id of want) assert(PCHARS.find((c) => c.id === id), 'missing ' + id);
const ids = new Set(Object.values(PAL));

function rec() {
  const st = { n: 0, bad: [], minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9 };
  return { st, fillStyle: '', save() {}, restore() {}, fillRect(x, y, w, h) {
    st.n++;
    if (![x, y, w, h].every(Number.isInteger)) st.bad.push(`non-int rect ${x},${y},${w},${h}`);
    if (!ids.has(this.fillStyle)) st.bad.push('off-palette ' + this.fillStyle);
    st.minX = Math.min(st.minX, x); st.maxX = Math.max(st.maxX, x + w); st.minY = Math.min(st.minY, y); st.maxY = Math.max(st.maxY, y + h);
  } };
}
let max = 0;
for (const sp of [...REGULARS, ...BOSSES]) {
  const ch = PCHARS.find((c) => c.id === sp.id);
  assert(ch.height >= 44 && ch.height <= 76, `${sp.id} height ${ch.height}`);
  for (const pose of [...POSES, 'bogus']) for (const phase of [0, 0.2, 0.45, 0.8, 1]) for (const t of [0.1, 0.37, 0.9]) {
    const c = rec(); drawPHuman(c, { pose, phase, t }, sp); // raw call: throws surface
    assert.deepEqual(c.st.bad.slice(0, 2), [], `${sp.id}/${pose}`);
    assert(c.st.n > 20, `${sp.id}/${pose} draws too little`);
    max = Math.max(max, c.st.n);
    if (pose === 'idle') assert(c.st.minY > -ch.height - 20 && c.st.maxY <= 12, `${sp.id} idle bounds ${c.st.minY}..${c.st.maxY} vs ${ch.height}`);
    const d = rec(); ch.draw(d, { pose, phase, t }); assert(d.st.n > 20);
  }
}
assert(max < 1500, 'rect count too high: ' + max);
console.log('pixel-shoppers ok; chars', PCHARS.length, 'max rects', max);
