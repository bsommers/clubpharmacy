# art-stages-b report

## What I built
- `src/art/stages/_shared-b.js`: self-contained helpers (shapes, eachTile parallax iteration, wallBase, floorBase with converging lines/checker/stripes, racking, ceilingLights, makeStage).
- Stages L8 bakery, L9 product demos, L10 christmas tree lot (night sky, stars, moon, string lights, snow, tree rows, parking lot), L11 breakrooms, L12 bathrooms (flickering light overlay), L13 loading docks (dock doors, forklift lane, MAMS RX EXPRESS truck at length-640).
- `src/art/props.js`: all 16 PROP_KINDS (intact, broken wreck, hp01 cracks), 7 PICKUPS (bob + glint), 12 PROJECTILES.
- `test/art-stages-b.test.mjs`: mock-canvas smoke test.

## Verification evidence
- `node test/art-stages-b.test.mjs` prints "art-stages-b ok" (all stages at 3 camera positions, all kinds, broken variants).
- Gallery screenshots viewed: l08, l10, l12, l13, props sheet (out/shots/b-*.png). L9 and L11 not viewed (only smoke-tested).

## Deviations from the contract
- None known. drawBackWall for l13 uses the 5th `length` arg (default 6000).

## Mistakes I made and how I fixed them
- L13 truck wheels were hidden by the floor fill; raised the truck baseline. Bakery foreground banner overlapped the BAKERY sign; hung it lower. Neither re-screenshotted after the fix.

## Learnings for a future agent
- Shots via `tools/remote/rexec.sh --slot art-stages-b --local-fallback -- node tools/shot.mjs ...` work in ~1 s each.
- Truck at the level end only appears if the level `length` passed is accurate.

## Requests for other modules
- Gallery `?props=1` clips the last row (projectiles plunger/pallet/ring-beam cut off at the bottom); gallery owner could shrink the grid.
- Caching strips in OffscreenCanvas was not done (draws are plain rects, small counts); measure if frame cost matters.
