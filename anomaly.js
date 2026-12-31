// The anomaly test itself (no page code here). Same statistic as the thesis repo's "pooled" rule:
// compare each stream with the other four by MMD, and stop when n x MMD squared passes C, i.e. MMD squared > C / n.
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const STREAMS = 5, MAX_N = 150;
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const dist2 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return s; };

// Each source gives draw(isAnomaly, level) -> { v: numbers the test sees, show: numbers to draw }
const makeBeats = (raw) => {
  const read = (s) => { const b = Int8Array.from(atob(s), (c) => c.charCodeAt(0)), out = []; for (let i = 0; i < b.length; i += 64) out.push(Float32Array.from(b.subarray(i, i + 64), (x) => x / 100)); return out; };
  const typical = read(raw.normal), odd = read(raw.odd);
  return { draw: (bad, level) => { const v = pickOne(bad && Math.random() < level ? odd : typical); return { v, show: v }; } };
};
const makeDigits = (px, width) => { // px: grey values of a 40 x 10 sheet of 28 x 28 digits, 200 fours then 200 nines
  const sets = [[], []];
  for (let d = 0; d < 400; d++) { const o = new Float32Array(784), x0 = d % 40 * 28, y0 = Math.floor(d / 40) * 28; for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) o[y * 28 + x] = px[(y0 + y) * width + x0 + x] / 255; sets[d < 200 ? 0 : 1].push(o); }
  return { draw: (bad, noise) => {
    const show = pickOne(sets[+bad]).slice(), v = new Float32Array(196);
    for (let i = 0; i < 784; i++) { show[i] += gauss() * noise; v[Math.floor(i / 56) * 14 + (i % 28 >> 1)] += show[i] / 4; } // the test sees 14 x 14 averages
    return { v, show };
  } };
};
// Kernel width: the usual median rule, measured on typical data only
const kernelGamma = (src, level) => { const s = Array.from({ length: 50 }, () => src.draw(false, level).v), d = []; for (let i = 0; i < 50; i++) for (let j = 0; j < i; j++) d.push(dist2(s[i], s[j])); d.sort((a, b) => a - b); return 1 / d[d.length >> 1]; };

const newRun = (src, level) => {
  const odd = Math.floor(Math.random() * STREAMS), g = kernelGamma(src, level), k = (a, b) => Math.exp(-g * dist2(a, b));
  const x = Array.from({ length: STREAMS }, () => []), B = x.map(() => Array(STREAMS).fill(0));
  const add = (v) => { // B[a][c] = sum of the kernel over all pairs from streams a and c
    for (let a = 0; a < STREAMS; a++) for (let c = 0; c < STREAMS; c++) { let s = 0; for (const o of x[c]) s += k(v[a], o); B[a][c] += s; B[c][a] += s; }
    for (let a = 0; a < STREAMS; a++) for (let c = a; c < STREAMS; c++) { const s = k(v[a], v[c]); B[a][c] += s; if (c > a) B[c][a] += s; }
    v.forEach((q, i) => x[i].push(q));
  };
  const score = () => { const n = x[0].length, m = (STREAMS - 1) * n; if (n < 2) return x.map(() => 0); const total = B.flat().reduce((p, q) => p + q, 0);
    return B.map((r, i) => { const row = r.reduce((p, q) => p + q, 0), own = r[i]; return n * ((own - n) / (n * (n - 1)) + (total - 2 * row + own - m) / (m * (m - 1)) - 2 * (row - own) / (n * m)); }); };
  return { odd, x, add, score, step: () => { const s = x.map((_, i) => src.draw(i === odd, level)); add(s.map((q) => q.v)); return { shown: s.map((q) => q.show), ev: score(), n: x[0].length }; } };
};
