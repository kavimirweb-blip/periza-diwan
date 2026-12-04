/* The Diwan: the owner's Stitch design (round arches, deep teal, two lines) with the label's own films and scroll motion.
   Loaded before store.js, which calls window.PZHome, window.PZ_ROUTES and window.PZ_AFTER. */
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = v => Math.max(0, Math.min(1, v)), span = (p, a, b) => clamp((p - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
let C = {}; // shop helpers handed over by store.js

/* ---------- films: loaded when near, played only in view ---------- */
let paused = false; const seen = new Set();
const play = v => { if (!paused && !still && v.dataset.on === '1') v.play().catch(() => {}); };
const near = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && v.dataset.src && !v.src && !still) { v.src = v.dataset.src; near.unobserve(v); play(v); } }), { rootMargin: '500px 300px' });
const view = new IntersectionObserver(es => es.forEach(e => { const v = e.target; v.dataset.on = e.isIntersecting ? '1' : '0'; e.isIntersecting ? play(v) : v.pause(); }), { threshold: .15 });
function films(root = document) { $$('video[data-src]', root).forEach(v => { if (seen.has(v)) return; seen.add(v); v.muted = true; near.observe(v); view.observe(v); v.addEventListener('canplay', () => play(v)); }); seen.forEach(v => { if (!v.isConnected) { seen.delete(v); near.unobserve(v); view.unobserve(v); } }); }
const film = (name, cls = '', label = '') => `<video class="${cls}" data-src="media/${name}.mp4" poster="media/${name}.jpg" muted loop playsinline preload="none"${label ? ` aria-label="${label}"` : ' aria-hidden="true"'}></video>`;
window.PZFilms = { films, film, setPaused(p) { paused = p; seen.forEach(v => p ? v.pause() : play(v)); }, get paused() { return paused; } };

/* ---------- one scroll engine for every effect on the page ---------- */
let fx = [], io = [], raf = 0;
const run = () => { raf = 0; fx.forEach(f => f()); };
const tick = () => { if (!raf) raf = requestAnimationFrame(run); };
addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
function clean() { fx = []; io.forEach(o => o.disconnect()); io = []; document.body.classList.remove('d-onfilm'); }
const progress = el => { const r = el.getBoundingClientRect(), len = r.height - innerHeight; return len > 0 ? clamp(-r.top / len) : 0; };
const through = el => { const r = el.getBoundingClientRect(); return clamp((innerHeight - r.top) / (innerHeight + r.height)); };

function reveals(root) {
  /* a fully clipped element never counts as visible, so wipes are watched through their parent */
  const owner = new Map();
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (owner.get(e.target) || [e.target]).forEach(el => el.classList.add('in')); o.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.rise', root).forEach(el => o.observe(el));
  $$('.wipe', root).forEach(el => { owner.set(el.parentElement, [el]); o.observe(el.parentElement); }); io.push(o);
}
function parallax(root) {
  if (still) return;
  const els = $$('[data-par]', root);
  if (els.length) fx.push(() => els.forEach(el => { const host = el.closest('[data-parbox]') || el.parentElement; const r = host.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; el.style.translate = `0 ${((through(host) - .5) * +el.dataset.par).toFixed(1)}px`; }));
}

/* ---------- pieces ---------- */
const MODERN = ['anaar', 'zamurd', 'chandni', 'noir-saree', 'safed', 'sapphire'], ETHNIC = ['neelam', 'surkh', 'ivory-chikan', 'tamra', 'jheel', 'mehr'];
const isModern = p => p.cat === 'drapes' || p.cat === 'gowns';
const pick = list => list.map(s => C.livP().find(p => p.slug === s)).filter(Boolean);
function dcard(p, arch) {
  return `<article class="d-card rv" data-pid="${p.id}">
  <a class="d-ph${arch ? ' arch' : ''}" href="#/product/${p.slug}" aria-label="${C.esc(p.name)}"><img src="img/${p.a}.jpg" alt="${C.esc(p.name)}" loading="lazy">${p.v ? `<video data-hover="media/${p.v}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}</a>
  <div class="d-meta"><div><h3><a href="#/product/${p.slug}">${C.esc(p.name)}</a></h3><p>${C.esc(p.colour)}</p></div><b>${C.money(p.price)}</b></div>
  <div class="d-buy"><div class="d-sizes" role="group" aria-label="Size for ${C.esc(p.name)}">${['S', 'M', 'L', 'Custom'].map(s => `<button type="button" aria-pressed="false" data-s="${s}">${s}</button>`).join('')}</div><button type="button" class="d-add">Add to bag</button></div></article>`;
}
function bindCards(root) {
  root.addEventListener('click', e => {
    const card = e.target.closest('.d-card'); if (!card) return;
    const s = e.target.closest('[data-s]');
    if (s) { $$('[data-s]', card).forEach(b => b.setAttribute('aria-pressed', b === s)); return; }
    if (e.target.closest('.d-add')) { const sel = $('[data-s][aria-pressed="true"]', card); if (!sel) { C.toast('Please choose a size'); return; } if (C.addToCart(+card.dataset.pid, sel.dataset.s)) C.openBag(); }
  });
  if (matchMedia('(hover: hover)').matches && !still) $$('.d-ph', root).forEach(a => { const v = $('video', a); if (!v) return; a.addEventListener('pointerenter', () => { v._on = 1; if (!v.src) v.src = v.dataset.hover; v.play().then(() => v._on && v.classList.add('on')).catch(() => {}); }); a.addEventListener('pointerleave', () => { v._on = 0; v.classList.remove('on'); v.pause(); }); });
}
const head = (k, h, p, link) => `<header class="d-head"><div><p class="d-k">${k}</p><h2 class="rise"><span>${h}</span></h2>${p ? `<p class="d-sub">${p}</p>` : ''}</div>${link ? `<a class="d-more" href="${link[1]}">${link[0]}</a>` : ''}</header>`;

const STEPS = [['I.', 'Visit or call', 'See the pieces at 100 Feet Road, or on a video call.'], ['II.', 'Choose and adjust', 'Pick the piece, the colour, the neckline and the sleeve.'], ['III.', 'Measure and deliver', 'A final fitting at the studio, then delivery or pickup.']];
const WORK = [['craft_neelam', 'Gold beadwork', 'Neelam, midnight blue', 'neelam'], ['craft_surkh', 'Mirror work', 'Surkh, deep pink', 'surkh'], ['craft_ivory', 'Silver embroidery', 'Ivory, with a soft dupatta', 'ivory-chikan'], ['craft_noir', 'The structured corset', 'Noir, a pre-draped black saree', 'noir-saree']];
const REELS = ['anaar', 'neelam', 'zamurd', 'surkh', 'dhaari', 'jheel', 'jamuni', 'sapphire', 'tamra', 'rajat', 'mehr', 'gulaab'];
const OCC = [['Wedding', 'neelam'], ['Sangeet', 'surkh'], ['Cocktail', 'zamurd'], ['Karwa Chauth', 'tamra'], ['Festive', 'ivory']];

/* ---------- hero: three arches that open into one full screen of film ---------- */
function hero(sec) {
  const stage = $('.h-stage', sec), arches = $$('.h-arch', sec), top = $('.h-top', sec), end = $('.h-end', sec), cue = $('.h-cue', sec);
  const paint = () => {
    const W = stage.clientWidth, H = stage.clientHeight, phone = W < 760;
    const p = still ? 0 : progress(sec), t = ease(span(p, .04, .68));
    const textBottom = top.offsetTop + top.offsetHeight + (phone ? 18 : 26);
    arches.forEach((a, i) => {
      let x0, y0, w0, h0, x1, w1;
      if (phone) { w0 = Math.min(W * .76, 380); x0 = (W - w0) / 2 + (i - 0) * 0; y0 = textBottom; h0 = H - textBottom + 40; x1 = 0; w1 = W; a.style.opacity = i === 0 ? 1 : 0; a.style.visibility = i === 0 ? '' : 'hidden'; }
      else { const side = i !== 1; w0 = Math.min(W * .25, 390); const gap = Math.min(W * .035, 52); x0 = W / 2 - w0 / 2 + (i - 1) * (w0 + gap); y0 = textBottom + (side ? 46 : 0); h0 = H - y0 + 60; w1 = W / 3 + 1; x1 = i * W / 3; a.style.opacity = 1; a.style.visibility = ''; }
      const w = lerp(w0, w1, t), x = lerp(x0, x1, t), y = lerp(y0, 0, t), h = lerp(h0, H, t), r = lerp(w0 / 2, 0, ease(span(t, .25, 1)));
      a.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px ${r}px 0 0;--ring:${1 - span(t, 0, .45)}`;
    });
    const gone = span(p, .03, .3); top.style.opacity = 1 - gone; top.style.translate = `0 ${-gone * 90}px`; top.style.pointerEvents = gone > .6 ? 'none' : '';
    const show = p > .62; end.classList.toggle('in', show); end.inert = !show; stage.style.setProperty('--shade', span(p, .45, .75));
    cue.style.opacity = p > .02 ? 0 : 1;
    const onFilm = !still && p > .5 && sec.getBoundingClientRect().bottom > 90; document.body.classList.toggle('d-onfilm', onFilm);
  };
  fx.push(paint); paint(); document.fonts && document.fonts.ready.then(paint);
  if (still) { sec.classList.add('still'); end.remove(); }
}

function words(sec) {
  const spans = $$('blockquote span', sec);
  if (still) { spans.forEach(s => s.style.opacity = 1); return; }
  fx.push(() => { const r = sec.getBoundingClientRect(), p = clamp((innerHeight * .88 - r.top) / (innerHeight * .62)); spans.forEach((s, i) => s.style.opacity = .13 + .87 * clamp(p * spans.length - i)); });
}

/* the modern line travels sideways while the page is scrolled down */
function rail(sec) {
  const tr = $('.r-track', sec), bar = $('.r-line i', sec);
  const flat = () => innerWidth < 900 || still;
  const size = () => { if (flat()) { sec.style.height = ''; tr.style.transform = ''; sec.classList.add('flat'); return; } sec.classList.remove('flat'); const over = Math.max(0, tr.scrollWidth - innerWidth); sec.style.height = innerHeight + over + 'px'; };
  size(); addEventListener('resize', size); io.push({ disconnect: () => removeEventListener('resize', size) });
  fx.push(() => { if (flat()) return; const over = Math.max(0, tr.scrollWidth - innerWidth), p = progress(sec); tr.style.transform = `translate3d(${-p * over}px,0,0)`; bar.style.transform = `scaleX(${p})`; });
  setTimeout(() => { size(); tick(); }, 600);
}

function work(sec) {
  const pics = $$('.w-pic', sec), steps = $$('.w-step', sec);
  let cur = -1;
  fx.push(() => {
    const mid = innerHeight * (innerWidth < 860 ? .72 : .55); let best = 0, d = 1e9;
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - mid); if (k < d) { d = k; best = i; } });
    if (best !== cur) { cur = best; pics.forEach((p, i) => p.classList.toggle('on', i === best)); steps.forEach((s, i) => s.classList.toggle('on', i === best)); }
    if (!still) { const r = steps[best].getBoundingClientRect(); const z = clamp((mid - r.top) / r.height); pics[best].firstElementChild.style.scale = (1.04 + z * .16).toFixed(3); }
  });
}

function occasions(sec) {
  const peek = $('.o-peek', sec), img = $('img', peek);
  $$('a[data-img]', sec).forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; img.src = `img/${a.dataset.img}.jpg`; peek.classList.add('on'); }); a.addEventListener('pointerleave', () => peek.classList.remove('on')); });
  sec.addEventListener('pointermove', e => { const r = sec.getBoundingClientRect(); peek.style.translate = `${e.clientX - r.left + 36}px ${e.clientY - r.top - 150}px`; });
}

function atelierBlock() {
  return `<section class="d-atelier" id="fitting"><div class="a-l"><p class="d-k">Chhatarpur atelier</p><h2 class="rise"><span>Made to your measurements</span></h2><p class="d-sub">Visit the studio on 100 Feet Road in New Delhi to see the pieces in person, or ask for a video call.</p>
  <ol class="a-steps"><i class="a-line"></i>${STEPS.map(s => `<li class="rv"><b>${s[0]}</b><div><h3>${s[1]}</h3><p>${s[2]}</p></div></li>`).join('')}</ol></div>
  <div class="a-r rv"><h3>Book a private fitting</h3><p>The studio confirms every slot.</p>${C.apptForm()}</div></section>`;
}
function lineDraw(root) { const line = $('.a-line', root); if (line) fx.push(() => { const r = line.parentElement.getBoundingClientRect(); line.style.transform = `scaleY(${still ? 1 : clamp((innerHeight * .75 - r.top) / r.height)})`; }); }

/* ---------- home ---------- */
window.PZHome = c => {
  C = { ...C, ...c }; clean();
  const { app } = c; document.title = 'Periza Couture | The Diwan: Couture for Every Celebration';
  const L = C.livP(), withFilm = REELS.map(s => L.find(p => p.v === s || p.slug === s)).filter(p => p && p.v);
  const quote = 'Where heritage meets ethereal beauty.';
  app.innerHTML = `
  <section class="d-hero" aria-label="Couture for every celebration"><div class="h-stage">
    <div class="h-top"><p class="d-k h-k">Chhatarpur &middot; New Delhi</p><h1><span>Couture for Every Celebration</span></h1><p>Lehengas, kurta sets and modern pre-set drapes, made to your measurements at 100 Feet Road.</p></div>
    <a class="h-arch" href="#/product/jheel" tabindex="-1">${film('hero_a', '', 'Aqua floral lehenga in a carved courtyard')}</a>
    <a class="h-arch" href="#/product/anaar" tabindex="-1">${film('hero_b', '', 'Pomegranate red gown under an arch')}</a>
    <a class="h-arch" href="#/product/sapphire" tabindex="-1">${film('hero_c', '', 'Sapphire drape against a painted wall')}</a>
    <div class="h-end"><p>Two lines, one atelier</p><h2><span>The Diwan</span></h2><div><a class="d-ghost" href="#/modern">Modern Design</a><a class="d-ghost" href="#/ethnic">Ethnic Dresses</a></div></div>
    <p class="h-cue">Scroll</p>
  </div></section>

  <section class="d-quote"><blockquote>${quote.split(' ').map(w => `<span>${w}</span>`).join(' ')}</blockquote><cite class="rv">from @perizacouture</cite></section>

  <section class="d-wings">${[['zamurd', 'The Moderne', 'Modern Design', 'Pre-set drapes, metallic pleats, gowns and capes for cocktail and reception nights.', 'Explore Modern Design', '#/modern', -70], ['neelam', 'The Mahal', 'Ethnic Aesthetic Dresses', 'Suits, shararas and bridal lehengas, embroidered for the arches of a wedding season.', 'Explore Ethnic Dresses', '#/ethnic', 70]].map((w, i) => `<a class="wing" href="${w[5]}" data-parbox><div class="w-arch wipe" ${i ? '' : ''}><div class="w-in">${film(w[0])}</div></div><div class="w-txt rv" data-par="${w[6] / 3}"><p class="d-k">No. ${i + 1} &middot; ${w[1]}</p><h2>${w[2]}</h2><p>${w[3]}</p><span>${w[4]}</span></div></a>`).join('')}</section>

  <section class="d-rail"><div class="r-stage">${head('The Moderne &middot; gowns &amp; drapes', 'Modern Design', 'Pre-set drapes, metallic pleats, gowns and structured co-ords.', ['View all modern pieces', '#/modern'])}
    <div class="r-track">${pick(MODERN).map(p => dcard(p)).join('')}<a class="r-end" href="#/modern"><span>See the whole line</span></a></div><div class="r-line" aria-hidden="true"><i></i></div></div></section>

  <section class="d-band" data-parbox aria-label="The courtyard">
    <div class="b-tri"><div><img data-par="120" src="img/cy_arch.jpg" alt="Under the courtyard arches" loading="lazy"></div><div>${film('courtyard', '', 'Four looks together in the courtyard')}</div><div><img data-par="-120" src="img/cy_flowers.jpg" alt="The courtyard seen through bougainvillea" loading="lazy"></div></div>
    <div class="b-t"><h2 class="rise"><span>A Season in the Courtyard</span></h2><a class="d-ghost" href="#/shop">Explore</a></div></section>

  <section class="d-sec d-ethnic">${head('The Mahal &middot; lehengas, suits &amp; shararas', 'Ethnic Aesthetic Dresses', 'Bridal and festive lehengas, mirror-work skirts and embroidered kurta sets.', ['View all ethnic pieces', '#/ethnic'])}<div class="d-grid three">${pick(ETHNIC).map(p => dcard(p, true)).join('')}</div></section>

  <section class="d-work"><div class="w-stick">${WORK.map(w => `<div class="w-pic"><img src="img/${w[0]}.jpg" alt="${w[1]} on ${w[2]}" loading="lazy"></div>`).join('')}</div>
    <div class="w-list"><div class="w-title"><p class="d-k">Look closer</p><h2 class="rise"><span>The work of the hand</span></h2></div>${WORK.map(w => `<div class="w-step"><h3>${w[1]}</h3><p>${w[2]}</p><a class="d-more" href="#/product/${w[3]}">See the piece</a></div>`).join('')}</div></section>

  <section class="d-sec d-reels">${head('From the label&rsquo;s own shoots', 'Watch them move', '', ['@perizacouture', 'https://www.instagram.com/perizacouture/'])}
    <div class="x-strip">${withFilm.map(p => `<a class="x-reel" href="#/product/${p.slug}">${film(p.v, '', p.name + ' in motion')}<span>${C.esc(p.name)}</span></a>`).join('')}</div>
    <div class="x-arrows"><button type="button" data-x="-1" aria-label="Previous films"></button><button type="button" data-x="1" aria-label="Next films"></button></div></section>

  <section class="d-occ"><p class="d-k">Dress for the day</p><h2 class="sr">Shop by occasion</h2><ul>${OCC.map(o => `<li class="rise"><a data-img="${o[1]}" href="#/shop?occ=${encodeURIComponent(o[0])}"><span>${o[0]}</span></a></li>`).join('')}</ul><div class="o-peek" aria-hidden="true"><img alt=""></div></section>
  ${atelierBlock()}`;
  hero($('.d-hero')); words($('.d-quote')); rail($('.d-rail')); work($('.d-work')); occasions($('.d-occ')); lineDraw(app);
  const strip = $('.x-strip'); $$('[data-x]').forEach(b => b.onclick = () => strip.scrollBy({ left: +b.dataset.x * strip.clientWidth * .8, behavior: 'smooth' }));
  bindCards($('.d-rail')); bindCards($('.d-ethnic'));
  reveals(app); parallax(app); films(app); c.bindAppt(); tick();
  window.__scrubOff = clean;
};

/* ---------- the two lines and the atelier ---------- */
function line(key) {
  return (_, q) => {
    clean(); const modern = key === 'modern';
    const [title, kicker, sub, cats, reel] = modern
      ? ['Modern Design', 'The Moderne &middot; Delhi', 'Pre-set drapes, metallic pleats, gowns and capes tailored for cocktail, reception and after-dark celebrations.', [['all', 'All'], ['drapes', 'Modern drapes'], ['gowns', 'Gowns &amp; capes']], ['dhaari', 'anaar', 'jamuni']]
      : ['Ethnic Aesthetic Dresses', 'The Mahal &middot; Delhi', 'Bridal and festive lehengas, shararas and embroidered kurta sets, made to your measurements.', [['all', 'All'], ['lehengas', 'Lehengas'], ['suits', 'Suits &amp; shararas']], ['surkh', 'neelam', 'ivory']];
    document.title = title + ' | Periza Couture';
    const all = C.livP().filter(p => isModern(p) === modern);
    C.app.innerHTML = `<section class="l-head" data-parbox><div class="b-tri">${reel.map(r => `<div>${film(r)}</div>`).join('')}</div><div class="b-t"><p class="d-k">${kicker}</p><h1 class="rise"><span>${title}</span></h1><p>${sub}</p></div></section>
    <section class="d-sec"><div class="l-filter" role="group" aria-label="Filter">${cats.map((c, i) => `<button type="button" data-c="${c[0]}" aria-pressed="${!i}">${c[1]}</button>`).join('')}<span class="l-n"></span></div><div class="d-grid three" id="lgrid"></div></section>`;
    const show = c => { const g = $('#lgrid'), fresh = g.cloneNode(false), r = all.filter(p => c === 'all' || p.cat === c); fresh.innerHTML = r.map(p => dcard(p, !modern)).join(''); g.replaceWith(fresh); bindCards(fresh); reveals(fresh); $('.l-n').textContent = r.length + ' pieces'; };
    $$('.l-filter [data-c]').forEach(b => b.onclick = () => { $$('.l-filter [data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.c); });
    show('all'); reveals(C.app); parallax(C.app); films(C.app); tick(); window.__scrubOff = clean;
  };
}
function atelier() {
  clean(); document.title = 'Chhatarpur Atelier | Periza Couture';
  C.app.innerHTML = `<section class="v-head"><div><p class="d-k">100 Feet Road &middot; Chhatarpur</p><h1 class="rise"><span>Visit the Studio</span></h1><p>Bridal and festive couture, cut for you. Come and see the pieces, or call from wherever you are.</p>
    <dl><div><dt>Direct line</dt><dd><a href="tel:+919311245297">+91 93112 45297</a></dd></div><div><dt>Hours</dt><dd>Tue to Sun, 11:30 AM to 7:30 PM</dd></div></dl></div><div class="v-arch wipe" data-parbox><img data-par="60" src="img/door_mahal.jpg" alt="A carved courtyard door"></div></section>
    <section class="d-sec v-steps">${head('Made to your measurements', 'From first visit to final fitting')}<ol>${[['Visit or call', 'See the pieces at the studio or on a video call.'], ['Choose and adjust', 'Colour, neckline, sleeve and length.'], ['Measure', 'Your measurements, taken at the studio or sent to us.'], ['Fitting and delivery', 'A final fitting, then delivery or pickup.']].map((s, i) => `<li class="rv"><b>0${i + 1}</b><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol></section>
    ${atelierBlock()}<iframe class="v-map" title="Google map to Periza Couture" loading="lazy" src="https://maps.google.com/maps?q=28.5010686,77.1857312&z=16&output=embed"></iframe>`;
  reveals(C.app); parallax(C.app); lineDraw(C.app); C.bindAppt(); tick(); window.__scrubOff = clean;
}
window.PZ_ROUTES = c => { C = { ...C, ...c }; return [[/^\/modern$/, line('modern')], [/^\/ethnic$/, line('ethnic')], [/^\/atelier$/, atelier]]; };
window.PZ_AFTER = path => {
  if (!/^\/product\//.test(path)) return;
  const p = C.livP().find(x => x.slug === path.split('/')[2]), b = $('.buy2'); if (!p || !b) return;
  const w = document.createElement('div'); w.className = 'p-work';
  w.innerHTML = `<h3>The work of the hand</h3><div><p><b>Colour and craft</b>${C.esc(p.colour)}</p><p><b>Made</b>To your measurements</p><p><b>For</b>${p.occ.join(', ')}</p><p><b>Studio</b>100 Feet Road, Chhatarpur</p></div>`;
  b.after(w);
  const a = document.createElement('a'); a.className = 'btn ghost'; a.href = '#/appointment'; a.textContent = 'Book a studio trial'; b.prepend(a);
};

/* ---------- header, menus, search, films button ---------- */
const MENU = {
  modern: { t: 'Modern Design', all: ['View all modern pieces', '#/modern'], cols: [['Silhouettes &middot; The Moderne', [['Pre-set drapes', '#/shop/drapes'], ['Gowns &amp; capes', '#/shop/gowns'], ['Every modern piece', '#/modern']]], ['Styling &amp; occasion', [['Cocktail &amp; reception', '#/shop?occ=Cocktail'], ['Sangeet after dark', '#/shop?occ=Sangeet'], ['Made to measurements', '#/page/size-guide'], ['Book a studio trial', '#/appointment']]]], cards: ['anaar', 'zamurd'] },
  ethnic: { t: 'Ethnic Dresses', all: ['View all ethnic pieces', '#/ethnic'], cols: [['Silhouettes &middot; The Mahal', [['Lehengas', '#/shop/lehengas'], ['Suits &amp; shararas', '#/shop/suits'], ['Every ethnic piece', '#/ethnic']]], ['Styling &amp; occasion', [['Wedding', '#/shop?occ=Wedding'], ['Karwa Chauth', '#/shop?occ=Karwa%20Chauth'], ['Festive', '#/shop?occ=Festive'], ['Book a studio trial', '#/appointment']]]], cards: ['neelam', 'ivory-chikan'] },
  occ: { t: 'Occasions', all: ['View every piece', '#/shop'], cols: [['The wedding days', [['Wedding', '#/shop?occ=Wedding'], ['Sangeet', '#/shop?occ=Sangeet'], ['Cocktail', '#/shop?occ=Cocktail']]], ['Through the year', [['Karwa Chauth', '#/shop?occ=Karwa%20Chauth'], ['Festive', '#/shop?occ=Festive']]]], cards: ['surkh', 'tamra'] },
  atelier: { t: 'Atelier', all: ['Visit the studio', '#/atelier'], cols: [['The house', [['Chhatarpur atelier', '#/atelier'], ['Our story', '#/page/about'], ['Book a fitting', '#/appointment']]], ['Client care', [['Track order', '#/track'], ['Size guide', '#/page/size-guide'], ['Contact', '#/page/contact']]]], cards: ['safed', 'kaali-cape'] }
};
document.addEventListener('DOMContentLoaded', () => {
  const nav = $('#nav'), mega = $('#mega'), dim = $('#megadim'), drill = $('#drill'); let tm = 0, openK = '';
  const close = () => { openK = ''; mega.classList.remove('on'); dim.classList.remove('on'); nav.classList.remove('open'); $$('[data-mega]').forEach(b => b.setAttribute('aria-expanded', 'false')); };
  const open = k => {
    clearTimeout(tm); if (openK === k) return; openK = k; const m = MENU[k], L = HT.products();
    mega.innerHTML = `<div class="m-in">${m.cols.map((c, i) => `<div><h6>${c[0]}</h6>${c[1].map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}${i ? '' : `<a class="m-all" href="${m.all[1]}">${m.all[0]} &rarr;</a>`}</div>`).join('')}<div class="m-cards">${m.cards.map(s => L.find(p => p.slug === s)).filter(Boolean).map(p => `<a href="#/product/${p.slug}"><img src="img/${p.a}.jpg" alt=""><span><i>Featured</i><b>${p.name}</b><small>${p.colour}</small><em>${HT.money(p.price)}</em></span></a>`).join('')}</div></div>`;
    mega.classList.add('on'); dim.classList.add('on'); nav.classList.add('open'); $$('[data-mega]').forEach(b => b.setAttribute('aria-expanded', b.dataset.mega === k));
  };
  $$('[data-mega]').forEach(b => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(b.dataset.mega); }); b.addEventListener('click', e => { if (e.pointerType === 'mouse') { open(b.dataset.mega); return; } openK === b.dataset.mega ? close() : open(b.dataset.mega); }); });
  nav.addEventListener('pointerleave', () => tm = setTimeout(close, 180)); nav.addEventListener('pointerenter', () => clearTimeout(tm));
  dim.addEventListener('click', close); mega.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  const drillSet = on => { drill.classList.toggle('on', on); drill.inert = !on; document.body.style.overflow = on ? 'hidden' : ''; };
  drill.querySelector('.dbody').innerHTML = Object.values(MENU).map(m => `<details><summary>${m.t}</summary>${m.cols.flatMap(c => c[1]).map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</details>`).join('') + '<a href="#/shop">All pieces</a><a href="#/wishlist">Wishlist</a><a href="#/account">My account</a>';
  drillSet(false); $('#burger').onclick = () => drillSet(true); drill.addEventListener('click', e => { if (e.target.closest('a,#dclose')) drillSet(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); drillSet(false); } });
  let last = scrollY;
  addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('solid', y > 40); if (Math.abs(y - last) < 6) return; const down = y > last, h = $('.d-hero'); const inHero = h && y < h.offsetHeight - innerHeight; nav.classList.toggle('away', down && y > 240 && !inHero && !openK); last = y; }, { passive: true });
  addEventListener('hashchange', () => { close(); drillSet(false); nav.classList.remove('away'); if (!$('.d-hero')) document.body.classList.remove('d-onfilm'); setTimeout(() => { films(document); hasFilms(); }, 80); });
  const fb = $('#filmbtn'), hasFilms = () => fb.hidden = still || !$('#app video[data-src]');
  fb.onclick = () => { const p = !paused; window.PZFilms.setPaused(p); fb.setAttribute('aria-pressed', p); fb.textContent = p ? 'Play films' : 'Pause films'; };
  hasFilms(); films(document);
  $('#news').addEventListener('submit', e => { e.preventDefault(); const em = e.target.querySelector('input').value.trim(); const n = HT.read(HT.K.news, []); n.unshift({ email: em, t: Date.now() }); HT.write(HT.K.news, n); e.target.reset(); window.toast('Thank you. You are on the list.'); });
});
})();
