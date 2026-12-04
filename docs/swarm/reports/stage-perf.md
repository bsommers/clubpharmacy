# stage-perf report

## What I built
- `tools/perf-stages.mjs`: headless Chrome (via tools/shot.mjs `--eval`) draws every stage 120 frames with camX 0→length-VIEW.w, timing sky+layers+backwall+floor+foreground including a raster flush (getImageData). Prints p50/p95/max/mean, flags p95>3 ms, writes `out/perf/stages-<gpu>[-tag].json`. Flags: `--gpu vulkan|swiftshader|both`, `--frames`, `--budget`, `--tag`, `--phases` (per-phase means for OVER stages; flushes between phases).
- Only two stages were over budget at baseline (vulkan/swiftshader p95): **l10 3.9 ms**, **l01 3.0-3.1 ms**. All others ≤ 2.1 ms.
- l10 (`src/art/stages/l10-christmas-trees.js`): star twinkle via globalAlpha; far tree layer drawn fill-only (one path per tree + snow caps + trunk fill; the 2px ink stroke was within a few RGB steps of the #0f2a24 fill, so invisible, but it was most of the raster cost). Unused `forest()` helper deleted.
- l01 (`src/art/stages/l01-pharmacy.js`): pill shelves (88 bottles per bay) and the vaccine-bay boxes/chairs batched into per-colour paths with identical draw order.

## Verification evidence
- After (`out/perf/stages-{vulkan,swiftshader}-after.json`): l01 p95 1.9 / 1.8 ms; l10 p95 3.0 / 2.9 ms (vulkan/swiftshader). No stage reports OVER (budget is `> 3`; l10 on vulkan is exactly 3.0, thin margin).
- `npm test`: 312 pass, 0 fail. `npm run lint:imports`: 0 errors (1 pre-existing warning, src/ui/hud.js optional import).
- Shots: `out/perf/l10-christmas-trees-after.png`, `l01-pharmacy-after.png` (gallery `?stage=..&cam=1800`) look correct. The "before" shots from the previous run are unusable for comparison (l10 one captured a package.json page, others at different cams); I did not do a pixel diff for 3 stages. Visual identity rests on reasoning (same geometry, same order, invisible stroke) plus the after shot.

## Deviations from the contract
- l10 layer 0 loses its near-invisible ink outline. Chosen over caching because blitting canvases was slower.
- Look-identity check is weaker than asked (see above).

## Mistakes I made and how I fixed them
- Previous run truncated `_shared-b.js` with a shell splice; it was restored from original and not touched again.
- Tried the batched `forest()` helper (one giant path): l10 went 3.9 → 6.9 ms. Tried cached chunk canvases: 9 ms (drawImage of 1.5k×280 costs ~5 ms on swiftshader). Both reverted.
- Chased l01 with text/shelf ablations; the real hotspot was the vaccine-cooler/chairs bay (k=2), not text or pills.

## Learnings for a future agent
- Cost is raster fill, not call count: strokes on overlapping shapes and large canvas blits dominate. Ablate (no-op parts) with `perf-stages.mjs` rather than guess.
- Without `--phases` l01 showed bimodal p95 (1.8 vs 3.2) run to run depending on flush pattern; measure without `--phases` for the budget number.
- p95 of l10 is near 3.0; further savings available in sky (0.5 ms), backwall (0.75 ms), layer1 trees (0.75 ms).

## Requests for other modules
- None. `text()` in _shared-a strokes every label (lineWidth ≥2, round join); a cached/filled-only option would help any stage with many labels.
