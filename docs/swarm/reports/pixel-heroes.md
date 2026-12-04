# pixel-heroes report

## What I built
- `src/pixel/chars/heroes/rig.js`: shared rect-only rig. `mapper` (none / rot = lying on back / vflip = belly up), outlined polyline limbs with highlight and shade edges, sprite blitter with run merging, lean shear and half-width spin, `humanFrame` pose table, `drawHuman`, eye and mouth overlays.
- `ned.js`: Ned, 48 px. Lab coat, bandolier, name tag, teal shirt and maroon tie, glasses, cowlick, moustache, navy slacks, white sneakers. All 16 poses plus unknown-pose fallback. The pill-bottle prop shows in the throw windup. A sweat drop appears at hp01 < 0.25.
- `cast.js`: Super Colby (34 px, fluttering cape), Tripper Dipper (39 px, tail, `hypnotised` = spiral eyes, arms out, drooped head), Lady Melanie (42 px, cup hat), Sam Wilner (48 px, scarf and badge patch), Dumb Bunny (31 px, cross-eyed).
- `dogs.js`: Cujo and Kujo, ~28 px quadrupeds with 4-frame trot, bite lunge, pounce, belly-up down/ko, howl special, play-bow taunt, sitting calm. Kujo has red eyes and spiked collar.
- `heroes.js` exports `PCHARS` for all 8 `CHAR_IDS.heroes`.

## Verification evidence
- `node test/pixel-heroes.test.mjs`: 8 ids x 17 poses (16 + bogus) x 3 phases x 2 times (+ hypnotised variant). It checks integer-only fillRect, PAL-only colours, no other ctx calls, a feet-box bound (maxY <= 3), cost < 900 rects, and sprite grids rectangular with legends in PAL.
- `npm test`: 314 pass, 0 fail. `node tools/check-imports.mjs`: 0 errors.
- Looked at contact sheets (3-4x, `out/pxsheet.mjs`, a node PNG writer): Ned, cast, dogs.

## Deviations from the contract
- No `palette` field on entries (not required for pixel chars). Heights are 48/34/28/28/39/42/48/31. Dog height is 28 against the vector 96*0.3.
- Pixel poses are discrete frames, not the vector `bipedPose` curves.

## Mistakes I made and how I fixed them
- Sprite rows of the wrong width (Tripper, Melanie, Bunny): caught by a row-length check, now enforced in the test.
- Lying poses dipped below the ground (cape, tail, dangling arm): lift per look, skip back extras when lying, tighter KO arm; test bound set to maxY <= 3.
- Dog legs splayed like stilts (foot offsets were absolute): scaled by 0.4.

## Learnings for a future agent
- Build characters from a sprite torso + head and stamped-line limbs. One `mapper` covers lying and vflip without transforms.
- Check legends and widths with a script before rendering anything.

## Requests for other modules
- The renderer must mirror (not me) and handle `flash`; I ignore `a.flash` and `a.face`.
- The gallery should show a hypnotised Tripper Dipper (`variant:'hypnotised'`).
