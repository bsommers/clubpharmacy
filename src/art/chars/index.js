// Character registry (ARCHITECTURE.md §5). Architect-owned: merges the three art modules and supplies a placeholder for any
// id nobody drew yet, so the renderer never crashes on a missing character.
import { CHARS as HEROES } from './heroes.js';
import { CHARS as VILLAINS } from './villains.js';
import { CHARS as SHOPPERS } from './shoppers.js';
import { ellipse, circle, limb, chain } from '../vec.js';
import { bipedPose } from '../biped.js';

export const CHARACTERS = new Map();
for (const c of [...HEROES, ...VILLAINS, ...SHOPPERS]) CHARACTERS.set(c.id, c);

function placeholder(id) {
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const col = `hsl(${h % 360} 55% 55%)`;
  return { id, name: id, height: 150, width: 60, palette: { main: col }, placeholder: true,
    draw(ctx, a) {
      const p = bipedPose(a.pose, a.phase, a.t), y0 = -70 - p.bob;
      for (const [leg, dx] of [[p.legB, -10], [p.legF, 10]]) { const k = chain(dx, y0 + 10, leg[0], 34, leg[1], 34); limb(ctx, dx, y0 + 10, k.ex, k.ey, 9, 8, col); limb(ctx, k.ex, k.ey, k.hx, k.hy, 8, 7, col); }
      ellipse(ctx, 0, y0 - 15, 26, 36, p.lean, col);
      for (const [arm, dx] of [[p.armB, -6], [p.armF, 6]]) { const k = chain(dx, y0 - 40, arm[0], 26, arm[1], 24); limb(ctx, dx, y0 - 40, k.ex, k.ey, 7, 6, col); limb(ctx, k.ex, k.ey, k.hx, k.hy, 6, 6, col); }
      circle(ctx, 4, y0 - 68, 20, col); circle(ctx, 12, y0 - 72, 3, '#111', { noStroke: true });
    } };
}

/** Character by id; never undefined (placeholder fallback). */
export function getChar(id) {
  if (!CHARACTERS.has(id)) CHARACTERS.set(id, placeholder(id));
  return CHARACTERS.get(id);
}
