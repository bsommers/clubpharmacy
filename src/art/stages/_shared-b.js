// Shared helpers for stages L8-L13 (art-stages-b). Self-contained fallback; no dependency on _shared-a.js.
import { VIEW, project, screenXAt, floorY } from '../../core/view.js';
export { VIEW, project, screenXAt, floorY };

export const BACK_S = VIEW.sBack;
/** Deterministic hash -> [0,1). */
export const hash = (i, k = 0) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Shade a #rrggbb colour by amt (-1..1). */
const shadeCache = new Map();
export function shade(hex, amt) {
  const key = hex + amt, c = shadeCache.get(key); if (c) return c;
  const n = parseInt(hex.slice(1), 16), f = (v) => clamp(Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt), 0, 255);
  const r = `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; shadeCache.set(key, r); return r;
}
/** Filled rect with optional outline. */
export function box(ctx, x, y, w, h, fill, line, lw = 2) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}
export function rbox(ctx, x, y, w, h, r, fill, line, lw = 2) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); }
}
export function poly(ctx, pts, fill, line, lw = 2) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
export function circ(ctx, x, y, r, fill, line, lw = 2) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); }
}
export function line(ctx, x1, y1, x2, y2, col, lw = 2) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
export function text(ctx, s, x, y, size, col, align = 'center', weight = '900') {
  ctx.font = `${weight} ${size}px "Arial Black", Impact, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y);
}
/** Hanging department sign (rect on two chains). cx,top in screen px. */
export function hangSign(ctx, cx, top, w, h, label, bg, fg, ink = '#1a1a22') {
  line(ctx, cx - w * 0.35, 0, cx - w * 0.35, top, ink, 2); line(ctx, cx + w * 0.35, 0, cx + w * 0.35, top, ink, 2);
  rbox(ctx, cx - w / 2, top, w, h, 6, bg, ink, 3); text(ctx, label, cx, top + h / 2 + 1, h * 0.52, fg);
}

/** Iterate wall periods visible at parallax scale s. fn(sx, i, scale, worldX). period is in world px. */
export function eachTile(camX, s, period, margin, fn) {
  // world x visible at scale s: sx in [-margin, w+margin] -> x = (sx - cx)/s + camX + cx
  const cx = VIEW.w / 2, xa = (-margin - cx) / s + camX + cx, xb = (VIEW.w + margin - cx) / s + camX + cx;
  for (let i = Math.floor(xa / period); i <= Math.ceil(xb / period); i++) fn(screenXAt(i * period, camX, s), i, s, i * period);
}

/** Back-wall helper: fills wall colour to floorTop, with optional wainscot band + vertical seams. */
export function wallBase(ctx, camX, o) {
  const top = o.top ?? 0, h = VIEW.floorTop - top;
  ctx.fillStyle = o.wall; ctx.fillRect(0, top, VIEW.w, h);
  if (o.band) { ctx.fillStyle = o.band; ctx.fillRect(0, VIEW.floorTop - (o.bandH ?? 70), VIEW.w, o.bandH ?? 70); }
  if (o.seam) eachTile(camX, BACK_S, o.seamEvery ?? 160, 10, (sx) => { ctx.fillStyle = o.seam; ctx.fillRect(sx, top, 2, h); });
  ctx.fillStyle = o.base ?? 'rgba(0,0,0,0.25)'; ctx.fillRect(0, VIEW.floorTop - 8, VIEW.w, 8);
}

/** Floor trapezoid with converging lines. o: {base, alt, line, xEvery, zRows, checker, stripe:{x,w,col}[]} */
export function floorBase(ctx, camX, o) {
  const T = VIEW.floorTop, B = VIEW.floorBottom, H = VIEW.h;
  ctx.fillStyle = o.base; ctx.fillRect(0, T, VIEW.w, H - T);
  const xe = o.xEvery ?? 120, rows = o.zRows ?? 6;
  if (o.checker) {
    for (let r = 0; r < rows; r++) {
      const z0 = (r / rows) * VIEW.zMax, z1 = ((r + 1) / rows) * VIEW.zMax, y0 = floorY(z0), y1 = floorY(z1);
      const x0 = project(0, 0, z0, camX), x1 = project(0, 0, z1, camX), s0 = x0.s, s1 = x1.s, cx = VIEW.w / 2;
      const xa = (-cx) / s1 + camX + cx, xb = (VIEW.w - cx) / s1 + camX + cx;
      for (let i = Math.floor(xa / xe) - 1; i <= Math.ceil(xb / xe); i++) {
        if (((i + r) & 1) === 0) continue;
        const a0 = screenXAt(i * xe, camX, s0), a1 = screenXAt((i + 1) * xe, camX, s0), b0 = screenXAt(i * xe, camX, s1), b1 = screenXAt((i + 1) * xe, camX, s1);
        poly(ctx, [a0, y0, a1, y0, b1, y1, b0, y1], o.alt);
      }
    }
  }
  if (o.stripes) for (const st of o.stripes) {
    const per = st.every ?? 0;
    const draw = (wx) => {
      const a = project(wx, 0, 0, camX), b = project(wx, 0, VIEW.zMax, camX), a2 = project(wx + st.w, 0, 0, camX), b2 = project(wx + st.w, 0, VIEW.zMax, camX);
      poly(ctx, [a.sx, T, a2.sx, T, b2.sx, B, b.sx, B], st.col);
    };
    if (per) { const xa = camX - 600, xb = camX + VIEW.w + 600; for (let i = Math.floor(xa / per); i <= Math.ceil(xb / per); i++) draw(i * per + (st.off ?? 0)); } else draw(st.x);
  }
  ctx.strokeStyle = o.line; ctx.lineWidth = 1.5; ctx.beginPath();
  const xa = camX - 700, xb = camX + VIEW.w + 700;
  for (let i = Math.floor(xa / xe); i <= Math.ceil(xb / xe); i++) { const a = project(i * xe, 0, 0, camX), b = project(i * xe, 0, VIEW.zMax, camX); ctx.moveTo(a.sx, T); ctx.lineTo(b.sx, B); }
  for (let r = 0; r <= rows; r++) { const y = floorY((r / rows) * VIEW.zMax); ctx.moveTo(0, y); ctx.lineTo(VIEW.w, y); }
  ctx.stroke();
  // back-wall contact shadow + gentle front vignette
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, T, VIEW.w, 10);
}

/** Steel warehouse racking silhouette strip (far parallax layer). */
export function racking(ctx, camX, s, o) {
  const period = o.period ?? 220, y1 = o.y1 ?? VIEW.floorTop - 6, top = o.top ?? 120;
  eachTile(camX, s, period, 40, (sx, i) => {
    const w = period * s; ctx.fillStyle = o.post; ctx.fillRect(sx, top, 6 * s + 2, y1 - top);
    const lv = o.levels ?? 3;
    for (let l = 0; l < lv; l++) {
      const y = top + 30 + l * ((y1 - top - 40) / lv); ctx.fillStyle = o.beam; ctx.fillRect(sx, y, w, 7);
      const n = 1 + Math.floor(hash(i, l) * 3);
      for (let k = 0; k < n; k++) { const bw = (24 + hash(i, l * 7 + k) * 40) * s, bx = sx + 12 * s + k * (w / n); const bh = (22 + hash(i + 9, l + k) * 18) * s;
        ctx.fillStyle = o.boxes[(i + l + k) & (o.boxes.length - 1)]; ctx.fillRect(bx, y - bh, bw, bh); }
    }
  });
}

/** Fluorescent ceiling strip lights, scrolling at scale s. */
export function ceilingLights(ctx, camX, s, o = {}) {
  eachTile(camX, s, o.period ?? 300, 80, (sx, i) => {
    const on = !(o.flicker && hash(i, 3) < o.flicker.share && (Math.floor(o.flicker.t * 9 + i * 3) % 5 < 2));
    ctx.fillStyle = on ? (o.col ?? '#f4f7ff') : '#4a4f58'; ctx.fillRect(sx, o.y ?? 24, 120 * s, 8);
    if (on) { ctx.fillStyle = o.glow ?? 'rgba(255,255,240,0.10)'; ctx.fillRect(sx - 10, (o.y ?? 24) + 8, 140 * s, 22); }
  });
}

/** Wrap a draw function so its output is cached in an offscreen canvas strip when a document exists. */
export function sprite(w, h, paint) {
  let cv = null, bad = false;
  return (ctx, x, y, sc = 1) => {
    if (!cv && !bad) { if (typeof document === 'undefined') bad = true; else { cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d')); } }
    if (cv) ctx.drawImage(cv, x, y, w * sc, h * sc); else { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); paint(ctx); ctx.restore(); }
  };
}

/** Standard stage factory so each level file only supplies dressing. */
export function makeStage(def) {
  return {
    id: def.id, name: def.name, palette: def.palette, drawSky: def.drawSky,
    layers: def.layers ?? [],
    drawBackWall: def.drawBackWall,
    drawFloor: def.drawFloor,
    drawForeground: def.drawForeground,
  };
}
