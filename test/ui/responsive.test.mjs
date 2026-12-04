import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitCanvas, menuFit, touchPlacement, nextInputMode, touchControlsVisible, rotateHintVisible } from '../../src/ui/fit.js';

const near = (a, b, e = 1) => assert.ok(Math.abs(a - b) <= e, `${a} ~ ${b}`);

test('fit: phone portrait letterboxes 16:9 inside the width', () => {
  const f = fitCanvas({ vw: 390, vh: 844, dpr: 3, style: 'toon' });
  assert.equal(f.cssW, 390); near(f.cssH / f.cssW, 9 / 16, 0.01);
  assert.ok(f.backW <= 1170 && f.integer === false);
});

test('fit: phone landscape is height-bound', () => {
  const f = fitCanvas({ vw: 750, vh: 390, dpr: 3 });
  assert.ok(f.cssW <= 750 && f.cssH <= 390); assert.equal(f.cssH, 390); assert.equal(f.cssW, 693);
});

test('fit: DPR is capped at 2 and backing store at 3840x2160', () => {
  const lap = fitCanvas({ vw: 1440, vh: 810, dpr: 3 });
  assert.equal(lap.backW, 3840, 'dpr 3 is honoured up to the 3840x2160 budget');
  const phone = fitCanvas({ vw: 844, vh: 390, dpr: 3 });
  assert.equal(phone.backW, Math.round(phone.cssW * 3));
  assert.ok(fitCanvas({ vw: 1440, vh: 810, dpr: 5 }).backW <= 3840);
  const big = fitCanvas({ vw: 3840, vh: 2160, dpr: 2 });
  assert.deepEqual([big.cssW, big.cssH, big.backW, big.backH], [3840, 2160, 3840, 2160]);
  const huge = fitCanvas({ vw: 2560, vh: 1440, dpr: 2 });
  assert.ok(huge.backW <= 3840 && huge.backH <= 2160);
  assert.equal(fitCanvas({ vw: 1920, vh: 1080, dpr: 1 }).backW, 1920);
});

test('fit: toon scale is device px per logical unit', () => {
  const f = fitCanvas({ vw: 1280, vh: 720, dpr: 2 });
  assert.equal(f.scale, 2); assert.equal(f.backW, 2560);
});

test('fit: pixel16 uses an integer scale when it fills >= 90%', () => {
  const f = fitCanvas({ vw: 1920, vh: 1080, dpr: 1, style: 'pixel16' }); // 1920/384 = 5 exactly
  assert.deepEqual([f.integer, f.scale, f.cssW, f.cssH], [true, 5, 1920, 1080]);
  const g = fitCanvas({ vw: 2000, vh: 1100, dpr: 1, style: 'pixel16' }); // frac 5.09 -> 5 fills 98%
  assert.equal(g.integer, true); assert.equal(g.cssW, 1920);
  const h = fitCanvas({ vw: 1440, vh: 810, dpr: 1, style: 'pixel16' }); // frac 3.75 -> 3 is 80%
  assert.equal(h.integer, false); near(h.scale, 3.75, 0.01); assert.equal(h.cssW, 1440);
});

test('fit: pixel16 integer scale respects DPR (device px)', () => {
  const f = fitCanvas({ vw: 1440, vh: 900, dpr: 2, style: 'pixel16' }); // 2880/384 = 7.5 -> 7 is 93%
  assert.equal(f.integer, true); assert.equal(f.scale, 7); assert.equal(f.backW, 384 * 7); assert.equal(f.cssW, 384 * 7 / 2);
});

test('fit: tiny / bad input never yields zero or NaN', () => {
  const f = fitCanvas({ vw: 0, vh: NaN, dpr: 0 });
  assert.ok(f.cssW >= 0 && Number.isFinite(f.scale));
});

test('input mode: touch shows controls, keyboard / mouse hides them again', () => {
  let m = null;
  assert.equal(touchControlsVisible({ mode: m, coarse: true }), true);
  assert.equal(touchControlsVisible({ mode: m, coarse: false }), false);
  m = nextInputMode(m, { type: 'touchstart' }); assert.equal(m, 'touch');
  assert.equal(touchControlsVisible({ mode: m, coarse: false }), true);
  m = nextInputMode(m, { type: 'keydown' }); assert.equal(m, 'keys');
  assert.equal(touchControlsVisible({ mode: m, coarse: true }), false, 'iPad with a keyboard: hidden after keyboard use');
  m = nextInputMode(m, { type: 'pointerdown', pointerType: 'touch' }); assert.equal(m, 'touch');
  m = nextInputMode(m, { type: 'pointerdown', pointerType: 'mouse' }); assert.equal(m, 'keys');
  assert.equal(nextInputMode('touch', { type: 'resize' }), 'touch');
});

test('rotate hint: portrait phones only, until dismissed', () => {
  assert.equal(rotateHintVisible({ vw: 390, vh: 844, coarse: true }), true);
  assert.equal(rotateHintVisible({ vw: 390, vh: 844, coarse: true, dismissed: true }), false);
  assert.equal(rotateHintVisible({ vw: 844, vh: 390, coarse: true }), false);
  assert.equal(rotateHintVisible({ vw: 768, vh: 1024, coarse: true }), true);
  assert.equal(rotateHintVisible({ vw: 1024, vh: 1366, coarse: true }), false, 'iPad Pro portrait is fine');
  assert.equal(rotateHintVisible({ vw: 390, vh: 844, coarse: false }), false);
});

// ---- start menu fit (menuFit) ----------------------------------------------------------------------------------------------
const NAT = { natW: 330, natH: 420 }; // roughly the natural size of the main menu panel
test('menu fit: natural size at 1280x720, then tracks the game frame on big screens', () => {
  assert.equal(menuFit({ vw: 1280, vh: 720, ...NAT }).scale, 1);
  near(menuFit({ vw: 1920, vh: 1080, ...NAT }).scale, 1.5, 0.001);
  near(menuFit({ vw: 2560, vh: 1440, ...NAT }).scale, 2, 0.001);
  near(menuFit({ vw: 3840, vh: 2160, ...NAT }).scale, 3, 0.001);
});

test('menu fit: covers about the same fraction of the frame at every desktop size', () => {
  const frac = (vw, vh) => { const f = menuFit({ vw, vh, ...NAT }); return (NAT.natH * f.scale) / fitCanvas({ vw, vh }).cssH; };
  const ref = frac(1280, 720);
  for (const [w, h] of [[1920, 1080], [2560, 1440], [3840, 2160]]) near(frac(w, h), ref, 0.02);
});

test('menu fit: never taller or wider than the visual viewport (phones, landscape, tiny)', () => {
  for (const [vw, vh] of [[844, 390], [667, 375], [932, 430], [390, 844], [320, 568], [568, 320], [1024, 768], [1280, 720], [3840, 2160]]) {
    for (const nat of [{ natW: 330, natH: 420 }, { natW: 520, natH: 260 }, { natW: 820, natH: 520 }]) {
      const f = menuFit({ vw, vh, ...nat });
      if (f.maxH) assert.ok(f.maxH * f.scale <= vh, `scroll fallback panel fits: ${vw}x${vh}`);
      else assert.ok(nat.natH * f.scale <= vh * 0.94 + 0.5, `height ${vw}x${vh} ${JSON.stringify(nat)}`);
      if (nat.natW * f.scale > vw * 0.94 + 0.5) assert.ok(f.scale <= 0.5 + 1e-9, 'width overflow only at the floor');
    }
  }
});

test('menu fit: phone landscape shrinks to fit; internal scroll only as a last resort', () => {
  const a = menuFit({ vw: 844, vh: 390, natW: 520, natH: 260 }); // two-column main menu: fits at 1x
  assert.equal(a.scale, 1); assert.equal(a.maxH, null);
  const b = menuFit({ vw: 844, vh: 390, natW: 330, natH: 600 }); // too tall: scale down, no scroll
  near(b.scale, (390 * 0.94) / 600, 0.001); assert.equal(b.maxH, null);
  const c = menuFit({ vw: 667, vh: 375, natW: 330, natH: 1200 }); // absurdly tall: floor + scroll
  assert.equal(c.scale, 0.5); assert.ok(c.maxH > 0 && c.maxH * 0.5 <= 375);
});

test('menu fit: bad input is safe', () => {
  const f = menuFit({ vw: 0, vh: NaN, natW: 0, natH: undefined });
  assert.ok(Number.isFinite(f.scale) && f.scale > 0);
});

// ---- touch placement (gutter vs overlay) -----------------------------------------------------------------------------------
test('touch placement: >= 90px right gutter hosts the buttons, else overlay', () => {
  assert.equal(touchPlacement({ left: 120, right: 120 }).mode, 'gutter');
  assert.equal(touchPlacement({ left: 120, right: 120 }).moveZone, 'gutter');
  assert.equal(touchPlacement({ left: 40, right: 100 }).moveZone, 'canvas', 'narrow left gutter: stick stays on the canvas');
  assert.equal(touchPlacement({ left: 89.9, right: 89.9 }).mode, 'overlay');
  assert.equal(touchPlacement({ left: 0, right: 0 }).mode, 'overlay');
  assert.equal(touchPlacement({ left: 200, right: 60 }).mode, 'overlay', 'decided by the right (action) gutter');
  assert.equal(touchPlacement().mode, 'overlay');
});

test('touch placement: real phone sizes (gutter measured from the fitted canvas)', () => {
  const mode = (vw, vh) => { const f = fitCanvas({ vw, vh }), g = (vw - f.cssW) / 2; return touchPlacement({ left: g, right: g }).mode; };
  assert.equal(mode(844, 390), 'overlay'); // 75px each side
  assert.equal(mode(667, 375), 'overlay');
  assert.equal(mode(915, 412), 'gutter'); // 91px each side
  assert.equal(mode(2400, 1080), 'gutter'); // 20:9 phone
  assert.equal(mode(1024, 768), 'overlay'); // iPad: bars are top/bottom
});
