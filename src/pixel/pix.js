// 16-bit pixel mode contract (ARCHITECTURE.md §14). Architect-owned.
// The game renders to a 384x216 buffer (PVIEW), upscaled with nearest-neighbour. Every pixel-art draw goes through these helpers
// so coordinates stay integer and colours stay inside the locked palette.
import { project as projectHi, VIEW } from '../core/view.js';
export const PX = 0.3;                                   // 1280 -> 384
export const PVIEW = Object.freeze({ w: 384, h: 216, floorTop: Math.round(VIEW.floorTop * PX), floorBottom: Math.round(VIEW.floorBottom * PX) });
/** World point -> low-res {sx, sy, s} (integers). */
export function projectPx(x, y, z, camX) { const p = projectHi(x, y, z, camX); return { sx: Math.round(p.sx * PX), sy: Math.round(p.sy * PX), s: p.s }; }

/** SNES-style palette: 16 ramps x 6 shades (dark->light) + specials. Use ONLY these names in pixel art. */
const R = {
  ink: ['#0c0a12', '#1b1726', '#2c2638', '#453d57', '#6b6280', '#9890ab'],
  white: ['#7c7a86', '#a3a1ad', '#c4c2cc', '#dcdae2', '#eeedf2', '#ffffff'],
  skinL: ['#6e3b2a', '#9a5a3e', '#c27b56', '#e0a07a', '#f2c29c', '#fde0c4'],
  skinD: ['#2b170f', '#432619', '#5f3925', '#7d4e33', '#9c6845', '#b9835a'],
  red: ['#3d0a12', '#6e1422', '#a01e2d', '#d1323c', '#ee6058', '#ff9a8a'],
  orange: ['#4a1f08', '#7d3a0e', '#b45a14', '#e8963c', '#f6b86a', '#ffdca0'],
  yellow: ['#4a3a06', '#7d6410', '#b8941c', '#f4d12e', '#fbe57a', '#fff6c0'],
  green: ['#0b2a14', '#14482a', '#1f6e3a', '#2f9a4a', '#5cc46a', '#a4e8a0'],
  teal: ['#06282a', '#0e4446', '#156866', '#2a9d8f', '#58c6b4', '#a2ecdc'],
  blue: ['#0a1a3e', '#13306a', '#1f4f9a', '#3f77bd', '#6ea2e0', '#aed0f8'],
  purple: ['#24103a', '#3c1a5e', '#5a2a86', '#7f45b0', '#a676d2', '#d4b0f0'],
  pink: ['#4a1430', '#7a2450', '#a83a72', '#d65f96', '#f08fb8', '#ffc6dc'],
  brown: ['#24160c', '#3e2614', '#5a3b22', '#7a5434', '#9c7350', '#c09a74'],
  grey: ['#1e2024', '#33363c', '#4c5058', '#6d7480', '#9aa0aa', '#c8ccd2'],
  steel: ['#16202c', '#253446', '#3a5068', '#56718e', '#7e98b2', '#b0c4d6'],
  tan: ['#3a2a14', '#5e4422', '#866434', '#b08a50', '#d4b27a', '#f0dcae'],
};
export const PAL = Object.freeze(Object.fromEntries(Object.entries(R).flatMap(([k, v]) => v.map((c, i) => [`${k}${i}`, c]))));  // e.g. PAL.red3
export const RAMPS = Object.freeze(Object.keys(R));

/** Filled rect at integer coords with a palette name (or '#rrggbb' already in PAL). */
export function px(ctx, x, y, w, h, c) { ctx.fillStyle = PAL[c] ?? c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
/** Rows of single-char codes, legend {char: paletteName}; '.' transparent. Draws at (x,y), mirrored when flip. */
export function sprite(ctx, rows, legend, x, y, flip = false) {
  const w = rows[0].length;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const ch = rows[j][i]; if (ch === '.' || ch === ' ') continue; px(ctx, x + (flip ? w - 1 - i : i), y + j, 1, 1, legend[ch]); }
}
/** 1-px dark outline helper: draws rect with ink0 border. */
export function opx(ctx, x, y, w, h, c, o = 'ink0') { px(ctx, x - 1, y - 1, w + 2, h + 2, o); px(ctx, x, y, w, h, c); }
