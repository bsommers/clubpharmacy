import test from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, parseSegments } from '../../tools/record-demo.mjs';

test('parseSegments parses level:style:seconds', () => {
  assert.deepEqual(parseSegments('l01-pharmacy:toon:14,l07-rotisserie:pixel16:12'), [
    { level: 'l01-pharmacy', style: 'toon', seconds: 14 }, { level: 'l07-rotisserie', style: 'pixel16', seconds: 12 }]);
});
test('parseSegments rejects bad input', () => {
  assert.throws(() => parseSegments(''));
  assert.throws(() => parseSegments('l01-pharmacy:neon:5'));
  assert.throws(() => parseSegments('l01-pharmacy:toon:0'));
  assert.throws(() => parseSegments('bogus:toon:5'));
});
test('parseArgs defaults and overrides', () => {
  const o = parseArgs(['--segments', 'l01-pharmacy:toon:5', '--out', 'x.mp4', '--fps=24', '--size', '640x360', '--webm']);
  assert.equal(o.fps, 24); assert.equal(o.W, 640); assert.equal(o.H, 360); assert.equal(o.webm, true);
  assert.match(o.url, /autostart=1&bot=1&seed=1/);
});
test('parseArgs errors', () => {
  assert.throws(() => parseArgs(['--segments', 'l01-pharmacy:toon:5']), /--out/);
  assert.throws(() => parseArgs(['--out', 'x.mp4']), /--segments/);
  assert.throws(() => parseArgs(['--bogus', '1']), /unknown/);
  assert.throws(() => parseArgs(['--segments', 'l01-pharmacy:toon:5', '--out', 'x.mp4', '--size', 'big']), /size/);
});
