// Two of the live demos under "Try the tests". The finance one is in proof.js.
{
const $ = (s) => document.getElementById(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const HOT = '#ff5a40', ICE = '#a9c8ff';
const chips = (box, names, pick) => { box.innerHTML = names.map((n) => `<button>${n}</button>`).join(''); const go = (i) => { [...box.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); pick(i); }; [...box.children].forEach((b, i) => { b.onclick = () => go(i); }); return go; };
const onceSeen = (el, fn) => { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting && $('opening').hidden) { o.disconnect(); fn(); } }, { threshold: .3 }); o.observe(el); };

// 1. Detect the anomaly
{
  const COL = ['#a9c8ff', '#6fd3e8', '#c6b8ff', '#7fe0b0', '#ffd08a'];
  const SETS = [
    { name: 'Heartbeats (ECG)', kind: 'ecg', level: ['Abnormal beats in that stream', 30, 100, 10, 50, (v) => `${v}%`, (v) => v / 100], c: 1.25, ms: 260, unit: 'heartbeats', what: 'average heartbeat',
      hint: 'Four streams carry normal heartbeats. The fifth also has atrial premature beats, a rhythm problem that looks almost the same here.',
      stat: 'At the starting settings, this demo flagged the right stream in 98.1% of 2,100 runs, after about 18 heartbeats per stream.', src: null },
    { name: 'Images in noise', kind: 'img', level: ['Noise', 40, 100, 10, 80, (v) => `${v}%`, (v) => v / 100], c: .5, ms: 110, unit: 'images', what: 'average image',
      hint: 'Every image is a handwritten digit buried in noise. Four streams show one digit, and the fifth shows a different one.',
      stat: 'At the starting settings, this demo flagged the right stream in all 360 runs, after about 33 images per stream.', src: null }
  ];
  let set = SETS[0], run = null, timer = 0, hist = [], shown = [], guess = -1, right = 0, runs = 0, found = -1;
  $('a-lanes').innerHTML = COL.map((c, i) => `<button class="lane" aria-pressed="false" aria-label="Stream ${i + 1}" style="--c:${c}"><b>S${i + 1}</b><canvas class="feed"></canvas><canvas class="mean"></canvas></button>`).join('');
  const lanes = [...document.querySelectorAll('.lane')], ready = Promise.all([
    Promise.resolve().then(() => { SETS[0].src = makeBeats(BEATS); }),
    new Promise((ok) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data, px = new Uint8Array(d.length / 4); for (let i = 0; i < px.length; i++) px[i] = d[i * 4]; SETS[1].src = makeDigits(px, im.width); ok(); }; im.onerror = ok; im.src = 'digits.png'; })]);
  const fit = (c) => { const r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, c.clientWidth, c.clientHeight); return [g, c.clientWidth, c.clientHeight]; };
  const tile = document.createElement('canvas'); tile.width = tile.height = 28; const tg = tile.getContext('2d'), td = tg.createImageData(28, 28);
  const image = (g, a, x, y, s, lo, hi) => { for (let i = 0; i < 784; i++) { const v = Math.max(0, Math.min(1, (a[i] - lo) / (hi - lo))) * 255; td.data[i * 4] = v * .86; td.data[i * 4 + 1] = v * .93; td.data[i * 4 + 2] = v; td.data[i * 4 + 3] = 255; } tg.putImageData(td, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(tile, x, y, s, s); };
  const wave = (g, a, x, w, h, col, width = 1.6) => { g.strokeStyle = col; g.lineWidth = width; g.lineJoin = 'round'; g.beginPath(); a.forEach((v, i) => g.lineTo(x + i / (a.length - 1) * w, h * .72 - v * h * .6)); g.stroke(); };
  const paintLanes = () => lanes.forEach((l, s) => {
    const [g, w, h] = fit(l.querySelector('.feed')), a = shown[s] || [], col = found === s ? HOT : COL[s];
    if (set.kind === 'ecg') { const bw = 78, k = Math.ceil(w / bw); a.slice(-k).forEach((b, i, q) => wave(g, b, w - (q.length - i) * bw, bw + .5, h, col)); }
    else { const k = Math.floor((w + 6) / (h + 6)); a.slice(-k).forEach((b, i) => image(g, b, i * (h + 6), 0, h, -set.lv, 1 + set.lv)); }
    l.classList.toggle('found', found === s);
    const [m, mw, mh] = fit(l.querySelector('.mean')); if (found < 0 || !a.length) return;
    const avg = a[0].map((_, i) => a.reduce((t, b) => t + b[i], 0) / a.length);
    if (set.kind === 'ecg') { const rest = a[0].map((_, i) => shown.reduce((t, q, j) => j === found ? t : t + q.reduce((u, b) => u + b[i], 0), 0) / (a.length * 4)); if (s === found) wave(m, rest, 0, mw, mh, '#ffffff80'); wave(m, avg, 0, mw, mh, col, 2); }
    else image(m, avg, (mw - mh) / 2, 0, mh, 0, .8);
  });
  const chart = () => {
    const C = +$('a-c').value, W = 560, H = 330, n = Math.max(20, hist.length), top = Math.max(C * 1.35, ...hist.flat()) * 1.02, low = -.35 * C, X = (i) => 14 + i / (n - 1) * (W - 28), Y = (v) => H - 34 - (Math.max(low, v) - low) / (top - low) * (H - 60);
    $('a-chart').innerHTML = `<path d="M0 ${Y(0)}H${W}" stroke="#a9c8ff" stroke-opacity=".18"/><path d="M0 ${Y(C)}H${W}" stroke="#fff" stroke-opacity=".6" stroke-dasharray="7 7"/><text x="14" y="${Y(C) - 9}">Threshold: stop when a line crosses this</text>` +
      [0, 1, 2, 3, 4].sort((a, b) => (a === found) - (b === found)).map((s) => hist.length > 1 ? `<path d="${hist.map((e, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(e[s]).toFixed(1)}`).join('')}" fill="none" stroke="${s === found ? HOT : COL[s]}" stroke-width="${s === found ? 4 : 2}" stroke-opacity="${found < 0 || s === found ? 1 : .45}"/>` : '').join('') +
      (hist.length > 1 ? `<circle cx="${X(hist.length - 1)}" cy="${Y(Math.max(...hist[hist.length - 1]))}" r="5" fill="#fff"/>` : '') + `<text x="${W - 14}" y="${H - 8}" text-anchor="end">${hist.length || 0} ${set.unit} per stream</text>`;
  };
  const say = (t) => { $('a-out').textContent = t; };
  const lv = () => set.level[6](+$('a-lv').value);
  const clear = () => { clearInterval(timer); timer = 0; run = null; hist = []; shown = COL.map(() => []); found = -1; guess = -1; set.lv = lv(); lanes.forEach((l) => l.setAttribute('aria-pressed', false)); $('a-go').textContent = 'Run the test'; say('Click the stream you suspect, or just run the test.'); paintLanes(); chart(); $('a-mean').textContent = ''; };
  const tick = () => {
    const r = run.step(), C = +$('a-c').value; r.shown.forEach((v, i) => shown[i].push(v)); hist.push(r.ev); const best = r.ev.indexOf(Math.max(...r.ev)), done = r.n > 2 && r.ev[best] > C;
    if (done) found = best; const more = !done && r.n < MAX_N; if (!still.matches || !more) { paintLanes(); chart(); } if (more) return true;
    clearInterval(timer); timer = 0; $('a-go').textContent = 'Run again'; $('a-mean').textContent = done ? 'Average' : '';
    if (!done) { say(`Not enough evidence after ${MAX_N} ${set.unit}. The anomaly was in S${run.odd + 1}.`); return false; }
    runs++; right += best === run.odd; const you = guess < 0 ? '' : guess === run.odd ? ' You spotted it too.' : ` You suspected S${guess + 1}.`;
    say(`${best === run.odd ? `Anomaly found in S${best + 1} after ${r.n} ${set.unit}.` : `The test flagged S${best + 1}, but the anomaly was in S${run.odd + 1}. That's a miss.`}${you} Right in ${right} of ${runs} ${runs === 1 ? 'run' : 'runs'}.`); return false;
  };
  $('a-go').onclick = async () => { const g = run ? -1 : guess; clear(); guess = g; if (g >= 0) lanes[g].setAttribute('aria-pressed', true); await ready; if (!set.src) { say('The image data did not load. Please refresh the page.'); return; } run = newRun(set.src, lv()); $('a-go').textContent = 'Restart'; say('Watching all five streams…'); if (still.matches) { while (tick()); } else timer = setInterval(() => { if (!document.hidden) tick(); }, set.ms); };
  lanes.forEach((l, i) => { l.onclick = () => { if (found >= 0) return; guess = i; lanes.forEach((m, j) => m.setAttribute('aria-pressed', i === j)); if (!timer) say(`You suspect S${i + 1}. Now run the test.`); }; });
  const labels = () => { $('a-lv-v').textContent = set.level[5]($('a-lv').value); $('a-c-v').textContent = (+$('a-c').value).toFixed(2); };
  $('a-lv').oninput = $('a-c').oninput = () => { labels(); right = runs = 0; clear(); };
  chips($('a-sets'), SETS.map((s) => s.name), (i) => { set = SETS[i]; const [t, lo, hi, st, v] = set.level, r = $('a-lv'); $('a-lv-t').textContent = t; r.min = lo; r.max = hi; r.step = st; r.value = v; $('a-c').value = set.c; $('a-hint').textContent = set.hint; $('a-stat').textContent = set.stat; right = runs = 0; labels(); clear(); })(0);
  addEventListener('resize', () => { if (!timer) { paintLanes(); chart(); } });
  onceSeen($('a-lanes'), () => { if (!run) $('a-go').click(); });
}

// 2. Kernel two-sample test (MMD, Gaussian kernel, median bandwidth, 300 shuffles, 5% level)
{
  let pool;
  const newPool = () => { pool = [0, 1].map(() => Array.from({ length: 80 }, () => [gauss(), gauss()])); };
  const mmdTest = (shift, N) => {
    const p = [...pool[0].slice(0, N), ...pool[1].slice(0, N).map(([x, y]) => [x + shift, y])], n = 2 * N;
    const d = p.map((a) => p.map((b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2));
    const all = d.flatMap((r, i) => r.slice(i + 1)).sort((a, b) => a - b), h = all[all.length >> 1];
    const k = d.map((r) => r.map((v) => Math.exp(-v / h)));
    const stat = (g) => { let s = 0, c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { if (g[i] === g[j]) s += k[i][j]; else c += k[i][j]; } return 2 * s / (N * (N - 1)) - 2 * c / (N * N); };
    const own = Array.from({ length: n }, (_, i) => +(i >= N)), value = stat(own), perms = [];
    for (let t = 0; t < 300; t++) { const g = own.slice(); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; } perms.push(stat(g)); }
    perms.sort((a, b) => a - b);
    return { p, value, perms, limit: perms[284] };
  };
  const drawMmd = () => {
    const shift = +$('shift').value, N = +$('m-n').value, { p, value, perms, limit } = mmdTest(shift, N), yes = value > limit;
    $('shift-v').textContent = shift.toFixed(1); $('m-n-v').textContent = N;
    $('plot').innerHTML = p.map(([x, y], i) => `<circle cx="${215 + x * 55}" cy="${95 + y * 30}" r="6" fill="${i < N ? '#58b8e6' : '#ff4a36'}" fill-opacity=".9"/>`).join('');
    const lo = Math.min(perms[0], value), hi = Math.max(perms[299], value), X = (v) => 24 + (v - lo) / (hi - lo) * 512, bins = Array(32).fill(0);
    perms.forEach((v) => { bins[Math.min(31, Math.floor((v - lo) / (hi - lo) * 32))]++; });
    const top = Math.max(...bins), vx = X(value), end = vx > 440, lend = X(limit) > 400;
    $('hist').innerHTML = bins.map((b, i) => `<rect x="${25 + i * 16}" y="${134 - b / top * 84}" width="14" height="${b / top * 84}" fill="#a9c8ff" fill-opacity=".38"/>`).join('') +
      `<path d="M${X(limit)} 30V134" stroke="#fff" stroke-opacity=".65" stroke-dasharray="5 5"/><text x="${X(limit) + (lend ? -6 : 6)}" y="40" text-anchor="${lend ? 'end' : 'start'}">Threshold (5%)</text><path d="M${vx} 22V134" stroke="${yes ? '#ff5a40' : '#7cc4ee'}" stroke-width="2"/><text x="${vx + (end ? -6 : 6)}" y="18" text-anchor="${end ? 'end' : 'start'}" class="${yes ? 'hot' : 'cool'}">Real gap</text>`;
    $('verdict').textContent = yes ? 'Yes, they differ. The real gap is past the threshold, which luck crosses only about 5% of the time.' : 'Can\'t tell them apart. Shuffling alone often makes a gap this big.';
    if (!yes && value > perms[240]) $('verdict').textContent = 'Not quite enough evidence. The real gap is close to the threshold but not past it.';
  };
  $('shift').oninput = $('m-n').oninput = drawMmd;
  $('m-new').onclick = () => { newPool(); drawMmd(); };
  newPool(); drawMmd();
}
}
