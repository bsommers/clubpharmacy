// Shared warehouse helpers + stage factory for L1-L7 (owner art-stages-a). art-stages-b may import, not edit.
// Wall space: ctx is transformed so x = world x, y = 0 is the floor line (screen y floorTop), negative y is up, scale = s.
import { VIEW, project } from '../../core/view.js';

export const INK = '#1b1b22';
export const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hash = (n) => rng(n + 7)();

export function box(ctx, x, y, w, h, fill, line = 2.5) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (line) { ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h); } }
export function ell(ctx, x, y, rx, ry, fill, line = 2.5) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke(); } }
export function text(ctx, str, x, y, size, fill, align = 'center') { ctx.font = `bold ${size}px Arial Black, Impact, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size / 7); ctx.strokeStyle = INK; ctx.strokeText(str, x, y); ctx.fillStyle = fill; ctx.fillText(str, x, y); }

/** Tall steel racking bay. x,w; h up from floor. opts {up, beam, tiers, cols[], seed} */
export function racking(ctx, x, w, h, o = {}) {
  const up = o.up || '#2f6fb5', beam = o.beam || '#e8782a', tiers = o.tiers || 4, cols = o.cols || ['#c99a5b', '#b88547', '#d8b074', '#a9743a'], r = rng(o.seed || 1), th = h / tiers;
  box(ctx, x, -h, w, h, o.back || 'rgba(20,24,40,0.35)', 0);
  for (let i = 0; i < tiers; i++) {
    const y = -(i * th) - 8;
    if (i > 0 || !o.noBottom) { /* items */
      let ix = x + 8; const ih = th - 20;
      while (ix < x + w - 24) { const iw = 26 + r() * 40, hh = ih * (0.55 + r() * 0.4); if (ix + iw > x + w - 8) break; box(ctx, ix, y - hh - 6, iw, hh, cols[(r() * cols.length) | 0], 2); if (r() < 0.5) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(ix + 4, y - hh, iw - 8, 6); } ix += iw + 3; }
    }
    box(ctx, x - 2, y - 6, w + 4, 8, beam, 2);
  }
  box(ctx, x - 5, -h - 6, 9, h + 6, up, 2); box(ctx, x + w - 4, -h - 6, 9, h + 6, up, 2);
}

export function pallet(ctx, x, w, stackH, fill, o = {}) {
  box(ctx, x, -14, w, 14, '#b98a52', 2); ctx.fillStyle = INK; ctx.fillRect(x + w * 0.2, -10, w * 0.12, 10); ctx.fillRect(x + w * 0.66, -10, w * 0.12, 10);
  box(ctx, x + 3, -14 - stackH, w - 6, stackH, fill, 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + 3, -14 - stackH / 2, w - 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 6, -14 - stackH + 4, w - 12, 5);
  if (o.wrap) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 3, -14 - stackH, w - 6, stackH); }
  if (o.label) text(ctx, o.label, x + w / 2, -14 - stackH / 2, o.ls || 14, '#fff');
}

/** Fluorescent tube fixture at ceiling, with a faint light cone. */
export function fluor(ctx, x, y, w, tint = '#f4fbff', cone = 0.07) {
  ctx.fillStyle = `rgba(255,255,235,${cone})`; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + w, y + 8); ctx.lineTo(x + w + 90, y + 330); ctx.lineTo(x - 90, y + 330); ctx.fill();
  box(ctx, x, y, w, 10, '#6c7078', 2); box(ctx, x + 5, y + 6, w - 10, 6, tint, 1.5);
}

/** Hanging department sign on two chains from the ceiling. */
export function hangSign(ctx, x, y, w, h, label, fill, tc = '#fff', size) {
  ctx.strokeStyle = '#4a4e57'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 14, y - 150); ctx.lineTo(x + 14, y); ctx.moveTo(x + w - 14, y - 150); ctx.lineTo(x + w - 14, y); ctx.stroke();
  box(ctx, x, y, w, h, fill, 3.5); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 4, y + 4, w - 8, h * 0.3);
  text(ctx, label, x + w / 2, y + h / 2 + 1, size || Math.min(h * 0.62, (w - 20) / (label.length * 0.62)), tc);
}

/** Roof trusses across the top (wall space). */
export function trusses(ctx, x0, x1, yTop, col = '#3a3f4c', period = 140) {
  ctx.strokeStyle = col; ctx.lineWidth = 5; const a = Math.floor(x0 / period) * period;
  ctx.beginPath(); ctx.moveTo(x0, yTop); ctx.lineTo(x1, yTop); ctx.moveTo(x0, yTop + 46); ctx.lineTo(x1, yTop + 46);
  for (let x = a; x < x1; x += period) { ctx.moveTo(x, yTop); ctx.lineTo(x + period / 2, yTop + 46); ctx.lineTo(x + period, yTop); }
  ctx.stroke();
}

/** Run fn(ctx, cellIndex, cellX, rand) for every period cell overlapping [x0,x1]. */
export function cells(ctx, x0, x1, period, fn, seed = 0, margin = 0) {
  for (let i = Math.floor((x0 - margin) / period); i * period < x1 + margin; i++) { ctx.save(); fn(ctx, i, i * period, rng(i * 977 + seed)); ctx.restore(); }
}

const gradCache = new WeakMap();
function cachedGrad(ctx, key, build) { let m = gradCache.get(ctx); if (!m) gradCache.set(ctx, m = new Map()); let g = m.get(key); if (!g) m.set(key, g = build()); return g; }

/** Polished-concrete floor with converging seams, reflections under lights and optional style. */
export function drawFloorBase(ctx, camX, o = {}) {
  const { floorTop: ft, floorBottom: fb, zMax, w } = VIEW, base = o.base || '#a9a59a', far = o.far || '#8c8a84';
  const g = cachedGrad(ctx, `f${base}${far}`, () => { const q = ctx.createLinearGradient(0, ft, 0, fb); q.addColorStop(0, far); q.addColorStop(1, base); return q; });
  ctx.fillStyle = g; ctx.fillRect(0, ft, w, fb - ft + 20);
  const sp = o.seam || 300, kind = o.kind || 'seams';
  const x0 = camX - 700, x1 = camX + w + 700, ia = Math.floor(x0 / sp), ib = Math.ceil(x1 / sp);
  if (kind === 'checker') { // alternating tiles in world x / z
    const zs = o.zStep || 60; for (let zi = 0; zi * zs < zMax; zi++) for (let i = ia; i < ib; i++) if ((i + zi) & 1) {
      const a = project(i * sp, 0, zi * zs, camX), b = project((i + 1) * sp, 0, zi * zs, camX), c = project((i + 1) * sp, 0, (zi + 1) * zs, camX), d = project(i * sp, 0, (zi + 1) * zs, camX);
      if (b.sx < 0 || a.sx > w) continue; ctx.fillStyle = o.alt || 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.lineTo(c.sx, c.sy); ctx.lineTo(d.sx, d.sy); ctx.fill(); }
  }
  ctx.lineWidth = 1.5; ctx.strokeStyle = o.seamCol || 'rgba(40,40,50,0.28)'; ctx.beginPath();
  for (let i = ia; i <= ib; i++) { const a = project(i * sp, 0, 0, camX), b = project(i * sp, 0, zMax, camX); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); }
  for (let z = 50; z < zMax; z += 75) { const y = project(0, 0, z, camX).sy; ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
  if (o.lanes) { // painted lane/aisle lines
    ctx.lineWidth = 5; ctx.strokeStyle = o.lanes; ctx.beginPath(); for (const z of o.laneZ || [30, 270]) { const y = project(0, 0, z, camX).sy; ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke();
  }
  // reflections: soft streaks under each ceiling light
  const lp = o.lightPeriod || 360; ctx.fillStyle = o.refl || 'rgba(255,255,255,0.10)';
  for (let i = Math.floor(x0 / lp); i * lp < x1; i++) { const lx = i * lp + lp / 2; const a = project(lx - 40, 0, 0, camX), b = project(lx + 40, 0, 0, camX), c = project(lx + 120, 0, zMax, camX), d = project(lx - 120, 0, zMax, camX);
    if (c.sx < 0 || d.sx > w) continue; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.lineTo(c.sx, c.sy); ctx.lineTo(d.sx, d.sy); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, ft, w, 5); // wall-floor contact shadow
}

/**
 * Build a STAGE. cfg: {id,name,palette,wallH,period,lightPeriod,sky(ctx,t),far(ctx,x0,x1,t,s),wall(ctx,x0,x1,t,cfg),
 *   bay(ctx,i,x,r,t), over(ctx,x0,x1,t) ceiling-level extras,
 *   signs[{text,fill,tc,w}], fg(ctx,camX,t,length), overlay(ctx,camX,t), floor:{...}, lightTint, lightCone}
 */
export function makeStage(cfg) {
  const P = cfg.palette, S = VIEW.sBack, period = cfg.period || 520, wallH = cfg.wallH || 250, lp = cfg.lightPeriod || 360;
  const wallSpace = (ctx, camX, s) => { ctx.translate(VIEW.w / 2 + (-camX - VIEW.w / 2) * s, VIEW.floorTop); ctx.scale(s, s); return [(-(VIEW.w / 2 + (-camX - VIEW.w / 2) * s)) / s - 40, (VIEW.w - (VIEW.w / 2 + (-camX - VIEW.w / 2) * s)) / s + 40]; };
  const st = {
    id: cfg.id, name: cfg.name, palette: P,
    drawSky(ctx, view, camX, t) {
      if (cfg.sky) return cfg.sky(ctx, t);
      const g = cachedGrad(ctx, 'sky' + P.wall, () => { const q = ctx.createLinearGradient(0, 0, 0, VIEW.floorTop); q.addColorStop(0, cfg.ceil || '#1f2330'); q.addColorStop(1, cfg.haze || '#59606f'); return q; });
      ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.floorTop + 2);
    },
    layers: [{ s: 0.45, draw(ctx, camX, view, t) { ctx.save(); const [x0, x1] = wallSpace(ctx, camX, 0.45); cfg.far?.(ctx, x0, x1, t, 0.45); ctx.restore(); } }],
    drawBackWall(ctx, camX, view, t) {
      ctx.save(); const [x0, x1] = wallSpace(ctx, camX, S);
      trusses(ctx, x0, x1, -500, cfg.truss || '#2e3340');
      if (cfg.wall) cfg.wall(ctx, x0, x1, t, cfg); else { box(ctx, x0, -wallH, x1 - x0, wallH, P.wall, 0); box(ctx, x0, -wallH, x1 - x0, 10, P.accent, 0); box(ctx, x0, -26, x1 - x0, 26, cfg.base || 'rgba(0,0,0,0.25)', 0); }
      cells(ctx, x0, x1, lp, (c, i, x) => fluor(c, x + lp / 2 - 55, -470, 110, cfg.lightTint, cfg.lightCone), 1, 120);
      if (cfg.bay) cells(ctx, x0, x1, period, (c, i, x, r) => cfg.bay(c, i, x, r, t), 3, 160);
      if (cfg.signs) { const n = cfg.signs.length, sp = cfg.signSpan || 760; cells(ctx, x0, x1, sp, (c, i, x) => { const k = ((i % n) + n) % n, sg = cfg.signs[k]; hangSign(c, x + 120 + hash(i) * 120, -400, sg.w || 190, 52, sg.text, sg.fill || P.accent, sg.tc); }, 5, 200); }
      cfg.over?.(ctx, x0, x1, t);
      ctx.restore();
    },
    drawFloor(ctx, camX, view, t) { drawFloorBase(ctx, camX, { lightPeriod: lp, ...(cfg.floor || {}) }); cfg.floorOver?.(ctx, camX, t); cfg.overlay?.(ctx, camX, t); },
    drawForeground(ctx, camX, view, t, length) {
      if (cfg.fg) return cfg.fg(ctx, camX, t, length);
      // sparse hanging banner passing in front (s = 1.2)
      const s = 1.2, sp = 1900; ctx.save(); const sx0 = VIEW.w / 2 + (-camX - VIEW.w / 2) * s; ctx.translate(sx0, 0); ctx.scale(s, s); ctx.globalAlpha = 0.9;
      const x0 = -sx0 / s - 200, x1 = (VIEW.w - sx0) / s + 200;
      for (let i = Math.floor(x0 / sp); i * sp < x1; i++) { const sg = cfg.fgSigns ? cfg.fgSigns[((i % cfg.fgSigns.length) + cfg.fgSigns.length) % cfg.fgSigns.length] : { text: 'MAMS CLUB', fill: P.accent }; hangSign(ctx, i * sp + 300, 20, 150, 34, sg.text, sg.fill || P.accent, sg.tc, 20); }
      ctx.restore();
    },
  };
  return st;
}
