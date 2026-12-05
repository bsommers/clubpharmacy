import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../../src/sim/game.js';
import { DT } from '../../src/core/defs.js';

const arena = JSON.parse(readFileSync(new URL('./fixtures/arena.json', import.meta.url), 'utf8'));

function bossGame() {
  const lv = structuredClone(arena);
  lv.waves[0].spawns[0].type = 'line-cutter-lou'; lv.waves[0].boss = true;
  const g = createGame({ seed: 1, level: lv });
  for (let i = 0; i < 600 && !g.snapshot().boss; i++) g.update(DT, {});
  return g;
}

test('boss fight: the boss stays inside the camera window, even when knocked down', () => {
  const g = bossGame();
  assert.ok(g.snapshot().boss, 'boss spawned');
  for (let i = 0; i < 60 * 12; i++) {
    g.update(DT, { attack: i % 6 < 3 });
    const b = g.state.foes.find((f) => f.boss);
    if (!b || b.state === 'enter' || b.state === 'ko') continue;
    assert.ok(b.x >= g.state.cam.x + 100 && b.x <= g.state.cam.x + 1280 * 0.8, `boss x ${b.x} cam ${g.state.cam.x} (${b.state})`);
  }
});

test('boss fight: knocked-down / ko boss is clamped inside the frame and the camera settles it under ~70 %', () => {
  const g = bossGame();
  for (let i = 0; i < 240; i++) g.update(DT, {});
  const b = g.state.foes.find((f) => f.boss);
  // fling the boss to the far right edge in a down state, then let the camera catch up
  b.x = g.state.cam.x + 5000; b.state = 'down'; b.t = 0; b.dur = 3;
  g.update(DT, {});
  assert.ok(b.x <= g.state.cam.x + 1280 * 0.8 + 1e-6, 'clamped at the frame edge on the first tick');
  for (let i = 0; i < 90; i++) g.update(DT, {});
  const frac = (b.x - g.state.cam.x) / 1280;
  const maxed = g.state.cam.x >= g.state.cam.lockLo + 480 - 1e-6;
  assert.ok(frac <= 0.7 + 1e-6 || maxed, `boss at ${(frac * 100).toFixed(0)} %`);
  b.state = 'ko'; b.t = 0; b.dur = 5; b.x = g.state.cam.x + 5000;
  g.update(DT, {});
  assert.ok(b.x <= g.state.cam.x + 1280 * 0.8 + 1e-6, 'ko slide stays in frame');
});

test('boss fight: camera is deterministic and never leaves level bounds', () => {
  const trace = () => { const g = bossGame(); const xs = []; for (let i = 0; i < 300; i++) { g.update(DT, {}); xs.push(g.state.cam.x); } return { xs, g }; };
  const a = trace(), b = trace();
  assert.deepEqual(a.xs, b.xs);
  for (const x of a.xs) assert.ok(x >= 0 && x <= a.g.state.cam.lockHi + 1e-6 && x <= a.g.state.cam.maxX + 480 + 1e-6);
});
