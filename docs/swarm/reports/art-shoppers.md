# art-shoppers report

## What I built
- `src/art/chars/shoppers/human.js`: parametric human drawer on `bipedPose` (design height 165, scaled by `spec.h`; fields for body width, skin, hair style, outfit hooks `back/body/top/front/prop/drop`, mood faces driven by pose, patient `calm` = happy face + hearted Rx bag).
- `props.js` (cart, sample tray, coupon fan, 48-roll pack, Rx slip, tissue box, crutch, lug wrench, flour sack, wreath, lunchbox, blender, pallet jack, hats), `regulars.js` (13 specs), `bosses.js` (6 bosses: Lou with stanchion, Combo King hot-dog crown and soda scepter, Sample Hog Supreme, Return Ranter receipt whip, Cake Colossus tiered cake body, Lunch Thief), `shoppers.js` exports `CHARS` (19 ids = CHAR_IDS.shoppers).
- Heights 148-176 regulars, bosses 190-260.

## Verification evidence
- `node --check` on all files; proxy-ctx script drew all 19 chars x 16 poses + unknown pose x 4 phases: no throws, save/restore balanced, max ~104 fill/stroke calls (about 50 paths).
- Gallery `?module=shoppers`, `?char=coughing-patient`, `return-ranter`, `cake-colossus` viewed; no page errors.

## Deviations from the contract
- Outlines scale with `spec.h/165` (bosses have slightly thicker lines).
- `draw` wraps in try/catch, so a bug is silent in the gallery.

## Mistakes I made and how I fixed them
- Cake tiers overlapped the head; lowered the tiers. Calm face was too subtle; added a bobbing heart.

## Learnings for a future agent
- Props are drawn in a hip-origin frame (ground at y=+74, see `GY`); `held()` aligns an item to the arm.

## Requests for other modules
- None. Sim should use `calm` pose for cured patients (bag appears only for `patient` specs).
