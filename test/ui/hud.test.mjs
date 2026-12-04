import test from 'node:test';
import assert from 'node:assert/strict';
import { formatScore, formatTime, screenState, revealText, titleCardAlpha, wrapText, hpFraction, hpColor, comboScale, createStats, createHud } from '../../src/ui/hud.js';
import { fakeSnapshot, mockCtx } from '../render/fixtures/snapshot.mjs';

test('formatters', () => {
  assert.equal(formatScore(123.9), '0000123');
  assert.equal(formatScore(-5), '0000000');
  assert.equal(formatScore(undefined), '0000000');
  assert.equal(formatTime(75.4), '1:15');
  assert.equal(formatTime(-1), '0:00');
});
test('screenState', () => {
  assert.equal(screenState({ outcome: null }), 'playing');
  assert.equal(screenState({ outcome: { win: true } }, false), 'clear');
  assert.equal(screenState({ outcome: { win: true } }, true), 'ending');
  assert.equal(screenState({ outcome: { win: false, reason: 'dead' } }), 'gameover');
  assert.equal(screenState(null), 'playing');
});
test('text helpers', () => {
  assert.equal(revealText('hello', 0.1), 'hell'.slice(0, 4));
  assert.equal(revealText('hello', 10), 'hello');
  assert.deepEqual(wrapText('aaa bbb ccc', 7), ['aaa bbb', 'ccc']);
  assert.deepEqual(wrapText('', 10), []);
});
test('title card fades in and out', () => {
  assert.equal(titleCardAlpha(0), 0);
  assert.equal(titleCardAlpha(1), 1);
  assert.ok(titleCardAlpha(3) > 0 && titleCardAlpha(3) < 1);
  assert.equal(titleCardAlpha(4), 0);
});
test('hp helpers and combo pop', () => {
  assert.equal(hpFraction(50, 100), 0.5);
  assert.equal(hpFraction(5, 0), 0);
  assert.equal(hpColor(0.9), '#3fb950'); assert.equal(hpColor(0.1), '#e63946');
  assert.ok(comboScale(3, 0) > 1); assert.equal(comboScale(3, 1), 1); assert.equal(comboScale(1, 0), 1);
});
test('stats count ko and cure events', () => {
  const s = createStats(); s.onEvent('ko'); s.onEvent('ko'); s.onEvent('cure'); s.onEvent('hit');
  assert.deepEqual([s.kos, s.cures], [2, 1]); s.reset(); assert.equal(s.kos, 0);
});
test('hud draws every screen state without throwing', () => {
  const hud = createHud(), ctx = mockCtx(), meta = { title: 'Main Store', subtitle: 'Aisle of doom', order: 2 };
  hud.draw(ctx, fakeSnapshot({ t: 1 }), meta, { dt: 0.016 });
  hud.draw(ctx, fakeSnapshot({ outcome: { win: true } }), meta, {});
  hud.draw(ctx, fakeSnapshot({ outcome: { win: true } }), meta, { isLast: true });
  hud.draw(ctx, fakeSnapshot({ outcome: { win: false, reason: 'dead' } }), meta, {});
  hud.draw(ctx, fakeSnapshot({ dialogue: null, boss: null, cam: {}, player: {} }), undefined, {});
  hud.draw(ctx, null, meta, {});
  assert.ok(ctx.__calls.length > 50);
});
