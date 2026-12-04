// Pixel stage registry (ARCHITECTURE.md §14). Architect-owned.
import { PSTAGE as S0 } from './l01-pharmacy.js';
import { PSTAGE as S1 } from './l02-main-store.js';
import { PSTAGE as S2 } from './l03-cafe.js';
import { PSTAGE as S3 } from './l04-tire-shop.js';
import { PSTAGE as S4 } from './l05-specials.js';
import { PSTAGE as S5 } from './l06-customer-service.js';
import { PSTAGE as S6 } from './l07-rotisserie.js';
import { PSTAGE as S7 } from './l08-bakery.js';
import { PSTAGE as S8 } from './l09-product-demos.js';
import { PSTAGE as S9 } from './l10-christmas-trees.js';
import { PSTAGE as S10 } from './l11-breakrooms.js';
import { PSTAGE as S11 } from './l12-bathrooms.js';
import { PSTAGE as S12 } from './l13-loading-docks.js';
export const PSTAGES = new Map([S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12].map((s) => [s.id, s]));
export const getPStage = (id) => PSTAGES.get(id) ?? { id, layers: [] };
