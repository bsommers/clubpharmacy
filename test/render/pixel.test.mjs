import test from 'node:test';
import assert from 'node:assert/strict';
import { createRenderer, pixelDepth } from '../../src/render/renderer.js';
import { fakeSnapshot, mockCanvas } from './fixtures/snapshot.mjs';
import { PVIEW } from '../../src/pixel/pix.js';

const meta = { id: 'l02-main-store', stage: 'l02-main-store' };

test('pixelDepth quantises to two steps', () => {
  assert.equal(pixelDepth(0.7), 0.85); assert.equal(pixelDepth(0.88), 0.85); assert.equal(pixelDepth(0.9), 1); assert.equal(pixelDepth(1.1), 1);
});

test('pixel16 renders into the low-res buffer and upscales it without smoothing', () => {
  const cv = mockCanvas(), buf = mockCanvas(); buf.width = PVIEW.w; buf.height = PVIEW.h;
  const r = createRenderer(cv, { style: 'pixel16', makeBuffer: () => buf });
  r.draw(fakeSnapshot(), meta, 1 / 60);
  assert.ok(buf.ctx.__calls.length > 10, 'scene drawn into the low-res buffer');
  const up = cv.ctx.__calls.find((c) => c === 'drawImage');
  assert.ok(up, 'buffer blitted to the main canvas');
  assert.equal(r.style, 'pixel16');
  r.setStyle('toon'); assert.equal(r.style, 'toon');
  r.draw(fakeSnapshot(), meta, 1 / 60);
});

test('pixel16 survives empty snapshots', () => {
  const buf = mockCanvas(), r = createRenderer(mockCanvas(), { style: 'pixel16', makeBuffer: () => buf });
  r.draw({ t: 0 }, meta, 0.016); r.draw({ t: 1, player: { x: 0, y: 0, z: 100 } }, undefined, 0.016);
});
