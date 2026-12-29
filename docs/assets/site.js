{ // The row of covers. Without this script it is a plain row that still scrolls.
const flow = document.querySelector('.flow'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (flow) {
  const slots = [...flow.children], stage = flow.closest('.stage'), cap = stage.querySelector('.cap'), $ = s => cap.querySelector(s);
  const [prev, next] = cap.querySelectorAll('.arr'), now = document.querySelector('.play a.now'), ics = document.querySelectorAll('.play .ic');
  let cur = -1, tick = 0;
  const pitch = () => slots[1].offsetLeft - slots[0].offsetLeft;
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
}
