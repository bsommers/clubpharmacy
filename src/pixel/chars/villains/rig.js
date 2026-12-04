// Pixel rig for villains (ARCHITECTURE.md §14): discrete-frame poses + rect-only part drawing. Owner pixel-villains.
import { px } from '../../pix.js';

const TRI = new Map();
/** 'brown2' -> shadow / base / light palette names (brown1, brown2, brown3). */
export function tri(spec) {
  let r = TRI.get(spec); if (r) return r;
  const n = +spec.slice(-1), name = spec.slice(0, -1), i = Math.min(4, Math.max(1, n));
  r = { d: name + (i - 1), b: name + i, l: name + (i + 1) }; TRI.set(spec, r); return r;
}
/** Outlined, 3-tone block (highlight top-left, shade bottom-right). */
export function blk(ctx, x, y, w, h, spec) { multi(ctx, [[x, y, w, h]], spec); }
/** Several overlapping rects forming ONE outlined shape. */
export function multi(ctx, rs, spec) {
  const c = tri(spec);
  for (const [x, y, w, h] of rs) px(ctx, x - 1, y - 1, w + 2, h + 2, 'ink0');
  for (const [x, y, w, h] of rs) px(ctx, x, y, w, h, c.b);
  rs.forEach(([x, y, w, h], i) => {
    if (w < 3 || h < 3) return;
    px(ctx, x + w - 1, y, 1, h, c.d); if (i === rs.length - 1) px(ctx, x, y + h - 1, w, 1, c.d);
    px(ctx, x, y, w - 1, 1, c.l); px(ctx, x, y, 1, h - 1, c.l);
  });
}
/** Thick outlined line made of squares (limbs, tails, blades). */
export function tline(ctx, x0, y0, x1, y1, w, spec) {
  const c = tri(spec), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2), pts = [];
  for (let i = 0; i <= n; i++) pts.push([Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o]);
  for (const [x, y] of pts) px(ctx, x - 1, y - 1, w + 2, w + 2, 'ink0');
  for (const [x, y] of pts) px(ctx, x, y, w, w, w >= 3 ? c.d : c.b);
  if (w >= 3) for (const [x, y] of pts) px(ctx, x, y, w - 1, w - 1, c.b);
}
/** Eyes shared by all heads. kind: 'dot' | 'white' | 'red'. */
export function eye(ctx, x, y, m, kind = 'white') {
  if (m === 'ko') { for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) px(ctx, x + dx, y + dy, 1, 1, 'ink0'); return; }
  if (m === 'hurt' || m === 'calm') { px(ctx, x, y + 1, 3, 1, 'ink0'); return; }
  if (kind === 'red') { px(ctx, x, y, 3, 3, 'red3'); px(ctx, x + 1, y + 1, 1, 1, 'yellow5'); return; }
  if (kind === 'dot') { px(ctx, x + 1, y, 2, 3, 'ink0'); px(ctx, x + 1, y, 1, 1, 'white5'); return; }
  px(ctx, x, y, 3, 3, 'white5'); px(ctx, x + 1, y + 1, 2, 2, 'ink0');
}

const clamp = (v) => Math.min(1, Math.max(0, v));
/** Arm direction table (0 = down, 2 = forward, 4 = up, negatives go back). */
export const DIR = { '-2': [-1, 0], '-1': [-.7, .7], 0: [0, 1], 1: [.7, .7], 2: [1, 0], 3: [.7, -.7], 4: [0, -1], 5: [-.7, -.7] };
/** Discrete pose frame from the shared `a` (pose, phase, t). Never throws; unknown pose = idle. */
export function frame(a, stride = 3) {
  const pose = a.pose, ph = clamp(a.phase || 0), t = a.t || 0, s = ph < .3 ? 0 : ph < .6 ? 1 : 2;
  const f = { dy: 0, lean: 0, hx: 0, lunge: 0, lie: 0, narrow: 0, k: 0, mode: 'idle', legF: [0, 0], legB: [0, 0], armF: [1, 1], armB: [0, 1], breath: (t * 2.2 | 0) & 1 };
  const pick = (arr) => arr[s];
  switch (pose) {
    case 'walk': { const st = (t * 8 | 0) & 3, S = stride;
      f.legF = [[S, 0], [0, 2], [-S, 0], [0, 0]][st]; f.legB = [[-S, 0], [0, 0], [S, 0], [0, 2]][st]; f.dy = st & 1; f.lean = 1;
      f.armF = [[-1, 1], [0, 1], [1, 1], [0, 1]][st]; f.armB = [[1, 1], [0, 1], [-1, 1], [0, 1]][st]; break; }
    case 'attack1': f.armF = pick([[-1, 1], [2, 1], [1, 1]]); f.lean = pick([-1, 2, 1]); f.lunge = pick([-1, 2, 1]); f.legF = [2, 0]; f.legB = [-2, 0]; f.k = pick([-1, 1, 0]); break;
    case 'attack2': f.armB = pick([[-2, 1], [2, 1], [1, 1]]); f.armF = [0, 1]; f.lean = pick([-1, 2, 1]); f.lunge = pick([-1, 2, 1]); f.legF = [-2, 0]; f.legB = [2, 0]; f.k = pick([-1, 1, 0]); break;
    case 'attack3': f.armF = pick([[4, 1], [1, 1], [0, 1]]); f.armB = [-1, 1]; f.lean = pick([-2, 3, 1]); f.dy = pick([0, 2, 0]); f.lunge = pick([-1, 3, 1]); f.legF = [3, 0]; f.legB = [-3, 0]; f.k = pick([-1, 1, 0]); break;
    case 'special': { const k = (ph * 8 | 0) & 3; f.armF = [2, 1]; f.armB = [-2, 1]; f.narrow = k & 1; f.dy = k & 1; f.legF = [3, 0]; f.legB = [-3, 0]; f.k = 1; break; }
    case 'throw': f.armF = pick([[4, 1], [2, 1], [1, 1]]); f.lean = pick([-1, 2, 0]); f.lunge = pick([-1, 1, 0]); f.k = pick([-1, 1, 0]); break;
    case 'jump': f.legF = [2, 5]; f.legB = [-2, 3]; f.armF = [4, 1]; f.armB = [3, 1]; break;
    case 'jumpAttack': f.legF = [5, 2]; f.legB = [-2, 5]; f.armF = [-1, 1]; f.armB = [-2, 1]; f.lean = -1; f.k = 1; break;
    case 'hurt': f.lean = ph < .5 ? -2 : -1; f.hx = -1; f.dy = 1; f.armF = [-1, 1]; f.armB = [-2, 1]; f.mode = 'hurt'; break;
    case 'down': case 'ko': f.lie = 1; f.armF = [0, 1]; f.armB = [-1, 1]; f.mode = 'ko'; break;
    case 'getup': if (ph < .35) { f.lie = 1; f.armF = [0, 1]; f.mode = 'ko'; } else if (ph < .7) { f.dy = 5; f.legF = [2, 0]; f.legB = [-2, 0]; f.armF = [1, 1]; } break;
    case 'taunt': { const st = (t * 5 | 0) & 1; f.armF = [st ? 3 : 4, 1]; f.dy = st; f.mode = 'grin'; break; }
    case 'calm': f.armF = [2, .5]; f.armB = [2, .5]; f.mode = 'calm'; break;
    default: f.dy = f.breath; f.armF = [1, 1]; f.armB = [0, 1];
  }
  if (f.k === 1 && f.mode === 'idle') f.mode = 'atk';
  return f;
}

/**
 * Generic upright biped. cfg: legH legW torH torW hipDx armLen armW fur(legs/arms) body(torso) shoe hand hunch thick headUp headDx stride shoeW
 * head(ctx,x,y,m,a,f) tail(ctx,x,y,f,a) torsoFx(ctx,x,y,w,h,f,a) weapon(ctx,x,y,dir,f,a)
 */
export function biped(ctx, a, cfg) {
  const f = frame(a, cfg.stride || 3), W = cfg.legW || 3, aw = cfg.armW || 3, hun = cfg.hunch || 0;
  ctx.save();
  if (f.lie) { ctx.translate(0, -Math.round((cfg.thick || cfg.torW) / 2) - 3); ctx.rotate(-Math.PI / 2); }
  ctx.translate(f.lunge, 0);
  const hipY = -cfg.legH + f.dy, top = hipY - cfg.torH, tw = cfg.torW - f.narrow * 2, tx = -Math.round(tw / 2) + f.lean;
  const leg = (sgn, o, back) => {
    const hx = sgn * (cfg.hipDx || 3) + Math.round(f.lean / 2), ax = hx + o[0], ay = -o[1];
    tline(ctx, hx, hipY, ax, ay, W, cfg.fur);
    blk(ctx, ax - Math.floor(W / 2), ay - 2, cfg.shoeW || W + 2, 2, back ? tri(cfg.shoe).d : cfg.shoe);
  };
  const arm = (shx, shy, ar, front) => {
    const d = DIR[ar[0]] || DIR[0], L = cfg.armLen * ar[1], hx = Math.round(shx + d[0] * L), hy = Math.round(shy + d[1] * L);
    tline(ctx, shx, shy, hx, hy, aw, cfg.fur); blk(ctx, hx - 1, hy - 1, aw, aw, cfg.hand);
    if (front && cfg.weapon) cfg.weapon(ctx, hx, hy, d[1] > .5 ? [d[0] < 0 ? -.95 : .95, .3] : d, f, a);  // weapons never point into the floor
  };
  const shy = top + 3, sh0 = tx + Math.round(tw / 2) + hun;
  if (cfg.tail && !f.lie) cfg.tail(ctx, tx + 1, hipY - 2, f, a);
  if (f.armB[0] < 2) arm(sh0 - 2, shy, f.armB, false);
  leg(-1, f.legB, true);
  const hh = Math.round(cfg.torH / 2);
  multi(ctx, hun ? [[tx, hipY - hh, tw, hh + 3], [tx + hun, top, tw, hh + 1]] : [[tx, top, tw, cfg.torH + 3]], cfg.body);
  if (cfg.torsoFx) cfg.torsoFx(ctx, tx + hun, top, tw, cfg.torH, f, a);
  leg(1, f.legF, false);
  if (f.armB[0] >= 2) arm(sh0 - 2, shy, f.armB, false);
  if (cfg.head) cfg.head(ctx, tx + Math.round(tw / 2) + hun + (cfg.headDx || 0) + f.hx, top - (cfg.headUp || 5), f.mode, a, f);
  arm(sh0 + 1, shy, f.armF, true);
  ctx.restore();
}

/**
 * Generic quadruped facing right. cfg: legH legW bodyW bodyH fur(body) leg paw belly neck:[dx,dy]
 * head(ctx,x,y,m,a,f) tail(ctx,x,y,f,a) extra(ctx,bx,by,f,a)
 */
export function quad(ctx, a, cfg) {
  const f = frame(a, 3), W = cfg.legW || 4, down = f.lie;
  const crouch = f.k === -1 ? 2 : down ? cfg.legH - 3 : (f.dy ? 1 : 0), air = a.pose === 'jump' || a.pose === 'jumpAttack' ? 3 : 0;
  const lx = f.lunge * 2 + (f.k === 1 ? 3 : 0), by = -cfg.legH - cfg.bodyH + crouch - air, bx = -Math.round(cfg.bodyW / 2) + lx;
  ctx.save();
  const leg = (x, o, back) => {
    if (down) { blk(ctx, x, by - 4, W, 4, cfg.leg); return; }
    const ax = x + o[0], ay = -Math.max(0, o[1]) - air;
    tline(ctx, x, by + cfg.bodyH - 2, ax, ay - 2, W, back ? tri(cfg.leg).d : cfg.leg); blk(ctx, ax - 1, ay - 2, W + 2, 2, cfg.paw);
  };
  if (cfg.tail) cfg.tail(ctx, bx, by + 2, f, a);
  leg(bx + 4, f.legB, true); leg(bx + cfg.bodyW - W - 7, f.legF, true);
  blk(ctx, bx, by + (down ? 4 : 0), cfg.bodyW, cfg.bodyH, cfg.fur);
  if (cfg.belly) px(ctx, bx + 3, by + cfg.bodyH + (down ? 4 : 0) - 3, cfg.bodyW - 8, 2, cfg.belly);
  if (!down) { leg(bx + 1, f.legF, false); leg(bx + cfg.bodyW - W - 4, f.legB, false); }
  if (cfg.extra) cfg.extra(ctx, bx, by, f, a);
  const hxp = bx + cfg.neck[0] + (f.k === 1 ? 3 : f.k === -1 ? -2 : 0) + f.hx, hyp = by + cfg.neck[1] + (down ? 6 : 0) + (f.k === 1 ? -1 : 0);
  cfg.head(ctx, hxp, hyp, f.mode, a, f);
  ctx.restore();
}
