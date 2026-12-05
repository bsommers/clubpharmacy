// HUD (ARCHITECTURE.md section 8): drawn on the game canvas after the renderer, from snapshot() data only.
// Pure helpers are exported for tests; createHud() holds only cosmetic state (portrait cache, KO/cure tally).
import { VIEW } from '../core/view.js';
import { getChar } from '../art/chars/index.js';
import { getPChar } from '../pixel/chars/index.js';
import { PAL } from '../pixel/pix.js';
import { ENDING, pickTip, pickQuip } from '../story/dialogue.js';

// 16-bit variant (ARCHITECTURE.md section 14): square panels, hard bars, nearest-neighbour portraits, pixel font when src/pixel/font.js exists.
let PIXEL = false, pixFont = null;
import('../pixel/font.js').then((m) => { pixFont = m; }).catch(() => {});
/** Draw with the pixel font if it exposes a known entry point; returns false to fall back to canvas text. */
function pixelText(ctx, str, x, y, size, color, align) {
  const fn = pixFont?.drawText ?? pixFont?.pixelText ?? pixFont?.drawPixelText;
  if (typeof fn !== 'function') return false;
  // font.js drawText(ctx, str, x, y, color, { size: 'small'|'big', align, shadow }) draws 1px glyph cells with the top-left at (x,y);
  // the HUD runs on the 1280x720 canvas, so scale whole pixels up to roughly the requested cap height (baseline at y).
  const scale = Math.max(2, Math.round((size * 0.7) / 7));
  ctx.save();
  try { ctx.translate(Math.round(x), Math.round(y - 7 * scale)); ctx.scale(scale, scale); fn(ctx, str, 0, 0, color, { size: 'big', align, shadow: 'ink0' }); return true; }
  catch { return false; } finally { ctx.restore(); }
}

const BOSS_PLATE = { x: 504, y: 8, w: 500, h: 72 };
const FONT ='"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const NAVY = '#16264a', RED = '#c8102e', GOLD = '#ffd23f', INK = '#1a1a1a';

// ---- pure helpers -------------------------------------------------------------------------------------------------------
export const formatScore = (n) => String(Math.max(0, Math.floor(Number(n) || 0))).padStart(7, '0');
export function formatTime(s) {
  const t = Math.max(0, Math.floor(Number(s) || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
/** Which full-screen state the HUD is in: 'playing' | 'clear' | 'ending' | 'gameover'. */
export function screenState(snap, isLastLevel = false) {
  const o = snap?.outcome;
  if (!o) return 'playing';
  if (o.win) return isLastLevel ? 'ending' : 'clear';
  return 'gameover';
}
/** Typewriter reveal of dialogue text: ~42 characters per second. */
export const revealText = (text, t) => String(text ?? '').slice(0, Math.max(0, Math.floor((t ?? 0) * 42)));
/** Title card opacity 0..1 over the first 3 seconds of a level (fade in, hold, fade out). */
export function titleCardAlpha(t) {
  if (!(t >= 0) || t > 3.2) return 0;
  return t < 0.4 ? t / 0.4 : t < 2.5 ? 1 : Math.max(0, (3.2 - t) / 0.7);
}
/** Pulsing alpha for the GO arrow. */
export const goPulse = (t) => 0.55 + 0.45 * Math.sin(t * 8);
/** Combo counter scale pop: big on increase, settles to 1. */
export const comboScale = (combo, sinceChange) => 1 + Math.max(0, 0.5 - sinceChange * 2) * (combo >= 2 ? 1 : 0);
export const hpFraction = (hp, maxHp) => (maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0);
export function hpColor(f) { return f > 0.5 ? '#3fb950' : f > 0.25 ? '#f2b02d' : '#e63946'; }
/** Split text into lines no wider than max chars (word wrap, deterministic, no canvas needed). */
export function wrapText(text, max = 52) {
  const lines = []; let cur = '';
  for (const w of String(text ?? '').split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}
/** KO / cure counters fed by bus events (cures count as cleared foes, shown separately on the tally). */
export function createStats() {
  const s = { kos: 0, cures: 0 };
  return { get kos() { return s.kos; }, get cures() { return s.cures; }, reset() { s.kos = 0; s.cures = 0; },
    onEvent(type) { if (type === 'ko') s.kos++; else if (type === 'cure') s.cures++; } };
}

// ---- drawing helpers ----------------------------------------------------------------------------------------------------
function text(ctx, str, x, y, size, color = '#fff', align = 'left', outline = 5) {
  if (PIXEL) {
    if (pixelText(ctx, str, x, y, size, color, align)) return;
    ctx.font = `bold ${Math.round(size / 4) * 4}px "Courier New", monospace`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PAL.ink0; for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [3, 3]]) ctx.fillText(str, x + dx, y + dy);
    ctx.fillStyle = color; ctx.fillText(str, x, y); return;
  }
  ctx.font = `bold ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  if (outline) { ctx.lineWidth = outline; ctx.strokeStyle = INK; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function panel(ctx, x, y, w, h, r = 10, fill = '#0e1730e6', stroke = GOLD) {
  if (PIXEL) {
    const q = (v) => Math.round(v / 4) * 4;
    ctx.fillStyle = PAL.ink0; ctx.fillRect(q(x) - 4, q(y) - 4, q(w) + 8, q(h) + 8);
    ctx.fillStyle = stroke; ctx.fillRect(q(x), q(y), q(w), q(h));
    ctx.fillStyle = PAL.blue1 ?? fill; ctx.fillRect(q(x) + 4, q(y) + 4, q(w) - 8, q(h) - 8); return;
  }
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke();
}
function bar(ctx, x, y, w, h, f, col, back = '#2b0f14') {
  if (PIXEL) {
    const q = (v) => Math.round(v / 4) * 4, ff = Math.max(0, Math.min(1, f));
    ctx.fillStyle = PAL.ink0; ctx.fillRect(q(x) - 4, q(y) - 4, q(w) + 8, q(h) + 8);
    ctx.fillStyle = back; ctx.fillRect(q(x), q(y), q(w), q(h));
    ctx.fillStyle = col; ctx.fillRect(q(x), q(y), q(w * ff), q(h));
    ctx.fillStyle = '#ffffff55'; ctx.fillRect(q(x), q(y), q(w * ff), 4); return;
  }
  ctx.fillStyle = back; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffffff40'; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h * 0.35);
}

export function createHud() {
  const stats = createStats();
  const portraits = new Map();
  let lastCombo = 0, comboT = 9;

  function renderPixelPortrait(g, id, size) {
    const ch = getPChar(id), H = ch.height || 46;
    g.fillStyle = PAL.blue2 ?? '#41578f'; g.fillRect(0, 0, size, size);
    g.save(); g.beginPath(); g.rect(0, 0, size, size); g.clip();
    g.translate(Math.round(size * 0.5), Math.round(H - 6 + size * 0.15));
    try { ch.draw(g, { pose: 'idle', phase: 0, t: 0, face: 1, flash: 0, variant: undefined, hp01: 1 }); } catch { /* art may be unfinished */ }
    g.restore();
  }
  function renderPortrait(g, id, size) {
    if (PIXEL) return renderPixelPortrait(g, id, size);
    const ch = getChar(id), H = ch.height || 150, k = size / (H * 0.4);
    g.save();
    const bg = g.createLinearGradient(0, 0, 0, size); bg?.addColorStop?.(0, '#41578f'); bg?.addColorStop?.(1, '#16264a');
    g.fillStyle = bg ?? '#41578f'; g.fillRect(0, 0, size, size);
    g.beginPath(); g.rect(0, 0, size, size); g.clip();
    g.translate(size * 0.42, H * k + size * 0.05); g.scale(k, k);
    try { ch.draw(g, { pose: 'idle', phase: 0, t: 0, face: 1, flash: 0, variant: undefined, hp01: 1 }); } catch { /* art may be unfinished */ }
    g.restore();
  }
  /** Head-and-shoulders crop of a character (cached to a small canvas; live draw when no DOM). */
  function portrait(ctx, id, x, y, size, border = GOLD) {
    const key = `${PIXEL ? 'p' : 't'}${id}@${size}`;
    let c = portraits.get(key);
    if (!c && typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = cv.height = PIXEL ? Math.round(size / 4) : size;
      const g = typeof cv.getContext === 'function' ? cv.getContext('2d') : null;
      if (g) { renderPortrait(g, id, PIXEL ? Math.round(size / 4) : size); c = cv; portraits.set(key, c); }
    }
    ctx.save(); ctx.translate(x, y);
    if (PIXEL) ctx.imageSmoothingEnabled = false;
    if (c) ctx.drawImage(c, 0, 0, size, size); else { ctx.beginPath(); ctx.rect(0, 0, size, size); ctx.clip(); renderPortrait(ctx, id, size); }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = border; ctx.strokeRect(x, y, size, size);
  }

  function drawTop(ctx, snap) {
    const P = snap.player ?? {};
    panel(ctx, 12, 10, 470, 128);
    portrait(ctx, P.id ?? 'ned', 22, 20, 88);
    const f = hpFraction(P.hp, P.maxHp);
    text(ctx, 'NED', 124, 40, 22, GOLD);
    for (let i = 0; i < Math.max(0, snap.lives ?? 0); i++) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(196 + i * 26, 31, 9, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    bar(ctx, 124, 48, 340, 24, f, hpColor(f));
    text(ctx, `${Math.max(0, Math.ceil(P.hp ?? 0))} / ${P.maxHp ?? 0}`, 294, 67, 16, '#fff', 'center', 4);
    // prescription bags
    text(ctx, 'RX', 124, 100, 18, '#9fe4ff', 'left', 4);
    for (let i = 0; i < Math.min(9, P.bags ?? 0); i++) {
      const bx = 160 + i * 18; ctx.fillStyle = '#f4f4f0'; ctx.fillRect(bx, 84, 13, 18); ctx.fillStyle = RED; ctx.fillRect(bx, 84, 13, 5);
      ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(bx, 84, 13, 18);
    }
    // the next bag being filled by the pharmacy auto-refill: an outline that fills from the bottom
    if ((P.refill01 ?? 0) > 0 && (P.bags ?? 0) < 9) {
      const bx = 160 + (P.bags ?? 0) * 18, fh = Math.round(18 * P.refill01);
      ctx.fillStyle = '#f4f4f088'; ctx.fillRect(bx, 84 + 18 - fh, 13, fh);
      ctx.lineWidth = 2; ctx.strokeStyle = '#9fe4ff'; ctx.strokeRect(bx, 84, 13, 18);
    }
    // assist meter with the ally's face
    const m = Math.max(0, Math.min(100, P.meter ?? 0)), full = m >= 100;
    if (P.assistId) portrait(ctx, P.assistId, 124, 108, 24, full ? GOLD : '#7788aa');
    bar(ctx, 154, 114, 310, 14, m / 100, full ? GOLD : '#4cc9f0', '#10203a');
    if (full) text(ctx, 'ASSIST READY!  (B)', 309, 126, 13, INK, 'center', 0);
  }

  function drawRight(ctx, snap, dt) {
    panel(ctx, VIEW.w - 262, 10, 250, 58);
    text(ctx, 'SCORE', VIEW.w - 250, 32, 16, '#9fe4ff', 'left', 3);
    text(ctx, formatScore(snap.score), VIEW.w - 24, 56, 34, '#fff', 'right');
    const c = snap.combo ?? 0;
    if (c !== lastCombo) { lastCombo = c; comboT = 0; } else comboT += dt;
    if (c >= 2) {
      const k = comboScale(c, comboT);
      // right-aligned directly under the score panel (panel bottom y=68); the boss plate ends at x=1004
      ctx.save(); ctx.translate(VIEW.w - 24, 106); ctx.scale(k, k);
      const label = `${c} HIT COMBO!`, pw = Math.round(label.length * 17.5 + 28);
      // subtle dark backing pill so backdrop signage never fights the combo text
      ctx.fillStyle = PIXEL ? PAL.ink0 : 'rgba(10,16,34,0.62)';
      if (PIXEL) { ctx.globalAlpha = 0.7; ctx.fillRect(14 - pw, -30, pw, 42); ctx.globalAlpha = 1; }
      else { ctx.beginPath(); ctx.roundRect(14 - pw, -30, pw, 42, 21); ctx.fill(); }
      text(ctx, label, 0, 0, 28, c >= 6 ? '#ff6b6b' : GOLD, 'right'); ctx.restore();
    }
  }

  function drawBoss(ctx, snap) {
    const b = snap.boss; if (!b) return;
    // backed plate (clear of the player panel ending at x=482 and the score panel starting at x=1018) so it reads over busy backdrops
    const px = BOSS_PLATE.x, pw = BOSS_PLATE.w, cx = px + pw / 2;
    panel(ctx, px, BOSS_PLATE.y, pw, BOSS_PLATE.h, 10, '#0a0f1ef2', '#e63946');
    const name = String(b.name ?? 'BOSS').toUpperCase();
    if (PIXEL) text(ctx, name, cx, 46, 36, '#ffffff', 'center');
    else { ctx.save(); ctx.shadowColor = '#000'; ctx.shadowBlur = 4; text(ctx, name, cx, 42, 26, '#ffb0b0', 'center', 6); ctx.restore(); }
    bar(ctx, px + 18, 56, pw - 36, 16, hpFraction(b.hp, b.maxHp), '#e63946');
  }

  function drawGo(ctx, snap) {
    if (!snap.cam?.go) return;
    const a = goPulse(snap.t), x = VIEW.w - 150 + Math.sin(snap.t * 8) * 10;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, 300);
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-70, -26); ctx.lineTo(10, -26); ctx.lineTo(10, -52); ctx.lineTo(68, 0); ctx.lineTo(10, 52); ctx.lineTo(10, 26); ctx.lineTo(-70, 26); ctx.closePath();
    ctx.stroke(); ctx.fill(); ctx.restore();
    text(ctx, 'GO', x - 24, 310, 34, INK, 'center', 0);
  }

  function drawDialogue(ctx, d) {
    const y = VIEW.h - 170, h = 150;
    panel(ctx, 80, y, VIEW.w - 160, h, 14, '#0e1730f2');
    portrait(ctx, d.who, 98, y + 16, 118);
    const ch = getChar(d.who);
    text(ctx, String(ch?.name ?? d.who).toUpperCase(), 238, y + 38, 24, GOLD);
    const lines = wrapText(revealText(d.text, d.t ?? 9), 58);
    lines.slice(0, 3).forEach((l, i) => text(ctx, l, 238, y + 74 + i * 32, 25, '#fff', 'left', 0));
    text(ctx, 'any button >', VIEW.w - 100, y + h - 12, 14, '#9fb0d8', 'right', 0);
  }

  function drawTitleCard(ctx, snap, meta) {
    const a = titleCardAlpha(snap.t); if (a <= 0 || !meta) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#000a'; ctx.fillRect(0, 230, VIEW.w, 150);
    ctx.fillStyle = RED; ctx.fillRect(0, 230, VIEW.w, 6); ctx.fillRect(0, 374, VIEW.w, 6);
    text(ctx, `DEPARTMENT ${meta.order ?? ''}`.trim(), VIEW.w / 2, 275, 24, '#9fe4ff', 'center', 4);
    text(ctx, String(meta.title ?? meta.id ?? '').toUpperCase(), VIEW.w / 2, 330, 56, '#fff', 'center', 8);
    if (meta.subtitle) text(ctx, meta.subtitle, VIEW.w / 2, 362, 22, GOLD, 'center', 4);
    ctx.restore();
  }

  function drawBanner(ctx, snap) {
    const b = snap.banner; if (!b?.text) return;
    const a = Math.min(1, (b.t ?? 1) * 3, 1);
    ctx.save(); ctx.globalAlpha = a; text(ctx, String(b.text), VIEW.w / 2, 210, 54, GOLD, 'center', 8); ctx.restore();
  }

  /** Slim PA banner between the player panel and the score panel (clear of both bars); slides down from above. */
  function drawPA(ctx, pa, snap) {
    if (!pa?.text) return;
    const rest = snap?.boss ? BOSS_PLATE.y + BOSS_PLATE.h + 8 : 62; // below the boss plate while a boss bar is up
    const x = 492, w = 520, max = PIXEL ? 42 : 44, k = 1 - (1 - pa.slide) ** 3;
    let lines = wrapText(pa.text, max);
    const cap = PIXEL ? 3 : 2; // the pixel font fits fewer characters a line, so it gets a third line instead of cutting PA lines short
    if (lines.length > cap) { lines = lines.slice(0, cap); lines[cap - 1] = lines[cap - 1].replace(/\s*\S*$/, '') + '...'; }
    const h = 34 + lines.length * 26, y = -h - 8 + (rest + h + 8) * k;
    const col = pa.pete ? '#ff8a5c' : '#fff';
    panel(ctx, x, y, w, h, 10, '#0e1730ee', pa.pete ? '#ff8a5c' : '#9fe4ff');
    text(ctx, pa.pete ? 'DING-DONG  - PETE HAS THE MIC' : pa.title, x + 16, y + 24, 16, pa.pete ? '#ff8a5c' : '#9fe4ff', 'left', 3);
    lines.forEach((l, i) => text(ctx, l, x + 16, y + 52 + i * 26, 20, col, 'left', 0));
  }

  function overlay(ctx, title, color, lines, prompt, note) {
    ctx.fillStyle = '#000b'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    panel(ctx, 340, 140, 600, 440, 18, '#0e1730f5', color);
    text(ctx, title, VIEW.w / 2, 215, 52, color, 'center', 8);
    lines.forEach(([k, v], i) => { text(ctx, k, 420, 290 + i * 50, 28, '#9fe4ff', 'left', 4); text(ctx, v, 860, 290 + i * 50, 30, '#fff', 'right', 4); });
    // note: a string or several; each wrapped, at most 3 lines in all between the stats and the prompt
    if (note) [].concat(note).flatMap((n) => wrapText(n, 54)).slice(0, 3).forEach((l, i) => text(ctx, l, VIEW.w / 2, 466 + i * 25, 19, '#cfd8f0', 'center', 3));
    text(ctx, prompt, VIEW.w / 2, 550, 22, GOLD, 'center', 4);
  }

  function drawEnding(ctx, snap, meta) {
    ctx.fillStyle = '#0a0f22f2'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    portrait(ctx, 'ned', 400, 90, 150); portrait(ctx, 'lady-melanie', 730, 90, 150);
    text(ctx, ENDING.title, VIEW.w / 2, 290, 52, GOLD, 'center', 8);
    ENDING.lines.forEach((l, i) => text(ctx, l, VIEW.w / 2, 332 + i * 34, 25, '#fff', 'center', 4));
    text(ctx, ENDING.signoff, VIEW.w / 2, 625, 20, '#9fe4ff', 'center', 4);
    const rows = [['TIME', formatTime(snap.t)], ['KOs', String(stats.kos)], ['CURES', String(stats.cures)], ['FINAL SCORE', formatScore(snap.score)]];
    rows.forEach(([k, v], i) => { text(ctx, k, 460, 460 + i * 40, 26, '#9fe4ff', 'left', 4); text(ctx, v, 820, 460 + i * 40, 28, '#fff', 'right', 4); });
    text(ctx, 'ENTER: back to the title', VIEW.w / 2, 660, 24, GOLD, 'center', 4);
  }

  return {
    stats,
    onEvent: (type, p) => stats.onEvent(type, p),
    reset() { stats.reset(); lastCombo = 0; comboT = 9; },
    /** draw(ctx, snapshot, levelMeta, { dt, isLast }) */
    setStyle(style) { PIXEL = style === 'pixel16'; },
    draw(ctx, snap, meta, o = {}) {
      if (!snap) return;
      if (o.style) PIXEL = o.style === 'pixel16';
      const dt = Math.min(0.1, o.dt ?? 1 / 60), st = screenState(snap, !!o.isLast);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      try {
        if (st === 'ending') { drawEnding(ctx, snap, meta); return; }
        drawTop(ctx, snap); drawRight(ctx, snap, dt); drawBoss(ctx, snap); drawGo(ctx, snap);
        drawTitleCard(ctx, snap, meta); drawBanner(ctx, snap); drawPA(ctx, o.pa, snap);
        if (snap.dialogue) drawDialogue(ctx, snap.dialogue);
        if (st === 'clear') overlay(ctx, 'STAGE CLEAR!', GOLD, [['TIME', formatTime(snap.t)], ['KOs', String(stats.kos)], ['CURES', String(stats.cures)], ['SCORE', formatScore(snap.score)]], 'ENTER: next department', `TIP: ${pickTip((meta?.order ?? 0) + stats.kos)}`);
        else if (st === 'gameover') overlay(ctx, 'GAME OVER', '#ff6b6b', [['TIME', formatTime(snap.t)], ['SCORE', formatScore(snap.score)]], 'ENTER: continue    ESC: menu', [pickQuip(snap.score), `TIP: ${pickTip(stats.kos + 3)}`]);
      } finally { ctx.restore(); }
    },
  };
}
