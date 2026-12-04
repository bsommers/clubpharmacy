# pixel-villains report

## What I built
`src/pixel/chars/villains.js` exports `PCHARS` for all 9 `CHAR_IDS.villains`: pete (variant `forklift`), fox (variant `chicken`), waste-beast, toilet-hat, fencing-ferret, ferret-captain, parkway-raccoon, big-ringtail, rat-grunt.
Files: `villains/rig.js` (discrete-frame `frame()`, `biped()`, `quad()`, outlined 3-tone `blk/multi/tline`, `eye`), `villains/gang.js` (rat head + 6 bipeds), `villains/pete.js` (Pete + rect-built forklift), `villains/beasts.js` (fox, waste beast with 2 goat heads and snake tails).
Rects only, PAL names only, integer coordinates, 1 px `ink0` outline, 4-frame walk, 3-stage attacks, 2-frame idle breathing. Every draw is wrapped in try/catch.
Heights: pete 54 (forklift ~64), rat-grunt 34, fencing-ferret 44, raccoon 47, toilet-hat 58, captain 64, big-ringtail 72, fox 38, waste-beast 74.

## Verification evidence
`node test/pixel-villains.test.mjs` -> `pixel-villains ok; max rects 660` (all ids x all 16 poses + bogus x 5 phases x variants: no non-rect calls, all colours in PAL, integer coords, bounds sane). `node tools/check-imports.mjs` 0 errors.
Looked at node-side contact sheets (`out/pv-sheet.mjs`, 2x scale) for idle/walk/attack1/attack3/hurt/down/taunt/jump/special/getup/attack2: readable silhouettes.
Not checked: the real gallery (`?pixel=1`) since pixel-render may not have landed; om1 screenshots were not run.

## Deviations from the contract
`flash` and `hp01` are mostly ignored (Pete only adds red sparks when `hp01<.34`); the renderer should tint on flash. Special is a squash/stretch fake spin. Fox/waste-beast `down` shows a flat body with stub legs rather than a flip.

## Mistakes I made and how I fixed them
Lying poses sank below the ground (tail/arms): lift by an extra 3 px and hide the tail when lying. Weapons pointed into the floor in walk/idle: clamped weapon direction in `biped()`. Test heredoc was blocked by the shell, so files were written via Write.

## Learnings for a future agent
Rotating by exactly -PI/2 keeps `fillRect` pixel aligned, so lying poses reuse the upright drawing. Colour specs like `'brown2'` are base shades; `tri()` derives shadow/light neighbours.

## Requests for other modules
Renderer: apply flash tint to pixel chars. Gallery owner: add `?pixel=1&char=<id>&variant=forklift|chicken`.
