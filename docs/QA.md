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
