import test from 'node:test';
import assert from 'node:assert/strict';
import { PAL } from '../src/pixel/pix.js';
import { drawText, measureText } from '../src/pixel/font.js';
import { getPStage } from '../src/pixel/stages/index.js';

const IDS = ['l01-pharmacy', 'l02-main-store', 'l03-cafe', 'l04-tire-shop', 'l05-specials', 'l06-customer-service', 'l07-rotisserie'];
const COLS = new Set(Object.values(PAL));
function rec() {
  const r = { rects: 0, bad: [], colours: new Set(), nonInt: 0, fill: '' , lit: 0 };
  const stack = [];
  r.ctx = {
    set fillStyle(v) { r.fill = v; }, get fillStyle() { return r.fill; },
    save() { stack.push(1); }, restore() { stack.pop(); }, translate() {},
    fillRect(x, y, w, h) { r.rects++; if (!COLS.has(r.fill)) r.bad.push(r.fill); r.colours.add(r.fill); if (![x, y, w, h].every(Number.isInteger)) r.nonInt++; if (x < 384 && y < 216 && x + w > 0 && y + h > 0) r.lit++; },
  };
  return r;
}

test('font: drawText draws palette-only integer rects and measures', () => {
  const r = rec();
  assert.equal(measureText('AB'), 7); assert.equal(measureText('AB', 'big'), 11); assert.equal(measureText(''), 0);
  const w = drawText(r.ctx, 'Mams Club 4.99 $&!', 10, 10, 'white5', { size: 'small', shadow: 'ink0' });
  assert.ok(w > 0 && r.rects > 20); assert.equal(r.bad.length, 0); assert.equal(r.nonInt, 0);
  const r2 = rec(); drawText(r2.ctx, 'HOT & READY', 100, 20, 'yellow4', { size: 'big', align: 'center' });
  assert.ok(r2.rects > 20); assert.equal(r2.bad.length, 0);
});

for (const id of IDS) {
  test(`pstage ${id}: contract, palette-only, integer coords, cheap`, () => {
    const s = getPStage(id);
    assert.equal(s.id, id); assert.ok(Array.isArray(s.layers) && s.layers.length >= 1);
    assert.equal(typeof s.drawBackWall, 'function'); assert.equal(typeof s.drawFloor, 'function');
    const pv = { w: 384, h: 216 };
    for (const camX of [0, 123.7, 2000, 5800]) {
      const r = rec();
      s.drawSky?.(r.ctx, pv, camX, 1.3);
      for (const l of s.layers) { assert.ok(l.s > 0 && l.s < 1); l.draw(r.ctx, camX, pv, 1.3, 6000); }
      s.drawBackWall(r.ctx, camX, pv, 1.3, 6000); s.drawFloor(r.ctx, camX, pv, 1.3, 6000); s.drawForeground?.(r.ctx, camX, pv, 1.3, 6000);
      assert.equal(r.bad.length, 0, `non-palette fill ${[...new Set(r.bad)].slice(0, 3)}`);
      assert.equal(r.nonInt, 0, 'fractional rect');
      assert.ok(r.rects > 300, 'stage must draw something'); assert.ok(r.colours.size >= 12, 'needs a real colour ramp');
    }
    const r = rec(), t0 = performance.now();
    for (let i = 0; i < 20; i++) { s.drawBackWall(r.ctx, i * 50, pv, i, 6000); s.drawFloor(r.ctx, i * 50, pv, i, 6000); }
    assert.ok((performance.now() - t0) / 20 < 15, 'direct-draw fallback stays cheap');   // baked canvases make the real path far cheaper
  });
}
