// Wo auf der Strecke lohnt sich ein voller Schub? Ein Pferd allein, ein voller Schub an jeder Stelle, gewonnene Zeit gegenüber keinem Schub.
const { TAKT, neuesRennen, druecke, schritt } = require('../quelle/rennen.js'), { S } = require('./simulator.cjs');
const WEG = 330; function zeit(s0, c) {
  const r = neuesRennen(S, [{ id: 0 }], 99); r.los = true; const p = r.pferde[0]; p.s = s0 - 120; p.d = 0; let t0 = null, heu = 0;
  for (let i = 0; i < 1800; i++) { if (t0 === null && p.s >= s0) { t0 = r.zeit; if (c) { p.halten = true; p.laden = c; druecke(r, 0, false); } } for (const e of schritt(r)) if (e.art === 'bande') heu = 1; if (p.s >= s0 + WEG) return [r.zeit - t0, heu]; }
}
const P = []; for (let s = 0; s < S.L; s += 10) { const [a] = zeit(s, 0), [b, heu] = zeit(s, 1); P.push({ s, k: Math.abs(S.kr(s)), g: a - b, heu }); }
if (require.main === module) { for (const q of P) console.log(String(q.s).padStart(4), (q.k < 0.006 ? 'gerade' : q.k < 0.012 ? 'leicht' : 'Kurve ').padEnd(7), q.g.toFixed(2).padStart(5), '#'.repeat(Math.max(0, Math.round(q.g * 20))), q.heu ? 'HEU' : ''); }
module.exports = P;
