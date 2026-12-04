# art-heroes report

## What I built
- `src/art/chars/heroes.js` exports CHARS: ned, super-colby, cujo, kujo, tripper-dipper (variant `hypnotised`: spiral eyes, sleepwalker arms), lady-melanie, sam-wilner, dumb-bunny.
- `src/art/chars/heroes/rig.js`: shared humanoid rig on `bipedPose()` (foot grounding, lie, spin, fly), shared `expr()` face states, `safeDraw()` (never throws in game).
- `heroes/ned.js` (star: swinging coat tails, glinting glasses, pill-bottle bandolier, name tag, cowlick, per-pose faces), `heroes/cast.js` (cats, Melanie, Sam, Bunny), `heroes/dogs.js` (quadruped trot/lunge/bark shockwave).
- Colby `special` = horizontal flying cape-dash; Cujo/Kujo `special` = bark rings.
- `test/art-heroes.test.mjs`: every char x pose x phase x variant with a mock ctx; no throw, no NaN, draws something.

## Verification evidence
- `node test/art-heroes.test.mjs` passes (max about 176 moveTo/lineTo/arc ops per frame in the mock; counts sub-path segments, shapes are about 40-50).
- Gallery screenshots via om1 (`out/shots/ned.png`, `cujo.png`, `colby.png`, `heroes-mod.png`, `tripper-hyp.png`): no console errors, all 16 poses distinct and readable.

## Deviations from the contract
- None known. Kujo/Cujo heights 98/96 and widths 150 are my choice.

## Mistakes I made and how I fixed them
- Dog cape was drawn under the torso (invisible) and collar under the skull; moved both on top.
- Rig first had leg joint offset +8 (feet below ground); fixed to hip joint at hipY so idle feet sit at y=0.

## Learnings for a future agent
- Mock-ctx smoke test catches NaN and throws cheaply before screenshots.
- `globalThis.__heroesError` holds the last swallowed draw error; set `globalThis.__HEROES_STRICT` to rethrow.

## Requests for other modules
- Not re-checked after final tweak: Colby fly-cape length, Sam/Lady Melanie/Dumb Bunny non-idle poses (only idle viewed). Sprite-override hook not exercised by me.
