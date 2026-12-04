// Shoppers, patients and human bosses (art-shoppers): 13 regulars + 6 bosses on one parametric human drawer.
import { drawHuman } from './shoppers/human.js';
import { REGULARS } from './shoppers/regulars.js';
import { BOSSES } from './shoppers/bosses.js';

const mk = (sp) => ({
  id: sp.id, name: sp.name, height: sp.h, width: Math.round(46 * (sp.w || 1) * sp.h / 165 + 20),
  palette: { skin: sp.skin, hair: sp.hairC || '#5a3b22', shirt: sp.shirt, pants: sp.pants },
  draw(ctx, a) {
    ctx.save();
    try { drawHuman(ctx, a || {}, sp); } catch (e) { ctx.restore(); ctx.save(); } // never throw
    ctx.restore();
  },
});
export const CHARS = [...REGULARS, ...BOSSES].map(mk);
