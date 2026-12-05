# QA report

## Gate results (run on om1)
| Gate | Result |
|---|---|
| `npm test` | 348 tests, 348 pass, 0 fail |
| `npm run lint:imports` | 127 files, 0 errors, 0 warnings |
| `node tools/validate-lore.mjs` | OK, 36 characters |
| `npm run verify` | VERIFY OK: all 13 levels cleared 5/5 seeds (need ≥4); menu smoke OK 23 steps |
| `node tools/menu-smoke.mjs` | MENU_SMOKE OK 23 steps |
| `npm run build` | OK: dist/mams-club-ned-the-pharmacist.html 457 KB (gzip 168 KB), web zip 168 KB |
| Screenshots `--strict` | 26 level runs (13 levels × toon/pixel16), 0 console errors; title also clean |

Not run: `smoke:web` / file:// play of the built single file (not in the addendum gate list).

## Screens
`docs/screens/`: `title-{toon,pixel16}.png`, `lNN-{toon,pixel16}.png` (bot, seed 1, ~25 s in) and `lNN-{style}-b.png` (~55 s in),
`contact-toon.png`, `contact-pixel16.png`. Total ≈ 4.6 MB. Large PNGs were palette-reduced.
The title shots come from the real `index.html`; the level shots come from a QA-only copy of `main.js` (see bug 1).

## Bugs found (source not edited; fixes requested)
1. **Autostart plays an empty stub level (important for smoke/screenshot tooling).** `src/main.js:41` loads `LEVELS` with an async
   `import()`, but the `if (autostart)` block at `src/main.js:168` runs synchronously, so `LEVELS.find(...)` at `:65` misses and
   falls back to `{ id: levelId }`. Result with `?autostart=1&bot=1&level=<any>`: every level shows "STAGE CLEAR" at 0:15, 0 KOs,
   score 3321. Menu play is unaffected (LEVELS is loaded by then). Fix: keep the promise
   (`const levelsReady = import('./levels/index.js').then(...)`) and use `await levelsReady;` as the first line inside `if (autostart) {`
   (module top-level await is fine). The same issue affects `npm run smoke:web` if it relies on autostart for levels.
2. **Pixel16 HUD text is invisible** (SCORE value, NED label, combo, RX count; panels draw, glyphs do not). `src/ui/hud.js:16` calls
   `fn(ctx, str, x, y, { color, scale, align, outline })` but `src/pixel/font.js:60` is `drawText(ctx, str, x, y, color, opts = {})`.
   Fix: `fn(ctx, str, Math.round(x), Math.round(y - size * 0.8), color, { scale, align, outline: PAL.ink0 })`. The try/catch
   returns true even when nothing useful is drawn, so there is no fallback. Check the `opts` names in font.js before applying.
3. Minor: pixel16 l10 (Christmas trees) bottom edge shows a speckled noise strip under the floor (`src/pixel/stages/l10*.js`
   floor/foreground, visible at the bottom of the frame in `l10-pixel16.png`). Pixel l11 floor has a similar thin dark edge.

## Per-level notes (verify: 5/5 on seeds 1-5 for every level)
Bot clear times: l01 ~15 s (stub, see bug 1; real level is longer in `verify`), l02-l12 ~100-125 s, l13 ~150 s.
- l01 pharmacy, l02 main store, l03 cafe, l04 tire shop, l05 specials, l06 customer service, l07 rotisserie, l08 bakery,
  l09 product demos, l10 christmas trees, l11 breakrooms, l12 bathrooms, l13 loading docks: stage art, signage, enemies and
  combos render in both styles; no console errors. Toon l01 shows little action at ~25 s (bot walking); pixel l01 shows a boss-style
  red bar at the top of the HUD at that moment, which looks like an enemy/boss HP bar and is plausible.

## Fixes applied after this QA pass (2026-12-04)
- Bug 1 fixed: `src/main.js` keeps the level-index promise (`levelsReady`) and `await`s it before autostart. Verified: `?autostart=1&bot=1&level=l07-rotisserie` plays the real level; `npm run smoke:web` OK.
- Bug 2 fixed: `src/ui/hud.js` `pixelText` calls `drawText(ctx, str, 0, 0, color, { size: 'big', align, shadow: 'ink0' })` under a whole-pixel `scale`, so pixel16 HUD text (NED, score, combo, HP) draws.
- Minor 3 fixed: the pixel renderer clears the 384x216 buffer every frame (`src/render/renderer.js`); stages paint only to floorBottom (210), so stale pixels showed as a noise strip under l10/l13.
- pixel16 screens and `contact-pixel16.png` re-shot after the fixes with the new `tools/shots-levels.sh` (parallel, PNG8, contact sheet); 26/26 captures, no console errors.
- Gates after fixes (om1): `npm test` 348/348; `lint:imports` 0 errors; `npm run verify` OK (menu smoke 23 steps); `npm run build` 457 KB; `npm run smoke:web` OK.

## Boss sweep
Seed 1, bot, medium; boss spawn from `snapshot().boss` (l01 22.5 s, l02 44.4, l03 57.8, l04 56.3, l05 71.9, l06 44.7, l07 52.5, l08 77.5, l09 88.1, l10 80.1, l11 83.7, l12 34.9, l13 109.8); shots at spawn+4 s: `docs/screens/boss-lNN-<style>.png`, sheets `bosses-toon.png`, `bosses-pixel16.png`. 26/26 captured, no console errors. No code changes made (nothing trivially safe in files owned).
- l01 toon/pixel16 (all levels): boss bar (top centre) draws over level signage ("MAMS CLUB" in l01 toon, "NEER ONLY" in l05 pixel16) and the HUD panel's right edge touches the bar start; bar has no backing plate so it reads poorly over bright/busy backdrops. src/ui/hud.js.
- l04 toon: "TIRE C..." zone label collides with the "2 HIT COMBO!" text (combo overlaps stage banner); l11 toon "BREAK ROOM" banner overlaps combo text; l06 toon "MEMBERSHIP" and l07 toon "ROTISSERIE" banners likewise partly covered by combo text. src/ui/hud.js.
- l02, l03, l05, l06, l09, l12, l13 (both styles) and l08 toon: boss is off the right edge / only partly visible at spawn+4 s (camera not framing the boss; l02/l03/l05/l06/l09/l12 show only a knocked-down sprite or silhouette at the edge). Camera boss-framing in src/render or src/sim.
- l01 toon: Ned (left) and a bystander NPC overlap Lou; fight reads fine, but HUD "PICK UP" stage sign is hidden under HUD panel (toon l01 top-left).
- pixel16 (all levels): boss name above the bar is tiny (6 px-ish) and low contrast, almost unreadable at 480x270 in contact sheets (l01, l02, l03, l09).
- l13 toon: the PA/"…ING" yellow banner is clipped behind the boss bar's left end (top-left, under the HUD panel); no PA banner collision with the boss bar elsewhere.
- l10 pixel16: boss (Ferret Captain) renders fine but bar sits over the starry sky, ok; the left fencer at the screen edge is clipped (acceptable).
- Per-level screenshots (`lNN-<style>[-b].png`, `contact-<style>.png`) refreshed in both styles (52 shots + 2 sheets, 0 failures) via an equivalent node driver (shots-levels.sh was not permitted to run here); title tile included.

### Fixes applied (boss sweep)
- Camera (src/sim/game.js `bossCamera`): while a wave lock holds with a boss alive, the locked window slides up to 260 px toward the Ned/boss midpoint (smoothed at 260 px/s, clamped to level bounds, lockHi follows so Ned stays bounded; returns to the lock origin on unlock, so GO logic is unchanged). Pure arithmetic, deterministic.
- Boss never leaves the frame: bosses are clamped 110 px inside the camera window in every state except enter/ko, and the entrance finishes at that same margin, so knockdowns no longer fling them off the right edge.
- Boss bar (src/ui/hud.js): dark backing plate with red border (x 504..1004, clear of the player panel ending at 482 and the score panel at 1018); pixel16 name is now pixel-font scale 4, white with ink shadow; toon name has a shadow.
- PA banner: with a boss bar up it settles below the plate (y 88) instead of under or behind it.
- Combo text: right-aligned directly under the score panel (y 106); no longer touches the score panel or boss plate. Backdrop signage (l07 "ROTISSERIE", l11 red sign) can still sit behind it; that art is outside the owned files.
- Tests: test/sim/camera-boss.test.mjs. npm test 387/387, lint:imports 0 errors, verify OK.
- Re-captures (same timing): out/shots/bossfix/boss-lNN-<style>.png (26) + bosses-toon.png, bosses-pixel16.png.

## Polish pass (boss framing + combo backing)
- Camera (`bossCamera`, src/sim/game.js): bias keeps the boss at <= ~70 % across the screen (`BOSS_MAX_FRAC`); tracks the boss in every state incl. ko; the entrance now eases toward the boss instead of jumping to the full offset. Arenas sit at level end, so the boss camera may overscroll up to 480 px past the lock origin (past `maxX`; backdrops tile). Cause of the old edge-hugging: the offset saturated at 220-260 px, then Ned and the boss drifted right together.
- Boss clamp now also covers `down`/`ko` slides (everything but `enter`) and stops at 80 % of the frame (`BOSS_EDGE_FRAC`, was frame - 110 px); the entrance completes at the same line so there is no teleport. Knockback distance is unchanged; Ned can still stand on the boss's right (about 220 px of room), so it is not an invisible wall.
- Combo text (src/ui/hud.js): subtle dark backing pill (rounded in toon, flat 70 % ink in pixel16) instead of moving backdrop signs. Signs repeat every bay on scrolling parallax layers, so no static position keeps x 900..1280, y 70..130 clear while scrolling. Stage art is unchanged.
- Tests: 3 cases in test/sim/camera-boss.test.mjs (down/ko clamp at the edge, camera settles <= 70 % or hits its range cap, determinism and bounds). Gates: npm test 411/411, lint:imports 0 errors, verify OK (5/5 botplay), build, smoke:web, pages:check OK.
- Sweep re-shot at spawn+4 s and +9 s (26 + 26, no failures) in out/shots/polish/ (with sheets); the +4 s shots replace docs/screens/boss-lNN-<style>.png and both bosses-*.png sheets.
- Remaining: in a bot run the boss still reaches ~80 % (the clamp line) for part of l03, l04, l06, l07, l08, l11, l12 when the bot keeps pushing it right, because the camera range is capped; l09/l13 boss fights can show small boss sprites at the edge in pixel16. Not fixed: the other boss-bar/pixel16-name items above.
- Boss polish 2: the autopilot now fights a locked-arena boss from the screen-centre side (spot = boss.x ∓ reach, no more walking right into a pinned boss) and a boss pinned on the 80 % line steps back to 70 % (`BOSS_HOME_FRAC`, src/sim/game.js); pixel16 draws the l09 Tripper Dipper (x1.6) and l13 Pete (x1.25) boss sprites larger (`PIX_BOSS_SCALE`, src/render/renderer.js; toon and ally Tripper unchanged). Tests: test/sim/autopilot-boss.test.mjs. Boss shots + both sheets regenerated.
