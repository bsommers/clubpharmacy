// Pixel character registry (ARCHITECTURE.md §14). Architect-owned. Falls back to a tiny placeholder.
import { PCHARS as H } from './heroes.js';
import { PCHARS as V } from './villains.js';
import { PCHARS as S } from './shoppers.js';
import { px } from '../pix.js';
export const PCHARACTERS = new Map([...H, ...V, ...S].map((c) => [c.id, c]));
export function getPChar(id) {
  if (!PCHARACTERS.has(id)) PCHARACTERS.set(id, { id, height: 44, width: 18, placeholder: true, draw(ctx) { px(ctx, -6, -40, 12, 40, 'purple3'); px(ctx, -5, -46, 10, 8, 'skinL3'); } });
  return PCHARACTERS.get(id);
}
