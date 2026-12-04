#!/usr/bin/env node
// Stage draw-cost audit. node tools/perf-stages.mjs [--gpu vulkan|swiftshader|both] [--frames 120] [--budget 3] [--tag name]
// Drives headless Chrome via tools/shot.mjs; per stage draws sky+layers+backwall+floor+foreground for N frames while camX scrolls 0->length.
// Writes out/perf/stages-<gpu>[-tag].json and prints a table. Exit 1 if any p95 > budget.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO_ROOT } from './serve.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const frames = Number(opt('frames', 120)), budget = Number(opt('budget', 3)), tag = opt('tag', ''), gpuArg = opt('gpu', 'both');
const phases = argv.includes('--phases'); // adds per-phase mean ms (flushes between phases, so totals run a little high)
const gpus = gpuArg === 'both' ? ['vulkan', 'swiftshader'] : [gpuArg];

// Runs inside the page. Returns [{id, p50, p95, max, mean}].
const PAGE = `(async()=>{
  const { STAGES } = await import('/src/art/stages/index.js');
  const { VIEW } = await import('/src/core/view.js');
  const cv = document.createElement('canvas'); cv.width = VIEW.w; cv.height = VIEW.h; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); const N = ${frames}; const out = []; const PH = {};
  const lens = {}; try { const L = await import('/src/levels/index.js'); const a = L.LEVELS || L.default || []; for (const l of (Array.isArray(a) ? a : Object.values(a))) lens[l.stage || l.id] = l.length; } catch (e) {}
  const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
  for (const [id, st] of STAGES) {
    const length = lens[id] || 5500; const ts = [];
    for (let f = 0; f < N + 10; f++) {
      const camX = (f % N) / (N - 1) * Math.max(0, length - VIEW.w), t = f / 60;
      const t0 = performance.now();
      const ph = (n, fn) => { const a = performance.now(); fn(); if (${phases}) { ctx.getImageData(0, 0, 1, 1); const d = performance.now() - a; if (f >= 10) (PH[id] = PH[id] || {})[n] = ((PH[id] || {})[n] || 0) + d / N; } };
      ctx.save();
      if (st.drawSky) ph('sky', () => st.drawSky(ctx, VIEW, camX, t));
      (st.layers || []).forEach((l, li) => ph('layer' + li, () => { ctx.save(); l.draw(ctx, camX, VIEW, t, length); ctx.restore(); }));
      if (st.drawBackWall) ph('wall', () => { ctx.save(); st.drawBackWall(ctx, camX, VIEW, t, length); ctx.restore(); });
      if (st.drawFloor) ph('floor', () => { ctx.save(); st.drawFloor(ctx, camX, VIEW, t, length); ctx.restore(); });
      if (st.drawForeground) ph('fg', () => { ctx.save(); st.drawForeground(ctx, camX, VIEW, t, length); ctx.restore(); });
      ctx.restore();
      ctx.getImageData(0, 0, 1, 1); // force raster flush so raster work is counted
      if (f >= 10) ts.push(performance.now() - t0);
    }
    ts.sort((a, b) => a - b);
    out.push({ id, length, p50: +q(ts, .5).toFixed(2), p95: +q(ts, .95).toFixed(2), max: +ts[ts.length - 1].toFixed(2), mean: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(2), phases: Object.fromEntries(Object.entries(PH[id] || {}).map(([k, v]) => [k, +v.toFixed(2)])) });
  }
  return out;
})()`;

let bad = 0;
const dir = path.join(REPO_ROOT, 'out/perf');
fs.mkdirSync(dir, { recursive: true });
for (const gpu of gpus) {
  const r = spawnSync(process.execPath, [path.join(REPO_ROOT, 'tools/shot.mjs'), '--url', '/package.json', '--gpu', gpu, '--timeout', '280000',
    '--out', path.join(dir, '_probe.png'), '--eval', PAGE], { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, SCRATCH: process.env.SCRATCH || path.join(REPO_ROOT, '.scratch') } });
  let res; try { res = JSON.parse(r.stdout); } catch { console.error(r.stdout, r.stderr); process.exit(1); }
  if (!res.ok || !Array.isArray(res.eval)) { console.error(gpu, 'failed:', res.fatal, res.errors); process.exit(1); }
  const rows = res.eval;
  fs.writeFileSync(path.join(dir, `stages-${gpu}${tag ? '-' + tag : ''}.json`), JSON.stringify({ gpu, frames, budgetMs: budget, rows }, null, 2));
  console.log(`\n== gpu=${gpu} frames=${frames} budget p95<${budget}ms ==\nstage                    p50    p95    max   mean`);
  for (const w of rows) {
    const over = w.p95 > budget; if (over) bad++;
    console.log(`${w.id.padEnd(24)} ${String(w.p50).padStart(5)} ${String(w.p95).padStart(6)} ${String(w.max).padStart(6)} ${String(w.mean).padStart(6)}${over ? '  OVER' : ''}${phases && over ? '  ' + JSON.stringify(w.phases) : ''}`);
  }
}
try { fs.rmSync(path.join(dir, '_probe.png')); } catch {}
process.exit(bad ? 1 : 0);
