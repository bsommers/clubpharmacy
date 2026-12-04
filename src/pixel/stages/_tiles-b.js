// Shared helpers for pixel stages L8-L13 (pixel-stages-b): tiny 3x5 font, cached strips, tile floor, stage factory.
// Everything draws with px()/opx() at integer coordinates using PAL names only.
import { PVIEW, PX, px, opx } from '../pix.js';

export const W = PVIEW.w, FT = PVIEW.floorTop, FB = PVIEW.floorBottom;   // 384, 118, 210
export const PERIOD = 768;
export const hash = (n) => { let h = (n | 0) * 374761393 + 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const mod = (a, n) => ((a % n) + n) % n;

// ---- 3x5 bitmap font (local; src/pixel/font.js is owned by pixel-stages-a) ----
const G = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '!': '010010010000010', '-': '000000111000000', '.': '000000000000010', "'": '010010000000000', ':': '000010000010000',
  '&': '010101010101011', '/': '001001010100100', '%': '101001010100101',
};
export const textW = (s) => s.length * 4 - 1;
export function text(ctx, s, x, y, c) {
  s = String(s).toUpperCase();
  for (let i = 0; i < s.length; i++) { const g = G[s[i]]; if (!g) continue;
    for (let k = 0; k < 15; k++) if (g[k] === '1') px(ctx, x + i * 4 + (k % 3), y + ((k / 3) | 0), 1, 1, c); }
}
/** Sign: outlined plate with centred text. */
export function sign(ctx, s, x, y, bg, fg, pad = 3) {
  const w = textW(s) + pad * 2; opx(ctx, x, y, w, 9, bg); text(ctx, s, x + pad, y + 2, fg); return w;
}

// ---- cached strips ----
const mk = (w, h) => { if (typeof document === 'undefined') return null; try { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } catch { return null; } };
/** Pre-render paint(ctx,w,h) once; returns blit(ctx, x, y) that also works without a DOM (paints directly). */
export function strip(w, h, paint) {
  let cv = null, tried = false;
  return (ctx, x, y = 0) => {
    if (!tried) { tried = true; cv = mk(w, h); if (cv) { const c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false; paint(c2, w, h); } }
    if (cv) ctx.drawImage(cv, x, y);
    else { ctx.save(); ctx.translate(x, y); paint(ctx, w, h); ctx.restore(); }
  };
}
/** Blit a periodic strip so it covers 0..W given integer scroll offset. */
function tileStrip(ctx, blit, period, off, y) { let x = -mod(off, period); for (; x < W; x += period) blit(ctx, x, y); }

// ---- scenery primitives (all take integer low-res coords) ----
export function bricks(ctx, x, y, w, h, c1, c2, ln, bw = 8, bh = 4) {
  px(ctx, x, y, w, h, c1);
  for (let j = 0; j * bh < h; j++) { px(ctx, x, y + j * bh, w, 1, ln);
    for (let i = (j & 1 ? bw / 2 : 0); i < w; i += bw) { px(ctx, x + i, y + j * bh, 1, bh, ln); if (hash(i * 7 + j * 13 + x) > 0.7) px(ctx, x + i + 1, y + j * bh + 1, bw - 2, bh - 2, c2); } }
}
export function tiles(ctx, x, y, w, h, c1, c2, ln, s = 8) {
  for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) px(ctx, x + i * s, y + j * s, s, s, (i + j) & 1 ? c2 : c1);
  for (let j = 0; j * s < h; j++) px(ctx, x, y + j * s, w, 1, ln); for (let i = 0; i * s < w; i++) px(ctx, x + i * s, y, 1, h, ln);
}
export function fluoro(ctx, x, y, on = true) { px(ctx, x, y, 24, 1, 'ink2'); px(ctx, x + 1, y + 1, 22, 2, on ? 'white5' : 'grey3'); if (on) px(ctx, x - 2, y + 3, 28, 1, 'white2'); }
/** Warehouse steel rack with boxed goods. goods = palette names for the boxes. */
export function rack(ctx, x, y, w, h, goods, seed = 0) {
  const lv = Math.max(2, (h / 22) | 0), sh = (h / lv) | 0;
  px(ctx, x, y, 2, h, 'blue2'); px(ctx, x + w - 2, y, 2, h, 'blue2'); px(ctx, x, y, 1, h, 'blue3');
  for (let l = 0; l < lv; l++) { const by = y + (l + 1) * sh - 2; px(ctx, x, by, w, 2, 'orange3'); px(ctx, x, by + 2, w, 1, 'orange1');
    for (let i = 3; i < w - 8; i += 9) { const c = goods[(((hash(seed + l * 31 + i) * goods.length) | 0))]; const bh = 5 + ((hash(i + l + seed) * (sh - 8)) | 0);
      opx(ctx, x + i, by - bh, 7, bh, c); px(ctx, x + i + 1, by - bh + 1, 5, 1, 'white4'); } }
}
export function lamp(ctx, x, y, c = 'yellow4') { px(ctx, x, y, 1, 5, 'ink3'); opx(ctx, x - 3, y + 5, 7, 3, c); }
export function post(ctx, x, y, h, c1, c2) { px(ctx, x, y, 5, h, c1); px(ctx, x, y, 1, h, c2); px(ctx, x + 4, y, 1, h, 'ink1'); }
export function hazard(ctx, x, y, w, h) { px(ctx, x, y, w, h, 'yellow3'); for (let i = -h; i < w; i += 6) for (let k = 0; k < h; k++) { const xx = i + k; if (xx >= 0 && xx < w) px(ctx, x + xx, y + k, 3, 1, 'ink1'); } }

// ---- stage factory ----
/** cfg: {id, sky?{paint(ctx,w,h), dyn?(ctx,t)}, far?{s,paint}, mid?{s,paint}, wall{paint, dyn?(ctx,ox,t), end?(ctx,camX,len,t)}, floor{a,b,ln,row?},
 *        floorExtra?(ctx,camX,t), fg?{every,paint(ctx,x,t,i)}, fgDyn?(ctx,camX,t)} */
export function makeStage(cfg) {
  const layers = [];
  for (const L of [cfg.far, cfg.mid]) if (L) { const b = strip(PERIOD, FT, L.paint);
    layers.push({ s: L.s, draw(ctx, camX) { tileStrip(ctx, b, PERIOD, Math.floor(camX * L.s * PX), 0); } }); }
  const sky = cfg.sky ? strip(W, FT, cfg.sky.paint) : null;
  const wallB = strip(PERIOD, FT, cfg.wall.paint);
  const wallS = 0.78 * PX, fl = cfg.floor;
  return {
    id: cfg.id,
    drawSky: sky ? (ctx, pv, camX, t) => { sky(ctx, 0, 0); if (cfg.sky.dyn) cfg.sky.dyn(ctx, t); } : undefined,
    layers,
    drawBackWall(ctx, camX, pv, t, len) {
      const off = Math.floor(camX * wallS);
      tileStrip(ctx, wallB, PERIOD, off, 0);
      if (cfg.wall.dyn) for (let ox = -mod(off, PERIOD); ox < W; ox += PERIOD) cfg.wall.dyn(ctx, ox, t);
      if (cfg.wall.end) cfg.wall.end(ctx, camX, len, t);
    },
    drawFloor(ctx, camX, pv, t, len) {
      px(ctx, 0, FT, W, FB - FT, fl.a);
      let lastBand = -1;
      for (let y = FT; y < FB; y++) {
        const u = (y - FT + 0.5) / (FB - FT), s = 0.78 + 0.22 * u, z = u * 300, band = Math.floor(z / 50);
        const tw = Math.max(2, Math.round(64 * s * PX));
        const base = Math.floor((camX + 640 - 640 / s) / 64) - 1;
        if (band !== lastBand) { px(ctx, 0, y, W, 1, fl.ln); lastBand = band; }
        else for (let i = 0; i < 40; i++) {
          const wi = base + i, sx = 192 + Math.round((wi * 64 - camX - 640) * s * PX);
          if (sx > W) break;
          if (((wi + band) & 1) === 1) px(ctx, sx, y, tw, 1, fl.b);
          px(ctx, sx, y, 1, 1, fl.ln);
          if (fl.row) fl.row(ctx, sx, y, tw, wi, band, u);
        }
      }
      px(ctx, 0, FT, W, 1, 'ink1'); px(ctx, 0, FB - 1, W, 1, 'ink1');
      if (cfg.floorExtra) cfg.floorExtra(ctx, camX, t, len);
    },
    drawForeground(ctx, camX, pv, t, len) {
      if (cfg.fg) { const ev = cfg.fg.every, s = 1.2 * PX, i0 = Math.floor(camX * 1.2 / ev) - 1;
        for (let i = i0; i < i0 + 6; i++) { const sx = 192 + Math.round((i * ev - camX * 1.2) * PX) - 0; if (sx < -30 || sx > W + 30) continue; cfg.fg.paint(ctx, sx, t, i); } void s; }
      if (cfg.fgDyn) cfg.fgDyn(ctx, camX, t);
    },
  };
}
/** Screen x of a world x on the back wall plane. */
export const wallSX = (x, camX) => 192 + Math.round((x - camX - 640) * 0.78 * PX);
