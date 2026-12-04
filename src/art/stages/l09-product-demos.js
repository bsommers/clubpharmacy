// L9 Product demos: bright demo booths with banners, TV walls, blender/vacuum demos. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, poly, hangSign, eachTile, wallBase, floorBase, racking, ceilingLights, makeStage } from './_shared-b.js';

const INK = '#1a1c2a', FL = VIEW.floorTop;
const BANNERS = [['#2f7fd8', 'AS SEEN ON TV!'], ['#e0452c', 'FREE SAMPLES'], ['#2fa86a', 'DEMO TODAY'], ['#8a4fd0', 'AMAZING!']];

function booth(ctx, x, s, i, t) {
  const w = 230 * s, h = 150 * s, y = FL - h, [c, label] = BANNERS[((i % 4) + 4) % 4];
  box(ctx, x, FL - 56 * s, w, 56 * s, '#f4f4f8', INK, 3); box(ctx, x, FL - 60 * s, w, 8 * s, c, INK, 2);
  box(ctx, x + 6 * s, y, 6 * s, h - 60 * s, '#777', INK, 2); box(ctx, x + w - 12 * s, y, 6 * s, h - 60 * s, '#777', INK, 2);
  rbox(ctx, x - 6 * s, y - 6 * s, w + 12 * s, 40 * s, 6, c, INK, 3); text(ctx, label, x + w / 2, y + 14 * s, 22 * s, '#fff');
  // demo gadget: blender with swirl
  const bx = x + w / 2, by = FL - 60 * s;
  box(ctx, bx - 22 * s, by - 20 * s, 44 * s, 20 * s, '#333', INK, 2);
  poly(ctx, [bx - 18 * s, by - 20 * s, bx + 18 * s, by - 20 * s, bx + 24 * s, by - 80 * s, bx - 24 * s, by - 80 * s], 'rgba(210,235,250,0.75)', INK, 2);
  const sw = Math.sin(t * 14 + i) * 8 * s; line(ctx, bx - 12 * s + sw, by - 30 * s, bx + 12 * s - sw, by - 70 * s, '#e0452c', 4 * s);
}
function tvWall(ctx, x, s, i, t) {
  const w = 220 * s, h = 120 * s, y = FL - 220 * s;
  box(ctx, x, y, w, h, '#101018', INK, 3);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const hue = Math.floor(hash(i, r * 3 + c) * 360 + t * 30) % 360;
    box(ctx, x + 6 * s + c * (w - 6 * s) / 3, y + 6 * s + r * (h - 6 * s) / 2, (w - 6 * s) / 3 - 6 * s, (h - 6 * s) / 2 - 6 * s, `hsl(${hue},70%,55%)`);
  }
}

export const STAGE = makeStage({
  id: 'l09-product-demos', name: 'product demos', palette: { wall: '#dfe4ee', floor: '#b8bcc6', accent: '#2f7fd8', trim: '#1a1c2a' },
  layers: [
    { s: 0.3, draw(ctx, camX) { ctx.fillStyle = '#cfd6e4'; ctx.fillRect(0, 0, VIEW.w, VIEW.floorTop); racking(ctx, camX, 0.3, { post: '#566', beam: '#e0702c', boxes: ['#b8c4d8', '#9fb0c8', '#d4dcec', '#8fa2c0'], top: 50, y1: 380, levels: 4, period: 240 }); } },
    { s: 0.55, draw(ctx, camX) { ceilingLights(ctx, camX, 0.55, { y: 12, period: 320 }); } },
  ],
  drawBackWall(ctx, camX, view, t) {
    wallBase(ctx, camX, { wall: '#e3e7f1', band: '#9aa6bd', bandH: 40, seam: 'rgba(40,60,100,0.10)', seamEvery: 240 });
    eachTile(camX, BACK_S, 330, 220, (sx, i, s) => {
      const k = ((i % 3) + 3) % 3;
      if (k === 1) tvWall(ctx, sx, s, i, t); else booth(ctx, sx, s, i, t);
      if (i % 3 === 0) hangSign(ctx, sx + 120 * s, 40, 230, 46, 'PRODUCT DEMOS', '#2f7fd8', '#fff', INK);
    });
  },
  drawFloor(ctx, camX) { floorBase(ctx, camX, { base: '#b4b9c4', alt: '#aab0bc', line: 'rgba(30,40,70,0.22)', xEvery: 180, zRows: 5, checker: true,
    stripes: [{ every: 900, off: 0, w: 22, col: 'rgba(224,69,44,0.55)' }, { every: 900, off: 40, w: 8, col: 'rgba(255,255,255,0.5)' }] }); },
  drawForeground(ctx, camX, view, t) {
    eachTile(camX, 1.2, 1100, 100, (sx, i) => { if (hash(i, 4) < 0.45) return; ctx.globalAlpha = 0.8;
      line(ctx, sx, 0, sx, 55, INK, 3); line(ctx, sx + 90, 0, sx + 90, 55, INK, 3);
      const [c, label] = BANNERS[i & 3 & 3]; rbox(ctx, sx - 10, 55, 110, 46, 6, c, INK, 3); text(ctx, label.split(' ')[0], sx + 45, 78, 18, '#fff'); ctx.globalAlpha = 1; });
  },
});
