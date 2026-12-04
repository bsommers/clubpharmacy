# levels report

## What I built
- 13 level JSONs `src/levels/<id>.json` (L1 tutorial 4 waves ... L13 7 waves), `level01.json` deleted.
- `src/levels/level.js` `validateLevel(level) -> string[]` (array also carries `.ok`/`.errors` for tools/validate-level.mjs).
- `tools/gen-level-index.mjs` (`--check` for staleness) -> generated `src/levels/index.js` (`LEVELS`, `getLevel`).
- `test/levels/levels.test.mjs`. Level data was produced by a scratch generator (not kept); the JSON files are the source of truth now.

## Verification evidence
- `node --test test/levels/`: all pass (validation of 13 files, index.js == JSON, ramp, negative cases). `npm run lint:imports`: 0 errors.
- `node tools/validate-level.mjs src/levels/l13-loading-docks.json` -> OK.
- Botplay NOT run: src/sim/game.js never contained "brawler25d" while I polled (~6 min). Levels are unverified against the real sim.
- `npm test` has one failure outside my files: test/system/botplay-contract.test.mjs main.js autostart (`c.addEventListener is not a function`).

## Deviations from the contract
- Level `length` = last wave `at` + 1500 (so the boss lock [at, at+1280] fits). Validator enforces `at + 1280 <= length` and waves >= 640 apart.
- Boss ids (e.g. `kujo`, `tripper-dipper`) are allowed as spawn types though they are in CHAR_IDS.heroes.
- L3, L8, L11 use some enemy types beyond the §4.3 level column (the table has no entries for them); L12 has a `dialogue` on the toilet-hat mid-boss wave.
- Validator requires intro/outro 2-5 lines, 3-7 waves.

## Mistakes I made and how I fixed them
- First validator rejected `kujo` as a foe; fixed by adding BOSSES values to FOE_TYPES.
- Initial lengths too short for the boss lock window; fixed.

## Learnings for a future agent
- tools/validate-level.mjs expects `{ok, errors}`; the task asked for `string[]`, hence the hybrid return.
- Rerun `node tools/gen-level-index.mjs` after editing any JSON (test fails if stale).

## Requests for other modules
- sim: once real, run `node tools/botplay.mjs --level <id> --seeds 1,2,3,4,5` per level and tune wave counts in the JSONs (or tell me).
- sim: handle `waves[].dialogue`, `npcs`, `unlocks`, `playerStart`, spawn `z` per §7; `variant:'forklift'` for Pete is a sim concern.
