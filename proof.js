// "Can you trust the AI's answer?": replays real runs of the finance agent (proof-data.js). Every slider position was put through the agent's own gate.
{
  const $ = (s) => document.getElementById(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, usd = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const li = [...$('p-steps').children], RIGHT = (n) => Math.abs(n - A.true) < .005; let A, amount, timer = 0, stage = 0, nth = 0;
  const DOES = { total: (n) => `2. Code adds ${n} payments`, groceries: (n) => `2. Code adds ${n} grocery payments`, freshmart: (n) => `2. Code adds ${n} FreshMart payments`, biggest: () => '2. Code compares every payment' };
  $('p-rows').innerHTML = PROOF.rows.map(([d, who, n, dir]) => `<div class="pr"><i>${d}</i><span>${who}</span><em>${dir === 'income' ? '+' : ''}${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}</em></div>`).join('');
  const rows = [...$('p-rows').children]; $('p-rows').style.gridTemplateRows = `repeat(${Math.ceil(rows.length / 2)},auto)`;

  // The agent's own code for each step: dim, with the lines of the running step lit
  const paint = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\b(for|in|if|not|lambda)\b/g, '<b class="k">$1</b>').replace(/\b(\w+)(?=\()/g, '<b class="f">$1</b>');
  const source = () => { let i = 0; $('p-src').innerHTML = A.code.map((block, s) => block.map(([file, no, text], j) => `<div class="cl${j ? '' : ' first'}" data-s="${s}" style="--i:${i++}"><i>${no}</i><span>${paint(text)}</span>${j ? '' : `<u>${file}</u>`}</div>`).join('')).join(''); if (!calm) { $('p-src').classList.remove('typing'); void $('p-src').offsetWidth; $('p-src').classList.add('typing'); } };
  const lit = (n, end) => { // n: the running step, 1 to 4. end: how the gate decided
    let from; [...$('p-src').children].forEach((c) => { const s = +c.dataset.s, on = s === n - 1 || (end !== undefined && s === (end ? 5 : 4)); c.classList.toggle('lit', on); c.classList.toggle('good', on && end === true); c.classList.toggle('stop', on && end === false); if (on) from ||= c; });
    const to = li[n - 1], svg = $('p-link'); svg.classList.toggle('on', !!(from && to)); if (!from || !to || !svg.clientWidth) return;
    const o = svg.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), x1 = a.right - o.x, y1 = a.y + a.height / 2 - o.y, x2 = b.x - o.x, y2 = b.y + 14 - o.y; svg.firstElementChild.setAttribute('d', `M${x1} ${y1}H${(x1 + x2) / 2}V${y2}H${x2}`);
  };

  const line = (show) => { // the two amounts on one line, plus what the same AI said without tools
    const R = Math.max(A.step * 20, ...A.alone.map((v) => Math.abs(v - A.true))) * 1.1, X = (v) => 280 + (v - A.true) / R * 262, ok = RIGHT(amount), x = X(amount), col = ok ? '#7fe0b0' : '#ff5a40', pile = {}, side = Math.max(92, Math.min(468, x));
    $('p-gate').innerHTML = `<path d="M10 72H550" stroke="#a9c8ff" stroke-opacity=".3"/><path d="M280 30V96" stroke="#fff" stroke-opacity=".7" stroke-dasharray="6 6"/><text x="280" y="20" text-anchor="middle">Code: ${usd(A.true)}</text>` +
      A.alone.filter((v) => !RIGHT(v)).map((v) => { const k = Math.round(X(v)), y = pile[k] = (pile[k] || 0) + 1; return `<circle cx="${k}" cy="${72 - (y - 1) * 13}" r="5" fill="none" stroke="#ffd08a" stroke-width="2"/>`; }).join('') +
      (show ? `<path d="M280 72H${x}" stroke="${col}" stroke-width="3"/><circle cx="${x}" cy="72" r="10" fill="${col}"/><text x="${side}" y="116" text-anchor="middle" class="${ok ? 'cool' : 'hot'}">AI: ${usd(amount)}</text>` : '');
  };
  const steps = (n) => { stage = n; li.forEach((l, i) => l.classList.toggle('on', i < n)); $('proof').classList.toggle('busy', n === 2); lit(n); };
  const total = (v) => { $('p-sum').textContent = usd(v); };
  const reply = (cls) => { const [a, b] = A.draft.split('${}'); $('p-draft').innerHTML = `${a}<mark class="${cls}">${usd(amount)}</mark>${b}`; };
  const label = () => { const d = amount - A.true; $('p-amt-v').textContent = RIGHT(amount) ? 'as written' : `${usd(Math.abs(d))} too ${d > 0 ? 'high' : 'low'}`; };
  const verdict = () => {
    clearTimeout(timer); timer = 0; const ok = RIGHT(amount); rows.forEach((r, i) => r.classList.toggle('on', A.rows.includes(i))); total(A.true); steps(4); lit(4, ok); reply(ok ? 'yes' : 'no'); line(true); $('p-go').textContent = 'Run again';
    $('p-out').className = 'verdict ' + (ok ? 'yes' : 'no'); $('p-out').textContent = ok ? 'Passed. The AI\'s amount matches the code\'s, so you see the AI\'s reply. Now change its amount and see what happens.' : `Blocked. The code never worked out ${usd(amount)}, so the AI's reply is thrown away. The code comes first, so you see its answer instead: “${A.instead.split('\n').slice(0, 2).join(' ').replace(/ +/g, ' ')}${A.instead.includes('\n') ? ' …' : ''}”`;
  };
  const clear = () => { clearTimeout(timer); timer = 0; steps(0); rows.forEach((r) => r.classList.remove('on')); $('p-tool').textContent = '…'; $('p-sum').textContent = '…'; $('p-draft').textContent = '…'; line(false); $('p-out').className = 'verdict'; $('p-out').textContent = `Question: “${A.q}”`; };
  const run = () => {
    clear(); const call = `${A.tool}(${Object.entries(A.args).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ')})`; steps(1); $('p-tool').textContent = call; if (calm) return verdict();
    $('p-go').textContent = 'Restart'; const later = (ms, f) => { timer = setTimeout(f, ms); }, gap = Math.max(65, Math.min(260, 1500 / A.rows.length)); let k = 0, sum = 0;
    const add = () => { if (!k) { steps(2); } const i = A.rows[k++]; rows[i].classList.add('on'); sum += PROOF.rows[i][2]; total(sum); k < A.rows.length ? later(gap, add) : later(900, write); };
    const look = () => { steps(2); let j = 0, best = -1; const next = () => { if (PROOF.rows[j][3] !== 'income' && (best < 0 || PROOF.rows[j][2] > PROOF.rows[best][2])) best = j; rows.forEach((r, i) => r.classList.toggle('on', i === j || i === best)); total(PROOF.rows[best][2]); ++j < rows.length ? later(65, next) : (rows.forEach((r, i) => r.classList.toggle('on', i === best)), later(900, write)); }; next(); };
    const write = () => { steps(3); reply(''); later(1200, () => { steps(4); line(true); later(500, verdict); }); };
    later(1100, A.id === 'biggest' ? look : add);
  };
  const pick = (i) => {
    A = PROOF.asks[i]; amount = A.true; nth = 0; [...$('p-asks').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('p-code').textContent = DOES[A.id](A.rows.length); $('p-amt').value = 20; label(); source();
    const wrong = A.alone.filter((v) => !RIGHT(v)), n = A.alone.length; $('p-own').hidden = !wrong.length; $('p-own').textContent = 'Try an amount it really got wrong';
    $('p-stat').hidden = !n; $('p-stat').textContent = `Why not let the AI do the maths? I gave it the same statement and question with no tools, ${n} times. It was right ${n - wrong.length} out of ${n}.${wrong.length ? ' The yellow circles are the wrong amounts it gave.' : ''}`;
  };
  $('p-asks').innerHTML = ['How much did I spend?', 'How much on groceries?', 'How much at FreshMart?', 'What was my biggest expense?'].map((t) => `<button>${t}</button>`).join(''); [...$('p-asks').children].forEach((b, i) => { b.onclick = () => { pick(i); run(); }; });
  $('p-go').onclick = () => { amount = A.true; $('p-amt').value = 20; label(); run(); };
  $('p-amt').oninput = () => { amount = A.true + ($('p-amt').value - 20) * A.step; $('p-tool').textContent === '…' && run(); label(); verdict(); };
  $('p-own').onclick = () => { const w = A.alone.filter((v) => !RIGHT(v)); amount = w[nth++ % w.length]; $('p-amt').value = Math.max(0, Math.min(40, Math.round((amount - A.true) / A.step) + 20)); $('p-tool').textContent === '…' && run(); label(); verdict(); };
  pick(0); clear(); addEventListener('resize', () => { if (stage === 4 && !timer) lit(4, RIGHT(amount)); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && $('opening').hidden) { o.disconnect(); if (!stage) run(); } }, { threshold: .4 }).observe($('p-steps'));
}
