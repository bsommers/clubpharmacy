# factory-tools report

## What I built
In /datanapps/game-factory-wt-ss25d (branch feat/sidescroller-2.5d, one commit, not pushed):
- `tools/remote/rexec.sh` (host: REXEC_HOST, else factory.config.json `remote.host`, else exit 2 with a message), copied into web scaffolds (`scaffold.mjs` copyWebTools), `docs/REMOTE.md`, README tools row, PLAYBOOK section 13, optional rule 13 in `swarm/templates/SWARM.md` preamble.
- `project.new` into a dir holding only dot-entries (`existingDirProblem` in core.mjs; refuses non-dot content, committed `.git`, existing `.gitignore`).
- Style preset `styles/presets/toon-2.5d-brawler/` (+THEMING.md), KNOWN_GAMES "Mams Club", golden recommend case, STYLES.md row, preset-count tests 11 to 12.
- `tools/web/vector-sheet.mjs` and `tools/web/model-to-sheet.mjs` (both ship to scaffolds as tools/*.mjs), skill `skills/sprite-sheets-from-vectors-and-models.md` (+ regenerated INDEX.json and claude skill file), `test/sprite-sheets.test.mjs`.

## Verification evidence
- vector-sheet on clubpharmacy heroes.js (8 chars) and villains.js (9): 16 poses x 8 frames each, contact.png looked right; empty CHARS exits 0 with a note; throwing draw exits 1.
- model-to-sheet on dumb-bunny GLB (no clips: idle rest row) and perring-parkway-pete (3 clips: rows running/walking/boxing_practice, faces screen-right, transparent). Needs `--vendor <game>/vendor/three` when run outside a game.
- Full factory suite locally: 364 tests, 0 fail. Via om1 rexec: 329 tests, 2 fail, both rexec artifacts (rsync excludes `.claude/` so the claude-skills INDEX check fails; no `.git` remotely so the pycache check fails). Both pass locally.

## Mistakes and fixes
- vector-sheet first used spawnSync for Chrome, which froze the Node HTTP server it was serving from (120 s timeout). Fixed with async spawn (`runNode`).
- New skill triggers ("character sheet", "pose sheet") stole the guide route for "animate a character with poses"; trimmed triggers.
- `HOST` regex initially allowed a leading `-` (ssh option injection); now must start alphanumeric.

## Learnings
- rexec of the factory itself cannot validate checks that depend on `.git` or `.claude/` (excluded from sync); judge those locally.
- Regenerate skills/INDEX.json via `writeGenerated()` after adding a skill.
- Sheet JSON anchors: feet at (frameW/2, frameH-7%); `--frame WxH` if a weapon/tail clips.
