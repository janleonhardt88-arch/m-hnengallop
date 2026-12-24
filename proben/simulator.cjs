const { baueStrecke, STRECKEN } = require('../quelle/strecke.js'), { neuesRennen, druecke, schritt } = require('../quelle/rennen.js'), B = require('./spieler.cjs');
const WIESE = STRECKEN[+process.env.STRECKE || 0], S = baueStrecke(WIESE); // STRECKE=0 Wiese, 1 Oval, 2 Acht, 3 Schnee
function lauf(spieler, pferde, runden = WIESE.runden) {
  const r = neuesRennen(S, pferde || spieler.map((_, i) => ({ id: i })), runden); r.los = true;
  while (r.fertig < r.pferde.length && r.zeit < 150) { spieler.forEach((f, i) => { const an = f(r, r.pferde[i]); if (an !== r.pferde[i].taste) { r.pferde[i].taste = an; druecke(r, i, an); } }); schritt(r); }
  return r;
}
module.exports = { S, lauf };
if (require.main === module) {
  console.log('Länge', S.L, 'engste Kurve Radius', (1 / Math.max(...S.k.map(Math.abs))).toFixed(0));
  let z = ''; for (let s = 0; s < S.L; s += 12) { const k = Math.abs(S.k[s]); z += k < 0.004 ? '_' : k < 0.01 ? '-' : k < 0.018 ? '=' : '#'; } console.log(z);
  const solo = (n, f) => { let t = 0, st = { schub: 0, voll: 0, bande: 0, torkel: 0 }; const N = 24; for (let i = 0; i < N; i++) { const r = lauf([f(i)]); t += r.pferde[0].ziel ?? 150; for (const k in st) st[k] += r.pferde[0].statistik[k] / N; } console.log(n.padEnd(26), (t / N).toFixed(1) + ' s', Object.entries(st).map(([k, v]) => k + ' ' + v.toFixed(1)).join('  ')); return t / N; };
  solo('nichts', () => B.nichts()); solo('dauerhaft halten', () => B.dauer()); solo('wild tippen 5/s', () => B.tippen(5));
  let best = [999]; for (let h = 0.3; h <= 2; h += 0.1) for (let p = 0.05; p <= 2; p += 0.1) { let t = 0; for (let v = 0; v < 4; v++) t += lauf([B.takt(h, p, v * (h + p) / 4)]).pferde[0].ziel ?? 150; if (t / 4 < best[0]) best = [t / 4, h, p]; }
  console.log('bester fester Takt', best.map(x => x.toFixed(2)).join(' / ')); const takt = (i) => B.takt(best[1], best[2], i * 0.377 % (best[1] + best[2]));
  solo('bester Takt', takt);
  const maehne = (i) => B.nurMaehne(B.zufall(i + 9)), kurve = (i) => B.nurKurve(B.zufall(i + 9)); solo('achtet nur auf die Mähne', maehne); solo('achtet nur auf die Kurven', kurve); const pfeile = (f) => (i) => B.pfeile(B.zufall(i * 5 + 1), f); solo('folgt den Pfeilen, 0,1', pfeile(0.1)); solo('folgt den Pfeilen, 0,2', pfeile(0.2));
  solo('Kind', (i) => B.kind(B.zufall(i + 1))); for (const f of [0.25, 0.15, 0.08, 0]) solo('liest Strecke, Fehler ' + f, (i) => B.leser(B.zufall(i + 1), f));
  const les = (f) => (i) => B.leser(B.zufall(i * 7 + 3), f), kind = (i) => B.kind(B.zufall(i + 50));
  const duell = (n, A, Bb, je = 1, N = 200) => { let g = 0, ab = 0; for (let i = 0; i < N; i++) { const l = []; for (let q = 0; q < je; q++) l.push([A(i * 9 + q), 1], [Bb(i * 9 + q + 4), 0]); if (i % 2) l.reverse(); const r = lauf(l.map(x => x[0])); const w = r.pferde.find(p => p.platz === 1); g += l[w.nr][1]; const z = r.pferde.map(p => p.ziel).sort((x, y) => x - y); ab += z[z.length - 1] - z[0]; } console.log(n.padEnd(44), (100 * g / N).toFixed(0) + ' %', ' Abstand Erster zu Letzter', (ab / N).toFixed(1) + ' s'); };
  duell('aufmerksam (0,15) gegen besten Takt', les(0.15), takt); duell('ungenau (0,25) gegen besten Takt', les(0.25), takt); duell('aufmerksam gegen Kind', les(0.15), kind); duell('ungenau gegen Kind', les(0.25), kind);
  duell('aufmerksam gegen nur Mähne', les(0.15), maehne); duell('aufmerksam gegen nur Kurve', les(0.15), kurve); duell('nur Mähne gegen Kind', maehne, kind);
  duell('Pfeile (0,1) gegen besten Takt', pfeile(0.1), takt); duell('Pfeile (0,2) gegen Kind', pfeile(0.2), kind); duell('Pfeile (0,1) gegen nur Mähne', pfeile(0.1), maehne); duell('4 Pfeile (0,1) gegen 4 Takt', pfeile(0.1), takt, 4);
  for (const n of [2, 4, 8]) { const w = Array(n).fill(0), N = 240; for (let i = 0; i < N; i++) { const r = lauf(Array.from({ length: n }, (_, q) => B.leser(B.zufall(i * 11 + q), 0.2))); w[r.pferde.find(p => p.platz === 1).nr] += 100 / N; } console.log('Siege je Startplatz bei', n, w.map(x => x.toFixed(0) + ' %').join(' ')); }
  duell('4 aufmerksame gegen 4 Takt', les(0.15), takt, 4); duell('4 aufmerksame gegen 4 Kinder', les(0.15), kind, 4); duell('4 ungenaue gegen 4 Kinder', les(0.25), kind, 4);
}
