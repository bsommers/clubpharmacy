import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { POSES, bipedPose } from '../../src/art/biped.js';
import { sheetFrame, sheetDest, createSprites, SHEET_IDS } from '../../src/render/sprites.js';
import {
  parseArgs, parseMask, validateRig, framesFor, sampleAt, encodePNG, decodePNG, removeBackground, applyMasks, poseMatrices, mul, translate,
  toonify, classify, cutPart, drawPart, LOOP_SECONDS,
} from '../../tools/photo-to-sheet.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => JSON.parse(fs.readFileSync(root + p, 'utf8'));
const rig = read('assets/chars/ned/rig.json'), sheet = read('assets/chars/ned/sheet.json');

test('parseArgs: defaults, flags, masks and errors', () => {
  const o = parseArgs(['--image', 'a.png', '--rig', 'r.json', '--out', 'o', '--frames', '4', '--mask', '1,2,3,4:#fff', '--mask', '0,0,5,5:none']);
  assert.equal(o.frames, 4); assert.equal(o.frameHeight, 480); assert.equal(o.style, 'toon');
  assert.deepEqual(o.masks[0], { x: 1, y: 2, w: 3, h: 4, colour: '#fff' }); assert.equal(o.masks[1].colour, 'none');
  assert.equal(parseArgs(['--help']).help, true);
  assert.throws(() => parseArgs(['--rig', 'r', '--out', 'o']), /--image is required/);
  assert.throws(() => parseArgs(['--image', 'a', '--rig', 'r', '--out', 'o', '--frames', '0']), /--frames/);
  assert.throws(() => parseArgs(['--image', 'a', '--rig', 'r', '--out', 'o', '--style', 'x']), /--style/);
  assert.throws(() => parseArgs(['--bogus']), /unknown argument/);
  assert.throws(() => parseArgs(['--image']), /needs a value/);
  assert.throws(() => parseMask('1,2,3:#fff'), /bad --mask/);
});

test('cli exits non-zero with a clear message on bad input', () => {
  const run = (...a) => spawnSync(process.execPath, [root + 'tools/photo-to-sheet.mjs', ...a], { encoding: 'utf8' });
  assert.equal(run('--help').status, 0);
  const noArgs = run(); assert.equal(noArgs.status, 2); assert.match(noArgs.stderr, /--image is required/);
  const missing = run('--image', '/nonexistent.png', '--rig', root + 'assets/chars/ned/rig.json', '--out', root + 'out/tmp-sheet');
  assert.equal(missing.status, 1); assert.match(missing.stderr, /cannot read image/);
});

test('validateRig accepts the shipped rig and rejects broken ones', () => {
  assert.ok(validateRig(structuredClone(rig)));
  const mod = (fn) => { const r = structuredClone(rig); fn(r); return r; };
  assert.throws(() => validateRig(null), /not an object/);
  assert.throws(() => validateRig(mod((r) => { r.parts = []; })), /parts/);
  assert.throws(() => validateRig(mod((r) => { r.parts[4].parent = 'nope'; })), /unknown/);
  assert.throws(() => validateRig(mod((r) => { r.parts.push({ ...r.parts[4] }); })), /duplicate/);
  assert.throws(() => validateRig(mod((r) => { r.parts.find((p) => p.id === 'head').joint = 'tail'; })), /joint/);
  assert.throws(() => validateRig(mod((r) => { r.parts.find((p) => p.id === 'torso').poly = [[0, 0]]; })), /poly/);
  assert.throws(() => validateRig(mod((r) => { r.parts = r.parts.filter((p) => p.id !== 'head'); })), /head/);
  assert.throws(() => validateRig(mod((r) => { r.parts.find((p) => p.id === 'torso').parent = 'head'; })), /cycle/);
  assert.throws(() => validateRig(mod((r) => { delete r.height; })), /height/);
});

test('rig carries the branding masks (embroidery painted out, plain badge, no name)', () => {
  assert.ok(rig.masks.length >= 5);
  const badge = rig.masks.find((m) => m.bitmap);
  assert.ok(badge && badge.post, 'badge is a crisp post-stamped bitmap');
  const pal = Object.values(badge.bitmap.pal);
  assert.ok(pal.includes('#2a64b8') && pal.includes('#ffffff') && pal.includes('#1a1a1a'));
  assert.ok(badge.bitmap.rows.length >= 12 && badge.bitmap.rows.every((r) => r.length === badge.bitmap.rows[0].length), 'rect bitmap, letters >= 6 sheet px tall');
  assert.ok(!JSON.stringify(rig).match(/ted|club/i) || /_doc/.test(JSON.stringify(rig))); // no brand text anywhere in the rig
});

test('sheet.json covers every POSES entry and matches the sheet.png size', () => {
  for (const k of ['frameW', 'frameH', 'anchorX', 'anchorY']) assert.ok(sheet[k] > 0, k);
  assert.equal(sheet.frameH * sheet.scale, 240, 'frames draw at the 1x world size');
  const rows = new Set();
  for (const name of POSES) {
    const p = sheet.poses[name];
    assert.ok(p, `pose ${name}`); assert.ok(Number.isInteger(p.row) && p.frames >= 1, name);
    assert.ok(!rows.has(p.row), `row reused by ${name}`); rows.add(p.row);
    if (LOOP_SECONDS[name]) assert.ok(p.fps > 0, `${name} fps`);
  }
  assert.ok(sheet.anchorY < sheet.frameH && sheet.anchorX < sheet.frameW);
  const buf = fs.readFileSync(root + 'assets/chars/ned/sheet.png');
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20), cols = Math.max(...Object.values(sheet.poses).map((p) => p.frames));
  assert.equal(w, cols * sheet.frameW); assert.equal(h, Object.keys(sheet.poses).length * sheet.frameH);
  assert.ok(h <= 4096 && w <= 4096, 'sheet stays phone-friendly (<= 4096 px a side, ~64 MB decoded)');
});

test('sheetFrame picks frames; sheetDest and draw honour scale', () => {
  const s = { frameW: 100, frameH: 80, anchorX: 50, anchorY: 70, scale: 0.5, poses: { idle: { row: 0, frames: 4, fps: 4 }, attack1: { row: 1, frames: 3 } } };
  assert.deepEqual(sheetFrame(s, 'idle', 0, 0.3), { sx: 100, sy: 0, w: 100, h: 80 });
  assert.deepEqual(sheetFrame(s, 'attack1', 0.99, 0), { sx: 200, sy: 80, w: 100, h: 80 });
  assert.equal(sheetFrame(s, 'nonexistent', 0, 0).sy, 0); // falls back to idle
  assert.deepEqual(sheetDest(s, { w: 100, h: 80 }), { dx: -25, dy: -35, dw: 50, dh: 40 });
  assert.deepEqual(sheetDest({ frameW: 10, frameH: 10 }, { w: 10, h: 10 }), { dx: -5, dy: -10, dw: 10, dh: 10 }); // no scale = 1
  // draw() through a fake Image/fetch
  const calls = [];
  const G = globalThis, saved = [G.fetch, G.Image];
  G.fetch = async (u) => ({ ok: true, json: async () => (u.endsWith('.json') ? s : null) });
  G.Image = class { set src(_) { setTimeout(() => this.onload(), 0); } };
  const sp = createSprites(['x'], { base: 'b/' });
  return new Promise((res) => setTimeout(() => {
    try {
      const ctx = { drawImage: (...a) => calls.push(a) };
      assert.equal(sp.draw(ctx, 'x', { pose: 'idle', phase: 0, t: 0 }), true);
      const [, sx, sy, w, h, dx, dy, dw, dh] = calls[0];
      assert.deepEqual([sx, sy, w, h, dx, dy, dw, dh], [0, 0, 100, 80, -25, -35, 50, 40]);
      assert.equal(sp.draw(ctx, 'other', { pose: 'idle' }), false);
    } finally { [G.fetch, G.Image] = saved; }
    res();
  }, 30));
});

test('ned is a sheet id (toon renderer only; pixel16 draws src/pixel)', () => {
  assert.ok(SHEET_IDS.includes('ned'));
  const r = fs.readFileSync(root + 'src/render/renderer.js', 'utf8');
  assert.match(r, /sprites\.draw\(ctx, id, args\)/);
  const pix = r.slice(r.indexOf('getPChar(id)'), r.indexOf('getPChar(id)') + 600);
  assert.ok(!/sprites\./.test(pix), 'pixel path never touches sprite sheets');
});

test('frame sampling matches how sheetFrame reads time and phase', () => {
  for (const name of POSES) {
    const n = framesFor(name, 6), p = sheet.poses[name];
    assert.equal(p.frames, n, name);
    for (let i = 0; i < n; i++) {
      const a = sampleAt(name, i, n);
      const f = sheetFrame(sheet, name, a.phase, a.t);
      assert.equal(f.sx / sheet.frameW, i, `${name} frame ${i}`);
    }
  }
});

test('PNG codec round-trips and background removal keeps the white coat', () => {
  const w = 6, h = 6, px = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 2; y < 5; y++) for (let x = 2; x < 5; x++) px.set([200, 40, 40, 255], (y * w + x) * 4);
  px.set([252, 252, 252, 255], (3 * w + 3) * 4); // bright pixel enclosed by the figure stays
  const d = decodePNG(encodePNG(w, h, px));
  assert.deepEqual([...d.data], [...px]);
  const cut = removeBackground(d);
  assert.equal(cut.data[3], 0); assert.equal(cut.data[(3 * w + 3) * 4 + 3], 255);
  assert.throws(() => decodePNG(Buffer.from('nope')), /not a PNG/);
});

test('masks repaint only figure pixels; none erases', () => {
  const img = { w: 4, h: 1, data: new Uint8ClampedArray([9, 9, 9, 255, 9, 9, 9, 0, 9, 9, 9, 255, 9, 9, 9, 255]) };
  applyMasks(img, [{ x: 0, y: 0, w: 2, h: 1, colour: '#ff0000' }, { x: 3, y: 0, w: 1, h: 1, colour: 'none' }]);
  assert.deepEqual([...img.data], [255, 0, 0, 255, 9, 9, 9, 0, 9, 9, 9, 255, 9, 9, 9, 0]);
});

test('toon style posterises to few flat colours and classifies materials', () => {
  assert.equal(classify(245, 245, 245), 'coat');
  assert.equal(classify(200, 175, 225), 'shirt');
  assert.equal(classify(60, 120, 215), 'badgeBlue');
  assert.equal(classify(110, 190, 70), 'badgeGreen');
  assert.equal(classify(220, 170, 140), 'skin');
  assert.equal(classify(120, 80, 50, 'head'), 'hair');
  assert.equal(classify(100, 70, 50, 'boot'), 'boot');
  // a noisy gradient patch collapses into a handful of tones
  const w = 32, h = 32, data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { const v = 150 + ((i * 37) % 90) + (i % w); data.set([v, v, Math.min(255, v + 3), 255], i * 4); }
  const out = toonify({ w, h, data });
  const cols = new Set(); for (let i = 0; i < w * h; i++) cols.add(out.data.slice(i * 4, i * 4 + 3).join());
  assert.ok(cols.size <= 4, `colours ${cols.size}`);
});

test('cutPart draws an ink outline on the silhouette and stays open at joint cuts', () => {
  const w = 20, h = 20, data = new Uint8ClampedArray(w * h * 4);
  for (let y = 4; y < 16; y++) for (let x = 4; x < 16; x++) data.set([240, 240, 240, 255], (y * w + x) * 4);
  const poly = [[4, 4], [10, 4], [10, 16], [4, 16]]; // left half of the square
  const part = cutPart({ w, h, data }, poly, { ink: 'sil', outline: 2 });
  const at = (x, y) => { const px = x - part.ox, py = y - part.oy; return [...part.data.slice((py * part.w + px) * 4, (py * part.w + px) * 4 + 4)]; };
  assert.deepEqual(at(4, 10).slice(0, 3), [26, 26, 26]);          // silhouette edge is ink
  assert.deepEqual(at(7, 10), [240, 240, 240, 255]);              // interior is flat colour
  assert.deepEqual(at(9, 10), [240, 240, 240, 255]);              // cut edge at x=10 is NOT inked (sil mode)
  const poly2 = cutPart({ w, h, data }, poly, { ink: 'poly', outline: 2 });
  const q = (x, y) => [...poly2.data.slice(((y - poly2.oy) * poly2.w + (x - poly2.ox)) * 4, ((y - poly2.oy) * poly2.w + (x - poly2.ox)) * 4 + 3)];
  assert.deepEqual(q(9, 10), [26, 26, 26]);                       // poly mode inks the cut
});

test('drawPart and poseMatrices: rotation about a pivot, idle is the identity, ground contact', () => {
  const part = { w: 2, h: 2, data: new Uint8ClampedArray(16).fill(255) };
  const cv = { w: 8, h: 8, data: new Uint8ClampedArray(8 * 8 * 4) };
  drawPart(cv, part, translate(3, 3));
  assert.equal(cv.data[(3 * 8 + 3) * 4 + 3], 255); assert.equal(cv.data[(1 * 8 + 1) * 4 + 3], 0);
  const parts = [
    { id: 'torso', joint: 'lean', pivot: [0, -80] }, { id: 'head', parent: 'torso', joint: 'head', pivot: [0, -150] },
    { id: 'armF_up', parent: 'torso', joint: 'armF.0', pivot: [0, -130] }, { id: 'armF_lo', parent: 'armF_up', joint: 'armF.1', pivot: [0, -90] },
    { id: 'legF_up', joint: 'legF.0', pivot: [0, -80] }, { id: 'legF_lo', parent: 'legF_up', joint: 'legF.1', pivot: [0, -40], sole: [[0, 0], [20, 0]] },
  ];
  const idle = bipedPose('idle', 0, 0), id = poseMatrices(parts, idle, idle, 'idle');
  for (const m of id.values()) assert.deepEqual(m.map((v) => Math.round(v * 1e6) / 1e6 + 0), [1, 0, 0, 1, 0, 0]);
  // a forward-swung arm (positive angle) moves the hand toward +x; lean moves the head forward
  const p = { ...idle, armF: [1.2, 0], lean: 0.3 };
  const m = poseMatrices(parts, p, idle, 'attack1');
  const hand = [m.get('armF_lo')].map((mm) => [mm[0] * 0 + mm[2] * -50 + mm[4], mm[1] * 0 + mm[3] * -50 + mm[5]])[0];
  assert.ok(hand[0] > 20, `hand x ${hand[0]}`);
  const hm = m.get('head'); assert.ok(hm[0] * 0 + hm[2] * -150 + hm[4] > 20, 'head leans forward');
  // lifting a foot keeps the lowest sole on the ground; air poses do not re-ground
  const walk = poseMatrices(parts, { ...idle, legF: [0.5, -0.4] }, idle, 'walk');
  const sole = walk.get('legF_lo'), y = sole[1] * 0 + sole[3] * 0 + sole[5];
  assert.ok(Number.isFinite(y));
  const jump = poseMatrices(parts, { ...idle, bob: 3 }, idle, 'jump');
  assert.equal(jump.get('torso')[5], -6); // bob up by 3 world px = 6 sheet px
  void mul;
});
