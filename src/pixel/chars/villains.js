// Pixel villains (ARCHITECTURE.md §14): owner pixel-villains. Characters live in ./villains/*. Draw never throws.
import { PETE_CHARS } from './villains/pete.js';
import { GANG } from './villains/gang.js';
import { BEASTS } from './villains/beasts.js';

const safe = (ch) => ({ ...ch, draw(ctx, a) { ctx.save(); try { ch.draw(ctx, a || {}); } catch (e) { if (a && a.strict) throw e; } ctx.restore(); } });
export const PCHARS = [...PETE_CHARS, ...GANG, ...BEASTS].map(safe);
