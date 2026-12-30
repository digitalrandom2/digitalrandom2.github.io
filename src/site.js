const covers = () => { // The row of covers. Without this script it is a plain row that still scrolls.
const flow = document.querySelector('.flow'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (flow && flow.children.length) {
  const slots = [...flow.children], stage = flow.closest('.stage'), cap = stage.querySelector('.cap'), $ = s => cap.querySelector(s);
  const [prev, next] = cap.querySelectorAll('.arr'), now = document.querySelector('.play a.now'), ics = document.querySelectorAll('.play .ic');
  let cur = -1, tick = 0;
  const pitch = () => slots[1] ? slots[1].offsetLeft - slots[0].offsetLeft : slots[0].offsetWidth;
  const go = (i, how) => flow.scrollTo({ left: Math.max(0, Math.min(slots.length - 1, i)) * pitch(), behavior: how || (calm ? 'auto' : 'smooth') });
  const flip = (el, on) => { const t = el.querySelector('.turn'), f = t.classList.toggle('f', on); el.querySelector('.back').inert = !f; el.querySelector('.front').setAttribute('aria-expanded', f); };
  const draw = () => {
    tick = 0; const w = pitch(), at = flow.scrollLeft / w, n = Math.round(at);
    slots.forEach((el, i) => {
      const d = i - at, k = Math.max(-1, Math.min(1, d)), a = Math.abs(k);
      el.style.zIndex = 50 - Math.round(Math.abs(d) * 10);
      el.firstElementChild.style.transform = `perspective(900px) translateX(${k * w * .42}px) translateZ(${-a * 170}px) rotateY(${-k * 58}deg)`;
      if (i !== n) flip(el, false);
    });
    if (n === cur || !slots[n]) return;
    cur = n; const s = slots[n].dataset;
    stage.style.setProperty('--c', s.c); stage.style.setProperty('--d', s.d);
    $('b').textContent = s.name; $('p').textContent = s.line; const b = $('.btn'); b.href = s.href; b.textContent = s.ready ? 'Get ' + s.name : 'See ' + s.name;
    prev.disabled = !n; next.disabled = n === slots.length - 1;
    now.href = s.href; now.querySelector('img').src = slots[n].querySelector('img').src; now.querySelector('b').textContent = s.name; now.querySelector('small').textContent = s.state;
    ics[0].classList.toggle('off', !n); ics[1].classList.toggle('off', n === slots.length - 1);
  };
  const ask = () => { tick ||= requestAnimationFrame(draw); };
  slots.forEach((el, i) => { const f = el.querySelector('.front'); el.querySelector('.back').inert = true;
    f.addEventListener('click', () => i === cur ? flip(el) : go(i)); f.addEventListener('focus', () => { if (i !== cur && f.matches(':focus-visible')) go(i); });
    el.querySelector('.back').addEventListener('click', e => { if (!e.target.closest('a')) { flip(el, false); f.focus({ preventScroll: true }); } }); });
  prev.addEventListener('click', () => go(cur - 1)); next.addEventListener('click', () => go(cur + 1));
  ics.forEach((a, i) => a.addEventListener('click', e => { if (stage.offsetParent) { e.preventDefault(); go(cur + (i ? 1 : -1)); } }));
  addEventListener('keydown', e => { if (!stage.offsetParent || e.altKey || e.ctrlKey || e.metaKey) return; const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go(cur + k); } else if (e.key === 'Escape') flip(slots[cur], false); });
  flow.addEventListener('scroll', ask, { passive: true });
  let start = slots.findIndex(s => s.dataset.ready);
  const size = new ResizeObserver(() => { if (flow.offsetParent) { go(cur < 0 ? start : cur, 'instant'); draw(); } }); size.observe(flow);
}
// The link itself downloads the file. This only shows the matching steps.
document.querySelectorAll('[data-get]').forEach(a => a.addEventListener('click', () => { const k = document.getElementById(a.dataset.get); k.querySelector('.got').hidden = false; setTimeout(() => k.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }), 400); }));
};
// AdHub, the owner's own program, decides which apps the website shows, their files and the ads. Without an answer the page stays as it was built.
const API = 'https://adhub.digitalrandom.workers.dev', all = s => document.querySelectorAll(s), safe = u => /^https:\/\/[^\s]+$/.test(u || '') ? u : null;
const size = n => n >= 1e8 ? `${Math.round(n / 1e6)} MB` : n >= 1e5 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
const follow = site => {
  const page = document.querySelector('[data-app]'), here = page?.dataset.app, home = document.querySelector('.brand').href; let gone = false;
  for (const n of [...all('nav.side [data-adhub]')]) {
    const id = n.dataset.ref, c = site.apps?.[n.dataset.adhub]; if (!c) continue;
    if (c.show === false) { all(`[data-ref="${id}"]`).forEach(e => e.remove()); gone ||= id === here; continue; }
    const f = c.file && safe(c.file.url) ? c.file : null, state = `${n.dataset.on} · ${f ? 'Version ' + f.version : c.closed ? 'Download is closed' : 'Coming soon'}`;
    all(`[data-when^="${id}:"]`).forEach(e => { e.hidden = e.dataset.when.endsWith(':ready') !== !!f; }); n.dataset.state = state;
    all(`.slot[data-ref="${id}"]`).forEach(e => { e.dataset.state = state; if (f) e.dataset.ready = 1; else delete e.dataset.ready; });
    if (id !== here) continue;
    if (c.closed) { page.querySelector('[data-soon]').textContent = 'Download is closed'; page.querySelector('[data-later]').textContent = 'Please come back later.'; }
    if (!f) continue;
    page.querySelectorAll('[data-get]').forEach(a => { a.href = f.url; }); page.querySelectorAll('[data-version]').forEach(e => { e.textContent = f.version; });
    page.querySelector('[data-size]').textContent = f.bytes ? ' · ' + size(f.bytes) : ''; page.querySelector('[data-sha]').textContent = f.sha256 || ''; page.querySelector('[data-check]').hidden = !f.sha256;
    if (safe(f.privacy)) page.querySelector('[data-privacy]').href = f.privacy; // otherwise its part of the Privacy page
  }
  const apps = [...all('nav.side [data-adhub]')], play = document.querySelector('.play'), text = (tag, t, more) => Object.assign(document.createElement(tag), { textContent: t }, more);
  all('.lists > div').forEach(d => { if (d.querySelector('ul') && !d.querySelector('li')) d.remove(); });
  const can = document.querySelector('.can'); if (can) can.querySelector('b').hidden = !!can.querySelector('span:not([hidden])');
  if (gone) { document.title = 'Digital Random'; const s = document.createElement('section'); s.className = 's'; s.append(text('h1', 'This app is not here now'), text('p', 'It is not on the website at the moment.', { style: 'margin:12px 0 20px' }), text('a', 'See all apps', { className: 'btn', href: home })); page.replaceChildren(s); }
  if (!apps.length) { play.remove(); const flow = document.querySelector('.flow'); if (flow) { flow.remove(); document.querySelector('.cap').replaceWith(text('p', 'There are no apps to show right now. Please come back soon.', { className: 'none' })); } return; }
  // The bar at the bottom: the app of this page and its neighbors.
  const i = Math.max(0, apps.findIndex(a => a.dataset.ref === here || (!here && a.dataset.ref === play.dataset.at))), a = apps[i], now = play.querySelector('.now');
  now.href = a.href; now.querySelector('img').src = a.querySelector('img').src; now.querySelector('b').textContent = a.textContent.trim(); now.querySelector('small').textContent = a.dataset.state;
  play.querySelectorAll('.ic').forEach((x, k) => { const t = apps[i + (k ? 1 : -1)]; x.classList.toggle('off', !t); x.href = (t || a).href; });
};
const showAd = site => {
  const box = document.querySelector('.ad'), list = (site.ads || []).filter(a => safe(a.click_url) && /^[0-9a-f]{64}$/.test(a.image) && /^[0-9a-f]{64}$/.test(a.still)); if (!box || !list.length) return;
  const top = Math.max(...list.map(a => a.priority)), pool = list.filter(a => a.priority === top); let r = Math.random() * pool.reduce((s, a) => s + a.weight, 0); const ad = pool.find(a => (r -= a.weight) < 0) || pool[0];
  const img = Object.assign(new Image(ad.width, ad.height), { alt: ad.alt }), a = Object.assign(document.createElement('a'), { href: ad.click_url, target: '_blank', rel: 'sponsored noopener noreferrer' });
  img.referrerPolicy = 'no-referrer'; img.onerror = () => { box.hidden = true; }; img.src = `${API}/v1/assets/${matchMedia('(prefers-reduced-motion:reduce)').matches ? ad.still : ad.image}`;
  a.append(img); box.replaceChildren(Object.assign(document.createElement('small'), { textContent: site.mark === 'Sponsor' ? 'Sponsor' : 'Ad' }), a); box.hidden = false;
};
(async () => {
  const root = document.documentElement;
  if (root.classList.contains('wait')) { try { const r = await fetch(API + '/v1/site', { signal: AbortSignal.timeout(2500) }); if (r.ok) { const site = await r.json(); follow(site); showAd(site); } } catch { /* the page stays as it was built */ } root.classList.remove('wait'); }
  covers();
})();
