// Store PA controller: "DING-DONG" + one line (story/dialogue.js paLine), shown a few seconds after the level intro and on each new wave.
// Pure and deterministic: update(dt, snap, { events, paused }) -> banner | null; drain() -> pending sfx events (['chime']).
import { paLine } from '../story/dialogue.js';

export const PA_TUNING = Object.freeze({ firstDelay: 3, minGap: 20, hold: 5.5, slide: 0.35 });

/** Lines that mention Pete are drawn in his colour. */
export const isPete = (text) => /\bPete\b/.test(String(text ?? ''));

export function createPA({ levelId, seed = 0 } = {}) {
  const base = Math.trunc(Number(seed) || 0);
  let count = 0, introDone = false, firstT = 0, pendingWave = false, sinceLast = Infinity, show = null, held = 0, slide = 0;
  const out = [];

  function fire() {
    const text = paLine(levelId, base + count++);
    show = { title: 'DING-DONG', text, pete: isPete(text) };
    held = PA_TUNING.hold; sinceLast = 0; pendingWave = false; out.push('chime');
  }

  return {
    get count() { return count; },
    /** Sfx events raised since the last call. */
    drain() { return out.splice(0); },
    update(dt, snap, { events = [], paused = false } = {}) {
      if (paused || !snap || snap.outcome) return show && slide > 0 ? { ...show, slide } : null;
      for (const e of events) if ((e?.type ?? e) === 'wave') pendingWave = true;
      const quiet = !snap.dialogue && !snap.boss && !snap.banner?.text;   // no intro/outro/wave dialogue, boss bar or boss taunt
      sinceLast += dt;
      if (!introDone && !snap.dialogue) introDone = true;
      if (introDone && quiet) {
        firstT += dt;
        if (!show || held <= 0) {
          if (sinceLast >= PA_TUNING.minGap) {
            if (pendingWave) fire();
            else if (count === 0 && firstT >= PA_TUNING.firstDelay) fire();
          }
        }
      }
      // the banner retracts while dialogue/boss take over, and its hold timer is frozen
      if (show && held > 0 && quiet) held -= dt;
      const want = show && held > 0 && quiet ? 1 : 0, step = dt / PA_TUNING.slide;
      slide = want ? Math.min(1, slide + step) : Math.max(0, slide - step);
      if (slide === 0 && show && held <= 0) show = null;
      return show && slide > 0 ? { ...show, slide } : null;
    },
  };
}
