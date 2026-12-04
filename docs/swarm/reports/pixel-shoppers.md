# pixel-shoppers report

## What I built
- `src/pixel/chars/shoppers/human.js`: parametric 16-bit human builder (`drawPHuman`) on a "pen" (`makePen`) that routes every rect through a spin-squeeze and an exact 90° lie-down transform (no canvas rotation, so no anti-aliasing). Rig = 2-segment legs/arms, rounded shaded torso, head with face (eyes, brows, nose, mouth, glasses, shades, stache, beard, cheeks, blush), 8 hair styles, per-mood faces. Discrete frames: 4-frame walk, 2-frame idle, 3 steps per attack/throw, 2 for hurt/getup.
- `src/pixel/chars/shoppers/props.js`: signature props (cart, sample tray, coupon fan, bulk pack, Rx slip, tissue box + germs, crutch, lug wrench, flour sack, wreath, lunch box, blender, pallet jack; boss stanchion, soda scepter, sample pile tray, receipt whip, lunch bags) and hats (cap, hard hat, beanie, baker hat, hot-dog crown, supreme hat, candle hat, bandit mask).
- `src/pixel/chars/shoppers/specs.js`: 13 regulars (44–50 px) + 6 bosses (58–76 px), palette names only. `src/pixel/chars/shoppers.js` exports `PCHARS` (19 entries, `{id,height,width,draw}`).
- `test/pixel-shoppers.test.mjs`.

## Verification evidence
- `node test/pixel-shoppers.test.mjs` → `pixel-shoppers ok; chars 19 max rects 549`. It checks all 16 POSES + a bogus pose × 5 phases × 3 times for each char via the raw builder (throws surface), integer rects only, palette colours only, idle bounds vs height, <1500 rects/frame.
- Looked at 3 contact sheets (`out/shoppers-idle.png`, `out/poses.png`, `out/faces.png`, made by `out/sheet.mjs`, a node-side PNG renderer): all 19 are distinct and readable; lying and attack poses read.

## Deviations from the contract
- `draw` swallows exceptions (never throw), so the test calls `drawPHuman` directly. Characters import `bipedPose` from `src/art/biped.js` (pure, shared) and quantise it.
- Not checked in the real gallery (`?pixel=1`); pixel-render may not have landed.

## Mistakes I made and how I fixed them
- Sweat drop added `y0` twice (y≈-82): found by the bounds assertion. Props (lug wrench, soda scepter, stanchion) covered faces in idle: moved them forward/down.

## Learnings for a future agent
- Write all rects through the pen so lying/spin work; never use ctx.rotate for pixel art.
- Face features need to scale with `u` (done for eyes/mouth); heads on bosses (u≥1.4) still look a bit blank at 1×.

## Requests for other modules
- Renderer should mirror for `face`, and handle `a.flash` (builder ignores it). If `a.variant`/`hp01` are needed, tell me.
