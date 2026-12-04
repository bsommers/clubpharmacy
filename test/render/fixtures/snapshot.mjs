// Fake sim snapshot (ARCHITECTURE.md 4.5) + a recording mock 2D context, so render/HUD code runs in Node.
export function fakeSnapshot(over = {}) {
  return {
    t: 12.5, ticks: 750, levelId: 'l02-main-store', score: 12340, outcome: null, lives: 2, combo: 4, banner: { text: 'WAVE 2', t: 1 },
    cam: { x: 1800, locked: true, go: true }, length: 6000,
    player: { id: 'ned', x: 2100, y: 0, z: 180, hp: 62, maxHp: 100, face: 1, state: 'attack', pose: 'attack2', phase: 0.4, flash: 0, inv: 0, bags: 5, meter: 100, assistId: 'super-colby', speedBoost: 0 },
    actors: [
      { uid: 1, id: 'impatient-patient', team: 'foe', x: 2300, y: 0, z: 150, face: -1, hp: 10, maxHp: 30, pose: 'walk', phase: 0, flash: 0.1, boss: false, name: 'Patient', calm: false },
      { uid: 2, id: 'cart-rammer', team: 'foe', x: 2500, y: 0, z: 220, face: -1, hp: 40, maxHp: 40, pose: 'attack1', phase: 0.2, flash: 0 },
      { uid: 3, id: 'line-cutter-lou', team: 'foe', x: 2700, y: 0, z: 120, face: -1, hp: 200, maxHp: 300, pose: 'idle', phase: 0, boss: true, name: 'Line Cutter Lou' },
      { uid: 4, id: 'super-colby', team: 'ally', x: 2000, y: 80, z: 100, face: 1, hp: 1, maxHp: 1, pose: 'idle', phase: 0 },
      { uid: 5, id: 'not-a-real-char', team: 'foe', x: 99999, y: 0, z: 100, face: 1, hp: 1, maxHp: 1, pose: 'bogus', phase: 0 },
    ],
    projectiles: [{ uid: 6, kind: 'rx-bag', x: 2200, y: 60, z: 180, vx: 300, face: 1, t: 0.2 }, { uid: 7, kind: 'unknown-kind', x: 2400, y: 40, z: 150, vx: -200, face: -1, t: 0 }],
    pickups: [{ uid: 8, kind: 'chicken', x: 2250, z: 200, t: 5 }, { uid: 9, kind: 'mystery', x: 2260, z: 210, t: 1 }],
    props: [{ uid: 10, kind: 'cart', x: 2050, z: 90, hp01: 1, broken: false }, { uid: 11, kind: 'crate', x: 2150, z: 100, hp01: 0, broken: true }],
    hazards: [{ uid: 12, kind: 'germ', x: 2350, z: 160, r: 60, t: 3 }],
    boss: { name: 'Line Cutter Lou', hp: 200, maxHp: 300 },
    dialogue: { who: 'ned', text: 'Everybody stay calm, I have your prescriptions right here in the bag!', t: 1.2 },
    fx: [{ uid: 100, type: 'hit', x: 2300, z: 150, dmg: 8, heavy: true }],
    ...over,
  };
}

/** Records the method names called; every property is a no-op function or settable value. */
export function mockCtx() {
  const calls = [];
  const store = {};
  const grad = { addColorStop() {} };
  const ctx = new Proxy(store, {
    get(t, k) {
      if (k === '__calls') return calls;
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
      if (k === 'measureText') return (s) => ({ width: String(s).length * 8 });
      if (k === 'canvas') return { width: 1280, height: 720 };
      return (...a) => { calls.push(k); return undefined; };
    },
    set(t, k, v) { t[k] = v; return true; },
    has(t, k) { return k === 'filter' || k in t; },
  });
  return ctx;
}
export function mockCanvas() { const ctx = mockCtx(); return { width: 1280, height: 720, getContext: () => ctx, ctx }; }
