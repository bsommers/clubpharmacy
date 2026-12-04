# qa report (2026-12-04)

## What I built
- `docs/QA.md` (gates, bugs, notes), `docs/screens/` (title + 13 levels × 2 styles, second moments `-b`, two contact sheets),
  README "Screenshots" section at the marker. Helper scripts in `out/qa/` (run2/run3/post/mkfixed .mjs).

## Verification evidence
- `npm test` 348/348; `lint:imports` 127 files 0 errors; `validate-lore` OK; `verify` all 13 levels 5/5 + menu smoke 23 steps; `build` OK (457 KB).
- 26 `--strict` shot runs, errors `[]` in all.

## Deviations from the contract
- Level shots use a QA-only patched copy of main.js (`out/qa/fixed/`) because of bug 1 below; no source file was changed.

## Mistakes I made and how I fixed them
- First screenshot pass used `?autostart=1&level=…` on the real page; every shot was an instant "Stage clear". Found the
  cause (async LEVELS race), retook everything via the patched copy and verified score/time differ per level.

## Learnings for a future agent
- Never trust screenshots at identical time/score; check `__game.t` and `snapshot().score` via `--eval`.
- shot.mjs `--frames N` writes `name-001.png...`; `post.mjs` renames them.

## Requests for other modules
- `src/main.js:41,:168` await LEVELS before autostart (details in docs/QA.md bug 1). Owner: render-ui.
- `src/ui/hud.js:16` pass `color` as 5th arg to pixel `drawText` (bug 2). Owner: render-ui.
- Pixel l10 stage bottom-edge noise strip (bug 3). Owner: pixel-stages-b.
