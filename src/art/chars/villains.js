// Villain roster (ARCHITECTURE.md §5): owner art-villains. Individual characters live in ./villains/*.
import { PETE_CHARS } from './villains/pete.js';
import { GANG } from './villains/gang.js';
import { BEASTS } from './villains/beasts.js';

// Contract: draw never throws. Unknown poses fall through to idle inside the rigs.
const safe = (ch) => ({ ...ch, draw(ctx, a) { ctx.save(); try { ch.draw(ctx, a || {}); } catch (e) { if (a && a.strict) throw e; } ctx.restore(); } });
export const CHARS = [...PETE_CHARS, ...GANG, ...BEASTS].map(safe);
