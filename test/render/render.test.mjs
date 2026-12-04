import test from 'node:test';
import assert from 'node:assert/strict';
import { createRenderer } from '../../src/render/renderer.js';
import { fakeSnapshot, mockCanvas } from './fixtures/snapshot.mjs';
import { titleSnapshot, drawTitle } from '../../src/render/title.js';

const meta = { id: 'l02-main-store', stage: 'l02-main-store', title: 'Main Store', order: 2 };

test('renderer draws the fake snapshot without throwing and draws every on-screen entity', () => {
  const cv = mockCanvas(), r = createRenderer(cv, { perf: true });
  r.draw(fakeSnapshot(), meta, 1 / 60);
  assert.ok(cv.ctx.__calls.length > 20, 'issued drawing calls');
  assert.ok(r.perf.entities >= 12);
  assert.ok(r.perf.drawn < r.perf.entities, 'off-screen actor at x=99999 culled');
});

test('renderer survives empty/minimal snapshots and null', () => {
  const r = createRenderer(mockCanvas());
  r.draw(null, meta, 0.016);
  r.draw({ t: 0 }, meta, 0.016);
  r.draw({ t: 1, player: { x: 0, y: 0, z: 100 } }, undefined, 0.016);
});

test('heavy hit triggers render-only hit-stop: the next frames reuse the previous snapshot', () => {
  const cv = mockCanvas(), r = createRenderer(cv);
  r.draw(fakeSnapshot({ fx: [], t: 1 }), meta, 0.016);
  r.onEvent('hit', { x: 2300, z: 150, dmg: 9, heavy: true });
  const before = cv.ctx.__calls.length;
  for (let i = 0; i < 3; i++) { r.draw(fakeSnapshot({ fx: [], t: 2 + i, cam: { x: 3000, go: false } }), meta, 0.016); assert.equal(r.camX, 1800, `frozen frame ${i}`); }
  r.draw(fakeSnapshot({ fx: [], t: 5, cam: { x: 3000, go: false } }), meta, 0.016);
  assert.equal(r.camX, 3000);
  assert.ok(cv.ctx.__calls.length > before);
});

test('fx entries are processed once per uid', () => {
  const r = createRenderer(mockCanvas());
  const s = fakeSnapshot({ t: 3 });
  r.draw(s, meta, 0.016);
  r.draw(fakeSnapshot({ t: 3.01 }), meta, 0.016); // same uid 100 again
  r.draw(fakeSnapshot({ t: 3.02 }), meta, 0.016);
});

test('title scene draws and is deterministic', () => {
  assert.deepEqual(titleSnapshot(4.2), titleSnapshot(4.2));
  const cv = mockCanvas(), r = createRenderer(cv);
  drawTitle(r, 1.5, 0.016);
  assert.ok(cv.ctx.__calls.includes('arc'));
});

test('art that throws is contained', () => {
  const r = createRenderer(mockCanvas());
  const s = fakeSnapshot({ levelId: 'l99-nope' });
  r.draw(s, { stage: 'l99-nope' }, 0.016);
});
