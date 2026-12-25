// Alle Spielklänge entstehen im Gerät, die Musik liegt fertig bei. Ein gemeinsamer Begrenzer hält die Lautstärke zusammen.
const TON = { an: true, ctx: null, stimm: 1 }, LAUT = 2.2; // gemessen mit proben/ton.cjs: laut genug für Tablet-Lautsprecher, ohne zu übersteuern
function tonStart() {
  if (TON.ctx) { if (TON.ctx.state === 'suspended') TON.ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (A) tonBau(new A());
}
function tonBau(c) {
  TON.ctx = c; const d = c.createDynamicsCompressor(); d.threshold.value = -14; d.ratio.value = 10; d.attack.value = 0.002; d.connect(c.destination); TON.begrenzer = d;
  TON.haupt = c.createGain(); TON.haupt.gain.value = TON.an ? LAUT : 0; TON.haupt.connect(d);
  TON.musik = c.createGain(); TON.musik.gain.value = 0.32; TON.musik.connect(TON.haupt);
  const n = c.createBuffer(1, c.sampleRate, c.sampleRate), w = n.getChannelData(0); let z = 1;
  for (let i = 0; i < w.length; i++) { z = (z * 16807) % 2147483647; w[i] = z / 1073741824 - 1; }
  TON.rausch = n; TON.lade = {};
}
function tonAn(an) { TON.an = an; if (TON.ctx) TON.haupt.gain.setTargetAtTime(an ? LAUT : 0, TON.ctx.currentTime, 0.03); }
function klang(f, dauer, o = {}) { // f: Hz oder [von, bis]
  const c = TON.ctx; if (!c) return;
  const t = c.currentTime + (o.nach || 0), g = c.createGain(), s = c.createOscillator(), v = o.laut ?? 0.12;
  s.type = o.art || 'triangle'; const [a, b] = (Array.isArray(f) ? f : [f, f]).map(w => w * TON.stimm);
  s.frequency.setValueAtTime(a, t); if (b !== a) s.frequency.exponentialRampToValueAtTime(b, t + dauer);
  if (o.wackel) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.wackel; lg.gain.value = a * 0.12; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + dauer); }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.ein || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(g); g.connect(o.ziel || TON.haupt); s.start(t); s.stop(t + dauer + 0.02);
}
function rauschen(von, bis, dauer, o = {}) {
  const c = TON.ctx; if (!c) return;
  const t = c.currentTime + (o.nach || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = TON.rausch; s.loop = true; f.type = o.art || 'bandpass'; f.Q.value = o.q ?? 1;
  f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.laut ?? 0.15, t + (o.ein || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(TON.haupt); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.02);
}
const LEITER = [392, 440, 494, 523, 587, 659, 740, 784, 880, 988];
const KLANG = {
  tipp: () => klang(660, 0.07, { laut: 0.09 }),
  fertig: () => { klang(659, 0.1, { laut: 0.1 }); klang(988, 0.16, { laut: 0.1, nach: 0.08 }); },
  setzen: (i) => { const f = LEITER[i % LEITER.length]; klang(f, 0.18, { laut: 0.12 }); klang(f * 2, 0.12, { laut: 0.04, nach: 0.04 }); },
  zaehl: () => klang(440, 0.16, { laut: 0.1, art: 'square' }),
  los: () => { klang(880, 0.45, { laut: 0.1, art: 'square' }); rauschen(900, 2600, 0.5, { laut: 0.1 }); },
  huf: (laut, holz) => holz ? klang([310, 190], 0.05, { laut: laut * 1.3, art: 'square' }) : rauschen(260, 120, 0.055, { laut: laut * 2.4, art: 'lowpass' }),
  schub: (c) => rauschen(500, 1500 + 900 * c, 0.3 + 0.2 * c, { laut: 0.07 + 0.05 * c }),
  voll: (i) => { const f = LEITER[i % LEITER.length]; rauschen(500, 3600, 0.6, { laut: 0.15 }); [1, 1.25, 1.5, 2].forEach((m, k) => klang(f * m, k === 3 ? 0.3 : 0.12, { laut: 0.1, nach: k * 0.06 })); },
  torkel: () => { rauschen(1800, 300, 0.18, { laut: 0.22 }); klang([620, 150], 0.6, { laut: 0.13, wackel: 13 }); },
  bande: () => { rauschen(420, 130, 0.22, { laut: 0.3, art: 'lowpass' }); klang([190, 80], 0.18, { laut: 0.16 }); },
  runde: () => { for (let i = 0; i < 5; i++) klang(1320, 0.14, { laut: 0.08, nach: i * 0.11 }); },
  ziel: (platz) => { klang([784, 659, 587, 494][Math.min(3, platz - 1)], 0.3, { laut: 0.13 }); if (platz === 1) { klang(988, 0.3, { laut: 0.12, nach: 0.12 }); klang(1175, 0.55, { laut: 0.13, nach: 0.24 }); } },
  jubel: () => {
    for (let i = 0; i < 9; i++) rauschen(700 + Math.random() * 700, 900 + Math.random() * 900, 0.35 + Math.random() * 0.5, { laut: 0.045, q: 3, ein: 0.08, nach: i * 0.09 });
    for (let i = 0; i < 5; i++) klang([500 + i * 90, 760 + i * 80], 0.18, { laut: 0.035, nach: 0.1 + i * 0.13, wackel: 9 });
  },
  muenze: (n = 0) => { klang(988, 0.07, { laut: 0.09, nach: n * 0.13 }); klang(1319, 0.22, { laut: 0.09, nach: n * 0.13 + 0.07 }); },
};
// Heller werdender Schimmer, solange die Taste gehalten wird
function ladeTon(i, c) {
  const x = TON.ctx; if (!x) return; let l = TON.lade[i];
  if (c <= 0) { if (l) { l.g.gain.setTargetAtTime(0, x.currentTime, 0.03); l.s.stop(x.currentTime + 0.25); delete TON.lade[i]; } return; }
  if (!l) { const s = x.createOscillator(), g = x.createGain(); s.type = 'sine'; g.gain.value = 0; s.connect(g); g.connect(TON.haupt); s.start(); l = TON.lade[i] = { s, g }; }
  const zittern = c >= 1 ? 1 + 0.06 * Math.sign(Math.sin(x.currentTime * 70)) : 1;
  l.s.frequency.setTargetAtTime(TON.stimm * LEITER[i % LEITER.length] * (0.75 + Math.min(1, c) * 0.75) * zittern, x.currentTime, 0.02);
  l.g.gain.setTargetAtTime(0.018 + 0.045 * Math.min(1, c), x.currentTime, 0.04);
}
// Musik: neun fertige Stücke aus musik/lied.py. Jedes läuft als Kreis, die letzte Runde spielt schneller und einen Ton höher
const STUECK = { wiese: 0, herbst: 3, acht: -2, schnee: -5, kirsche: 2, strand: 5, wueste: -3, ruhe: 0, fest: 3 }, STRECKENLIED = ['wiese', 'herbst', 'acht', 'schnee', 'kirsche', 'strand', 'wueste']; // Halbtöne über G, die Spielklänge stimmen sich darauf ein
const MUSIK = { roh: {}, da: {}, name: null, quelle: null, regler: null, eilig: false };
function liedHolen(name) {
  if (name in MUSIK.da) return; MUSIK.da[name] = null; let b = MUSIK.roh[name];
  if (!b) { const t = document.getElementById('daten-musik-' + name), s = atob(t.textContent.trim()); b = MUSIK.roh[name] = new Uint8Array(s.length); t.remove(); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); }
  TON.ctx.decodeAudioData(b.slice().buffer, (a) => { if (name in MUSIK.da) MUSIK.da[name] = a; }, () => { });
}
function musik(name, eilig, strecke) { // jeden Frame: gewünschtes Stück oder null für Stille, strecke: Nummer der aktuellen Strecke
  const c = TON.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, M = MUSIK;
  const brauche = ['ruhe', 'fest', STRECKENLIED[strecke]]; for (const n in M.da) if (!brauche.includes(n) && n !== M.name) delete M.da[n]; // entpackte Stücke sind groß, nur drei bleiben im Speicher
  const fehlt = [name, ...brauche].find(n => n && !(n in M.da)); if (fehlt && !Object.values(M.da).includes(null)) liedHolen(fehlt);
  if (name !== M.name && !(name && !M.da[name])) {
    if (M.quelle) { M.regler.gain.cancelScheduledValues(t); M.regler.gain.setTargetAtTime(0, t, name ? 0.1 : 0.25); M.quelle.stop(t + 1.5); M.quelle = null; }
    M.name = name; M.eilig = false;
    if (name) {
      const q = M.quelle = c.createBufferSource(), g = M.regler = c.createGain(), d = LIED[name], rennt = STRECKENLIED.includes(name); q.buffer = M.da[name]; q.loop = true; q.loopStart = d.start; q.loopEnd = d.start + d.dauer;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rennt ? 0.75 : 1, t + (rennt ? 0.02 : 0.5)); q.connect(g); g.connect(TON.musik); q.start(t, d.start * 2); TON.stimm = 2 ** (STUECK[name] / 12);
    }
  }
  if (M.quelle && !!eilig !== M.eilig) { M.eilig = !!eilig; const r = eilig ? 2 ** (2 / 12) : 1; M.quelle.playbackRate.setTargetAtTime(r, t, 0.12); TON.stimm = r * 2 ** (STUECK[M.name] / 12); }
}
