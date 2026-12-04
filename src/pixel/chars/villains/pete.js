// Pixel Perring Parkway Pete (54 px) + variant 'forklift'. Owner pixel-villains.
import { px } from '../../pix.js';
import { blk, tline, biped, frame } from './rig.js';
import { ratHead } from './gang.js';

const sway = (a) => ((a.t || 0) * 3 | 0) & 1;
function head(c, x, y, m, a) {
  const rage = (a.hp01 ?? 1) < .34;
  if (rage || m === 'atk') { for (const [dx, dy] of [[-9, -2], [-7, 6], [9, -9], [11, 5], [0, -12]]) px(c, x + dx, y + dy, 1, 1, 'red2'); }
  ratHead(c, x, y, m, { r: 6, er: 4, fur: 'brown2', snout: 'brown3', ear: 'purple4', earIn: 'pink4', red: true, angry: true, sn: 6 });
}
const PETE = { legH: 16, legW: 3, torH: 21, torW: 12, hipDx: 3, hunch: 3, armLen: 14, armW: 3, fur: 'brown2', body: 'brown2', shoe: 'ink2', hand: 'skinL3', headUp: 7, headDx: 1, thick: 14, stride: 3,
  head,
  tail: (c, x, y, f, a) => { const s = sway(a); tline(c, x, y, x - 5, y - 1, 2, 'pink4'); tline(c, x - 5, y - 1, x - 10, y - 4 - s, 2, 'pink4'); tline(c, x - 10, y - 4 - s, x - 13, y - 9 - s, 2, 'pink4'); },
  torsoFx: (c, x, y, w, h) => {                                    // scrap chest armour with rivets and a yellow buckle
    blk(c, x + 1, y + 1, w - 2, h - 7, 'grey3'); px(c, x + 1, y + 1, w - 2, 3, 'grey2');
    for (const [dx, dy] of [[2, 2], [w - 4, 2], [2, h - 9], [w - 4, h - 9]]) px(c, x + dx, y + dy, 1, 1, 'white5');
    px(c, x + 1, y + 8, w - 2, 1, 'ink0'); blk(c, x + (w >> 1) - 1, y + h - 5, 4, 3, 'yellow3');
  } };

function forklift(ctx, a) {
  const f = frame(a), t = a.t || 0, pose = a.pose, ph = Math.min(1, Math.max(0, a.phase || 0)), down = pose === 'down' || pose === 'ko' || (pose === 'getup' && ph < .4);
  const atk = /^attack|^throw|^special/.test(pose), s = ph < .3 ? 0 : ph < .6 ? 1 : 2;
  const lunge = atk ? [-2, 5, 2][s] : 0, roll = pose === 'walk' ? (t * 8 | 0) & 3 : 0, bounce = pose === 'walk' ? roll & 1 : 0;
  const lift = pose === 'attack3' || pose === 'throw' ? [4, 20, 14][s] : pose === 'taunt' ? 4 + ((t * 3 | 0) & 1) * 10 : down ? 1 : 4;
  const showPallet = !down && !(pose === 'throw' && s > 0) && !(pose === 'attack3' && s > 0);
  const shake = down ? ((t * 8 | 0) & 1) : 0;
  ctx.save(); ctx.translate(lunge + shake, -bounce - (down ? 0 : 0));
  // mast + forks + pallet
  blk(ctx, 17, -52, 3, 52, 'steel3'); blk(ctx, 21, -lift - 11, 2, 12, 'steel4');
  blk(ctx, 21, -lift - 2, 24, 2, 'steel4');
  if (showPallet) { blk(ctx, 25, -lift - 9, 20, 7, 'tan3'); for (const x of [30, 36, 42]) px(ctx, x, -lift - 9, 1, 7, 'tan1'); }
  // chassis
  blk(ctx, -22, -20, 40, 13, 'yellow3'); blk(ctx, -26, -24, 11, 18, 'yellow3'); px(ctx, -25, -14, 3, 3, 'red3');
  blk(ctx, -12, -25, 12, 4, 'ink2'); px(ctx, -22, -9, 40, 1, 'yellow1');
  // wheels
  const wheel = (cx, cy, r) => { blk(ctx, cx - r, cy - r, 2 * r, 2 * r, 'ink3'); blk(ctx, cx - (r >> 1), cy - (r >> 1), r, r, 'grey4'); const sp = [[0, -1], [1, 0], [0, 1], [-1, 0]][roll]; px(ctx, cx + sp[0] * (r >> 1), cy + sp[1] * (r >> 1), 1, 1, 'ink0'); };
  wheel(8, -7, 7); wheel(-14, -5, 5);
  // Pete at the wheel
  const lie = down;
  const px0 = -6, py0 = lie ? -28 : -26;
  tline(ctx, px0, -24, px0 + 9, -24, 3, 'brown2'); tline(ctx, px0 + 9, -24, px0 + 10, -17, 3, 'brown2'); blk(ctx, px0 + 8, -18, 6, 2, 'ink2');
  blk(ctx, px0 - 3, py0 - 12, 10, 12, 'brown2'); blk(ctx, px0 - 2, py0 - 11, 8, 7, 'grey3'); px(ctx, px0, py0 - 10, 1, 1, 'white5'); px(ctx, px0 + 4, py0 - 10, 1, 1, 'white5');
  tline(ctx, px0 - 4, -17, px0 - 8, -22 - sway(a), 2, 'pink4');
  const hy = py0 - 18 + (lie ? 5 : 0);
  head(ctx, px0 + 1 + (lie ? -2 : 0), hy, lie ? 'ko' : f.mode, a);
  const ar = f.armF, reach = atk && s === 1 ? 14 : 8, ay = ar[0] >= 3 ? py0 - 20 : py0 - 6;
  tline(ctx, px0 + 3, py0 - 9, px0 + 3 + reach, ay, 3, 'brown2'); blk(ctx, px0 + 2 + reach, ay - 1, 3, 3, 'skinL3');
  // cage posts + roof (over Pete)
  tline(ctx, -20, -22, -20, -61, 2, 'yellow3'); tline(ctx, 12, -20, 12, -61, 2, 'yellow3'); blk(ctx, -23, -64, 38, 3, 'yellow3');
  ctx.restore();
}

export const PETE_CHARS = [{
  id: 'pete', name: 'Perring Parkway Pete', height: 54, width: 34,
  draw(ctx, a) { if (a.variant === 'forklift') forklift(ctx, a); else biped(ctx, a, PETE); },
}];
