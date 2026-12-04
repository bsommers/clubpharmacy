import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPages, checkCatalog, ROOT } from '../../tools/build-pages.mjs';

const out = join(ROOT, 'out/pages-test');
await buildPages(out);
const html = readFileSync(join(out, 'index.html'), 'utf8');
const catalog = JSON.parse(readFileSync(join(out, 'assets/data/catalog.json'), 'utf8'));

test('catalog.json is fresh', async () => { assert.equal(await checkCatalog(), true); });

test('every relative href/src in index.html resolves in the built site', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 10);
  for (const r of refs) {
    if (/^(https?:|mailto:|javascript:)/.test(r) || r.startsWith('?')) continue;
    assert.ok(existsSync(join(out, r.split('?')[0])), `broken link: ${r}`);
  }
  for (const f of ['assets/js/md-viewer.js', 'assets/vendor/marked/marked.esm.js', 'assets/vendor/dompurify/purify.es.mjs', '.nojekyll']) assert.ok(existsSync(join(out, f)), f);
});

test('catalog images and play URLs resolve', () => {
  assert.equal(catalog.levels.length, 13);
  for (const l of catalog.levels) {
    for (const k of ['toon', 'pixel16']) assert.ok(existsSync(join(out, l[k])), l[k]);
    assert.match(l.url, /^play\/\?autostart=1&level=l\d\d-/);
  }
});

test('play/ has the game: index.html, style.css and src/main.js', () => {
  const p = readFileSync(join(out, 'play/index.html'), 'utf8');
  for (const m of p.matchAll(/(?:src|href)="([^"#]+)"/g)) if (!/^(https?:|data:)/.test(m[1])) assert.ok(existsSync(join(out, 'play', m[1])), `play ref ${m[1]}`);
  assert.ok(existsSync(join(out, 'play/src/main.js')) && existsSync(join(out, 'play/style.css')));
});

test('hub cards reference markdown that exists, and README images resolve', () => {
  const mds = [...html.matchAll(/data-md="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(new Set(mds).size >= 10);
  for (const m of mds) assert.ok(existsSync(join(out, 'md', m)), m);
  const readme = readFileSync(join(out, 'md/README.md'), 'utf8');
  for (const m of readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) if (!/^https?:/.test(m[1])) assert.ok(existsSync(join(out, 'md', m[1])), m[1]);
});
