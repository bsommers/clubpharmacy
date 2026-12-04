import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENDING, TIPS, PA_LINES, GAMEOVER_QUIPS, pickTip, pickQuip, paLines, paLine } from '../../src/story/dialogue.js';
import { LEVEL_IDS } from '../../src/core/defs.js';

const all = [ENDING.title, ...ENDING.lines, ENDING.signoff, ...TIPS, ...GAMEOVER_QUIPS, ...Object.values(PA_LINES).flat()];

test('every line is non-empty, single-line and at most 90 characters', () => {
  for (const l of all) { assert.equal(typeof l, 'string'); assert.ok(l.trim().length > 0); assert.ok(l.length <= 90, l); assert.ok(!l.includes('\n'), l); }
});
test('every level has its own PA lines, and no PA key is unknown', () => {
  for (const id of LEVEL_IDS) assert.ok(PA_LINES[id]?.length >= 1, id);
  for (const k of Object.keys(PA_LINES)) assert.ok(k === 'any' || LEVEL_IDS.includes(k), k);
});
test('pickers are deterministic, total and wrap for any integer', () => {
  for (const n of [0, 1, 7, -1, -99, 1e9, NaN, undefined, 3.7]) {
    assert.ok(TIPS.includes(pickTip(n))); assert.ok(GAMEOVER_QUIPS.includes(pickQuip(n)));
    assert.ok(paLines('l03-cafe').includes(paLine('l03-cafe', n)));
  }
  assert.equal(pickTip(2), pickTip(2 + TIPS.length));
  assert.equal(paLines('nope').length, PA_LINES.any.length);
  assert.deepEqual(paLines('l01-pharmacy').slice(0, PA_LINES['l01-pharmacy'].length), [...PA_LINES['l01-pharmacy']]);
});
test('data is frozen', () => { assert.ok(Object.isFrozen(ENDING) && Object.isFrozen(TIPS) && Object.isFrozen(PA_LINES)); });
