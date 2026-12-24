// Obergrenze: bestmögliche Tasten für eine Runde, gesucht durch Probieren. Zeigt, wie viel Können überhaupt bringen kann.
const { R } = require('../quelle/rennen.js'), B = require('./spieler.cjs'), { lauf, S } = require('./simulator.cjs');
function fahr(plan, runden) { // plan: Liste [druck, los] in Streckenmetern einer Runde
  return lauf([() => (r, p) => { const s = S.w(p.s); return plan.some(([a, b]) => a <= b ? s >= a && s < b : s >= a || s < b); }].map(f => f()), null, runden).pferde[0];
}
function grenze(versuche = 2500, seed = 3) {
  const z = B.zufall(seed); let best = null;
  for (let start = 0; start < 5; start++) {
    let plan = Array.from({ length: 5 + start }, (_, i) => { const a = i * S.L / (5 + start); return [a, a + 70]; }), t = fahr(plan, 2).ziel ?? 99;
    for (let i = 0; i < versuche; i++) {
      const n = plan.map(x => [...x]), j = Math.floor(z() * n.length), w = z(), g = (z() < 0.5 ? 60 : 12) * (z() - 0.5) * 2;
      if (w < 0.4) n[j][0] = S.w(n[j][0] + g); else if (w < 0.8) n[j][1] = S.w(n[j][1] + g); else if (w < 0.95) { n[j][0] = S.w(n[j][0] + g); n[j][1] = S.w(n[j][1] + g); } else n[j] = [z() * S.L, 0].map((_, q, a) => q ? S.w(n[j][0] + 60) : n[j][0]);
      const u = fahr(n, 2).ziel ?? 99; if (u <= t) { t = u; plan = n; }
    }
    if (!best || t < best.t) best = { t, plan };
  }
  return best;
}
module.exports = { grenze, fahr };
if (require.main === module) { const b = grenze(); console.log('Obergrenze 2 Runden', b.t.toFixed(1), b.plan.sort((x, y) => x[0] - y[0]).map(x => x.map(Math.round).join('-')).join('  ')); }
