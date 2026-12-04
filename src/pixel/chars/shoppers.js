// 16-bit shoppers, patients and human bosses (pixel-shoppers): 13 regulars + 6 bosses on one parametric pixel-human builder.
import { drawPHuman } from './shoppers/human.js';
import { REGULARS, BOSSES } from './shoppers/specs.js';

const mk = (sp) => ({
  id: sp.id, height: sp.h, width: Math.round(18 * (sp.w || 1) * sp.h / 46 + 14),
  draw(ctx, a) {
    ctx.save();
    try { drawPHuman(ctx, a || {}, sp); } catch (e) { /* never throw */ }
    ctx.restore();
  },
});
export const PCHARS = [...REGULARS, ...BOSSES].map(mk);
