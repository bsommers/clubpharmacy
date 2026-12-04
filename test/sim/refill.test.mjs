// Pharmacy auto-refill: below HERO.refill.reserve Rx bags, one bag comes back every HERO.refill.every seconds; never above the reserve.
import test from 'node:test';
import assert from 'node:assert/strict';
import { initState, step, snapshot } from '../../src/sim/game.js';
import { HERO } from '../../src/sim/roster.js';
import { LEVELS } from '../../src/levels/index.js';

const DT = 1 / 60, idle = {};
const run = (s, sec, f) => { for (let i = 0; i < Math.round(sec / DT); i++) { step(s, DT, idle); f?.(s); } };

test('refill tuning is sane', () => {
  assert.ok(HERO.refill.reserve >= 1 && HERO.refill.reserve <= HERO.maxBags);
  assert.ok(HERO.refill.every > 0);
});

test('an empty bag count refills to the reserve, one bag per interval, and stops there', () => {
  const s = initState(LEVELS[0], 1);
  s.p.bags = 0; s.p.refillT = 0;
  let max = 0; run(s, HERO.refill.every * (HERO.refill.reserve + 3) + 1, (st) => { max = Math.max(max, st.p.bags); });
  assert.equal(s.p.bags, HERO.refill.reserve);
  assert.equal(max, HERO.refill.reserve);
  assert.equal(snapshot(s).player.refill01, 0);
});

test('refill01 reports progress toward the next bag', () => {
  const s = initState(LEVELS[0], 1);
  run(s, 30); // past the intro dialogue (play is frozen while it shows)
  s.p.bags = 0; s.p.refillT = 0;
  run(s, HERO.refill.every / 2);
  const r = snapshot(s).player.refill01;
  assert.ok(r > 0.3 && r < 0.7, `refill01=${r}`);
});

test('at or above the reserve there is no refill', () => {
  const s = initState(LEVELS[0], 1);
  s.p.bags = HERO.refill.reserve + 1;
  run(s, HERO.refill.every * 3);
  assert.equal(s.p.bags, HERO.refill.reserve + 1);
});
