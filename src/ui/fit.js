/**
 * Responsive fit math + input-mode tracking (pure, no DOM at import time; unit-tested in test/ui/responsive.test.mjs).
 * The game draws in 1280x720 logical units (toon) or a 384x216 buffer (pixel16); this decides the on-screen CSS size.
 */
export const LOGICAL = Object.freeze({ w: 1280, h: 720 });
export const PIXEL = Object.freeze({ w: 384, h: 216 });
export const MAX_BACK = Object.freeze({ w: 3840, h: 2160 });
export const MAX_DPR = 3; // the 3840x2160 pixel budget below is what really caps big screens
export const GUTTER_MIN = 90; // CSS px: a letterbox side gutter at least this wide hosts the touch controls
export const OVERLAY_OPACITY = 0.55; // touch buttons drawn over the playfield (no usable gutter)

/**
 * fitCanvas({vw, vh, dpr, style}) -> {cssW, cssH, backW, backH, scale, integer}
 *  vw/vh: available CSS px (already minus safe-area insets). The result is the largest 16:9 fit.
 *  backW/backH: ideal backing-store size in device px (DPR capped at 2 and the store capped at 3840x2160).
 *  scale: device px per logical unit (toon) or per buffer pixel (pixel16).
 *  integer: pixel16 only - true when an integer scale fills >= 90% of the fractional fit (then cssW/cssH land on whole device px multiples).
 */
export function fitCanvas({ vw, vh, dpr = 1, style = 'toon' } = {}) {
  vw = Math.max(1, Number(vw) || 1); vh = Math.max(1, Number(vh) || 1);
  const rawDpr = Number(dpr) > 0 ? Number(dpr) : 1;
  const fit = Math.min(vw / 16, vh / 9); // CSS px per 16:9 unit
  let cssW = fit * 16, cssH = fit * 9;
  const d = Math.min(rawDpr, MAX_DPR, MAX_BACK.w / cssW, MAX_BACK.h / cssH);
  if (style === 'pixel16') {
    const frac = Math.min((vw * d) / PIXEL.w, (vh * d) / PIXEL.h); // device px per buffer px
    const k = Math.floor(frac);
    if (k >= 1 && k / frac >= 0.9) {
      return { cssW: (PIXEL.w * k) / d, cssH: (PIXEL.h * k) / d, backW: PIXEL.w * k, backH: PIXEL.h * k, scale: k, integer: true };
    }
    const backW = Math.round(cssW * d);
    return { cssW: Math.floor(cssW), cssH: Math.floor(cssH), backW, backH: Math.round(cssH * d), scale: frac, integer: false };
  }
  cssW = Math.floor(cssW); cssH = Math.floor(cssH);
  const backW = Math.round(cssW * d), backH = Math.round(cssH * d);
  return { cssW, cssH, backW, backH, scale: backW / LOGICAL.w, integer: false };
}

/**
 * Start-menu scale. The menu is laid out at natural size (natW x natH CSS px, measured) then scaled with transform.
 * It tracks the game frame (frame / 1280x720, so it covers the same fraction of the frame at 1280x720, 1920x1080, 4K ...),
 * never below 1x for readability, then shrinks until it fits inside margin * viewport (min of both axes).
 * Only when that would drop below minScale does it stop shrinking and ask for internal scroll: maxH is the panel max-height in natural px.
 * -> { scale, maxH|null, base }
 */
export function menuFit({ vw, vh, natW = 300, natH = 400, margin = 0.94, minScale = 0.5, maxScale = 3.2 } = {}) {
  vw = Math.max(1, Number(vw) || 1); vh = Math.max(1, Number(vh) || 1);
  natW = Math.max(1, Number(natW) || 1); natH = Math.max(1, Number(natH) || 1);
  const base = Math.min(vw / LOGICAL.w, vh / LOGICAL.h);
  const want = Math.min(maxScale, Math.max(1, base));
  let scale = Math.min(want, (vw * margin) / natW, (vh * margin) / natH), maxH = null;
  if (scale < minScale) { scale = minScale; if (natH * scale > vh * margin) maxH = Math.floor((vh * margin) / scale); }
  return { scale, maxH, base };
}

/**
 * Where the touch controls go. left/right = usable letterbox gutter widths in CSS px beside the canvas (safe-area insets removed).
 * gutter: action buttons live in the right gutter (and the move zone in the left gutter when that is wide enough too, else on the canvas's left half).
 * overlay: buttons float over the playfield, drawn at OVERLAY_OPACITY.
 */
export function touchPlacement({ left = 0, right = 0, min = GUTTER_MIN } = {}) {
  const gutter = right >= min;
  return { mode: gutter ? 'gutter' : 'overlay', moveZone: gutter && left >= min ? 'gutter' : 'canvas', left, right };
}

/** Which input device was used last. Touch events -> 'touch'; keyboard or a real mouse -> 'keys'. Anything else keeps the mode. */
export function nextInputMode(mode, evt = {}) {
  const { type, pointerType } = evt;
  if (type === 'touchstart' || type === 'touchend') return 'touch';
  if (type === 'pointerdown' || type === 'pointermove') {
    if (pointerType === 'touch' || pointerType === 'pen') return 'touch';
    if (pointerType === 'mouse') return 'keys';
    return mode;
  }
  if (type === 'keydown') return 'keys';
  return mode;
}

/** Show the on-screen controls? Before any input, fall back to whether the primary pointer is coarse (phones/tablets). */
export function touchControlsVisible({ mode = null, coarse = false } = {}) {
  if (mode === 'touch') return true;
  if (mode === 'keys') return false;
  return !!coarse;
}

/** Show the "rotate your phone" hint: portrait + narrow + coarse pointer, and not dismissed. */
export function rotateHintVisible({ vw, vh, coarse = false, dismissed = false } = {}) {
  return !dismissed && !!coarse && vh > vw && vw < 820;
}

/** Browser glue: wires fit, input mode, fullscreen and the rotate hint. Returns { relayout, dispose }. */
export function installResponsive({ canvas, stage, getStyle, onFit, win = window, doc = document } = {}) {
  if (!canvas || !stage || !doc?.documentElement || !doc.body?.classList || typeof win?.getComputedStyle !== 'function') {
    return { relayout() {}, layout() {}, toggleFullscreen() {}, dispose() {} }; // not a real browser DOM (unit tests with fakes)
  }
  const num = (v) => parseFloat(v) || 0;
  let queued = false, mode = null, dismissed = false;
  const coarseMq = win.matchMedia?.('(pointer: coarse)');
  const rotate = doc.getElementById('rotate-hint');

  function layout() {
    queued = false;
    const vv = win.visualViewport;
    const cs = win.getComputedStyle(stage);
    const iw = vv?.width || win.innerWidth, ih = vv?.height || win.innerHeight;
    const vw = Math.max(1, Math.min(iw, stage.clientWidth || iw) - num(cs.paddingLeft) - num(cs.paddingRight));
    const vh = Math.max(1, Math.min(ih, stage.clientHeight || ih) - num(cs.paddingTop) - num(cs.paddingBottom));
    const fit = fitCanvas({ vw, vh, dpr: win.devicePixelRatio || 1, style: getStyle?.() });
    canvas.style.width = fit.cssW + 'px'; canvas.style.height = fit.cssH + 'px';
    canvas.dataset.scale = fit.scale.toFixed(3); canvas.dataset.integer = String(fit.integer);
    canvas.classList.toggle('pixelated', getStyle?.() === 'pixel16');
    try { onFit?.(fit); } catch { /* a consumer must not break layout */ }
    const rect = canvas.getBoundingClientRect?.();
    if (rect) { // usable letterbox gutters beside the canvas -> where the touch controls go (CSS reads --gutter-l/r and body.touch-gutter*)
      const gl = Math.max(0, rect.left - num(cs.paddingLeft)), gr = Math.max(0, iw - rect.right - num(cs.paddingRight));
      const place = touchPlacement({ left: gl, right: gr });
      const rs = doc.documentElement.style;
      rs.setProperty('--gutter-l', gl.toFixed(1) + 'px'); rs.setProperty('--gutter-r', gr.toFixed(1) + 'px');
      doc.body.classList.toggle('touch-gutter', place.mode === 'gutter');
      doc.body.classList.toggle('touch-gutter-left', place.mode === 'gutter' && place.moveZone === 'gutter');
    }
    const coarse = !!coarseMq?.matches;
    doc.body.classList.toggle('touch-mode', touchControlsVisible({ mode, coarse }));
    if (rotate) rotate.hidden = !rotateHintVisible({ vw: iw, vh: ih, coarse, dismissed });
  }
  const relayout = () => { if (!queued) { queued = true; win.requestAnimationFrame(layout); } };
  const setMode = (e) => { const m = nextInputMode(mode, e); if (m !== mode) { mode = m; relayout(); } };

  const on = (t, type, fn, o) => { t?.addEventListener?.(type, fn, o); return () => t?.removeEventListener?.(type, fn, o); };
  const offs = [
    on(win, 'resize', relayout), on(win, 'orientationchange', relayout),
    on(win.visualViewport, 'resize', relayout), on(win.visualViewport, 'scroll', relayout),
    on(doc, 'touchstart', setMode, { passive: true, capture: true }),
    on(doc, 'pointerdown', setMode, { capture: true }),
    on(doc, 'keydown', (e) => { setMode(e); if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggleFullscreen(); } }),
    on(doc, 'fullscreenchange', relayout), on(doc, 'webkitfullscreenchange', relayout),
  ];
  const fsEl = () => doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  const fsOk = !!(doc.documentElement.requestFullscreen || doc.documentElement.webkitRequestFullscreen);
  function toggleFullscreen() {
    if (!fsOk) return;
    try {
      if (fsEl()) (doc.exitFullscreen ?? doc.webkitExitFullscreen).call(doc);
      else (doc.documentElement.requestFullscreen ?? doc.documentElement.webkitRequestFullscreen).call(doc.documentElement);
    } catch { /* fullscreen may be blocked */ }
  }
  const fsBtn = doc.getElementById('fs-btn');
  if (fsBtn) { fsBtn.hidden = !fsOk; fsBtn.addEventListener('click', toggleFullscreen); }
  doc.getElementById('rotate-dismiss')?.addEventListener('click', () => { dismissed = true; relayout(); });
  layout();
  return { relayout, layout, toggleFullscreen, dispose() { offs.forEach((f) => f()); } };
}
