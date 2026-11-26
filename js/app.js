// Router, page transitions and all scroll / pointer interactions.
import * as V from './views.js';
import { PROJECTS } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wait = (ms) => new Promise((r) => setTimeout(r, reduced.matches ? 0 : ms));

const view = $('[data-view]');
const hdr = $('[data-hdr]');
const curtain = $('[data-curtain]');

/* ---------------- Routing ---------------- */

function parse() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) };
}

function resolve({ parts, query }) {
  const [a, b] = parts;
  if (!a) return { key: 'home', title: 'Art that transforms environments', html: V.home(), mount: mountHome };
  if (a === 'work' && b) {
    const p = V.project(b);
    return p ? { key: 'work', title: p.title, html: p.html, mount: mountProject } : notFound();
  }
  if (a === 'work' && !b) return { key: 'work', title: 'Work', html: V.work(query), mount: mountWork };
  if (a === 'services' && !b) return { key: 'services', title: 'Services', html: V.servicesPage() };
  if (a === 'about' && !b) return { key: 'about', title: 'About', html: V.about() };
  if (a === 'process' && !b) return { key: 'process', title: 'Process', html: V.processPage(), mount: mountProcess };
  if (a === 'contact' && !b) return { key: 'contact', title: 'Contact', html: V.contact(), mount: mountContact };
  return notFound();
}
const notFound = () => ({ key: '', title: 'Not found', html: V.notFound() });

let cleanups = [];
let current = '';
let busy = false;
let pending = false;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

async function render(first = false) {
  if (!location.hash.startsWith('#/')) history.replaceState(null, '', '#/');
  const route = resolve(parse());
  const sig = location.hash;
  if (sig === current) return;
  if (busy) { pending = true; return; }
  busy = true;
  closeMenu();

  const sameWork = current.startsWith('#/work') && !current.startsWith('#/work/') && sig.startsWith('#/work') && !sig.startsWith('#/work/');
  if (!first && !sameWork) {
    $('[data-curtain-title]').textContent = route.title;
    curtain.classList.remove('is-out');
    curtain.classList.add('is-in');
    await wait(720);
  }
  current = sig;

  if (sameWork) {
    // filter change only: keep the page, let the grid update
    applyFilters(parse().query);
    busy = false;
    return;
  }

  cleanups.forEach((fn) => fn());
  cleanups = [];
  scrollFns.length = 0;
  view.innerHTML = route.html;
  document.title = `${route.title} — Studio Concept`;
  window.scrollTo(0, 0);
  $$('[data-nav]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === route.key));
  if (route.key) $$('[data-nav]').forEach((a) => { if (a.dataset.nav === route.key) a.setAttribute('aria-current', 'page'); });

  mountCommon();
  const c = route.mount?.();
  if (c) cleanups.push(c);
  onScroll();

  if (first) {
    // the curtain starts closed in the markup and opens once fonts are ready
    await Promise.race([document.fonts?.ready, wait(1200)]);
    await wait(250);
    document.body.classList.remove('is-loading');
  }
  curtain.classList.add('is-out');
  await wait(60);
  curtain.classList.remove('is-in');
  if (!first) view.focus({ preventScroll: true });
  await wait(760);
  curtain.classList.remove('is-out');
  document.body.classList.add('is-ready');
  busy = false;
  if (pending) { pending = false; render(); }
}

addEventListener('hashchange', () => render());

/* ---------------- Scroll engine ---------------- */

// Each handler measures first and returns a function that writes styles. All reads run
// before any write, so one scroll frame costs a single layout instead of one per element.
const scrollFns = [];
let ticking = false;
function runScroll() {
  const vh = innerHeight;
  const writes = [];
  for (const fn of scrollFns) {
    const w = fn(vh);
    if (w) writes.push(w);
  }
  for (const w of writes) w();
}
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    runScroll();
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
// ?perf in the URL exposes a timing hook for profiling (no effect otherwise)
if (new URLSearchParams(location.search).has('perf')) {
  window.__scrollCost = () => { const t = performance.now(); runScroll(); return performance.now() - t; };
}

/* ---------------- Shared behaviour for every view ---------------- */

let revealIO;
function mountCommon() {
  revealIO?.disconnect();
  const targets = $$('[data-reveal], [data-reveal-img], .ln, [data-words]', view);
  if (reduced.matches || !('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in'));
  } else {
    revealIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach((t) => revealIO.observe(t));
  }

  // parallax
  // parallax runs on desktop only; on phones it costs battery and adds little
  const par = $$('[data-speed]', view).map((el) => ({ el, s: parseFloat(el.dataset.speed) || 0, v: '' }));
  if (par.length && !reduced.matches && finePointer.matches) {
    par.forEach((p) => p.el.classList.add('is-par'));
    scrollFns.push((vh) => {
      const todo = [];
      for (const p of par) {
        const r = p.el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        const c = (r.top + r.height / 2 - vh / 2) / vh;
        const v = `translate3d(0, ${(-c * p.s * 100).toFixed(1)}%, 0) scale(${1 + Math.abs(p.s) * 0.6})`;
        if (v !== p.v) { p.v = v; todo.push(p); }
      }
      return todo.length ? () => todo.forEach((p) => { p.el.style.transform = p.v; }) : null;
    });
  }

  // statements light up word by word as they scroll through
  $$('[data-words]', view).forEach((el) => {
    const ws = $$('.wd', el);
    if (reduced.matches) { ws.forEach((w) => w.classList.add('lit')); return; }
    let lit = -1;
    scrollFns.push((vh) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return null;
      const n = Math.round(clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35)) * ws.length);
      if (n === lit) return null;
      lit = n;
      return () => ws.forEach((w, i) => w.classList.toggle('lit', i < n));
    });
  });

  // tilt for project cards
  if (finePointer.matches && !reduced.matches) {
    $$('[data-tilt]', view).forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`);
        card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }

  // header colour follows the section underneath it
  const themed = $$('[data-theme]');
  scrollFns.push(() => {
    const y = hdr.offsetHeight / 2;
    let theme = 'dark';
    for (const s of themed) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { theme = s.dataset.theme; break; }
    }
    const scrolled = scrollY > 40;
    if (hdr.dataset.on === theme && hdr.classList.contains('is-scrolled') === scrolled) return null;
    return () => { hdr.dataset.on = theme; hdr.classList.toggle('is-scrolled', scrolled); };
  });
}

/* ---------------- Home ---------------- */

function mountHome() {
  const offs = [];
  const hero = $('[data-hero]', view);
  const gl = $('[data-hero-gl]', view);

  // 3D hero loads on demand so the rest of the page never waits for it
  let hero3d = null;
  import('./hero.js').then((m) => {
    if (!hero.isConnected) return;
    hero3d = m;
    gl.classList.add(m.mountHero(gl) ? 'has-3d' : 'no-3d');
    onScroll();
  }).catch((err) => { console.warn('3D hero unavailable', err); gl.classList.add('no-3d'); });
  offs.push(() => hero3d?.unmountHero());

  const heroIn = $('.hero-in', hero);
  const heroMeta = $('.hero-meta', hero);
  const heroDim = $('.hero-dim', hero);
  let lastP = -1;
  scrollFns.push((vh) => {
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0) return null;
    const p = +clamp(-r.top / (r.height - vh)).toFixed(4);
    if (p === lastP) return null;
    lastP = p;
    return () => {
      if (!reduced.matches) {
        heroIn.style.transform = `translate3d(0, ${(-p * 18).toFixed(2)}vh, 0)`;
        heroIn.style.opacity = Math.max(0, 1 - p * 1.6);
        heroMeta.style.opacity = Math.max(0, 1 - p * 3);
        heroDim.style.opacity = p * p * 0.7;
      }
      hero3d?.setHeroProgress(p);
    };
  });

  offs.push(horizontalGallery());
  offs.push(hoverMedia());
  offs.push(timeline());
  offs.push(materials());
  return () => offs.forEach((f) => f && f());
}

function horizontalGallery() {
  const sec = $('[data-hscroll]', view);
  const track = $('[data-track]', sec);
  const bar = $('[data-hs-bar]', sec);
  const native = () => reduced.matches || innerWidth < 900;
  let dist = 0;
  const size = () => {
    sec.classList.toggle('hs-native', native());
    if (native()) { sec.style.height = ''; track.style.transform = ''; return; }
    dist = track.scrollWidth - track.parentElement.clientWidth;
    sec.style.height = `${dist + innerHeight}px`;
  };
  size();
  addEventListener('resize', size);
  // images finishing loading can change the track width
  $$('img', track).forEach((im) => im.addEventListener('load', size, { once: true }));
  scrollFns.push((vh) => {
    const vp = track.parentElement;
    if (native()) {
      const max = vp.scrollWidth - vp.clientWidth;
      const q = max ? vp.scrollLeft / max : 0;
      return () => { bar.style.transform = `scaleX(${q})`; };
    }
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return null;
    const p = clamp(-r.top / (r.height - vh));
    return () => {
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    };
  });
  const vp = track.parentElement;
  vp.addEventListener('scroll', onScroll, { passive: true });
  return () => removeEventListener('resize', size);
}

function hoverMedia() {
  const sec = $('[data-hover-media]', view);
  const box = $('[data-hover-img]', sec);
  const im = $('img', box);
  if (!finePointer.matches) return null;
  let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
  const loop = () => {
    cx += (x - cx) * 0.14;
    cy += (y - cy) * 0.14;
    box.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    if (on || Math.abs(x - cx) > 0.5) raf = requestAnimationFrame(loop);
  };
  $$('.svc-row', sec).forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const src = `img/${row.dataset.img}-800.webp`;
      if (!im.src.endsWith(src)) im.src = src;
      box.classList.add('is-on');
    });
  });
  const list = $('.svc-list', sec);
  const move = (e) => {
    x = e.clientX; y = e.clientY;
    if (!on) { on = true; cx = x; cy = y; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  };
  list.addEventListener('pointermove', move);
  list.addEventListener('pointerleave', () => { on = false; box.classList.remove('is-on'); });
  return () => cancelAnimationFrame(raf);
}

function timeline() {
  const sec = $('[data-timeline]', view);
  const fill = $('[data-tl-fill]', sec);
  const steps = $$('.tl-step', sec);
  const tl = $('.tl', sec);
  let last = -1;
  scrollFns.push((vh) => {
    const r = tl.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) return null;
    const p = reduced.matches ? 1 : +clamp((vh * 0.85 - r.top) / (r.height * 0.6 + vh * 0.35)).toFixed(3);
    if (p === last) return null;
    last = p;
    return () => {
      fill.style.transform = `scaleX(${p})`;
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= (i + 0.35) / steps.length));
    };
  });
  return null;
}

function materials() {
  const strip = $('[data-mats]', view);
  const items = $$('[data-mat]', strip);
  const set = (el, focus = false) => {
    items.forEach((m) => {
      const on = m === el;
      m.classList.toggle('is-on', on);
      m.setAttribute('aria-selected', on);
      m.tabIndex = on ? 0 : -1;
    });
    if (focus) el.focus();
    if (innerWidth < 760) el.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  };
  items.forEach((m, i) => {
    m.tabIndex = i === 0 ? 0 : -1;
    m.addEventListener('click', () => set(m));
    if (finePointer.matches) m.addEventListener('pointerenter', () => set(m));
    m.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      set(items[(i + d + items.length) % items.length], true);
    });
  });
  return null;
}

/* ---------------- Work ---------------- */

function mountWork() {
  const grid = $('[data-grid]', view);
  $$('[data-filter]', view).forEach((b) => b.addEventListener('click', () => {
    const q = parse().query;
    b.dataset.key === 'all' ? q.delete(b.dataset.filter) : q.set(b.dataset.filter, b.dataset.key);
    const s = q.toString();
    const hash = `#/work${s ? `?${s}` : ''}`;
    history.replaceState(null, '', hash);
    current = hash;
    applyFilters(q);
  }));
  $('[data-reset]', view).addEventListener('click', () => {
    history.replaceState(null, '', '#/work');
    current = '#/work';
    applyFilters(new URLSearchParams());
  });
  applyFilters(parse().query, true);
  return () => grid.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
}

function applyFilters(q, instant = false) {
  const type = q.get('type') || 'all';
  const sector = q.get('sector') || 'all';
  $$('[data-filter]', view).forEach((b) => {
    const on = b.dataset.key === (b.dataset.filter === 'type' ? type : sector);
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on);
  });
  const cards = $$('.grid-card', view);
  const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
  let shown = 0;
  cards.forEach((c) => {
    const ok = (type === 'all' || c.dataset.type === type) && (sector === 'all' || c.dataset.sector === sector);
    c.hidden = !ok;
    if (ok) shown++;
  });
  $('[data-count]', view).textContent = `${shown} of ${cards.length} projects`;
  $('[data-empty]', view).hidden = shown > 0;
  if (instant || reduced.matches) return;
  // FLIP: cards glide to their new places, newcomers fade up
  cards.forEach((c, i) => {
    if (c.hidden) return;
    const a = first.get(c), b = c.getBoundingClientRect();
    if (a.width) {
      c.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.1,1)' });
    } else {
      c.classList.add('in');
      c.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: i * 40, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' });
    }
  });
}

/* ---------------- Project ---------------- */

function mountProject() {
  // preload the next project's cover so the transition feels instant
  const next = $('.proj-next img', view);
  if (next) next.loading = 'eager';
  return null;
}

/* ---------------- Process ---------------- */

function mountProcess() {
  const steps = $$('[data-pstep]', view);
  const imgs = $$('[data-pimg]', view);
  const num = $('[data-pnum]', view);
  const line = $('[data-pline]', view);
  const list = $('.pflow-steps', view);
  let active = 0;
  scrollFns.push((vh) => {
    let idx = 0;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.55) idx = i; });
    const r = list.getBoundingClientRect();
    const k = clamp((vh * 0.55 - r.top) / r.height);
    return () => {
      line.style.transform = `scaleY(${k})`;
      if (idx === active) return;
      active = idx;
      steps.forEach((s, i) => s.classList.toggle('is-on', i <= idx));
      imgs.forEach((m, i) => m.classList.toggle('is-on', i === idx));
      num.textContent = String(idx + 1).padStart(2, '0');
    };
  });
  return null;
}

/* ---------------- Contact ---------------- */

function mountContact() {
  const form = $('[data-form]', view);
  const done = $('[data-done]', form);
  const msgs = {
    name: 'Please tell us your name.',
    email: 'Please enter a valid email address.',
    type: 'Please choose a project type.',
    message: 'A few words about the project, please.',
  };
  const fieldOf = (el) => el.closest('.field');
  const check = (el) => {
    const f = fieldOf(el);
    const group = el.type === 'radio' ? $$(`[name="${el.name}"]`, form) : [el];
    const ok = el.type === 'radio' ? group.some((r) => r.checked) : el.checkValidity() && el.value.trim() !== '';
    f.classList.toggle('is-bad', !ok);
    $('[data-err]', f).textContent = ok ? '' : msgs[el.name];
    group.forEach((g) => g.setAttribute('aria-invalid', String(!ok)));
    return ok;
  };
  $$('input, textarea', form).forEach((el) => {
    el.addEventListener('blur', () => { if (el.type !== 'radio' && el.value) check(el); });
    el.addEventListener('input', () => { if (fieldOf(el).classList.contains('is-bad')) check(el); });
    el.addEventListener('change', () => { if (el.type === 'radio') check(el); });
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const els = [form.elements.name, form.elements.email, $('[name="type"]', form), form.elements.message];
    const bad = els.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const btn = $('[data-submit]', form);
    btn.disabled = true;
    btn.classList.add('is-busy');
    await wait(900);
    $('[data-done-name]', form).textContent = `, ${form.elements.name.value.trim().split(' ')[0]}`;
    form.classList.add('is-done');
    done.hidden = false;
    done.focus();
    btn.disabled = false;
    btn.classList.remove('is-busy');
  });
  $('[data-again]', form).addEventListener('click', () => {
    form.reset();
    form.classList.remove('is-done');
    done.hidden = true;
    form.elements.name.focus();
  });
  return null;
}

/* ---------------- Global chrome ---------------- */

const menuBtn = $('[data-menu-btn]');
const menu = $('[data-menu]');
function closeMenu() {
  if (menu.hidden) return;
  menuBtn.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
  document.body.classList.remove('menu-open');
  setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduced.matches ? 0 : 500);
}
menuBtn.addEventListener('click', () => {
  if (menu.classList.contains('is-open')) return closeMenu();
  menu.hidden = false;
  requestAnimationFrame(() => menu.classList.add('is-open'));
  menuBtn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
// a click on the link to the page you are already on just closes the menu
menu.addEventListener('click', (e) => { if (e.target.closest('a')?.getAttribute('href') === location.hash) closeMenu(); });

$('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); view.focus(); });
$('[data-totop]').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' }));

// cursor follower with a label over interactive cards
(() => {
  const dot = $('[data-cursor]');
  const lbl = $('[data-cursor-label]');
  if (!finePointer.matches || reduced.matches) { dot.remove(); return; }
  let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
  const loop = () => {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    wake();
    const t = e.target.closest?.('[data-cursor]');
    dot.classList.toggle('is-big', !!t && t !== dot);
    if (t && t !== dot) lbl.textContent = t.dataset.cursor;
    dot.classList.toggle('is-link', !t && !!e.target.closest?.('a, button, label, input, textarea'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => { x = y = -100; wake(); });
})();

// warm the cache for project covers once the first page has settled
addEventListener('load', () => setTimeout(() => {
  PROJECTS.forEach((p) => { const i = new Image(); i.src = `img/${p.img.name}-900.webp`; });
}, 2500));

render(true);
