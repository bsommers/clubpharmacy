// Sound flavor helpers for the audio front-end. 'default' is the current sound (identity); 'chip' forces tonal
// oscillators to 16-bit style waves: saw -> square, sine -> triangle. Noise voices pass through unchanged.
// Songs already schedule only square (melody) and triangle (bass), so chip leaves them as they are.
export const FLAVORS = Object.freeze(['default', 'chip']);

export function assertFlavor(name) {
  if (!FLAVORS.includes(name)) throw new TypeError(`unknown audio flavor: ${name}`);
  return name;
}

/** Oscillator wave for a voice src ('sine' | 'square' | 'triangle' | 'saw') under a flavor. */
export function flavorSrc(src, flavor) {
  if (flavor !== 'chip') return src;
  if (src === 'saw') return 'square';
  if (src === 'sine') return 'triangle';
  return src;
}

/** Maps a voice list (audio-kit format) to the given flavor; 'default' returns the same array. */
export function flavorVoices(voices, flavor) {
  if (flavor !== 'chip') return voices;
  return voices.map((v) => (v.src === 'noise' ? v : { ...v, src: flavorSrc(v.src, flavor) }));
}
