// Sprite-override hook (ARCHITECTURE.md section 5). If assets/chars/<id>/sheet.json (+ sheet.png) exist the renderer draws those frames
// instead of the vector char. Probing a missing file spams 404s, so only ids in SHEET_IDS (or ?sheets=a,b) are ever fetched.
// When the user's Ned models arrive: drop the files into assets/chars/ned/ and add 'ned' to SHEET_IDS.
export const SHEET_IDS = [];

const LOOPING = new Set(['idle', 'walk', 'calm', 'taunt', 'enter']);

/** Pure: which frame of a sheet pose to show. Looping poses follow time, one-shot poses follow phase. */
export function sheetFrame(sheet, pose, phase, t) {
  const p = sheet?.poses?.[pose] ?? sheet?.poses?.idle;
  if (!p) return null;
  const n = Math.max(1, p.frames | 0);
  const i = LOOPING.has(pose) ? Math.floor(t * (p.fps || 8)) % n : Math.min(n - 1, Math.max(0, Math.floor(phase * n)));
  return { sx: i * sheet.frameW, sy: (p.row | 0) * sheet.frameH, w: sheet.frameW, h: sheet.frameH };
}

export function createSprites(ids = SHEET_IDS, { base = 'assets/chars/' } = {}) {
  const cache = new Map(); // id -> {sheet, img} | null (missing/pending)
  if (typeof fetch === 'function' && typeof Image !== 'undefined') {
    for (const id of ids) {
      cache.set(id, null);
      fetch(`${base}${id}/sheet.json`).then((r) => (r.ok ? r.json() : null)).then((sheet) => {
        if (!sheet) return;
        const img = new Image();
        img.onload = () => cache.set(id, { sheet, img });
        img.src = `${base}${id}/sheet.png`;
      }).catch(() => {});
    }
  }
  return {
    has: (id) => !!cache.get(id),
    /** Draw a frame with feet at the origin. Returns true if a sheet handled it. */
    draw(ctx, id, a) {
      const e = cache.get(id);
      if (!e) return false;
      const f = sheetFrame(e.sheet, a.pose, a.phase, a.t);
      if (!f) return false;
      ctx.drawImage(e.img, f.sx, f.sy, f.w, f.h, -(e.sheet.anchorX ?? f.w / 2), -(e.sheet.anchorY ?? f.h), f.w, f.h);
      return true;
    },
  };
}
