// Regeln des Rennens. Kein Bild, kein Ton. Fester Schritt, damit Spiel und Prüfung dasselbe rechnen.
const TAKT = 1 / 60;
const R = {
  tempo: 60, halten: 0.93, ladezeit: 1.5, lunte: 0.38,          // Lunte: so lange flackert die volle Mähne, dann knallt es
  ladenGerade: 0.8, ladenKurve: 2.1, kurveVoll: 0.02,           // in Kurven holt das Pferd Schwung und lädt viel schneller
  schub: 125, form: 1.7, voll: 0.86, vollBonus: 1.15, pfeil: 1.3, tau: 0.95, // ab "voll" gibt es den großen Schub, auf den Pfeilen noch mehr
  atem: 1.1,                                                    // nach dem Schub ist die Mähne leer und braucht einen Moment
  griff: 72, rutsch: 0.3, bremst: 0.022,                        // darüber trägt es das Pferd nach außen und der Schub verpufft im Staub
  bande: 0.85, bandeTempo: 0.5, torkel: 1.5, torkelTempo: 0.4,
  aufholWeg: 200, hilfeTempo: 0.4, hilfeLaden: 0.8, hilfeLunte: 2, // wer weit hinten liegt, läuft und lädt leichter
  breite: 9, laenge: 24,
};
const STAFFEL = 8; // innen steht man am Start weiter hinten, sonst wäre der Innenplatz im Vorteil
const EIGEN = { laden: 1, lunte: 1, torkel: 1, tempo: 1, schub: 1, tau: 1, griff: 1, sog: 0, gerade: 1, kurve: 1, atem: 1 };
// Werte in Stufen. Dazu verteilt jeder Spieler zwei Möhren, jede hebt einen Wert um eine Stufe. MITTE ist der Durchschnitt mit Möhren, damit die Renndauer gleich bleibt
const WERTE = ['tempo', 'laden', 'schub'], JE_STUFE = { tempo: 0.017, laden: 0.055, schub: 0.055 }, MITTE = 11 / 3, MOEHREN = [0, 2];
const stufe = (p, i, moehren) => p.werte[i] + moehren.filter(m => m === i).length;
function eigenschaften(p) { const e = { ...EIGEN, ...(p.eigen || {}) }; if (p.werte) WERTE.forEach((w, i) => { e[w] *= 1 + JE_STUFE[w] * (stufe(p, i, p.moehren || MOEHREN) - MITTE); }); return e; }

function neuesRennen(strecke, pferde, runden) {
  const n = pferde.length, je = n < 5 ? n : n < 7 ? 3 : 4, spuren = je < 3 ? [-10, 10] : je < 4 ? [-15, 0, 15] : [-17, -6, 6, 17]; // nebeneinander, leicht versetzt, damit jeder sein Pferd sieht
  return {
    strecke, runden, zeit: 0, los: false, fertig: 0, ereignisse: [],
    pferde: pferde.map((p, i) => ({
      nr: i, id: p.id, e: eigenschaften(p), s: -12 - 30 * Math.floor(i / je) - STAFFEL * (je - 1 - i % je), d: n < 2 ? 0 : spuren[i % je], heim: n < 2 ? 0 : spuren[i % je], ziel: null,
      halten: false, gesperrt: false, laden: 0, schub: 0, tau: 1, atem: 0, torkel: 0, torkelGesamt: 1, stoss: 0, v: 0, weg: 0, platz: i + 1,
      statistik: { schub: 0, voll: 0, bande: 0, torkel: 0 },
    })),
  };
}
function druecke(r, i, an) {
  const p = r.pferde[i];
  if (p.ziel !== null) { p.halten = false; return; }
  if (an) { if (!p.halten && p.torkel <= 0) { p.halten = true; p.laden = 0; } }
  else if (p.halten) { p.halten = false; if (r.los) loslassen(r, p); else p.laden = 0; }
}
function ladeRate(kr) { return R.ladenGerade + (R.ladenKurve - R.ladenGerade) * Math.min(1, Math.abs(kr) / R.kurveVoll); }
function kraft(c) { return c < 0.12 ? 0 : R.schub * Math.pow(Math.min(1, c), R.form) * (c >= R.voll ? R.vollBonus : 1); }
function loslassen(r, p) {
  p.losBei = p.s; const c = p.laden, nachKurve = Math.abs(r.strecke.kr(p.s - 34)) > 0.012 && Math.abs(r.strecke.kr(p.s + 10)) < 0.012, k = kraft(c) * p.e.schub * (c >= R.voll && r.strecke.pfeil(p.s) ? R.pfeil : 1) * (nachKurve ? p.e.kurve : 1); p.laden = 0;
  if (!k) return;
  p.schub = Math.max(p.schub, 0) * 0.35 + k; p.tau = R.tau * p.e.tau; p.atem = R.atem * p.e.atem * Math.min(1, c);
  p.statistik.schub++; if (c >= R.voll) p.statistik.voll++;
  r.ereignisse.push({ art: c >= R.voll ? 'voll' : 'schub', p, c });
}
function schritt(r) {
  r.zeit += TAKT; const fertig = () => { const E = r.ereignisse; r.ereignisse = []; return E; }; // auch, was seit dem letzten Schritt beim Loslassen geschah
  if (!r.los) return fertig();
  const S = r.strecke, P = r.pferde, spitze = Math.max(...P.map(p => p.s));
  for (const p of P) {
    const e = p.e, kr = S.kr(p.s);
    const hilfe = p.hilfe = Math.min(1, Math.max(0, spitze - p.s - 30) / R.aufholWeg);
    let tempo = R.tempo * e.tempo * (Math.abs(kr) < 0.006 ? e.gerade : 1) * (1 + R.hilfeTempo * hilfe);
    if (e.sog && P.some(o => o !== p && o.s > p.s && o.s - p.s < 90)) tempo *= 1 + e.sog; // Windschatten
    if (p.torkel > 0) {
      p.torkel -= TAKT; tempo *= R.torkelTempo; p.schub = 0;
    } else if (p.halten && p.atem <= 0) {
      let rate = e.laden * (1 + R.hilfeLaden * hilfe) * (p.laden < 1 ? ladeRate(kr) : 1 / e.laden / (1 + R.hilfeLaden * hilfe));
      p.laden += TAKT / R.ladezeit * rate; tempo *= R.halten;
      if (p.laden >= 1 + R.lunte * e.lunte * (1 + R.hilfeLunte * hilfe) / R.ladezeit) {
        p.halten = false; p.laden = 0; p.torkel = p.torkelGesamt = R.torkel * e.torkel; p.schub = 0; p.statistik.torkel++;
        r.ereignisse.push({ art: 'torkel', p });
      }
    }
    if (p.atem > 0) p.atem -= TAKT;
    if (p.stoss > 0) { p.stoss -= TAKT; tempo *= R.bandeTempo; }
    p.schub *= Math.exp(-TAKT / p.tau); if (p.schub < 0.5) p.schub = 0;
    const soll = p.ziel !== null ? 34 : tempo + p.schub;
    p.v += (soll - p.v) * Math.min(1, TAKT * (soll > p.v ? 14 : 7));
    // Lenken macht das Pferd selbst: innen herum, an Langsameren vorbei
    const innen = Math.sign(kr) * Math.min(1, Math.abs(kr) * 60);
    let wunsch = innen * (S.halb - 9), eng = 0;
    for (const o of P) {
      if (o === p) continue;
      const ds = o.s - p.s, dd = p.d - o.d;
      if (ds > 0 && ds < 46 && Math.abs(dd) < 11 && p.v > o.v - 4) eng += (dd || (p.nr % 2 ? 1 : -1)) >= 0 ? 1 : -1;
    }
    if (eng) wunsch = p.d + Math.sign(eng) * 20;
    const grenze = S.halb - 6;
    wunsch = Math.max(-grenze, Math.min(grenze, wunsch));
    p.d += Math.max(-26, Math.min(26, (wunsch - p.d) * 2.2)) * TAKT;
    // Fliehkraft: zu schnell in der Kurve heißt nach außen
    const zug = p.v * p.v * Math.abs(kr) - R.griff * e.griff;
    p.rutscht = zug > 40 && p.schub > 8 && p.torkel <= 0;
    if (zug > 0 && p.torkel <= 0) { p.d -= Math.sign(kr) * zug * R.rutsch * TAKT; p.schub *= Math.exp(-TAKT * zug * R.bremst); }
    if (Math.abs(p.d) > grenze) {
      const aussen = Math.sign(p.d) === -Math.sign(kr);
      p.d = Math.sign(p.d) * grenze;
      if (aussen && zug > 25 && p.schub > 12 && p.stoss <= 0) {
        p.stoss = R.bande; p.schub *= 0.1; p.d -= Math.sign(p.d) * 3; p.statistik.bande++;
        if (p.halten) p.laden *= 0.5;
        r.ereignisse.push({ art: 'bande', p });
      }
    }
    const weg = p.v * TAKT; p.weg += weg;
    p.s += weg / Math.max(0.55, 1 - kr * p.d); // innen kürzer, außen länger
  }
  for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
    const p = P[a], o = P[b], ds = Math.abs(p.s - o.s), dd = p.d - o.d;
    if (ds < R.laenge && Math.abs(dd) < R.breite) {
      const druck = (R.breite - Math.abs(dd)) * (1 - ds / R.laenge) * 0.12 * (dd || (a % 2 ? 1 : -1) >= 0 ? Math.sign(dd || 1) : -1);
      p.d += druck; o.d -= druck;
    }
  }
  const ende = r.runden * S.L;
  for (const p of P) if (p.ziel === null && p.s >= ende) {
    p.ziel = r.zeit - (p.s - ende) / Math.max(1, p.v); p.halten = false; p.laden = 0; r.fertig++;
    r.ereignisse.push({ art: 'ziel', p });
  }
  [...P].sort((a, b) => (a.ziel ?? 1e9) - (b.ziel ?? 1e9) || b.s - a.s).forEach((p, i) => { p.platz = i + 1; });
  return fertig();
}
if (typeof module !== 'undefined') module.exports = { TAKT, R, EIGEN, WERTE, JE_STUFE, MOEHREN, neuesRennen, druecke, schritt, kraft, ladeRate };
