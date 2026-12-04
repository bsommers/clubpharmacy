// SFX recipe table for Mams Club: Ned the Pharmacist. audio-kit format: name -> (v, {arp, midiHz}) => void.
import { DEFAULT_SFX } from '../kits/audio-kit/index.js';

const noise = (t, dur, gain, filters, extra = {}) => ({ src: 'noise', t, dur, gain, f: 1, filters, ...extra });

export const SFX = {
  ...DEFAULT_SFX,
  punchLight: (v) => { v({ src: 'sine', dur: 0.1, gain: 0.4, f: [220, 70] }); v(noise(0, 0.07, 0.22, [{ type: 'bp', f: 1800, q: 0.8 }])); },
  punchHeavy: (v) => {
    v({ src: 'sine', dur: 0.22, gain: 0.55, f: [150, 40] }); v(noise(0, 0.14, 0.3, [{ type: 'lp', f: 1400, q: 0.7 }]));
    v({ src: 'saw', t: 0.01, dur: 0.1, gain: 0.14, f: [320, 90], filters: [{ type: 'lp', f: 900, q: 1 }] });
  },
  whiff: (v) => v(noise(0, 0.16, 0.16, [{ type: 'bp', f: [600, 2600], q: 1.2 }], { att: 0.05 })),
  hurt: (v) => { v({ src: 'saw', dur: 0.28, gain: 0.24, f: [420, 120], filters: [{ type: 'lp', f: 1600, q: 1 }] }); v(noise(0, 0.1, 0.14)); },
  ko: (v) => {
    v({ src: 'square', dur: 0.5, gain: 0.2, f: [500, 70], filters: [{ type: 'lp', f: 2000, q: 0.8 }] });
    v({ src: 'sine', t: 0.04, dur: 0.3, gain: 0.45, f: [140, 38] }); v(noise(0, 0.2, 0.2, [{ type: 'lp', f: 1000, q: 0.7 }]));
  },
  cure: (v, { arp }) => {
    arp(v, [84, 88, 91, 96], 0.07, { src: 'triangle', dur: 0.2, gain: 0.22 });                 // ka-ching
    v({ src: 'sine', t: 0.3, dur: 0.7, gain: 0.15, f: 1568 }); v({ src: 'sine', t: 0.3, dur: 0.7, gain: 0.13, f: 1319 });
    v({ src: 'sine', t: 0.3, dur: 0.7, gain: 0.12, f: 1046, fm: { ratio: 2, depth: 6 } });      // choir pad
    v({ src: 'sine', t: 0.3, dur: 0.7, gain: 0.1, f: 784, fm: { ratio: 3, depth: 4 } });
  },
  pickup: DEFAULT_SFX.pickup,
  chickenBite: (v) => {
    v({ src: 'square', dur: 0.06, gain: 0.2, f: [900, 500] }); v({ src: 'square', t: 0.09, dur: 0.06, gain: 0.2, f: [900, 450] });
    v(noise(0.03, 0.08, 0.18, [{ type: 'hp', f: 2500, q: 0.8 }]));
  },
  throw: (v) => { v(noise(0, 0.2, 0.2, [{ type: 'bp', f: [400, 2200], q: 1 }], { att: 0.06 })); v({ src: 'sine', dur: 0.2, gain: 0.18, f: [200, 420] }); },
  special: (v) => {
    v({ src: 'saw', dur: 0.7, gain: 0.2, f: [200, 1400, 300], filters: [{ type: 'lp', f: [600, 4000, 800], q: 2 }] });
    v({ src: 'sine', dur: 0.7, gain: 0.25, f: [300, 900, 450], fm: { ratio: 2, depth: 40 } });
  },
  colbyWhoosh: (v) => { v(noise(0, 0.5, 0.26, [{ type: 'bp', f: [3000, 300], q: 1.4 }], { att: 0.08 })); v({ src: 'triangle', dur: 0.4, gain: 0.14, f: [900, 200] }); },
  cujoBark: (v) => {
    v({ src: 'saw', dur: 0.14, gain: 0.3, f: [300, 160], filters: [{ type: 'bp', f: 700, q: 1.5 }] });
    v({ src: 'saw', t: 0.2, dur: 0.16, gain: 0.32, f: [340, 150], filters: [{ type: 'bp', f: 650, q: 1.5 }] });
    v(noise(0, 0.08, 0.1, [{ type: 'bp', f: 1500, q: 1 }]));
  },
  ringBeam: (v) => {
    v({ src: 'sine', dur: 0.8, gain: 0.25, f: [500, 1000, 700], fm: { ratio: 3, depth: 120 } });
    v({ src: 'square', dur: 0.8, gain: 0.08, f: [1000, 2000, 1400], filters: [{ type: 'lp', f: 3500, q: 1 }] });
  },
  breakGlass: (v, { arp }) => { arp(v, [96, 100, 103, 108, 99, 105], 0.025, { src: 'triangle', dur: 0.12, gain: 0.14 }); v(noise(0, 0.3, 0.2, [{ type: 'hp', f: 3500, q: 0.8 }])); },
  breakWood: (v) => { v({ src: 'square', dur: 0.08, gain: 0.25, f: [260, 110], filters: [{ type: 'lp', f: 1200, q: 1 }] }); v(noise(0, 0.18, 0.3, [{ type: 'bp', f: 900, q: 0.9 }])); v({ src: 'sine', t: 0.07, dur: 0.1, gain: 0.25, f: [180, 90] }); },
  breakCardboard: (v) => { v(noise(0, 0.2, 0.26, [{ type: 'lp', f: 1800, q: 0.6 }], { att: 0.01 })); v({ src: 'sine', dur: 0.1, gain: 0.25, f: [130, 70] }); },
  couponFlutter: (v) => { for (let i = 0; i < 5; i++) v(noise(i * 0.05, 0.05, 0.1, [{ type: 'bp', f: 3000 + i * 400, q: 2 }])); },
  germSneeze: (v) => {
    v({ src: 'sine', dur: 0.18, gain: 0.2, f: [600, 1400] }); v(noise(0.18, 0.25, 0.3, [{ type: 'bp', f: [3500, 900], q: 0.9 }], { att: 0.02 }));
    v({ src: 'triangle', t: 0.2, dur: 0.15, gain: 0.15, f: [400, 150] });
  },
  go: (v, { arp }) => { arp(v, [72, 72, 79, 84], 0.09, { src: 'square', dur: 0.14, gain: 0.18, lp: 3500 }); v({ src: 'square', t: 0.36, dur: 0.4, gain: 0.16, f: 1046, filters: [{ type: 'lp', f: 3000, q: 0.7 }] }); },
  bossSting: (v) => {
    v({ src: 'saw', dur: 0.9, gain: 0.26, f: [110, 98], filters: [{ type: 'lp', f: 900, q: 1 }] });
    v({ src: 'saw', t: 0.02, dur: 0.9, gain: 0.2, f: [116, 104], filters: [{ type: 'lp', f: 900, q: 1 }] });
    v({ src: 'square', t: 0.5, dur: 0.6, gain: 0.16, f: [330, 311], filters: [{ type: 'lp', f: 1800, q: 1 }] });
    v({ src: 'sine', dur: 0.5, gain: 0.5, f: [100, 40] });
  },
  winFanfare: (v, { arp }) => {
    arp(v, [72, 76, 79, 84], 0.12, { src: 'square', dur: 0.2, gain: 0.18, lp: 3200 });
    arp(v, [79, 84, 88], 0.12, { src: 'triangle', t0: 0.5, dur: 0.3, gain: 0.2 });
    for (const m of [72, 79, 84, 88]) v({ src: 'triangle', t: 0.9, dur: 0.9, gain: 0.14, f: 440 * 2 ** ((m - 69) / 12) });
  },
  lose: (v, { arp }) => { arp(v, [67, 66, 65, 60], 0.25, { src: 'triangle', dur: 0.4, gain: 0.25 }); v({ src: 'saw', t: 0.75, dur: 0.6, gain: 0.15, f: [130, 90], filters: [{ type: 'lp', f: 700, q: 1 }] }); },
  ding: (v) => {
    v({ src: 'sine', dur: 0.7, gain: 0.3, f: 1319, fm: { ratio: 1, depth: 2 } });
    v({ src: 'sine', t: 0.38, dur: 1.0, gain: 0.3, f: 1047, fm: { ratio: 1, depth: 2 } });
  },
};

/** Bus event -> SFX name(s). Function values receive the payload. */
export const EVENT_SFX = {
  hit: (p) => (p && p.heavy ? 'punchHeavy' : 'punchLight'),
  whiff: 'whiff', hurt: 'hurt', down: 'hurt', ko: 'ko', cure: 'cure', pickup: 'pickup', throw: 'throw', special: 'special',
  assist: (p) => (p && p.id === 'super-colby' ? 'colbyWhoosh' : p && (p.id === 'cujo' || p.id === 'kujo') ? 'cujoBark' : 'ringBeam'),
  jump: 'jump', land: 'land', go: 'go', boss: 'bossSting', win: 'winFanfare', lose: 'lose', 'life-lost': 'lose',
  break: (p) => (p && p.kind === 'glass' ? 'breakGlass' : p && p.kind === 'wood' ? 'breakWood' : 'breakCardboard'),
  'level-start': 'ding', wave: 'ding',
};
export const SFX_NAMES = Object.freeze(Object.keys(SFX));
