# art-villains report

## What I built
Nine villains in `src/art/chars/villains.js` (merges + `safe()` wrapper, never throws; `a.strict` rethrows for tests) with parts in `src/art/chars/villains/`:
- `rig.js`: shared `biped()` (uses `bipedPose`, lie/spin/calm bag, optional weapon, noLegs/seat options), `quad()` + `quadPose()` (own gait honouring all POSES), `eye()` mood faces, `tail()`, `bag()`.
- `ratface.js`: rat head shared by Pete and rat-grunt.
- `pete.js`: `pete` (190 px, hunched, huge mauve ears, glowing red eyes, scrap armour; rage glow below 34% hp) and `variant:'forklift'` (yellow forklift, rolling wheels, mast/forks lift, pallet that is thrown away on throw/attack3, tips back on down/ko).
- `gang.js`: rat-grunt (110), fencing-ferret (140, wire mask, foil), ferret-captain (210, tricorn, sabre, scaled 1.42), parkway-raccoon (150, hoodie, ringed tail), big-ringtail (235, tank top, gold chain, scaled 1.5), toilet-hat (185, toilet on head, plunger).
- `beasts.js`: fox (quad, 130; `variant:'chicken'` carries a roast chicken in its mouth), waste-beast (quad, 235; lion body and mane, two swaying goat heads, two snake tails, green slime blotches).

## Verification evidence
- `node test/villains.test.mjs`: all 9 ids x all 16 POSES + bogus x 5 phases (+ pete forklift) drawn with a fake ctx: no throw, balanced save/restore, no NaN args. Max fill+stroke calls per frame: waste-beast 118 (~59 shapes), forklift 109, pete 83, others 53-80.
- Gallery screenshots viewed (out/shots/villains-*.png): module idle, walk and attack1 sheets, fox, waste-beast and pete-forklift char sheets (no console errors). Strikes read clearly; down/ko lie flat; calm shows the white bag.

## Deviations from the contract
- Waste Beast has about 59 shapes (limit said ~60): at the edge. Forklift ~55.
- Boss scaling uses `ctx.scale` inside own save/restore, so outline is thicker for captain/ringtail (4.3-4.5 px).

## Mistakes I made and how I fixed them
- Quad body was first drawn at the feet (forgot translate to body centre); fixed in `quad()`.
- Mistook the neighbouring gallery cell's fox tail for a bug; verified numerically with a recording ctx. Shortened the fox tail anyway.
- Goat necks were too long (read as bones); shortened and thickened.

## Learnings for a future agent
- Gallery `?char=` cells are 160 px wide: wide quadrupeds overlap neighbours; use `?module=` or a recording ctx to debug placement.
- Count shapes as fill+stroke/2; `shape()` issues both.
- Weapon angle mapping in `biped()` is `1.57 + (shoulder+elbow - 1.55)*0.5` so strike is horizontal.

## Requests for other modules
- None. If the renderer wants hit boxes: forklift extends about -70..140 px in x (mast/forks beyond `width: 90`); set Pete forklift width ~170 in defs.
