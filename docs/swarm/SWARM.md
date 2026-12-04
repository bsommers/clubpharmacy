# Swarm manifest — Mams Club: Ned the Pharmacist

Single source of truth for the agent swarm. `node tools/swarm-tracker/bin/swarm-plan.mjs` turns this file into
`docs/swarm/prompts/<id>.md` (preamble + task + role appendix) and `.tracker/plan.json`.
Agent header: `## id | model | phase | role | Name`, then an `owns:` line, then the task.
Spawn each agent with: "Read {{root}}/docs/swarm/prompts/<id>.md and execute it exactly."

## @meta
project: Mams Club: Ned the Pharmacist
tagline: 2.5D beat-em-up: Ned the Pharmacist fights angry shoppers and cures patients across 13 warehouse-store departments

## @preamble
You are subagent `{{id}}` ({{name}}) in a parallel swarm building **Mams Club: Ned the Pharmacist** (2.5D brawler, zero-dep web, Canvas2D cartoon vectors) in `{{root}}`. Model tier: {{model}}.

Rules:
1. `ARCHITECTURE.md` (and any shared definitions file) is the binding contract. Read only what your task needs: list the
   sections (`grep -n '^## ' ARCHITECTURE.md`), Read those with offset/limit, grep shared files instead of reading them whole.
2. You own ONLY: {{owns}}. Besides those you may write your tests under `test/`, your report, and scratch output.
   Other agents are writing other modules **right now**: their files may be missing or half-written. Code against the
   contract, guard with fallbacks, never edit a file you do not own; list what you need under "Requests" in your report.
3. Progress reporting (drives a live dashboard): first `node {{tracker}}/bin/track.mjs {{id}} start "<plan in a few words>"`;
   then `node {{tracker}}/bin/track.mjs {{id}} progress <pct> "<what just landed>"` at 4 or more milestones; finally
   `node {{tracker}}/bin/track.mjs {{id}} done "<one-line result>"` (or `blocked` / `failed` with the reason). Run from {{root}} or set TRACKER_ROOT.
4. Verify for real before claiming done: run it, test it, look at it. Report failures honestly.
5. If you must wait for another agent's file, poll (`for i in $(seq 90); do [ -f <path> ] && break; sleep 10; done`),
   then proceed with a fallback if it still is not there.
6. Finish by writing `docs/swarm/reports/{{id}}.md` with sections: **What I built** · **Verification evidence** ·
   **Deviations from the contract** · **Mistakes I made and how I fixed them** · **Learnings for a future agent** ·
   **Requests for other modules**. Report shared-library defects here too, do not only work around them.
7. Keep chat output minimal (status lines only). Final reply: 8 lines max.
8. Save work to disk early and often; the swarm can be interrupted by usage limits. If your owned files already exist,
   you are RESUMING: inspect them and continue instead of starting over.
9. Install no new dependencies. No git commands unless told. Never kill processes you did not start.
10. Context budget — your whole context is re-sent on every tool call, so keep it small: read files with offset/limit
    or grep, never whole large files; pipe command output through `tail`/`grep` (40 lines max); look at an image only
    when you will act on it (about 6 in total; prefer numeric checks); never re-read a file you just wrote.
11. Checkpoints — keep `docs/swarm/progress/{{id}}.md` (30 lines max: **Done** · **Next steps, in order** ·
    **Gotchas** · **Commands to verify**) and update it at every milestone. If it exists when you start, you are a fresh
    agent continuing the job: read it first, trust it, do not re-derive. After about 25 tool calls, or at a milestone with
    substantial work left, update the checkpoint and END your turn with a last line `CONTINUE: <next step>`. Only write
    the report and call `track.mjs ... done` when the whole task is finished.
12. Stamp times with `date -u`; never type a timestamp.

13. Screenshots: `export SCRATCH=/datanapps/claude-tmp/game-shot`; always `--gpu swiftshader`. Never write to /tmp (RAM disk); use
    out/ or /datanapps/claude-tmp. Art QA page: tools/gallery/index.html (usage in ARCHITECTURE.md §5).
15. OFFLOAD heavy commands to the om1 build host (24 cores): screenshots, botplay sweeps, `npm test`, `npm run verify`, builds,
    audio renders. Run them as `tools/remote/rexec.sh --slot {{id}} -- <command>` (syncs the repo to om1, runs, pulls `out/` back;
    add `--pull <path>` for other outputs; `--local-fallback` if om1 is down). Run quick single-file checks (`node --check`,
    one small unit test) locally. Give screenshot output paths under out/ so they come back. Inside a rexec command do NOT set
    SCRATCH (rexec sets one on om1; /datanapps does not exist there) and wrap compound commands in `bash -c '...'`. Remote jobs
    appear on the trackers as lane `om1-<slot>`.
14. Original content only: no real brands, logos or existing superhero emblems; parody names are fine.

Your task:

## @role:art
Role appendix (art): quality bar is "a Saturday-morning cartoon in a browser". Silhouette first, then 2 tones + outline, then 1-2
details that sell the joke. Look at the reference image(s) once, small. After each character, screenshot it with the gallery
(`?char=<id>`) and LOOK at it (budget ~8 image views in total; use `?module=` sheets to check many at once). Fix anything that reads
wrong: limbs detached, faces off-centre, poses that are indistinguishable. Keep every draw call cheap (no shadowBlur, no per-frame
gradients you could cache; at most ~60 path ops per character per frame).

## @role:code
Role appendix (code): pure functions where possible, unit tests under test/ with node:test, deterministic. Run `npm test` and
`npm run lint:imports` before done.

## sim | sonnet | p1 | code | Simulation, engine lib and bot
owns: src/lib/brawler25d.js, src/sim/**, src/levels/difficulty.js, src/levels/size.js, test/sim/**, test/lib/brawler25d.test.mjs, test/system/botplay-contract.test.mjs
Implement ARCHITECTURE.md §4 completely. Split it in two:
(a) `src/lib/brawler25d.js`, a GENERIC, game-agnostic engine that the factory will extract later: seeded rng, actor kinematics on
(x,y,z) with depth bounds, gravity/knockback, hit/hurt boxes with depth tolerance and attack windows, the attack-token director,
surround slots, the camera with lock zones and the GO state, the wave director, projectiles, pickups, breakable props, hazards
and the dialogue queue. No Mams Club names in it. Document its API in a header comment.
(b) `src/sim/roster.js` (TUNING, HERO, ENEMIES, ASSIST moves, PICKUP effects), `src/sim/game.js` (createGame per contract,
DEFAULT_LEVEL = the l01 level, imported from src/levels/index.js when present, else an inline fallback level), `src/sim/autopilot.js`
(a strong bot: aligns z, attacks in range, throws at curables, specials when surrounded, assists when full, walks right when
clear, skips dialogue, dodges telegraphed charges by changing lane). The bot must clear each level at >= 80% of seeds 1-5 within
180 s (medium). Update difficulty.js and size.js for the new level shape (waves[].spawns[].count, enemy hp scale).
Update test/system/botplay-contract.test.mjs to use l01-pharmacy (the levels agent deletes level01.json and writes
src/levels/<id>.json + index.js). Until levels exist, test with your own fixture under test/sim/fixtures/. When the levels land,
run `node tools/botplay.mjs --level <id> --seeds 1,2,3,4,5` for ALL 13 and tune roster/bot (not the levels; send level
requests to the levels agent in your report) until every one passes. Tests: combo chain, cure, knockdown and getup, token cap,
camera lock and unlock, determinism (same seed gives the same snapshot after N ticks), clone isolation.

## levels | sonnet | p1 | code | 13 levels, schema validator and index generator
owns: src/levels/*.json, src/levels/index.js, src/levels/level.js, src/levels/examples/**, tools/gen-level-index.mjs, test/levels/**
Write the 13 levels in ARCHITECTURE.md §7 (ids from LEVEL_IDS, bosses from BOSSES, enemies from §4.3, NPCs/unlocks per §1 and §4).
Delete src/levels/level01.json. Write `src/levels/level.js` `validateLevel(level) -> string[]` (every schema rule: known enemy types =
CHAR_IDS that §4.3 lists as foes, known prop/pickup kinds from defs.js, waves sorted by `at`, last wave boss:true with the right boss,
x in range, z in 0..300, dialogue `who` is a known character id). Write `tools/gen-level-index.mjs`, which generates src/levels/index.js
(LEVELS array in LEVEL_IDS order, data inlined: the browser cannot fetch JSON in the single-file build), and a test that index.js
matches the JSON files. Intro/outro dialogue: funny, short (≤ 90 chars a line), 2-5 lines, in-universe (Pete taunts over the store PA;
Lady Melanie in L1; Sam Wilner in L6/L12; Dumb Bunny cameo in L5 with `npcs:[{id:'dumb-bunny',behavior:'toss-carrots'}]`; Cujo
unlock after L4; Tripper Dipper unlock after L9; L13 outro = the shipment is recovered and Melanie gets her pills). Difficulty ramps.
Once src/sim/game.js is real (poll for "createGame" plus "brawler25d" in it), run botplay on every level and adjust levels that fail.

## art-heroes | sonnet | p1 | art | Ned, allies and friendly NPCs
owns: src/art/chars/heroes.js, src/art/chars/heroes/**
Draw (ARCHITECTURE.md §5): ned, super-colby, cujo, kujo, tripper-dipper (+ variant 'hypnotised'), lady-melanie, sam-wilner, dumb-bunny.
Reference images: ~/src/fun/character-library/sources/SuperColby-front-side.jpeg, ~/src/fun/SuperColby-library/{Cujo,Kujo,
TripperDipper,LadyMelanie,DetectiveSamWilner}.jpeg, ~/src/fun/dumb-bunny-assets/assets/dumb-bunny.dumb-bunny/preview.png;
bibles in ~/src/fun/character-library/assets/super-colby.toon.billboard/bible.json. Ned is the star: give him the most
care (expressive face, coat tails that swing, glasses glint, a pill-bottle bandolier). Note: the user will later supply 3D models for
Ned that replace your drawing via the sprite-override hook, so match the written bible. Colby's assist pose set: 'special' =
flying cape-dash. Cujo/Kujo quadruped: walk = trot, attack = lunge/bite, special = bark shockwave.

## art-villains | sonnet | p1 | art | Pete and his gang, creature bosses
owns: src/art/chars/villains.js, src/art/chars/villains/**
Draw (ARCHITECTURE.md §5): pete (+ variant 'forklift': Pete driving a yellow forklift, wheels and forks; all poses still work),
fox, waste-beast, toilet-hat, fencing-ferret, ferret-captain, parkway-raccoon, big-ringtail, rat-grunt.
References: ~/src/fun/character-library/sources/Perring-Parkway-Pete-front-side.jpeg (+ bible in
~/src/fun/character-library/assets/perring-parkway-pete.toon.billboard/bible.json), ~/src/fun/SuperColby-library/TheWasteBeast.jpeg,
~/src/fun/dumb-bunny-assets/assets/dumb-bunny.{fox,fencing-ferret,parkway-raccoon}/preview.png. Toon menace, never gore.

## art-shoppers | sonnet | p1 | art | Shoppers, patients and human bosses
owns: src/art/chars/shoppers.js, src/art/chars/shoppers/**
Draw all 19 shopper ids in CHAR_IDS.shoppers (ARCHITECTURE.md §4.3 and §5). Build ONE parametric human drawer (body type, skin, hair,
outfit, accessory, prop) on bipedPose and derive the 13 regulars from it, each with a signature prop that reads at 60% scale
(cart, sample toothpicks, coupon fan, toilet-paper 48-pack shield, prescription slip, tissue box, crutch, lug wrench, flour sack,
wreath, lunchbox + "I'M ON BREAK" lanyard, demo apron + blender, pallet jack). The 6 human bosses (line-cutter-lou, combo-king,
sample-hog-supreme, return-ranter, cake-colossus, lunch-thief) are big (190-260 px), exaggerated and unique. Patients (curable)
read as "sick and impatient", not as villains, and their 'calm' pose is visibly happy.

## art-stages-a | sonnet | p1 | art | Stages L1-L7
owns: src/art/stages/l01-pharmacy.js, src/art/stages/l02-main-store.js, src/art/stages/l03-cafe.js, src/art/stages/l04-tire-shop.js, src/art/stages/l05-specials.js, src/art/stages/l06-customer-service.js, src/art/stages/l07-rotisserie.js, src/art/stages/_shared-a.js
Implement STAGE per ARCHITECTURE.md §6 for L1-L7. Build shared warehouse helpers (racking, pallets, fluorescent fixtures, hanging
department signs, polished concrete floor with converging seams and reflections) in `_shared-a.js`; art-stages-b may import (not
edit) it once it exists. Each stage must look clearly different (colour key, props, signage, lighting). L4 has open garage bays
showing the parking lot; L7 has warm heat-lamp glow. Check each with the gallery at 3 camera positions.

## art-stages-b | sonnet | p1 | art | Stages L8-L13, props, pickups, projectiles
owns: src/art/stages/l08-bakery.js, src/art/stages/l09-product-demos.js, src/art/stages/l10-christmas-trees.js, src/art/stages/l11-breakrooms.js, src/art/stages/l12-bathrooms.js, src/art/stages/l13-loading-docks.js, src/art/stages/_shared-b.js, src/art/props.js
Implement STAGE for L8-L13 (L10 outdoor: night sky, string lights, falling snow, tree lot, parking lot; L12 tiles, stalls,
flickering light; L13 dock doors, trailers, forklift lanes, Pete's hijacked truck "MAMS RX EXPRESS" at the end). Then props.js:
every PROP_KINDS (intact and broken), PICKUP_KINDS (bobbing, glint) and PROJECTILE_KINDS. You may import helpers from
_shared-a.js once it exists (poll), but keep your own fallback in _shared-b.js.

## render-ui | sonnet | p1 | code | Renderer, HUD, main loop, menus, title scene
owns: src/render/**, src/main.js, src/ui/hud.js, index.html, style.css, test/render/**, test/ui/hud.test.mjs
Implement ARCHITECTURE.md §8. Code against the snapshot shape in §4.5. Until the sim lands, drive the renderer with a fake
snapshot (test/render/fixtures). Wire src/audio/index.js through a guarded dynamic import (it may not exist yet). Level select and
progression use LEVEL_IDS and LEVELS from src/levels/index.js (guard if missing). Keep the `?autostart=1&seed&bot&level=<id>`
convention and `window.__game`. Verify with tools/shot.mjs on `/index.html?autostart=1&bot=1&level=l02-main-store` at a few
`--wait` times, and with `node tools/menu-smoke.mjs`. Make the frame cost visible with `?perf=1` (an ms overlay).

## audio | sonnet | p1 | code | SFX and 16 procedural music loops
owns: src/audio/**, test/audio/**
Implement ARCHITECTURE.md §9 on src/kits/audio-kit. Songs as data (see src/kits/examples/pawfall-songs.mjs for the format). Unit
test: every LEVEL_IDS has a song, every sfx renders to non-silent PCM via renderVoices (headless), no NaN, peak <= 1. Render a
preview WAV per song to out/audio/ (only the first 8 s) and check levels with pcmStats.

## lore-docs | haiku | p1 | docs | Lore, story text, README and player docs
owns: src/lore/lore.json, src/story/**, README.md, docs/HOW-TO-PLAY.md, docs/STORY.md
Write ARCHITECTURE.md §10 from §1, §4 and §5 (read only those). lore.json: every character in CHAR_IDS with role
(player|ally|npc|enemy|boss) and a 1-2 sentence funny description, `art: []`. Run `node tools/validate-lore.mjs`. README: pitch,
features, controls table, the 13 levels with bosses, how to run (`npm start`, then open http://127.0.0.1:8080/), build, verify, credits
(characters from the sibling projects, game-factory). Leave an `<!-- screenshots -->` marker for the QA agent.

## factory | sonnet | p2 | code | game-factory: brawler-2.5d game type and tools
owns: /datanapps/game-factory-wt-ss25d/** (branch feat/sidescroller-2.5d; NOT the main game-factory checkout, which holds another session's work)
Implement ARCHITECTURE.md §11 after `sim` and `render-ui` are done. Read their reports first. Use `--genre` on project.new
(registry schema + CLI help + OpenAPI pick it up). Run the factory's full test suite (`npm test` in the worktree) and scaffold a
throwaway game in /datanapps/claude-tmp/ss25d-smoke with `--genre brawler-2.5d`, then run its `npm run verify`. Commit to the branch
(no push).

## qa | sonnet | p3 | code | Integration, screenshots, verify, build
owns: out/**, docs/screens/**, docs/QA.md, test/system/**  (minus test/system/botplay-contract.test.mjs)
After all p1 agents are done: run every gate in ARCHITECTURE.md §13, screenshot the title and every level (bot playing, 3 moments each)
into docs/screens/, build a contact sheet, fix integration bugs ONLY by filing exact requests (file:line, fix) in docs/QA.md unless the
fix is in a file you own. Insert screenshots into README at the marker (you may edit README.md for that marker only).

## art-qa | sonnet | p2 | art | Character art review and fixes (runs on om1)
owns: src/art/chars/heroes.js, src/art/chars/heroes/**, src/art/chars/villains.js, src/art/chars/villains/**, src/art/chars/shoppers.js, src/art/chars/shoppers/**, out/shots/artqa/**, test/art-heroes.test.mjs, test/villains.test.mjs
The three character-art agents are finished; you now own their files. Screenshot EVERY character id's pose sheet
(`/tools/gallery/index.html?char=<id>`; 36 ids in CHAR_IDS) into out/shots/artqa/, combine them into contact sheets with `montage`
(about 6 sheets) and LOOK at them. Fix real defects: detached or missing limbs, faces off-centre, poses that are indistinguishable or
broken (especially down/getup/ko/special/calm), bad proportions, characters that read wrong at 0.78 to 1.3 scale (the renderer draws actors
at 1.3x), and anything off-model versus the bibles in ARCHITECTURE.md §5. Also: give pete's `forklift` variant a correct `width` (~170) if
the CHAR has a per-variant width option; otherwise note it. Keep each character's draw cost at or under ~60 paths. Run every art test under test/
(`node --test test/art-heroes.test.mjs test/villains.test.mjs` and the shoppers checks) after your fixes. Report each fix as before/after notes.

## stage-perf | sonnet | p2 | code | Stage and prop draw-cost audit and optimisation (runs on om1)
owns: src/art/stages/**  (except index.js), src/art/props.js, test/art-stages-a.test.mjs, test/art-stages-b.test.mjs, tools/perf-stages.mjs, out/perf/**
The stage agents did not measure the real raster cost (budget ARCHITECTURE.md §6: under 3 ms per frame for stage drawing). Write
`tools/perf-stages.mjs`: it drives headless Chrome (reuse the tools/shot.mjs CDP approach, or a page plus `--eval`) to draw each of the 13
stages for 120 frames while the camera scrolls 0→length, and reports the p50/p95 ms of sky+layers+backwall+floor+foreground per stage as a
table (and JSON in out/perf/). Run it with the default GPU flag and with `--gpu swiftshader`. Optimise every stage whose p95 is over 3 ms:
cache static strips in canvases keyed by layer and size (lazily, guarded by `typeof document`), cull by x, and avoid per-frame gradients
and text. Keep the look identical (compare before/after gallery shots of 3 stages). Re-run the stage tests.

## @role:pixel
Role appendix (pixel art): SNES-era 16-bit beat-'em-up quality. Clean 1 px outlines, 3-4 shade ramps per material, readable silhouettes
at 1×. Look at your work at 3× zoom (`?pixel=1&zoom=3` in the gallery, once pixel-render lands it; until then make your own small test
page under out/ or use a node-side PixBuf render). Keep draw cost low (rects only; cache static frames in canvases if needed).

## pixel-heroes | sonnet | p2 | pixel | 16-bit: Ned, allies, NPCs (runs on om1)
owns: src/pixel/chars/heroes.js, src/pixel/chars/heroes/**, test/pixel-heroes.test.mjs
ARCHITECTURE.md §14 + §5 bibles: pixel versions of every CHAR_IDS.heroes id (including the tripper-dipper `hypnotised` variant). Ned gets the most care.
Test: every id × every pose × 3 phases draws without throwing, only integer fillRect calls, only PAL colours (use a recording mock ctx).

## pixel-villains | sonnet | p2 | pixel | 16-bit: Pete, gang, creatures (runs on om1)
owns: src/pixel/chars/villains.js, src/pixel/chars/villains/**, test/pixel-villains.test.mjs
Pixel versions of every CHAR_IDS.villains id (pete `forklift` variant, fox `chicken` variant). Same test as pixel-heroes.

## pixel-shoppers | sonnet | p2 | pixel | 16-bit: shoppers, patients, human bosses (runs on om1)
owns: src/pixel/chars/shoppers.js, src/pixel/chars/shoppers/**, test/pixel-shoppers.test.mjs
Pixel versions of all 19 CHAR_IDS.shoppers via one parametric pixel-human builder plus signature props; 6 big bosses. Same test.

## pixel-stages-a | sonnet | p2 | pixel | 16-bit: stages L1-L7 + bitmap font (runs on om1)
owns: src/pixel/stages/l01-pharmacy.js, src/pixel/stages/l02-main-store.js, src/pixel/stages/l03-cafe.js, src/pixel/stages/l04-tire-shop.js, src/pixel/stages/l05-specials.js, src/pixel/stages/l06-customer-service.js, src/pixel/stages/l07-rotisserie.js, src/pixel/stages/_tiles-a.js, src/pixel/font.js, test/pixel-stages-a.test.mjs
PSTAGE for L1-L7 (§14) mirroring the vector stages' identity. Write src/pixel/font.js first (`drawText(ctx, str, x, y, color, {size:'small'|'big'})`).

## pixel-stages-b | sonnet | p2 | pixel | 16-bit: stages L8-L13 + props/pickups/projectiles (runs on om1)
owns: src/pixel/stages/l08-bakery.js, src/pixel/stages/l09-product-demos.js, src/pixel/stages/l10-christmas-trees.js, src/pixel/stages/l11-breakrooms.js, src/pixel/stages/l12-bathrooms.js, src/pixel/stages/l13-loading-docks.js, src/pixel/stages/_tiles-b.js, src/pixel/props.js, test/pixel-stages-b.test.mjs
PSTAGE for L8-L13 and src/pixel/props.js (every PROP_KINDS intact and broken, PICKUP_KINDS, PROJECTILE_KINDS). Use src/pixel/font.js if present, else a local fallback.

## pixel-render | sonnet | p2 | code | 16-bit mode switch in renderer, menu, gallery (runs LOCALLY)
owns: src/render/**, src/main.js, src/ui/hud.js, style.css, tools/gallery/index.html, test/render/**, test/ui/hud.test.mjs
Implement §14 render path: `style` setting (menu Options "Art style: Toon / 16-bit", `?style=pixel16`), low-res buffer + nearest upscale,
pixel HUD variant (pixel font from src/pixel/font.js when present), registries `getPChar`/`getPStage`/props, and depth sort as before.
Extend the gallery with `?pixel=1` (+ `&zoom=3`) for char/module/stage/props views. Shots of both styles on 3 levels with the bot.
