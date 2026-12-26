// Ablauf: Plätze und Strecke -> Tipp -> Rennen -> Siegerehrung, nach vier Rennen auf gemischten Strecken (oder dreien auf einer) der Pokal.
// Überall dieselbe Bedienung: tippen heißt weiter, halten heißt fertig. Im Rennen: halten lädt, loslassen schiebt.
const PLAETZE = 4; // so viele spielen höchstens mit, auch mit Computerpferden
const BAHNEN = STRECKEN.map(baueStrecke), HALTEN_FERTIG = 0.5;
let STRECKE = BAHNEN[0], ORT = STRECKEN[0]; // die gerade gezeigte Strecke: Verlauf und Umgebung
function setzeStrecke(nr) { if (LAND.nr === nr && ORT === STRECKEN[nr]) return; STRECKE = BAHNEN[nr]; ORT = STRECKEN[nr]; landOeffnen(nr); if (BILD.b) Z.L = landschaftZuschneiden(); }
const zufall = () => Math.random();
const LICHT = PFERDE.map(p => hex(p.leucht)), TIEF = PFERDE.map(p => hex(p.kontur));
const KONFETTI = ['#e8604c', '#f7c948', '#4fb3d9', '#7cc356', '#f08ab8', '#fff6dc', '#a878d8'].map(hex), WEISS_ = hex('#ffffff');
const Z = { modus: 'plaetze', t: 0, t0: 0, sitze: [], computer: 0, rennen: null, nr: 0, feld: [], funken: [], L: null, ruckel: 0, erstes: true, frage: 0, warte: 0, losT: 0, ende: 0, start: 0, wahl: 0, stufe: 0, runde: 1, letzte: -9, folge: [], vorrat: [] };
for (let i = 0; i < PLAETZE; i++) Z.sitze.push({ i, pferd: -1, bereit: false, unten: false, seit: 0, verbraucht: false, tipp: -1, neu: 0, x: 0, y: 0, ex: 0, ey: 0, sx: 1, sy: 1, dreh: 0, wort: '', wortZeit: 0, sprung: -9, geschafft: 0, kennt: false, moehren: [...MOEHREN], gelegt: -9, von: -1 });

const menschen = () => Z.sitze.filter(s => s.pferd >= 0);
const alleBereit = () => { const m = menschen(); return m.length > 0 && m.every(s => s.bereit); };
const pferdVon = (s) => Z.rennen && Z.rennen.pferde.find(p => p.sitz === s);
function freiesPferd(nach) { for (let i = nach + 1; i < PFERDE.length; i++) if (!Z.sitze.some(s => s.pferd === i)) return i; return -1; }

const RENNEN_JE_POKAL = () => Z.wahl ? 3 : 4, naechsteStrecke = () => Z.wahl ? Z.wahl - 1 : Z.folge[Math.max(0, Z.nr - 1) % 4]; // wahl 0: jedes Rennen woanders
function streckenZiehen(erste) { // vier Strecken für den nächsten Pokal. Erst wenn alle dran waren, kommt eine wieder
  Z.folge = erste === undefined ? [] : [erste]; while (Z.folge.length < 4) { if (!Z.vorrat.length) { Z.vorrat = STRECKEN.map((_, i) => i).filter(i => !Z.folge.includes(i)); for (let q = Z.vorrat.length - 1; q > 0; q--) { const j = Math.floor(zufall() * (q + 1)); [Z.vorrat[q], Z.vorrat[j]] = [Z.vorrat[j], Z.vorrat[q]]; } } Z.folge.push(Z.vorrat.pop()); }
}
streckenZiehen(0); // der allererste Pokal beginnt auf der Wiese
try { Z.stufe = Math.max(0, Math.min(STAERKEN.length - 1, +localStorage.getItem('maehnen-galopp-stufe') || 0)); } catch { }
const WAHL_X = (i) => (BILD.b >> 1) + Math.round((i - STRECKEN.length / 2) * 57), WAHL_Y = 16; // Streckenbilder unter dem Schriftzug
const START_Y = () => (BILD.h >> 1) - Math.max(0, Math.min(22, (BILD.h >> 1) - 245)); // Mitte der Starttafel, etwas über der Bildmitte, damit die Pferde am Start zu sehen sind
const SPRACHE_X = 196, SPRACHE_Y = -126; // Umschalter DE/EN rechts oben auf der Starttafel
const COMPUTER_Y = 121, STUFE_X = (i) => (BILD.b >> 1) - 182 + i * 82, STUFE_Y = COMPUTER_Y + 9; // Zeile mit den Computerpferden unter der Bildmitte, links darunter wie stark sie sind

// ---------- Eingabe ----------
const finger = new Map();
const KNOEPFE = [
  { id: 'nein', r: 42, wann: () => Z.frage, x: () => BILD.b / 2 + 75, y: () => BILD.h / 2 + 24, tu: () => { Z.frage = 0; } },
  { id: 'ja', r: 42, wann: () => Z.frage, x: () => BILD.b / 2 - 75, y: () => BILD.h / 2 + 24, tu: () => { Z.frage = 0; zuPlaetzen(); } },
  { id: 'ton', r: 23, wann: () => 1, x: () => (BILD.b >> 1) - 24, y: () => 24, tu: () => { tonAn(!TON.an); try { localStorage.setItem('maehnen-galopp-ton', TON.an ? '1' : '0'); } catch { } } },
  { id: 'zurueck', r: 23, wann: () => Z.modus !== 'plaetze', x: () => (BILD.b >> 1) + 24, y: () => 24, tu: () => { Z.frage = 1; alleLos(); } },
  { id: 'film', r: 23, wann: () => Z.modus === 'plaetze', x: () => (BILD.b >> 1) + 24, y: () => 24, tu: () => { Z.film = true; } },
  { id: 'sprache', r: 29, wann: () => Z.modus === 'plaetze' && !Z.frage, x: () => (BILD.b >> 1) + SPRACHE_X, y: () => START_Y() + SPRACHE_Y, tu: () => { spracheSetzen(!SPRACHE.en, true); KLANG.tipp(); } },
  { id: 'app', r: 22, rb: 125, wann: () => APP.frage && Z.modus === 'plaetze' && !Z.frage, x: () => BILD.b >> 1, y: () => APP_Y(), tu: () => { APP.los = true; KLANG.tipp(); } },
  { id: 'weniger', r: 29, wann: () => Z.modus === 'plaetze', x: () => BILD.b / 2 + 104, y: () => START_Y() + COMPUTER_Y, tu: () => { Z.computer = Math.max(0, Z.computer - 1); KLANG.tipp(); } },
  { id: 'mehr', r: 29, wann: () => Z.modus === 'plaetze', x: () => BILD.b / 2 + 190, y: () => START_Y() + COMPUTER_Y, tu: () => { Z.computer = Math.min(PLAETZE - menschen().length, Z.computer + 1); KLANG.tipp(); } },
  ...STAERKEN.map((_, i) => ({ id: 'stufe' + i, r: 20, rb: 41, wann: () => Z.modus === 'plaetze' && !Z.frage, x: () => STUFE_X(i), y: () => START_Y() + STUFE_Y, tu: () => { Z.stufe = i; KLANG.setzen(i * 2); try { localStorage.setItem('maehnen-galopp-stufe', i); } catch { } } })),
  ...[0, ...STRECKEN.keys()].map((_, i) => ({ id: 'wahl' + i, r: 33, rb: 29, wann: () => Z.modus === 'plaetze' && !Z.frage, x: () => WAHL_X(i), y: () => START_Y() + WAHL_Y, tu: () => { Z.wahl = i; setzeStrecke(naechsteStrecke()); aufstellen(); KLANG.setzen(i); } })),
];
function platzBei(x, y) { let best = null, m = ECKE.r + 45; for (const s of Z.sitze) { const d = Math.hypot(x - s.ex, y - s.ey); if (d < m) { m = d; best = s; } } return best; }
// Einstellkarte über der Ecktaste: drei Zeilen für Tempo, Laden, Schub. Ein Tipp legt die ältere der beiden Möhren dorthin
const KARTE = { b: 138, zeile: 32, kopf: 25 }, KARTE_H = KARTE.kopf + 3 * KARTE.zeile + 5, karteOffen = (s) => s.pferd >= 0 && (Z.modus === 'plaetze' || Z.modus === 'tipp');
const kartenMitte = (s) => [s.ex + s.sx * ((KARTE.b >> 1) + 5), s.ey + s.sy * (ECKE.r + 9 + (KARTE_H >> 1))];
function karteBei(x, y) { // null daneben, sonst [Platz, Zeile], Zeile -1 ist die Kopfzeile
  for (const s of Z.sitze) if (karteOffen(s)) { const [cx, cy] = kartenMitte(s), d = s.dreh ? -1 : 1, u = (x - cx) * d + KARTE.b / 2, v = (y - cy) * d + KARTE_H / 2; if (u > -5 && v > 0 && u < KARTE.b + 5 && v < KARTE_H) return [s, Math.min(2, Math.floor((v - KARTE.kopf) / KARTE.zeile))]; }
  return null;
}
function moehreLegen(s, i) { // jeder Tipp gibt der Zeile eine Möhre, die ältere aus einer anderen Zeile wandert herüber
  if (i < 0) return; const alt = s.moehren[0] !== i ? 0 : 1; s.von = s.moehren[alt]; if (s.von === i) { s.gelegt = Z.t; KLANG.tipp(); return; }
  s.moehren = [s.moehren[1 - alt], i]; s.gelegt = Z.t; s.bereit = false; s.kennt = true; KLANG.muenze(); if (Z.modus === 'plaetze') aufstellen(); else pferdVon(s).e = eigenschaften({ ...PFERDE[s.pferd], moehren: s.moehren }); }
function runter(id, x, y) {
  tonStart(); const k = KNOEPFE.find(k => k.wann() && Math.abs(x - k.x()) < (k.rb || k.r) && Math.abs(y - k.y()) < k.r); if (k) { k.tu(); return; }
  if (Z.frage) return; const q = karteBei(x, y); if (q) { moehreLegen(...q); return; } const s = platzBei(x, y); if (!s) return; finger.set(id, s); Z.finger = Math.max(Z.finger || 0, finger.size); druck(s);
}
function hoch(id) { const s = finger.get(id); if (!s) return; finger.delete(id); if (![...finger.values()].includes(s)) lass(s); }
function alleLos() { for (const id of [...finger.keys()]) hoch(id); }
function druck(s) {
  if (s.unten) return; s.unten = true; s.seit = Z.t; s.verbraucht = false;
  if (Z.modus === 'plaetze' && s.pferd < 0) {
    if (menschen().length + Z.computer >= PLAETZE) Z.computer = Math.max(0, Z.computer - 1);
    s.pferd = freiesPferd(-1); s.bereit = false; s.verbraucht = true; s.sprung = Z.t; KLANG.setzen(s.pferd); aufstellen();
  } else if (Z.modus === 'rennen') { const p = pferdVon(s); if (p) druecke(Z.rennen, p.nr, true); }
}
function lass(s) {
  s.unten = false;
  if (Z.modus === 'rennen') { const p = pferdVon(s); if (p) druecke(Z.rennen, p.nr, false); return; }
  if (s.pferd < 0 || s.verbraucht) return;
  if (Z.modus === 'plaetze') { s.bereit = false; s.pferd = freiesPferd(s.pferd); s.kennt = s.pferd >= 0; s.sprung = Z.t; s.pferd < 0 ? KLANG.tipp() : KLANG.setzen(s.pferd); aufstellen(); }
  else if (Z.modus === 'tipp') { s.bereit = false; s.tipp = Z.feld[(Z.feld.findIndex(f => f.pferd === s.tipp) + 1) % Z.feld.length].pferd; s.kennt = true; s.sprung = Z.t; KLANG.setzen(s.tipp); }
}

// ---------- Abschnitte ----------
function wechsel(modus) { Z.modus = modus; Z.t0 = Z.t; for (const s of Z.sitze) { s.bereit = false; s.kennt = false; s.wort = ''; if (s.unten) s.verbraucht = true; } for (let i = 0; i < PFERDE.length; i++) ladeTon(i, 0); }
function zuPlaetzen() { wechsel('plaetze'); Z.nr = 0; setzeStrecke(naechsteStrecke()); Z.funken = []; aufstellen(); }
// Ein Rennen aus einer Liste [{ pferd, sitz }]: Pferde stehen in dieser Reihenfolge am Start
function rennenAus(f, runden) {
  const r = neuesRennen(STRECKE, f.map(x => ({ ...PFERDE[x.pferd], moehren: x.sitz ? x.sitz.moehren : x.moehren })), runden); Z.ende = 0;
  r.pferde.forEach((p, i) => Object.assign(p, { pferd: f[i].pferd, sitz: f[i].sitz, eintrag: f[i], spur: [], vs: 0, vd: 0, dicht: 0, phase: i / 8, wind: i, huf: 0, nurVoll: false, taste: false, bx: 1, bz: 0, seite: 1, wi: 0, rechner: f[i].sitz ? null : computer(0.35 + zufall() * 0.5, zufall, STAERKEN[Z.stufe].patzer) }));
  for (const p of r.pferde) if (!p.sitz) p.e.tempo *= STAERKEN[Z.stufe].tempo; return r;
}
// Auf der Startseite: gewählte Pferde stehen am Start. Ohne Mitspieler laufen Computerpferde als Vorschau
function aufstellen() {
  const m = menschen(); Z.funken = []; Z.rennen = rennenAus(m.length ? m.map(s => ({ pferd: s.pferd, sitz: s })) : [0, 4, 6, 9].map(pferd => ({ pferd, sitz: null })), 999);
  if (!m.length) { Z.rennen.los = true; Z.rennen.pferde.forEach((p, i) => { p.s = 250 - i * 40; }); }
}
function neuerPokal() {
  const m = menschen(); if (m.length === 1 && !Z.computer) Z.computer = PLAETZE - 1; Z.computer = Math.min(Z.computer, PLAETZE - m.length);
  Z.nr = 0; Z.feld = m.map(s => ({ pferd: s.pferd, sitz: s, muenzen: 0 }));
  const rest = PFERDE.map((_, i) => i).filter(i => !m.some(s => s.pferd === i));
  for (let i = 0; i < Z.computer && rest.length; i++) Z.feld.push({ pferd: rest.splice(Math.floor(zufall() * rest.length), 1)[0], sitz: null, muenzen: 0, moehren: [Math.floor(zufall() * 3), Math.floor(zufall() * 3)] });
  zumTipp();
}
function zumTipp() {
  wechsel('tipp'); Z.nr++; setzeStrecke(naechsteStrecke()); for (const s of Z.sitze) { s.neu = 0; s.tipp = s.pferd; }
  // Startplätze: im ersten Rennen gelost, danach stehen die Führenden hinten
  const f = [...Z.feld]; for (let q = f.length - 1; q > 0; q--) { const j = Math.floor(zufall() * (q + 1)); [f[q], f[j]] = [f[j], f[q]]; }
  if (Z.nr > 1) f.sort((a, b) => a.muenzen - b.muenzen);
  Z.rennen = rennenAus(f, ORT.runden);
  Z.funken = [];
}
function losGehts() { wechsel('rennen'); Z.start = Z.erstes ? 5.4 : 3.2; Z.zaehl = 4; Z.alleDa = false; Z.ende = 0; Z.runde = 1; Z.letzte = -9; }
function zurEhrung() {
  wechsel('ehrung'); const P = Z.rennen.pferde, sieger = P.find(p => p.platz === 1); Z.liste = [...P].sort((a, b) => a.platz - b.platz); Z.erstes = false;
  for (const p of P) { const e = p.eintrag; e.gewinn = [3, 2, 1][p.platz - 1] || 0; e.richtig = !!p.sitz && p.sitz.tipp === sieger.pferd; const n = e.gewinn + (e.richtig ? 1 : 0); e.muenzen += n; if (p.sitz) p.sitz.neu = n; }
  KLANG.jubel(); for (let i = 0; i < 6; i++) KLANG.muenze(i + 7);
}
function zumPokal() { wechsel('pokal'); Z.funken = []; Z.rang = [...Z.feld].sort((a, b) => b.muenzen - a.muenzen); KLANG.ziel(1); KLANG.jubel(); streckenZiehen(); }

function fortschreiten(dt) {
  Z.t += dt; const t = Z.t - Z.t0;
  if (Z.modus !== 'rennen') for (const s of menschen()) if (s.unten && !s.verbraucht && Z.t - s.seit > HALTEN_FERTIG) { s.verbraucht = true; if (!s.bereit) { s.bereit = true; KLANG.fertig(); } }
  if (Z.modus === 'plaetze') { if (Z.rennen.los) { computerDruecken(Z.rennen, dt); for (const e of [...schritt(Z.rennen)]) ereignis(e, STUMM); laufbild(Z.rennen, dt, STUMM); } Z.warte = alleBereit() ? Z.warte + dt : 0; if (Z.warte > 0.7) { Z.warte = 0; neuerPokal(); } }
  else if (Z.modus === 'tipp') { if ((alleBereit() && t > 0.8) || t > 25) losGehts(); }
  else if (Z.modus === 'rennen') rennenSchritt(dt);
  else if (Z.modus === 'ehrung') { if ((alleBereit() && t > 2) || t > 15) Z.nr >= RENNEN_JE_POKAL() ? zumPokal() : zumTipp(); }
  else if (Z.modus === 'pokal') { if (alleBereit() && t > 2) neuerPokal(); }
  for (const f of Z.funken) { f.x += f.vx * dt; f.y += f.vy * dt; f.h += f.vh * dt; f.vh -= f.g * dt; if (f.h < 0) { f.h = 0; f.vh *= -0.4; f.vx *= 0.6; f.vy *= 0.6; } f.t -= dt; }
  if (Z.modus === 'pokal' && zufall() < 0.4) funke(BILD.b / 2 + (zufall() - 0.5) * 430, BILD.h / 2 - 30, 100, KONFETTI[Math.floor(zufall() * 7)], { v: 10, vh: 10, g: 40, t: 1.8 });
  Z.funken = Z.funken.filter(f => f.t > 0); if (Z.funken.length > 500) Z.funken.splice(0, Z.funken.length - 500);
  Z.ruckel = Math.max(0, Z.ruckel - dt * 9);
}

// ---------- Rennen ----------
// Funken, Konfetti und Staub. Ort in Bildpunkten, Geschwindigkeiten in Weltmaß
function funke(x, y, h, c, o = {}) {
  const w = zufall() * 6.283, v = (o.v || 30) * (0.4 + zufall()) * M, T = (o.t || 0.6) * (0.6 + zufall() * 0.7);
  Z.funken.push({ x, y, h, vx: Math.cos(w) * v + (o.vx || 0) * M, vy: Math.sin(w) * v * 0.7 + (o.vy || 0) * M, vh: (o.vh || 40) * (0.4 + zufall()) * M, g: (o.g ?? 120) * M, t: T, T, c, art: o.art || 'funke', gr: o.gr || 1, w: zufall() * 6 });
}
const staub = (o, dx, gr, menge = 1, v = 8) => { for (let i = 0; i < menge; i++) funke(o.x - o.rx * dx, o.y - o.rz * dx * 0.8, 1, 0, { v, vh: 9, g: 6, t: 0.5, art: 'staub', gr: gr + zufall() * 1.5 }); };
// Bildpunkt eines Pferds. y liegt auf der Bahn, f ist derselbe Punkt am Boden (für die Tiefe), oben heißt: auf der Überführung
function wo(p) { const s = p.s + p.vs, q = STRECKE.ort(s, p.d + p.vd), f = q.z * SCHRAEG * MY + BILD.oy, u = STRECKE.hub(s), oben = STRECKE.oben(s); return { x: q.x * M + BILD.ox, y: f - u, f, oben, rx: q.rx, rz: q.rz, holz: (oben && u > 26) || (!!ORT.bretter && (ORT.bretter[0].length ? ORT.bretter : [ORT.bretter]).some(B => Math.abs(q.x - B[0]) < 17 && q.z * SCHRAEG > B[1] + 5 && q.z * SCHRAEG < B[2] - 5)) }; }
function verdeckt(o) { if (!BILD.deck || o.oben) return false; const x = Math.round(o.x), y = Math.round(o.y - 12); if (x < 0 || y < 0 || x >= BILD.b || y >= BILD.h) return false; const p = y * BILD.b + x; return !!BILD.deck[p] && BILD.tiefe[p] > o.f; } // läuft gerade unter der Überführung
function wort(s, w, dauer = 1.1) { if (s) { s.wort = w; s.wortZeit = Z.t + dauer; } }
const STUMM = Object.fromEntries(Object.keys(KLANG).map(k => [k, () => { }]));
function ereignis(e, KLANG) {
  const p = e.p, s = p.sitz, o = wo(p), c = LICHT[p.pferd];
  if (e.art === 'voll' || e.art === 'schub') {
    const voll = e.art === 'voll', n = voll ? 26 : 4 + e.c * 8; p.nurVoll = voll;
    for (let i = 0; i < n; i++) funke(o.x - o.rx * 21, o.y - o.rz * 17, 5, i % 3 ? c : WEISS_, { vx: -o.rx * 60 * e.c, vy: -o.rz * 45 * e.c, v: 34, vh: 46, t: 0.5, art: 'licht' }); staub(o, 26, voll ? 5 : 3, voll ? 9 : 3, 18);
    voll ? KLANG.voll(p.pferd) : KLANG.schub(e.c); if (!s) return;
    if (voll && STRECKE.pfeil(p.losBei)) { s.geschafft++; wort(s, 'SUPER!', 0.8); } else if (Z.erstes && e.c < 0.6) wort(s, 'LÄNGER!', 0.9);
  } else if (e.art === 'torkel') {
    for (let i = 0; i < 46; i++) funke(o.x, o.y, 22, KONFETTI[i % 7], { v: 46, vh: 75, t: 1.3, art: 'konfetti', gr: i % 3 ? 2 : 3 });
    KLANG.torkel(); Z.ruckel = 1; wort(s, 'ZU LANG!', 1.4);
  } else if (e.art === 'bande') {
    for (let i = 0; i < 22; i++) funke(o.x, o.y, 10, hex(i % 2 ? '#f5d374' : '#c08a35'), { v: 44, vh: 60, t: 0.9, art: 'konfetti', gr: 2 }); staub(o, 0, 4, 5, 22);
    KLANG.bande(); Z.ruckel = 1.4; wort(s, [20, 40, 60, 80].some(w => STRECKE.pfeil(p.losBei - w)) ? 'ZU SPÄT!' : 'ZU FRÜH!', 1.2);
  } else if (e.art === 'ziel') {
    for (let i = 0; i < 40; i++) funke(o.x, o.y, 28, i % 2 ? c : KONFETTI[i % 7], { v: 40, vh: 80, t: 1.4, art: 'konfetti', gr: 2 });
    KLANG.ziel(Z.rennen.fertig); if (!Z.ende) { Z.ende = Z.t + 7; KLANG.jubel(); }
  }
}
// Im allerersten Rennen sagt jeder Platz kurz, was gerade dran ist: so halten, dass die Mähne auf den Pfeilen voll ist
function vollAufPfeilen(p) { let x = p.s + 14, c = 0; while (c < 0.9) { c += 0.05 / R.ladezeit * p.e.laden * (1 + R.hilfeLaden * p.hilfe) * ladeRate(STRECKE.kr(x)); x += 0.05 * R.tempo * R.halten * (1 + R.hilfeTempo * p.hilfe); } return STRECKE.pfeil(x) && STRECKE.pfeil(x + 14); }
function lehre(p) {
  const s = p.sitz; if (!Z.erstes || p.ziel !== null || (s.wort && Z.t < s.wortZeit && s.wort !== 'HALTEN!' && s.wort !== 'LOSLASSEN!')) return;
  if (p.halten && p.laden >= R.voll && s.geschafft < 2 && (STRECKE.pfeil(p.s) || p.laden > 1.1)) wort(s, 'LOSLASSEN!', 0.2);
  else if (!p.halten && p.torkel <= 0 && p.atem <= 0 && s.geschafft < 2 && vollAufPfeilen(p)) wort(s, 'HALTEN!', 0.2);
}
function computerDruecken(r, dt) { for (const p of r.pferde) if (p.rechner) { const an = p.rechner(r, p, dt); if (an !== p.taste) { p.taste = an; druecke(r, p.nr, an); } } }
function rennenSchritt(dt) {
  const r = Z.rennen;
  if (!r.los) {
    Z.start -= dt; const n = Math.ceil(Z.start); if (n !== Z.zaehl && n <= 3) { Z.zaehl = n; if (n > 0) KLANG.zaehl(); }
    if (Z.start <= 0) { r.los = true; Z.losT = Z.t; KLANG.los(); KLANG.jubel(); for (const p of r.pferde) if (p.sitz && p.sitz.unten) { p.halten = false; druecke(r, p.nr, true); } }
  } else computerDruecken(r, dt);
  for (const e of [...schritt(r)]) ereignis(e, KLANG);
  const runde = Math.min(r.runden, Math.max(1, Math.floor(Math.max(...r.pferde.map(p => p.s)) / STRECKE.L) + 1));
  if (runde !== Z.runde) { Z.runde = runde; if (runde === r.runden) { KLANG.runde(); Z.letzte = Z.t; } }
  laufbild(r, dt, KLANG);
  if (r.fertig === r.pferde.length && !Z.alleDa) { Z.alleDa = true; Z.ende = Math.min(Z.ende, Z.t + 1.6); }
  if (Z.ende && Z.t > Z.ende) zurEhrung();
}
// Genau von vorn oder hinten ist ein Pferd kaum zu erkennen. Deshalb zeigt es sich dort immer schräg und schwingt in Kurven herum
function blick(p, o, dt) {
  if (Math.abs(o.rx) > 0.2) p.seite = Math.sign(o.rx); const e = Math.asin(Math.min(1, Math.abs(o.rz))) * 0.64, q = Math.min(1, dt * 8), x = p.bx + (p.seite * Math.cos(e) - p.bx) * q, z = p.bz + (Math.sign(o.rz) * Math.sin(e) - p.bz) * q, l = Math.sqrt(x * x + z * z) || 1;
  p.bx = x / l; p.bz = z / l; const g = Math.atan2(p.bz * SCHRAEG, Math.abs(p.bx)) / (Math.PI / 12); if (Math.abs(g - p.wi) > 0.62) p.wi = Math.max(-6, Math.min(6, Math.round(g))); // Blickrichtung in Stufen von 15 Grad, mit etwas Trägheit gegen Flackern
}
// Gleichauf liegende Pferde rücken im Bild auseinander: zur Seite und das vordere nach vorn. Die Regeln merken davon nichts, die Reihenfolge bleibt
function entzerren(r, dt) {
  const P = r.pferde, zur = 1 - Math.min(1, dt * 2.5), T = P.map(p => p.vs * zur), D = P.map(p => p.vd * zur), rand = STRECKE.halb - 8, steil = P.map(p => STRECKE.ort(p.s, 0).rz ** 2);
  for (let q = 0; q < 10; q++) for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
    const p = P[a], o = P[b], ds = p.s - o.s, dd = p.d - o.d; if (Math.abs(ds) > 70) continue;
    const vq = Math.abs(dd) > 6 ? Math.sign(dd) : Math.sign(p.vd - o.vd) || Math.sign(p.heim - o.heim) || 1, nah = Math.max(0, 1 - Math.abs(ds + T[a] - T[b]) / 46), eng = 13 * Math.min(1, nah * 2) - vq * (dd + D[a] - D[b]);
    if (eng > 0) { D[a] += vq * eng * 0.25; D[b] -= vq * eng * 0.25; }
    for (const [k, w] of [[a, p], [b, o]]) D[k] = Math.max(-rand, Math.min(rand, w.d + D[k])) - w.d;
    const seit = Math.min(1, Math.abs(dd + D[a] - D[b]) / 24), noetig = 31 + 6 * steil[a] - 18 * seit, vz = Math.abs(ds) > 3 ? Math.sign(ds) : Math.sign(p.vs - o.vs) || 1, fehlt = noetig - vz * (ds + T[a] - T[b]);
    if (fehlt > 0) { T[a] += vz * fehlt * 0.45; T[b] -= vz * fehlt * 0.45; }
  }
  const f = Math.min(1, dt * 7); P.forEach((p, i) => { const m = 26 + 20 * steil[i]; p.vs += (Math.max(-m, Math.min(m, T[i])) - p.vs) * f; p.vd += (D[i] - p.vd) * f; });
  const O = P.map(wo); P.forEach((p, i) => { const eng = O.some((o, j) => j !== i && Math.hypot(o.x - O[i].x, (o.y - O[i].y) * 1.3) < 60); p.dicht += ((eng ? 1 : 0) - p.dicht) * Math.min(1, dt * 5); });
}
function laufbild(r, dt, KLANG) { // Beine, Haar, Spur, Staub
  let tritte = 0; entzerren(r, dt);
  for (const p of r.pferde) {
    const o = wo(p), v = p.v, holz = o.holz, weg = verdeckt(o); p.phase = (p.phase + v * dt / (20 + v * 0.16)) % 1; p.wind += dt * (0.5 + v / 90);
    const sx = o.x - o.rx * 19, sy = o.y - o.rz * 16; if (!p.spur.length || Math.hypot(sx - p.spur[0].x, sy - p.spur[0].y) > 4) { p.spur.unshift({ x: sx, y: sy, f: o.f, o: o.oben, nx: -o.rz, ny: o.rx * 0.8, k: Math.min(1, p.schub / 70), n: p.schritte = (p.schritte || 0) + 1 }); if (p.spur.length > 32) p.spur.pop(); }
    blick(p, o, dt); p.huf -= v * dt;
    if (r.los && p.huf < 0) { p.huf = 19; if (tritte++ < 2) KLANG.huf(p.sitz ? 0.05 : 0.025, holz); if (!holz && !weg) staub(o, 26, p.rutscht ? 4 : v > 90 ? 3.6 : 2.2, p.rutscht ? 3 : v > 90 ? 2 : 1, p.rutscht ? 22 : 7); }
    if (!weg && p.schub > 30 && PFERDE[p.pferd].wolke && zufall() < 0.4) funke(o.x - o.rx * 31, o.y - o.rz * 25, 4 + zufall() * 8, 0, { v: 7, vh: 10, g: 0, t: 0.75, art: 'wolke', gr: 3 + zufall() * 3 * Math.min(1, p.schub / 80) }); // Fluff zieht Wolken hinter sich her
    if (!weg && p.schub > 40 && zufall() < 0.5) funke(o.x - o.rx * 21, o.y - o.rz * 17, 8, zufall() < 0.4 ? WEISS_ : LICHT[p.pferd], { v: 14, vh: 26, t: 0.45, art: 'licht' });
    if (p.sitz) { ladeTon(p.pferd, p.halten && p.laden > 0.02 ? p.laden : 0); if (r.los) lehre(p); }
  }
}
