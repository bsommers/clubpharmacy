import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inlinedSheet, createSprites, SHEET_IDS } from '../../src/render/sprites.js';
import { spriteSheets } from '../../tools/build-web.mjs';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('inlinedSheet: reads globalThis.__SPRITE_SHEETS__-style maps, rejects malformed entries', () => {
  const sheet = { frameW: 2, frameH: 2, poses: { idle: { row: 0, frames: 1 } } };
  assert.deepEqual(inlinedSheet('ned', { __SPRITE_SHEETS__: { ned: { sheet, png: PNG } } }), { sheet, png: PNG });
  assert.equal(inlinedSheet('ned', {}), null);
  assert.equal(inlinedSheet('ned', { __SPRITE_SHEETS__: { ned: { sheet } } }), null);
  assert.equal(inlinedSheet('bob', { __SPRITE_SHEETS__: { ned: { sheet, png: PNG } } }), null);
});

test('createSprites: an inlined sheet is used without any fetch()', async () => {
  const sheet = { frameW: 4, frameH: 4, anchorX: 2, anchorY: 4, poses: { idle: { row: 0, frames: 1 } } };
  const saved = { fetch: globalThis.fetch, Image: globalThis.Image };
  let fetched = 0, srcSeen = null;
  globalThis.fetch = () => { fetched++; return Promise.reject(new Error('no network')); };
  globalThis.Image = class { set src(v) { srcSeen = v; queueMicrotask(() => this.onload?.()); } };
  try {
    const sp = createSprites(['ned'], { inlined: (id) => (id === 'ned' ? { sheet, png: PNG } : null) });
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(fetched, 0); assert.equal(srcSeen, PNG); assert.equal(sp.has('ned'), true);
    const calls = [];
    assert.equal(sp.draw({ drawImage: (...a) => calls.push(a) }, 'ned', { pose: 'idle', phase: 0, t: 0 }), true);
    assert.equal(calls.length, 1);
  } finally { Object.assign(globalThis, saved); }
});

test('createSprites: fetch failures are silent (no throw, no unhandled rejection, vector fallback)', async () => {
  const saved = { fetch: globalThis.fetch, Image: globalThis.Image };
  const rejections = [];
  const onRej = (e) => rejections.push(e);
  process.on('unhandledRejection', onRej);
  globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch (CORS)'));
  globalThis.Image = class { set src(_v) {} };
  try {
    const sp = createSprites(['ned'], { inlined: () => null });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(sp.has('ned'), false);
    assert.equal(sp.draw({}, 'ned', { pose: 'idle', phase: 0, t: 0 }), false);
    assert.deepEqual(rejections, []);
  } finally { process.off('unhandledRejection', onRej); Object.assign(globalThis, saved); }
});

test('createSprites: from file:// nothing is fetched when no sheet is inlined', async () => {
  const saved = { fetch: globalThis.fetch, Image: globalThis.Image, location: globalThis.location };
  let fetched = 0;
  globalThis.fetch = () => { fetched++; return Promise.reject(new Error('x')); };
  globalThis.Image = class {};
  globalThis.location = { protocol: 'file:' };
  try {
    createSprites(['ned'], { inlined: () => null });
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(fetched, 0);
  } finally { Object.assign(globalThis, saved); if (saved.location === undefined) delete globalThis.location; }
});

test('build-web spriteSheets(): inlines json + png data URL for every SHEET_ID that has both files', () => {
  const real = spriteSheets();
  for (const id of SHEET_IDS) {
    assert.ok(real[id], 'sheet inlined: ' + id);
    assert.equal(real[id].sheet.id, id);
    assert.match(real[id].png, /^data:image\/png;base64,[A-Za-z0-9+/=]{100,}$/);
  }
  const dir = fs.mkdtempSync(path.join(process.env.SCRATCH || os.tmpdir(), 'sheets-'));
  try {
    fs.mkdirSync(path.join(dir, 'a')); fs.mkdirSync(path.join(dir, 'b'));
    fs.writeFileSync(path.join(dir, 'a/sheet.json'), '{"frameW":1}'); fs.writeFileSync(path.join(dir, 'a/sheet.png'), Buffer.from([137, 80, 78, 71]));
    fs.writeFileSync(path.join(dir, 'b/sheet.json'), '{}'); // no png -> skipped
    const m = spriteSheets(dir, ['a', 'b', 'c']);
    assert.deepEqual(Object.keys(m), ['a']);
    assert.equal(m.a.png, 'data:image/png;base64,' + Buffer.from([137, 80, 78, 71]).toString('base64'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
