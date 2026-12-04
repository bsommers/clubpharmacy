// Animated title scene: Ned, Super Colby and Pete in the store, drawn through the normal renderer from a fake snapshot.
import { VIEW } from '../core/view.js';

/** Deterministic fake snapshot for the title backdrop at time t seconds (pure). */
export function titleSnapshot(t) {
  const camX = 700 + t * 18, ph = (t * 0.45) % 1;
  return {
    t, ticks: Math.floor(t * 60), levelId: 'l02-main-store', score: 0, outcome: null, lives: 3, combo: 0, banner: null, length: 6000,
    cam: { x: camX, locked: false, go: false },
    player: { id: 'ned', x: camX + 170, y: 0, z: 190, hp: 100, maxHp: 100, face: 1, state: 'idle', pose: Math.floor(t / 3) % 2 ? 'taunt' : 'idle', phase: ph, flash: 0, inv: 0, bags: 5, meter: 0 },
    actors: [
      { uid: 1, id: 'super-colby', team: 'ally', x: camX + 1000, y: 150 + Math.sin(t * 2.2) * 10, z: 120, face: 1, hp: 1, maxHp: 1, pose: 'idle', phase: ph },
      { uid: 2, id: 'pete', team: 'foe', x: camX + 1160, y: 0, z: 170, face: -1, hp: 1, maxHp: 1, pose: Math.floor(t / 2.2) % 2 ? 'taunt' : 'idle', phase: (t * 0.6) % 1 },
    ],
    projectiles: [], pickups: [], props: [{ uid: 3, kind: 'cart', x: camX + 150, z: 80 }, { uid: 4, kind: 'cart', x: camX + 800, z: 60 }], hazards: [], boss: null, dialogue: null, fx: [],
  };
}

/** Draw the title backdrop plus a Mams Club basket badge. */
export function drawTitle(renderer, t, dt) {
  renderer.draw(titleSnapshot(t), { id: 'l02-main-store', stage: 'l02-main-store' }, dt);
  const ctx = renderer.ctx;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(VIEW.w / 2, 86 + Math.sin(t * 1.5) * 3);
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fillStyle = '#16264a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = '#c8102e'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(26, -6); ctx.lineTo(18, 20); ctx.lineTo(-18, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -6, 22, Math.PI, 0); ctx.stroke();
  ctx.restore();
}
