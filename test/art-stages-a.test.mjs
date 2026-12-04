// Smoke + cost test for stages L1-L7: draws with a no-op recording ctx at many cameras.
import { STAGES } from '../src/art/stages/index.js';
import { VIEW } from '../src/core/view.js';
import assert from 'node:assert';
const mk = () => { let n = 0; const h = { get(t, k) { if (k === '__n') return n; if (k.startsWith?.('create')) return () => ({ addColorStop() {} }); return typeof k === 'string' && /^[a-z]/.test(k) && !/Style|Width|font|Align|Baseline|Alpha|Join|Cap/.test(k) ? (...a) => { n++; } : t[k]; }, set(t, k, v) { t[k] = v; return true; } }; return new Proxy({}, h); };
for (const id of ['l01-pharmacy', 'l02-main-store', 'l03-cafe', 'l04-tire-shop', 'l05-specials', 'l06-customer-service', 'l07-rotisserie']) {
  const st = STAGES.get(id); assert(st.layers.length && st.drawBackWall && st.drawFloor && st.drawForeground, id);
  const g = mk(); const t0 = performance.now(); let frames = 0;
  for (let cam = -200; cam < 8000; cam += 173, frames++) { st.drawSky(g, VIEW, cam, cam / 100); for (const L of st.layers) { g.save(); L.draw(g, cam, VIEW, 1, 8000); } st.drawBackWall(g, cam, VIEW, 1, 8000); st.drawFloor(g, cam, VIEW, 1, 8000); st.drawForeground(g, cam, VIEW, 1, 8000); }
  console.log(id, 'ops/frame', Math.round(g.__n / frames), 'ms/frame(noop ctx)', ((performance.now() - t0) / frames).toFixed(3));
}
console.log('ok');
