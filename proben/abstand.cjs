// Wie weit reißt das Feld auseinander, und gewinnt trotzdem der Bessere?
const { R } = require('../quelle/rennen.js'), B = require('./spieler.cjs'), { lauf } = require('./simulator.cjs');
const Z = B.zufall, bau = { meister: i => B.leser(Z(i * 7 + 3), 0.08), kurve: i => B.nurKurve(Z(i + 9)), maehne: i => B.nurMaehne(Z(i + 9)), kind: i => B.kind(Z(i + 50)) };
function feld(namen, N = 40) {
  const sieg = {}, rang = {}; let ab = 0, letzte = 0;
  for (let i = 0; i < N; i++) {
    const l = namen.map((n, q) => [n, bau[n](i * 11 + q)]); for (let q = l.length - 1; q > 0; q--) { const j = Math.floor(Z(i * 99 + q)() * (q + 1)); [l[q], l[j]] = [l[j], l[q]]; }
    const r = lauf(l.map(x => x[1])); for (const p of r.pferde) { const n = l[p.nr][0]; rang[n] = (rang[n] || 0) + p.platz / N / namen.filter(x => x === n).length; if (p.platz === 1) sieg[n] = (sieg[n] || 0) + 100 / N; }
    const z = r.pferde.map(p => p.ziel).sort((a, b) => a - b); ab += (z[z.length - 1] - z[0]) / N; letzte += z[0] / N;
  }
  return `Sieger ${letzte.toFixed(1)} s, Abstand ${ab.toFixed(1)} s, mittlerer Rang ` + Object.entries(rang).map(([k, v]) => `${k} ${v.toFixed(1)} (${(sieg[k] || 0).toFixed(0)} %)`).join(', ');
}
module.exports = { feld };
if (require.main === module) for (const [w, t, l, f] of [[260, 0.3, 0.5, 1.5], [200, 0.4, 0.8, 2], [150, 0.5, 1, 2]]) { Object.assign(R, { aufholWeg: w, hilfeTempo: t, hilfeLaden: l, hilfeLunte: f });
  console.log(w, t, l, f); console.log('  ', feld(['kurve', 'kurve', 'maehne', 'maehne', 'kind', 'kind'])); console.log('  ', feld(['kurve', 'maehne', 'kind'])); console.log('  ', feld(['kurve', 'maehne'])); }
