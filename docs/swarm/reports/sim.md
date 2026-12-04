# sim report

## What I built
- `src/lib/brawler25d.js`: generic engine (rng, actor kinematics, depth-tolerant hit boxes, attack tokens, surround slots, camera with lock/GO, wave director, dialogue queue, projectiles, props, pickups, hazards). API in header comment.
- `src/sim/roster.js` (TUNING, HERO, ENEMIES incl. 13 bosses + toilet-hat, ASSIST, PICKUP), `src/sim/game.js` (createGame; accepts `unlockedAssists`, snapshot per 4.5 with `fx: []`, bus events per 4.6), `src/sim/autopilot.js` (snapshot-only bot, skill 0 novice, 1 competent, 2 strong).
- `src/levels/difficulty.js` and `size.js`: new branch for `waves[].spawns[].count` levels (difficulty sets level mods hpScale/speedScale/dmgScale/cooldownScale/maxTokens; size scales length, wave `at`, prop/pickup/npc x, counts). Old shapes untouched.
- Tests: test/sim/sim.test.mjs, test/sim/fixtures/arena.json, test/lib/brawler25d.test.mjs, test/system/botplay-contract.test.mjs (now l01-pharmacy).

## Verification evidence
- `node tools/botplay.mjs --level <id> --seeds 1,2,3,4,5` is 5/5 for all 13 levels (default skill 1), slowest L13 at about 154 s of 180. Skill 0 clears 0/5 on L1 and L13.
- `npm test`: 289 pass, 0 fail. `npm run lint:imports`: 0 errors.

## Deviations from the contract
- Wave `dialogue` and level `outro` freeze play like intro; win outcome is set after the outro finishes.
- Hard/insane at L13 are not bot-clearable (only medium is required).
- Extra snapshot fields beyond 4.5: cam.lockLo/lockHi, player.vy/special/atkN, actor atk/windup/charging, projectile team.
- Level mods on the level object (hpScale etc.) are how difficulty reaches the sim.

## Mistakes I made and how I fixed them
- Camera snapped ~600 px on unlock; added a 700 px/s follow limit, so GO now lasts.
- Bosses were too tanky (L13 172 s); scaled boss hp by 0.78 and hero damage/speed up slightly.

## Learnings for a future agent
- Bot needs button press edges: it alternates attack each call. The sim buffers presses 0.18 s.
- Charges lock the lane at windup start; a lane change of 40 dodges.

## Requests for other modules
- tools/check-imports.mjs strip() mis-reads the generated header of src/levels/index.js (`src/levels/*.json` opens a block comment up to the later `/** ... */`), so `LEVELS` looks unexported. I used a namespace import in game.js as a workaround; fix the header text in tools/gen-level-index.mjs (avoid `/*`) and restore the named import.
