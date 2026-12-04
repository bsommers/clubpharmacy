// Shared helpers for pixel stages L1-L7 (ARCHITECTURE.md §14). Owner: pixel-stages-a. Rects only, palette names only.
import { px, PVIEW, PX } from '../pix.js';
import { drawText, measureText } from '../font.js';

export const W = PVIEW.w, H = PVIEW.h, FT = PVIEW.floorTop, FB = PVIEW.floorBottom;
export const BAY = 128, PERIOD = 384;                       // wall strip: 3 bays of 128 px, repeats every 384
export const ZMAX = 300;
const rampOf = (r) => [0, 1, 2, 3, 4, 5].map((i) => r + i);

/** Outlined bevel block: ink outline, ramp shade 3 body, 4 highlight (top/left), 2 shade (bottom/right). */
export function blk(c, x, y, w, h, r, o = 'ink0') {
  px(c, x - 1, y - 1, w + 2, h + 2, o); px(c, x, y, w, h, r + 3);
  if (w > 2 && h > 2) { px(c, x, y, w, 1, r + 4); px(c, x, y, 1, h, r + 4); px(c, x, y + h - 1, w, 1, r + 2); px(c, x + w - 1, y, 1, h, r + 2); }
}
/** Flat outlined rect with an explicit colour. */
export const flat = (c, x, y, w, h, col, o = 'ink0') => { px(c, x - 1, y - 1, w + 2, h + 2, o); px(c, x, y, w, h, col); };
/** Filled disc (scanlines) with outline; ramp shade 3, highlight top-left. */
export function disc(c, cx, cy, r, ramp, o = 'ink0') {
  for (let pass = 0; pass < 2; pass++) {
    const rr = r + (pass ? 0 : 1);
    for (let dy = -rr; dy <= rr; dy++) { const hw = Math.floor(Math.sqrt(rr * rr + rr * 0.6 - dy * dy)); px(c, cx - hw, cy + dy, hw * 2 + 1, 1, pass ? ramp + (dy > r * 0.4 ? 2 : 3) : o); }
  }
  if (r >= 3) px(c, cx - Math.floor(r * 0.5), cy - Math.floor(r * 0.5), 2, 1, ramp + 5);
}
/** Sign plaque with centred text. */
export function sign(c, x, y, w, label, bg, fg = 'white5', size = 'small') {
  const h = size === 'big' ? 11 : 9;
  blk(c, x, y, w, h, bg); drawText(c, label, x + (w >> 1), y + (size === 'big' ? 2 : 2), fg, { size, align: 'center' });
}
/** Fluorescent tube hanging from the ceiling. */
export function tube(c, x, y, w, glow = 'white5') {
  px(c, x + 2, y - 5, 1, 5, 'steel2'); px(c, x + w - 3, y - 5, 1, 5, 'steel2');
  px(c, x - 1, y - 1, w + 2, 5, 'ink0'); px(c, x, y, w, 3, glow); px(c, x, y + 2, w, 1, 'white3');
}
/** Steel pallet rack: uprights + orange beams; fill(c, x, y, w, h, shelfIndex) paints each shelf bay. */
export function rack(c, x, y, w, h, shelves, fill, beam = 'orange') {
  const sh = Math.floor(h / shelves);
  for (let s = 0; s < shelves; s++) { const by = y + s * sh; if (fill) fill(c, x + 2, by + 2, w - 4, sh - 5, s); }
  for (let s = 0; s <= shelves; s++) { const by = Math.min(y + h - 3, y + s * sh); px(c, x, by - 1, w, 4, 'ink0'); px(c, x, by, w, 2, beam + 3); px(c, x, by + 2, w, 1, beam + 1); px(c, x, by, w, 1, beam + 4); }
  for (const ux of [x - 1, x + w - 2]) { px(c, ux - 1, y, 4, h, 'ink0'); px(c, ux, y, 2, h, 'steel3'); px(c, ux, y, 1, h, 'steel4'); }
}
/** Crate/box stack: n boxes in a row. */
export function boxes(c, x, y, n, bw, bh, ramps) { for (let i = 0; i < n; i++) blk(c, x + i * (bw + 1), y - bh, bw, bh, ramps[i % ramps.length]); }
/** Wooden pallet base. */
export function pallet(c, x, y, w) { px(c, x - 1, y - 4, w + 2, 5, 'ink0'); px(c, x, y - 3, w, 1, 'tan3'); px(c, x, y - 2, w, 1, 'tan1'); for (let i = 0; i < 3; i++) px(c, x + i * ((w - 4) >> 1), y - 3, 4, 3, 'tan2'); }

/** Pre-render fn(ctx) into a w*h canvas (lazy, guarded); falls back to direct drawing (tests / no DOM). */
export function bake(w, h, fn) {
  let cv = null;
  return {
    w, h,
    blit(ctx, x, y) {
      if (!cv && typeof document !== 'undefined') {
        cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        fn(cv.getContext('2d'));
      }
      if (cv) ctx.drawImage(cv, Math.round(x), Math.round(y));
      else { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); fn(ctx); ctx.restore(); }
    },
  };
}
const mod = (a, n) => ((a % n) + n) % n;
/** Blit a periodic strip, scrolled by integer offset `off`, across the screen width. */
export function scroll(ctx, strip, off, y = 0) { for (let x = -mod(Math.round(off), strip.w); x < W; x += strip.w) strip.blit(ctx, x, y); }
/** Call fn(dx) for each visible copy of a PERIOD-wide wall strip. */
export function eachCopy(off, fn) { for (let dx = -mod(Math.round(off), PERIOD); dx < W; dx += PERIOD) fn(dx); }

/** Default ceiling: girder with zig-zag web + hanging tubes (period 384). */
export function ceilingStrip(c, o = {}) {
  const t = o.truss ?? 'steel', g = o.glow ?? 'white5', y0 = o.y ?? 4;
  px(c, 0, y0, W, 4, 'ink0'); px(c, 0, y0 + 1, W, 2, t + 2); px(c, 0, y0 + 1, W, 1, t + 3);
  px(c, 0, y0 + 11, W, 3, 'ink0'); px(c, 0, y0 + 12, W, 1, t + 2);
  for (let x = 0; x < W; x += 12) { px(c, x, y0 + 4 + ((x / 12) & 1 ? 0 : 1), 1, 7, t + 1); px(c, x + 1, y0 + 5, 1, 5, t + 2); px(c, x + 6, y0 + 4, 1, 7, t + 1); }
  for (let x = 24; x < W; x += 96) tube(c, x, y0 + 18, 30, g);
}
/** Distant silhouette racking for the mid layer. */
export function farRacks(c, y, h, col0, col1) {
  for (let x = 0; x < W; x += 48) { px(c, x, y, 2, h, col1); px(c, x + 22, y, 2, h, col1); for (let s = 0; s < 4; s++) { px(c, x, y + s * (h >> 2), 24, 2, col1); px(c, x + 3 + (s & 1) * 3, y + s * (h >> 2) + 3, 12, (h >> 2) - 6, col0); } }
}

function wallFloor(ctx, o, camX) {
  // perspective floor: rows converge towards the back wall; checker/seams computed per row, rects only
  const off = camX * PX, cx = W / 2, f = o.floor;
  const tw = (f.seam ?? 150) * PX, bandZ = f.zStep ?? 0;
  for (let y = FT; y < H; y++) {
    const zt = Math.min(1, (y - FT) / (FB - FT)), s = 0.78 + 0.22 * zt, zone = zt < 0.34 ? 0 : zt < 0.67 ? 1 : 2;
    px(ctx, 0, y, W, 1, f.ramp[zone]);
    const k0 = Math.floor((off + cx - cx / s) / tw) - 1, k1 = Math.ceil((off + cx + cx / s) / tw) + 1;
    const band = bandZ ? Math.floor((zt * ZMAX) / bandZ) : 0;
    const bandEdge = bandZ && Math.floor(((zt - 1 / (FB - FT)) * ZMAX) / bandZ) !== band;
    if (bandEdge) px(ctx, 0, y, W, 1, f.seamCol[zone]);
    for (let k = k0; k <= k1; k++) {
      const sx = Math.round(cx + (k * tw - off - cx) * s), ex = Math.round(cx + ((k + 1) * tw - off - cx) * s);
      if (ex < 0 || sx >= W) continue;
      if (f.alt && !bandEdge && ((k + band) & 1)) px(ctx, Math.max(0, sx), y, Math.min(W, ex) - Math.max(0, sx), 1, f.alt[zone]);
      if (!bandEdge && sx >= 0 && sx < W) px(ctx, sx, y, 1, 1, f.seamCol[zone]);
    }
    if (f.speck && ((y * 7) & 3) === 0) for (let k = k0; k <= k1; k++) { const sx = Math.round(cx + ((k + 0.5 + ((y * 13) % 5) / 9) * tw - off - cx) * s); if (sx >= 0 && sx < W) px(ctx, sx, y, 1, 1, f.speck); }
  }
  for (const ln of f.lanes ?? []) {                          // painted lane lines between z values
    for (const z of ln.z) {
      const y = Math.round(FT + (z / ZMAX) * (FB - FT)), s = 0.78 + 0.22 * (z / ZMAX);
      if (!ln.dash) { px(ctx, 0, y, W, 2, ln.color); continue; }
      const dw = ln.dash * PX, k0 = Math.floor((off + cx - cx / s) / (dw * 2)) - 1, k1 = Math.ceil((off + cx + cx / s) / (dw * 2)) + 1;
      for (let k = k0; k <= k1; k++) px(ctx, Math.round(cx + (k * dw * 2 - off - cx) * s), y, Math.round(dw * s), 2, ln.color);
    }
  }
}

/**
 * Build a PSTAGE. cfg: {id, sky:[c0,c1,c2], wallTop?, far(c) (s=0.3 strip), mid?(c) (s=0.55 strip), wall(c) (PERIOD x FT strip, transparent allowed),
 * floor:{ramp:[far,mid,near], alt?:[..], seamCol:[..], seam, zStep, speck?, lanes?}, dyn?(ctx, wallOff, t), fgSigns?:[{text,bg,fg}] }
 */
export function makePStage(cfg) {
  const far = bake(W, FT, (c) => cfg.far(c)), mid = cfg.mid ? bake(W, FT, (c) => cfg.mid(c)) : null;
  const wall = bake(PERIOD, FT, (c) => cfg.wall(c));
  const fgS = cfg.fgSigns ?? [];
  const fg = fgS.length ? bake(PERIOD * 2, 40, (c) => {
    fgS.slice(0, 2).forEach((s, i) => {
      const w = Math.max(40, measureText(s.text) + 12), x = 60 + i * PERIOD + (i ? 30 : 0);
      px(c, x + 4, 0, 1, 14, 'ink0'); px(c, x + w - 5, 0, 1, 14, 'ink0'); px(c, x + 5, 0, 1, 14, 'steel3'); px(c, x + w - 4, 0, 1, 14, 'steel3');
      sign(c, x, 14, w, s.text, s.bg, s.fg ?? 'white5');
    });
  }) : null;
  const layers = [{ s: 0.3, draw: (ctx, camX) => scroll(ctx, far, camX * PX * 0.3) }];
  if (mid) layers.push({ s: 0.55, draw: (ctx, camX) => scroll(ctx, mid, camX * PX * 0.55) });
  const fl = cfg.floor;
  return {
    id: cfg.id,
    drawSky(ctx) {
      const b = Math.ceil(FT / 3);
      for (let i = 0; i < 3; i++) px(ctx, 0, i * b, W, Math.min(b, FT - i * b), cfg.sky[i]);
      for (let i = 1; i < 3; i++) for (let x = 0; x < W; x += 2) px(ctx, x + (i & 1), i * b - 1, 1, 1, cfg.sky[i]);     // dither seam
    },
    layers,
    drawBackWall(ctx, camX, pv, t) {
      const off = camX * PX * 0.78; scroll(ctx, wall, off, 0);
      if (cfg.dyn) cfg.dyn(ctx, off, t ?? 0);
      px(ctx, 0, FT - 1, W, 1, 'ink0');
    },
    drawFloor(ctx, camX) { wallFloor(ctx, { floor: fl }, camX); },
    drawForeground(ctx, camX) { if (fg) scroll(ctx, fg, camX * PX * 1.2, 0); },
  };
}
/** Plain wall: body colour from `top` to the floor line, trim stripe on top, dark skirting, vertical panel seams every 16 px. */
export function wallBase(c, top, body, trim, seam = null, skirt = 'grey2') {
  px(c, 0, top, W, FT - top, body);
  if (seam) for (let x = 0; x < W; x += 16) px(c, x, top + 4, 1, FT - top - 8, seam);
  px(c, 0, top, W, 1, 'ink0'); px(c, 0, top + 1, W, 3, trim); px(c, 0, top + 1, W, 1, trim.replace(/\d$/, (d) => Math.min(5, +d + 1)));
  px(c, 0, top + 4, W, 1, 'ink0');
  px(c, 0, FT - 5, W, 5, skirt); px(c, 0, FT - 5, W, 1, 'ink0'); px(c, 0, FT - 4, W, 1, skirt.replace(/\d$/, (d) => Math.min(5, +d + 1)));
}
export { rampOf, px, drawText, measureText };
