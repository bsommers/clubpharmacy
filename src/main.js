// Entry point: title scene + menu -> sim (src/sim) rendered by src/render, HUD in src/ui/hud.js. Contract: ARCHITECTURE.md section 8.
// Smoke convention (docs/BOTPLAY.md): `?autostart=1[&seed=N][&bot=1][&diff=hard][&level=<id>][&perf=1][&sheets=a,b]` skips the menu and
// starts at once; every running game is published as `window.__game` = { t, ticks, outcome, seed, levelId, snapshot() }.
// menu:begin
import { createStartMenu, DEFAULT_OPTIONS } from './ui/startmenu.js';
import { DIFFICULTIES, applyDifficulty } from './levels/difficulty.js';
// menu:end
import { loadSettings, saveSettings } from './core/settings.js';
import { recordScore } from './core/scores.js';
import { createBus } from './core/events.js';
import { DT, EVENTS, LEVEL_IDS } from './core/defs.js';
import { createTouch } from './ui/touch.js';
import { installResponsive } from './ui/fit.js';
import { createHud } from './ui/hud.js';
import { createPA } from './ui/pa.js';
import { createGame } from './sim/game.js';
import { createBot } from './sim/autopilot.js';
import { createRenderer } from './render/renderer.js';
import { drawTitle } from './render/title.js';
import { KEYMAP, inputFromActions, markCleared, nextLevelId, isLastLevel, unlockedAssists } from './render/progress.js';

const c = document.getElementById('game');
const params = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const autostart = params.get('autostart') === '1';
const seedParam = Number(params.get('seed'));
const sheets = params.get('sheets') ? params.get('sheets').split(',').filter(Boolean) : undefined;

let settings = loadSettings();
let game = null, bot = null, seed = 1, levelId = LEVEL_IDS[0], started = false, acc = 0, last = 0, titleT = 0, resultDone = false;
let menu = null, audio = null, LEVELS = [];
const levelMetaOf = (id) => LEVELS.find((l) => l.id === id) ?? { id, title: id, order: LEVEL_IDS.indexOf(id) + 1, stage: id };
const keys = new Set(), held = new Set(), buttonHold = new Map(); // keys: action names held by the keyboard; buttonHold: touch taps -> seconds left
const bus = createBus();
let pa = null; const paEvents = [];
const styleParam = params.get('style');
if (styleParam === 'pixel16' || styleParam === 'toon') { settings = { ...settings, style: styleParam }; }
const renderer = createRenderer(c, { perf: params.get('perf') === '1', sheets, style: settings.style });
const hud = createHud();
const touch = createTouch(c, { buttons: [{ id: 'attack', label: 'ATK' }, { id: 'jump', label: 'JMP' }, { id: 'throw', label: 'RX' }, { id: 'special', label: 'SPC' }, { id: 'assist', label: 'ALLY' }] });
const ctx = c.getContext('2d');
// Responsive fit (src/ui/fit.js): CSS size, safe areas, touch-controls visibility, fullscreen (F), portrait hint. The renderer owns the backing store (fit.backW x backH, logical 1280x720 via setTransform).
const responsive = installResponsive({ canvas: c, stage: document.getElementById('stage'), getStyle: () => settings.style, onFit: (fit) => renderer.setBacking(fit.backW, fit.backH) });
applyStyle();

// Optional modules load without blocking the first frame; missing files simply leave the feature off.
const levelsReady = import('./levels/index.js').then((m) => { LEVELS = m.LEVELS ?? []; refreshMenuLevels(); }).catch(() => {});
import('./audio/index.js').then((m) => {
  audio = m.createAudio(bus); applyAudio(); applyStyle();
  if (!started) audio.setMusic?.('title');
}).catch(() => {});
function applyStyle() {
  const st = settings.style === 'pixel16' ? 'pixel16' : 'toon';
  renderer.setStyle?.(st); responsive?.relayout(); hud.setStyle?.(st); audio?.setFlavor?.(st === 'pixel16' ? 'chip' : 'default');
}
function applyAudio() { audio?.setVolume?.({ music: settings.music * settings.master, sfx: settings.sfx * settings.master }); audio?.mute?.(!!settings.mute); }
for (const type of EVENTS) bus.on(type, (p) => { renderer.onEvent(type, p); hud.onEvent(type, p); });
bus.on('wave', () => paEvents.push('wave'));
bus.on('win', () => finish(true));
bus.on('lose', () => finish(false));

function publish(gm, sd) {
  const handle = { seed: sd, levelId, snapshot: () => gm.snapshot() };
  for (const k of ['t', 'ticks', 'outcome']) Object.defineProperty(handle, k, { get: () => gm[k], enumerable: true });
  window.__game = handle;
}

function startGame(opts = {}) {
  seed = Number.isFinite(opts.seed) && opts.seed > 0 ? opts.seed : (Date.now() % 100000) + 1;
  levelId = LEVEL_IDS.includes(opts.level) ? opts.level : levelId;
  const diff = opts.diff ?? settings.difficulty;
  let level = LEVELS.find((l) => l.id === levelId) ?? { id: levelId };
  try { level = applyDifficulty(level, diff); } catch { /* keep the raw level */ }
  game = createGame({ seed, level, bus, diff, unlockedAssists: unlockedAssists(LEVEL_IDS, settings.cleared) });
  bot = opts.bot ? createBot({ skill: 1, seed }) : null;
  pa = createPA({ levelId, seed }); paEvents.length = 0;
  acc = 0; started = true; resultDone = false; hud.reset(); held.clear();
  menuOpts.currentId = levelId;
  publish(game, seed);
  menu?.refresh?.();
}

/** Record the result once (score board + unlock the next level). Called from the bus and, as a fallback, from the loop. */
function finish(win) {
  if (resultDone || !game) return;
  resultDone = true;
  const snap = game.snapshot();
  try { recordScore(levelId, { score: snap.score ?? 0, win, t: snap.t ?? game.t }); } catch { /* storage may be unavailable */ }
  if (win) { settings = { ...settings, cleared: markCleared(LEVEL_IDS, settings.cleared, levelId) }; saveSettings(settings); refreshMenuLevels(); }
}

function toTitle() {
  game = null; bot = null; started = false; delete window.__game; titleT = 0;
  audio?.setMusic?.('title'); menu?.refresh?.(); menu?.open('main');
}

/** Enter / Space / click on the result screens. */
function advance() {
  if (!game?.outcome) return false;
  const o = game.outcome;
  if (!o.win) startGame({ level: levelId });                       // continue = retry the department
  else if (isLastLevel(LEVEL_IDS, levelId)) toTitle();
  else startGame({ level: nextLevelId(LEVEL_IDS, levelId) });
  return true;
}

function input() {
  if (bot) return bot.decide(game);
  const inp = inputFromActions(held);
  const t = touch.sample();
  for (const [id, v] of Object.entries(t.pressed)) if (v) buttonHold.set(id, 0.15);
  if (t.active) { inp.dx = t.dx; inp.dz = t.dy; }
  if (t.hold) inp.attack = true;
  for (const [id, left] of buttonHold) { inp[id] = true; if (left <= DT) buttonHold.delete(id); else buttonHold.set(id, left - DT); }
  return inp;
}

function frame(now) {
  const dtReal = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
  const running = game && !(menu && menu.isOpen);
  if (running) {
    acc = Math.min(acc + dtReal, 0.25); // clamp: a background tab must not fast-forward the sim
    while (acc >= DT && !game.outcome) { game.update(DT, input()); acc -= DT; }
    if (game.outcome) finish(!!game.outcome.win);
  }
  if (game) {
    const snap = game.snapshot(), meta = levelMetaOf(levelId);
    renderer.draw(snap, meta, running ? dtReal : 0);
    const banner = pa ? pa.update(running ? dtReal : 0, snap, { events: paEvents.splice(0), paused: !running }) : null;
    if (pa) for (const e of pa.drain()) if (e === 'chime') audio?.chime?.();
    hud.draw(ctx, snap, meta, { dt: dtReal, isLast: isLastLevel(LEVEL_IDS, levelId), pa: banner });
  } else { titleT += dtReal; drawTitle(renderer, titleT, dtReal); }
  requestAnimationFrame(frame);
}

function unlockAudio() { audio?.unlock?.(); }
addEventListener('pointerdown', unlockAudio);
addEventListener('keydown', (e) => {
  unlockAudio();
  const a = KEYMAP[e.code];
  if (a) { held.add(a); if (game && !(menu && menu.isOpen) && e.code.startsWith('Arrow')) e.preventDefault(); }
// menu:begin
  if (e.key === 'Escape' && game?.outcome && !(menu && menu.isOpen)) { toTitle(); e.preventDefault(); return; }
  if (menu && e.key === 'Escape' && menu.handleKey(e)) { e.preventDefault(); return; } // Esc: pause / back / resume (ignored on the title screen)
  if (menu && (e.key === 'p' || e.key === 'P') && started) { menu.toggle(); return; }
// menu:end
  if ((e.key === 'Enter' || e.key === ' ') && game?.outcome && !(menu && menu.isOpen)) { if (advance()) e.preventDefault(); return; }
  if ((e.key === 'r' || e.key === 'R') && started && !(menu && menu.isOpen)) startGame({ level: levelId, seed });
});
addEventListener('keyup', (e) => { const a = KEYMAP[e.code]; if (a) held.delete(a); });
addEventListener('blur', () => held.clear());
c.addEventListener?.('pointerdown', () => { if (game?.outcome && !(menu && menu.isOpen)) advance(); });

// Every department is listed and playable from the start (numbered, cleared ones marked); story order still runs l01 -> l13
// through "next department". The arrays are mutated in place because the menu captured them at creation.
const menuLevels = [], menuTitles = {};
function refreshMenuLevels() {
  const cleared = Math.max(0, Math.floor(Number(settings.cleared) || 0));
  menuLevels.length = 0; menuLevels.push(...LEVEL_IDS);
  LEVEL_IDS.forEach((id, i) => { menuTitles[id] = `${i + 1}. ${levelMetaOf(id).title ?? id}${i < cleared ? '  (cleared)' : ''}`; });
  menu?.refresh?.();
}
refreshMenuLevels();

const menuOpts = {
  title: 'Mams Club: Ned the Pharmacist',
  tagline: 'Senior Day. Double-Coupon Day. Flu-Shot Day.',
  levels: menuLevels, titles: menuTitles, currentId: LEVEL_IDS[0],
  controls: [['W A S D / Arrows', 'Move'], ['Z / J', 'Attack (3-hit combo)'], ['X / K', 'Jump'], ['C / L', 'Throw prescription bag (cures patients)'],
    ['V / I', 'Flu-Shot Spin (costs 8 HP)'], ['B / U', 'Call your assist (meter full)'], ['Enter', 'Continue after a level'], ['R', 'Restart level'], ['Esc / P', 'Pause / resume']],
  options: [...DEFAULT_OPTIONS, { type: 'choice', key: 'style', label: 'Art style', values: [['toon', 'Toon'], ['pixel16', '16-bit']] }, { type: 'choice', key: 'difficulty', label: 'Difficulty', values: DIFFICULTIES.map((d) => [d, d[0].toUpperCase() + d.slice(1)]) }],
  getSettings: () => settings,
  onSettings: (s) => { settings = s; saveSettings(s); applyAudio(); applyStyle(); },
  onPlay: (id) => { startGame({ level: id ?? menuOpts.currentId }); menu.close(true); },
  onResume: () => {},
  canResume: () => started && !game?.outcome,
  onQuit: () => toTitle(),
};

if (autostart) {
  await levelsReady; // autostart must not race the async level list, or it plays an empty stub level
  const level = params.get('level');
  startGame({ seed: seedParam, bot: params.get('bot') === '1', diff: params.get('diff') ?? undefined, level: LEVEL_IDS.includes(level) ? level : undefined });
} else {
// menu:begin
  menu = createStartMenu(menuOpts);
  menu.open('main');
// menu:end
//! startGame(); // scaffolded with --menu none: no start screen, the game starts at once
}
requestAnimationFrame((t) => { last = t; frame(t); });
