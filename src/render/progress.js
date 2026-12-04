// Level progression (pure). Stored in settings as the primitive `cleared` = number of levels beaten in play order,
// so levels 0..cleared are unlocked (the next one after the last cleared). Assists unlock after their level is cleared.
import { ASSISTS } from '../core/defs.js';

export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

/** Ids the player may pick right now. Always at least the first level. */
export function unlockedLevels(ids, cleared) {
  const n = clamp(Math.floor(Number(cleared) || 0) + 1, 1, ids.length);
  return ids.slice(0, n);
}
/** New `cleared` value after beating `levelId` (never goes down). */
export function markCleared(ids, cleared, levelId) {
  const i = ids.indexOf(levelId);
  return i < 0 ? cleared || 0 : Math.max(cleared || 0, i + 1);
}
export const nextLevelId = (ids, id) => { const i = ids.indexOf(id); return i >= 0 && i + 1 < ids.length ? ids[i + 1] : null; };
export const isLastLevel = (ids, id) => ids.indexOf(id) === ids.length - 1;
/** Assist ally ids available for a given progress. */
export function unlockedAssists(ids, cleared, assists = ASSISTS) {
  return assists.filter((a) => !a.unlockAfter || ids.indexOf(a.unlockAfter) < (cleared || 0)).map((a) => a.id);
}
/** Browser key code -> action (section 4.1). Pure so tests can cover the keymap. */
export const KEYMAP = Object.freeze({
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyZ: 'attack', KeyJ: 'attack', KeyX: 'jump', KeyK: 'jump', KeyC: 'throw', KeyL: 'throw', KeyV: 'special', KeyI: 'special', KeyB: 'assist', KeyU: 'assist',
});
/** held: Set of action names -> sim input object. */
export function inputFromActions(held) {
  const dx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), dz = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
  return { dx, dz, attack: held.has('attack'), jump: held.has('jump'), throw: held.has('throw'), special: held.has('special'), assist: held.has('assist') };
}
