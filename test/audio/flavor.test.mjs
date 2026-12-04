import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLAVORS, assertFlavor, flavorSrc, flavorVoices } from '../../src/audio/flavor.js';
import { createAudio } from '../../src/audio/index.js';
import { SFX, SFX_NAMES } from '../../src/audio/sfx.js';
import { describeSfx } from '../../src/kits/audio-kit/index.js';

test('flavor names are exactly default and chip', () => {
  assert.deepEqual([...FLAVORS], ['default', 'chip']);
  assert.equal(assertFlavor('chip'), 'chip');
  assert.throws(() => assertFlavor('toon'), TypeError);
});

test('chip maps tonal waves to square/triangle; default is identity', () => {
  assert.equal(flavorSrc('saw', 'chip'), 'square');
  assert.equal(flavorSrc('sine', 'chip'), 'triangle');
  assert.equal(flavorSrc('square', 'chip'), 'square');
  assert.equal(flavorSrc('triangle', 'chip'), 'triangle');
  assert.equal(flavorSrc('saw', 'default'), 'saw');
  assert.equal(flavorSrc('sine', 'default'), 'sine');
});

test('flavorVoices: default returns the same array; chip rewrites tonal src and keeps noise', () => {
  const voices = [{ src: 'sine', dur: 0.1, gain: 1, f: 200 }, { src: 'noise', dur: 0.1, gain: 1, f: 1 }, { src: 'saw', dur: 0.1, gain: 1, f: 100 }];
  assert.equal(flavorVoices(voices, 'default'), voices);
  const chip = flavorVoices(voices, 'chip');
  assert.deepEqual(chip.map((v) => v.src), ['triangle', 'noise', 'square']);
  assert.equal(voices[0].src, 'sine', 'input not mutated');
  assert.equal(chip[0].f, 200);
});

test('every SFX has only square/triangle/noise voices under chip', () => {
  for (const name of SFX_NAMES) {
    for (const v of flavorVoices(describeSfx(SFX, name), 'chip')) assert.ok(['square', 'triangle', 'noise'].includes(v.src), `${name}: ${v.src}`);
  }
});

function fakeCtx() {
  const types = [];
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), connect() {}, disconnect() {}, start() {}, stop() {} });
  return {
    types, currentTime: 0, sampleRate: 8000, state: 'running', destination: {},
    createGain: node, createBiquadFilter: node, createBufferSource: node,
    createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }),
    createOscillator() { const o = node(); o.type = 'sine'; types.push(o); return o; },
  };
}

test('createAudio.setFlavor: chip sfx use square/triangle oscillators; default restores sine/saw voices', () => {
  const ctx = fakeCtx();
  const a = createAudio(null, { ctxFactory: () => ctx, setTimer: () => 0, clearTimer() {} });
  assert.throws(() => a.setFlavor('nope'), TypeError);
  a.unlock();
  a.setFlavor('chip');
  const n0 = ctx.types.length; a.play('hurt');
  const chipTypes = ctx.types.slice(n0).map((o) => o.type);
  assert.ok(chipTypes.length > 0 && chipTypes.every((t) => t === 'square' || t === 'triangle'), chipTypes.join(','));
  a.setFlavor('default');
  const n1 = ctx.types.length; a.play('hurt');
  assert.ok(ctx.types.slice(n1).some((o) => o.type === 'sawtooth'), 'default restores saw');
});
