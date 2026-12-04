// L13 Loading docks: dock doors, trailers, forklift lanes, Pete's hijacked truck MAMS RX EXPRESS at the end. (art-stages-b)
import { VIEW, BACK_S, hash, box, rbox, circ, line, text, poly, hangSign, eachTile, wallBase, floorBase, racking, makeStage, screenXAt, project } from './_shared-b.js';

const INK = '#16181e', FL = VIEW.floorTop;

function dockDoor(ctx, x, s, i, t) {
  const w = 150 * s, h = 170 * s, y = FL - h, open = hash(i, 1) < 0.6;
  box(ctx, x - 10 * s, y - 14 * s, w + 20 * s, h + 14 * s, '#d8b020', INK, 3);          // yellow frame
  box(ctx, x, y, w, h, open ? '#242a38' : '#8a909c', INK, 3);
  if (open) { // trailer interior with boxes + daylight
    box(ctx, x + 6 * s, y + 6 * s, w - 12 * s, h - 6 * s, '#3a4256', null); for (let k = 0; k < 3; k++) box(ctx, x + 14 * s + k * 40 * s, FL - 40 * s - (k & 1) * 24 * s, 34 * s, 40 * s + (k & 1) * 24 * s, '#b58a5a', INK, 2);
    box(ctx, x, y, w, 36 * s, '#8a909c', INK, 3); for (let r = 1; r < 3; r++) line(ctx, x, y + r * 12 * s, x + w, y + r * 12 * s, INK, 1.5);
  } else for (let r = 1; r < 8; r++) line(ctx, x, y + r * h / 8, x + w, y + r * h / 8, INK, 1.5);
  box(ctx, x - 6 * s, FL - 26 * s, 12 * s, 26 * s, '#222', null); box(ctx, x + w - 6 * s, FL - 26 * s, 12 * s, 26 * s, '#222', null); // bumpers
  const lc = (Math.floor(t * 1.5) + i) & 1 ? '#3f3' : '#161'; circ(ctx, x + w / 2, y - 26 * s, 6 * s, lc, INK, 2);
  text(ctx, `DOCK ${((i % 20) + 20) % 20 + 1}`, x + w / 2, y - 44 * s, 15 * s, '#f6e27a');
}
function trailer(ctx, x, s, i) { // trailer nose visible between doors
  box(ctx, x, FL - 120 * s, 120 * s, 120 * s, '#e0e4ea', INK, 3); for (let r = 1; r < 6; r++) line(ctx, x, FL - 120 * s + r * 20 * s, x + 120 * s, FL - 120 * s + r * 20 * s, 'rgba(0,0,0,0.12)', 1.5);
}
/** Pete's hijacked truck, front faces left (screen), parked at the end of the level. */
function truck(ctx, x, y0, s, t) {
  const w = 520 * s, h = 210 * s, y = y0 - h;
  box(ctx, x + 150 * s, y, w - 150 * s, h, '#f0f2f6', INK, 4);                          // box trailer
  box(ctx, x + 150 * s, y + h * 0.62, w - 150 * s, h * 0.1, '#c8102e', null);
  text(ctx, 'MAMS RX EXPRESS', x + 150 * s + (w - 150 * s) / 2, y + h * 0.36, 34 * s, '#c8102e');
  text(ctx, '+ NO REFUNDS +', x + 150 * s + (w - 150 * s) / 2, y + h * 0.52, 16 * s, '#16181e');
  rbox(ctx, x, y + 60 * s, 160 * s, h - 60 * s, 10, '#c8102e', INK, 4);                // cab
  poly(ctx, [x + 14 * s, y + 70 * s, x + 110 * s, y + 70 * s, x + 130 * s, y + 130 * s, x + 14 * s, y + 130 * s], '#9fd0ea', INK, 3); // windshield
  box(ctx, x - 10 * s, y + h - 40 * s, 24 * s, 28 * s, '#bbb', INK, 3);                // bumper
  circ(ctx, x + 22 * s, y + h - 76 * s, 8 * s, (Math.floor(t * 3) & 1) ? '#fff2a0' : '#ddd', INK, 2);
  poly(ctx, [x + 60 * s, y + 140 * s, x + 150 * s, y + 140 * s, x + 150 * s, y + 160 * s, x + 60 * s, y + 160 * s], '#8a1020', INK, 2);
  for (const wx of [60, 240, 330, 440]) { circ(ctx, x + wx * s, y0 - 6 * s, 34 * s, '#1a1a1a', INK, 3); circ(ctx, x + wx * s, y0 - 6 * s, 14 * s, '#aab', INK, 2); }
  circ(ctx, x + 150 * s, y - 8 * s, 4 * s, '#f93', null);
}

export const STAGE = makeStage({
  id: 'l13-loading-docks', name: 'loading docks', palette: { wall: '#9aa0ac', floor: '#7c808a', accent: '#d8b020', trim: '#16181e' },
  layers: [
    { s: 0.3, draw(ctx, camX) { ctx.fillStyle = '#8a909c'; ctx.fillRect(0, 0, VIEW.w, FL); racking(ctx, camX, 0.3, { post: '#d8b020', beam: '#e0702c', boxes: ['#b58a5a', '#a3784a', '#c49a6a', '#8c6a42'], top: 40, y1: 380, levels: 4, period: 250 }); } },
  ],
  drawBackWall(ctx, camX, view, t, length = 6000) {
    wallBase(ctx, camX, { wall: '#a2a8b4', band: '#6c727e', bandH: 60, seam: 'rgba(0,0,0,0.10)', seamEvery: 150 });
    ctx.fillStyle = '#d8b020'; ctx.fillRect(0, FL - 62, VIEW.w, 6); // hazard rail
    eachTile(camX, BACK_S, 300, 200, (sx, i, s, wx) => {
      if (wx > length - 760) return; // leave room for the truck at the end
      if (((i % 3) + 3) % 3 === 2) trailer(ctx, sx + 20 * s, s, i); else dockDoor(ctx, sx + 40 * s, s, i, t);
    });
    eachTile(camX, BACK_S, 1500, 200, (sx, i, s) => hangSign(ctx, sx + 120 * s, 50, 240, 42, 'RECEIVING', '#d8b020', '#16181e', INK));
    // end of level: hijacked truck backing out of an open bay
    const tx = screenXAt(length - 640, camX, BACK_S);
    if (tx > -600 && tx < VIEW.w + 100) truck(ctx, tx, FL - 24, BACK_S * 1.15, t);
  },
  drawFloor(ctx, camX) {
    floorBase(ctx, camX, { base: '#7c808a', alt: '#757985', line: 'rgba(0,0,0,0.20)', xEvery: 200, zRows: 4, checker: false,
      stripes: [{ every: 1000, off: 0, w: 26, col: 'rgba(216,176,32,0.8)' }, { every: 1000, off: 60, w: 6, col: 'rgba(255,255,255,0.7)' }] });
    // forklift lane: yellow dashed centre line running along x
    ctx.strokeStyle = 'rgba(216,176,32,0.8)'; ctx.lineWidth = 5; ctx.setLineDash([36, 26]); ctx.beginPath();
    const a = project(0, 0, 150, 0), y = VIEW.floorTop + (VIEW.floorBottom - VIEW.floorTop) * 0.5; ctx.moveTo(0, y); ctx.lineTo(VIEW.w, y); ctx.stroke(); ctx.setLineDash([]); void a;
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, VIEW.floorBottom - 16, VIEW.w, 16);
  },
  drawForeground(ctx, camX, view, t) {
    eachTile(camX, 1.2, 1300, 100, (sx, i) => { if (hash(i, 9) < 0.5) return; ctx.globalAlpha = 0.8; box(ctx, sx, 0, 14, 90, '#d8b020', INK, 3); // hanging chain + hook
      line(ctx, sx + 7, 90, sx + 7, 130, INK, 3); ctx.beginPath(); ctx.arc(sx + 7, 140, 10, 0, 3.6); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; });
  },
});
