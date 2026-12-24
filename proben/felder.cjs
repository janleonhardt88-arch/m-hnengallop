// Sind die acht Eigenheiten fair, und wie stark sind die Computerpferde?
const { TAKT } = require('../quelle/rennen.js'), { PFERDE } = require('../quelle/pferde.js'), { computer } = require('../quelle/computer.js'), B = require('./spieler.cjs'), { lauf } = require('./simulator.cjs');
const N = +process.argv[2] || 800, FELD = 4, sieg = {}, zahl = {}, rang = {}; let dauer = 0, ab = 0;
for (let i = 0; i < N; i++) {
  const z = B.zufall(i * 17 + 1), l = [...PFERDE]; for (let q = 7; q > 0; q--) { const j = Math.floor(z() * (q + 1)); [l[q], l[j]] = [l[j], l[q]]; } l.length = FELD;
  const r = lauf(l.map((_, q) => { const c = computer(0.7, B.zufall(i * 31 + q)); return (r, p) => c(r, p, TAKT); }), l);
  for (const p of r.pferde) { rang[p.id] = (rang[p.id] || 0) + p.platz; zahl[p.id] = (zahl[p.id] || 0) + 1; if (p.platz === 1) sieg[p.id] = (sieg[p.id] || 0) + 1; }
  const t = r.pferde.map(p => p.ziel).sort((a, b) => a - b); dauer += t[0] / N; ab += (t[FELD - 1] - t[0]) / N;
}
console.log('Rennen', N, 'Sieger', dauer.toFixed(1), 's, Feld', ab.toFixed(1), 's'); for (const p of PFERDE) console.log(p.name.padEnd(10), (100 * (sieg[p.id] || 0) / zahl[p.id]).toFixed(0).padStart(3) + ' % Siege', 'mittlerer Rang', (rang[p.id] / zahl[p.id]).toFixed(2));
for (const k of [0.2, 0.5, 0.8, 1]) { let t = 0; for (let i = 0; i < 20; i++) t += lauf([(() => { const c = computer(k, B.zufall(i + 5)); return (r, p) => c(r, p, TAKT); })()]).pferde[0].ziel / 20; console.log('Computer', k, t.toFixed(1), 's'); }
{ let t = 0; for (let i = 0; i < 20; i++) t += lauf([B.nurKurve(B.zufall(i))]).pferde[0].ziel / 20; console.log('Mensch achtet auf Kurven', t.toFixed(1)); t = 0; for (let i = 0; i < 20; i++) t += lauf([B.nurMaehne(B.zufall(i))]).pferde[0].ziel / 20; console.log('Mensch achtet auf Mähne', t.toFixed(1)); }
