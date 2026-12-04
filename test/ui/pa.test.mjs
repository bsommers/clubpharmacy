import test from 'node:test';
import assert from 'node:assert/strict';
import { createPA, isPete, PA_TUNING } from '../../src/ui/pa.js';
import { paLine } from '../../src/story/dialogue.js';

const calm = { t: 10, dialogue: null, boss: null, banner: null, outcome: null };
const talk = { ...calm, dialogue: { who: 'ned', text: 'hi' } };
function run(pa, secs, snap = calm, o = {}, dt = 0.1) {
  let last = null;
  for (let t = 0; t < secs - 1e-9; t += dt) last = pa.update(dt, snap, o) ?? last;
  return last;
}

test('first announcement ~3s after the intro ends, with a chime', () => {
  const pa = createPA({ levelId: 'l01-pharmacy', seed: 1 });
  assert.equal(run(pa, 5, talk), null);                       // intro still talking
  assert.equal(pa.update(1, calm), null);
  assert.equal(pa.update(1.5, calm), null);
  const b = pa.update(1, calm);                               // 3.5s after intro
  assert.ok(b && b.title === 'DING-DONG' && b.text === paLine('l01-pharmacy', 1));
  assert.deepEqual(pa.drain(), ['chime']); assert.deepEqual(pa.drain(), []);
});

test('rate limited to once per 20s; a wave retriggers after the gap', () => {
  const pa = createPA({ levelId: 'l02-main-store', seed: 3 });
  run(pa, 4); assert.equal(pa.count, 1);
  pa.update(0.1, calm, { events: ['wave'] }); assert.equal(pa.count, 1);   // too soon
  run(pa, 10); assert.equal(pa.count, 1);
  run(pa, 10); assert.equal(pa.count, 2);                                   // pending wave fires once 20s have passed
  run(pa, 30); assert.equal(pa.count, 2);                                  // no wave, no more
  pa.update(0.1, calm, { events: [{ type: 'wave' }] }); assert.equal(pa.count, 3);
});

test('deterministic per level and seed', () => {
  const a = createPA({ levelId: 'l13-loading-docks', seed: 7 }), b = createPA({ levelId: 'l13-loading-docks', seed: 7 });
  assert.deepEqual(run(a, 5), run(b, 5));
  assert.notEqual(run(createPA({ levelId: 'l13-loading-docks', seed: 7 }), 5).text, run(createPA({ levelId: 'l13-loading-docks', seed: 8 }), 5).text);
});

test('suppressed during dialogue, boss, boss taunt and pause', () => {
  for (const [name, snap, o] of [['dialogue', talk, {}], ['boss', { ...calm, boss: { name: 'x' } }, {}], ['taunt', { ...calm, banner: { text: 'hey' } }, {}], ['pause', calm, { paused: true }]]) {
    const pa = createPA({ levelId: 'l01-pharmacy', seed: 1 });
    pa.update(0.1, talk);
    assert.equal(run(pa, 10, snap, o), null, name); assert.equal(pa.count, 0, name);
  }
});

test('banner retracts when dialogue starts mid-announcement, and the hold time is not lost', () => {
  const pa = createPA({ levelId: 'l01-pharmacy', seed: 1 });
  run(pa, 4); assert.equal(pa.count, 1);
  run(pa, 2, talk); assert.equal(pa.update(0.1, talk), null);
  assert.ok(run(pa, 1, calm));
});

test('Pete lines are flagged', () => {
  assert.ok(isPete('This is Perring Parkway Pete.')); assert.ok(!isPete('Petersburg sale'));
  const pa = createPA({ levelId: 'l13-loading-docks', seed: 0 }); // index 0: dock line, no Pete; index 1: Pete
  run(pa, 4); const b = run(createPA({ levelId: 'l13-loading-docks', seed: 1 }), 4);
  assert.equal(b.pete, true); assert.ok(PA_TUNING.hold > 0);
});
