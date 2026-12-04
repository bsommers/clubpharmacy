// Pure helpers for the renderer: culling, depth sort, hit-stop and the event -> effect table. No DOM.
import { VIEW, project } from '../core/view.js';

/** True if a world x at depth z is within `pad` px of the screen. */
export function onScreen(x, z, camX, pad = 220) {
  const { sx } = project(x, 0, z, camX);
  return sx > -pad && sx < VIEW.w + pad;
}

/** Draw order: z ascending (back first), then y (lower first). Stable for equal keys (uses uid, then insertion). */
export function sortDrawList(list) {
  return list.map((e, i) => [e, i]).sort((a, b) => (a[0].z - b[0].z) || ((a[0].y || 0) - (b[0].y || 0)) || (a[1] - b[1])).map((p) => p[0]);
}

/** Hit-stop state machine: request(frames) then step() once per drawn frame; returns true while frozen. */
export function createHitStop() {
  let left = 0;
  return {
    request(frames) { left = Math.max(left, Math.min(6, frames | 0)); },
    step() { if (left > 0) { left--; return true; } return false; },
    get left() { return left; },
  };
}

/**
 * Event -> effect plan (pure, deterministic). Returns { stop, shake, flash, bursts:[{preset, wx, wy, wz, sz}], popups:[{text, wx, wy, wz, color}] }
 * wx/wz are world coords, wy is height above the floor; the renderer projects them.
 */
export function planEffect(type, p = {}) {
  const out = { stop: 0, shake: 0, flash: null, bursts: [], popups: [] };
  const at = { wx: p.x ?? 0, wz: p.z ?? 150 };
  switch (type) {
    case 'hit':
      out.shake = p.heavy ? 0.4 : 0.12; out.stop = p.heavy ? 3 : 0;
      out.bursts.push({ preset: 'sparkle', ...at, wy: 70, sz: p.heavy ? 5 : 3 });
      if (p.dmg) out.popups.push({ text: String(p.dmg), ...at, wy: 130, color: p.heavy ? '#ffd23f' : '#ffffff' });
      break;
    case 'ko': out.shake = 0.5; out.stop = 4; out.bursts.push({ preset: 'poof', ...at, wy: 50, sz: 6 });
      if (p.score) out.popups.push({ text: `+${p.score}`, ...at, wy: 150, color: '#ffd23f' }); break;
    case 'cure': out.bursts.push({ preset: 'sparkle', ...at, wy: 90, sz: 4 });
      out.popups.push({ text: 'PRESCRIPTION FILLED!', ...at, wy: 170, color: '#7CFC9A' });
      if (p.score) out.popups.push({ text: `+${p.score}`, ...at, wy: 140, color: '#ffd23f' }); break;
    case 'break': out.shake = 0.2; out.bursts.push({ preset: 'dust', ...at, wy: 30, sz: 5 }); break;
    case 'special': out.shake = 0.45; out.flash = ['#ffffff', 0.2, 0.55]; break;
    case 'hurt': out.shake = 0.3; out.flash = ['#ff2b2b', 0.18, 0.25]; break;
    case 'life-lost': out.shake = 0.7; out.flash = ['#ff2b2b', 0.4, 0.4]; break;
    case 'boss-down': out.shake = 0.8; out.stop = 6; out.flash = ['#ffffff', 0.35, 0.6]; out.bursts.push({ preset: 'confetti', wx: p.x ?? 0, wz: p.z ?? 150, wy: 120, sz: 5 }); break;
    case 'win': out.bursts.push({ preset: 'confetti', wx: 0, wz: 0, wy: 0, sz: 6, screen: [VIEW.w / 2, 120] }); break;
    case 'pickup': out.bursts.push({ preset: 'sparkle', ...at, wy: 60, sz: 3 }); break;
    case 'land': out.bursts.push({ preset: 'dust', ...at, wy: 4, sz: 3 }); break;
    default: break;
  }
  return out;
}
