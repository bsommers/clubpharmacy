// Landing page behaviour: counters, department table, explorer (search + category pills), copy buttons, lightbox. Reads assets/data/catalog.json.
import './md-viewer-boot.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const k of kids) n.append(k);
  return n;
};

// copy buttons
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const text = $(b.dataset.copy)?.textContent ?? '';
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el('textarea', { value: text }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  const old = b.textContent; b.textContent = 'Copied!'; setTimeout(() => (b.textContent = old), 1400);
});

// lightbox
const lb = $('#lightbox');
document.addEventListener('click', (e) => {
  const f = e.target.closest('figure button');
  if (f) {
    const img = $('img', f);
    $('img', lb).src = img.dataset.full || img.src; $('img', lb).alt = img.alt;
    $('p', lb).textContent = $('figcaption', f.closest('figure')).textContent;
    lb.showModal();
  } else if (e.target === lb || e.target.closest('#lightbox .close')) lb.close();
});

// catalog-driven parts
const cat = await (await fetch('assets/data/catalog.json')).json();
for (const [k, v] of Object.entries(cat.counts)) document.querySelectorAll(`[data-count="${k}"]`).forEach((n) => (n.textContent = v));

// 13-department table
$('#dept-body').replaceChildren(...cat.levels.map((l) => el('tr', {},
  el('td', { className: 'n', textContent: l.n }),
  el('td', {}, el('b', { textContent: l.title }), el('span', { className: 'sub2', textContent: l.subtitle })),
  el('td', { textContent: l.bossName }),
  el('td', { className: 'go' }, el('a', { className: 'btn sm', href: l.url, textContent: 'Play' }), el('a', { className: 'btn sm', href: l.url16, textContent: '16-bit' })))));

// level gallery: toon vs 16-bit side by side
const lv = $('#level-pick');
const compare = $('#level-compare');
function showLevel(i) {
  const l = cat.levels[i];
  compare.replaceChildren(...[['toon', 'Toon'], ['pixel16', '16-bit']].map(([k, label]) => el('figure', {},
    el('button', { type: 'button' }, el('img', { src: l[k], alt: `${l.title}, ${label} art`, loading: 'lazy' })),
    el('figcaption', {}, el('b', { textContent: label }), ` ${l.n}. ${l.title}`))));
}
cat.levels.forEach((l, i) => lv.append(el('option', { value: i, textContent: `${l.n}. ${l.title}` })));
lv.addEventListener('change', () => showLevel(Number(lv.value)));
showLevel(0);

const entries = [
  ...cat.characters.map((c) => ({ cat: 'Characters', title: c.name, text: `${c.role}${c.boss ? ' (boss of ' + c.boss + ')' : ''}. ${c.description}` })),
  ...cat.levels.map((l) => ({ cat: 'Levels', title: `${l.n}. ${l.title}`, text: `${l.subtitle}. Boss: ${l.bossName}.`, img: l.toon, href: l.url, link: 'Play this level' })),
  ...cat.controls.map((c) => ({ cat: 'Controls', title: c.action, text: `Keyboard: ${c.keyboard}   Touch: ${c.touch}` })),
  ...cat.tools.map((t) => ({ cat: 'Tools', title: t.path, text: t.what })),
];
const cats = ['All', 'Characters', 'Levels', 'Controls', 'Tools'];
let active = 'All';
const list = $('#ex-list'), q = $('#ex-q'), pills = $('#ex-pills');
function render() {
  const term = q.value.trim().toLowerCase();
  const hits = entries.filter((e) => (active === 'All' || e.cat === active) && (!term || `${e.title} ${e.text} ${e.cat}`.toLowerCase().includes(term)));
  list.replaceChildren(...(hits.length ? hits.map((e) => el('article', { className: 'card' },
    ...(e.img ? [el('img', { className: 'thumb', src: e.img, alt: '', loading: 'lazy' })] : []),
    el('span', { className: 'tag', textContent: e.cat }), el('h3', { textContent: e.title }), el('p', { textContent: e.text }),
    ...(e.href ? [el('a', { className: 'btn sm', href: e.href, textContent: e.link })] : []))) : [el('p', { className: 'empty', textContent: 'No matches.' })]));
  $('#ex-n').textContent = `${hits.length} of ${entries.length}`;
}
for (const c of cats) pills.append(el('button', { className: 'pill', type: 'button', textContent: c, onclick: () => { active = c; for (const p of pills.children) p.setAttribute('aria-pressed', String(p.textContent === c)); render(); } }));
for (const p of pills.children) p.setAttribute('aria-pressed', String(p.textContent === 'All'));
q.addEventListener('input', render);
render();

$('#ctl-body').replaceChildren(...cat.controls.map((c) => el('tr', {}, el('td', { textContent: c.action }), el('td', { textContent: c.keyboard }), el('td', { textContent: c.touch }))));
$('#tools-body').replaceChildren(...cat.tools.map((t) => el('tr', {}, el('td', {}, el('code', { textContent: t.path })), el('td', { textContent: t.what }))));
