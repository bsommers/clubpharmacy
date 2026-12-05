// Renderer (ARCHITECTURE.md section 8). Reads ONLY snapshot() plain data; draws the section 3 order:
// sky/layers -> back wall -> floor -> hazards -> shadows -> actors/props/pickups/projectiles sorted by z,y -> foreground -> fx.
// createRenderer(canvas) -> { draw(snapshot, levelMeta, dtReal), resize(), onEvent(type, payload), perf, ctx }.
import { VIEW, project, depthScale } from '../core/view.js';
import { getChar } from '../art/chars/index.js';
import { getStage } from '../art/stages/index.js';
import { PROPS, PICKUPS, PROJECTILES } from '../art/props.js';
import { softShadow } from '../art/vec.js';
import { createParticles, createShake, createFlash, createPopups } from '../kits/fx-kit/index.js';
import { getPChar } from '../pixel/chars/index.js';
import { getPStage } from '../pixel/stages/index.js';
import { PPROPS, PPICKUPS, PPROJECTILES } from '../pixel/props.js';
import { PVIEW, projectPx, PAL } from '../pixel/pix.js';
import { createSprites } from './sprites.js';
import { onScreen, sortDrawList, createHitStop, planEffect } from './camera.js';

export const ACTOR_SCALE = 1.3;   // display scale of characters (and their shadows / sprite sheets); world positions are unchanged
export const OBJECT_SCALE = 1.15; // props, pickups, projectiles
const HAZARD_COL = { germ: '#8bd34a', flour: '#f1ead8', spill: '#4aa3df' };
const PICKUP_COL = { chicken: '#d98a2b', sample: '#f4c27a', coffee: '#6b4226', pills: '#f4f4f0', carrot: '#ff8a1f', cape: '#e63946', cash: '#3fb950' };
const warned = new Set();
function warnOnce(key, err) { if (!warned.has(key)) { warned.add(key); console.warn(`[render] ${key}:`, err?.message ?? err); } }

/** Run fn between save/restore; art that throws never takes the frame down (warns once per label). */
function safe(ctx, label, fn) {
  ctx.save();
  try { fn(); } catch (e) { warnOnce(label, e); } finally { ctx.restore(); }
}

/** Depth scale quantised to 2 steps for pixel art (ARCHITECTURE.md section 14). */
const PIX_BOSS_SCALE = { 'tripper-dipper': 1.6, pete: 1.25 };
export const pixelDepth =(s) => (s < 0.89 ? 0.85 : 1);
const PIX_HAZ = { germ: 'green4', flour: 'white4', spill: 'blue3' };

function makeBuffer(w, h) {
  try {
    if (typeof document !== 'undefined' && document.createElement) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (c.getContext?.('2d')) return c; }
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  } catch { /* fall through */ }
  return null;
}

export function createRenderer(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let style = opts.style === 'pixel16' ? 'pixel16' : 'toon';
  let buf = null, lctx = null;
  function ensureBuf() {
    if (!buf) { buf = (opts.makeBuffer ?? makeBuffer)(PVIEW.w, PVIEW.h); lctx = buf?.getContext('2d') ?? null; if (lctx) lctx.imageSmoothingEnabled = false; }
    return !!lctx;
  }
  const particles = createParticles({ seed: 4242, max: 300 });
  const shake = createShake({ maxPx: 14, decay: 2.4 });
  const flash = createFlash();
  const popups = createPopups({ life: 1.0, rise: 34, max: 24 });
  const hitStop = createHitStop();
  const sprites = opts.sprites ?? createSprites(opts.sheets ?? undefined);
  const seenFx = new Set();
  const perf = { enabled: !!opts.perf, frameMs: 16.7, drawMs: 0, fps: 60, entities: 0, drawn: 0 };
  let lastSnap = null, lastNow = 0, camX = 0, lastLevel = null;

  // Backing store: backW x backH device px (from fitCanvas: CSS size x DPR, <= 3840x2160). All drawing code (here, hud, title) still works in
  // 1280x720 logical units: kx/ky is the logical->device scale, applied by every setTransform on this context (see below).
  let backW = VIEW.w, backH = VIEW.h, kx = 1, ky = 1;
  function resize() {
    if (canvas.width !== backW) canvas.width = backW;
    if (canvas.height !== backH) canvas.height = backH;
  }
  /** Set the backing-store size (device px). Takes effect at the next draw(); non-finite / tiny values are ignored. */
  function setBacking(w, h) {
    w = Math.round(Number(w)); h = Math.round(Number(h));
    if (!(w >= 16 && h >= 9)) return;
    backW = Math.min(w, 3840); backH = Math.min(h, 2160);
    kx = backW / VIEW.w; ky = backH / VIEW.h;
  }
  // Callers elsewhere (hud, title) reset the transform with setTransform(1,0,0,1,0,0) meaning "logical units": compose it with the backing scale.
  if (typeof ctx.setTransform === 'function') {
    const rawSet = ctx.setTransform.bind(ctx);
    ctx.setTransform = (a, b, c, d, e, f) => {
      if (a && typeof a === 'object') ({ a, b, c, d, e, f } = a);
      return rawSet(a * kx, b * ky, c * kx, d * ky, e * kx, f * ky);
    };
  }

  function onEvent(type, p = {}) {
    const pl = lastSnap?.player;
    const q = { x: pl?.x ?? 0, z: pl?.z ?? 150, ...p };
    const e = planEffect(type, q);
    if (e.stop) hitStop.request(e.stop);
    if (e.shake) shake.kick(e.shake);
    if (e.flash) flash.trigger(...e.flash);
    for (const b of e.bursts) {
      const s = b.screen ? { sx: b.screen[0], sy: b.screen[1] } : project(b.wx, b.wy, b.wz, camX);
      particles.burst(b.preset, s.sx, s.sy, { sz: b.sz });
    }
    for (const pp of e.popups) { const s = project(pp.wx, pp.wy, pp.wz, camX); popups.add(pp.text, s.sx, s.sy, pp.color); }
  }

  function drawChar(a, id, scale) {
    const ch = getChar(id);
    const t = lastSnap?.t ?? 0;
    const args = { pose: a.pose || 'idle', phase: a.phase ?? 0, t, face: a.face || 1, flash: a.flash || 0, variant: a.variant, hp01: a.maxHp ? a.hp / a.maxHp : 1 };
    const flashing = args.flash > 0 && 'filter' in ctx;
    if (flashing) ctx.filter = 'brightness(3) saturate(0.2)';
    if (!sprites.draw(ctx, id, args)) ch.draw(ctx, args);
    if (flashing) ctx.filter = 'none';
    return ch;
  }

  function drawActor(a, id, camX_, isPlayer) {
    const p = project(a.x, a.y || 0, a.z ?? 150, camX_);
    const face = a.face < 0 ? -1 : 1;
    safe(ctx, `actor:${id}`, () => {
      ctx.translate(p.sx, p.sy); ctx.scale(p.s * face * ACTOR_SCALE, p.s * ACTOR_SCALE);
      if (isPlayer && a.inv > 0 && Math.floor((lastSnap?.t ?? 0) * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      if (a.pose === 'down' || a.pose === 'ko') { if (a.pose === 'ko') ctx.globalAlpha *= Math.max(0.35, 1 - (a.phase ?? 0) * 0.65); }
      drawChar(a, id, p.s);
    });
    // floating HP bar above hurt foes (bosses have the HUD bar)
    if (!isPlayer && !a.boss && a.maxHp && a.hp < a.maxHp && a.hp > 0 && a.team !== 'ally' && !a.calm) {
      const h = (getChar(id).height || 150) * p.s * ACTOR_SCALE, w = 54 * p.s * ACTOR_SCALE, x = p.sx - w / 2, y = p.sy - h - 14;
      ctx.fillStyle = '#000a'; ctx.fillRect(x - 2, y - 2, w + 4, 8);
      ctx.fillStyle = '#e63946'; ctx.fillRect(x, y, w * Math.max(0, a.hp / a.maxHp), 4);
    }
  }

  function drawProp(pr, camX_) {
    const p = project(pr.x, 0, pr.z, camX_), def = PROPS[pr.kind];
    safe(ctx, `prop:${pr.kind}`, () => {
      ctx.translate(p.sx, p.sy); ctx.scale(p.s * OBJECT_SCALE, p.s * OBJECT_SCALE);
      if (def?.draw) def.draw(ctx, { broken: !!pr.broken, t: lastSnap.t, hp01: pr.hp01 ?? 1 });
      else { ctx.fillStyle = pr.broken ? '#6b5a44' : '#a8844f'; ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3; ctx.fillRect(-30, -50, 60, pr.broken ? 18 : 50); ctx.strokeRect(-30, -50, 60, pr.broken ? 18 : 50); }
    });
  }

  function drawPickup(pk, camX_) {
    const bob = Math.sin((lastSnap.t + pk.x * 0.01) * 4) * 4 + 8, p = project(pk.x, bob, pk.z, camX_), def = PICKUPS[pk.kind];
    safe(ctx, `pickup:${pk.kind}`, () => {
      ctx.translate(p.sx, p.sy); ctx.scale(p.s * OBJECT_SCALE, p.s * OBJECT_SCALE);
      if (pk.t != null && pk.t < 1.5 && Math.floor(pk.t * 10) % 2 === 1) ctx.globalAlpha = 0.4; // expiring blink (pk.t = seconds left, when given)
      if (def?.draw) def.draw(ctx, { t: lastSnap.t });
      else { ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.fillStyle = PICKUP_COL[pk.kind] || '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a1a'; ctx.stroke(); }
    });
  }

  function drawProjectile(pj, camX_) {
    const p = project(pj.x, pj.y || 40, pj.z, camX_), def = PROJECTILES[pj.kind], face = pj.face < 0 || pj.vx < 0 ? -1 : 1;
    safe(ctx, `proj:${pj.kind}`, () => {
      ctx.translate(p.sx, p.sy); ctx.scale(p.s * face * OBJECT_SCALE, p.s * OBJECT_SCALE);
      if (def?.draw) def.draw(ctx, { t: lastSnap.t, spin: lastSnap.t * 12 });
      else { ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a1a'; ctx.stroke(); }
    });
  }

  function drawHazard(h, camX_) {
    const p = project(h.x, 0, h.z, camX_), r = (h.r || 50) * p.s;
    safe(ctx, 'hazard', () => {
      const life = h.t == null ? 1 : Math.min(1, h.t);
      ctx.globalAlpha = 0.35 * (0.6 + 0.4 * life); ctx.fillStyle = HAZARD_COL[h.kind] || '#ccc';
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.ellipse(p.sx + Math.sin(lastSnap.t * 2 + h.x) * r * 0.2, p.sy - r * 0.12, r * 0.55, r * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawShadow(x, y, z, rx, camX_) {
    const p = project(x, 0, z, camX_), k = Math.max(0.5, 1 - (y || 0) / 260);
    ctx.save(); ctx.translate(p.sx, p.sy); ctx.scale(p.s * k, p.s * k); softShadow(ctx, rx); ctx.restore();
  }

  function drawStage(st, snap, meta) {
    const length = snap.length ?? meta?.length ?? 6000, t = snap.t;
    if (st.drawSky) safe(ctx, 'sky', () => st.drawSky(ctx, VIEW, camX, t));
    else { const g = ctx.createLinearGradient(0, 0, 0, VIEW.floorTop); g?.addColorStop?.(0, st.palette?.wall ?? '#6d7480'); g?.addColorStop?.(1, '#2a2d36'); ctx.fillStyle = g ?? '#4a4f5a'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
    for (const l of st.layers ?? []) safe(ctx, 'layer', () => l.draw(ctx, camX, VIEW, t, length));
    if (st.drawBackWall) safe(ctx, 'wall', () => st.drawBackWall(ctx, camX, VIEW, t, length));
    if (st.drawFloor) safe(ctx, 'floor', () => st.drawFloor(ctx, camX, VIEW, t, length));
    else { ctx.fillStyle = st.palette?.floor ?? '#a9a59a'; ctx.fillRect(0, VIEW.floorTop, VIEW.w, VIEW.h - VIEW.floorTop); }
  }

  function processFx(snap) {
    for (const f of snap.fx ?? []) {
      const key = f.uid ?? `${f.type}:${f.t}:${f.x}:${f.z}`;
      if (seenFx.has(key)) continue;
      seenFx.add(key); if (seenFx.size > 400) seenFx.delete(seenFx.values().next().value);
      onEvent(f.type ?? f.kind, f);
    }
  }


  // ---- 16-bit path: everything below draws into the 384x216 buffer `g` with integer coordinates --------------------------
  function pixShadow(g, p, rx) {
    g.save(); g.globalAlpha = 0.38; g.fillStyle = PAL.ink0;
    const ry = Math.max(1, Math.round(rx * 0.3));
    for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry + 0.01))); g.fillRect(p.sx - w, p.sy + dy, w * 2, 1); }
    g.restore();
  }
  function pixActor(g, a, id, isPlayer) {
    const p = projectPx(a.x, a.y || 0, a.z ?? 150, camX), face = a.face < 0 ? -1 : 1, ch = getPChar(id), k = pixelDepth(p.s);
    const args = { pose: a.pose || 'idle', phase: a.phase ?? 0, t: lastSnap?.t ?? 0, face: 1, flash: a.flash || 0, variant: a.variant, hp01: a.maxHp ? a.hp / a.maxHp : 1 };
    safe(g, `pactor:${id}`, () => {
      // bosses drawn from a small shared sprite (l09 Tripper Dipper 39 px, l13 Pete's forklift cage) are scaled up to read as bosses (pixel16 only)
      const bk = a.boss ? (PIX_BOSS_SCALE[id] ?? 1) : 1;
      g.translate(p.sx, p.sy); g.scale(face * k * bk, k * bk);
      if (isPlayer && a.inv > 0 && Math.floor((lastSnap?.t ?? 0) * 14) % 2 === 0) g.globalAlpha = 0.45;
      if (a.pose === 'ko') g.globalAlpha *= Math.max(0.35, 1 - (a.phase ?? 0) * 0.65);
      const flashing = args.flash > 0 && 'filter' in g;
      if (flashing) g.filter = 'brightness(3) saturate(0.2)';
      ch.draw(g, args);
      if (flashing) g.filter = 'none';
    });
    if (!isPlayer && !a.boss && a.maxHp && a.hp < a.maxHp && a.hp > 0 && a.team !== 'ally' && !a.calm) {
      const w = 16, x = p.sx - 8, y = p.sy - Math.round((ch.height || 46) * k) - 5;
      g.fillStyle = PAL.ink0; g.fillRect(x - 1, y - 1, w + 2, 4); g.fillStyle = PAL.red3; g.fillRect(x, y, Math.max(0, Math.round(w * a.hp / a.maxHp)), 2);
    }
  }
  function pixObj(g, label, p, def, args, flip = 1, fallback) {
    safe(g, label, () => { g.translate(p.sx, p.sy); if (flip < 0) g.scale(-1, 1); if (def?.draw) def.draw(g, args); else fallback(g); });
  }
  function drawPixelFrame(snap, meta) {
    const g = lctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.imageSmoothingEnabled = false;
    // Clear every frame: stages paint only down to floorBottom (210 of 216 rows) and shake exposes edges, so stale pixels showed as a noise strip.
    g.fillStyle = PAL.ink1; g.fillRect(0, 0, PVIEW.w, PVIEW.h);
    const off = shake.offset(), ox = Math.round(off.x * 0.3), oy = Math.round(off.y * 0.3);
    const st = getPStage(meta?.stage ?? snap.levelId ?? meta?.id), len = snap.length ?? meta?.length ?? 6000, t = snap.t;
    g.save(); g.translate(ox, oy);
    if (st.drawSky) safe(g, 'psky', () => st.drawSky(g, PVIEW, camX, t));
    else { g.fillStyle = PAL.ink2; g.fillRect(0, 0, PVIEW.w, PVIEW.floorTop); }
    for (const l of st.layers ?? []) safe(g, 'player-layer', () => l.draw(g, camX, PVIEW, t, len));
    if (st.drawBackWall) safe(g, 'pwall', () => st.drawBackWall(g, camX, PVIEW, t, len));
    if (st.drawFloor) safe(g, 'pfloor', () => st.drawFloor(g, camX, PVIEW, t, len));
    else { g.fillStyle = PAL.ink4; g.fillRect(0, PVIEW.floorTop, PVIEW.w, PVIEW.h - PVIEW.floorTop); }
    for (const h of snap.hazards ?? []) {
      if (!onScreen(h.x, h.z, camX, 400)) continue;
      const p = projectPx(h.x, 0, h.z, camX), r = Math.max(4, Math.round((h.r || 50) * 0.3 * p.s));
      safe(g, 'phazard', () => { g.globalAlpha = 0.5; g.fillStyle = PAL[PIX_HAZ[h.kind]] ?? PAL.white3; const ry = Math.max(2, Math.round(r * 0.3));
        for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(r * Math.sqrt(1 - (dy * dy) / (ry * ry + 0.01))); g.fillRect(p.sx - w, p.sy + dy, w * 2, 1); } });
    }
    const list = [], P = snap.player;
    if (P) list.push({ k: 'player', z: P.z ?? 150, y: P.y, o: P, x: P.x });
    for (const a of snap.actors ?? []) list.push({ k: 'actor', z: a.z ?? 150, y: a.y, o: a, x: a.x });
    for (const o of snap.props ?? []) list.push({ k: 'prop', z: o.z, y: 0, o, x: o.x });
    for (const o of snap.pickups ?? []) list.push({ k: 'pickup', z: o.z, y: 0, o, x: o.x });
    for (const o of snap.projectiles ?? []) list.push({ k: 'proj', z: o.z, y: o.y ?? 40, o, x: o.x });
    const vis = list.filter((e) => onScreen(e.x, e.z, camX));
    perf.entities = list.length; perf.drawn = vis.length;
    for (const e of vis) {
      const p = projectPx(e.x, 0, e.z, camX), k = Math.max(0.5, 1 - (e.o.y || 0) / 260);
      if (e.k === 'player' || e.k === 'actor') pixShadow(g, p, Math.round((e.k === 'player' ? 11 : Math.max(8, (getPChar(e.o.id ?? 'ned').width || 18) * 0.5)) * k));
      else if (e.k === 'prop') pixShadow(g, p, Math.round((PPROPS[e.o.kind]?.w ?? 40) * 0.4));
      else if (e.k === 'proj') pixShadow(g, p, 4);
    }
    for (const e of sortDrawList(vis)) {
      const o = e.o;
      if (e.k === 'player') pixActor(g, o, o.id ?? 'ned', true);
      else if (e.k === 'actor') pixActor(g, o, o.id, false);
      else if (e.k === 'prop') pixObj(g, `pprop:${o.kind}`, projectPx(o.x, 0, o.z, camX), PPROPS[o.kind], { broken: !!o.broken, t, hp01: o.hp01 ?? 1 }, 1,
        (c) => { c.fillStyle = PAL.brown3; c.fillRect(-9, o.broken ? -5 : -14, 18, o.broken ? 5 : 14); });
      else if (e.k === 'pickup') {
        const bob = Math.round(Math.sin((t + o.x * 0.01) * 4) * 1.5) + 2, p = projectPx(o.x, bob / 0.3, o.z, camX);
        if (o.t != null && o.t < 1.5 && Math.floor(o.t * 10) % 2 === 1) continue;
        pixObj(g, `ppick:${o.kind}`, p, PPICKUPS[o.kind], { t }, 1, (c) => { c.fillStyle = PAL.yellow3; c.fillRect(-4, -8, 8, 8); });
      } else pixObj(g, `pproj:${o.kind}`, projectPx(o.x, o.y || 40, o.z, camX), PPROJECTILES[o.kind], { t, spin: t * 12 }, o.face < 0 || o.vx < 0 ? -1 : 1, (c) => { c.fillStyle = PAL.white4; c.fillRect(-2, -2, 4, 4); });
    }
    if (st.drawForeground) safe(g, 'pfg', () => st.drawForeground(g, camX, PVIEW, t, len));
    g.restore();
    // nearest-neighbour upscale to the main canvas
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, PVIEW.w, PVIEW.h, 0, 0, VIEW.w, VIEW.h);
    ctx.imageSmoothingEnabled = true;
  }

  function draw(snapshot, levelMeta, dtReal = 1 / 60) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    resize();
    const dt = Math.min(0.1, Math.max(0, dtReal));
    if (snapshot) {
      if (snapshot.levelId !== lastLevel) { lastLevel = snapshot.levelId; particles.clear(); seenFx.clear(); }
      const frozen = lastSnap && hitStop.step(); // render-only hit-stop: keep drawing the previous snapshot
      if (!frozen) lastSnap = snapshot;
    }
    const snap = lastSnap;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.filter = 'none';
    if (!snap) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); return; }
    if (snapshot === snap) processFx(snap);
    particles.update(dt); shake.update(dt); flash.update(dt); popups.update(dt);
    camX = snap.cam?.x ?? 0;
    if (style === 'pixel16' && ensureBuf()) {
      drawPixelFrame(snap, levelMeta);
      ctx.save(); particles.draw(ctx); ctx.restore();
      popups.draw(ctx, (c, text, x, y, col) => {
        c.font = 'bold 28px "Courier New", monospace'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'miter';
        c.strokeStyle = PAL.ink0; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y);
      });
      flash.draw(ctx, VIEW.w, VIEW.h);
      if (perf.enabled) drawPerf(ctx, perf);
      return;
    }
    const off = shake.offset(), stage = getStage(levelMeta?.stage ?? snap.levelId ?? levelMeta?.id);
    ctx.save();
    ctx.translate(off.x, off.y);
    drawStage(stage, snap, levelMeta);

    const hazards = snap.hazards ?? [];
    for (const h of hazards) if (onScreen(h.x, h.z, camX, 400)) drawHazard(h, camX);

    const list = [];
    const P = snap.player;
    if (P) list.push({ k: 'player', z: P.z ?? 150, y: P.y, o: P, x: P.x });
    for (const a of snap.actors ?? []) list.push({ k: 'actor', z: a.z ?? 150, y: a.y, o: a, x: a.x });
    for (const o of snap.props ?? []) list.push({ k: 'prop', z: o.z, y: 0, o, x: o.x });
    for (const o of snap.pickups ?? []) list.push({ k: 'pickup', z: o.z, y: 0, o, x: o.x });
    for (const o of snap.projectiles ?? []) list.push({ k: 'proj', z: o.z, y: o.y ?? 40, o, x: o.x });
    const vis = list.filter((e) => onScreen(e.x, e.z, camX));
    perf.entities = list.length; perf.drawn = vis.length;
    for (const e of vis) {
      if (e.k === 'player' || e.k === 'actor') drawShadow(e.x, e.o.y, e.z, (e.k === 'player' ? 34 : Math.max(24, ((c => c.variantWidth?.[e.o.variant] ?? c.width)(getChar(e.o.id ?? 'ned')) || 60) * 0.55)) * ACTOR_SCALE, camX);
      else if (e.k === 'prop') drawShadow(e.x, 0, e.z, (PROPS[e.o.kind]?.w ?? 60) * 0.55 * OBJECT_SCALE, camX);
      else if (e.k === 'proj') drawShadow(e.x, e.y, e.z, 12 * OBJECT_SCALE, camX);
    }
    for (const e of sortDrawList(vis)) {
      if (e.k === 'player') drawActor(e.o, e.o.id ?? 'ned', camX, true);
      else if (e.k === 'actor') drawActor(e.o, e.o.id, camX, false);
      else if (e.k === 'prop') drawProp(e.o, camX);
      else if (e.k === 'pickup') drawPickup(e.o, camX);
      else drawProjectile(e.o, camX);
    }
    if (stage.drawForeground) safe(ctx, 'foreground', () => stage.drawForeground(ctx, camX, VIEW, snap.t, snap.length ?? levelMeta?.length ?? 6000));
    particles.draw(ctx);
    ctx.restore();

    popups.draw(ctx, (c, text, x, y, col) => {
      c.font = 'bold 26px "Trebuchet MS", system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round';
      c.strokeStyle = '#1a1a1a'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y);
    });
    flash.draw(ctx, VIEW.w, VIEW.h);

    if (perf.enabled) {
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      perf.drawMs = perf.drawMs * 0.9 + (now - t0) * 0.1;
      if (lastNow) { perf.frameMs = perf.frameMs * 0.9 + (now - lastNow) * 0.1; perf.fps = 1000 / perf.frameMs; }
      lastNow = now;
      drawPerf(ctx, perf);
    }
  }

  resize();
  return { draw, resize, setBacking, get backing() { return { w: backW, h: backH }; }, onEvent, perf, ctx, depthScale, get style() { return style; }, setStyle(v) { style = v === 'pixel16' ? 'pixel16' : 'toon'; }, get camX() { return camX; } };
}

export function drawPerf(ctx, perf) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000b'; ctx.fillRect(VIEW.w - 250, VIEW.h - 58, 244, 52);
  ctx.fillStyle = perf.drawMs > 8 ? '#ff6b6b' : '#7CFC9A'; ctx.font = '14px monospace'; ctx.textAlign = 'left';
  ctx.fillText(`draw ${perf.drawMs.toFixed(1)} ms   frame ${perf.frameMs.toFixed(1)} ms`, VIEW.w - 242, VIEW.h - 38);
  ctx.fillText(`fps ${perf.fps.toFixed(0)}   ents ${perf.drawn}/${perf.entities}`, VIEW.w - 242, VIEW.h - 18);
  ctx.restore();
}
