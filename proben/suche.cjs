// Sucht Zahlen, bei denen Hinschauen sich lohnt: bester fester Takt gegen Menschen mit Zeitfehler.
const { R } = require('../quelle/rennen.js'), B = require('./spieler.cjs'), { lauf } = require('./simulator.cjs');
const zeit = (f, n = 6) => { let t = 0; for (let i = 0; i < n; i++) t += lauf([f(i)], null, 2).pferde[0].ziel ?? 90; return t / n; };
const N = +process.argv[3] || 60, z = B.zufall(+process.argv[2] || 5), aus = [], basis = { ...R };
for (let i = 0; i < N; i++) {
  const w = (a, b) => a + (b - a) * z();
  Object.assign(R, basis, { griff: w(65, 110), rutsch: w(0.2, 0.6), bremst: w(0.006, 0.03), bande: w(0.6, 1.1), bandeTempo: w(0.25, 0.5), schub: w(90, 150), atem: w(0.6, 1.4), tau: w(0.6, 1.1), ladezeit: w(1.3, 1.9), ladenKurve: w(1.5, 2.6), ladenGerade: w(0.5, 0.95), form: w(1.8, 3), lunte: w(0.3, 0.5) });
  let takt = 999, wer; for (let h = 0.4; h <= R.ladezeit / R.ladenGerade + 0.1; h += 0.15) for (let p = 0.1; p <= 2; p += 0.2) { const t = zeit(v => B.takt(h, p, v * (h + p) / 3), 3); if (t < takt) { takt = t; wer = [h, p]; } }
  const l0 = zeit(v => B.leser(B.zufall(v + 1), 0.05), 4), l1 = zeit(v => B.leser(B.zufall(v + 1), 0.15), 6), k = zeit(v => B.kind(B.zufall(v + 1)), 6), n = zeit(() => B.nichts(), 1);
  aus.push({ wert: takt / l1, takt, wer, l0, l1, k, n, r: { ...R } });
}
aus.sort((a, b) => b.wert - a.wert);
for (const a of aus.slice(0, 8)) console.log(a.wert.toFixed(3), 'Takt', a.takt.toFixed(1), a.wer.map(x => x.toFixed(2)).join('/'), 'Leser', a.l0.toFixed(1), a.l1.toFixed(1), 'Kind', a.k.toFixed(1), 'nichts', a.n.toFixed(1), Object.entries(a.r).filter(([k]) => /griff|rutsch|bande|schub|tau|lade|bremst|atem|form|lunte/.test(k)).map(([k, v]) => k + ' ' + v.toFixed(2)).join(' '));
