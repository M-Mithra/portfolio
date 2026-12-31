// The case study: 1,020 real test questions, one mark each, for three versions of the agent.
{
const $ = (s) => document.getElementById(s);
document.querySelectorAll('[data-case]').forEach((s) => { if (s.dataset.case !== CASE_STUDY) s.remove(); });
const box = $('case'); if (!box) document.querySelectorAll('[data-case-link]').forEach((a) => a.remove());
if (box && CASE_STUDY === 'finance') {
  const cv = $('k-grid'), g = cv.getContext('2d'), COLS = 60, ROWS = CASE_ROWS.length, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = ['Before', 'After 4 fixes', 'Final version'], KINDS = { c: 'Correct', n: 'No answer', w: 'Wrong' }, CLASS = { c: 'good', n: 'none', w: 'bad' }, TINT = { c: '#27a27c', n: '#8d9bb3', w: '#ff5a3c' };
  let at = 0, was = 0, sweep = 1, pick = 2, W = 0, H = 0, X = 0, cw = 0, ch = 0, tall = false; // tall: on a phone each household is a row, so the marks stay big enough
  const spot = (c, i) => tall ? [cw * i, ch * c] : [X + cw * c, ch * i]; // pick: the question shown underneath. Starts on the example above.
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const count = (v, m) => [...CASE_DATA.marks[v]].filter((x) => x === m).length, pct = (n) => (n / CASE_DATA.q.length * 100).toFixed(1) + '%';
  const mark = (m, x, y, r) => { g.fillStyle = g.strokeStyle = TINT[m]; if (m === 'w') { g.beginPath(); g.roundRect(x - r, y - r, r * 2, r * 2, r * .35); g.fill(); } else { g.beginPath(); g.arc(x, y, m === 'c' ? r * .82 : r * .5, 0, 7); if (m === 'c') g.fill(); else { g.lineWidth = Math.max(1, r * .24); g.stroke(); } } };
  const draw = () => {
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H); g.font = '500 13.5px Geist, sans-serif'; g.textBaseline = 'middle';
    const r = Math.min(cw, ch) / 2 - 1, row = pick % ROWS, col = Math.floor(pick / ROWS);
    if (X) CASE_ROWS.forEach((t, i) => { g.fillStyle = i === row ? '#fff' : '#a9b6cb'; g.fillText(t, 0, ch * (i + .5)); });
    for (let q = 0; q < CASE_DATA.q.length; q++) { const c = Math.floor(q / ROWS), i = q % ROWS, v = c / COLS < sweep ? at : was; const [x, y] = spot(c, i); mark(CASE_DATA.marks[v][q], x + cw / 2, y + ch / 2 + 1, r); }
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); const [x, y] = spot(col, row); g.roundRect(x + 1, y + 1, cw - 2, ch, 4); g.stroke();
  };
  const size = () => { W = cv.clientWidth; if (!W) return; tall = W <= 720; X = tall ? 0 : 210; cw = (W - X) / (tall ? ROWS : COLS); ch = tall ? 10 : Math.max(18, Math.min(21, cw)); H = ch * (tall ? COLS : ROWS) + 3; const d = Math.min(2, devicePixelRatio || 1); cv.style.height = H + 'px'; cv.width = W * d; cv.height = H * d; draw(); };
  const read = () => { const m = CASE_DATA.marks[seen][pick], b = $('k-read'); b.replaceChildren(el('p', `${CASE_ROWS[pick % ROWS]}, ${NAMES[seen].toLowerCase()}`, 'quiet'), el('p', `“${CASE_DATA.q[pick]}”`, 'ask'), el('p', CASE_DATA.a[seen][pick], 'said'), el('p', KINDS[m], 'mk ' + CLASS[m])); };
  const legend = () => $('k-legend').replaceChildren(...['c', 'n', 'w'].map((m) => { const l = el('li', '', CLASS[m]), n = count(seen, m); l.append(el('b', pct(n)), ` ${KINDS[m].toLowerCase()} (${n})`); return l; })) || ['c', 'n', 'w'].forEach((m, i) => { $('k-share').children[i].style.flexGrow = count(seen, m); });
  let seen = -1; const label = (n) => { seen = n; [...$('k-tabs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); legend(); read(); };
  const go = (v) => { was = at; at = v; label(v); if (calm.matches || was === at) { sweep = 1; draw(); return; } const t0 = performance.now(); const f = (t) => { if (at !== v) return; sweep = Math.max(0, Math.min(1, (t - t0) / 900)); draw(); if (sweep < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  // Scrolling moves through the three versions. Between two of them, the new one sweeps in from the left. The buttons scroll to a version.
  const REST = [.06, .5, .94]; let ready = false;
  const move = (p) => { if (!ready || !film.pin) return; const f = p < .5 ? [0, 1, (p - .16) / .24] : [1, 2, (p - .6) / .24], s = PLAY.clamp(f[2]), n = s > .5 ? f[1] : f[0]; [was, at, sweep] = [f[0], f[1], s]; draw(); if (n !== seen) label(n); };
  const film = PLAY.play(box.querySelector('#k-grid').parentElement, 130, move, { focus: [$(innerWidth > 760 ? 'k-tabs' : 'k-share'), $('k-grid')], held: () => { if (ready) { seen = -1; film.pin ? move(film.p) : go(at); } } });
  const choose = (q) => { if (q === pick) return; pick = q; draw(); read(); };
  const near = (e) => { const r = cv.getBoundingClientRect(), a = Math.floor((e.clientX - r.left - X) / cw), d = Math.floor((e.clientY - r.top) / ch), c = tall ? d : a, i = tall ? a : d; if (c >= 0) choose(Math.min(COLS - 1, c) * ROWS + Math.max(0, Math.min(ROWS - 1, i))); };
  const start = () => {
    box.style.minHeight = '';
    $('k-tabs').replaceChildren(...NAMES.map((n, i) => { const b = el('button', n); b.onclick = () => (film.pin ? film.go(REST[i]) : go(i)); return b; }));
    cv.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') near(e); }); cv.addEventListener('click', near);
    cv.addEventListener('keydown', (e) => { const c = Math.floor(pick / ROWS), i = pick % ROWS, m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!m) return; if (tall) m.reverse(); e.preventDefault(); choose(Math.max(0, Math.min(COLS - 1, c + m[0])) * ROWS + Math.max(0, Math.min(ROWS - 1, i + m[1]))); });
    const rowOf = (v, i, m) => { let n = 0; for (let q = i; q < CASE_DATA.q.length; q += ROWS) n += CASE_DATA.marks[v][q] === m; return n; };
    const head = el('tr'); ['Kind of question (60 each)', 'Correct before', 'Wrong before', 'Correct now', 'Wrong now'].forEach((t) => head.append(el('th', t)));
    $('k-table').replaceChildren(head, ...CASE_ROWS.map((t, i) => { const r = el('tr'); r.append(el('th', t), ...[[0, 'c'], [0, 'w'], [2, 'c'], [2, 'w']].map(([v, m]) => el('td', String(rowOf(v, i, m))))); return r; }));
    const sums = CASE_CAUSES.map(([, rows]) => rows.reduce((s, i) => s + rowOf(0, i, 'w'), 0)); if (sums.reduce((a, b) => a + b) !== count(0, 'w')) console.error('The four causes no longer add up to all the wrong answers');
    $('k-causes').replaceChildren(...CASE_CAUSES.map((c, i) => causeCard(c, sums[i], count(0, 'w'))));
    [...$('k-causes').children].forEach((l) => PLAY.play(l, 0, (p) => { l.style.setProperty('--o', PLAY.ease(p * 1.9).toFixed(3)); l.style.setProperty('--now', PLAY.ease(p * 2.2 - 1).toFixed(3)); }));
    size(); go(0); ready = true; if (film.pin) { seen = -1; move(film.p); } document.fonts.ready.then(draw); new ResizeObserver(() => { if (cv.clientWidth !== W) size(); }).observe(cv);
  };
  // Keep the section's height across a refresh, so a visitor further down lands where they were
  try { box.style.minHeight = (innerWidth === +sessionStorage.getItem('caseW') ? sessionStorage.getItem('caseH') : 0) + 'px'; addEventListener('pagehide', () => { sessionStorage.setItem('caseH', box.offsetHeight); sessionStorage.setItem('caseW', innerWidth); }); } catch {}
  // The questions and replies are loaded only when the visitor gets close to them
  const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); const s = document.createElement('script'); s.src = 'case-data.js'; s.onload = start; document.head.append(s); }, { rootMargin: '1200px' }); io.observe(box);
}
}
