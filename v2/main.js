// Zen portfolio — interactions: hero carousel, section rail, magnifier lens, annotation pins,
// before/after sliders, archive + filters, gallery lightbox, copy email, scroll reveal.
// All page text comes from build.mjs (data-* attributes), so this file is language-agnostic.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- hero carousel ---------- */
const carousel = document.querySelector('[data-carousel]');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.slide')];
  const segs = [...carousel.querySelectorAll('.seg')];
  const label = carousel.querySelector('[data-slide-label]');
  const count = carousel.querySelector('[data-slide-n]');
  const DURATION = 5000;
  let current = 0, timer = null, paused = false;

  const run = () => {
    clearTimeout(timer);
    segs.forEach(s => s.classList.remove('run'));
    void carousel.offsetWidth; // restart the progress animation
    if (reduceMotion || paused || document.hidden) return;
    segs[current].classList.add('run');
    timer = setTimeout(() => show(current + 1), DURATION);
  };
  const show = n => {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === current;
      s.classList.toggle('on', on);
      s.setAttribute('aria-hidden', String(!on));
      s.querySelector('button').tabIndex = on ? 0 : -1;
    });
    segs.forEach((s, k) => {
      s.classList.toggle('on', k === current);
      s.classList.toggle('done', k < current);
      s.setAttribute('aria-current', String(k === current));
    });
    label.textContent = slides[current].dataset.label;
    count.textContent = String(current + 1).padStart(2, '0');
    run();
  };
  const pause = on => { paused = on; carousel.classList.toggle('paused', on); if (on) clearTimeout(timer); else run(); };

  carousel.style.setProperty('--dur', DURATION + 'ms');
  segs.forEach((s, k) => s.addEventListener('click', () => show(k)));
  carousel.addEventListener('mouseenter', () => pause(true));
  carousel.addEventListener('mouseleave', () => pause(false));
  carousel.addEventListener('focusin', () => pause(true));
  carousel.addEventListener('focusout', e => { if (!carousel.contains(e.relatedTarget)) pause(false); });
  document.addEventListener('visibilitychange', run);
  show(0);
}

/* ---------- section rail ---------- */
const rail = document.querySelector('.rail');
if (rail) {
  const links = [...rail.querySelectorAll('a')];
  const observer = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.toggle('on', a.hash === '#' + en.target.id));
    rail.classList.toggle('on-light', en.target.classList.contains('daylight'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = document.querySelector(a.hash); if (s) observer.observe(s); });
  const hero = document.querySelector('.hero');
  if (hero) new IntersectionObserver(([en]) => {
    rail.classList.toggle('hidden', en.isIntersecting);
    if (en.isIntersecting) links.forEach(a => a.classList.remove('on'));
  }, { threshold: .35 }).observe(hero);
}

/* ---------- annotated screens: pins ↔ notes, magnifier lens ---------- */
document.querySelectorAll('.anno').forEach(card => {
  const mark = (n, on) => card.querySelectorAll(`[data-n="${n}"]`).forEach(el => el.classList.toggle('hot', on));
  card.querySelectorAll('[data-n]').forEach(el => {
    el.addEventListener('mouseenter', () => mark(el.dataset.n, true));
    el.addEventListener('mouseleave', () => mark(el.dataset.n, false));
  });
});

if (finePointer) document.querySelectorAll('.anno-fig').forEach(fig => {
  const btn = fig.querySelector('button');
  const img = btn.querySelector('img');
  const lens = document.createElement('div');
  lens.className = 'lens';
  lens.setAttribute('aria-hidden', 'true');
  fig.appendChild(lens);
  const ZOOM = 2.2;
  btn.addEventListener('mousemove', e => {
    const r = img.getBoundingClientRect();
    const f = fig.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return lens.classList.remove('on');
    const half = lens.offsetWidth / 2;
    lens.style.left = `${e.clientX - f.left}px`;
    lens.style.top = `${e.clientY - f.top}px`;
    lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    lens.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
    lens.style.backgroundPosition = `${half - x * ZOOM}px ${half - y * ZOOM}px`;
    lens.classList.add('on');
  });
  btn.addEventListener('mouseleave', () => lens.classList.remove('on'));
});

/* ---------- before / after sliders ---------- */
document.querySelectorAll('.compare').forEach(cmp => {
  const inner = cmp.querySelector('.cmp-in');
  const input = cmp.querySelector('input');
  const set = v => { inner.style.setProperty('--pos', v + '%'); input.value = v; };
  input.addEventListener('input', () => set(input.value));
  if (reduceMotion) return;
  // One gentle sweep the first time it scrolls into view, so people notice it moves.
  const seen = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    seen.disconnect();
    const seq = [50, 22, 78, 50];
    inner.classList.add('sweep');
    seq.forEach((v, k) => setTimeout(() => set(v), 300 + k * 650));
    setTimeout(() => inner.classList.remove('sweep'), 300 + seq.length * 650);
  }, { threshold: .6 });
  seen.observe(cmp);
});

/* ---------- archive + filters ---------- */
const archBtn = document.querySelector('[data-archive]');
const archive = document.getElementById('archive');
archBtn?.addEventListener('click', () => {
  const open = archive.hidden;
  archive.hidden = !open;
  archBtn.setAttribute('aria-expanded', open);
  archBtn.querySelector('span').textContent = open ? archBtn.dataset.close : archBtn.dataset.open;
  if (open) archive.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
});

const filterBtns = [...document.querySelectorAll('[data-filter]')];
const archived = archive ? [...archive.querySelectorAll('.gd[data-cat]')] : [];
filterBtns.forEach(btn => btn.addEventListener('click', () => {
  const f = btn.dataset.filter;
  filterBtns.forEach(b => b.setAttribute('aria-pressed', b === btn));
  archived.forEach(el => {
    el.hidden = f !== 'all' && el.dataset.cat !== f;
    if (!el.hidden) el.classList.add('in');
  });
}));

/* ---------- lightbox: browse a group with ← →, swipe, or the ‹ › buttons ---------- */
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCap = document.getElementById('lb-caption');
const lbCount = document.getElementById('lb-count');
const lbPrev = lb.querySelector('[data-prev]');
const lbNext = lb.querySelector('[data-next]');
let group = [], index = 0;

function render() {
  const el = group[index];
  const img = el.querySelector('img');
  lb.classList.remove('tall');
  lbImg.onload = () => lb.classList.toggle('tall', lbImg.naturalHeight > lbImg.naturalWidth * 2);
  lbImg.src = el.dataset.full || img.currentSrc || img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = el.dataset.caption || '';
  const many = group.length > 1;
  lbCount.textContent = many ? `${index + 1} / ${group.length}` : '';
  lbPrev.hidden = lbNext.hidden = !many;
  lb.scrollTop = 0;
}
function openFrom(el) {
  const name = el.dataset.group;
  group = name ? [...document.querySelectorAll(`[data-zoom][data-group="${name}"]`)].filter(e => e.getClientRects().length) : [el];
  index = Math.max(0, group.indexOf(el));
  if (!lb.open) lb.showModal();
  document.body.style.overflow = 'hidden';
  render();
}
const step = d => { if (group.length > 1) { index = (index + d + group.length) % group.length; render(); } };

document.querySelectorAll('[data-zoom]').forEach(el => el.addEventListener('click', () => openFrom(el)));
lbPrev.addEventListener('click', () => step(-1));
lbNext.addEventListener('click', () => step(1));
lb.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
});
let touchX = null;
lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  touchX = null;
});

// Clean up right away on our own close paths; the async 'close' event covers Esc.
// Skip if the viewer was reopened in the meantime.
function cleanup() { if (lb.open) return; document.body.style.overflow = ''; lbImg.removeAttribute('src'); }
function closeLightbox() { lb.close(); cleanup(); }
lb.querySelector('[data-close]').addEventListener('click', closeLightbox);
lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
lb.addEventListener('close', cleanup);

/* ---------- copy email ---------- */
function toast(message) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = message;
  t.classList.add('on');
  clearTimeout(t.hideTimer);
  t.hideTimer = setTimeout(() => t.classList.remove('on'), 1800);
}
document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(btn.dataset.copy); toast(btn.dataset.done); }
  catch { location.href = 'mailto:' + btn.dataset.copy; }
}));

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
const entry=document.querySelector('.portfolio-entry');
if(entry){const toggle=document.createElement('button');toggle.type='button';toggle.className='motion-toggle';const ja=document.documentElement.lang==='ja';const preference=matchMedia('(prefers-reduced-motion: reduce)');let paused=preference.matches;const update=()=>{entry.classList.toggle('motion-paused',paused);toggle.textContent=paused?(ja?'背景の動きを再生':'Play background motion'):(ja?'背景の動きを停止':'Pause background motion');};toggle.addEventListener('click',()=>{paused=!paused;update();});preference.addEventListener('change',e=>{paused=e.matches;update();});entry.querySelector('.entry-footer')?.appendChild(toggle);update();}
