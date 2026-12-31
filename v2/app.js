{
const $ = (s) => document.getElementById(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cards = Object.fromEntries(SHELVES.flatMap((s) => s.cards).map((c) => [c.id, c]));
const still = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
const letters = (t) => t.split(' ').map((w) => `<span class="w">${[...w].map((l) => `<i>${esc(l)}</i>`).join('')}</span>`).join(' ');

$('title').innerHTML = letters('Rama Murthy');
$('title').querySelectorAll('i').forEach((l, i) => l.style.setProperty('--i', i));
$('projects').innerHTML = CHAPTERS.map(([id, title, text, steps, room]) => `<section class="chapter" id="p-${id}" data-scene="${id}" style="--n:${room.reduce((a, b) => a + b)}"><div class="hold"><div class="say"><h2>${esc(title)}</h2><p>${esc(text)}</p><ol class="steps" aria-label="Steps in the animation">${steps.map((s, i) => `<li><button data-step="${id} ${i}">${esc(s)}</button></li>`).join('')}</ol><div class="buttons"><button class="white" data-card="${id}" aria-haspopup="dialog">View project</button>${cards[id].lab ? '<a class="glass" href="#lab">Try it live</a>' : ''}</div></div><p class="cue" aria-hidden="true">Scroll to play</p></div></section>`).join('');
$('index').innerHTML = CHAPTERS.map(([id, title]) => `<a href="#p-${id}" data-to="${id}" title="${esc(title)}" aria-label="${esc(title)}">${esc(title)}</a>`).join('');

// The name opens large in the middle, then shrinks into its place
const place = () => { const h = $('title'), b = h.parentElement.getBoundingClientRect(), y = scrollY; h.style.setProperty('--nx', `${(innerWidth - h.offsetWidth) / 2 - b.left}px`); h.style.setProperty('--ny', `${innerHeight * .56 + h.offsetHeight / 2 - b.bottom - y}px`); };
place(); addEventListener('resize', place); document.fonts.ready.then(place);

const card = (id) => { const c = cards[id]; return `<button class="card" data-card="${id}" aria-haspopup="dialog"><span class="big">${esc(c.big)}</span><span class="name">${esc(c.name)}</span><span class="sub">${esc(c.sub)}</span></button>`; };
const L = [[`mailto:${CONTACT.email}`, 'Email me', 'white'], [CONTACT.linkedin, 'LinkedIn', 'glass'], [CONTACT.github, 'GitHub', 'glass'], ['research.html', 'My research', 'glass']];
$('links').innerHTML = L.map(([u, t, k]) => `<a class="${k}" href="${u}">${t}</a>`).join('');
$('mail').textContent = `${CONTACT.email} · ${CONTACT.place}`;

// The journey: one long row of cards. Scrolling moves it from 2021 to now, and the periods above fill up on the way.
$('r-journey').innerHTML = SEASONS.map((s) => `<div class="era" role="group" aria-label="${s.name}, ${s.when}">${s.cards.map(card).join('')}</div>`).join('');
{ const eras = [...$('r-journey').children], list = [...$('r-journey').querySelectorAll('.card')], tab = SEASONS.map((s, i) => { const b = document.createElement('button'); b.innerHTML = `${s.name}<small>${s.when}</small>`; $('tabs').append(b); b.onclick = () => { if (way.pin) way.go(way.find(eras[i].offsetLeft + 60)); else $('j-view').scrollTo({ left: eras[i].offsetLeft, behavior: still.matches ? 'instant' : 'smooth' }); }; return b; });
  const mark = (x) => { let n = 0; eras.forEach((e, i) => { if (x >= e.offsetLeft - 1) n = i; }); tab.forEach((b, i) => { const on = String(i === n); if (b.getAttribute('aria-current') !== on) b.setAttribute('aria-current', on); b.style.setProperty('--p', i < n ? 1 : i > n ? 0 : PLAY.clamp((x - eras[i].offsetLeft) / eras[i].offsetWidth).toFixed(3)); });
    list.forEach((c) => { const l = c.offsetLeft; c.classList.toggle('now', x >= l - 9 && x < l + c.offsetWidth + 9); }); };
  const way = PLAY.strip($('j-box'), $('j-view'), $('r-journey'), list, (p, a) => { if (a.pin) mark(a.x); });
  $('j-view').addEventListener('scroll', () => { const v = $('j-view'); if (!way.pin) mark(v.scrollLeft / Math.max(1, v.scrollWidth - v.clientWidth) * v.scrollWidth); }, { passive: true }); if (!way.pin) mark(0); }

// The 3D scene. The page still works without it.
let film = null, current = '', openId = '';
const setScene = (el) => {
  const s = el.dataset.scene, key = s + (el.dataset.dim || '');
  if (key === current) return; current = key;
  document.querySelectorAll('[data-scene]').forEach((x) => x.classList.toggle('on', x === el));
  document.querySelectorAll('[data-to]').forEach((x) => x.setAttribute('aria-current', x.dataset.to === s));
  $('index').classList.toggle('on', !!el.closest('.chapter')); document.body.classList.toggle('solid', !!el.dataset.dim);
  if (film) { film.show(s); film.dim(+(el.dataset.dim || 0)); }
};
const after = document.querySelector('.after');
// How far the visitor has scrolled into each project, in steps. The 3D story follows it.
const told = CHAPTERS.map(([id, , , , room]) => { const sec = $(`p-${id}`), hold = sec.firstElementChild; return { id, room, sec, hold, all: room.reduce((a, b) => a + b), cue: hold.querySelector('.cue') }; });
const follow = () => { if (film) { told.forEach((c) => { let left = PLAY.clamp(-c.sec.getBoundingClientRect().top / (c.sec.offsetHeight - c.hold.offsetHeight)) * c.all, q = 0; c.cue.classList.toggle('on', left < .12); for (const r of c.room) { q += Math.min(1, left / r); left -= r; if (left <= 0) break; } film.seek(c.id, q); });
  const f = $('contact'), r = f.getBoundingClientRect(); film.gateTo(PLAY.clamp(-r.top / Math.max(1, r.height - f.firstElementChild.offsetHeight) * 1.03)); } };
// Between two parts of the page there is a short passage where the points of light become the next picture. Scrolling through it, and through the part itself, moves that picture on.
const pass = [...document.querySelectorAll('.pass')].map((e) => ({ e, s: e.dataset.scene, next: e.nextElementSibling }));
const travel = () => { if (!film) return; const c = pass.find((x) => x.s === current.replace(/[\d.]+$/, '')); if (!c) return; const H = innerHeight, r = c.e.getBoundingClientRect(), p = PLAY.clamp(((.72 * H - r.top) / (r.height + .1 * H) - .3) / .38); const q = c.next.getBoundingClientRect(), free = q.top > H * .93; if (c.s !== 'road') return film.way(p, free); film.way(.1 * p + .9 * PLAY.clamp((.3 * H - q.top) / Math.max(1, q.height - .8 * H)), free); };
const pick = () => { follow(); const H = innerHeight; let best = null; document.querySelectorAll('[data-scene]').forEach((e) => { if (e.getBoundingClientRect().top <= H * (e.classList.contains('pass') ? .72 : e.dataset.dim ? .8 : .55)) best = e; }); if (best) setScene(best); travel();
  $('index').style.transform = `translateY(${Math.max(-H, Math.min(0, after.getBoundingClientRect().top - H))}px)`; };
addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick);

const wide = matchMedia('(min-width:901px)');
const wire = (x, y) => { // line from the sculpture to the project title
  const s = document.querySelector('.chapter.on .say h2'), on = s && wide.matches && !$('detail').open; $('wire').classList.toggle('on', !!on); if (!on) return;
  const r = s.getBoundingClientRect(), ty = r.top + 6; $('wire-line').setAttribute('points', `${x},${y} ${Math.max(x + 20, r.left - 90)},${ty} ${r.right},${ty}`); $('wire-dot').setAttribute('cx', x); $('wire-dot').setAttribute('cy', y);
};

// The steps under each project follow the scrolling. Click one to scroll to it.
const bars = {}; document.querySelectorAll('[data-step]').forEach((b) => { const [id, i] = b.dataset.step.split(' '); (bars[id] ||= [])[i] = b; b.onclick = () => { const c = told.find((x) => x.id === id), to = c.room.slice(0, +i).reduce((a, b) => a + b, 0) + c.room[i] * .9; scrollTo({ top: c.sec.offsetTop + to / c.all * (c.sec.offsetHeight - c.hold.offsetHeight), behavior: still.matches ? 'instant' : 'smooth' }); }; });
const onstep = (id, n, part) => (bars[id] || []).forEach((b, i) => { const on = String(i === n); if (b.getAttribute('aria-current') !== on) b.setAttribute('aria-current', on); b.style.setProperty('--p', i < n ? 1 : i > n ? 0 : part.toFixed(3)); });

// Details
const show = (id) => {
  const c = cards[id], k = c.chart; openId = id;
  $('d-body').innerHTML = `<button class="close">Close</button><div class="body"><h2 id="d-name">${esc(c.name)}</h2><p class="quiet">${esc(c.sub)}</p><p class="lead">${esc(c.about)}</p>` +
  (k ? `<figure><figcaption>${esc(k.title)}</figcaption>${k.rows.map(([n, v], i) => `<div class="bar${i === k.rows.length - 1 ? ' last' : ''}"><span>${esc(n)}</span><span><i style="--w:${v / 28.4 * 78}%"></i><b>${v}%</b></span></div>`).join('')}<p class="quiet">${esc(k.note)}</p></figure>` : '') +
  (c.points.length ? `<ul>${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '') +
  (c.links || c.lab ? `<div class="acts">${c.lab ? '<a class="white" href="#lab" data-lab>Try it live</a>' : ''}${(c.links || []).map(([t, u], i) => `<a class="${i || c.lab ? 'glass' : 'white'}" href="${u}">${esc(t)}</a>`).join('')}</div>` : '') + '</div>';
  $('detail').showModal(); $('detail').scrollTop = 0; if (film) film.zoom(1);
};
$('detail').addEventListener('close', () => { if (film) film.zoom(0); });
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-card]');
  if (c) show(c.dataset.card);
  // The case study loads its data on the way past, which can move the page. So a jump checks where it landed.
  const to = e.target.closest('a[href^="#"]')?.hash.slice(1), at = to && $(to); if (at && to !== 'contact') addEventListener('scrollend', () => { const t = at.getBoundingClientRect().top; if (Math.abs(t) > 180) at.scrollIntoView(); }, { once: true });
  if (e.target.closest('a[href="#contact"]')) { e.preventDefault(); history.replaceState(null, '', '#contact'); const end = (how) => scrollTo({ top: document.documentElement.scrollHeight, behavior: still.matches ? 'instant' : how }); end('smooth'); addEventListener('scrollend', () => { if (scrollY + innerHeight < document.documentElement.scrollHeight - 4) end('smooth'); }, { once: true }); } // to the end, where the portal is open
  if (e.target.closest('.close, [data-lab]') || e.target === $('detail')) $('detail').close();
});

// The portal at the end. Scrolling opens it. Drawing a circle does too, and so does the button.
let gate = '';
const hint = () => { if (gate !== 'draw' || !fine.matches) return; const r = film.ringAt(), f = $('hint').parentElement.getBoundingClientRect(); $('hint').style.transform = `translate(${r.x - f.left}px,${r.y - f.top}px) translate(-50%,-50%)`; };
const ongate = (s) => {
  gate = s;
  $('hint').classList.toggle('on', s === 'draw' && fine.matches);
  $('portal').disabled = s === 'opening'; $('portal').classList.toggle('done', s === 'open');
};
$('portal').onclick = () => { if (film) film.openGate(); };

// Things that follow the pointer: ring, card tilt
const fine = matchMedia('(hover:hover) and (pointer:fine)');
if (fine.matches && !still.matches) {
  let x = -99, y = -99, cx = x, cy = y;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; $('cursor').classList.toggle('big', !!e.target.closest?.('a,button,input'));
    const c = e.target.closest?.('.card'); if (c) { const r = c.getBoundingClientRect(), u = (x - r.left) / r.width, v = (y - r.top) / r.height; c.style.cssText = `--rx:${(.5 - v) * 9}deg;--ry:${(u - .5) * 11}deg;--mx:${u * 100}%;--my:${v * 100}%`; }
  }, { passive: true });
  document.addEventListener('pointerout', (e) => { const c = e.target.closest?.('.card'); if (c && !c.contains(e.relatedTarget)) c.style.cssText = ''; });
  const move = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; $('cursor').style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(move); }; move();
}
const rise = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.row, footer').forEach((e) => rise.observe(e));

// Opening: hold to enter
let held = false, amount = 0, before = 0, auto = false;
const enter = (fast) => { store.set('seen2', 1); if (first) history.scrollRestoration = 'auto'; document.body.classList.toggle('slow', !fast); held = false; $('opening').hidden = true; $('site').inert = false; document.body.classList.remove('before', 'locked'); if (film) film.enter(fast); pick(); };
const opening = () => { amount = 0; auto = false; before = 0; scrollTo({ top: 0, behavior: 'instant' }); $('opening').hidden = false; $('site').inert = true; document.body.classList.add('before', 'locked'); $('hold-text').textContent = 'Hold to enter'; $('hold').focus({ preventScroll: true }); if (film) film.leave(); pick(); requestAnimationFrame(charge); };
const charge = (ms) => {
  if ($('opening').hidden) return;
  const dt = before ? Math.min(.05, (ms - before) / 1000) : 0; before = ms;
  amount = Math.max(0, Math.min(1, amount + (held || auto ? dt / 2.7 : -dt / .9)));
  $('hold-ring').style.strokeDashoffset = 1 - amount; if (film) film.hold(amount);
  if (amount >= 1) enter(false); else requestAnimationFrame(charge);
};
const press = (on) => () => { if (!on && held && amount < 1) $('hold-text').textContent = 'Keep holding'; held = on; };
$('hold').addEventListener('pointerdown', press(true)); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, press(false)));
$('hold').addEventListener('contextmenu', (e) => e.preventDefault());
$('hold').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); held = true; } });
$('hold').addEventListener('keyup', press(false));
$('hold').addEventListener('click', (e) => { if (e.detail === 0) auto = true; }); // screen readers
$('skip').onclick = () => enter(true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('opening').hidden) enter(true); });
$('again').onclick = opening;

// When the opening plays: on a first visit, on a refresh at the top of the page, and on a force refresh from anywhere.
// A normal refresh further down keeps the visitor where they were reading.
const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload', sw = navigator.serviceWorker;
const forced = reload && !!sw && !sw.controller && !!store.get('sw');
const first = !still.matches && (reload ? forced || +store.get('y2') < innerHeight * .5 : !store.get('seen2') && !location.hash);
if (first && reload) { history.scrollRestoration = 'manual'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
// The page only has its full length once every section is ready, so after a refresh, or on coming back, the place is restored here and not by the browser
const back = !first && (reload || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') && store.get('y2') !== null, ready = () => { history.scrollRestoration = 'auto'; };
if (back) { const y = +store.get('y2'); history.scrollRestoration = 'manual'; addEventListener('load', () => requestAnimationFrame(() => { scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(() => { if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); ready(); }); })); }
addEventListener('pageshow', (e) => { if (e.persisted) ready(); });
addEventListener('pagehide', () => { store.set('y2', scrollY); history.scrollRestoration = 'manual'; });
if (sw) { sw.register('sw.js').then(() => sw.ready).then(() => store.set('sw', 1)).catch(() => {}); }
if (first) opening(); else enter(true);
(window.startScene ? startScene($('stage'), { calm: still.matches, dots: new URLSearchParams(location.search).get('photo') === 'dots' }) : Promise.reject()).then((f) => {
  film = f; film.onframe = (x, y) => { wire(x, y); hint(); }; film.ongate = ongate; film.onstep = onstep; current = ''; if ($('opening').hidden) film.enter(true); else film.leave(); pick(); window.film = film;
}).catch(() => { document.body.classList.add('flat'); if (!$('opening').hidden) enter(true); });
}
