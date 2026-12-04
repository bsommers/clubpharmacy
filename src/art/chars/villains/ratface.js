// Rat head shared by Pete and the rat grunt.
import { INK, shade, ellipse, circle, rrect, poly } from '../../vec.js';
import { eye } from './rig.js';

/** Head centred at (0,0), facing +x. o:{r, fur, ear, earIn, er (ear scale), eyeCol, glow, angry, open 0..1, helm(ctx,r)} */
export function ratHead(ctx, m, o) {
  const r = o.r, er = o.er || .62, open = o.open || 0;
  circle(ctx, -r * .7, -r * .62, r * er, o.ear); circle(ctx, -r * .7, -r * .62, r * er * .6, o.earIn, { noStroke: true });
  circle(ctx, -r * .05, -r * (.7 + er * .35), r * er, o.ear); circle(ctx, -r * .05, -r * (.7 + er * .35), r * er * .6, o.earIn, { noStroke: true });
  ellipse(ctx, 0, 0, r, r * .9, 0, o.fur);
  if (open > .05) ellipse(ctx, r * .9, r * .5, r * .5, r * (.12 + .3 * open), 0, '#4a1020');
  ellipse(ctx, r * .8, r * .25, r * .6, r * .4, 0, shade(o.fur, .25));
  circle(ctx, r * 1.34, r * .12, r * .15, '#e58', { noStroke: true });
  rrect(ctx, r * .9, r * .42, r * .2, r * .38 + 3 * open, 2, '#f1ead8'); rrect(ctx, r * 1.1, r * .42, r * .2, r * .34 + 3 * open, 2, '#f1ead8');
  eye(ctx, r * .36, -r * .15, r * .22, m, o.eyeCol || '#111', o.eyeWhite || '#fff', o.glow);
  if (m !== 'ko' && m !== 'calm') { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r * .0, -r * (o.angry ? .5 : .42)); ctx.lineTo(r * .68, -r * (o.angry ? .22 : .38)); ctx.stroke(); }
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 1.0, r * .2); ctx.lineTo(r * 1.5, r * .0); ctx.moveTo(r * 1.0, r * .3); ctx.lineTo(r * 1.5, r * .36); ctx.stroke();
  if (o.helm) o.helm(ctx, r);
}
