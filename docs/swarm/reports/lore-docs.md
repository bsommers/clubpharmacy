# lore-docs report

## What I built
- `src/lore/lore.json`: lore/v1, world block, all 36 CHAR_IDS (8 heroes, 9 villains, 19 shoppers) with roles
  (1 player, 2 ally, 3 npc, 13 boss, 17 enemy) and one-to-two-sentence descriptions. `art: []` everywhere.
- `README.md`: replaced the scaffold text with pitch, features, controls, 13-level table with bosses, run/build/verify, credits, `<!-- screenshots -->` marker.
- `docs/HOW-TO-PLAY.md`, `docs/STORY.md`.
- `ARCHITECTURE.md` §10 updated to describe what was delivered.

## Verification evidence
- `node tools/validate-lore.mjs` -> `lore OK: 36 characters, world "Mams Club: Ned the Pharmacist"`.
- Set check: lore ids equal `CHAR_IDS.heroes+villains+shoppers` (no missing, no extra).
- `node tools/serve.mjs 4791` served `/` and `/README.md` with HTTP 200 (server stopped after the check).
- Not run: `npm test`, `npm run verify`, `npm run build` (not in my scope; no rexec run needed for docs).

## Deviations from the contract
- Brief says open http://127.0.0.1:8080/. The server defaults to port 4781 (`tools/serve.mjs`), so README and HOW-TO-PLAY use 4781.
- `src/story/dialogue.js` (ending text, tips, `PA_LINES`) from ARCHITECTURE §10 was not written; the brief's task list did not include it and nothing imports it.

## Mistakes I made and how I fixed them
- First draft of HOW-TO-PLAY said a bag does 8 damage to non-curable shoppers in a way that read as punching; reworded to match §4.2.
- Initially wrote "npm install" in README; removed (zero dependencies, no install step).

## Learnings for a future agent
- The README scaffold already existed; the port line in it (4781) was the source of truth.
- Roles need one value per character, so dual-role characters (Tripper Dipper, Kujo) are marked boss.

## Requests for other modules
- lore/sim/render-ui: if the game should be on 8080, change the default in `tools/serve.mjs` (architect/qa); otherwise leave as is.
- story: whoever needs `PA_LINES` or ending text should ask for `src/story/dialogue.js`.
