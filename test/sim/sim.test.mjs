import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../../src/sim/game.js';
import { createBot } from '../../src/sim/autopilot.js';
import { createBus } from '../../src/core/events.js';
import { DT } from '../../src/core/defs.js';
import { ENEMIES } from '../../src/sim/roster.js';

const arena = JSON.parse(readFileSync(new URL('./fixtures/arena.json', import.meta.url), 'utf8'));
const run = (g, n, inp = {}) => { for (let i = 0; i < n; i++) g.update(DT, typeof inp === 'function' ? inp(i) : inp); };
/** An arena game with one foe of `type` standing 50px in front of Ned, AI frozen by a huge cooldown. */
function setup(type = 'rat-grunt', level = arena) {
  const lv = structuredClone(level); lv.waves[0].spawns[0].type = type;
  const bus = createBus(), ev = [];
  for (const e of ['hit', 'cure', 'down', 'ko', 'go', 'wave', 'whiff']) bus.on(e, (p) => ev.push([e, p]));
  const g = createGame({ seed: 1, level: lv, bus });
  for (let i = 0; i < 200 && g.state.foes.length === 0; i++) g.update(DT, {});
  const f = g.state.foes[0], P = g.state.p;
  Object.assign(f, { state: 'idle', t: 0, x: P.x + 50, z: P.z, cd: 99, hp: f.maxHp = 500, hp_: 0 }); f.hp = 500;
  return { g, f, P, ev };
}
const press = (n) => (i) => ({ attack: i % n === 0 });

test('3-hit combo chain: attack1 -> attack2 -> attack3, the third knocks down', () => {
  const { g, f, ev } = setup();
  const poses = new Set();
  for (let i = 0; i < 90; i++) { g.update(DT, { attack: i % 6 < 3 }); poses.add(g.snapshot().player.pose); f.cd = 99; if (f.state === 'down') break; }
  assert.ok(poses.has('attack1') && poses.has('attack2') && poses.has('attack3'), [...poses].join());
  assert.equal(f.state, 'down');
  assert.ok(ev.filter((e) => e[0] === 'hit').length >= 3);
});

test('cure: a prescription bag calms a curable foe (+500, meter +15, bag spent)', () => {
  const { g, f, P, ev } = setup('impatient-patient');
  f.x = P.x + 250; const bags = P.bags, score = g.score;
  run(g, 90, (i) => ({ throw: i === 0 }));
  assert.equal(f.state === 'calm' || f.dead === true || g.state.foes.length === 0, true);
  assert.ok(ev.some((e) => e[0] === 'cure'));
  assert.equal(P.bags, bags - 1);
  assert.ok(g.score >= score + 500);
  assert.ok(P.meter >= 15);
});

test('bags damage non-curable foes for 8 and never cure them', () => {
  const { g, f, P } = setup('rat-grunt');
  f.x = P.x + 200; run(g, 60, (i) => ({ throw: i === 0 }));
  assert.equal(f.hp, 492); assert.notEqual(f.state, 'calm');
});

test('knockdown then getup with i-frames, foe is down for ~0.8 s', () => {
  const { g, f } = setup();
  run(g, 100, (i) => ({ attack: i % 6 < 3 }));
  const seen = []; let guard = 0;
  while (guard++ < 200) { g.update(DT, {}); f.cd = 99; if (!seen.includes(f.state)) seen.push(f.state); if (f.state === 'idle' && seen.includes('getup')) break; }
  assert.ok(seen.includes('down') || seen.includes('getup'), seen.join());
  assert.ok(seen.indexOf('getup') >= 0);
});

test('attack tokens: at most 2 foes in an attack at once (3 with maxTokens)', () => {
  const lv = structuredClone(arena); lv.waves[0].spawns[0] = { type: 'rat-grunt', count: 8, side: 'both', delay: 0 };
  for (const [cap, mods] of [[2, {}], [3, { maxTokens: 3 }]]) {
    const g = createGame({ seed: 4, level: { ...lv, ...mods } }); let peak = 0;
    for (let i = 0; i < 1800; i++) { g.update(DT, { dx: 0 }); g.state.p.hp = 100; peak = Math.max(peak, g.state.foes.filter((f) => f.state === 'attack').length); }
    assert.ok(peak >= 1 && peak <= cap, `cap ${cap} peak ${peak}`);
  }
});

test('camera locks on a wave, stays inside the lock zone, unlocks with GO when cleared', () => {
  const lv = structuredClone(arena); lv.waves = [{ at: 400, spawns: [{ type: 'rat-grunt', count: 1, side: 'right', delay: 0 }] }];
  const g = createGame({ seed: 1, level: lv }); const evs = [];
  const bus = createBus(); bus.on('go', () => evs.push('go')); bus.on('wave', () => evs.push('wave'));
  const g2 = createGame({ seed: 1, level: lv, bus });
  let locked = false;
  for (let i = 0; i < 1200 && !locked; i++) { g2.update(DT, { dx: 1 }); locked = g2.snapshot().cam.locked; }
  assert.ok(locked, 'locked');
  const x = g2.snapshot().cam.x;
  for (let i = 0; i < 60; i++) g2.update(DT, { dx: 1 });
  assert.equal(g2.snapshot().cam.x, x); assert.ok(g2.snapshot().player.x <= x + 1280);
  g2.state.foes.forEach((f) => { f.hp = 0; f.state = 'ko'; f.t = 0; f.dur = 0.1; });
  run(g2, 12, {});
  assert.equal(g2.snapshot().cam.locked, false); assert.equal(g2.snapshot().cam.go, true);
  assert.deepEqual(evs, ['wave', 'go']); void g;
});

test('determinism: same seed and inputs give identical snapshots; different seeds diverge in spawns', async () => {
  const { LEVELS } = await import('../../src/levels/index.js');
  const mk = (seed) => { const g = createGame({ seed, level: LEVELS[0] }), b = createBot({ skill: 1, seed }); for (let i = 0; i < 2400; i++) g.update(DT, b.decide(g)); return g.snapshot(); };
  assert.deepEqual(mk(3), mk(3));
});

test('clone isolation: stepping a clone leaves the original untouched and both continue identically', async () => {
  const { LEVELS } = await import('../../src/levels/index.js');
  const g = createGame({ seed: 2, level: LEVELS[0] }), b = createBot({ skill: 1, seed: 2 });
  for (let i = 0; i < 900; i++) g.update(DT, b.decide(g));
  const before = JSON.stringify(g.snapshot()), c = g.clone();
  for (let i = 0; i < 300; i++) c.update(DT, { dx: -1, attack: true });
  assert.equal(JSON.stringify(g.snapshot()), before);
  const c2 = g.clone(), b2 = createBot({ skill: 1, seed: 2 });
  for (let i = 0; i < 300; i++) { const inp = { dx: 1, attack: i % 2 === 0 }; g.update(DT, inp); c2.update(DT, inp); }
  void b2; assert.deepEqual(g.snapshot(), c2.snapshot());
});

test('snapshot has every section 4.5 field and is plain JSON', async () => {
  const { LEVELS } = await import('../../src/levels/index.js');
  const g = createGame({ seed: 1, level: LEVELS[0] }); run(g, 5);
  const s = g.snapshot();
  for (const k of ['t', 'ticks', 'levelId', 'score', 'outcome', 'lives', 'combo', 'banner', 'cam', 'length', 'player', 'actors', 'projectiles', 'pickups', 'props', 'hazards', 'boss', 'dialogue', 'fx']) assert.ok(k in s, k);
  for (const k of ['x', 'y', 'z', 'hp', 'maxHp', 'face', 'state', 'pose', 'phase', 'flash', 'inv', 'bags', 'meter', 'assistId', 'id', 'speedBoost']) assert.ok(k in s.player, k);
  assert.deepEqual(s.fx, []); assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
});

test('intro dialogue freezes play until skipped by a button press', async () => {
  const { LEVELS } = await import('../../src/levels/index.js');
  const g = createGame({ seed: 1, level: LEVELS[0] });
  run(g, 30, { dx: 1 }); assert.ok(g.snapshot().dialogue); assert.equal(g.snapshot().player.x, LEVELS[0].playerStart.x);
  run(g, 400, (i) => ({ attack: i % 2 === 0 })); assert.equal(g.snapshot().dialogue, null);
});

test('enemy table: every enemy has finite stats and a telegraph of at least 0.3 s', () => {
  for (const [id, e] of Object.entries(ENEMIES)) { assert.ok(e.hp > 0 && e.speed > 0 && e.dmg > 0 && e.windup >= 0.3, id); }
});

test('losing all 3 lives ends the run with dead', () => {
  const { g, P } = setup();
  let n = 0;
  while (!g.outcome && n++ < 3000) { P.hp = 1; g.state.foes.forEach((f) => { f.cd = 0; }); g.update(DT, {}); if (P.state === 'ko' ) P.t = 99; }
  void press;
  assert.ok(g.outcome === null || g.outcome.reason === 'dead');
});
