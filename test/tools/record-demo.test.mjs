import test from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, parseSegments } from '../../tools/record-demo.mjs';

test('parseSegments parses level:style:seconds', () => {
  assert.deepEqual(parseSegments('l01-pharmacy:toon:14,l07-rotisserie:pixel16:12'), [
    { level: 'l01-pharmacy', style: 'toon', seconds: 14, start: 0 }, { level: 'l07-rotisserie', style: 'pixel16', seconds: 12, start: 0 }]);
});
test('parseSegments parses the @start lead-in', () => {
  assert.deepEqual(parseSegments('l01-pharmacy:toon:12@20, l13-loading-docks:pixel16:14@108.5'), [
    { level: 'l01-pharmacy', style: 'toon', seconds: 12, start: 20 }, { level: 'l13-loading-docks', style: 'pixel16', seconds: 14, start: 108.5 }]);
  assert.equal(parseSegments('l01-pharmacy:toon:5@0')[0].start, 0);
});
test('parseSegments rejects bad input', () => {
  assert.throws(() => parseSegments(''));
  assert.throws(() => parseSegments('l01-pharmacy:neon:5'));
  assert.throws(() => parseSegments('l01-pharmacy:toon:0'));
  assert.throws(() => parseSegments('bogus:toon:5'));
  assert.throws(() => parseSegments('l01-pharmacy:toon:5@'), /@start/);
  assert.throws(() => parseSegments('l01-pharmacy:toon:5@-3'), /@start/);
  assert.throws(() => parseSegments('l01-pharmacy:toon:5@x'), /@start/);
  assert.throws(() => parseSegments('l01-pharmacy:toon:5@1@2'), /@start/);
  assert.throws(() => parseSegments('l01-pharmacy:toon:5:6'), /too many/);
});
test('parseArgs defaults and overrides', () => {
  const o = parseArgs(['--segments', 'l01-pharmacy:toon:5', '--out', 'x.mp4', '--fps=24', '--size', '640x360', '--webm']);
  assert.equal(o.fps, 24); assert.equal(o.W, 640); assert.equal(o.H, 360); assert.equal(o.webm, true);
  assert.equal(o.jobs, 1);
  assert.match(o.url, /autostart=1&bot=1&seed=1/);
});
test('parseArgs --jobs', () => {
  const base = ['--segments', 'l01-pharmacy:toon:5@2', '--out', 'x.mp4'];
  assert.equal(parseArgs([...base, '--jobs', '8']).jobs, 8);
  assert.equal(parseArgs([...base, '--jobs=3']).segs[0].start, 2);
  assert.throws(() => parseArgs([...base, '--jobs', '0']), /jobs/);
  assert.throws(() => parseArgs([...base, '--jobs', '1.5']), /jobs/);
  assert.throws(() => parseArgs([...base, '--jobs', 'x']), /jobs/);
});
test('parseArgs errors', () => {
  assert.throws(() => parseArgs(['--segments', 'l01-pharmacy:toon:5']), /--out/);
  assert.throws(() => parseArgs(['--out', 'x.mp4']), /--segments/);
  assert.throws(() => parseArgs(['--bogus', '1']), /unknown/);
  assert.throws(() => parseArgs(['--segments', 'l01-pharmacy:toon:5', '--out', 'x.mp4', '--size', 'big']), /size/);
});
