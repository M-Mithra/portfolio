// Scrolling plays the page. play() holds an element on the screen and gives its drawing a number from 0 to 1 as the visitor scrolls: down goes forward, up goes back.
// If the element is too tall for the screen it is not held, and plays while it passes through instead.
const PLAY = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, all = [], clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  let H = innerHeight, wide = innerWidth, awake = false, last = 0;
  // len: how far to scroll while it is held, in hundredths of the screen height, or a function that gives pixels. focus: the first and last element that must fit on the screen.
  // lead: how much of it plays while it is still arriving. always: also held when motion is turned off. held(yes): told when it is held or let go.
  const play = (el, len, draw, { focus = [el, el], lead = .22, always = false, held, name = '' } = {}) => {
    const a = { el, p: 0, to: 0, pin: false, room: 0, top: 0, tall: 0, fresh: true };
    if (len) { a.way = document.createElement('div'); a.way.className = `way ${name}`; el.before(a.way); a.way.append(el); }
    a.measure = () => {
      const r = el.getBoundingClientRect(), y0 = focus[0].getBoundingClientRect().top - r.top, y1 = focus[1].getBoundingClientRect().bottom - r.top, h = el.offsetHeight, free = H - 90, was = a.pin;
      a.tall = h; a.pin = !!len && (!calm || always) && h > 0 && y1 - y0 <= free;
      if (a.way) { a.room = !a.pin ? 0 : Math.round(typeof len === 'function' ? len() : len * H / 100); a.top = Math.round(h <= free ? 76 + (free - h) / 2 : Math.max(H - 14 - h, Math.min(76, 76 + Math.min(14, (free - (y1 - y0)) / 2) - y0)));
        a.way.style.setProperty('--len', a.room + 'px'); el.style.position = a.pin ? 'sticky' : ''; el.style.top = a.pin ? a.top + 'px' : ''; }
      if (held && (a.pin !== was || a.fresh)) held(a.pin); a.fresh = true; wake();
    };
    a.aim = () => { const y = (a.way || el).getBoundingClientRect().top; if (a.pin) return clamp((a.top + lead * H - y) / (a.room + lead * H)); const from = H * .86, end = Math.min(H * .42, H * .92 - a.tall); return clamp((from - y) / (from - end)); };
    a.at = (v) => (a.way || el).getBoundingClientRect().top + scrollY - a.top - lead * H + v * (a.room + lead * H); // the place on the page where it has played this far
    a.go = (v) => scrollTo({ top: a.at(v), behavior: calm ? 'instant' : 'smooth' });
    a.draw = draw; all.push(a); a.measure(); new ResizeObserver(a.measure).observe(el); return a;
  };
  const loop = (ms) => {
    const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; let busy = false;
    all.forEach((a) => { a.to = calm && !a.pin ? 1 : a.aim(); }); // read every position first, then draw
    all.forEach((a) => { const d = a.to - a.p; if (!d && !a.fresh) return; a.p = calm || a.fresh || Math.abs(d) < .0004 || Math.abs(d) > .6 ? a.to : a.p + d * (1 - Math.exp(-dt * 10)); a.fresh = false; if (a.p !== a.to) busy = true; a.draw(a.p, a); });
    if (busy) requestAnimationFrame(loop); else awake = false;
  };
  const wake = () => { if (!awake) { awake = true; last = 0; requestAnimationFrame(loop); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - H) < 130) return; H = innerHeight; wide = innerWidth; all.forEach((a) => a.measure()); }); // a phone's address bar sliding away is not a resize
  document.fonts.ready.then(() => all.forEach((a) => a.measure()));

  // A row wider than the screen. Scrolling down moves it sideways, and so does a sideways swipe. On a narrow screen every item stops in the middle for a moment.
  // a.x: the place in the row the visitor has reached. a.turn: the item there. a.find(x): how far to play to reach a place.
  const strip = (box, view, row, items, draw, name) => {
    const far = () => Math.max(0, row.scrollWidth - view.clientWidth); let x = 0;
    const a = play(box, () => far() * .85, (p, a) => { x = far(); const n = items.length - 1, slim = view.clientWidth < 700; let move = p * x; a.x = p * row.scrollWidth; a.turn = Math.round(p * n); a.find = (v) => clamp(v / row.scrollWidth);
      if (slim) { const mid = items.map((e) => e.offsetLeft + e.offsetWidth / 2), i = Math.min(n - 1, Math.floor(p * n)), f = ease((p * n - i - .25) / .5), stop = (m) => Math.max(0, Math.min(x, m - view.clientWidth / 2)); a.x = mid[i] + (mid[i + 1] - mid[i]) * f; move = stop(mid[i]) + (stop(mid[i + 1]) - stop(mid[i])) * f; a.find = (v) => Math.max(0, items.findIndex((e) => e.offsetLeft + e.offsetWidth > v)) / n; }
      if (a.pin) row.style.transform = `translate3d(${-move}px,0,0)`; view.style.setProperty('--in', Math.min(slim ? 14 : 46, move).toFixed(0) + 'px'); draw(p, a); }, { lead: 0, always: true, name: name || '', held: (on) => { view.classList.toggle('held', on); if (!on) row.style.transform = ''; else view.scrollLeft = 0; } });
    const slide = (d) => { const y = scrollY + d * .85, lo = a.at(0), hi = a.at(1); scrollTo({ top: Math.max(lo, Math.min(hi, y)), behavior: 'instant' }); };
    view.addEventListener('wheel', (e) => { if (a.pin && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); slide(e.deltaX); } }, { passive: false });
    let from = null; view.addEventListener('pointerdown', (e) => { from = a.pin && e.pointerType === 'touch' ? e.clientX : null; }); view.addEventListener('pointermove', (e) => { if (from === null) return; slide((from - e.clientX) * 1.3); from = e.clientX; }); ['pointerup', 'pointercancel'].forEach((n) => view.addEventListener(n, () => { from = null; }));
    view.addEventListener('focusin', (e) => { if (!a.pin || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(), v = view.getBoundingClientRect(); const x = r.left - row.getBoundingClientRect().left + r.width / 2; if (r.left < v.left + 20 || r.right > v.right - 20) a.go(v.width < 700 ? a.find(x) : clamp((x - v.width / 2) / Math.max(1, far()))); });
    return a;
  };
  return { play, strip, clamp, ease, calm };
})();
