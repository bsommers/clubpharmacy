import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LEVEL_IDS, EVENTS } from '../../src/core/defs.js';
import { describeSfx, renderVoices, renderSong, describeSong, pcmStats, toWav } from '../../src/kits/audio-kit/index.js';
import { SFX, SFX_NAMES, EVENT_SFX } from '../../src/audio/sfx.js';
import { SONGS, SONG_IDS, songFor } from '../../src/audio/songs.js';
import { createAudio, drumVoices } from '../../src/audio/index.js';
import { createBus } from '../../src/core/events.js';

const SR = 22050;
test('every level, boss, title and ending has a 16-32 bar song', () => {
  for (const id of [...LEVEL_IDS, 'boss', 'title', 'ending']) {
    const s = songFor(id); assert.ok(s, 'missing song ' + id);
    assert.ok(s.bars >= 16 && s.bars <= 32 && s.loop, id);
    assert.ok(describeSong(s).events.length > 50, id);
  }
  assert.equal(SONG_IDS.length, 16);
});
test('songs are distinct', () => {
  const sig = new Set(SONG_IDS.map((i) => JSON.stringify(SONGS[i].channels.lead.pat) + SONGS[i].bpm));
  assert.equal(sig.size, SONG_IDS.length);
});
test('every sfx renders non-silent, finite, peak <= 1', () => {
  for (const name of SFX_NAMES) {
    const pcm = renderVoices(describeSfx(SFX, name), SR), st = pcmStats(pcm);
    assert.ok(st.peak > 0.05, `${name} silent (${st.peak})`);
    assert.ok(st.peak <= 1, `${name} clipped`);
    assert.ok(![...pcm].some((x) => Number.isNaN(x)), `${name} NaN`);
    assert.ok(st.len / SR < 3, `${name} too long`);
  }
});
test('every event sfx name exists; events are real bus events', () => {
  for (const [ev, n] of Object.entries(EVENT_SFX)) {
    assert.ok(EVENTS.includes(ev), ev);
    for (const name of typeof n === 'function' ? [n({ heavy: true }), n({}), n({ kind: 'glass' }), n({ kind: 'wood' }), n({ id: 'cujo' }), n({ id: 'super-colby' })] : [n]) assert.ok(Object.hasOwn(SFX, name), name);
  }
});
test('song previews: 8 s, no NaN, peak <= 1, audible; WAVs written', () => {
  mkdirSync('out/audio', { recursive: true });
  for (const id of SONG_IDS) {
    const pcm = renderSong(SONGS[id], 44100, 8), st = pcmStats(pcm);
    assert.ok(![...pcm].some((x) => Number.isNaN(x)), id);
    assert.ok(st.peak <= 1 && st.peak > 0.3, `${id} peak ${st.peak}`);
    assert.ok(st.rms > 0.05 && st.rms < 0.4, `${id} rms ${st.rms}`);
    writeFileSync(`out/audio/${id}.wav`, toWav(pcm));
  }
});
test('deterministic songs', () => {
  assert.deepEqual(SONGS.boss, songFor('boss'));
  assert.deepEqual(renderSong(SONGS.title, SR, 2), renderSong(SONGS.title, SR, 2));
  assert.ok(drumVoices(SONGS.boss).length > 100);
});
function fakeCtx() {
  const log = { osc: 0 };
  const node = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: {}, pan: {}, connect() {}, disconnect() {}, start() {}, stop() {} });
  return { log, currentTime: 0, sampleRate: 8000, state: 'running', destination: {}, createGain: node, createOscillator: () => (log.osc++, node()), createBiquadFilter: node,
    createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }), createBufferSource: node };
}
test('createAudio: headless bus wiring does not throw and plays sfx/music after unlock', () => {
  const bus = createBus(), ctx = fakeCtx(), timers = [];
  const a = createAudio(bus, { ctxFactory: () => ctx, setTimer: (f) => (timers.push(f), timers.length), clearTimer() {} });
  for (const e of EVENTS) bus.emit(e, { heavy: true, kind: 'glass', id: 'cujo', music: 'l03-cafe' });   // before unlock: silent no-ops
  a.unlock(); a.setVolume({ music: 0.3, sfx: 1 }); a.mute(false);
  bus.emit('level-start', { levelId: 'l03-cafe', music: 'l03-cafe' });
  assert.equal(a.playingMusic, 'l03-cafe');
  const before = ctx.log.osc; bus.emit('hit', { heavy: false }); assert.ok(ctx.log.osc > before);
  bus.emit('boss', {}); assert.equal(a.playingMusic, 'boss'); bus.emit('boss-down', {}); assert.equal(a.playingMusic, 'l03-cafe');
  ctx.currentTime = 100; timers.forEach((f) => f()); a.mute(true); a.setMusic(null);
});
