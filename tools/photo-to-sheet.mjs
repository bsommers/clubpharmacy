#!/usr/bin/env node
// photo-to-sheet: turn ONE side-view character render (white background, facing right) into an animated sprite sheet
// with a CUTOUT RIG, styled to match the game's toon art. Zero dependencies (own PNG codec + affine rasteriser), deterministic.
//
//   node tools/photo-to-sheet.mjs --image side.png --rig assets/chars/ned/rig.json --out assets/chars/ned
//        [--frame-height 480] [--frames 6] [--mask x,y,w,h:#colour|none ...] [--style toon|none] [--id ned] [--debug-parts dir]
//
// Pipeline: white bg -> alpha (border flood fill, soft edge) -> masks (branding removal, from rig.json and --mask) -> downscale to the
// sheet resolution -> --style toon (blur away texture/print, classify materials, posterise to 3 flat tones per material palette)
// -> cut parts (rig polygons, pivots, parents, overlapping at joints) with a 3px ink outline -> for every pose in src/art/biped.js
// POSES and every frame, read the joint angles from bipedPose() and composite the rotated parts -> sheet.png + sheet.json.
//
// Joint angles are applied as DELTAS from the idle pose (the photo is the idle pose), mirroring drawBiped() in
// src/art/chars/heroes/rig.js. sheet.json carries "scale" = 240 / frame-height, so any frame height draws at the same world size (240 = 1x; 480 = 2x).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');

/* ------------------------------------------------------------------ PNG codec */
export function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** Decode 8-bit non-interlaced gray/RGB/RGBA/gray+alpha PNG to {w,h,data:Uint8ClampedArray RGBA}. */
export function decodePNG(buf) {
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG file');
  let p = 8, w = 0, h = 0, depth = 0, ct = 0, inter = 0; const idat = [];
  while (p + 8 <= buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ct = d[9]; inter = d[12]; }
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || inter !== 0 || ![0, 2, 4, 6].includes(ct)) throw new Error(`unsupported PNG (bit depth ${depth}, colour type ${ct}, interlace ${inter}); need 8-bit non-interlaced`);
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[ct], stride = w * ch;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  if (raw.length < (stride + 1) * h) throw new Error('truncated PNG data');
  const px = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? px[dst + x - ch] : 0, b = y ? px[dst - stride + x] : 0, c = x >= ch && y ? px[dst - stride + x - ch] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[dst + x] = v & 255;
    }
  }
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const s = i * ch;
    if (ch === 1) data.set([px[s], px[s], px[s], 255], i * 4);
    else if (ch === 2) data.set([px[s], px[s], px[s], px[s + 1]], i * 4);
    else data.set([px[s], px[s + 1], px[s + 2], ch === 4 ? px[s + 3] : 255], i * 4);
  }
  return { w, h, data };
}

/* ------------------------------------------------------------------ args */
export const HELP = `photo-to-sheet: side-view render -> animated cutout-rig sprite sheet (toon styled)
usage: node tools/photo-to-sheet.mjs --image <png> --rig <rig.json> --out <dir> [options]
  --image F          source render (8-bit PNG, white background, character facing right)
  --rig F            rig description (parts, pivots, masks); see assets/chars/ned/rig.json
  --out DIR          writes DIR/sheet.png and DIR/sheet.json
  --frame-height H   frame height in sheet pixels (default 480 = 2x world size; 240 = 1x, a quarter of the texture memory)
  --frames N         frames per pose (default 6; static poses use 1, special uses 2N)
  --mask x,y,w,h:#c  repaint a source-pixel rect with colour c, or "none" to erase it (repeatable, added to the rig's masks)
  --style toon|none  flat cel shading + ink outline (default toon)
  --id NAME          character id recorded in sheet.json
  --debug-parts DIR  also write every cut part as PNG
  --help`;

export function parseMask(s) {
  const m = /^(-?\d+),(-?\d+),(\d+),(\d+):(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|none)$/.exec(String(s));
  if (!m) throw new Error(`bad --mask "${s}" (want x,y,w,h:#rrggbb or x,y,w,h:none)`);
  return { x: +m[1], y: +m[2], w: +m[3], h: +m[4], colour: m[5] };
}

export function parseArgs(argv) {
  const o = { frameHeight: 480, frames: 6, style: 'toon', masks: [] };
  const val = (i, k) => { if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`--${k} needs a value`); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') o.help = true;
    else if (a === '--image') o.image = val(i++, 'image');
    else if (a === '--rig') o.rig = val(i++, 'rig');
    else if (a === '--out') o.out = val(i++, 'out');
    else if (a === '--id') o.id = val(i++, 'id');
    else if (a === '--debug-parts') o.debugParts = val(i++, 'debug-parts');
    else if (a === '--frame-height') o.frameHeight = Number(val(i++, 'frame-height'));
    else if (a === '--frames') o.frames = Number(val(i++, 'frames'));
    else if (a === '--style') o.style = val(i++, 'style');
    else if (a === '--mask') o.masks.push(parseMask(val(i++, 'mask')));
    else throw new Error(`unknown argument ${a}`);
  }
  if (o.help) return o;
  if (!o.image) throw new Error('--image is required');
  if (!o.rig) throw new Error('--rig is required');
  if (!o.out) throw new Error('--out is required');
  if (!Number.isFinite(o.frameHeight) || o.frameHeight < 64 || o.frameHeight > 2048) throw new Error('--frame-height must be 64..2048');
  if (!Number.isInteger(o.frames) || o.frames < 1 || o.frames > 64) throw new Error('--frames must be an integer 1..64');
  if (!['toon', 'none'].includes(o.style)) throw new Error('--style must be toon or none');
  return o;
}

/* ------------------------------------------------------------------ rig */
export const JOINTS = ['lean', 'head', 'armF.0', 'armF.1', 'armB.0', 'armB.1', 'legF.0', 'legF.1', 'legB.0', 'legB.1'];

/** Throws a descriptive Error when the rig is unusable. Returns the rig. */
export function validateRig(rig) {
  const bad = (m) => { throw new Error(`rig: ${m}`); };
  if (!rig || typeof rig !== 'object') bad('not an object');
  if (!Array.isArray(rig.parts) || !rig.parts.length) bad('parts[] missing');
  if (!(rig.height > 0)) bad('"height" (source px, hair top to sole) missing');
  if (!Array.isArray(rig.feet) || rig.feet.length !== 2 || !rig.feet.every(Number.isFinite)) bad('"feet" [x,y] (source px, sole centre) missing');
  const ids = new Set(), pt = (q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite);
  for (const p of rig.parts) {
    if (typeof p.id !== 'string' || !p.id) bad('part without id');
    if (ids.has(p.id)) bad(`duplicate part id ${p.id}`);
    ids.add(p.id);
    if (!JOINTS.includes(p.joint)) bad(`part ${p.id} joint must be one of ${JOINTS.join(', ')}`);
    if (p.clone == null) {
      if (!Array.isArray(p.poly) || p.poly.length < 3 || !p.poly.every(pt)) bad(`part ${p.id} poly must be >=3 [x,y] points`);
      if (!pt(p.pivot)) bad(`part ${p.id} pivot must be [x,y]`);
    } else if (p.offset != null && !pt(p.offset)) bad(`part ${p.id} offset must be [x,y]`);
    if (p.shade != null && !(p.shade > 0 && p.shade <= 1.5)) bad(`part ${p.id} shade must be 0..1.5`);
    if (p.ink != null && !['sil', 'poly'].includes(p.ink)) bad(`part ${p.id} ink must be sil|poly`);
    if (p.sole != null && !(Array.isArray(p.sole) && p.sole.every(pt))) bad(`part ${p.id} sole must be [[x,y],...]`);
  }
  for (const p of rig.parts) {
    if (p.parent != null && !ids.has(p.parent)) bad(`part ${p.id} parent "${p.parent}" unknown`);
    if (p.clone != null && !ids.has(p.clone)) bad(`part ${p.id} clone source "${p.clone}" unknown`);
    let n = 0, c = p;
    while (c && c.parent != null) { c = rig.parts.find((q) => q.id === c.parent); if (++n > 20) bad(`parent cycle at ${p.id}`); }
  }
  for (const k of ['torso', 'head']) if (!ids.has(k)) bad(`required part "${k}" missing`);
  if (!rig.parts.some((p) => p.sole)) bad('at least one part needs "sole" points (ground contact)');
  for (const m of rig.masks ?? []) if (![m.x, m.y, m.w, m.h].every(Number.isFinite) || typeof m.colour !== 'string' || (m.text != null && !/^[A-Za-z]+$/.test(m.text))) bad('bad mask entry');
  return rig;
}

/* ------------------------------------------------------------------ colour helpers */
export const hex = (s) => { s = s.replace('#', ''); if (s.length === 3) s = [...s].map((c) => c + c).join(''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

/* ------------------------------------------------------------------ cutout */
/** White background -> alpha. Flood from the borders through near-white pixels; soft edge by distance from white. */
export function removeBackground(img, { hard = 247, soft = 232 } = {}) {
  const { w, h, data } = img, n = w * h, bg = new Uint8Array(n), stack = [];
  const near = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= hard;
  const push = (i) => { if (!bg[i] && near(i)) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w);
  }
  const out = new Uint8ClampedArray(data);
  for (let i = 0; i < n; i++) {
    if (bg[i]) { out[i * 4 + 3] = 0; continue; }
    const x = i % w, y = (i / w) | 0;
    const edge = (x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || (y < h - 1 && bg[i + w]);
    if (edge) { const m = Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]); out[i * 4 + 3] = Math.round(255 * clamp((hard - m) / (hard - soft), 0, 1)); }
  }
  return { w, h, data: out };
}

/** Built-in 5x7 bitmap font (zero dependencies) for text masks: A-Z a-z. Rows are 5-bit strings, '#' = ink. */
const FONT_SRC = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', C: '.####|#....|#....|#....|#....|#....|.####',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.', E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.####|#....|#....|#..##|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', I: '#####|..#..|..#..|..#..|..#..|..#..|#####',
  J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|##..#|#.#.#|#..##|#..##|#...#', O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....', Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  a: '.....|.....|.###.|....#|.####|#...#|.####', b: '#....|#....|####.|#...#|#...#|#...#|####.', c: '.....|.....|.####|#....|#....|#....|.####',
  d: '....#|....#|.####|#...#|#...#|#...#|.####', e: '.....|.....|.###.|#...#|#####|#....|.###.', f: '..##.|.#...|####.|.#...|.#...|.#...|.#...',
  g: '.....|.####|#...#|#...#|.####|....#|.###.', h: '#....|#....|####.|#...#|#...#|#...#|#...#', i: '..#..|.....|.##..|..#..|..#..|..#..|.###.',
  j: '...#.|.....|..##.|...#.|...#.|#..#.|.##..', k: '#....|#....|#..#.|#.#..|##...|#.#..|#..#.', l: '.##..|..#..|..#..|..#..|..#..|..#..|.###.',
  m: '.....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#', n: '.....|.....|####.|#...#|#...#|#...#|#...#', o: '.....|.....|.###.|#...#|#...#|#...#|.###.',
  p: '.....|####.|#...#|#...#|####.|#....|#....', q: '.....|.####|#...#|#...#|.####|....#|....#', r: '.....|.....|#.###|##...|#....|#....|#....',
  s: '.....|.....|.####|#....|.###.|....#|####.', t: '.#...|.#...|####.|.#...|.#...|.#..#|..##.', u: '.....|.....|#...#|#...#|#...#|#..##|.##.#',
  v: '.....|.....|#...#|#...#|#...#|.#.#.|..#..', w: '.....|.....|#...#|#...#|#.#.#|##.##|#...#', x: '.....|.....|#...#|.#.#.|..#..|.#.#.|#...#',
  y: '.....|#...#|#...#|.####|....#|....#|.###.', z: '.....|.....|#####|...#.|..#..|.#...|#####',
};
export const FONT = Object.fromEntries(Object.entries(FONT_SRC).map(([k, v]) => [k, v.split('|')]));

/** Paint m.text centred in the rect m.x,y,w,h with the bitmap font (cell = source px per font pixel; "bold" fattens strokes). */
function paintText(img, m) {
  const chars = [...m.text], adv = 6, cols = chars.length * adv - 1;
  const cell = m.cell ?? Math.max(1, Math.floor(Math.min(m.w / cols, m.h / 7))), [r, g, b] = hex(m.colour);
  const grow = m.font === 'bold' ? Math.max(1, Math.round(cell * 0.3)) : 0;
  const ox = m.x + Math.floor((m.w - cols * cell) / 2), oy = m.y + Math.floor((m.h - 7 * cell) / 2);
  chars.forEach((ch, ci) => {
    const gl = FONT[ch]; if (!gl) return;
    for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 5; gx++) {
      if (gl[gy][gx] !== '#') continue;
      const x0 = ox + (ci * adv + gx) * cell - grow, y0 = oy + gy * cell - grow;
      for (let y = Math.max(0, y0); y < Math.min(img.h, y0 + cell + 2 * grow); y++) for (let x = Math.max(0, x0); x < Math.min(img.w, x0 + cell + 2 * grow); x++) {
        const i = (y * img.w + x) * 4; if (img.data[i + 3] === 0 && !m.fill) continue;
        img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
      }
    }
  });
}

/** "post" text masks: same rect/cell in source px, but stamped crisp on the styled sheet-resolution figure (1 font px = round(cell*k) px). */
export function paintPost(fig, masks, k) {
  for (const m of masks) if (m.post && m.bitmap) {
    // crisp sticker: m.bitmap = {px, pal:{char:#colour}, rows:[...]}; each char is px x px sheet pixels, origin snapped to the px grid
    const { px = 1, pal, rows } = m.bitmap, x0 = px * Math.round((m.x * k) / px), y0 = px * Math.round((m.y * k) / px);
    rows.forEach((row, gy) => [...row].forEach((ch, gx) => {
      if (!pal[ch]) return;
      const [r, g, b] = hex(pal[ch]);
      for (let y = y0 + gy * px; y < y0 + (gy + 1) * px; y++) for (let x = x0 + gx * px; x < x0 + (gx + 1) * px; x++) {
        if (x < 0 || y < 0 || x >= fig.w || y >= fig.h) continue;
        const i = (y * fig.w + x) * 4; fig.data[i] = r; fig.data[i + 1] = g; fig.data[i + 2] = b; fig.data[i + 3] = 255;
      }
    }));
  }
  for (const m of masks) if (m.post && m.text != null) {
    const cell = Math.max(1, Math.round((m.cell ?? 10) * k));
    paintText(fig, { ...m, x: Math.round(m.x * k), y: Math.round(m.y * k), w: Math.round(m.w * k), h: Math.round(m.h * k), cell, font: 'plain' });
  }
}

/** Repaint rects with a flat colour ("none" erases), or draw text (m.text). Rects only touch pixels that are part of the figure unless m.fill is set. */
export function applyMasks(img, masks) {
  for (const m of masks) {
    if (m.post) continue; // post masks are painted on the styled, downscaled figure (paintPost)
    if (m.text != null) { paintText(img, m); continue; }
    const erase = m.colour === 'none', [r, g, b] = erase ? [0, 0, 0] : hex(m.colour);
    for (let y = Math.max(0, m.y); y < Math.min(img.h, m.y + m.h); y++) for (let x = Math.max(0, m.x); x < Math.min(img.w, m.x + m.w); x++) {
      const i = (y * img.w + x) * 4;
      if (erase) { img.data[i + 3] = 0; continue; }
      if (img.data[i + 3] === 0 && !m.fill) continue;
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
  }
  return img;
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Area-average downscale of a whole image by s (<=1), premultiplied alpha. */
export function downscale(img, s) {
  const w = Math.max(1, Math.ceil(img.w * s)), h = Math.max(1, Math.ceil(img.h * s)), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx0 = x / s, sx1 = Math.min(img.w, (x + 1) / s), sy0 = y / s, sy1 = Math.min(img.h, (y + 1) / s);
    let r = 0, g = 0, b = 0, a = 0, full = 0;
    for (let yy = Math.floor(sy0); yy < Math.ceil(sy1); yy++) {
      const wy = Math.min(yy + 1, sy1) - Math.max(yy, sy0); if (wy <= 0 || yy >= img.h) continue;
      for (let xx = Math.floor(sx0); xx < Math.ceil(sx1); xx++) {
        const wx = Math.min(xx + 1, sx1) - Math.max(xx, sx0); if (wx <= 0 || xx >= img.w) continue;
        const i = (yy * img.w + xx) * 4, k = wx * wy, al = img.data[i + 3] / 255;
        r += img.data[i] * al * k; g += img.data[i + 1] * al * k; b += img.data[i + 2] * al * k; a += al * k; full += k;
      }
    }
    const i = (y * w + x) * 4;
    if (a > 0 && full > 0) { out[i] = r / a; out[i + 1] = g / a; out[i + 2] = b / a; out[i + 3] = Math.round(255 * clamp(a / full, 0, 1)); }
  }
  return { w, h, data: out };
}

/* ------------------------------------------------------------------ toon style */
export const TOON_PALETTE = {
  ink: '#1a1a1a',
  // ramps run light -> dark
  coat: ['#f6f6f2', '#dde1e6', '#bcc4cf'],
  shirt: ['#cbb6e8', '#ac94d2', '#8d76b4'],
  skin: ['#f1c29a', '#dca274', '#bb8254'],
  hair: ['#a2733f', '#7d542d', '#5a3b22'],
  jeans: ['#666b73', '#4a4f57', '#33373e'],
  boot: ['#85603f', '#64452c', '#442e1d'],
  badgeBlue: ['#4a8be0', '#2a64b8', '#1f4c8f'],
  badgeGreen: ['#86d85a', '#5fb83a', '#4a9a2c'],
  lumRange: { coat: [150, 250], shirt: [110, 215], skin: [110, 215], hair: [40, 150], jeans: [25, 120], boot: [25, 100], badgeBlue: [60, 170], badgeGreen: [100, 200] },
};

function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d + 6) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
  return [h, mx ? d / mx : 0, mx];
}

/** Material of an RGB colour. `zone` ('head' | 'boot' | 'body') says what dark browns mean here: hair/beard, boots, or shaded skin. */
export function classify(r, g, b, zone = 'body', coatZone = false) {
  const [h, s, v] = rgb2hsv(r, g, b);
  if (b > r + 30 && b > g + 15 && s > 0.4) return 'badgeBlue';
  if (g > r + 25 && g > b + 25 && s > 0.3) return 'badgeGreen';
  if (s > 0.08 && h > 235 && h < 310 && v > 0.55) return 'shirt'; // lavender
  if (zone === 'boot' && h > 5 && h < 50 && s > 0.2 && v < 0.62) return 'boot';
  if (zone === 'head' && s > 0.2 && h > 8 && h < 50 && v < 0.62) return 'hair';
  if (zone === 'body' && s > 0.2 && h > 5 && h < 50 && v < 0.62) return 'skin';
  if (s > 0.16 && h > 5 && h < 45 && v >= 0.62) return 'skin';
  if (coatZone && s < 0.18 && v > 0.4) return 'coat';
  if (v > 0.72 && s < 0.12) return 'coat';
  if (s < 0.22) return v > 0.72 ? 'coat' : 'jeans';
  return 'skin';
}

/**
 * Flat cel shading of a whole image (RGBA). Colour is blurred first (kills photographic texture, stitching, print), every pixel is
 * classified into a material and its luminance posterised to the ramp of that material, then a 3x3 mode filter removes speckle.
 * `bootY`: pixels below this row classify dark brown as boot.
 */
export function toonify(img, pal = TOON_PALETTE, { blur = 1, passes = 2, bootY = Infinity, headY = 0, coatY = 0 } = {}) {
  const { w, h, data } = img, n = w * h;
  let cur = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const a = data[i * 4 + 3] / 255; cur[i * 4] = data[i * 4] * a; cur[i * 4 + 1] = data[i * 4 + 1] * a; cur[i * 4 + 2] = data[i * 4 + 2] * a; cur[i * 4 + 3] = a; }
  for (let pass = 0; pass < passes; pass++) for (const horiz of [true, false]) {
    const nx = new Float32Array(n * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0, c = 0;
      for (let d = -blur; d <= blur; d++) {
        const xx = horiz ? x + d : x, yy = horiz ? y : y + d;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = (yy * w + xx) * 4; r += cur[j]; g += cur[j + 1]; b += cur[j + 2]; a += cur[j + 3]; c++;
      }
      const i = (y * w + x) * 4; nx[i] = r / c; nx[i + 1] = g / c; nx[i + 2] = b / c; nx[i + 3] = a / c;
    }
    cur = nx;
  }
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const a = data[i * 4 + 3]; if (a < 128) continue; // binary silhouette: the ink outline gives the soft look
    const ba = cur[i * 4 + 3] || 1, r = cur[i * 4] / ba, g = cur[i * 4 + 1] / ba, b = cur[i * 4 + 2] / ba;
    const m = classify(r, g, b, ((i / w) | 0) >= bootY ? 'boot' : ((i / w) | 0) < headY ? 'head' : 'body', ((i / w) | 0) < coatY), ramp = pal[m];
    const [lo, hi] = pal.lumRange[m], t = clamp((lum(r, g, b) - lo) / (hi - lo), 0, 0.999);
    const idx = ramp.length - 1 - Math.floor(t * ramp.length);
    const c = hex(ramp[clamp(idx, 0, ramp.length - 1)]);
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255;
  }
  for (let pass = 0; pass < 2; pass++) {
    const src = new Uint8ClampedArray(out);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!src[i * 4 + 3]) continue;
      const cnt = new Map();
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const j = i + dy * w + dx; if (!src[j * 4 + 3]) continue;
        const key = (src[j * 4] << 16) | (src[j * 4 + 1] << 8) | src[j * 4 + 2]; cnt.set(key, (cnt.get(key) || 0) + 1);
      }
      let best = -1, bc = 0; for (const [k2, c] of cnt) if (c > bc) { bc = c; best = k2; }
      if (bc >= 5) { out[i * 4] = best >> 16; out[i * 4 + 1] = (best >> 8) & 255; out[i * 4 + 2] = best & 255; }
    }
  }
  return { w, h, data: out };
}

/**
 * Cut a part out of the (toon) figure image `fig` (alpha = silhouette). `poly` is in fig pixels.
 * ink 'sil'  : outline only along the figure silhouette (joint cuts stay open so rotated limbs blend into the body)
 * ink 'poly' : outline along the polygon edge as well (sleeve hems, shoe cuffs)
 * The part is padded so the outline can grow outside the silhouette. Returns {w,h,ox,oy,data}.
 */
export function cutPart(fig, poly, { ink = 'sil', outline = 3, inkColour = [26, 26, 26], flat = false } = {}) {
  const pad = Math.ceil(outline) + 1, xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
  const ox = Math.floor(Math.min(...xs)) - pad, oy = Math.floor(Math.min(...ys)) - pad;
  const w = Math.ceil(Math.max(...xs)) + pad - ox, h = Math.ceil(Math.max(...ys)) + pad - oy;
  const A = new Uint8Array(w * h), P = new Uint8Array(w * h), inFig = (x, y) => x >= 0 && y >= 0 && x < fig.w && y < fig.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = ox + x, fy = oy + y;
    A[y * w + x] = inFig(fx, fy) && fig.data[(fy * fig.w + fx) * 4 + 3] > 127 ? 1 : 0;
    let c = 0; for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) if (pointInPoly(fx + (sx + 0.5) / 2, fy + (sy + 0.5) / 2, poly)) c++;
    P[y * w + x] = c >= 2 ? 1 : 0;
  }
  const R = new Uint8Array(w * h); // solid region
  for (let i = 0; i < w * h; i++) R[i] = A[i] & P[i];
  const E = ink === 'poly' ? (i) => !R[i] : (i) => !A[i]; // pixels that count as "outside" for the ink band
  const out = new Uint8ClampedArray(w * h * 4), r2 = outline * outline, grow = Math.max(1, Math.round(outline * 0.5)), g2 = grow * grow, ro = Math.ceil(outline);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (R[i]) {
      let near = false;
      for (let dy = -ro; dy <= ro && !near; dy++) for (let dx = -ro; dx <= ro; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || E(yy * w + xx)) { near = true; break; }
      }
      if (near && !flat) { out[i * 4] = inkColour[0]; out[i * 4 + 1] = inkColour[1]; out[i * 4 + 2] = inkColour[2]; }
      else { const fi = ((oy + y) * fig.w + ox + x) * 4; out[i * 4] = fig.data[fi]; out[i * 4 + 1] = fig.data[fi + 1]; out[i * 4 + 2] = fig.data[fi + 2]; }
      out[i * 4 + 3] = 255;
    } else if (!flat && E(i)) {
      let near = false;
      for (let dy = -grow; dy <= grow && !near; dy++) for (let dx = -grow; dx <= grow; dx++) {
        if (dx * dx + dy * dy > g2) continue;
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h && R[yy * w + xx]) { near = true; break; }
      }
      if (near) { out[i * 4] = inkColour[0]; out[i * 4 + 1] = inkColour[1]; out[i * 4 + 2] = inkColour[2]; out[i * 4 + 3] = 255; }
    }
  }
  return { w, h, ox, oy, data: out };
}

export function shadePart(part, k) {
  const d = new Uint8ClampedArray(part.data);
  for (let i = 0; i < d.length; i += 4) { d[i] = d[i] * k; d[i + 1] = d[i + 1] * k; d[i + 2] = d[i + 2] * k; }
  return { ...part, data: d };
}

/* ------------------------------------------------------------------ compositor */
/** Bilinear (premultiplied) "over" draw of `part` with affine m=[a,b,c,d,e,f] mapping part px -> canvas px. */
export function drawPart(cv, part, m) {
  const [a, b, c, d, e, f] = m, det = a * d - b * c;
  if (Math.abs(det) < 1e-9) return;
  const ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
  const cs = [[0, 0], [part.w, 0], [0, part.h], [part.w, part.h]].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
  const x0 = Math.max(0, Math.floor(Math.min(...cs.map((q) => q[0])))), x1 = Math.min(cv.w - 1, Math.ceil(Math.max(...cs.map((q) => q[0]))));
  const y0 = Math.max(0, Math.floor(Math.min(...cs.map((q) => q[1])))), y1 = Math.min(cv.h - 1, Math.ceil(Math.max(...cs.map((q) => q[1]))));
  const pd = part.data, W = part.w, H = part.h;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - e, dy = y + 0.5 - f, u = ia * dx + ic * dy - 0.5, v = ib * dx + id * dy - 0.5;
    if (u < -1 || v < -1 || u > W || v > H) continue;
    const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0;
    let r = 0, g = 0, bl = 0, al = 0;
    for (let k = 0; k < 4; k++) {
      const uu = u0 + (k & 1), vv = v0 + (k >> 1), wt = (k & 1 ? fu : 1 - fu) * (k >> 1 ? fv : 1 - fv);
      if (uu < 0 || vv < 0 || uu >= W || vv >= H || wt === 0) continue;
      const i = (vv * W + uu) * 4, pa = (pd[i + 3] / 255) * wt;
      r += pd[i] * pa; g += pd[i + 1] * pa; bl += pd[i + 2] * pa; al += pa;
    }
    if (al <= 0.003) continue;
    const j = (y * cv.w + x) * 4, da = cv.data[j + 3] / 255, oa = al + da * (1 - al);
    cv.data[j] = (r + cv.data[j] * da * (1 - al)) / oa; cv.data[j + 1] = (g + cv.data[j + 1] * da * (1 - al)) / oa; cv.data[j + 2] = (bl + cv.data[j + 2] * da * (1 - al)) / oa;
    cv.data[j + 3] = Math.round(oa * 255);
  }
}

// affine matrices [a,b,c,d,e,f] in canvas convention (rotate(+t) is clockwise on a y-down screen)
export const IDENT = [1, 0, 0, 1, 0, 0];
export const mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
export const translate = (x, y) => [1, 0, 0, 1, x, y];
export const rotate = (t) => [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0];
export const scaleM = (sx, sy) => [sx, 0, 0, sy, 0, 0];
export const about = (x, y, t) => mul(mul(translate(x, y), rotate(t)), translate(-x, -y));
export const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/* ------------------------------------------------------------------ pose -> matrices */
export const STATIC_POSES = new Set(['jump', 'jumpAttack', 'down', 'ko']);
export const LOOP_SECONDS = { idle: 1 / 0.6, enter: 1 / 0.6, walk: 1 / 1.8, taunt: 1, calm: 1 / 1.5 };
const AIR = new Set(['jump', 'jumpAttack', 'down', 'ko', 'getup', 'special']);

export function framesFor(pose, n) { return STATIC_POSES.has(pose) ? 1 : pose === 'special' ? Math.min(2 * n, 12) : n; }

/** (pose, frame i of n) -> {phase, t}. Looping poses sample time at frame centres (sheetFrame uses floor(t*fps)); others use phase. */
export function sampleAt(pose, i, n) {
  if (LOOP_SECONDS[pose]) return { phase: 0, t: ((i + 0.5) / n) * LOOP_SECONDS[pose] };
  return { phase: n === 1 ? 0 : (i + 0.5) / n, t: 0 };
}

const jointValue = (p, j) => { if (j === 'lean') return p.lean; if (j === 'head') return p.head; const [k, i] = j.split('.'); return p[k][+i]; };

/**
 * `parts`: built parts [{id, joint, parent, pivot:[x,y] in world px (feet origin), sole?:[[x,y]]}]. `idle`/`p` = bipedPose outputs.
 * Returns Map id -> matrix (part-local world px -> frame-relative world px, feet at origin).
 * lean/head rotate with canvas sign (+ = clockwise), limb angles are directions from straight down so they rotate by the negative.
 */
export function poseMatrices(parts, p, idle, pose, { sc = 2, thick = 26, centerX = 0 } = {}) {
  const byId = new Map(parts.map((q) => [q.id, q])), hip = byId.get('torso').pivot, mats = new Map();
  const local = (q) => {
    const d = jointValue(p, q.joint) - jointValue(idle, q.joint), sign = q.joint === 'lean' || q.joint === 'head' ? 1 : -1;
    return about(q.pivot[0], q.pivot[1], sign * d);
  };
  const raw = (q) => { // chain without base
    if (mats.has(q.id)) return mats.get(q.id);
    const m = mul(q.parent ? raw(byId.get(q.parent)) : IDENT, local(q)); mats.set(q.id, m); return m;
  };
  for (const q of parts) raw(q);
  void hip;
  let ground = 0;
  if (!AIR.has(pose)) {
    let low = -Infinity;
    for (const q of parts) for (const s of q.sole || []) low = Math.max(low, apply(mats.get(q.id), s[0], s[1])[1]);
    if (low > -Infinity) ground = -low;
  }
  let base = IDENT;
  if (p.lie > 0) base = mul(mul(base, translate(0, -thick * sc * 0.5 * p.lie)), rotate((-p.lie * Math.PI) / 2));
  base = mul(base, translate(0, ground - p.bob * sc));
  if (pose === 'special') { const sx = Math.abs(Math.cos(p.spin)) < 0.18 ? 0.18 : Math.cos(p.spin); if (sx !== 1) base = mul(base, mul(translate(centerX, 0), mul(scaleM(sx, 1), translate(-centerX, 0)))); }
  const out = new Map();
  for (const [id, m] of mats) out.set(id, mul(base, m));
  return out;
}

/* ------------------------------------------------------------------ build */
const scalePts = (pts, k) => pts.map(([x, y]) => [x * k, y * k]);

/** Build the part bitmaps (small = sheet resolution) from a decoded source and a validated rig. Pure given its inputs. */
export function buildParts(rig, src, { style = 'toon', masks = [], sheetScale = 2, worldHeight = 172, debug = null } = {}) {
  const k = (worldHeight * sheetScale) / rig.height;
  let img = removeBackground(src);
  img = applyMasks(img, [...(rig.masks ?? []), ...masks]);
  let fig = downscale(img, k);
  if (style === 'toon') fig = toonify(fig, { ...TOON_PALETTE, ...(rig.palette ?? {}) }, { bootY: (rig.bootY ?? Infinity) * k, headY: (rig.headY ?? 0) * k, coatY: (rig.coatY ?? 0) * k });
  else for (let i = 0; i < fig.w * fig.h; i++) fig.data[i * 4 + 3] = fig.data[i * 4 + 3] > 127 ? 255 : 0;
  paintPost(fig, [...(rig.masks ?? []), ...masks], k);
  // "under" paints flat colour over limb pixels that are baked into the body parts (arm over coat/jeans), so the body does not keep a
  // ghost of the arm when the arm swings away. Parts with raw:true (the limbs themselves) are cut from the unpainted figure.
  const figUnder = { ...fig, data: new Uint8ClampedArray(fig.data) };
  for (const u of rig.under ?? []) {
    const poly = scalePts(u.poly, k), c = hex(u.colour);
    for (let y = Math.max(0, Math.floor(Math.min(...poly.map((q) => q[1])))); y < Math.min(fig.h, Math.ceil(Math.max(...poly.map((q) => q[1])))); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(...poly.map((q) => q[0])))); x < Math.min(fig.w, Math.ceil(Math.max(...poly.map((q) => q[0])))); x++) {
        const i = (y * fig.w + x) * 4;
        if (figUnder.data[i + 3] > 127 && pointInPoly(x + 0.5, y + 0.5, poly)) { figUnder.data[i] = c[0]; figUnder.data[i + 1] = c[1]; figUnder.data[i + 2] = c[2]; }
      }
    }
  }
  const feet = [rig.feet[0] * k, rig.feet[1] * k], built = [], byId = new Map();
  const ink = hex((rig.palette ?? TOON_PALETTE).ink ?? TOON_PALETTE.ink);
  const order = new Map(rig.parts.map((q, i) => [q.id, i]));
  for (const q of [...rig.parts.filter((p) => p.clone == null), ...rig.parts.filter((p) => p.clone != null)]) {
    let bm, pivot, sole;
    if (q.clone == null) {
      bm = cutPart(q.raw ? fig : figUnder, scalePts(q.poly, k), { ink: q.ink ?? 'sil', outline: style === 'toon' ? (rig.outline ?? 3) : 0.01, inkColour: ink, flat: style !== 'toon' });
      pivot = [q.pivot[0] * k, q.pivot[1] * k]; sole = q.sole ? scalePts(q.sole, k) : undefined;
    } else {
      const s = byId.get(q.clone), off = scalePts([q.offset ?? [0, 0]], k)[0];
      bm = { ...s.bm, ox: s.bm.ox + off[0], oy: s.bm.oy + off[1] };
      pivot = q.pivot ? [q.pivot[0] * k, q.pivot[1] * k] : [s.pivotFig[0] + off[0], s.pivotFig[1] + off[1]];
      sole = q.sole ? scalePts(q.sole, k) : s.soleFig?.map(([x, y]) => [x + off[0], y + off[1]]);
    }
    if (q.shade != null && q.shade !== 1) bm = shadePart(bm, q.shade);
    const e = { id: q.id, joint: q.joint, parent: q.parent, bm, pivotFig: pivot, soleFig: sole, order: order.get(q.id) };
    byId.set(q.id, e); built.push(e);
    if (debug) debug(q.id, bm);
  }
  built.sort((a, b) => a.order - b.order);
  // world px relative to the feet; each part bitmap is drawn at (ox - feet.x, oy - feet.y)
  const parts = built.map((e) => ({
    id: e.id, joint: e.joint, parent: e.parent, bm: e.bm,
    pivot: [e.pivotFig[0] - feet[0], e.pivotFig[1] - feet[1]], sole: e.soleFig?.map(([x, y]) => [x - feet[0], y - feet[1]]),
    place: [e.bm.ox - feet[0], e.bm.oy - feet[1]],
  }));
  return { parts, k, feet, centerX: ((rig.centerX ?? rig.feet[0]) - rig.feet[0]) * k, fig };
}

/** Render one frame into a fresh w*h canvas. */
export function renderFrame(built, p, idle, pose, { w, h, anchorX, anchorY, sc = 2 }) {
  const cv = { w, h, data: new Uint8ClampedArray(w * h * 4) };
  const mats = poseMatrices(built.parts, p, idle, pose, { sc, centerX: built.centerX });
  for (const q of built.parts) drawPart(cv, q.bm, mul(translate(anchorX, anchorY), mul(mats.get(q.id), translate(q.place[0], q.place[1]))));
  return cv;
}

export async function buildSheet(opts, log = () => {}) {
  const rig = validateRig(JSON.parse(fs.readFileSync(opts.rig, 'utf8')));
  let src;
  try { src = decodePNG(fs.readFileSync(opts.image)); } catch (e) { throw new Error(`cannot read image ${opts.image}: ${e.message}`); }
  const { bipedPose, POSES } = await import(pathToFileURL(path.join(ROOT, 'src/art/biped.js')).href);
  if (opts.debugParts) fs.mkdirSync(opts.debugParts, { recursive: true });
  const built = buildParts(rig, src, {
    style: opts.style, masks: opts.masks, sheetScale: opts.frameHeight / 240,
    debug: opts.debugParts ? (id, bm) => fs.writeFileSync(path.join(opts.debugParts, `${id}.png`), encodePNG(bm.w, bm.h, bm.data)) : null,
  });
  const frameH = opts.frameHeight, frameW = Math.round(frameH * 1.3), anchorX = Math.round(frameW * 0.61), anchorY = frameH - Math.round(frameH * 0.075);
  const rows = POSES.map((name) => ({ name, n: framesFor(name, opts.frames) }));
  const cols = Math.max(...rows.map((r) => r.n)), sheetW = cols * frameW, sheetH = rows.length * frameH;
  const sheet = new Uint8ClampedArray(sheetW * sheetH * 4), idle = bipedPose('idle', 0, 0), poses = {};
  rows.forEach((r, row) => {
    poses[r.name] = { row, frames: r.n };
    if (LOOP_SECONDS[r.name]) poses[r.name].fps = Math.round((r.n / LOOP_SECONDS[r.name]) * 1000) / 1000;
    for (let i = 0; i < r.n; i++) {
      const { phase, t } = sampleAt(r.name, i, r.n), p = bipedPose(r.name, phase, t);
      const cv = renderFrame(built, p, idle, r.name, { w: frameW, h: frameH, anchorX, anchorY });
      for (let y = 0; y < frameH; y++) sheet.set(cv.data.subarray(y * frameW * 4, (y + 1) * frameW * 4), ((row * frameH + y) * sheetW + i * frameW) * 4);
    }
    log(`${r.name} x${r.n}`);
  });
  fs.mkdirSync(opts.out, { recursive: true });
  const json = { id: opts.id ?? rig.id ?? 'char', frameW, frameH, anchorX, anchorY, scale: 240 / opts.frameHeight, poses };
  fs.writeFileSync(path.join(opts.out, 'sheet.png'), encodePNG(sheetW, sheetH, sheet));
  fs.writeFileSync(path.join(opts.out, 'sheet.json'), JSON.stringify(json, null, 1) + '\n');
  return { sheetW, sheetH, ...json };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  let o;
  try { o = parseArgs(process.argv.slice(2)); } catch (e) { console.error(`photo-to-sheet: ${e.message}\n\n${HELP}`); process.exit(2); }
  if (o.help) { console.log(HELP); process.exit(0); }
  buildSheet(o).then((r) => console.log(`photo-to-sheet: wrote ${o.out}/sheet.png ${r.sheetW}x${r.sheetH}, frame ${r.frameW}x${r.frameH}, ${Object.keys(r.poses).length} poses`))
    .catch((e) => { console.error(`photo-to-sheet: ${e.message}`); process.exit(1); });
}
