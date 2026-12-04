// createAudio(bus): lazy WebAudio front-end for Mams Club. Subscribes to the sim bus events (ARCHITECTURE.md 4.6/9).
import { describeSfx, scheduleVoices, scheduleSong, describeSong } from '../kits/audio-kit/index.js';
import { SFX, EVENT_SFX } from './sfx.js';
import { songFor } from './songs.js';
import { assertFlavor, flavorVoices } from './flavor.js';

export { SFX, SFX_NAMES } from './sfx.js';
export { SONGS, SONG_IDS, songFor } from './songs.js';

/** Drum hits of a song pass as SFX-style voices (the kit's live player skips drums). */
export function drumVoices(song) {
  const out = [];
  for (const e of describeSong(song).events) {
    if (e.kind !== 'drum') continue;
    const g = e.vel;
    if (e.d === 'k') out.push({ src: 'sine', t: e.t, dur: 0.18, gain: 0.5 * g, att: 0.002, f: [150, 45] });
    else if (e.d === 't') out.push({ src: 'sine', t: e.t, dur: 0.22, gain: 0.32 * g, att: 0.002, f: [230, 110] });
    else if (e.d === 's') out.push({ src: 'noise', t: e.t, dur: 0.12, gain: 0.2 * g, att: 0.002, f: 1, filters: [{ type: 'hp', f: 1400, q: 0.7 }] });
    else out.push({ src: 'noise', t: e.t, dur: 0.04, gain: 0.07 * g, att: 0.002, f: 1, filters: [{ type: 'hp', f: 6500, q: 0.7 }] });
  }
  return out;
}

export function createAudio(bus, { ctxFactory, random = Math.random, setTimer = globalThis.setInterval, clearTimer = globalThis.clearInterval } = {}) {
  let ctx = null, master = null, musicBus = null, sfxBus = null, muted = false;
  const vol = { music: 0.5, sfx: 0.8 };
  let wanted = null, levelMusic = null, playing = null, timer = null, flavor = 'default';
  const cache = new Map();

  const applyGains = () => {
    if (!ctx) return;
    master.gain.value = muted ? 0 : 1; musicBus.gain.value = vol.music * 0.5; sfxBus.gain.value = vol.sfx;   // music sits under SFX
  };
  const voicesOf = (name) => {
    if (!cache.has(name)) cache.set(name, describeSfx(SFX, name));
    return cache.get(name);
  };
  function play(name) {
    if (!ctx || muted || !Object.hasOwn(SFX, name)) return;
    try { scheduleVoices(ctx, sfxBus, flavorVoices(voicesOf(name), flavor), ctx.currentTime + 0.01, { gain: 0.9 + random() * 0.2 }); } catch { /* audio must never crash the game */ }
  }
  function stopMusic() {
    if (timer != null) { clearTimer(timer); timer = null; }
    if (playing) { for (const h of playing.handles) h.stop?.(); playing = null; }
  }
  function schedulePass(song, t) {
    const pg = ctx.createGain(); pg.connect(musicBus);              // per-pass bus: disconnecting it silences queued drums too
    const h = scheduleSong(ctx, pg, song, t), len = h.length;
    scheduleVoices(ctx, pg, flavorVoices(drumVoices(song), flavor), t, { gain: 1 });
    return { handles: [h, { stop() { try { pg.disconnect(); } catch { /* gone */ } } }], len, end: t + len };
  }
  function startMusic(id) {
    stopMusic();
    const song = id ? songFor(id) : null;
    if (!ctx || !song) return;
    const first = schedulePass(song, ctx.currentTime + 0.05);
    playing = { id, handles: [...first.handles], next: first.end, song };
    timer = setTimer(() => {
      if (!playing || !ctx) return;
      if (ctx.currentTime > playing.next - 1.0) { const p = schedulePass(playing.song, playing.next); playing.handles = [...playing.handles.slice(-2), ...p.handles]; playing.next = p.end; }
    }, 250);
  }
  // PA "ding-dong": two descending bell notes (routed through flavorVoices, so 'chip' turns the sines into triangles)
  const CHIME = [{ src: 'sine', t: 0, dur: 0.5, gain: 0.35, att: 0.005, f: 784 }, { src: 'sine', t: 0.28, dur: 0.8, gain: 0.35, att: 0.005, f: 622 }];
  function chime() {
    if (!ctx || muted) return;
    try { scheduleVoices(ctx, sfxBus, flavorVoices(CHIME, flavor), ctx.currentTime + 0.01, { gain: 0.9 + random() * 0.2 }); } catch { /* audio must never crash the game */ }
  }
  const api = {
    chime,
    unlock() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume?.(); return; }
      try {
        const make = ctxFactory || (() => new (globalThis.AudioContext || globalThis.webkitAudioContext)());
        ctx = make(); master = ctx.createGain(); musicBus = ctx.createGain(); sfxBus = ctx.createGain();
        musicBus.connect(master); sfxBus.connect(master); master.connect(ctx.destination); applyGains();
        if (ctx.state === 'suspended') ctx.resume?.();
        if (wanted) startMusic(wanted);
      } catch { ctx = null; }
    },
    setMusic(id) { wanted = id || null; if (ctx) startMusic(wanted); },
    setVolume(v = {}) { if (typeof v.music === 'number') vol.music = Math.min(1, Math.max(0, v.music)); if (typeof v.sfx === 'number') vol.sfx = Math.min(1, Math.max(0, v.sfx)); applyGains(); },
    mute(b) { muted = !!b; applyGains(); },
    setFlavor(name) { flavor = assertFlavor(name); },
    play,
    get playingMusic() { return playing ? playing.id : wanted; },
  };
  if (bus && bus.on) {
    for (const [ev, sfx] of Object.entries(EVENT_SFX)) bus.on(ev, (p) => { const n = typeof sfx === 'function' ? sfx(p) : sfx; if (n) play(n); });
    bus.on('level-start', (p) => { levelMusic = (p && p.music) || (p && p.levelId) || null; api.setMusic(levelMusic); });
    bus.on('boss', () => api.setMusic('boss'));
    bus.on('boss-down', () => api.setMusic(levelMusic));
    bus.on('win', () => api.setMusic('ending'));
    bus.on('lose', () => api.setMusic(null));
  }
  return api;
}
