# render-ui report

## What I built
- `src/render/renderer.js`: section 3 draw order, depth sort, culling, soft shadows, hit-flash (CSS brightness filter), render-only hit-stop, shake, particles/popups (fx-kit), hazards, per-draw try/catch so broken art never kills a frame, `?perf=1` ms overlay. `ACTOR_SCALE = 1.3` (characters, shadows, HP bars, sprite sheets), `OBJECT_SCALE = 1.15` (props, pickups, projectiles); world positions untouched.
- `src/render/camera.js` (pure: cull, sort, hit-stop, event->effect table), `sprites.js` (sheet override hook; only ids in `SHEET_IDS` or `?sheets=a,b` are fetched, to avoid 404 spam), `progress.js` (unlock/progression, keymap, input), `title.js` (animated Ned/Colby/Pete title backdrop + basket badge).
- `src/ui/hud.js`: portrait+HP+lives+RX bags+assist meter, score, combo, boss bar, GO arrow, dialogue with typewriter and portrait, level title card, banner, stage-clear tally, game over, ending card.
- `src/main.js`: fixed-step loop, keys (e.code based), touch buttons, menu with unlocked-level list, progression + recordScore, guarded dynamic import of levels/index.js and audio/index.js, `window.__game`, `?autostart&seed&bot&level&perf&sheets`. `index.html` 1280x720, `style.css` letterbox + touch layout.

## Verification evidence
- `node --test test/render test/ui/hud.test.mjs`: 21 pass (mock-ctx rendering of a fake snapshot, hit-stop freeze, fx dedupe, culling, progression, HUD states).
- shot.mjs `--strict` on autostart bot level l02 and on title: ok, no console errors. `node tools/menu-smoke.mjs`: MENU_SMOKE OK 22 steps. `npm run lint:imports`: 0 errors.
- `npm test`: 266 pass, 4 fail, none in my files: all reference the legacy `level01` / stub sim (level01.json gone, botplay on stub).
- Caveat: src/sim/game.js is still the legacy stub, so I could NOT see the real 2.5D gameplay rendered; only the title scene (real stage art + characters) was viewed. Real-sim screenshots remain to be done.

## Deviations from the contract
- Added extra createGame opts `{diff, unlockedAssists}` (harmless extras). Applied `applyDifficulty` guarded.
- `snapshot.fx` entries `{uid,type,x,z,...}` are consumed in addition to bus events; if the sim emits both, effects double up.

## Mistakes I made and how I fixed them
- Used `c.addEventListener`/`getContext`/`createLinearGradient` unguarded, breaking the autostart node test's fake DOM; added guards.
- Title characters hidden behind the menu panel; moved them to the sides.

## Learnings for a future agent
- Gradients/DOM in test fakes may return undefined; guard. Menu captures `levels`/`titles` arrays at creation, so mutate in place.

## Requests for other modules
- sim: provide snapshot fields per 4.5 (cam, player.z, face, pose/phase), `maxHp`, pickups' `t` as seconds left, `fx` uid; accept `unlockedAssists`; either emit bus events or `fx`, not both.
- levels/sim owners: stale `level01` references in test/system/botplay-contract.test.mjs and test/levels fail.
- audio: `createAudio(bus)` gets `setMusic('title')` on title; `setVolume({music,sfx})`, `mute(bool)` called on settings change.
