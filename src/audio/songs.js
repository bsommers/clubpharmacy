// 16 procedural music loops as audio-kit song data (13 levels + boss, title, ending). Built deterministically
// from compact style specs: chord progression + lead rhythm + bass style + drum bars. Every loop is 16-32 bars.
import { LEVEL_IDS } from '../core/defs.js';

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = (m) => `${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const QUAL = { M: [0, 4, 7, 11], m: [0, 3, 7, 10], 7: [0, 4, 7, 10], d: [0, 3, 6, 9], 5: [0, 7, 12, 7], s: [0, 5, 7, 10] };
const SCALES = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10], harm: [0, 2, 3, 5, 7, 8, 11], lyd: [0, 2, 4, 6, 7, 9, 11] };
const LEADS = {
  even: [2, 2, 2, 2, 2, 2, 2, 2], sync: [3, 3, 2, 3, 3, 2], long: [4, 4, 4, 4], mix: [2, 1, 1, 4, 2, 2, 4], sparse: [6, 2, 4, 4], run: [1, 1, 1, 1, 2, 2, 4, 4],
  waltz: [4, 2, 2, 4, 4], hook: [3, 1, 2, 2, 3, 1, 4],
};
const rep16 = (n) => `.:${n}`;

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }

function chordOf(spec) {            // "Dm" "G7" "F#d" -> { root pc, tones }
  const m = /^([A-G][#b]?)([Mm7ds5]?)$/.exec(spec); if (!m) throw new Error('bad chord ' + spec);
  return { root: PC[m[1]], tones: QUAL[m[2] || 'M'] };
}
function bassBar(ch, style, oct) {
  const r = 12 * (oct + 1) + ch.root, f = r + (ch.tones[2] ?? 7), o = r + 12, n = noteName;
  switch (style) {
    case 'walk': return `${n(r)}:4 ${n(r + (ch.tones[1] ?? 4))}:4 ${n(f)}:4 ${n(r + 5 > f ? r + 2 : r + 5)}:4`;
    case 'oct': return `${n(r)}:2 ${n(o)}:2 ${n(r)}:2 ${n(o)}:2 ${n(r)}:2 ${n(o)}:2 ${n(r)}:2 ${n(f)}:2`;
    case 'pump': return `${n(r)}:3 .:1 ${n(f)}:3 .:1 ${n(r)}:3 .:1 ${n(f)}:3 .:1`;
    case 'drone': return `${n(r)}:16`;
    case 'oompah': return `${n(r)}:4 .:4 ${n(f)}:4 .:4`;
    case 'funk': return `${n(r)}:3 .:1 ${n(r)}:2 .:2 ${n(o)}:2 ${n(f)}:2 ${n(r)}:2 .:2`;
    case 'drip': return `${n(r)}:6 .:2 ${n(f)}:4 .:4`;
    case 'eighth': return Array.from({ length: 8 }, () => `${n(r)}:2`).join(' ');
    case 'gallop': return `${n(r)}:1 ${n(r)}:1 .:2 ${n(r)}:1 ${n(r)}:1 .:2 ${n(r)}:1 ${n(r)}:1 .:2 ${n(f)}:1 ${n(r)}:1 .:2`;
    default: throw new Error('bass style ' + style);
  }
}
function leadBar(ch, scale, rnd, rhythm, base, rest, prevIdx) {
  const sc = SCALES[scale], pool = []; for (let o = 0; o < 2; o++) for (const s of sc) pool.push(12 * (base + 1) + ch.root + s + 12 * o);
  let idx = prevIdx.v; const toks = [];
  for (const len of rhythm) {
    if (rnd() < rest) { toks.push(`.:${len}`); continue; }
    const strong = toks.length === 0, step = strong ? 0 : Math.floor(rnd() * 5) - 2;
    idx = Math.min(pool.length - 1, Math.max(0, idx + step));
    if (strong) { const tm = ch.tones.map((t) => 12 * (base + 1) + ch.root + t); const near = pool.map((p, i) => [Math.min(...tm.map((t) => Math.abs(((p - t) % 12 + 12) % 12))), i]).filter((x) => x[0] === 0 && Math.abs(x[1] - idx) < 5); if (near.length) idx = near[Math.floor(rnd() * near.length)][1]; }
    toks.push(`${noteName(pool[idx])}:${len}`);
  }
  prevIdx.v = idx; return toks.join(' ');
}
function harmBar(ch, style, oct) {
  const t = ch.tones.map((x) => noteName(12 * (oct + 1) + ch.root + x)), n = style;
  if (n === 'stab') return `.:2 ${t[1]}:2 .:2 ${t[2]}:2 .:2 ${t[1]}:2 .:2 ${t[2]}:2`;
  if (n === 'arp') return [0, 1, 2, 3, 2, 1, 2, 1].map((i) => `${t[i % t.length]}:2`).join(' ');
  if (n === 'pad') return `${t[1]}:16`;
  if (n === 'off') return `.:4 ${t[1]}:4 .:4 ${t[2]}:4`;
  if (n === 'tri') return `${t[0]}:4 ${t[1]}:4 ${t[2]}:4 ${t[1]}:4`;
  throw new Error('harm style ' + n);
}
const DRUMS = {
  funk: ['K.h.S.hhK.hkS.h.', 'K.h.S.hhK.h.S.hk', 'K.hkS.h.K.h.S.hh', 'K.h.S.hhK.h.S.tt'],
  lounge: ['K..hS..hK.hhS..h', 'K..hS.hhK..hS..h'],
  surf: ['K.hhS.hhK.hhS.hh', 'K.hhS.hhKkhhS.ss'],
  waltz: ['K...s...K...s...', 'K...s.s.K...s...'],
  synth: ['K.h.S.h.K.h.S.hh', 'K.h.S.h.K.hhS.h.'],
  rock: ['K.h.S.h.K.K.S.h.', 'K.h.S.h.KkK.S.hs'],
  dub: ['K.......s...h...', 'K...h...s..k....'],
  indus: ['K.K.S.K.K.K.S.KK', 'Kk.kS..kK.K.S.t.'],
  boss: ['K.KkS.K.K.KkS.KK', 'KkKkSkK.KkKkSsSs'],
  calm: ['K.......S.......', 'K...h...S...h...'],
  none: ['................'],
};
const shuffleD = (arr, bars) => Array.from({ length: bars }, (_, i) => arr[(i < bars - 1 || arr.length === 1 ? i % (arr.length - (arr.length > 1 ? 1 : 0)) : arr.length - 1)]);

function build(s) {
  const bars = s.prog.length * s.reps, rnd = rng(s.seed), chords = s.prog.map(chordOf), prev = { v: 4 };
  const rhythms = s.leads.map((k) => LEADS[k]);
  const lead = [], bass = [], harm = [];
  for (let r = 0; r < s.reps; r++) chords.forEach((ch, i) => {
    const rh = rhythms[(i + r) % rhythms.length];
    lead.push(leadBar(ch, s.scale, rnd, rh, s.leadOct, s.rest ?? 0.15, prev));
    bass.push(bassBar(ch, s.bass, s.bassOct ?? 2)); harm.push(harmBar(ch, s.harm, s.harmOct ?? 4));
  });
  const drums = s.drums === 'none' ? undefined : { vel: s.drumVel ?? 0.9, pat: shuffleD(DRUMS[s.drums], bars) };
  const song = {
    id: s.id, bpm: s.bpm, bars, loop: true,
    channels: {
      lead: { wave: s.leadWave ?? 'pulse', duty: s.duty ?? 0.25, vel: s.leadVel ?? 0.26, gate: s.gate ?? 0.75, sus: 0.35, pat: lead },
      harm: { wave: 'pulse', duty: 0.125, vel: 0.1, gate: s.harm === 'pad' ? 0.98 : 0.55, sus: 0.3, pat: harm },
      bass: { wave: 'tri', vel: 0.38, gate: 0.85, sus: 0.7, pat: bass },
    },
  };
  if (drums) song.drums = drums;
  return song;
}

// Style specs. prog = one pass of chords (one chord per bar), reps = repeats (bars = prog.length * reps, 16..32).
const SPECS = [
  { id: 'l01-pharmacy', note: 'elevator muzak gone funky', bpm: 104, prog: ['DM', 'Em', 'A7', 'DM', 'GM', 'Gm', 'DM', 'A7'], reps: 2, scale: 'lyd', leads: ['sync', 'hook'], leadWave: 'tri', leadVel: 0.34, bass: 'funk', harm: 'off', drums: 'funk', leadOct: 5, seed: 11 },
  { id: 'l02-main-store', note: 'bright store-radio pop-funk', bpm: 118, prog: ['CM', 'Am', 'FM', 'G7', 'CM', 'Em', 'FM', 'G7'], reps: 2, scale: 'maj', leads: ['hook', 'mix'], bass: 'oct', harm: 'stab', drums: 'funk', leadOct: 5, seed: 22 },
  { id: 'l03-cafe', note: 'cafe bossa lounge', bpm: 96, prog: ['Am', 'Dm', 'G7', 'CM', 'FM', 'Dm', 'E7', 'Am'], reps: 2, scale: 'min', leads: ['sparse', 'long'], leadWave: 'tri', leadVel: 0.34, bass: 'walk', harm: 'arp', drums: 'lounge', drumVel: 0.7, leadOct: 5, seed: 33, rest: 0.25 },
  { id: 'l04-tire-shop', note: 'surf rock twang', bpm: 144, prog: ['Em', 'Em', 'CM', 'D7', 'Em', 'GM', 'CM', 'B7'], reps: 2, scale: 'harm', leads: ['run', 'even'], duty: 0.5, bass: 'eighth', harm: 'stab', drums: 'surf', leadOct: 5, seed: 44, gate: 0.9 },
  { id: 'l05-specials', note: 'frantic sale-rush chiptune', bpm: 156, prog: ['GM', 'CM', 'DM', 'GM', 'Em', 'CM', 'DM', 'D7'], reps: 2, scale: 'maj', leads: ['run', 'hook', 'even'], bass: 'pump', harm: 'arp', drums: 'synth', leadOct: 5, seed: 55 },
  { id: 'l06-customer-service', note: 'hold-music from hell', bpm: 90, prog: ['Fm', 'Db', 'Eb', 'Fm', 'Bbm', 'Ab', 'Eb', 'C7'], reps: 2, scale: 'min', leads: ['long', 'sparse'], leadWave: 'tri', leadVel: 0.34, bass: 'drip', harm: 'tri', drums: 'calm', leadOct: 5, seed: 66 },
  { id: 'l07-rotisserie', note: 'sizzling barbecue boogie', bpm: 128, prog: ['AM', 'AM', 'DM', 'AM', 'EM', 'DM', 'AM', 'E7'], reps: 2, scale: 'blues', leads: ['sync', 'mix'], duty: 0.5, bass: 'walk', harm: 'off', drums: 'rock', leadOct: 5, seed: 77 },
  { id: 'l08-bakery', note: 'accordion-ish bakery waltz', bpm: 112, prog: ['FM', 'FM', 'Bb', 'C7', 'FM', 'Dm', 'Gm', 'C7'], reps: 2, scale: 'maj', leads: ['waltz', 'long'], duty: 0.5, bass: 'oompah', harm: 'tri', drums: 'waltz', drumVel: 0.7, leadOct: 5, seed: 88 },
  { id: 'l09-product-demos', note: 'infomercial synth', bpm: 132, prog: ['EM', 'C#m', 'AM', 'B7', 'EM', 'C#m', 'AM', 'B7'], reps: 2, scale: 'lyd', leads: ['hook', 'run'], leadVel: 0.28, bass: 'pump', harm: 'arp', drums: 'synth', leadOct: 5, seed: 99 },
  { id: 'l10-christmas-trees', note: 'Christmas jingle-rock', bpm: 136, prog: ['CM', 'FM', 'CM', 'G7', 'CM', 'FM', 'G7', 'CM'], reps: 2, scale: 'maj', leads: ['hook', 'sync'], duty: 0.5, bass: 'oct', harm: 'stab', drums: 'rock', leadOct: 6, seed: 110 },
  { id: 'l11-breakrooms', note: 'tired-lunch-hour shuffle', bpm: 100, prog: ['GM', 'Em', 'Am', 'D7', 'GM', 'Em', 'CM', 'D7'], reps: 2, scale: 'maj', leads: ['sparse', 'mix'], leadWave: 'tri', leadVel: 0.34, bass: 'walk', harm: 'off', drums: 'lounge', leadOct: 5, seed: 121 },
  { id: 'l12-bathrooms', note: 'drippy dub', bpm: 82, prog: ['Dm', 'Dm', 'Gm', 'Dm', 'Bb', 'Bb', 'Am', 'Dm'], reps: 2, scale: 'min', leads: ['sparse'], leadVel: 0.22, rest: 0.4, bass: 'drip', harm: 'off', drums: 'dub', leadOct: 5, seed: 132 },
  { id: 'l13-loading-docks', note: 'clanking industrial', bpm: 140, prog: ['Em', 'Em', 'CM', 'Bd', 'Em', 'Em', 'Gm', 'Bd'], reps: 2, scale: 'harm', leads: ['even', 'run'], duty: 0.125, bass: 'gallop', harm: 'pad', drums: 'indus', leadOct: 4, seed: 143 },
  { id: 'boss', note: 'boss battle', bpm: 162, prog: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Gm', 'Bb', 'A7'], reps: 3, scale: 'harm', leads: ['run', 'hook', 'even'], duty: 0.25, leadVel: 0.28, bass: 'gallop', harm: 'arp', drums: 'boss', leadOct: 5, seed: 154, rest: 0.08 },
  { id: 'title', note: 'heroic title theme', bpm: 120, prog: ['CM', 'GM', 'Am', 'FM', 'CM', 'GM', 'FM', 'G7'], reps: 2, scale: 'maj', leads: ['hook', 'long'], leadVel: 0.28, bass: 'oct', harm: 'arp', drums: 'rock', leadOct: 5, seed: 165 },
  { id: 'ending', note: 'warm victory credits', bpm: 88, prog: ['FM', 'CM', 'Dm', 'Bb', 'FM', 'CM', 'Bb', 'C7'], reps: 2, scale: 'maj', leads: ['long', 'sparse'], leadWave: 'tri', leadVel: 0.34, bass: 'walk', harm: 'pad', drums: 'calm', drumVel: 0.7, leadOct: 5, seed: 176 },
];

export const SONG_IDS = Object.freeze(SPECS.map((s) => s.id));
export const SONGS = Object.freeze(Object.fromEntries(SPECS.map((s) => [s.id, build(s)])));
export const SONG_NOTES = Object.freeze(Object.fromEntries(SPECS.map((s) => [s.id, s.note])));
/** Song for a music key (level id, 'boss', 'title', 'ending'); null if unknown. */
export const songFor = (id) => (Object.hasOwn(SONGS, id) ? SONGS[id] : null);
export const REQUIRED_SONGS = Object.freeze([...LEVEL_IDS, 'boss', 'title', 'ending']);
