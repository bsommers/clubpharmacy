# pixel-render report

## What I built
- `src/render/renderer.js`: `style` option + `setStyle()`/`style`; pixel path draws stage/actors/props/pickups/projectiles/hazards into a 384x216 buffer via `projectPx`, `getPChar`/`getPStage`/`PPROPS|PPICKUPS|PPROJECTILES`, same z/y depth sort, 2-step depth (`pixelDepth`), pixel shadows/HP bars, integer shake, then nearest upscale. Particles/popups/flash stay hi-res on the main canvas. Placeholder fallbacks for missing art; `opts.makeBuffer` injection for tests.
- `src/ui/hud.js`: `setStyle('pixel16')`: square 4px-grid panels/bars, nearest-neighbour pixel portraits via `getPChar`, pixel font if `src/pixel/font.js` exposes `drawText|pixelText|drawPixelText(ctx,str,x,y,{color,scale,align,outline})`, else bold monospace.
- `src/main.js`: menu Options "Art style" (Toon / 16-bit, setting key `style`), `?style=pixel16|toon`, `applyStyle()` (renderer, hud, `audio.setFlavor('chip')` if present).
- `tools/gallery/index.html`: `?pixel=1&zoom=N` for `char`, `module`, `stage`, `props` views (low-res buffer, nearest blit).
- Fix: `tools/gen-level-index.mjs` header reworded (no `/*`), regenerated `src/levels/index.js`; `src/sim/game.js` back to `import { LEVELS } from '../levels/index.js'` (lint passes).
- `test/render/pixel.test.mjs` (3 tests).

## Verification evidence
- `npm test`: 312 pass, 0 fail. `npm run lint:imports`: 0 errors, 1 warning (optional `../pixel/font.js` not present yet).
- shot.mjs --strict (swiftshader, om1 via rexec) toon+pixel16 on l01, l05, l11 with bot, plus l02 pixel: ok, no console errors. Shots in `out/shots/pixel/`. Gallery heroes/stage pixel shots render.
- Viewed pixel l05 + gallery heroes: pixel HUD and upscale correct. Art is still placeholders (purple pillar) because src/pixel/chars/stages are stubs; real art not yet visible.

## Deviations from the contract
- Particles/popups/flash drawn at 1280x720 over the upscaled frame, not in the low-res buffer.
- Pixel font API unknown (font.js missing); guessed entry points above.
- `audio.setFlavor` not present in audio; call is optional-chained.

## Mistakes I made and how I fixed them
- Used non-existent palette names (`lime3`, `gold3`, `ink5`); replaced with `green4`, `yellow3`, `white3/4`.
- First test looked for call objects; mock ctx records names only.

## Learnings for a future agent
- Pixel mock tests need `opts.makeBuffer` (no DOM/OffscreenCanvas in node). Screenshot scripts must live inside the repo to be synced by rexec.

## Requests for other modules
- pixel-stages-a: `src/pixel/font.js` should export `drawText(ctx,str,x,y,{color,scale,align,outline})` (or tell me the name).
- audio: add `setFlavor('chip'|'default')`.
- pixel art owners: re-shoot once real art lands.
