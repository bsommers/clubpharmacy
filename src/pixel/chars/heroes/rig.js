// Pixel rig for the 16-bit hero set (ARCHITECTURE.md §14). Rect-only drawing through px(); every coordinate is an integer.
// Humans: sprite torso + sprite head + stamped-line limbs.  mapper() handles lying down (rot) or belly-up (vflip).
import { px } from '../../pix.js';

const fl = Math.floor, rd = Math.round;

function stamp(ctx, ax, ay, bx, by, w, c, sub) {
  const dx = bx - ax, dy = by - ay, n = Math.max(Math.abs(dx), Math.abs(dy)), o = fl(w / 2);
  const horiz = Math.abs(dx) >= Math.abs(dy);
  let g = null;
  const out = () => {
    if (!g) return;
    const lo = g.lo, len = g.hi - g.lo + 1, m = g.m;
    if (horiz) { if (sub === 0) px(ctx, lo - o, m - o, len + w - 1, w, c); else px(ctx, lo - o, m - o + (sub === 2 ? w - 1 : 0), len + w - 1, 1, c); }
    else if (sub === 0) px(ctx, m - o, lo - o, w, len + w - 1, c); else px(ctx, m - o + (sub === 2 ? w - 1 : 0), lo - o, 1, len + w - 1, c);
  };
  for (let i = 0; i <= n; i++) {
    const x = n ? rd(ax + dx * i / n) : ax, y = n ? rd(ay + dy * i / n) : ay;
    const major = horiz ? x : y, minor = horiz ? y : x;
    if (g && g.m === minor) { g.lo = Math.min(g.lo, major); g.hi = Math.max(g.hi, major); } else { out(); g = { m: minor, lo: major, hi: major }; }
  }
  out();
}

/** mode: 'none' | 'rot' (lying on the back, head to the left) | 'vflip' (belly up). L = thickness lift. */
export function mapper(ctx, mode = 'none', L = 7) {
  const pt = mode === 'rot' ? (x, y) => [y, -x - L] : mode === 'vflip' ? (x, y) => [x, -y - L] : (x, y) => [x, y];
  const R = (x, y, w, h, c) => {
    if (mode === 'rot') px(ctx, y, -(x + w) - L, h, w, c);
    else if (mode === 'vflip') px(ctx, x, -(y + h) - L, w, h, c);
    else px(ctx, x, y, w, h, c);
  };
  const ob = (x, y, w, h, c) => { R(x - 1, y - 1, w + 2, h + 2, 'ink0'); R(x, y, w, h, c); };
  /** sprite rows with legend; o: {shear(j)->dx, half} */
  const spr = (rows, leg, x, y, o = {}) => {
    let g = rows;
    if (o.half) { g = rows.map((r) => { let s = ''; for (let i = 0; i < r.length; i += 2) s += r[i]; return s; }); x += fl(rows[0].length / 4); }
    const h = g.length, w = g[0].length;
    if (mode === 'rot') { const t = []; for (let r = 0; r < w; r++) { let s = ''; for (let j = 0; j < h; j++) s += g[j][w - 1 - r]; t.push(s); } drawGrid(ctx, t, leg, y, -(x + w - 1) - L, null); return; }
    if (mode === 'vflip') { drawGrid(ctx, g.slice().reverse(), leg, x, -(y + h - 1) - L, null); return; }
    drawGrid(ctx, g, leg, x, y, o.shear);
  };
  const line = (x0, y0, x1, y1, w, c, sub = 0) => { const a = pt(x0, y0), b = pt(x1, y1); stamp(ctx, a[0], a[1], b[0], b[1], w, c, sub); };
  /** outlined polyline limb with optional highlight/shade edges */
  const limb = (pts, w, c, hi, lo) => {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w + 2, 'ink0');
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c);
    if (hi) for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, hi, 1);
    if (lo) for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, lo, 2);
  };
  return { mode, pt, R, ob, spr, line, limb };
}

function drawGrid(ctx, g, leg, x, y, shear) {
  for (let j = 0; j < g.length; j++) {
    const r = g[j], sx = shear ? shear(j) : 0;
    let i = 0;
    while (i < r.length) {
      const ch = r[i];
      if (ch === '.' || ch === ' ') { i++; continue; }
      let e = i + 1; while (e < r.length && r[e] === ch) e++;
      px(ctx, x + sx + i, y + j, e - i, 1, leg[ch]);
      i = e;
    }
  }
}

// ---------- humanoid pose table (units: "Ned px"; scaled by look.k) ----------
const frameOf = (ph, a, b, c) => (ph < 0.3 ? a : ph < 0.65 ? b : c);
const base = () => ({ bob: 0, ub: 0, lean: 0, hx: 0, hy: 0, fa: [2, 13], ba: [-2, 13], fl: [2, 0, 0], bl: [-2, 0, 0], lie: 0, spin: 0, face: 'n', prop: 0 });

export function humanFrame(pose, ph, t) {
  const p = base(), f4 = (r) => fl(t * r) & 3;
  switch (pose) {
    case 'walk': case 'enter': {
      const f = f4(pose === 'enter' ? 9 : 7.2), wide = pose === 'enter';
      const T = [
        { fl: [5, 0, 1], bl: [-5, 2, 0], fa: [-4, 12], ba: [4, 12], bob: 0 },
        { fl: [1, 0, 0], bl: [1, 4, 2], fa: [-1, 13], ba: [1, 13], bob: 1 },
        { fl: [-5, 2, 0], bl: [5, 0, 1], fa: [4, 12], ba: [-4, 12], bob: 0 },
        { fl: [1, 4, 2], bl: [1, 0, 0], fa: [1, 13], ba: [-1, 13], bob: 1 },
      ][f];
      Object.assign(p, T); p.lean = wide ? 2 : 1; if (wide) { p.fa = [p.fa[0] * 1.6, p.fa[1] - 2]; p.ba = [p.ba[0] * 1.6, p.ba[1] - 2]; } break;
    }
    case 'attack1': { const f = frameOf(ph, 0, 1, 2); Object.assign(p, [{ fa: [-3, 6], lean: -1, bl: [-5, 0, 0], fl: [3, 0, 0], ba: [-4, 10] }, { fa: [16, 1], lean: 3, fl: [5, 0, 1], bl: [-5, 0, 0], ba: [-5, 9], face: 'yell' }, { fa: [8, 6], lean: 1, ba: [-3, 11] }][f]); break; }
    case 'attack2': { const f = frameOf(ph, 0, 1, 2); Object.assign(p, [{ ba: [-6, 3], lean: -2, fa: [3, 9], fl: [3, 0, 0] }, { ba: [16, 3], lean: 4, fa: [4, 8], fl: [5, 0, 1], bl: [-5, 0, 0], face: 'yell' }, { ba: [8, 8], lean: 1, fa: [3, 11] }][f]); break; }
    case 'attack3': { const f = frameOf(ph, 0, 1, 2); Object.assign(p, [{ lean: -2, fl: [2, 7, 4], fa: [6, 8], ba: [-6, 8], bl: [-3, 0, 0] }, { lean: -3, fl: [16, 9, 0], fa: [9, 9], ba: [-9, 4], bl: [-4, 0, 0], face: 'yell' }, { lean: -1, fl: [5, 4, 2], fa: [4, 11], ba: [-4, 10] }][f]); break; }
    case 'jump': { const up = ph < 0.5 || t % 1 < 0.5; Object.assign(p, up ? { fl: [4, 7, 4], bl: [-3, 5, 3], fa: [6, 1], ba: [-5, 4] } : { fl: [5, 5, 3], bl: [-4, 3, 2], fa: [8, 6], ba: [-8, 6] }); break; }
    case 'jumpAttack': { const w = ph < 0.3; Object.assign(p, w ? { fl: [4, 7, 4], bl: [-3, 5, 3], fa: [5, 1], ba: [-5, 2], lean: -1 } : { lean: 4, fl: [14, 4, 0], bl: [-3, 6, 3], fa: [9, -1], ba: [-7, 5], face: 'yell' }); break; }
    case 'hurt': { const f = ph < 0.5 ? 0 : 1; Object.assign(p, f ? { lean: -2, hx: -1, face: 'hurt', fa: [-3, 8], ba: [-7, 7], fl: [2, 0, 0], bl: [-6, 0, 0] } : { lean: -4, hx: -2, hy: 1, face: 'hurt', fa: [-1, 4], ba: [-8, 3], fl: [3, 0, 0], bl: [-7, 0, 0], bob: 1 }); break; }
    case 'down': Object.assign(p, { lie: 1, face: 'hurt', fa: [9, 9], ba: [-4, 11], fl: [3, 0, 0], bl: [-1, 0, 0] }); break;
    case 'ko': Object.assign(p, { lie: 1, face: 'ko', fa: [6, 12], ba: [-4, 12], fl: [4, 0, 0], bl: [0, 0, 0] }); break;
    case 'getup': {
      const f = ph < 0.35 ? 0 : ph < 0.7 ? 1 : 2;
      Object.assign(p, [{ lie: 1, face: 'hurt', fa: [8, 9], ba: [-4, 11], fl: [3, 0, 0], bl: [0, 0, 0] },
        { bob: -8, lean: 3, face: 'hurt', fl: [9, 0, 6], bl: [6, 0, 6], fa: [6, 10], ba: [0, 12] },
        { bob: -3, lean: 3, fl: [4, 0, 3], bl: [-3, 0, 3], fa: [5, 10], ba: [-3, 11] }][f]); break;
    }
    case 'special': {
      const f = fl(ph * 8) & 3;
      Object.assign(p, { bob: 3, face: 'yell', fa: [15, f & 1 ? 2 : -1], ba: [-15, f & 1 ? -1 : 2], fl: [6, 4, 2], bl: [-5, 2, 1], spin: f & 1, lean: f === 2 ? 2 : -1 }); break;
    }
    case 'throw': { const f = frameOf(ph, 0, 1, 2); Object.assign(p, [{ fa: [-4, -3], lean: -3, prop: 1, fl: [3, 0, 0], bl: [-5, 0, 0], ba: [-6, 8] }, { fa: [15, 2], lean: 3, fl: [5, 0, 1], bl: [-5, 0, 0], face: 'yell', ba: [-5, 9] }, { fa: [8, 7], lean: 1, ba: [-3, 11] }][f]); break; }
    case 'taunt': { const f = fl(t * 4) & 1; Object.assign(p, f ? { fa: [8, -12], ba: [-8, 5], face: 'happy', bob: 1, lean: -1 } : { fa: [4, -8], ba: [-7, 6], face: 'happy', lean: 1 }); break; }
    case 'calm': { const b = fl(t * 2) & 1; Object.assign(p, { face: 'happy', fa: [7, 7], ba: [3, 8], ub: b, lean: 1 }); break; }
    default: { const b = fl(t * 2) & 1; p.ub = -b; p.hy = b; p.fa = [2, 13 - b]; p.ba = [-2, 13 - b]; }
  }
  return p;
}

const sc = (v, k) => rd(v * k);
const scv = (v, k) => [rd(v[0] * k), rd(v[1] * k)];

// ---------- humanoid draw ----------
export function drawHuman(ctx, a, look) {
  a = a || {};
  const t = +a.t || 0, ph = +a.phase || 0, k = look.k || 1;
  const raw = humanFrame(a.pose, ph, t);
  const pose = a.pose;
  if (look.tweak) look.tweak(raw, a, pose, t);
  const P = { bob: sc(raw.bob, k), ub: sc(raw.ub, k), lean: sc(raw.lean, k), hx: sc(raw.hx, k), hy: sc(raw.hy, k), fa: scv(raw.fa, k), ba: scv(raw.ba, k),
    fl: [sc(raw.fl[0], k), sc(raw.fl[1], k), sc(raw.fl[2], k)], bl: [sc(raw.bl[0], k), sc(raw.bl[1], k), sc(raw.bl[2], k)], lie: raw.lie, spin: raw.spin, face: raw.face, prop: raw.prop };
  const m = mapper(ctx, P.lie ? 'rot' : 'none', look.thick || 7);
  const { R, ob, spr, limb } = m;
  const T = look.torso, H = look.head, th = T.rows.length;
  const up = P.bob + P.ub;                          // upper-body lift
  const env = { m, P, t, a, look, ph, pose, k };
  const hipY = -look.hipY - P.bob;
  const leg = (hx, lg) => {
    const ax = hx + lg[0], ay = -(look.shoe.h + lg[1]);
    const kn = [rd((hx + ax) / 2) + lg[2], rd((hipY + ay) / 2)];
    limb([[hx, hipY], kn, [ax, ay]], look.legW, look.leg.c, look.leg.hi, look.leg.lo);
    m.ob(ax - 1, ay, look.shoe.w, look.shoe.h + (ay > -look.shoe.h ? 0 : 0), look.shoe.c);
    if (look.shoe.s) R(ax - 1, ay + look.shoe.h - 1, look.shoe.w, 1, look.shoe.s);
  };
  const shy = -look.shY - up, shx = look.shX + rd(P.lean * 0.9);
  const arm = (tg, front) => {
    const sh = [shx + (front ? 1 : -1), shy];
    let dx = tg[0], dy = tg[1]; const len = Math.hypot(dx, dy), mx = look.armL;
    if (len > mx) { dx = rd(dx * mx / len); dy = rd(dy * mx / len); }
    const hand = [sh[0] + dx, sh[1] + dy], bend = len > mx * 0.85 ? 0 : 2;
    const el = [rd((sh[0] + hand[0]) / 2) - (dx < 0 ? 0 : 0), rd((sh[1] + hand[1]) / 2) + bend];
    limb([sh, el, hand], look.armW, look.arm.c, look.arm.hi, look.arm.lo);
    const hs = look.handS || 3;
    ob(hand[0] - 1, hand[1] - 1, hs, hs, look.hand);
    if (P.prop && front && look.prop) spr(look.prop.rows, look.prop.leg, hand[0] + 1, hand[1] - look.prop.rows.length + 1);
    return hand;
  };
  if (look.back) look.back(ctx, env);
  arm(P.ba, false);
  leg(look.hip[1], P.bl);
  leg(look.hip[0], P.fl);
  const sh = (j) => rd(P.lean * (1 - j / Math.max(1, th - 1)));
  spr(T.rows, T.leg, T.x, T.y - up, { shear: P.lie ? null : sh, half: !!P.spin });
  if (P.face === 'happy' && pose === 'calm' && look.bag !== false) {
    const bx = look.bagX == null ? 3 : look.bagX, by = -look.shY - up + 3;
    m.ob(bx, by, 8, 11, 'white4'); R(bx, by, 8, 2, 'white2'); R(bx + 7, by + 2, 1, 9, 'white2'); R(bx + 2, by + 4, 4, 1, 'red3'); R(bx + 3, by + 3, 2, 3, 'red3');
    R(bx + 2, by + 8, 4, 1, 'white2');
  }
  const hx0 = H.x + P.lean + P.hx, hy0 = H.y - up + P.hy;
  spr(H.rows, H.leg, hx0, hy0);
  face(m, H, hx0, hy0, P.face, t, look, a.variant === 'hypnotised' && !!look.canHypno);
  if (look.front) look.front(ctx, env, hx0, hy0);
  arm(P.fa, true);
  if (a.hp01 != null && a.hp01 < 0.25 && !P.lie) { const x = hx0 + H.rows[0].length - 1, y = hy0 + 2; R(x, y, 2, 2, 'blue5'); R(x, y + 2, 2, 1, 'blue3'); }
  if (look.extra) look.extra(ctx, env, hx0, hy0);
}

/** eyes + mouth overlays. H.eyes: [{x,y}] 3x3 boxes; H.mouth: {x,y,w} */
export function face(m, H, hx, hy, f, t, look, hyp) {
  const { R } = m, bg = look.eyeBg, pu = look.pupil || 'ink0';
  for (const e of H.eyes || []) {
    const x = hx + e.x, y = hy + e.y;
    if (hyp) { R(x, y, 3, 3, 'yellow5'); R(x, y, 3, 1, 'ink0'); R(x + 2, y + 1, 1, 2, 'ink0'); R(x, y + 2, 2, 1, 'ink0'); R(x + 1, y + 1, 1, 1, 'ink0'); continue; }
    if (f === 'ko') { if (bg) R(x, y, 3, 3, bg); R(x, y, 1, 1, 'ink0'); R(x + 2, y, 1, 1, 'ink0'); R(x + 1, y + 1, 1, 1, 'ink0'); R(x, y + 2, 1, 1, 'ink0'); R(x + 2, y + 2, 1, 1, 'ink0'); continue; }
    if (f === 'hurt') { if (bg) R(x, y, 3, 3, bg); R(x, y, 1, 1, 'ink0'); R(x + 1, y + 1, 1, 1, 'ink0'); R(x + 2, y + 2, 1, 1, 'ink0'); R(x + 2, y, 1, 1, 'ink0'); R(x, y + 2, 1, 1, 'ink0'); continue; }
    if (f === 'happy') { if (bg) R(x, y, 3, 3, bg); R(x, y + 1, 1, 1, 'ink0'); R(x + 1, y, 1, 1, 'ink0'); R(x + 2, y + 1, 1, 1, 'ink0'); continue; }
    if (bg) R(x, y, 3, 3, bg);
    if (t % 3.4 < 0.14) { R(x, y + 1, 3, 1, 'ink0'); continue; }
    if (f === 'yell') { R(x + 1, y, 2, 2, pu); R(x, y - 1 < hy ? y : y - 1, 3, 1, 'ink0'); continue; }
    if (e.p === 'l') { R(x, y, 1, 2, pu); R(x + 1, y + 1, 1, 1, pu); } else { R(x + 2, y, 1, 2, pu); R(x + 1, y + 1, 1, 1, pu); }
  }
  const mo = H.mouth;
  if (mo) {
    const x = hx + mo.x, y = hy + mo.y;
    if (f === 'yell' || f === 'hurt') { R(x, y, mo.w, 2, 'ink0'); R(x + 1, y + 1, Math.max(1, mo.w - 2), 1, 'red3'); }
    else if (f === 'happy') { R(x, y, mo.w, 1, 'ink0'); R(x - 1 < hx ? x : x - 1, y - 1, 1, 1, 'ink0'); R(x + mo.w, y - 1, 1, 1, 'ink0'); }
    else if (f === 'ko') { R(x, y, mo.w - 1, 1, 'ink0'); R(x + 1, y + 1, 1, 1, 'red3'); }
  }
}
