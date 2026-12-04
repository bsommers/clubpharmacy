// Pixel Cujo (tan mastiff, red cape, brown collar) and Kujo (dark brindle, black-red cape, spiked collar, red eyes).
// Quadrupeds: body sprite + head sprite + four stamped legs + tail + cape; same pose names as the humans. ~27 px tall, ~44 px long.
import { mapper } from './rig.js';

const fl = Math.floor;
const j = (...p) => p.join('');
const BODY = (() => {
  const w = 26, h = 12, rows = [];
  for (let y = 0; y < h; y++) {
    if (y === 0) rows.push(j('..', 'o'.repeat(w - 4), '..'));
    else if (y === h - 1) rows.push(j('..', 'o'.repeat(w - 4), '..'));
    else {
      const c = y === 1 ? 'L' : y < 6 ? 'T' : y < 9 ? 'D' : 'B';
      let inner = c.repeat(w - 2);
      if (y === 3 || y === 5) inner = inner.slice(0, 6) + 'S' + inner.slice(7, 12) + 'S' + inner.slice(13, 18) + 'S' + inner.slice(19);
      rows.push(j('o', inner, 'o'));
    }
  }
  return rows;
})();
const HEAD = [
  '..ooo.........', '.oDDDoooo.....', 'oDDDTTTTTooo..', 'oDDDTTTTTTTTo.', 'oDDTTTTTTTTTTo', 'oDDTTTTTTLLLNo', 'oDDTTTTTTLLLNo', '.oDTTTTTTLLLLo', '.oDTTTTTTTTTo.', '..oTTTTTTTTo..', '...oooooooo...',
];
const MOUTH = { x: 9, y: 8, w: 4 };
const KINDS = {
  cujo: { h: 96, leg: { o: 'ink0', T: 'tan4', L: 'tan5', D: 'tan3', B: 'tan2', S: 'tan3', N: 'ink0' }, limb: 'tan4', limbHi: 'tan5', limbLo: 'tan3', paw: 'tan5', eye: 'ink0', cape: 'red3', capeLo: 'red2', capeHi: 'red4', collar: 'brown3', spikes: false },
  kujo: { h: 98, leg: { o: 'ink0', T: 'brown3', L: 'brown4', D: 'brown2', B: 'brown1', S: 'ink2', N: 'ink0' }, limb: 'brown2', limbHi: 'brown3', limbLo: 'brown1', paw: 'brown3', eye: 'red4', cape: 'ink2', capeLo: 'red2', capeHi: 'ink3', collar: 'ink1', spikes: true },
};

/** per-pose parameters. legs: [FN, FF, BN, BF] each [dx, lift, knee]. */
function dogFrame(pose, ph, t) {
  const p = { bx: 0, bob: 0, hx: 0, hy: 0, L: [[8, 0, 0], [5, 0, 0], [-8, 0, 0], [-11, 0, 0]], tail: 0, open: 0, lie: 0, face: 'n', capeUp: 0, ub: 0 };
  const f4 = fl(t * 7.5) & 3, f3 = ph < 0.3 ? 0 : ph < 0.65 ? 1 : 2;
  switch (pose) {
    case 'walk': case 'enter': {
      const A = [[[11, 0, 1], [3, 3, 0], [-6, 3, 0], [-13, 0, 1]], [[8, 0, 0], [6, 1, 0], [-9, 1, 0], [-10, 0, 0]], [[3, 3, 0], [11, 0, 1], [-13, 0, 1], [-6, 3, 0]], [[6, 1, 0], [8, 0, 0], [-10, 0, 0], [-9, 1, 0]]][f4];
      p.L = A; p.bob = f4 & 1; p.tail = 1; p.hx = pose === 'enter' ? 1 : 0; break;
    }
    case 'attack1': p.bx = [-3, 6, 3][f3]; p.hx = [-2, 4, 2][f3]; p.hy = [1, 1, 0][f3]; p.open = f3 === 1 ? 1 : 0; p.face = f3 === 1 ? 'yell' : 'n'; p.L[0] = [[7, 0, 0], [11, 0, 0], [9, 0, 0]][f3]; break;
    case 'attack2': p.bx = [-2, 4, 1][f3]; p.L[0] = [[5, 6, 2], [14, 7, 0], [8, 2, 1]][f3]; p.hx = [-1, 3, 1][f3]; p.face = f3 === 1 ? 'yell' : 'n'; break;
    case 'attack3': case 'jumpAttack': { const ft = ph < 0.3 ? 0 : 1; p.bob = ft ? 5 : 1; p.bx = ft ? 5 : -2; p.L = ft ? [[13, 6, 0], [10, 7, 0], [-8, 4, 2], [-12, 3, 2]] : [[7, 0, 2], [5, 0, 2], [-9, 0, 2], [-12, 0, 2]]; p.open = ft; p.hx = ft ? 3 : -1; p.hy = ft ? 0 : 2; p.face = ft ? 'yell' : 'n'; break; }
    case 'jump': p.bob = 5; p.L = [[12, 5, 0], [9, 6, 0], [-9, 4, 2], [-12, 3, 2]]; p.hy = -1; break;
    case 'hurt': { const f = ph < 0.5; p.bx = f ? -4 : -2; p.hx = -2; p.hy = f ? -3 : -1; p.open = 1; p.face = 'hurt'; p.L = [[6, 0, 0], [3, 0, 0], [-8, 0, 0], [-12, 0, 0]]; p.capeUp = 1; break; }
    case 'down': case 'ko': p.lie = 1; p.face = pose === 'ko' ? 'ko' : 'hurt'; p.L = [[10, 7, 2], [6, 8, 0], [-6, 6, 0], [-10, 8, 2]]; p.hy = 4; break;
    case 'getup': { const f = ph < 0.35 ? 0 : ph < 0.7 ? 1 : 2; if (f === 0) { p.lie = 1; p.hy = 4; p.face = 'hurt'; p.L = [[10, 7, 2], [6, 8, 0], [-6, 6, 0], [-10, 8, 2]]; } else { p.bob = f === 1 ? -3 : -1; p.hy = 2; p.face = 'hurt'; p.L = [[9, 0, 3], [6, 0, 3], [-8, 0, 3], [-11, 0, 3]]; } break; }
    case 'special': { const f = fl(ph * 8) & 1; p.hy = -6; p.hx = 1; p.open = 1; p.face = 'yell'; p.bob = f; p.capeUp = 1; p.L = [[9, 0, 0], [6, 0, 0], [-9, 0, 0], [-12, 0, 0]]; p.tail = 1; break; }
    case 'throw': p.bx = [-3, 5, 2][f3]; p.hx = [-3, 4, 1][f3]; p.hy = [-3, 1, 0][f3]; p.open = f3 === 1 ? 1 : 0; break;
    case 'taunt': { const b = fl(t * 4) & 1; p.bob = -2; p.hy = 5; p.hx = 1; p.L = [[11, 0, 4], [8, 0, 4], [-8, 0, 0], [-11, 0, 0]]; p.face = 'happy'; p.open = b; p.tail = 1; break; }
    case 'calm': p.bob = -3; p.face = 'happy'; p.open = 0; p.hy = -1; p.L = [[8, 0, 0], [5, 0, 0], [-4, 0, 5], [-7, 0, 5]]; p.tail = 1; break;
    default: { const b = fl(t * 2) & 1; p.ub = b; p.hy = b; p.tail = 1; }
  }
  return p;
}

export function drawDog(ctx, a, kind) {
  a = a || {};
  const t = +a.t || 0, ph = +a.phase || 0, K = KINDS[kind], P = dogFrame(a.pose, ph, t);
  const m = mapper(ctx, P.lie ? 'vflip' : 'none', 24), { R, ob, spr, limb } = m;
  const hipY = -12 - P.bob, bx = P.bx, tl = P.lie ? 4 : 0;
  const leg = (hx, lg, far) => {
    const ax = hx + bx + rd(lg[0] * (P.lie ? 0.9 : 0.4)), ay = -(2 + lg[1]), x0 = hx + bx;
    const kn = [rd((x0 + ax) / 2) + lg[2], rd((hipY + ay) / 2)];
    limb([[x0, hipY], kn, [ax, ay]], 3, far ? K.limbLo : K.limb, far ? null : K.limbHi, null);
    ob(ax - 2, ay, 6, 2, K.paw);
  };
  const tw = P.tail ? (fl(t * 5) & 1) : 0;
  // tail
  limb([[-12 + bx, -19 - P.bob + tl], [-16 + bx, -22 - P.bob - tw + tl], [-18 + bx, -27 - P.bob + tw + tl]], 2, K.limb, null, K.limbLo);
  leg(-1, P.L[3], true); leg(6, P.L[1], true);
  // cape (behind the body, fluttering)
  for (let i = 0; i < 12; i++) {
    const y = -24 - P.bob + (P.capeUp ? -Math.floor(i / 3) : Math.floor(i / 4)), xr = 5 + bx, xl = -9 + bx - i - (fl(t * 6 + i / 3) & 1);
    R(xl - 1, y, 1, 3, 'ink0'); R(xl, y, xr - xl + 1, 3, i % 3 === 0 ? K.capeHi : i % 2 ? K.cape : K.capeLo);
  }
  spr(BODY, K.leg, -14 + bx, -23 - P.bob - P.ub);
  R(5 + bx, -23 - P.bob - P.ub, 3, 11, 'ink0'); R(5 + bx, -22 - P.bob - P.ub, 2, 10, K.collar);        // collar band
  if (K.spikes) for (let i = 0; i < 4; i++) R(4 + bx, -22 - P.bob - P.ub + i * 3, 1, 1, 'grey5');
  leg(-4, P.L[2], false); leg(9, P.L[0], false);
  // head
  const hx = 7 + bx + P.hx, hy = -28 - P.bob - P.ub + P.hy;
  spr(HEAD, K.leg, hx, hy);
  const ex = hx + 7, ey = hy + 4;
  if (P.face === 'ko' || P.face === 'hurt') { R(ex, ey, 1, 1, 'ink0'); R(ex + 1, ey + 1, 1, 1, 'ink0'); R(ex + 1, ey, 1, 1, 'ink0'); R(ex, ey + 1, 1, 1, 'ink0'); R(ex - 1, ey - 1, 3, 1, 'ink0'); }
  else if (P.face === 'happy') { R(ex, ey + 1, 1, 1, 'ink0'); R(ex + 1, ey, 1, 1, 'ink0'); R(ex + 2, ey + 1, 1, 1, 'ink0'); }
  else { R(ex, ey, 3, 2, 'white5'); R(ex + 1, ey, 2, 2, K.eye); R(ex - 1, ey - 1, 4, 1, 'ink0'); if (P.face === 'yell') R(ex - 1, ey - 2, 3, 1, 'ink0'); }
  if (P.open || P.face === 'happy') {
    const mx = hx + MOUTH.x, my = hy + MOUTH.y;
    R(mx, my, 4, 3, 'ink0'); R(mx + 1, my + 1, 2, 2, 'red3'); R(mx, my, 1, 1, 'white5'); R(mx + 3, my, 1, 1, 'white5');
    if (P.face === 'happy') R(mx + 1, my + 3, 2, 1, 'pink4');
  }
  if (a.hp01 != null && a.hp01 < 0.25 && !P.lie) { R(hx + 2, hy - 2, 2, 2, 'blue5'); }
}
const rd = Math.round;

export const cujo = { id: 'cujo', height: 28, width: 46, draw(ctx, a) { drawDog(ctx, a, 'cujo'); } };
export const kujo = { id: 'kujo', height: 28, width: 46, draw(ctx, a) { drawDog(ctx, a, 'kujo'); } };
