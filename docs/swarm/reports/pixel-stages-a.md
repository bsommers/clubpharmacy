# pixel-stages-a report

## What I built
- `src/pixel/font.js`: `drawText(ctx,str,x,y,color,{size:'small'|'big',align,shadow})` (3×5 and 5×7, A-Z 0-9 and `. , ! - & $ % ' : / ? +`), plus `measureText`, `fontHeight`.
- `src/pixel/stages/_tiles-a.js`: shared helpers (`bake`, `scroll`, `blk`, `disc`, `sign`, `rack`, `pallet`, `wallBase`, `ceilingStrip`, `farRacks`) and `makePStage(cfg)`. It builds a PSTAGE with: sky bands, parallax layers (0.3 ceiling/truss/tubes, 0.55 distant racks), a 384-px periodic wall strip scrolled at 0.78, a per-row perspective tile floor (checker, seams, lanes, specks) and a sparse hanging-sign foreground at 1.2×.
- L1–L7 `PSTAGE`s, each with the vector stage's identity, signage and palette:
  - L1 pharmacy: counter windows, PICK UP / DROP OFF, pill wall, FLU SHOTS fridge.
  - L2 main store: tall racking, paper pallets, electronics.
  - L3 cafe: DOG HOUSE stand, soda fountain, menu board, checker floor.
  - L4 tire shop: open bays showing a parking lot, tire racks, yellow lane line.
  - L5 specials: starbursts, bunting, chasing marquee bulbs.
  - L6 customer service: RETURNS counter, a ticking NOW SERVING board, queue stanchions, box towers.
  - L7 rotisserie: oven with spinning birds, heat lamps, HOT & READY.

## Verification evidence
- `node --test test/pixel-stages-a.test.mjs` passes 8/8. For 4 camera positions per stage it checks that every `fillStyle` is a PAL colour, all rect coordinates are integers, more than 300 rects are drawn, and at least 12 colours are used. It also checks that font output is palette-only. `node tools/check-imports.mjs` reports 0 errors.
- Viewed node-side renders (`out/pxrender.mjs`, which writes a ppm; convert it with ImageMagick). The renders are `out/m1.png`, `out/m2.png` and `out/l01.png`. All 7 stages are legible at 1× and 3×.
- I did not test the real canvas path (`bake` with `document`) in a browser.

## Deviations from the contract
- None. The hanging-sign foreground is opaque, because the palette has no alpha. `drawSky` is provided on every stage.

## Mistakes I made and how I fixed them
- Passed a bare ramp name (`'red'`) to `flat()`, which takes a full shade name. The palette test caught it. I also fixed some leftover scratch code in the floor-lane and `farRacks` helpers.

## Learnings for a future agent
- Wall space: a screen x of `X - round(camX*0.3*0.78)` is used, and strips are 384 px periodic with 3 bays of 128. Keep per-bay content inside its bay so the seam repeats cleanly.
- `bake()` falls back to direct drawing when there is no DOM, so stages can be rendered with a stub ctx (see `out/pxrender.mjs`).

## Requests for other modules
- pixel-render: call `drawSky` first, then `layers`, `drawBackWall(ctx,camX,pv,t,len)`, `drawFloor`, and `drawForeground` after the actors. Please pass `t` in seconds, because the dynamic bits (lamps, marquee, NOW SERVING, rotisserie) use it.
