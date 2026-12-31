// The pictures in the case study. Scrolling plays them. Every number comes from a recorded run of the finance agent.
const causeCard = ([name, , ask, before, after], n, all) => {
  const pic = ([kind, v, note], side) => `<div class="mini ${side}"><div class="pic ${kind}" aria-hidden="true">${{
    list: () => (v < 0 ? [586.50, 575.02, 552.56, 427.35, 352.45] : [508.78, 501, 439.15, 350.32, 288.69].slice(0, v)).map((a, i, l) => `<i class="${i || v < 0 ? '' : 'asked'}" style="--w:${a / l[0] * 100}%"></i>`).join(''),
    part: () => `<i style="--w:${Math.max(1.5, v * 100)}%"></i>`,
    asks: () => `<q>${v}</q>`,
    gap: () => `<i></i><u class="${v === '0.00' ? 'zero' : ''}">${v}</u><span>Sep</span><span>Oct</span>`
  }[kind]()}</div><p><b>${side === 'bad' ? 'Before' : 'Now'}</b> ${note}</p></div>`;
  const li = document.createElement('li');
  li.innerHTML = `<div class="cause"><b>${name}</b><span>${n} of ${all}</span></div><div class="share"><i style="--w:${n / all * 100}%"></i></div><p class="q">“${ask}”</p><div class="pair">${pic(before, 'bad')}${pic(after, 'good')}</div>`;
  return li;
};
if (document.getElementById('art-run')) {
  const $ = (s) => document.getElementById(s), money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), short = (n) => Math.round(n).toLocaleString('en-US');

  // 1. One real run: each step uncovers one more part of the answer
  const run = $('art-run'), steps = [...run.querySelectorAll('.run button')], AUG = 3459.67, SEP = 3162.20;
  const month = (id, name, total, parts, shop) => `<div class="month ${id}"><p class="m-name"><b>${name}</b> USD ${money(total)}</p><div class="track"><div class="fill" style="width:${total / AUG * 100}%">${parts.map(([c, t, v]) => `<div class="seg ${c}" style="flex-grow:${v}" title="${t}: USD ${money(v)}">${v > 300 ? `<span>${t}<br>${short(v)}</span>` : ''}</div>`).join('')}</div>${id === 'sep' ? '<div class="less"></div>' : ''}</div><p class="shop" style="width:${total / AUG * 100}%">${shop}</p></div>`;
  $('split').innerHTML = month('aug', 'August', AUG, [['home', 'Housing', 1450], ['rest', 'Other', 1095.77], ['buy', 'Shopping', 106.50], ['trip', 'Travel', 807.40]], 'A flight and a hotel') +
    month('sep', 'September', SEP, [['home', 'Housing', 1450], ['rest', 'Other', 956.87], ['buy', 'Shopping', 755.33]], 'One new purchase at TechMall Online, 649.00') +
    '<p class="found"><b>USD 297.47 less</b><span>No trip in September, but a big purchase took most of its place.</span></p>';
  const step = (n) => { run.dataset.part = n; steps.forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-pressed', i === n - 1); }); };
  const { clamp, ease } = PLAY, set = (e, k, v) => e.style.setProperty(k, v.toFixed(3)), Q = 5.4;
  const story = PLAY.play(run, 150, (p) => { const q = p * Q; set(run, '--g', ease(q)); steps.forEach((b, i) => { if (i) set(b, '--k', clamp(q - i + 1)); }); const n = PLAY.calm ? 5 : q < .02 ? 0 : Math.min(5, Math.floor(q) + 1); if (+run.dataset.part !== n || !run.dataset.ready) { run.dataset.ready = 1; step(n); } }, { focus: [run.querySelector('.run'), $('split')] });
  steps.forEach((b, i) => { b.onclick = () => (PLAY.calm ? step(i + 1) : story.go((i + .7) / Q)); });

  // 2. The same purchases, added up by the code and by the AI
  const BUY = [49.43, 84.36, 58.60, 74.81], CODE = 267.20, AI = 316.63;
  const lane = (n, cls, name, job, blocks, total, end) => `<div class="lane2 ${cls}"><div class="who"><i>${n}</i><p><b>${name}</b><span>${job}</span></p></div><div class="blocks" style="--gate:${CODE / AI * 100}%">${blocks.map((v, i) => `<div class="${i > 3 ? 'twice' : ''}" style="width:${v / AI * 100}%;--i:${i}"><span>${money(v)}</span></div>`).join('')}</div><p class="end2"><b>${total}</b><span>${end}</span></p></div>`;
  $('order').innerHTML = lane(1, 'code', 'Code', 'Works out the amount', BUY, 'USD 267.20', 'Sent to you') + lane(2, 'ai', 'AI model', 'Puts it into words', [...BUY, 49.43], '$316.63', 'Blocked') + '<p class="why">The AI counted one purchase twice</p>';

  // 3. Three months asked for, one month added up
  const M = [['Jun', 3173.03], ['Jul', 5070.36], ['Aug', 6933.29]];
  const chart = (cls, title, n, total) => `<div class="reply ${cls}"><b>${title}</b><div class="cols">${M.map(([m, v], i) => `<div class="${i < n ? '' : 'out'}"><span>${i < n ? short(v) : 'Left out'}</span><i style="height:${v / M[2][1] * 130}px;--i:${i}"></i><em>${m}</em></div>`).join('')}</div><p class="sum">USD ${total}</p></div>`;
  $('months').innerHTML = chart('bad', 'Before', 1, '3,173.03') + chart('good', 'After the fixes', 3, '15,176.68');

  // 6. What a client gets
  const svg = (d) => `<svg viewBox="0 0 120 72" aria-hidden="true">${d}</svg>`, dots = Array.from({ length: 77 }, (_, i) => { const x = 15 + (i % 11) * 9, y = 9 + Math.floor(i / 11) * 9; return [15, 26, 27, 38, 52, 60].includes(i) ? `<rect x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8" rx="1" class="r"/>` : `<circle cx="${x}" cy="${y}" r="1.7" class="i"/>`; }).join('');
  $('get').innerHTML = [
    ['Questions with known answers', [0, 1, 2].map((i) => `<path d="M12 ${15 + i * 21}h${[50, 38, 46][i]}" class="n"/><path d="M74 ${15 + i * 21}h14" class="w"/><path d="M97 ${15 + i * 21}l3.500 3.500 6.500-7" class="t"/>`).join('') + '<path d="M12 25.500h96M12 46.500h96" class="h"/>'],
    ['Your agent answers them all', dots],
    ['Failures grouped by cause', [78, 52, 22].map((w, i) => `<path d="M14 ${16 + i * 20}h92" class="h"/><path d="M14 ${16 + i * 20}h${w}" class="f"/><circle cx="${14 + w}" cy="${16 + i * 20}" r="2.6" class="r"/>`).join('') + '<path d="M14 6v60" class="n"/>'],
    ['A short report: what to fix first', '<path d="M38 5h32l12 12v50H38zM70 5v12h12" class="n"/><path d="M46 26h28" class="f"/><path d="M46 36h28M46 44h28M46 52h18" class="h"/>']
  ].map(([t, d]) => `<li>${svg(d)}<b>${t}</b></li>`).join('');

  // The code adds up first, then the AI. Then the gate comes down, and only the right amount gets through.
  { const o = $('order'), part = (p, a, b) => ease((p - a) / (b - a)), code = [...o.querySelectorAll('.code .blocks > div')], ai = [...o.querySelectorAll('.ai .blocks > div')], lines = o.querySelectorAll('.blocks'), ends = o.querySelectorAll('.end2');
    PLAY.play($('art-order'), 105, (p) => { code.forEach((b, i) => set(b, '--o', part(p, .04 + i * .07, .13 + i * .07))); set(ends[0], '--o', part(p, .34, .42)); ai.forEach((b, i) => set(b, '--o', part(p, .42 + i * .07, .51 + i * .07))); lines.forEach((l) => set(l, '--l', part(p, .78, .87))); [ends[1], o.querySelector('.why')].forEach((e) => set(e, '--o', part(p, .86, .94))); }, { focus: [o, o] }); }
  { const bars = [...$('months').querySelectorAll('.cols > div')], reply = $('months').children, when = [.03, .1, .14, .42, .54, .66];
    PLAY.play($('art-months'), 75, (p) => { bars.forEach((b, i) => set(b, '--o', ease((p - when[i]) / .16))); set(reply[0], '--s', ease((p - .24) / .12)); set(reply[1], '--s', ease((p - .82) / .12)); }, { focus: [$('months'), $('months')] }); }
  { const cards = [...$('get').children]; PLAY.play($('get'), 0, (p) => cards.forEach((c, i) => set(c, '--o', ease(p * 4.2 - i * .95)))); }
}
// The services: one point after another
document.querySelectorAll('.offers ul').forEach((u) => { const l = [...u.children]; PLAY.play(u, 0, (p) => l.forEach((e, i) => e.style.setProperty('--o', PLAY.ease(p * 3.4 - i * 1.05).toFixed(3)))); });
