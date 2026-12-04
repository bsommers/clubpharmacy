// Pixel villains: every id draws every pose with a recording ctx, rects only, palette only, integer coords, sane bounds.
import assert from 'node:assert';
import { PCHARS } from '../src/pixel/chars/villains.js';
import { PAL } from '../src/pixel/pix.js';
import { POSES } from '../src/art/biped.js';

const PAL_VALUES = new Set(Object.values(PAL));
export function recCtx() {
  const st = { rects: [], bad: 0, offPal: 0, other: 0 };
  let m = [1, 0, 0, 1, 0, 0]; const stack = [];
  const ctx = {
    fillStyle: '#000',
    save() { stack.push(m.slice()); }, restore() { m = stack.pop() || [1, 0, 0, 1, 0, 0]; },
    translate(x, y) { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; },
    rotate(a) { const c = Math.cos(a), s = Math.sin(a); m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, m[0] * -s + m[2] * c, m[1] * -s + m[3] * c, m[4], m[5]]; },
    fillRect(x, y, w, h) {
      if (![x, y, w, h].every(Number.isFinite) || !Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(w) || !Number.isInteger(h)) st.bad++;
      if (!PAL_VALUES.has(ctx.fillStyle)) st.offPal++;
      const pts = [[x, y], [x + w, y + h]].map(([px, py]) => [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]);
      st.rects.push({ x0: Math.min(pts[0][0], pts[1][0]), x1: Math.max(pts[0][0], pts[1][0]), y0: Math.min(pts[0][1], pts[1][1]), y1: Math.max(pts[0][1], pts[1][1]), c: ctx.fillStyle });
    },
  };
  return new Proxy(ctx, { get(t, k) { if (k in t) return t[k]; if (k === '__st') return st; return (...a) => { st.other++; }; }, set(t, k, v) { t[k] = v; return true; } });
}

const want = ['pete', 'fox', 'waste-beast', 'toilet-hat', 'fencing-ferret', 'ferret-captain', 'parkway-raccoon', 'big-ringtail', 'rat-grunt'];
for (const id of want) assert(PCHARS.find((c) => c.id === id), 'missing ' + id);
let maxRects = 0;
for (const ch of PCHARS) {
  assert(ch.height >= 30 && ch.height <= 80 && ch.width > 10, `${ch.id}: height/width`);
  const variants = ch.id === 'pete' ? [null, 'forklift'] : ch.id === 'fox' ? [null, 'chicken'] : [null];
  for (const variant of variants) for (const pose of [...POSES, 'bogus']) for (const phase of [0, 0.2, 0.45, 0.8, 1]) {
    const c = recCtx(); ch.draw(c, { pose, phase, t: 0.37 + phase, face: 1, flash: 0, variant, hp01: pose === 'taunt' ? 0.2 : 1, strict: true });
    const s = c.__st, tag = `${ch.id}/${variant}/${pose}/${phase}`;
    assert.equal(s.bad, 0, `${tag}: non-integer or NaN rect`);
    assert.equal(s.offPal, 0, `${tag}: colour outside PAL`);
    assert.equal(s.other, 0, `${tag}: non-rect drawing call`);
    assert(s.rects.length > 20, `${tag}: draws too little`);
    maxRects = Math.max(maxRects, s.rects.length);
    const upright = !['down', 'ko'].includes(pose) && !(pose === 'getup' && phase < .35), top = Math.min(...s.rects.map((r) => r.y0)), bot = Math.max(...s.rects.map((r) => r.y1));
    const lim = variant === 'forklift' ? 70 : ch.height + (['idle', 'walk', 'enter', 'calm'].includes(pose) ? 12 : 30);
    assert(top >= -lim, `${tag}: too tall (${top} vs ${ch.height})`);
    assert(bot <= (upright ? 6 : 11),`${tag}: below the ground (${bot})`);
    if (upright && pose === 'idle' && !variant) assert(top <= -ch.height * 0.7, `${tag}: far shorter than declared height (${top})`);
  }
}
assert(maxRects < 900, 'draw cost too high: ' + maxRects);
console.log('pixel-villains ok; max rects', maxRects);
