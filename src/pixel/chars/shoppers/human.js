// Parametric 16-bit human builder (pixel-shoppers). One rig, many people. Rects only, integer coords, palette names only.
// Design: u = spec.h / 46. Faces right, feet at (0,0), up is -y. Discrete frames: 4-frame walk, 3-frame attacks, 2-frame idle.
import { px, PAL } from '../../pix.js';
import { bipedPose } from '../../../art/biped.js';

const K = 'ink0';
const clampI = (v, a, b) => Math.max(a, Math.min(b, v));
/** shade a palette name like 'blue3' by d steps within its ramp. */
export function sh(c, d = 0) {
  const m = /^([a-zA-Z]+)(\d)$/.exec(c || '');
  if (!m) return c;
  return m[1] + clampI(+m[2] + d, 0, 5);
}
export const ATTACK = new Set(['attack1', 'attack2', 'attack3', 'special', 'throw', 'jumpAttack']);

/** Pen: draws through an optional "spin squeeze" and a "lying on back" 90-degree transform, all pixel exact. */
export function makePen(ctx, { lie = 0, sx = 1, lift = 0 } = {}) {
  const P = {
    ctx,
    r(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
      if (sx !== 1) { const a = Math.round(x * sx), b = Math.round((x + w) * sx); x = Math.min(a, b); w = Math.max(1, Math.abs(b - a)); }
      if (lie) { const nx = y, ny = -(x + w) - lift; y = ny; x = nx; const t = w; w = h; h = t; }
      px(ctx, x, y, w, h, c);
    },
    /** outlined blob with rounded corners and 3-tone shading from colour name c (e.g. 'blue3'). */
    blob(x, y, w, h, c, o = K) {
      P.r(x, y - 1, w, h + 2, o); P.r(x - 1, y, w + 2, h, o);
      P.r(x, y, w, h, c);
      if (h > 2) P.r(x, y + 1, 1, h - 2, sh(c, -1));
      if (w > 2) P.r(x + 1, y + h - 1, w - 2, 1, sh(c, -1));
      if (w > 3) P.r(x + 1, y, w - 2, 1, sh(c, 1));
    },
    /** flat outlined rect (square corners). */
    box(x, y, w, h, c, o = K) { P.r(x - 1, y - 1, w + 2, h + 2, o); P.r(x, y, w, h, c); },
    /** thick line, outlined, shaded. pts = [[x,y],...]; th brush size. */
    line(pts, th, c, o = K) {
      const seg = (fn) => { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let s = 0; s <= n; s++) fn(Math.round(x1 + (x2 - x1) * s / n), Math.round(y1 + (y2 - y1) * s / n)); } };
      const hb = Math.floor(th / 2);
      if (o) seg((x, y) => P.r(x - hb - 1, y - hb - 1, th + 2, th + 2, o));
      seg((x, y) => P.r(x - hb, y - hb, th, th, th > 2 ? sh(c, -1) : c));
      if (th > 2) seg((x, y) => P.r(x - hb + 1, y - hb, th - 1, th - 1, c));
    },
    /** filled circle (scanlines) with outline; r in px. */
    disc(cx, cy, r, c, o = K) {
      const row = (rr, col) => { for (let dy = -rr; dy <= rr; dy++) { const hw = Math.round(Math.sqrt(Math.max(0, rr * rr + rr * 0.5 - dy * dy))); P.r(cx - hw, cy + dy, hw * 2 + 1, 1, col); } };
      if (o) row(r + 1, o);
      row(r, c);
      if (r >= 3) { P.r(cx - r + 1, cy - 1, 1, 3, sh(c, -1)); P.r(cx - 1, cy - r, 3, 1, sh(c, 1)); }
    },
    /** ring: outer radius ro, inner ri, with outlines. */
    ring(cx, cy, ro, ri, c, o = K) {
      for (let dy = -ro - 1; dy <= ro + 1; dy++) for (let dx = -ro - 1; dx <= ro + 1; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= ro + 0.5 && d >= ri - 0.5) P.r(cx + dx, cy + dy, 1, 1, d > ro - 0.8 || dy > 0 && dx < 0 ? sh(c, -1) : c);
        else if (d <= ro + 1.5 && d >= ri - 1.5 && d > ri - 1.5) P.r(cx + dx, cy + dy, 1, 1, o);
      }
    },
  };
  return P;
}

// ---------- quantised pose ----------
function quant(pose, ph, t) {
  let p;
  if (pose === 'walk') { const fr = Math.floor(((t * 1.8) % 1 + 1) % 1 * 4); p = bipedPose('walk', 0, fr / 4 / 1.8); p.bob = fr % 2 ? 0 : 1; p.frame = fr; return p; }
  if (pose === 'idle' || pose === 'enter' || !pose) { p = bipedPose('idle', 0, 0); p.bob = Math.floor(t * 1.2) % 2 ? 1 : 0; return p; }
  let q = ph;
  if (pose === 'attack1' || pose === 'attack2') q = ph < 0.3 ? 0.12 : ph < 0.55 ? 0.4 : 0.85;
  else if (pose === 'attack3') q = ph < 0.35 ? 0.15 : ph < 0.6 ? 0.45 : 0.85;
  else if (pose === 'throw') q = ph < 0.4 ? 0.2 : ph < 0.6 ? 0.5 : 0.9;
  else if (pose === 'hurt') q = ph < 0.5 ? 0 : 0.5;
  else if (pose === 'getup') q = ph < 0.5 ? 0.25 : 0.75;
  else if (pose === 'special') q = Math.floor(ph * 8) / 8;
  else if (pose === 'taunt') { p = bipedPose('taunt', 0, Math.floor(t * 4) % 2 ? 0.1 : 0.35); p.bob = Math.floor(t * 4) % 2; return p; }
  else if (pose === 'calm') { p = bipedPose('calm', 0, 0); p.bob = Math.floor(t * 2) % 2; return p; }
  p = bipedPose(pose, q, t);
  p.bob = p.bob > 0 ? Math.round(p.bob * 0.3) : 0;
  return p;
}
export function strikeK(pose, ph) {
  if (pose === 'attack1' || pose === 'attack2') return ph < 0.3 ? -0.5 : ph < 0.55 ? 1 : 0.35;
  if (pose === 'attack3') return ph < 0.35 ? -1 : ph < 0.6 ? 1 : 0.3;
  if (pose === 'throw') return ph < 0.4 ? -1 : ph < 0.6 ? 1 : 0.4;
  return 0;
}

// ---------- face & hair ----------
function face(P, G) {
  const { sp, x0, y0, hw, hh, mood, u } = G;
  const ey = y0 + Math.round(hh * 0.42), e2 = x0 + hw - 3, e1 = e2 - Math.round(3 + u), big = u >= 1.3;
  const eye = (x) => {
    if (mood === 'out') { P.r(x, ey, 1, 1, K); P.r(x + 1, ey + 1, 1, 1, K); P.r(x + 1, ey, 1, 1, K); P.r(x, ey + 1, 1, 1, K); return; }
    if (mood === 'happy') { P.r(x, ey + 1, 1, 1, K); P.r(x + 1, ey, 1, 1, K); P.r(x + 2, ey + 1, 1, 1, K); return; }
    const tall = big || mood === 'ouch' ? 3 : 2;
    const ew = Math.max(1, Math.round(u * 0.9));
    P.r(x - ew, ey, ew, tall, 'white5'); P.r(x, ey, ew, tall, K);
    if (sp.sleepy) P.r(x - 1, ey, 2, 1, sh(G.skin, -1));
  };
  eye(e1); eye(e2);
  if (sp.glasses) { for (const x of [e1, e2]) { P.r(x - 3, ey - 2, 5, 1, K); P.r(x - 3, ey + 3, 5, 1, K); P.r(x - 3, ey - 2, 1, 6, K); P.r(x + 1, ey - 2, 1, 6, K); P.r(x - 2, ey - 1, 3, 4, 'white3'); P.r(x - 1, ey, 1, 2, K); } P.r(e1 + 1, ey, 2, 1, K); }
  if (sp.shades) { P.r(e1 - 3, ey - 1, e2 - e1 + 7, 3, K); P.r(e1 - 2, ey - 1, 2, 1, 'steel3'); P.r(e2 - 2, ey - 1, 2, 1, 'steel3'); }
  if (sp.eyeBags) { P.r(e1 - 1, ey + 3, 2, 1, sh(G.skin, -2)); P.r(e2 - 1, ey + 3, 2, 1, sh(G.skin, -2)); }
  if (!sp.glasses && !sp.shades && mood !== 'out' && mood !== 'happy') {
    const hc = sp.brow || sh(G.hairC, -1), a = mood === 'angry' || mood === 'shout' ? 1 : mood === 'sick' || mood === 'worried' ? -1 : mood === 'smug' ? 0 : 0;
    if (a > 0) { P.r(e1 - 1, ey - 2, 2, 1, hc); P.r(e1 + 1, ey - 1, 1, 1, hc); P.r(e2 + 1, ey - 2, 1, 1, hc); P.r(e2 - 1, ey - 1, 2, 1, hc); P.r(e2, ey - 2, 1, 1, hc); }
    else if (a < 0) { P.r(e1 - 1, ey - 1, 1, 1, hc); P.r(e1, ey - 2, 2, 1, hc); P.r(e2 - 1, ey - 2, 2, 1, hc); P.r(e2 + 1, ey - 1, 1, 1, hc); }
    else P.r(e1 - 1, ey - 2, 3, 1, hc), P.r(e2 - 1, ey - 2, 3, 1, hc);
  }
  // nose (sticks out of the right edge)
  const ny = ey + Math.round(2 + u * 0.5);
  P.r(x0 + hw, ny, 1, 2, K); P.r(x0 + hw - 1, ny, 1, 2, sp.noseC || sh(G.skin, -1));
  // mouth
  const my = y0 + hh - 3, mx = x0 + hw - Math.round(5 + u), mw = Math.round(3 + u * 0.6);
  if (mood === 'happy') { P.r(mx, my, 1, 1, K); P.r(mx + 1, my + 1, mw - 2, 1, K); P.r(mx + mw - 1, my, 1, 1, K); }
  else if (mood === 'shout' || mood === 'angry' && sp.teeth !== false && G.k > 0.3) { P.r(mx, my - 1, mw, 3, K); P.r(mx, my - 1, mw, 1, 'white5'); P.r(mx + 1, my + 1, mw - 2, 1, 'red2'); }
  else if (mood === 'ouch') { P.r(mx + 1, my - 1, 2, 3, K); P.r(mx + 1, my, 1, 1, 'red2'); }
  else if (mood === 'out') P.r(mx, my, mw, 1, K);
  else if (mood === 'sick' || mood === 'worried') { P.r(mx, my + 1, 1, 1, K); P.r(mx + 1, my, mw - 2, 1, K); P.r(mx + mw - 1, my + 1, 1, 1, K); }
  else if (mood === 'smug') { P.r(mx, my + 1, mw - 1, 1, K); P.r(mx + mw - 1, my, 1, 1, K); if (sp.teeth) P.r(mx + 1, my, mw - 2, 1, 'white5'); }
  else { P.r(mx, my, mw, u >= 1.4 ? 2 : 1, K); if (mood === 'angry') P.r(mx + 1, my - 1, mw - 2, 1, 'white4'); }
  if (sp.cheeks) P.r(x0 + hw - 3, my - 2, 2, 1, 'pink3');
  if (sp.blush) P.r(x0 + hw - 4, my - 2, 2, 1, 'pink3');
  if (sp.stache) P.r(x0 + hw - Math.round(4 + u), my - 2, Math.round(4 + u), 2, sp.stache);
  if (sp.beard) { P.r(x0 + 2, my - 1, hw - 2, hh - (my - y0) + 1, sp.beard); P.r(mx, my, mw, 1, K); if (mood === 'shout') P.r(mx, my - 1, mw, 2, K); }
}

function hair(P, G, back) {
  const { sp, x0, y0, hw, hh, hairC: c, u } = G, st = sp.hair || 'short', d = sh(c, -1), l = sh(c, 1), t3 = Math.max(2, Math.round(2 * u));
  if (st === 'bald') { if (!back && sp.hairSides) { P.r(x0 - 1, y0 + hh * 0.3, 2, hh * 0.35, d); } return; }
  if (back) {
    if (st === 'long') P.blob(x0 - 2, y0 + 1, 4, Math.round(hh + 4 * u), c);
    else if (st === 'curly') { for (const [dx, dy] of [[-2, 0], [hw * 0.2, -2], [hw * 0.55, -2], [-2, hh * 0.5]]) P.blob(x0 + dx, y0 + dy, 4 + Math.round(u), 4 + Math.round(u), c); }
    else if (st === 'bun') P.blob(x0 - 2, y0 - 2, 4, 4, c);
    else if (st === 'wild') { for (const [dx, dy, w] of [[-3, 1, 3], [hw * 0.1, -3, 3], [hw * 0.5, -4, 3], [hw - 2, -2, 3], [-3, hh * 0.5, 3]]) P.blob(x0 + dx, y0 + dy, w, w, c); }
    return;
  }
  if (st === 'curly') { P.r(x0, y0, hw - 1, 2, c); P.r(x0 + 1, y0, 2, 1, l); return; }
  if (st === 'wild') { P.r(x0, y0, hw - 1, 3, c); P.r(x0 + 2, y0, 2, 1, l); P.r(x0, y0 + 3, 2, 3, d); return; }
  const slick = st === 'slick';
  P.r(x0, y0, hw - (slick ? 0 : 1), t3, c); P.r(x0, y0 + t3, 2, Math.round(hh * 0.45), d); // top + back sideburn
  P.r(x0 + 2, y0, Math.max(2, hw - 6), 1, l);
  if (!slick) { P.r(x0 + hw - 4, y0 + t3, 3, 1, c); }
  if (st === 'tuft') { P.r(x0 + hw - 5, y0 - 2, 2, 2, c); P.r(x0 + hw - 4, y0 - 3, 1, 1, c); P.r(x0 + hw - 3, y0 - 2, 1, 1, c); }
  if (st === 'bun') P.r(x0 + 1, y0, hw - 2, 2, c);
}

/** Draw a human. a = {pose, phase, t, face...}; sp = spec from specs.js (colours are palette names like 'blue3'). */
export function drawPHuman(ctx, a, sp) {
  const pose = a.pose || 'idle', ph = a.phase || 0, t = a.t || 0, p = quant(pose, ph, t);
  const u = sp.h / 46, w = sp.w || 1, calm = pose === 'calm', k = strikeK(pose, ph);
  const mood = calm ? 'happy' : pose === 'hurt' || pose === 'getup' ? 'ouch' : (pose === 'down' || pose === 'ko') ? 'out'
    : ATTACK.has(pose) && (pose === 'special' || k > 0.3) ? 'shout' : pose === 'taunt' ? 'smug' : sp.mood || 'angry';
  const skin = sp.sick ? 'green4' : sp.skin, shirt = sp.shirt, pants = sp.pants, shoe = sp.shoe || 'grey2', hairC = sp.hairC || 'brown2';
  const sx = p.spin ? Math.max(0.3, Math.abs(Math.cos(p.spin))) : 1;
  const R = Math.round, lie = p.lie > 0.5 ? 1 : 0;
  const P = makePen(ctx, { lie, sx, lift: lie ? R(5 * u * w) : 0 });
  const legL = R(10 * u), armU = R(7.5 * u * (sp.arm || 1)), armL = R(7 * u * (sp.arm || 1));
  const bob = p.bob || 0, hipY = -2 * legL - bob + (p.lie > 0 && !lie ? 3 : 0), shY = hipY - R(12 * u * (sp.torsoH || 1));
  const lean = R(p.lean * 10 * u), tw = R(11 * u * w), belly = R((sp.belly || 0) * 3 * u);
  const G = { sp, p, u, w, k, mood, skin, shirt, pants, hairC, pose, ph, t, P, hipY, shY, lean, tw, belly, legL, lie };
  if (sp.back) sp.back(P, G);
  // legs
  const leg = (ang, dx, tone) => {
    const hx0 = dx, k1x = hx0 + R(Math.sin(ang[0]) * legL), k1y = hipY + R(Math.cos(ang[0]) * legL);
    const fx = k1x + R(Math.sin(ang[0] + ang[1]) * legL), fy = k1y + R(Math.cos(ang[0] + ang[1]) * legL);
    const pc = sh(pants, tone), th = Math.max(3, R(4 * u * Math.min(w, 1.3)));
    const fyy = Math.min(fy, -1);
    P.line([[hx0, hipY], [k1x, k1y], [fx, fyy]], th, pc);
    if (sp.cast && dx > 0) { P.r(k1x - 2, k1y - 3, th + 2, legL - 1, 'white4'); P.r(k1x - 2, k1y - 3, th + 2, 1, 'white5'); }
    P.blob(fx - 1, fyy - 1, R(5 * u) + 1, Math.max(2, R(2 * u)), sh(shoe, tone));
  };
  leg(p.legB, -R(2.2 * u * w), -1);
  leg(p.legF, R(2.2 * u * w), 0);
  // upper body
  const arm = (ar, dx, tone) => {
    const sxx = dx + lean, e = [sxx + R(Math.sin(ar[0]) * armU), shY + 1 + R(Math.cos(ar[0]) * armU)];
    const h = [e[0] + R(Math.sin(ar[0] + ar[1]) * armL), e[1] + R(Math.cos(ar[0] + ar[1]) * armL)];
    const th = Math.max(3, R(3.2 * u * Math.min(w, 1.2))), sc = sp.sleeve === 'long' ? sh(shirt, tone) : sh(skin, tone);
    P.line([[sxx, shY + 1], e], th, sh(shirt, tone));
    P.line([e, h], th - 0, sc);
    P.r(h[0] - 1, h[1] - 1, th, th, sh(skin, tone));
    return { x: h[0], y: h[1], ex: e[0], ey: e[1] };
  };
  G.B = arm(p.armB, -R(3 * u * w), -1);
  const tTop = shY - 1, tBot = hipY + 2, th2 = tBot - tTop, tx = -R(tw / 2) + lean * 0, tl = tx + R(lean * 0.5);
  P.blob(tl, tTop, tw + belly, th2, shirt);
  P.r(tl, tBot - 2, tw + belly, 1, sh(pants, 0)); // belt/waist line
  if (sp.stripe) P.r(tl + 1, tTop + R(th2 * 0.4), tw + belly - 2, 2, sp.stripe);
  G.tl = tl; G.tr = tl + tw + belly; G.tTop = tTop; G.tBot = tBot;
  if (sp.body) sp.body(P, G);
  if (sp.patient && calm) { P.blob(tl + tw - 3, tTop + 2, R(8 * u), R(9 * u), 'white5'); P.r(tl + tw - 3, tTop + 2, R(8 * u), 2, 'red3'); P.r(tl + tw + R(u), tTop + 5, 2, R(5 * u), 'red3'); }
  // head
  const hw = R(11 * u * (sp.headW || 1)), hh = R(10 * u), hxs = R(1.5 * u) + lean + R(p.head * 6 * (a.pose === 'hurt' ? 1 : 0));
  const x0 = hxs - R(hw / 2) + R(u), y0 = shY - hh + R(2 * u);
  Object.assign(G, { x0, y0, hw, hh });
  P.r(x0 + R(hw * 0.3), y0 + hh - 1, R(4 * u), R(3 * u), sh(skin, -1)); // neck
  hair(P, G, true);
  P.blob(x0, y0, hw, hh, skin);
  P.r(x0 + 1, y0 + 2, 1, hh - 4, sh(skin, -1));
  P.r(x0 + hw - 3, y0 + 1, 2, 1, sh(skin, 1));
  face(P, G); hair(P, G, false);
  if (sp.top) sp.top(P, G);
  if (calm) { const hy = y0 - 6 - (Math.floor(t * 2) % 2), hx = x0 + hw; for (const [dx, dy, ww] of [[0, 0, 2], [3, 0, 2], [-1, 1, 6], [0, 2, 4], [1, 3, 2]]) P.r(hx + dx, hy + dy, ww, 1, 'red3'); P.r(hx + 1, hy, 1, 1, 'pink5'); }
  if (sp.sweat && !calm && !lie) { const sy = Math.floor(t * 3) % 3; P.r(x0 - 2, y0 + sy, 1, 2, 'blue5'); P.r(x0 - 3, y0 + sy + 1, 1, 1, 'blue4'); }
  G.F = arm(p.armF, R(3 * u * w), 0);
  if (sp.front) sp.front(P, G);
  if (sp.prop && !lie && !(sp.patient && calm)) sp.prop(P, G);
  if (lie && sp.drop) sp.drop(makePen(ctx, {}), G);
}
