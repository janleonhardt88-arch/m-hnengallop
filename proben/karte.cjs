// Wo auf der Runde lohnt sich ein Schub? Ziffern 0 bis 9, x = Bande.
const { R } = require('../quelle/rennen.js'), { gewinn } = require('./spieler.cjs'), { S } = require('./simulator.cjs');
module.exports = function karte() {
  const p = { d: 0, e: { schub: 1, tau: 1, griff: 1, lunte: 1, laden: 1 } }, frei = R.schub * R.vollBonus * R.tau * (1 - Math.exp(-1.6 / R.tau));
  let z = ''; for (let s = 0; s < S.L; s += 12) { const k = Math.abs(S.kr(s)); z += k < 0.004 ? '_' : k < 0.01 ? '-' : k < 0.018 ? '=' : '#'; } console.log('Kurve ', z);
  for (const c of [1, 0.6]) { let t = '', m = []; for (let s = 0; s < S.L; s += 12) { const g = gewinn({ strecke: S }, p, s, c); m.push(g); t += g < 0 ? 'x' : Math.min(9, Math.floor(g / frei * 10)); } console.log('c=' + c.toFixed(1), '', t, 'Mittel', (m.reduce((a, b) => a + b) / m.length).toFixed(0), 'beste', Math.max(...m).toFixed(0), 'frei', frei.toFixed(0)); }
};
if (require.main === module) module.exports();
