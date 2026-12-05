import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../../src/sim/game.js';
import { createBot } from '../../src/sim/autopilot.js';
import { DT } from '../../src/core/defs.js';

const arena = JSON.parse(readFileSync(new URL('./fixtures/arena.json', import.meta.url), 'utf8'));

function bossGame() {
  const lv = structuredClone(arena);
  lv.waves[0].spawns[0].type = 'line-cutter-lou'; lv.waves[0].boss = true;
  const g = createGame({ seed: 1, level: lv });
  for (let i = 0; i < 600 && !g.snapshot().boss; i++) g.update(DT, {});
  return g;
}

test('boss pinned at the frame edge steps back toward centre', () => {
  const g = bossGame();
  for (let i = 0; i < 240; i++) g.update(DT, {});
  const b = g.state.foes.find((f) => f.boss);
  b.state = 'idle'; b.cd = 5; b.t = 0;
  b.x = g.state.cam.x + 1280 * 0.8; // pinned on the clamp line
  const x0 = b.x;
  for (let i = 0; i < 60; i++) g.update(DT, {});
  assert.ok(b.x < x0 - 20, `boss stepped back (${x0} -> ${b.x})`);
  assert.ok(b.x >= g.state.cam.x + 110);
});

test('bot fights the boss from the centre side and does not shove it into the edge', () => {
  const g = bossGame(), bot = createBot({ skill: 2, seed: 3 });
  let pinned = 0, n = 0, pastBoss = 0;
  for (let i = 0; i < 60 * 25; i++) {
    g.update(DT, bot.decide(g));
    const b = g.state.foes.find((f) => f.boss);
    if (!b || b.state === 'ko' || b.state === 'enter') continue;
    n++;
    if (b.x >= g.state.cam.x + 1280 * 0.8 - 2) pinned++;
    if (g.state.p.x > b.x + 10 && b.x > g.state.cam.x + 640) pastBoss++;
  }
  assert.ok(n > 0);
  assert.ok(pinned / n < 0.25, `boss pinned ${pinned}/${n} ticks`);
  assert.ok(pastBoss / n < 0.1, `bot stood past the boss ${pastBoss}/${n} ticks`);
});
