// Signature props + hats for the pixel shoppers. Each takes (P, G): P = pen from human.js, G = rig state (G.F front hand, G.B back hand).
import { sh } from './human.js';

const R = Math.round;
const ext = (G) => (G.k > 0 ? R(4 * G.k * G.u) : 0); // forward thrust on strike

export const cart = (P, G) => { const x = G.F.x + ext(G), y = G.F.y;
  P.line([[x, y], [x + 3, y - 2]], 2, 'steel4');
  P.box(x + 2, y - 9, 17, 9, 'steel4'); P.r(x + 3, y - 8, 15, 1, 'steel5');
  for (let i = 0; i < 4; i++) P.r(x + 5 + i * 4, y - 7, 1, 7, 'steel2');
  P.r(x + 3, y - 3, 15, 1, 'steel2'); P.r(x + 4, y - 7, 3, 3, 'red3'); P.r(x + 10, y - 7, 3, 3, 'yellow3');
  P.r(x + 4, y + 1, 1, 4, K1); P.r(x + 17, y + 1, 1, 4, K1); P.r(x + 3, y + 5, 3, 2, 'ink1'); P.r(x + 16, y + 5, 3, 2, 'ink1'); };
const K1 = 'ink0';
export const cartDrop = (P, G) => { const u = G.u; P.box(R(8 * u), -9, 16, 9, 'steel4'); P.r(R(8 * u) + 1, -8, 14, 1, 'steel5'); P.r(R(8 * u) + 4, -6, 3, 3, 'red3'); P.r(R(8 * u) + 3, 1, 3, 2, 'ink1'); P.r(R(8 * u) + 17, -12, 1, 1, 'steel5'); };

export const sampleTray = (P, G) => { const x = G.F.x + 4, y = G.F.y - 2 - ext(G) / 2;
  P.box(x - 7, y, 16, 3, 'steel4'); P.r(x - 6, y, 14, 1, 'steel5');
  for (let i = 0; i < 4; i++) { P.r(x - 6 + i * 4, y - 3, 3, 3, i % 2 ? 'orange4' : 'yellow3'); P.r(x - 5 + i * 4, y - 5, 1, 2, 'brown3'); } };

export const couponFan = (P, G) => { const x = G.F.x + 1, y = G.F.y;
  for (let i = -2; i <= 2; i++) { P.line([[x, y], [x + 2 + i * 2, y - 8 + Math.abs(i)]], 2, i % 2 ? 'white5' : 'pink4'); }
  P.r(x + 1, y - 7, 6, 1, 'red3'); P.r(x - 1, y - 5, 5, 1, 'green3'); };

export const bulkPack = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y; const h = R(10 * G.u);
  P.box(x - 4, y - h + 4, 16, h, 'tan3'); P.r(x - 3, y - h + 5, 14, 2, 'tan5'); P.r(x - 1, y - h + 9, 10, 4, 'white5'); P.r(x + 1, y - h + 10, 6, 1, 'red3'); P.r(x + 2, y - h + 12, 4, 1, 'red3'); P.r(x - 4, y - h + 3, 16, 1, 'tan2');
  P.box(x - 3, y - h - 5, 12, 6, 'tan4'); P.r(x - 2, y - h - 4, 10, 1, 'white4'); };

export const rxSlip = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y;
  P.box(x - 1, y - 8, 8, 10, 'white5'); P.r(x, y - 7, 6, 1, 'red3'); P.r(x, y - 5, 5, 1, 'ink4'); P.r(x, y - 3, 5, 1, 'ink4'); P.r(x, y - 1, 3, 1, 'ink4'); P.r(x + 4, y - 2, 2, 2, 'red3'); };

export const tissueBox = (P, G) => { const x = G.F.x + 1, y = G.F.y;
  P.box(x - 2, y - 5, 10, 7, 'blue3'); P.r(x - 1, y - 4, 8, 1, 'blue5'); P.r(x + 1, y - 8, 4, 3, 'white5'); P.r(x + 2, y - 10, 2, 2, 'white4'); P.r(x, y - 1, 6, 1, 'blue1'); };
export const germs = (P, G) => { const f = Math.floor(G.t * 4) % 2, x0 = G.x0 + G.hw + 3, y0 = G.y0 + 2;
  for (const [dx, dy] of [[2 + f, 0], [6 - f, 4], [3, 8 + f], [9, -2 + f]]) { P.r(x0 + dx, y0 + dy, 2, 2, 'green4'); P.r(x0 + dx, y0 + dy, 1, 1, 'green5'); } };

export const crutch = (P, G) => { const x = G.F.x + 2 + ext(G), y = G.F.y;
  P.line([[x + 6, y + (G.u > 1 ? 9 : 8)], [x, y - 6]], 2, 'tan4'); P.r(x - 3, y - 9, 7, 3, 'tan3'); P.r(x - 3, y - 9, 7, 1, 'tan5'); P.r(x + 5, y + 8, 3, 2, 'ink1'); };

export const lugWrench = (P, G) => { const x = G.F.x, y = G.F.y, k = G.k, up = k < 0 ? -1 : 0;
  if (k > 0.5) { P.line([[x - 1, y], [x + 14, y - 3]], 2, 'steel4'); P.box(x + 14, y - 6, 6, 8, 'steel3'); P.r(x + 16, y - 4, 2, 4, 'ink2'); }
  else { P.line([[x, y + up], [x + 9, y + 7]], 2, 'steel4'); P.box(x + 8, y + 5, 7, 6, 'steel3'); P.r(x + 10, y + 6, 3, 4, 'ink2'); } };

export const flourSack = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y, f = k0(G);
  P.box(x - 3, y - 10, 12, 14, 'white5'); P.r(x - 2, y - 9, 10, 1, 'white3'); P.r(x - 3, y - 11, 12, 2, 'white4'); P.r(x - 1, y - 6, 8, 4, 'red3'); P.r(x + 1, y - 5, 4, 1, 'white5');
  if (f) { P.r(x + 10, y - 8, 2, 2, 'white5'); P.r(x + 13, y - 11, 2, 2, 'white4'); P.r(x + 14, y - 6, 1, 1, 'white5'); } };
const k0 = (G) => G.k > 0.5;

export const wreath = (P, G) => { const x = G.F.x + 6 + ext(G), y = G.F.y - 2;
  P.ring(x, y, 7, 4, 'green3'); P.r(x - 6, y + 4, 2, 2, 'red3'); P.r(x + 4, y - 6, 2, 2, 'red3'); P.r(x - 1, y - 8, 3, 2, 'red4'); P.r(x + 6, y + 1, 2, 2, 'yellow4'); };

export const lunchBox = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y;
  P.box(x - 3, y - 6, 14, 9, 'red3'); P.r(x - 2, y - 5, 12, 1, 'red5'); P.r(x + 1, y - 9, 6, 2, 'ink2'); P.r(x + 1, y - 8, 1, 2, 'ink1'); P.r(x + 5, y - 8, 1, 2, 'ink1'); P.r(x + 5, y - 3, 4, 3, 'yellow4'); P.r(x - 2, y + 1, 12, 1, 'red1'); };

export const blender = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y;
  P.box(x - 3, y - 2, 11, 6, 'ink3'); P.r(x - 2, y - 1, 9, 1, 'ink5'); P.r(x + 3, y, 2, 2, 'red4');
  P.box(x - 2, y - 14, 9, 12, 'white4'); P.r(x - 1, y - 13, 1, 10, 'white5'); P.r(x, y - 6, 7, 4, G.k > 0.5 ? 'red4' : 'orange4'); P.r(x - 3, y - 16, 11, 2, 'ink3');
  if (G.k > 0.5) { P.r(x + 9, y - 12, 2, 2, 'red4'); P.r(x + 12, y - 8, 1, 1, 'red3'); } };

export const palletJack = (P, G) => { const x = G.F.x + 1 + ext(G), y = G.F.y;
  P.line([[x, y], [x + 5, y + 7]], 2, 'red3'); P.r(x - 1, y - 9, 3, 9, 'ink2');
  P.box(x + 3, y + 7, 18, 2, 'tan3'); P.r(x + 4, y + 6, 16, 1, 'tan5'); P.r(x + 5, y + 9, 3, 2, 'ink1'); P.r(x + 18, y + 9, 3, 2, 'ink1');
  P.box(x + 7, y - 1, 12, 7, 'tan4'); P.r(x + 8, y, 10, 1, 'tan5'); P.r(x + 11, y + 2, 4, 3, 'white4'); };

// ---- boss props ----
export const stanchion = (P, G) => { const x = G.F.x + 6 + ext(G), y = G.F.y, u = G.u;
  P.line([[x, y + R(4 * u)], [x + 1, y - R(24 * u)]], 3, 'yellow3'); P.disc(x + 1, y - R(26 * u), 3, 'yellow4'); P.r(x - 4, y + R(4 * u), 9, 2, 'yellow2');
  P.line([[x + 1, y - R(22 * u)], [x - 5, y - R(14 * u)], [x - 3, y - R(8 * u)]], 2, 'red3'); };

export const sodaScepter = (P, G) => { const x = G.F.x + 10 + ext(G), y = G.F.y, u = G.u;
  P.blob(x - 5, y - R(20 * u), 11, R(24 * u), 'red3'); P.r(x - 4, y - R(11 * u), 9, R(6 * u), 'white5'); P.r(x - 2, y - R(9 * u), 5, 2, 'red3');
  P.box(x - 6, y - R(22 * u), 13, 3, 'white4'); P.line([[x, y - R(24 * u)], [x + 2, y - R(30 * u)], [x + 5, y - R(32 * u)]], 2, 'white5'); };

export const pileTray = (P, G) => { const x = G.F.x + 5 + ext(G), y = G.F.y - 2, u = G.u;
  P.box(x - 12, y, 26, 3, 'steel4'); P.r(x - 11, y, 24, 1, 'steel5');
  for (let i = 0; i < 6; i++) { const c = i % 2 ? 'orange4' : 'yellow3', yy = y - 3 - (i % 3 === 1 ? 5 : 0); P.r(x - 10 + i * 4, yy, 3, 3, c); P.r(x - 9 + i * 4, yy - 2, 1, 2, 'brown3'); if (i % 3 === 1) { P.r(x - 10 + i * 4, y - 3, 3, 3, 'red3'); } } };

export const receiptWhip = (P, G) => { const x = G.F.x + 2, y = G.F.y, k = G.k, n = 11;
  const seg = (i) => { const u = i / n; return k > 0.3 ? [x + 6 + i * 4, y - 1 + R(Math.sin(u * 5 + G.t * 6) * 2)] : [x + 4 + i * 3, y + 4 + i * 3 - (i > 6 ? (i - 6) * 3 : 0)]; };
  for (let i = 0; i < n; i++) { const [a, b] = seg(i); P.r(a - 1, b - 1, 4, 4, 'ink0'); }
  for (let i = 0; i < n; i++) { const [a, b] = seg(i); P.r(a, b, 2, 2, i % 3 === 2 ? 'ink4' : 'white5'); } };

export const lunchBags = (P, G) => { const x = G.F.x + 2 + ext(G), y = G.F.y, u = G.u;
  P.box(x - 2, y - R(10 * u), 11, R(13 * u), 'tan4'); P.r(x - 2, y - R(10 * u), 11, 2, 'tan5'); P.r(x + 3, y - R(5 * u), 4, 4, 'red3'); P.r(x - 1, y - R(12 * u), 9, 2, 'tan3');
  P.box(x + 8, y - R(5 * u), 9, R(10 * u), 'tan3'); P.r(x + 11, y - 1, 4, 3, 'blue4'); };

// ---- hats (draw on top of head via G.x0,y0,hw) ----
export const capTop = (c) => (P, G) => { const { x0, y0, hw } = G; P.r(x0 - 1, y0 - 1, hw + 1, 4, c); P.r(x0, y0 - 2, hw - 2, 1, c); P.r(x0 + 2, y0 - 1, 3, 1, sh(c, 1)); P.r(x0 + hw - 2, y0 + 2, 5, 1, sh(c, -1)); P.r(x0 + hw - 2, y0 + 1, 4, 1, c); };
export const hardHat = (P, G) => { const { x0, y0, hw } = G; P.blob(x0 - 1, y0 - 3, hw + 1, 5, 'yellow3'); P.r(x0 + 2, y0 - 3, 4, 1, 'yellow5'); P.r(x0 + hw - 4, y0 + 2, 6, 1, 'yellow2'); P.r(x0 + 4, y0 - 4, 3, 1, 'yellow3'); P.r(x0 + 4, y0 - 5, 3, 1, 'yellow4'); };
export const beanie = (c, pom) => (P, G) => { const { x0, y0, hw } = G; P.blob(x0 - 1, y0 - 3, hw + 1, 5, c); P.r(x0 - 1, y0 + 1, hw + 1, 1, pom); P.r(x0 + 2, y0 - 3, 4, 1, sh(c, 1)); P.disc(x0 + 2, y0 - 5, 1, pom); };
export const bakerHat = (P, G) => { const { x0, y0, hw } = G; P.blob(x0, y0 - 5, hw - 1, 5, 'white5'); P.r(x0 + 1, y0 - 4, 2, 3, 'white3'); P.r(x0 + 1, y0, hw - 2, 1, 'white3'); };
export const hotdogCrown = (P, G) => { const { x0, y0, hw } = G; P.box(x0, y0 - 4, hw, 4, 'orange4');
  for (let i = 0; i < 4; i++) { const x = x0 + 1 + i * Math.floor((hw - 2) / 3.2), h = i % 3 === 0 ? 4 : 6; P.r(x, y0 - 4 - h, 3, h, 'yellow3'); P.r(x, y0 - 4 - h, 1, 1, 'yellow5'); }
  P.r(x0 + 1, y0 - 3, hw - 2, 1, 'red3'); P.r(x0 + 2, y0 - 2, hw - 4, 1, 'yellow4'); };
export const supremeHat = (P, G) => { const { x0, y0, hw } = G; P.blob(x0 - 2, y0 - 6, hw + 3, 7, 'white5'); for (let i = 0; i < 4; i++) { P.r(x0 + 1 + i * 4, y0 - 11, 1, 5, 'brown3'); P.r(x0 + i * 4, y0 - 13, 3, 3, i % 2 ? 'red3' : 'red4'); } };
export const candleHat = (P, G) => { const { x0, y0, hw } = G, f = Math.floor(G.t * 4) % 2; P.box(x0 - 1, y0 - 3, hw + 2, 3, 'white5');
  for (let i = 0; i < 3; i++) { const x = x0 + 1 + i * Math.floor(hw / 3); P.r(x, y0 - 9, 2, 6, ['red3', 'yellow3', 'blue4'][i]); P.r(x, y0 - 11 - (i + f) % 2, 2, 2, 'orange4'); } };
export const bandit = (P, G) => { const { x0, y0, hw, hh } = G; P.r(x0, y0 + Math.round(hh * 0.28), hw, 3, K1); P.r(x0 + hw - 6, y0 + Math.round(hh * 0.28) + 1, 2, 1, 'white5'); P.r(x0 + hw - 3, y0 + Math.round(hh * 0.28) + 1, 2, 1, 'white5'); P.r(x0 - 3, y0 + Math.round(hh * 0.28) + 1, 3, 1, K1); P.r(x0 - 4, y0 + Math.round(hh * 0.28) + 2, 2, 2, K1); };
export const slickShades = null;
