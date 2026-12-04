import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVEL_IDS, BOSSES } from '../../src/core/defs.js';
import { validateLevel } from '../../src/levels/level.js';
import { LEVELS } from '../../src/levels/index.js';
import { buildIndex } from '../../tools/gen-level-index.mjs';

const json = (id) => JSON.parse(readFileSync(new URL(`../../src/levels/${id}.json`, import.meta.url), 'utf8'));

test('every level JSON validates', () => {
  for (const id of LEVEL_IDS) assert.deepEqual([...validateLevel(json(id))], [], id);
});
test('index.js matches the JSON files, in LEVEL_IDS order', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), [...LEVEL_IDS]);
  for (const id of LEVEL_IDS) assert.deepEqual(LEVELS.find((l) => l.id === id), json(id));
  assert.equal(readFileSync(new URL('../../src/levels/index.js', import.meta.url), 'utf8'), buildIndex());
});
test('bosses and difficulty ramp', () => {
  const count = (l) => l.waves.reduce((n, w) => n + w.spawns.reduce((m, s) => m + s.count, 0), 0);
  for (const l of LEVELS) assert.ok(l.waves.at(-1).spawns.some((s) => s.type === BOSSES[l.id]));
  assert.ok(count(LEVELS[12]) > count(LEVELS[0]) * 2);
});
test('validator rejects bad levels', () => {
  const bad = json(LEVEL_IDS[0]);
  bad.waves[0].spawns[0].type = 'dragon';
  bad.waves.at(-1).boss = false;
  bad.intro[0].who = 'nobody';
  bad.intro[0].text = 'x'.repeat(91);
  bad.props[0].z = 999;
  const e = validateLevel(bad).join('\n');
  for (const s of ['dragon', 'boss:true', 'nobody', '91 chars', 'z must be']) assert.match(e, new RegExp(s));
  assert.ok(validateLevel(null).length);
  const unsorted = json(LEVEL_IDS[1]); [unsorted.waves[0], unsorted.waves[1]] = [unsorted.waves[1], unsorted.waves[0]];
  assert.match(validateLevel(unsorted).join('\n'), /sorted/);
});
test('unlocks and cameos', () => {
  assert.equal(json('l04-tire-shop').unlocks, 'cujo');
  assert.equal(json('l09-product-demos').unlocks, 'tripper-dipper');
  assert.deepEqual(json('l05-specials').npcs[0], { id: 'dumb-bunny', x: 700, z: 40, behavior: 'toss-carrots' });
});
