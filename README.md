# Mams Club: Ned the Pharmacist

**[Project site and docs](https://bsommers.github.io/clubpharmacy/)** | **[Play in your browser](https://bsommers.github.io/clubpharmacy/play/)**

It is **Senior Day + Double-Coupon Day + Flu-Shot Day** at the Mams Club warehouse store, all at once. Perring Parkway Pete
hijacked the medicine truck and started a rumour that the pharmacy is out of everything. Ned the Pharmacist vaults the counter,
fights through 13 departments to the loading docks, and cures patients with prescription bags on the way.

A 2.5D side-scrolling beat-'em-up that runs in the browser. Zero dependencies, ES modules, Canvas2D cartoon vectors drawn at
runtime, procedural WebAudio sound. Mams Club is an original parody: no real brands, logos or superhero emblems.

## Demo video

About 80 seconds of the built-in bot playing: boss fights and store announcements, in both art styles.

[![Demo video: Ned fights Perring Parkway Pete at the loading docks](docs/media/demo-poster.png)](docs/media/demo.mp4)

[Watch the MP4](docs/media/demo.mp4) (or the [WebM](docs/media/demo.webm)). Re-record it with `node tools/record-demo.mjs --jobs 8 --segments "l01-pharmacy:toon:12@21,..." --out docs/media/demo.mp4`; `@N` lets the level run N game-seconds before recording starts.

<!-- screenshots -->
## Screenshots

Title plus all 13 departments, captured with the built-in bot playing (toon art, the default):

![Contact sheet, toon art](docs/screens/contact-toon.png)

The same levels in the 16-bit pixel art set. Switch with **Options → Art style** or load the page with `?style=pixel16`:

![Contact sheet, 16-bit pixel art](docs/screens/contact-pixel16.png)

Per-level shots live in `docs/screens/` (`lNN-toon.png`, `lNN-pixel16.png`, and `-b` for a later moment).

## Features

- **Two ways to win a fight**: punch shoppers, or cure patients. A prescription-bag throw calms a curable foe for bonus score.
- **13 departments**, each with its own stage art, enemies, hazards, boss and music.
- **Three-hit combo, jump attack, Flu-Shot Spin** (a 360° special that costs HP and grants brief invulnerability).
- **Assist allies** that unlock as you progress: Super Colby, Cujo and Tripper Dipper.
- **Bot-verified levels**: every level is clearable by the built-in bot (see `docs/BOTPLAY.md`).

## Controls

| Action | Keys |
|---|---|
| Move | Arrow keys or WASD |
| Attack (3-hit combo) | Z or J |
| Jump (jump attack when airborne) | X or K |
| Throw prescription bag | C or L |
| Flu-Shot Spin (special) | V or I |
| Assist (when the assist meter is full) | B or U |
| Pause | Esc or P |

## The 13 levels

| # | Department | Boss |
|---|---|---|
| 1 | Pharmacy | Line Cutter Lou |
| 2 | Main Store | Big Ringtail |
| 3 | Café | Combo King |
| 4 | Tire Shop | Kujo |
| 5 | Specials | Sample Hog Supreme |
| 6 | Customer Service | Return Ranter |
| 7 | Rotisserie | The Fox |
| 8 | Bakery | Cake Colossus |
| 9 | Product Demos | Tripper Dipper |
| 10 | Christmas Trees | Ferret Captain |
| 11 | Breakrooms | Lunch Thief |
| 12 | Bathrooms | Waste Beast |
| 13 | Loading Docks | Perring Parkway Pete |

## Run it

```sh
npm start          # serves the game on http://127.0.0.1:4781/ (no install step: zero dependencies)
```

Then open http://127.0.0.1:4781/ in a browser.

## Build, test and verify

```sh
npm test           # unit and integration suites
npm run verify     # bot plays every level; fails below the 80% bar (see docs/BOTPLAY.md)
npm run build      # single-file web build (dist/)
npm run smoke:web  # smoke-test the built file
```

`npm run package` produces a desktop build for the current platform.

## Credits

- Characters from the sibling games: Super Colby, Pete, Cujo and Kujo, Tripper Dipper, Lady Melanie, Detective Sam Wilner,
  Dumb Bunny, the Fox, the Fencing Ferrets, the Parkway Raccoons, the Waste Beast and Toilet Hat.
- Scaffolded with game-factory (`factory new --web`), which provides the build, serve and tooling pipeline.
- Lore and character descriptions: `src/lore/lore.json`. Story notes: `docs/STORY.md`. Player guide: `docs/HOW-TO-PLAY.md`.
