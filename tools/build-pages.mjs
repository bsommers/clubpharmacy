#!/usr/bin/env node
// GitHub Pages assembler (zero deps). `node tools/build-pages.mjs [--check] [--out dir]`
//   docs/index.html, docs/.nojekyll, docs/assets/  -> <out>/          (landing site)
//   index.html, style.css, src/, assets/           -> <out>/play/     (the playable game, served as-is)
//   *.md (README, ARCHITECTURE, docs/*)            -> <out>/md/       (repo-relative, for the in-page viewer; docs/screens too)
// Also regenerates docs/assets/data/catalog.json from src/core/defs.js, src/lore/lore.json and src/levels/index.js;
// --check fails if it is stale (no files written).
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const CATALOG_PATH = join(ROOT, 'docs/assets/data/catalog.json');

const CONTROLS = [
  ['Move (lane + depth)', 'WASD / arrows', 'floating left stick'],
  ['Attack (3-hit combo)', 'Z or J', 'ATK'],
  ['Jump', 'X or K', 'JMP'],
  ['Throw prescription bag (cures patients)', 'C or L', 'RX'],
  ['Flu-Shot Spin (360 degree special)', 'V or I', 'SPC'],
  ['Call assist ally (meter full)', 'B or U', 'ALLY'],
  ['Pause', 'P or Esc', 'top-right pause button'],
];
const TOOLS = [
  ['tools/remote/rexec.sh', 'Runs a heavy command (shots, botplay, tests, builds) on a remote build host in a synced copy of the repo'],
  ['tools/remote/ragent.sh', 'Runs a swarm agent (headless Claude Code) on the remote build host, streaming its tracker lane back'],
  ['tools/gallery', 'Browser page that renders every character, prop and stage for visual review'],
  ['tools/shot.mjs', 'Headless-Chrome screenshot and driver (CDP, zero deps)'],
  ['tools/shots-levels.sh', 'Screenshots every level with the bot playing, in parallel, then builds a contact sheet'],
  ['tools/perf-stages.mjs', 'Stage draw-cost audit; fails if any p95 exceeds the budget'],
  ['tools/botplay.mjs', 'Headless bot-play harness; the bot must clear every level'],
  ['tools/menu-smoke.mjs', 'Menu click-through in headless Chrome; any console error fails'],
  ['tools/gen-level-index.mjs', 'Generates src/levels/index.js from the level JSON files (--check for staleness)'],
  ['tools/check-imports.mjs', 'Integration lint: every relative import resolves and every named import is exported'],
  ['tools/build-web.mjs', 'Web build: minified bundle plus one self-contained HTML file'],
  ['tools/build-pages.mjs', 'Assembles this GitHub Pages site and its catalog'],
];
const ROLE = { player: 'Player', ally: 'Ally', npc: 'NPC', enemy: 'Enemy', boss: 'Boss' };

export async function buildCatalog() {
  const defs = await import(pathToFileURL(join(ROOT, 'src/core/defs.js')).href);
  const { LEVELS } = await import(pathToFileURL(join(ROOT, 'src/levels/index.js')).href);
  const lore = JSON.parse(readFileSync(join(ROOT, 'src/lore/lore.json'), 'utf8'));
  const byId = Object.fromEntries(lore.characters.map((c) => [c.id, c]));
  const owner = {};
  for (const [mod, ids] of Object.entries(defs.CHAR_IDS)) for (const id of ids) owner[id] = mod;
  const levelOf = Object.fromEntries(Object.entries(defs.BOSSES).map(([l, b]) => [b, l]));
  const levels = defs.LEVEL_IDS.map((id, i) => {
    const L = LEVELS.find((x) => x.id === id) || {};
    const n = String(i + 1).padStart(2, '0');
    const boss = defs.BOSSES[id];
    return {
      n: i + 1, id, title: L.title || id, subtitle: L.subtitle || '',
      boss, bossName: byId[boss]?.name || boss,
      toon: `assets/gallery/l${n}-toon.jpg`, pixel16: `assets/gallery/l${n}-pixel16.jpg`,
      url: `play/?autostart=1&level=${id}`, url16: `play/?autostart=1&style=pixel16&level=${id}`,
    };
  });
  const characters = lore.characters.map((c) => ({
    id: c.id, name: c.name, role: ROLE[c.role] || c.role, group: owner[c.id] || 'story',
    boss: levelOf[c.id] || null, description: c.description,
  }));
  const count = (r) => characters.filter((c) => c.role === r).length;
  return {
    generatedFrom: 'src/core/defs.js, src/lore/lore.json, src/levels/index.js',
    world: lore.world,
    counts: { levels: levels.length, characters: characters.length, bosses: Object.keys(defs.BOSSES).length, enemies: count('Enemy'), allies: defs.ASSISTS.length, styles: 2 },
    levels, characters,
    assists: defs.ASSISTS.map((a) => ({ id: a.id, name: byId[a.id]?.name || a.id, unlockAfter: a.unlockAfter, move: a.move })),
    controls: CONTROLS.map(([action, keyboard, touch]) => ({ action, keyboard, touch })),
    tools: TOOLS.map(([path, what]) => ({ path, what })),
  };
}
const serialize = (c) => JSON.stringify(c, null, 2) + '\n';

export async function checkCatalog() {
  const want = serialize(await buildCatalog());
  const have = existsSync(CATALOG_PATH) ? readFileSync(CATALOG_PATH, 'utf8') : '';
  return want === have;
}

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const SKIP_MD = new Set(['docs/CHECKPOINT.md']);
const cp = (from, to) => { mkdirSync(dirname(to), { recursive: true }); cpSync(from, to, { recursive: true }); };

export async function buildPages(out = join(ROOT, 'out/pages')) {
  writeFileSync(CATALOG_PATH, serialize(await buildCatalog()));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cp(join(ROOT, 'docs/index.html'), join(out, 'index.html'));
  cp(join(ROOT, 'docs/.nojekyll'), join(out, '.nojekyll'));
  cp(join(ROOT, 'docs/assets'), join(out, 'assets'));
  const play = join(out, 'play');
  for (const f of ['index.html', 'style.css']) cp(join(ROOT, f), join(play, f));
  cp(join(ROOT, 'src'), join(play, 'src'));
  if (existsSync(join(ROOT, 'assets'))) cp(join(ROOT, 'assets'), join(play, 'assets'));
  const mdFiles = ['README.md', 'ARCHITECTURE.md', ...readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)]
    .filter((f) => !SKIP_MD.has(f));
  for (const f of mdFiles) cp(join(ROOT, f), join(out, 'md', f));
  cp(join(ROOT, 'docs/screens'), join(out, 'md/docs/screens')); // README image links resolve
  if (existsSync(join(ROOT, 'docs/media'))) { cp(join(ROOT, 'docs/media'), join(out, 'media')); cp(join(ROOT, 'docs/media'), join(out, 'md/docs/media')); } // demo video (site + README links)
  return { out, mdFiles };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    if (await checkCatalog()) console.log('catalog.json is fresh');
    else { console.error('catalog.json is stale: run `node tools/build-pages.mjs`'); process.exit(1); }
  } else {
    const i = args.indexOf('--out');
    const { out, mdFiles } = await buildPages(i >= 0 ? resolve(args[i + 1]) : undefined);
    const mb = walk(out).reduce((s, f) => s + statSync(f).size, 0) / 1048576;
    console.log(`pages built: ${out} (${mb.toFixed(1)} MB, ${mdFiles.length} markdown files)`);
  }
}
