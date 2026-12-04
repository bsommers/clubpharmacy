// Stage registry (ARCHITECTURE.md §6). Architect-owned; generated list of the 13 stage modules.
import { STAGE as S0 } from './l01-pharmacy.js';
import { STAGE as S1 } from './l02-main-store.js';
import { STAGE as S2 } from './l03-cafe.js';
import { STAGE as S3 } from './l04-tire-shop.js';
import { STAGE as S4 } from './l05-specials.js';
import { STAGE as S5 } from './l06-customer-service.js';
import { STAGE as S6 } from './l07-rotisserie.js';
import { STAGE as S7 } from './l08-bakery.js';
import { STAGE as S8 } from './l09-product-demos.js';
import { STAGE as S9 } from './l10-christmas-trees.js';
import { STAGE as S10 } from './l11-breakrooms.js';
import { STAGE as S11 } from './l12-bathrooms.js';
import { STAGE as S12 } from './l13-loading-docks.js';

export const STAGES = new Map([S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12].map((s) => [s.id, s]));
export const getStage = (id) => STAGES.get(id) ?? { id, name: id, palette: { wall: '#6d7480', floor: '#a9a59a', accent: '#c8102e' }, layers: [] };
