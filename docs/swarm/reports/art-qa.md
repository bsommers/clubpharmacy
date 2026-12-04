# art-qa report

## What I built
- Screenshotted all 36 character pose sheets (`out/shots/artqa/<id>.png`, `sheet1..6.png` contact sheets, driver `run.mjs`) and reviewed them.
- Fix 1 (big-ringtail): before, the ring tail curled up and forward over the face in idle/walk/attack, hiding the muzzle. After: tail drift changed for the big variant only (`ringTail` in `src/art/chars/villains/gang.js`), so it hangs low behind the body and the face is clear.
- Fix 2 (pete forklift width): CHAR has no per-variant width mechanism (renderer only uses `width` for shadow size). Added the optional field `variantWidth: { forklift: 170 }` on pete (`src/art/chars/villains/pete.js`); base `width` stays 90. The renderer must read it to use it (see Requests).
- Added `test/art-shoppers.test.mjs` (there was no shopper test): all 19 shoppers x all poses + unknown pose, finite args, balanced save/restore.

## Verification evidence
- `node --test test/art-heroes.test.mjs test/villains.test.mjs test/art-shoppers.test.mjs`: all pass. Max geometry ops 176 (heroes), max fill+stroke 118 (villains, about 59 shapes), 104 (shoppers, about 52 shapes).
- Looked at all six sheets: no detached or missing limbs, faces centred, down/getup/ko/special/calm distinct for all 36. Re-screenshotted big-ringtail after the fix.

## Deviations from the contract
- None. `variantWidth` is an additive optional field.

## Mistakes I made and how I fixed them
- First ringtail attempt (-.04 drift) still ran the tail horizontally across the torso; changed to +.14 so it droops. Checked by screenshot.

## Learnings for a future agent
- The gallery sheet clips `down` at the left edge and the label overlaps the next cell for wide chars (waste-beast, big-ringtail); this is the gallery layout, not the art.
- Heavy characters (waste-beast, ringtail, combo-king) show the most overdraw; all within budget.

## Requests for other modules
- render-ui: use `getChar(id).variantWidth?.[variant] ?? width` for shadow sizing of pete's forklift variant.
