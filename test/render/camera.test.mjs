import test from 'node:test';
import assert from 'node:assert/strict';
import { onScreen, sortDrawList, createHitStop, planEffect } from '../../src/render/camera.js';
import { sheetFrame } from '../../src/render/sprites.js';
import { unlockedLevels, markCleared, nextLevelId, isLastLevel, unlockedAssists, inputFromActions, KEYMAP } from '../../src/render/progress.js';
import { LEVEL_IDS } from '../../src/core/defs.js';

test('onScreen culls by projected x', () => {
  assert.equal(onScreen(1000, 150, 900), true);
  assert.equal(onScreen(5000, 150, 900), false);
  assert.equal(onScreen(100, 150, 900), false);
});
test('sortDrawList: z then y then insertion order', () => {
  const l = [{ id: 'a', z: 200, y: 0 }, { id: 'b', z: 100, y: 50 }, { id: 'c', z: 100, y: 0 }, { id: 'd', z: 100, y: 0 }];
  assert.deepEqual(sortDrawList(l).map((e) => e.id), ['c', 'd', 'b', 'a']);
});
test('hit-stop holds for N frames then releases, capped at 6', () => {
  const h = createHitStop(); h.request(3);
  assert.deepEqual([h.step(), h.step(), h.step(), h.step()], [true, true, true, false]);
  h.request(50); assert.equal(h.left, 6);
});
test('planEffect: heavy hit freezes 3 frames; light does not; unknown is empty', () => {
  assert.equal(planEffect('hit', { heavy: true, dmg: 9 }).stop, 3);
  assert.equal(planEffect('hit', { dmg: 3 }).stop, 0);
  assert.equal(planEffect('cure', { score: 500 }).popups[0].text, 'PRESCRIPTION FILLED!');
  assert.deepEqual(planEffect('nope'), { stop: 0, shake: 0, flash: null, bursts: [], popups: [] });
});
test('sheetFrame: looping vs one-shot poses and idle fallback', () => {
  const sheet = { frameW: 100, frameH: 200, poses: { idle: { row: 0, frames: 4, fps: 8 }, attack1: { row: 2, frames: 5 } } };
  assert.deepEqual(sheetFrame(sheet, 'idle', 0, 0.26), { sx: 200, sy: 0, w: 100, h: 200 });
  assert.equal(sheetFrame(sheet, 'attack1', 0.99, 5).sx, 400);
  assert.equal(sheetFrame(sheet, 'attack1', 0, 5).sy, 400);
  assert.equal(sheetFrame(sheet, 'wat', 0, 0).sy, 0);
  assert.equal(sheetFrame(null, 'idle', 0, 0), null);
});
test('progression: unlock, mark, next, last', () => {
  assert.deepEqual(unlockedLevels(LEVEL_IDS, 0), [LEVEL_IDS[0]]);
  assert.equal(unlockedLevels(LEVEL_IDS, 3).length, 4);
  assert.equal(unlockedLevels(LEVEL_IDS, 999).length, 13);
  assert.equal(unlockedLevels(LEVEL_IDS, 'x').length, 1);
  assert.equal(markCleared(LEVEL_IDS, 0, 'l03-cafe'), 3);
  assert.equal(markCleared(LEVEL_IDS, 5, 'l01-pharmacy'), 5);
  assert.equal(markCleared(LEVEL_IDS, 2, 'bogus'), 2);
  assert.equal(nextLevelId(LEVEL_IDS, 'l01-pharmacy'), 'l02-main-store');
  assert.equal(nextLevelId(LEVEL_IDS, 'l13-loading-docks'), null);
  assert.ok(isLastLevel(LEVEL_IDS, 'l13-loading-docks'));
});
test('assists unlock after their level', () => {
  assert.deepEqual(unlockedAssists(LEVEL_IDS, 0), ['super-colby']);
  assert.deepEqual(unlockedAssists(LEVEL_IDS, 4), ['super-colby', 'cujo']);
  assert.equal(unlockedAssists(LEVEL_IDS, 9).length, 3);
});
test('keymap -> input', () => {
  assert.equal(KEYMAP.KeyZ, 'attack');
  assert.deepEqual(inputFromActions(new Set(['right', 'up', 'attack'])), { dx: 1, dz: -1, attack: true, jump: false, throw: false, special: false, assist: false });
  assert.equal(inputFromActions(new Set(['left', 'right'])).dx, 0);
});
