# audio report
## What I built
- `src/audio/sfx.js`: 30 SFX recipes (DEFAULT_SFX + punch light/heavy, whiff, hurt, ko, cure, chicken bite, throw, special, Colby whoosh, Cujo bark, ring-beam, 3 breaks, coupon flutter, germ sneeze, go, boss sting, win, lose, PA ding-dong) and `EVENT_SFX` bus-event map.
- `src/audio/songs.js`: 16 loops (13 levels + boss, title, ending), 16-24 bars, generated deterministically from compact style specs into audio-kit song data (own chords, bass style, lead rhythm, drum bars, BPM 82-162).
- `src/audio/index.js`: `createAudio(bus, opts)` -> `{unlock,setMusic,setVolume,mute,play}`; lazy AudioContext, music under SFX, looping scheduler with live drums (`drumVoices`), boss/win/lose music switching. Injectable ctxFactory/timers for headless tests.
- `test/audio/audio.test.mjs` (7 tests); previews in `out/audio/<id>.wav` (8 s each).
## Verification evidence
`node --test test/audio/`: 7 pass. Every song 8 s: peak 0.74-0.88, rms 0.13-0.19. Every SFX non-silent, no NaN, peak <= 1. `npm run lint:imports`: 0 errors. `npm test`: 229 pass, 4 fail, all in levels/sim/botplay (not audio).
## Deviations from the contract
Music is synthesized by the kit's simple oscillator player (square/tri), so it sounds chiptune everywhere; "styles" differ by harmony, tempo, bass and drums, not timbre. Waltz is faked in 4/4 (kit bars are 16 steps). Not listened to by ear.
## Mistakes I made and how I fixed them
Queued drum voices could not be stopped; fixed with a per-pass gain node that is disconnected on stop.
## Learnings for a future agent
Deterministic generator + seeds keeps songs reproducible; check bars sum to 16 steps (parseBar throws).
## Requests for other modules
Sim should emit `level-start{levelId,music}` (music key = level id) and `assist{id}`; main.js must call `audio.unlock()` on first key/tap. Failing non-audio tests: level01.json/DEFAULT_LEVEL parity, botplay/balance.
