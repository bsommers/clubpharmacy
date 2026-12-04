# Mams Club: Ned the Pharmacist — build spec and binding contract

A 2.5D side-scrolling beat-'em-up in the browser: zero dependencies, ES modules, Canvas2D cartoon-vector art drawn at
runtime, procedural WebAudio sound. It was scaffolded by game-factory (`factory new --web --with kits=all`) and is the reference
game for the factory's new **`brawler-2.5d`** game type.

> Mams Club is an original parody warehouse store. No real store names, logos, trade dress or superhero emblems: the
> Mams Club logo is a round shopping-basket badge in red and navy, and every hero emblem is original.

## 1. Pitch and story
It is **Senior Day + Double-Coupon Day + Flu-Shot Day** at the Mams Club warehouse store, all at once. **Perring Parkway Pete**
(a feral road-rage rat, the universe's recurring villain) hijacked the truck carrying the week's medicine at the loading docks
and spread a rumour through the store that the pharmacy is "out of everything". The store erupts: **angry shoppers**
riot over samples, carts and parking-lot tires, and **patients who need their medicine** storm the counter.

**Ned the Pharmacist** vaults the pharmacy counter. He fights through all 13 departments to the loading docks to get the
shipment back, curing patients along the way with prescription bags. **Super Colby** (a caped orange tabby who lives in
the warehouse rafters) swoops in as his assist. Along the way he wins over **Cujo**, the caped mastiff whose evil twin **Kujo**
runs the tire shop, and **Tripper Dipper**, who was hypnotised by a demo blender.
**Lady Melanie** has been waiting for her blood-pressure pills since level 1 and gets them in the ending.

## 2. Pillars
1. **Readable brawling**: classic lane/depth beat-'em-up feel (Streets-of-Rage-*like* mechanics, all original content).
2. **Two ways to win a fight**: punch shoppers, *cure* patients (a prescription-bag throw calms a curable foe for bonus score).
3. **Every department is a joke**: unique stage art, enemy, hazards, boss and music for each of the 13 levels.
4. **Familiar cast**: characters from the sibling games (Super Colby, Pete, Cujo/Kujo, Tripper Dipper, Lady Melanie,
   Detective Sam Wilner, Dumb Bunny, the Fox, Fencing Ferrets, Parkway Raccoons, the Waste Beast, Toilet Hat).
5. **Provably winnable**: every level is cleared by the bot (≥ 80 % of seeds) in `npm run verify`.

## 3. 2.5D view (src/core/view.js, architect-owned, already written)
- Logical canvas **1280×720**, CSS-scaled to fit (letterboxed 16:9). `VIEW = {w:1280,h:720,floorTop:392,floorBottom:700,zMax:300}`.
- World: `x` along the store (level `length` px, typically 4500–7500), `z` depth 0 (back wall) … 300 (front), `y` height (up +).
- `project(x,y,z,camX) -> {sx,sy,s}`: perspective about the screen centre, depth scale `s` 0.78 (back) → 1.0 (front).
  Feet of an actor at `(sx,sy)`; the renderer does `translate(sx,sy); scale(s*face, s)` and then calls the character's `draw`.
- Back wall and parallax layers: draw with `screenXAt(x, camX, s)` for `s < 0.78` (further = slower). Foreground layers use `s > 1`.
- Draw order: sky/back layers → back wall → floor → shadows → actors/props/pickups/projectiles **sorted by z, then y** → foreground → HUD.

## 4. Simulation (src/sim/, src/lib/brawler25d.js) — owner `sim`
Pure, deterministic (seeded RNG, never `Math.random`/`Date`), DOM-free. Keeps the BOTPLAY contract (docs/BOTPLAY.md):
`createGame({seed, level, bus}) -> {update(dt,input), snapshot(), clone(), t, score, outcome, ticks}`.

### 4.1 Input (one object per tick; the bot produces the same shape)
`{dx, dz, attack, jump, throw, special, assist}`. `dx, dz` in [-1,1] (`dy` from the template is accepted as an alias of `dz`).
The buttons are booleans meaning *held*; the sim edge-detects presses itself.
Keys (main.js): move = arrows/WASD; attack = Z/J; jump = X/K; throw = C/L; special = V/I; assist = B/U; pause = Esc/P.

### 4.2 Hero: Ned (TUNING lives in src/sim/roster.js)
- 100 HP, 3 lives, 5 prescription bags (max 9).
- 3-hit combo: `attack1` → `attack2` → `attack3`, chained within 0.35 s; the 3rd hit knocks the foe down.
- `jumpAttack` when airborne. Jumping makes him invulnerable to low attacks.
- `throw`: a `rx-bag` projectile along the lane. A **curable** foe turns `calm` (walks off happy, +500 "PRESCRIPTION FILLED!",
  +15 assist meter). Other foes take 8 damage.
- `special` ("Flu-Shot Spin"): a 360° hit. It costs 8 HP (not when HP ≤ 8) and gives i-frames.
- Assist meter 0–100: +4 per hit landed, +15 per cure. When full, `assist` calls the current ally (cycles through unlocked `ASSISTS`).
- Grab is out of scope for v1.

### 4.3 Foes (src/sim/roster.js: `ENEMIES[id] = {name, hp, speed, dmg, reach, cooldown, score, curable, style, projectile?, boss?, phases?}`)
`style` is one of `melee | charger | thrower | tank | area | summoner`. AI uses **attack tokens**: at most 2 foes attack at once
(3 on hard). The rest circle into surround slots. Every attack telegraphs: the windup is phase 0–0.3 of the attack pose, at least 0.3 s.
Hits land only when `|dz| ≤ 18` and the x-reach matches the facing. Knockdown → `down` 0.8 s → `getup` 0.4 s with i-frames.
Bosses have a name bar, 2–3 phases at HP thresholds, a `taunt` on entry, and may summon adds.

| id | level(s) | style | curable | notes |
|---|---|---|---|---|
| impatient-patient | 1,2,6 | melee | yes | fast, weak, "WHERE'S MY REFILL?!" |
| coughing-patient | 1,6,12 | area | yes | sneeze leaves a `germ` cloud (lingering hazard) |
| crutch-swinger | 1,6 | melee | yes | long reach |
| cart-rammer | 2,5,13 | charger | no | telegraphed charge along its lane |
| sample-hog | 2,5,9 | tank | no | eats a sample to heal once |
| coupon-clipper | 2,5,6 | thrower | no | `coupon` projectile |
| bulk-buyer | 5,13 | tank | no | front-guarded by a 48-roll pack; hit from behind or break the guard |
| lug-nut-larry | 4 | thrower | no | `lugnut` |
| flour-flinger | 8 | thrower | no | `flour` cloud blinds (slows Ned) |
| wreath-hurler | 10 | thrower | no | `wreath` boomerang |
| break-bob | 11 | melee | no | employee on break, "I'M ON MY FIFTEEN" |
| demo-dan | 9 | thrower | no | `toothpick` sample spears |
| pallet-jockey | 13 | charger | no | pallet-jack charge |
| rat-grunt, fencing-ferret, parkway-raccoon | 2,4,7,10,12,13 | melee | no | Pete's gang; ferrets parry frontal hits |

Bosses (see `BOSSES` in defs.js): line-cutter-lou (L1), big-ringtail (L2, raccoon gang boss), combo-king (L3, hot-dog-combo
king), kujo (L4, Cujo's evil twin: bark charge, tire throw), sample-hog-supreme (L5), return-ranter (L6, receipt whip),
fox (L7, steals rotisserie chickens to heal), cake-colossus (L8, throws donuts), tripper-dipper (L9, hypnotised, ring-beam; becomes
an ally), ferret-captain (L10), lunch-thief (L11), waste-beast (L12; toilet-hat is the L12 mid-boss), pete (L13: phase 1 rides a
forklift (`variant:'forklift'`) and throws pallets; phase 2 on foot, summons rat-grunts; phase 3 enraged).

### 4.4 Camera, waves, objectives
- `cam.x` follows the player (player kept at 30–45 % of the screen). It never scrolls left of `cam.minX` (the furthest point reached minus 120).
- A level is a list of `waves` with trigger `at` (cam x). On trigger the camera locks to `[at, at+1280]`, foes spawn (left/right
  edges, staggered `delay`), and when every foe is down the lock lifts, emitting `go` (the HUD shows "GO →").
- The level is won when the boss wave is cleared and the player walks past `length - 200`, then `outcome = {win:true, reason:'cleared'}`.
  It is lost when lives hit 0 (`{win:false, reason:'dead'}`). Calm (cured) foes count as cleared.
- Props break (3 hits) and drop their `drop` pickup. Pickups: chicken +60 HP, sample +15, carrot +20, coffee = 6 s speed ×1.4,
  pills +3 bags, cape = assist meter full, cash +250 score.

### 4.5 snapshot() (the renderer reads ONLY this; it is plain data)
```
{ t, ticks, levelId, score, outcome, lives, combo, banner: null|{text, t},
  cam: {x, locked, go:boolean},  length,
  player: {x, y, z, hp, maxHp, face, state, pose, phase, flash, inv, bags, meter, assistId, id:'ned', speedBoost},
  actors: [{uid, id /*char id*/, variant, team:'foe'|'ally'|'npc', x, y, z, face, hp, maxHp, pose, phase, flash, boss, name, calm}],
  projectiles: [{uid, kind, x, y, z, vx, face, t}],
  pickups: [{uid, kind, x, z, t}],
  props: [{uid, kind, x, z, hp01, broken}],
  hazards: [{uid, kind:'germ'|'flour'|'spill', x, z, r, t}],
  boss: null|{name, hp, maxHp},
  dialogue: null|{who, text, t},   fx: [] }
```
`pose` is a POSES name (src/art/biped.js), `phase` is 0..1 into it, `flash` > 0 means the hit-flash is on.
Botplay reads `snapshot().player.{x,y}`; y is the jump height, which is fine.

### 4.6 Bus events (`EVENTS` in defs.js) and payloads
`level-start{levelId,music}` · `wave{index}` · `go{}` · `boss{id,name}` · `boss-down{id}` · `hit{x,z,dmg,target,heavy}` · `whiff{}` ·
`hurt{hp}` · `down{id}` · `ko{id,x,z,score}` · `cure{id,x,z,score}` · `pickup{kind}` · `throw{kind,team}` · `special{}` · `assist{id}` ·
`jump{}` · `land{}` · `break{kind,x,z}` · `dialogue{who,text}` · `win{score}` · `lose{}` · `life-lost{lives}`.

### 4.7 Dialogue
Levels carry `intro`/`outro` arrays of `{who, text}` (who = character id). The sim shows them as `snapshot().dialogue`, one line every
2.5 s (any button skips). Gameplay is frozen while intro lines play. The bot skips them by pressing attack.

## 5. Character art (src/art/chars/*) — owners `art-heroes`, `art-villains`, `art-shoppers`
Each module exports `CHARS`: an array of
```
{ id, name, height /*px at s=1, feet to head top*/, width, palette:{...},
  draw(ctx, a) }   // a = {pose, phase, t, face, flash, variant, hp01}
```
- Draw **facing right with feet at (0,0)**, up is −y. Never flip, save/restore, or reset the transform outside your own save/restore pair.
- Support every pose in `POSES` (src/art/biped.js). Unknown pose → idle. Never throw.
- Use `src/art/vec.js` (outlined shapes, `limb`, `chain`, `shade`) and `bipedPose()` for humanoids so timing matches across artists.
  Quadrupeds (Cujo/Kujo, Waste Beast, Fox) write their own gait but honour the same pose names.
- Toon style: 3 px `#1a1a1a` outline, flat fill plus one shade tone, big readable silhouettes. Humans are about 150–175 px tall,
  Super Colby 120, Pete 190, bosses 190–260.
- `bipedPose` extras: `lie` 0..1 means rotate the whole figure about the feet toward lying on its back (`rotate(-lie*PI/2)` and lift by
  half the body thickness); `spin` means a horizontal spin (fake it with `scale(cos(spin),1)` on the torso and arms). `bob` shifts the body up.
- QA your art with the gallery: `SCRATCH=/datanapps/claude-tmp/game-shot node tools/shot.mjs --url "/tools/gallery/index.html?char=<id>"
  --out out/shots/<id>.png --wait-for "window.__ready||window.__error" --gpu swiftshader` (also `?module=heroes`, `?stage=<id>&cam=1800`, `?props=1`).
- Pose readability: attack windup (phase < 0.3) must be visibly different from the strike. `hurt` recoils, `down`/`ko` lie flat,
  `calm` is a happy face hugging a white prescription bag.
- `src/art/chars/index.js` (architect) merges the modules; `getChar(id)` returns a placeholder for missing ids.
- **Sprite override hook** (for the user's upcoming Ned models): if `assets/chars/<id>/sheet.json` (+ `sheet.png`) exist, the
  renderer draws those frames instead of `draw`. The sheet format is `{frameW, frameH, anchorX, anchorY, poses:{<pose>:{row, frames, fps}}}`.
  The vector Ned is a high-quality placeholder until the models arrive.

Character bibles: Super Colby and Pete come from `~/src/fun/character-library/assets/*/bible.json` (colours there are canonical).
Source images are in `~/src/fun/character-library/sources/` and `~/src/fun/SuperColby-library/*.jpeg` (look at them once, small).
- **Ned the Pharmacist**: mid-30s human pharmacist, white knee-length lab coat over a teal shirt and maroon tie, rectangular black
  glasses, short brown hair with a cowlick, brown moustache, name tag "NED, R.Ph.", a pill-bottle bandolier across the coat,
  navy slacks, white sneakers. Determined, a bit frazzled. Palette: coat #f4f4f0, shirt #2a9d8f, tie #7a1f2b, hair #5a3b22, skin #e9b48a.
- **Super Colby**: chubby orange tabby, blue long-sleeve shirt, red/yellow *original* shield emblem with a "C", orange cape, green eyes.
- **Pete**: gaunt, hunched brown-black feral rat, glowing red eyes, buck teeth, huge mauve ears, scrap chest armour, long pink tail.
- **Cujo**: tan mastiff, red cape, brown collar. **Kujo**: same build, darker brindle coat, black-red cape, spiked collar, red eyes.
- **Tripper Dipper**: brown tabby cat in a green-and-black hero suit, green domino mask, white gloves, an *original* glowing ring emblem.
  Variant `hypnotised` has spiral eyes.
- **Lady Melanie**: older woman, curly grey hair, glasses, a small paper cup perched on her head, blue cardigan, floral blouse, khakis.
- **Detective Sam Wilner**: man in a dark canvas jacket with a badge patch, grey scarf, jeans, stubble.
- **Dumb Bunny**: vintage rubber-face plush rabbit, cream body, pink inner ears, painted face, slightly cross-eyed.
- **Waste Beast**: chimera with a lion body and mane, two goat heads on its shoulders and snake tails; comic, not gory.
- **Toilet Hat**: a figure wearing a porcelain toilet as a hat, plunger weapon.
- Fox, Fencing Ferret (fencing mask and foil), Parkway Raccoon (hoodie), Big Ringtail (huge raccoon, gold chain), Rat Grunt (small rat in scrap armour).
- Shoppers and patients: varied body types, ages and skin tones, store-appropriate props (carts, coupon fans, crutches, walkers,
  tissue boxes, hospital-style gowns under coats). Bosses are exaggerated (combo-king: hot-dog crown; cake-colossus: a walking
  tiered sheet-cake person; return-ranter: receipt scroll whip; lunch-thief: masked employee with stolen lunch bags).

## 6. Stage and prop art (src/art/stages/<levelId>.js, src/art/props.js) — owners `art-stages-a` (L1–L7), `art-stages-b` (L8–L13 + props)
```
export const STAGE = { id, name, palette:{wall, floor, accent, ...},
  drawSky?(ctx, view, camX, t),                 // full-screen backdrop behind everything (outdoor levels: sky)
  layers: [{ s /*0.2..0.75 parallax scale*/, draw(ctx, camX, view, t, length) }],   // far -> near, behind the back wall
  drawBackWall(ctx, camX, view, t, length),     // the wall/shelving at z=0 (screen y < floorTop), scrolls at s=0.78
  drawFloor(ctx, camX, view, t, length),        // floor trapezoid floorTop..floorBottom, use project() so lines converge
  drawForeground?(ctx, camX, view, t, length) } // pillars/hanging signs passing in front (s≈1.2), sparse, semi-transparent
```
- Use `project`/`screenXAt`/`floorY` from src/core/view.js. Only draw what is on-screen (cull by x). The draw cost of a stage must
  stay under 3 ms per frame on a mid laptop: cache static strips in an OffscreenCanvas or canvas keyed by layer (lazily, guarded
  with `typeof document`).
- Every stage has warehouse scale (tall steel racking, pallets, fluorescent lights, hanging department signs) and its own department dressing:
  pharmacy counter + "PICK UP / DROP OFF" signs, cafe hot-dog stand and soda fountain, tire shop bays and tire racks, bakery
  ovens and sheet cakes, demo booths with banners, the outdoor tree lot (sky, string lights, snow, parking lot), break room lockers
  and vending, bathroom tiles and stalls, loading docks with truck bays, dock doors and forklift lanes (Pete's hijacked truck at the end).
- Signs use original names: "MAMS CLUB", "Mams Pharmacy", "Member's Mark-Down"-style puns are fine; no real brands.
- `props.js`: `PROPS[kind] = {w, h, draw(ctx, a:{broken, t, hp01})}` for every `PROP_KINDS`; `PICKUPS[kind] = {draw(ctx,{t})}`
  for every `PICKUP_KINDS`; `PROJECTILES[kind] = {draw(ctx,{t,spin})}` for every `PROJECTILE_KINDS`. All are drawn with the base at
  the origin, facing right.

## 7. Levels (src/levels/) — owner `levels`
`src/levels/<id>.json` for each of `LEVEL_IDS`, plus generated `src/levels/index.js` (`export const LEVELS = [...]`, the browser
imports it; regenerate with `node tools/gen-level-index.mjs`) and `src/levels/level.js` `validateLevel(level) -> string[]`
(used by tools/validate-level.mjs). Schema:
```
{ id, title, subtitle, order, stage /*= id*/, music /*= id*/, length, playerStart:{x,z},
  intro:[{who,text}], outro:[{who,text}],
  props:[{kind, x, z, drop?}], pickups:[{kind, x, z}],
  waves:[{ at, spawns:[{type, count, side:'left'|'right'|'both', delay, z?}], boss?:true, dialogue?:[{who,text}] }],
  npcs?:[{id, x, z, behavior:'idle'|'toss-carrots'}], unlocks?: '<assist id>' }
```
4–6 waves per level, the last one `boss:true`. Ramp up: L1 is a tutorial (3 waves, tooltips in the intro), L13 is the hardest.
Every level must pass `node tools/botplay.mjs --level <id> --seeds 1,2,3,4,5` within the default 180 s.

## 8. Rendering, UI, main loop (src/render/*, src/main.js, src/ui/hud.js, index.html, style.css) — owner `render-ui`
- `src/render/renderer.js`: `createRenderer(canvas) -> {draw(snapshot, levelMeta, dtReal), resize()}`. It implements the §3 draw order,
  depth sort, contact shadows (`softShadow`), hit-flash (white `source-atop` overlay or brightness filter), hit-stop
  (2–4 frames on heavy hits, render-only), screen shake, particles and popups (fx-kit), the sprite-override hook (§5), and culling.
- `src/ui/hud.js`: Ned portrait + HP bar, lives, bag count, assist meter with the ally's face, score, combo counter, boss bar, "GO →"
  arrow, dialogue box with a speaker portrait (head-and-shoulders crop drawn from the char's `draw` with clipping), level title card,
  stage-clear tally (time, KOs, cures), game over / continue, and the final ending card.
- `src/main.js`: the fixed-step loop (keeps the template's `window.__game`, `?autostart=1&seed&bot&level=<id>` smoke convention),
  key mapping (§4.1), touch buttons (`createTouch` with buttons for attack/jump/throw/special/assist), the start menu (levels list =
  `LEVEL_IDS` with titles, unlocked progression saved in settings) and a title scene (Ned, Colby and Pete in the store, animated).
- Canvas 1280×720, `image-rendering: auto` (vector art, not pixelated).

## 9. Audio (src/audio/*) — owner `audio`
`src/audio/index.js`: `createAudio(bus) -> {unlock(), setMusic(id|null), setVolume({music,sfx}), mute(bool)}`. It subscribes to the
events in §4.6 and lazily creates the AudioContext on `unlock()` (first key or tap). It builds on `src/kits/audio-kit` (`scheduleSong`,
`scheduleVoices`, `DEFAULT_SFX` patterns).
- SFX: punch (light/heavy), whiff, hurt, KO, cure chime ("ka-ching" + choir), pickup, chicken bite, throw, special swirl,
  Colby whoosh, Cujo bark, ring-beam, break (glass/wood/cardboard), coupon flutter, germ sneeze, GO jingle, boss sting,
  win fanfare, lose, store PA "ding-dong".
- Music: 13 level loops in distinct styles (pharmacy elevator-muzak gone funky, cafe lounge, tire-shop surf rock, bakery waltz,
  demo-space infomercial synth, Christmas jingle-rock, bathroom drippy dub, loading-dock industrial), plus `boss`, `title`, `ending`.
  All procedural, every loop 16–32 bars, mixed under SFX.

## 10. Lore, story text, docs — owner `lore-docs`
`src/lore/lore.json` (`lore/v1`: world + all 36 `CHAR_IDS` with role `player|ally|npc|enemy|boss` and description; `art: []`; checked by
`node tools/validate-lore.mjs`), README.md (pitch, features, controls, 13-level table with bosses, run/build/verify, credits, and a
`<!-- screenshots -->` marker for QA), `docs/HOW-TO-PLAY.md`, `docs/STORY.md`, `src/story/dialogue.js`
(ending text, tips, game-over quips, `PA_LINES`; the HUD shows the ending, tips and quips).

## 11. Factory game type `brawler-2.5d` (game-factory worktree /datanapps/game-factory-wt-ss25d) — owner `factory`
Extract the reusable parts into game-factory on branch `feat/sidescroller-2.5d`:
- `templates/web-project/src/lib/brawler25d.js` (+ tests), `view25d.js` (the §3 projection), `vec-toon.js` + `biped-rig.js` (the §5 helpers).
- `factory new --web --genre brawler-2.5d`: a template overlay with a playable minimal brawler (sim, bot, renderer, one level).
- Style preset `toon-2.5d-brawler` (+ THEMING.md, recommend keywords, golden test).
- Tools: `vector-sheet.mjs` (render any CHARS module to a PNG pose sheet and a contact sheet via headless Chrome), `model-to-sheet.mjs`
  (GLB → sprite sheet for the §5 override, using tools/3d/glb-preview), and the `existing-dir` scaffold fix (scaffold into a directory
  that only holds dotfiles).
- Skill `skills/brawler-2.5d.md`, `docs/GENRE-BRAWLER-25D.md`, `docs/LEARNINGS-CLUBPHARMACY.md`, and a guide.route keyword entry.

## 12. File ownership (disjoint; see docs/swarm/SWARM.md)
Architect: ARCHITECTURE.md, src/core/{defs,view}.js, src/art/{vec,biped}.js, src/art/chars/index.js, src/art/stages/index.js.
Request changes to these in your report. Do not edit them.

## 13. Verification gates
`npm test`, `npm run lint:imports`, `node tools/validate-lore.mjs`, `npm run verify` (all levels botplay ≥ 80 %), headless screenshots of
title + every level (`node tools/shot.mjs`), `node tools/menu-smoke.mjs`, and `npm run build` (single-file build plays from file://).

## 14. 16-bit pixel mode (option `style: 'toon' | 'pixel16'`; menu Options → "Art style", URL `?style=pixel16`)
A complete second asset set in a SNES-era 16-bit look, chosen at runtime. The sim, levels, audio and HUD logic are shared; only the art changes.
- The renderer draws the frame into a **384×216** offscreen canvas (`PVIEW` in `src/pixel/pix.js`) and upscales it to the main canvas
  with `imageSmoothingEnabled = false`. Use `projectPx(x,y,z,camX)` (= §3 projection × 0.3, rounded). Actor depth scale is quantised
  to 2 steps (back rows at 0.85 when `s < 0.89`, else 1). Draw each sprite at 1× and use no fractional scaling.
- Palette: ONLY the names in `PAL` (16 ramps × 6 shades, e.g. `red3`; ≤ 112 colours). Pixel art uses `px()`, `sprite()`, `opx()` from
  `src/pixel/pix.js`, at integer coordinates, with no anti-aliasing, gradients or arcs. Outline is 1 px `ink0` (selective outline is OK).
- Characters (`src/pixel/chars/{heroes,villains,shoppers}.js` export `PCHARS`): `{id, height, width, draw(ctx, a)}`, the same `a` and pose
  names as §5. They draw facing right with feet at (0,0) in low-res pixels; the renderer mirrors. Heights: humans 44–50 px, Super Colby 34,
  Pete 54, bosses 56–76. Animate with discrete frames: 4-frame walk, 3-frame attacks (windup / strike / recover by phase), 2-frame idle
  breathing. Each id gets the same personality and signature prop as its vector version (read the vector code for details).
- Stages (`src/pixel/stages/<levelId>.js` export `PSTAGE`): `{id, drawSky?(ctx,pv,camX,t), layers:[{s, draw(ctx,camX,pv,t,len)}],
  drawBackWall(ctx,camX,pv,t,len), drawFloor(ctx,camX,pv,t,len), drawForeground?(...)}`, all at 384×216. Use 16×16 tile-based floors
  and walls, parallax strips (pre-rendered once into canvases and scrolled by integer offsets), and the same department identity and
  signage as the vector stages (pixel font: 3×5 or 5×7 glyphs; put a tiny bitmap font in `src/pixel/font.js`, owner pixel-stages-a).
- Props, pickups, projectiles: `src/pixel/props.js` → `PPROPS`, `PPICKUPS`, `PPROJECTILES` (same kinds as §6, base at origin).
- Gallery: `tools/gallery/index.html?pixel=1&char=<id>` etc. render the pixel set (owner: pixel-render). QA them at 3× zoom.
- Music in pixel mode may switch to a chip-ier instrument set (`audio.setFlavor('chip')`), done by pixel-render on top of the audio API if cheap.
