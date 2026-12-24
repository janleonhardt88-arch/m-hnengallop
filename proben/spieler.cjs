// Verhaltensweisen für die Prüfung. Jede gibt zurück, ob die Taste gerade gedrückt ist.
const { R, kraft, ladeRate } = require('../quelle/rennen.js');
function zufall(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = (z) => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(6.2832 * z());
const nichts = () => () => false;
const dauer = () => () => true;
const tippen = (hz = 5) => (r) => (r.zeit * hz) % 1 < 0.5;
const takt = (h, pause, versatz = 0) => (r) => ((r.zeit + versatz) % (h + pause)) < h;
// Wie viel Weg bringt ein Schub der Stärke c ab hier? Rechnet nur mit der sichtbaren Strecke.
function gewinn(r, p, s, c) {
  let sch = kraft(c) * p.e.schub * (c >= R.voll && r.strecke.pfeil(s) ? R.pfeil : 1), d = p.d, x = s, g = 0;
  for (let t = 0; t < 1.6; t += 0.05) {
    const kr = r.strecke.kr(x); sch *= Math.exp(-0.05 / (R.tau * p.e.tau));
    const v = R.tempo + sch, zug = v * v * Math.abs(kr) - R.griff * p.e.griff;
    d += Math.max(-26, Math.min(26, (Math.sign(kr) * Math.min(1, Math.abs(kr) * 60) * (r.strecke.halb - 9) - d) * 2.2)) * 0.05;
    if (zug > 0) { d -= Math.sign(kr) * zug * R.rutsch * 0.05; sch *= Math.exp(-0.05 * zug * R.bremst); }
    if (Math.abs(d) > r.strecke.halb - 6 && zug > 25) return g - R.tempo * R.bande * (1 - R.bandeTempo);
    g += sch * 0.05; x += v * 0.05;
  }
  return g;
}
// Liest die Strecke und plant den nächsten Schub: wann drücken, wann loslassen. fehler = Streuung in Sekunden.
function leser(z, fehler = 0.1) {
  let an = false, wann = 0, los = 0;
  const plan = (r, p) => { // beste Kombination aus Warten und Halten, bewertet nach Gewinn je Sekunde
    let best = null;
    for (let w = 0; w <= 1.8; w += 0.1) {
      if (w < p.atem) continue;
      let x = p.s, sch = p.schub, c = 0, ueber = 0;
      const vor = (halt) => { sch *= Math.exp(-0.05 / R.tau); x += (R.tempo * (halt ? R.halten : 1) + sch) * 0.05; };
      for (let t = 0; t < w - 0.01; t += 0.05) vor(false);
      for (let h = 0.05; h < 2.4; h += 0.05) {
        const rate = c < 1 ? ladeRate(r.strecke.kr(x)) : 1; c += 0.05 / R.ladezeit * rate * p.e.laden; vor(true);
        if (c > 1) { ueber += 0.05; if (ueber > R.lunte * p.e.lunte * 0.55) break; }
        if (c < 0.3) continue;
        const wert = gewinn(r, p, x, Math.min(1, c)) / (w + h + 0.1 + R.atem * Math.min(1, c)); if (wert > 0 && !best || best && wert > best.wert) best = { w, h, wert };
      }
    }
    return best;
  };
  return (r, p) => {
    if (p.torkel > 0 || p.stoss > 0) { an = false; wann = r.zeit + 0.2; return false; }
    if (!an) {
      if (r.zeit < wann) return false;
      const b = plan(r, p); if (!b) { wann = r.zeit + 0.1; return false; }
      if (b.w > 0.05) { wann = r.zeit + Math.max(0.07, Math.min(b.w - 0.05, 0.25)); return false; }
      an = true; los = r.zeit + Math.max(0.15, b.h + gauss(z) * fehler); return true;
    }
    if (r.zeit >= los) { an = false; wann = r.zeit + 0.1 + Math.abs(gauss(z)) * fehler; return false; }
    return true;
  };
}
// Kind: hält ungefähr richtig lang, achtet kaum auf Kurven
function kind(z) { let an = false, bis = 0; return (r, p) => { if (r.zeit >= bis) { an = !an; bis = r.zeit + (an ? 0.5 + z() * 1.4 : 0.15 + z() * 0.7); } if (p.torkel > 0) { an = false; bis = Math.max(bis, r.zeit + 0.4); } return an; }; }
// Achtet nur auf die Mähne: drückt sofort wieder und lässt los, sobald sie voll ist. Die Strecke ist egal.
function nurMaehne(z, fehler = 0.1) { let los = null, wann = 0; return (r, p) => { if (p.torkel > 0) { los = null; wann = r.zeit + 0.2; return false; } if (r.zeit < wann) return false; if (p.laden >= R.voll && los === null) los = r.zeit + 0.12 + Math.abs(gauss(z)) * fehler; if (los !== null && r.zeit >= los) { los = null; wann = r.zeit + 0.1; return false; } return true; }; }
// Achtet nur auf die Strecke: drückt in der Kurve, lässt am Ausgang los.
function nurKurve(z, fehler = 0.12) { let an = false, wann = 0; return (r, p) => { if (r.zeit < wann) return an; const k = Math.abs(r.strecke.kr(p.s + 6)) > 0.012; if (k !== an) { if (!wann || r.zeit >= wann) { an = k; wann = r.zeit + 0.1 + Math.abs(gauss(z)) * fehler; } } if (p.torkel > 0) an = false; return an; }; }
// Folgt den Pfeilen: drückt so, dass die Mähne dort voll ist, und lässt dann los.
function pfeile(z, fehler = 0.1) { let los = null, an = false, wann = 0.2; return (r, p) => {
  if (p.torkel > 0) { an = false; los = null; wann = r.zeit + 0.3; return false; }
  if (!an) { if (r.zeit < wann || p.atem > 0) return false; let x = p.s, c = 0; while (c < 0.95) { c += 0.05 / R.ladezeit * p.e.laden * ladeRate(r.strecke.kr(x)); x += 0.05 * 56; } if (!r.strecke.pfeil(x) || !r.strecke.pfeil(x + 10)) return false; an = true; los = null; }
  if (los === null && p.laden >= R.voll) los = r.zeit + 0.1 + Math.abs(gauss(z)) * fehler; if (los !== null && r.zeit >= los) { an = false; los = null; wann = r.zeit + 0.1 + z() * 0.2; return false; } return true; }; }
module.exports = { pfeile, nurMaehne, nurKurve, zufall, gauss, nichts, dauer, tippen, takt, leser, kind, gewinn };
