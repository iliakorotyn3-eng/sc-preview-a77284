// HTML templates for every view. Each returns a string; behaviour is wired up in app.js.
import {
  PROJECTS, SECTORS, TYPES, SERVICE_GROUPS, PROCESS, MATERIALS, PRINCIPLES, DISCIPLINES, PROJECT_TYPES,
} from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');

const WIDTHS = (name) => {
  if (name.startsWith('mat-')) return [500, 1000];
  if (PROJECTS.some((p) => p.img.name === name)) return [900, 1800];
  return [800, 1400];
};

export function img(name, { sizes = '100vw', alt = '', eager = false, cls = '' } = {}) {
  const [a, b] = WIDTHS(name);
  return `<img class="${cls}" src="img/${name}-${a}.webp" srcset="img/${name}-${a}.webp ${a}w, img/${name}-${b}.webp ${b}w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

// Splits text into words that can be revealed one by one.
const words = (text) =>
  esc(text).split(' ').map((w, i) => `<span class="wd" style="--i:${i}">${w}</span>`).join(' ');

const label = (n, text) => `<p class="label" data-reveal><span>${n}</span>${text}</p>`;
const arrow = `<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
const services = SERVICE_GROUPS.flatMap((g) => g.items.map(([name, text]) => ({ name, text, group: g })));

const projectCard = (p, i, { sizes = '(max-width: 760px) 86vw, 36vw', cls = 'pcard' } = {}) => `
  <a class="${cls}" href="#/work/${p.slug}" data-cursor="View" data-tilt data-type="${p.type}" data-sector="${p.sector}">
    <div class="pcard-media" style="--r:${p.img.ratio}">${img(p.img.name, { sizes, alt: `${p.title}: ${p.work}` })}</div>
    <div class="pcard-meta">
      <span class="pcard-n">${pad(i + 1)}</span>
      <h3 class="pcard-title">${esc(p.title)}</h3>
      <p class="pcard-sub">${SECTORS[p.sector].short} · ${TYPES[p.type]}</p>
    </div>
  </a>`;

const cta = (title = 'Have a space <em>in mind?</em>') => `
  <section class="cta" data-theme="dark">
    <div class="cta-marquee" aria-hidden="true"><div>${'Hotels · Workplaces · Real estate · Public space · '.repeat(4)}</div></div>
    <div class="wrap cta-in">
      ${label('—', 'Enquiries')}
      <h2 class="cta-title" data-reveal>${title}</h2>
      <p class="cta-text" data-reveal>Tell us about the site, the audience and the feeling you want people to leave with. We reply with first thoughts, not a sales pitch.</p>
      <a class="btn btn-light btn-lg" href="#/contact" data-reveal>Discuss a project ${arrow}</a>
    </div>
  </section>`;

/* ---------------- Home ---------------- */

export function home() {
  const steps = PROCESS.map((s, i) => `
    <li class="tl-step" style="--i:${i}">
      <span class="tl-dot" aria-hidden="true"></span>
      <span class="tl-n">${pad(i + 1)}</span>
      <h3 class="tl-title">${esc(s.title)}</h3>
      <p class="tl-text">${esc(s.text)}</p>
    </li>`).join('');

  return `
  <section class="hero" data-theme="dark" data-hero>
    <div class="hero-stage">
      <div class="hero-gl" data-hero-gl><div class="hero-fallback">${img('lobby', { alt: '' })}</div></div>
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="hero-dim" aria-hidden="true"></div>
      <div class="hero-in wrap">
        <p class="eyebrow hero-eyebrow">Art consultancy · Design · Fabrication</p>
        <h1 class="hero-title">
          <span class="ln"><span>Art that</span></span>
          <span class="ln"><span>transforms</span></span>
          <span class="ln"><span><em>environments.</em></span></span>
        </h1>
        <div class="hero-foot">
          <p class="hero-sub">Artworks, installations and finishes for hotels, workplaces, real estate and public space, from first idea to final installation.</p>
          <div class="hero-cta">
            <a class="btn btn-light" href="#/work">Explore our work ${arrow}</a>
            <a class="btn btn-ghost" href="#/contact">Discuss a project</a>
          </div>
        </div>
      </div>
      <div class="hero-meta wrap" aria-hidden="true">
        <span>Gallery N° 01</span><span class="hero-scroll"><i></i>Scroll</span><span>Ribbon, polished bronze</span>
      </div>
    </div>
  </section>

  <section class="intro sec" data-theme="light">
    <div class="wrap intro-grid">
      ${label('01', 'The studio')}
      <p class="statement" data-words>${words('We unite artists, designers, architects and technical specialists to create expressive environments, from the first idea to the finished installation.')}</p>
      <figure class="intro-fig frame" data-reveal-img>
        <div class="frame-in" data-speed="0.12">${img('studio-model', { sizes: '(max-width: 760px) 92vw, 34vw', alt: 'Architect refining a model in the studio' })}</div>
      </figure>
      <div class="intro-side">
        <ul class="pillars">
          ${PRINCIPLES.map(([t, d], i) => `<li data-reveal style="--d:${i * 90}ms"><span class="pillar-n">${pad(i + 1)}</span><h3>${t}</h3><p>${esc(d)}</p></li>`).join('')}
        </ul>
        <a class="link-arrow" href="#/about" data-reveal>About the studio ${arrow}</a>
      </div>
    </div>
  </section>

  <section class="sectors sec" data-theme="light">
    <div class="wrap">
      <header class="sec-head">
        ${label('02', 'Sectors')}
        <h2 class="h2" data-reveal>Spaces where art <em>earns its place</em></h2>
      </header>
      <div class="sector-row">
        ${[
          ['hospitality', 'sector-hotels', 'Lobbies, suites, dining and leisure areas'],
          ['corporate', 'sector-corporate', 'Receptions, workspaces, campuses and experience centres'],
          ['public', 'sector-public', 'Civic artworks and outdoor installations'],
        ].map(([key, im, areas], i) => `
          <a class="sector" href="#/work?sector=${key}" data-reveal style="--d:${i * 110}ms" data-cursor="Explore">
            ${img(im, { sizes: '(max-width: 760px) 92vw, 50vw', alt: '' })}
            <span class="sector-n">${pad(i + 1)}</span>
            <span class="sector-body">
              <span class="sector-title">${SECTORS[key].label}</span>
              <span class="sector-areas">${areas}</span>
              <span class="sector-link">View projects ${arrow}</span>
            </span>
          </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="featured" data-theme="dark" data-hscroll>
    <div class="hs-sticky">
      <header class="wrap hs-head">
        ${label('03', 'Selected work')}
        <h2 class="h2" data-reveal>Six recent <em>commissions</em></h2>
        <div class="hs-progress" aria-hidden="true"><span data-hs-bar></span></div>
      </header>
      <div class="hs-viewport">
        <div class="hs-track" data-track>
          ${PROJECTS.map((p, i) => projectCard(p, i, { cls: 'pcard hs-card' })).join('')}
          <a class="hs-end" href="#/work"><span>All work</span>${arrow}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="svc sec" data-theme="light" data-hover-media>
    <div class="wrap">
      <header class="sec-head sec-head-split">
        <div>${label('04', 'Services')}<h2 class="h2" data-reveal>From first idea <em>to ongoing care</em></h2></div>
        <p class="sec-lede" data-reveal>Fourteen disciplines under one roof, so strategy, making and maintenance never get lost between suppliers.</p>
      </header>
      <ol class="svc-list">
        ${services.map((s, i) => `
          <li class="svc-row" data-img="${s.group.img}" data-reveal style="--d:${(i % 4) * 50}ms">
            <a href="#/services" class="svc-link">
              <span class="svc-n">${pad(i + 1)}</span>
              <span class="svc-name">${esc(s.name)}</span>
              <span class="svc-group">${esc(s.group.title)}</span>
            </a>
          </li>`).join('')}
      </ol>
      <div class="svc-more"><a class="btn btn-dark" href="#/services">Explore services ${arrow}</a></div>
    </div>
    <div class="hover-media" data-hover-img aria-hidden="true"><img alt="" src="img/${SERVICE_GROUPS[0].img}-800.webp"></div>
  </section>

  <section class="proc sec" data-theme="light" data-timeline>
    <div class="wrap">
      <header class="sec-head sec-head-split">
        <div>${label('05', 'Process')}<h2 class="h2" data-reveal>Six steps, <em>one studio</em></h2></div>
        <a class="link-arrow" href="#/process" data-reveal>See the full process ${arrow}</a>
      </header>
      <div class="tl">
        <div class="tl-line" aria-hidden="true"><span data-tl-fill></span></div>
        <ol class="tl-steps">${steps}</ol>
      </div>
    </div>
  </section>

  <section class="mats sec" data-theme="dark">
    <div class="wrap">
      <header class="sec-head sec-head-split">
        <div>${label('06', 'Materials')}<h2 class="h2" data-reveal>Materials you can <em>almost touch</em></h2></div>
        <p class="sec-lede" data-reveal>We sample everything by hand before it is specified. Hover, tap or use the arrow keys to explore.</p>
      </header>
      <div class="mat-strip" data-mats role="tablist" aria-label="Materials">
        ${MATERIALS.map(([name, im, text], i) => `
          <button class="mat${i === 0 ? ' is-on' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-mat>
            ${img(im, { sizes: '(max-width: 760px) 70vw, 40vw', alt: '' })}
            <span class="mat-n">${pad(i + 1)}</span>
            <span class="mat-body"><span class="mat-name">${name}</span><span class="mat-text">${text}</span></span>
          </button>`).join('')}
      </div>
    </div>
  </section>

  <section class="clients sec" data-theme="light">
    <div class="wrap clients-in">
      <header class="sec-head">
        ${label('07', 'Clients')}
        <h2 class="h2" data-reveal>Hotel groups, developers <em>and cities</em></h2>
        <p class="sec-lede" data-reveal>We work with international hospitality brands, real estate developers, corporate headquarters and public bodies. Client names are shared privately on request.</p>
      </header>
      <ul class="logos">
        ${Array.from({ length: 8 }, (_, i) => `<li class="logo" data-reveal style="--d:${i * 60}ms">${logoMark(i)}<span>Client logo</span></li>`).join('')}
      </ul>
      <p class="logos-note" data-reveal>Logo placeholders. Approved client marks will be supplied separately.</p>
    </div>
  </section>

  ${cta()}`;
}

function logoMark(i) {
  const marks = [
    '<circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" stroke-width="2"/>',
    '<rect x="9" y="9" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(45 20 20)"/>',
    '<path d="M8 30 20 10l12 20Z" fill="none" stroke="currentColor" stroke-width="2"/>',
    '<path d="M8 20h24M20 8v24" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="currentColor"/>',
    '<path d="M10 28c4-12 16-12 20 0" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="14" r="3" fill="currentColor"/>',
    '<rect x="9" y="12" width="9" height="16" fill="currentColor"/><rect x="22" y="12" width="9" height="16" fill="none" stroke="currentColor" stroke-width="2"/>',
    '<circle cx="15" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="25" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="2"/>',
    '<path d="M9 26h22M12 20h16M15 14h10" stroke="currentColor" stroke-width="2"/>',
  ];
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${marks[i % marks.length]}</svg>`;
}

/* ---------------- Work ---------------- */

export function work(query) {
  const type = query.get('type') || 'all';
  const sector = query.get('sector') || 'all';
  const btn = (group, key, text, current) =>
    `<button class="chip${current === key ? ' is-on' : ''}" type="button" data-filter="${group}" data-key="${key}" aria-pressed="${current === key}">${text}</button>`;
  return `
  <section class="page-head" data-theme="light">
    <div class="wrap">
      <p class="eyebrow" data-reveal>Portfolio · ${pad(PROJECTS.length)} projects</p>
      <h1 class="page-title"><span class="ln"><span>Selected</span></span> <span class="ln"><span><em>work</em></span></span></h1>
      <p class="page-lede" data-reveal>Sculpture, installations, interactive rooms and landscape art for hotels, workplaces and public space. Filter by the kind of work or by sector.</p>
    </div>
  </section>
  <section class="work sec-tight" data-theme="light">
    <div class="wrap">
      <div class="filters" data-reveal>
        <div class="filter-group" role="group" aria-label="Filter by type">
          <span class="filter-label">Type</span>
          ${btn('type', 'all', 'All', type)}
          ${Object.entries(TYPES).map(([k, v]) => btn('type', k, v, type)).join('')}
        </div>
        <div class="filter-group" role="group" aria-label="Filter by sector">
          <span class="filter-label">Sector</span>
          ${btn('sector', 'all', 'All', sector)}
          ${Object.entries(SECTORS).map(([k, v]) => btn('sector', k, v.short, sector)).join('')}
        </div>
        <p class="filter-count" aria-live="polite" data-count></p>
      </div>
      <div class="work-grid" data-grid>
        ${PROJECTS.map((p, i) => projectCard(p, i, { cls: 'pcard grid-card', sizes: '(max-width: 760px) 92vw, 46vw' })).join('')}
      </div>
      <div class="work-empty" data-empty hidden>
        <p>No sample projects match this combination yet.</p>
        <button class="btn btn-dark" type="button" data-reset>Show all work</button>
      </div>
    </div>
  </section>
  ${cta('A brief that <em>doesn’t fit a filter?</em>')}`;
}

/* ---------------- Project detail ---------------- */

export function project(slug) {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0) return null;
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const [g1, g2] = p.gallery;
  return {
    title: p.title,
    html: `
  <article class="proj">
    <header class="proj-hero" data-theme="dark">
      <div class="proj-hero-media" data-speed="0.25">${img(p.img.name, { eager: true, alt: `${p.title}: ${p.work}` })}</div>
      <div class="proj-hero-in wrap">
        <p class="crumbs" data-reveal><a href="#/work">Work</a> <span aria-hidden="true">/</span> <a href="#/work?sector=${p.sector}">${SECTORS[p.sector].short}</a></p>
        <h1 class="proj-title"><span class="ln"><span>${esc(p.title)}</span></span></h1>
        <p class="proj-work" data-reveal><em>${esc(p.work)}</em> · ${p.year}</p>
      </div>
    </header>
    <section class="proj-body sec-tight" data-theme="light">
      <div class="wrap">
        <dl class="proj-meta" data-reveal>
          <div><dt>Sector</dt><dd>${SECTORS[p.sector].label}</dd></div>
          <div><dt>Type</dt><dd>${TYPES[p.type]}</dd></div>
          <div><dt>Scale</dt><dd>${esc(p.scale)}</dd></div>
          <div><dt>Year</dt><dd>${p.year}</dd></div>
        </dl>
        <p class="proj-lede" data-words>${words(p.lede)}</p>
        <div class="proj-cols">
          <section class="proj-block" data-reveal>
            <h2 class="proj-h">Concept</h2>
            <p>${esc(p.concept)}</p>
          </section>
          <section class="proj-block" data-reveal>
            <h2 class="proj-h">Materials</h2>
            <ul class="tags">${p.materials.map((m) => `<li>${m}</li>`).join('')}</ul>
          </section>
        </div>
        <div class="proj-gallery">
          <figure class="frame g1" data-reveal-img style="--r:${g1.ratio}"><div class="frame-in" data-speed="0.08">${img(g1.name, { sizes: '(max-width: 760px) 92vw, 55vw', alt: `${p.title}, detail` })}</div></figure>
          <figure class="frame g2" data-reveal-img style="--r:${g2.ratio}"><div class="frame-in" data-speed="0.16">${img(g2.name, { sizes: '(max-width: 760px) 92vw, 38vw', alt: `${p.title}, view` })}</div></figure>
        </div>
        <section class="proj-outcome" data-reveal>
          <h2 class="proj-h">Outcome</h2>
          <p>${esc(p.outcome)}</p>
        </section>
        <p class="proj-note" data-reveal>Fictional sample project with placeholder imagery.</p>
      </div>
    </section>
    <a class="proj-next" href="#/work/${next.slug}" data-theme="dark" data-cursor="Next">
      <span class="proj-next-media">${img(next.img.name, { alt: '' })}</span>
      <span class="wrap proj-next-in">
        <span class="eyebrow">Next project</span>
        <span class="proj-next-title">${esc(next.title)} ${arrow}</span>
      </span>
    </a>
  </article>`,
  };
}

/* ---------------- Services ---------------- */

export function servicesPage() {
  let n = 0;
  return `
  <section class="page-head" data-theme="light">
    <div class="wrap">
      <p class="eyebrow" data-reveal>Services · 14 disciplines</p>
      <h1 class="page-title"><span class="ln"><span>What we</span></span> <span class="ln"><span><em>make happen</em></span></span></h1>
      <p class="page-lede" data-reveal>Strategy, design, fabrication and care, delivered by one studio so the idea survives all the way to the opening night.</p>
    </div>
  </section>
  ${SERVICE_GROUPS.map((g, gi) => `
  <section class="sgroup sec-tight" data-theme="${gi % 2 ? 'dark' : 'light'}">
    <div class="wrap sgroup-in">
      <div class="sgroup-side">
        <p class="label" data-reveal><span>${pad(gi + 1)}</span>Chapter</p>
        <h2 class="h2" data-reveal>${g.title.replace('&', '<em>&amp;</em>')}</h2>
        <figure class="frame sgroup-fig" data-reveal-img><div class="frame-in" data-speed="0.1">${img(g.img, { sizes: '(max-width: 760px) 92vw, 34vw', alt: '' })}</div></figure>
      </div>
      <ol class="sgroup-list">
        ${g.items.map(([name, text]) => `
          <li class="sitem" data-reveal>
            <span class="sitem-n">${pad(++n)}</span>
            <h3 class="sitem-name">${esc(name)}</h3>
            <p class="sitem-text">${esc(text)}</p>
          </li>`).join('')}
      </ol>
    </div>
  </section>`).join('')}
  ${cta()}`;
}

/* ---------------- About ---------------- */

export function about() {
  return `
  <section class="page-head about-head" data-theme="light">
    <div class="wrap">
      <p class="eyebrow" data-reveal>About the studio</p>
      <h1 class="page-title"><span class="ln"><span>A studio of</span></span> <span class="ln"><span><em>many hands</em></span></span></h1>
    </div>
  </section>
  <section class="about-quote sec-tight" data-theme="light">
    <div class="wrap">
      <blockquote class="statement" data-words>${words('We unite artists, designers, architects and technical specialists to create expressive environments, from the first idea to the finished installation.')}</blockquote>
    </div>
  </section>
  <section class="collage" data-theme="light" aria-label="Studio at work">
    <div class="wrap collage-in">
      <figure class="frame c1" data-reveal-img><div class="frame-in" data-speed="0.06">${img('studio', { sizes: '(max-width: 760px) 92vw, 50vw', alt: 'The studio floor' })}</div></figure>
      <figure class="frame c2" data-reveal-img><div class="frame-in" data-speed="0.2">${img('studio-carve', { sizes: '(max-width: 760px) 60vw, 26vw', alt: 'A sculptor carving a form' })}</div></figure>
      <figure class="frame c3" data-reveal-img><div class="frame-in" data-speed="0.12">${img('studio-weld', { sizes: '(max-width: 760px) 80vw, 34vw', alt: 'Metal fabrication in the workshop' })}</div></figure>
    </div>
  </section>
  <section class="principles sec" data-theme="dark">
    <div class="wrap">
      <header class="sec-head">${label('01', 'What we stand for')}<h2 class="h2" data-reveal>Made with care, <em>built to last</em></h2></header>
      <div class="principle-grid">
        ${PRINCIPLES.map(([t, d], i) => `
          <article class="principle" data-reveal style="--d:${i * 100}ms">
            <span class="principle-n">${pad(i + 1)}</span>
            <h3>${t}</h3>
            <p>${esc(d)}</p>
          </article>`).join('')}
      </div>
    </div>
  </section>
  <section class="disciplines sec" data-theme="light">
    <div class="wrap">
      <header class="sec-head sec-head-split">
        <div>${label('02', 'The team')}<h2 class="h2" data-reveal>Four disciplines, <em>one table</em></h2></div>
        <p class="sec-lede" data-reveal>Every project is led by a small mixed team that stays with it from the first site visit to the last bolt.</p>
      </header>
      <ul class="disc-list">
        ${DISCIPLINES.map(([t, d], i) => `<li class="disc" data-reveal style="--d:${i * 70}ms"><span class="disc-n">${pad(i + 1)}</span><h3>${t}</h3><p>${esc(d)}</p></li>`).join('')}
      </ul>
    </div>
  </section>
  ${cta('Let’s make something <em>worth visiting</em>')}`;
}

/* ---------------- Process ---------------- */

export function processPage() {
  return `
  <section class="page-head" data-theme="light">
    <div class="wrap">
      <p class="eyebrow" data-reveal>Process · six steps</p>
      <h1 class="page-title"><span class="ln"><span>From discovery</span></span> <span class="ln"><span><em>to daily care</em></span></span></h1>
      <p class="page-lede" data-reveal>A clear path with a deliverable at every step, so you always know what has been decided and what comes next.</p>
    </div>
  </section>
  <section class="pflow sec-tight" data-theme="light" data-pflow>
    <div class="wrap pflow-in">
      <div class="pflow-media" aria-hidden="true">
        <div class="pflow-frame">
          ${PROCESS.map((s, i) => `<div class="pflow-img${i === 0 ? ' is-on' : ''}" data-pimg>${img(s.img, { sizes: '(max-width: 760px) 92vw, 42vw', alt: '' })}</div>`).join('')}
          <span class="pflow-count"><b data-pnum>01</b> / ${pad(PROCESS.length)}</span>
        </div>
      </div>
      <div class="pflow-steps">
      <span class="pflow-line" aria-hidden="true"><i data-pline></i></span>
      <ol>
        ${PROCESS.map((s, i) => `
          <li class="pstep${i === 0 ? ' is-on' : ''}" data-pstep>
            <span class="pstep-n">${pad(i + 1)}</span>
            <h2 class="pstep-title">${esc(s.title)}</h2>
            <p class="pstep-text">${esc(s.text)}</p>
            <p class="pstep-gives"><span>You receive</span>${esc(s.gives)}</p>
          </li>`).join('')}
      </ol>
      </div>
    </div>
  </section>
  ${cta('Start with a <em>discovery call</em>')}`;
}

/* ---------------- Contact ---------------- */

export function contact() {
  return `
  <section class="contact" data-theme="dark">
    <div class="wrap contact-in">
      <div class="contact-side">
        <p class="eyebrow" data-reveal>Enquiries</p>
        <h1 class="page-title"><span class="ln"><span>Discuss</span></span> <span class="ln"><span><em>a project</em></span></span></h1>
        <p class="page-lede" data-reveal>Share a few details and the studio will come back with first thoughts and the right people for your site.</p>
        <ol class="next-steps" data-reveal>
          <li><span>01</span>We read your brief and look at the site.</li>
          <li><span>02</span>A short call with a creative lead.</li>
          <li><span>03</span>A first idea and a budget frame.</li>
        </ol>
      </div>
      <form class="form" novalidate data-form data-reveal>
        <div class="field">
          <label for="f-name">Name</label>
          <input id="f-name" name="name" type="text" autocomplete="name" required maxlength="80">
          <span class="field-err" data-err></span>
        </div>
        <div class="field">
          <label for="f-email">Email</label>
          <input id="f-email" name="email" type="email" autocomplete="email" required maxlength="120">
          <span class="field-err" data-err></span>
        </div>
        <fieldset class="field field-types">
          <legend>Project type</legend>
          <div class="type-chips">
            ${PROJECT_TYPES.map((t, i) => `<label class="tchip"><input type="radio" name="type" value="${esc(t)}" ${i === 0 ? 'required' : ''}><span>${esc(t)}</span></label>`).join('')}
          </div>
          <span class="field-err" data-err></span>
        </fieldset>
        <div class="field">
          <label for="f-msg">Message</label>
          <textarea id="f-msg" name="message" rows="5" required maxlength="2000" placeholder="The site, the audience, the timing…"></textarea>
          <span class="field-err" data-err></span>
        </div>
        <div class="form-foot">
          <button class="btn btn-light btn-lg" type="submit" data-submit><span>Send enquiry</span> ${arrow}</button>
          <p class="form-note">Demo form. Nothing is sent or stored.</p>
        </div>
        <div class="form-done" data-done hidden tabindex="-1">
          <p class="form-done-title">Thank you<span data-done-name></span>.</p>
          <p>In the live site your enquiry would now reach the studio. In this demo nothing was sent.</p>
          <button class="btn btn-ghost" type="button" data-again>Write another</button>
        </div>
      </form>
    </div>
  </section>`;
}

export function notFound() {
  return `
  <section class="page-head nf" data-theme="light">
    <div class="wrap">
      <p class="eyebrow">404</p>
      <h1 class="page-title"><span class="ln"><span>This room</span></span> <span class="ln"><span><em>is empty</em></span></span></h1>
      <p class="page-lede">The page you were looking for isn’t part of this demo.</p>
      <a class="btn btn-dark" href="#/">Back to the gallery</a>
    </div>
  </section>`;
}
