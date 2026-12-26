// Fertige Bilder: Pferde (grafik/pferdebogen.cjs) und Landschaft (grafik/landschaft.cjs), beide im Raster der Vorlage T3.
const hex = (s) => { const n = parseInt(s.slice(1), 16); return 255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; };
const LAND = { b: 1280, h: 800, ox: 160, oy: 116, px: null, tiefe: null, wellen: null, nr: -1, roh: [] };
const PF = { roh: null, ab: null }, JE = 677, FL = { haar: 7, kHaar: 29, iHaar: 31 }; // je Pferd: 650 Laufbilder (5 Zustände, 13 Blickrichtungen, 10 Schritte), 13 Torkeln, 6 Stand, 6 Ehrung, 1 Kopf, 1 großer Kopf
async function entpacken(id) {
  const t = document.getElementById(id), s = atob(t.textContent.trim()), b = new Uint8Array(s.length); t.remove(); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
}
const KOPF = { roh: null }; // Kopfbilder in mehreren Größen, siehe grafik/koepfe.cjs
function kopfBild(i, r) { for (let o = 0; o < KOPF.roh.length;) { const n = 2 * KOPF.roh[o] + 1; if (KOPF.roh[o] === r) return { n, px: KOPF.roh.subarray(o + 1 + i * n * n, o + 1 + (i + 1) * n * n) }; o += 1 + PFERDE.length * n * n; } }
async function bilderLaden() {
  const [p, k, ...l] = await Promise.all([entpacken('daten-pferde'), entpacken('daten-koepfe'), ...STRECKEN.map((_, i) => entpacken('daten-landschaft-' + i))]); LAND.roh = l; KOPF.roh = new Int32Array(k);
  PF.roh = new Uint8Array(p); const ges = PFERDE.length * JE; PF.ab = new Uint32Array(ges); for (let i = 0, o = 0; i < ges; i++) { PF.ab[i] = o; o += 6 + PF.roh[o] * PF.roh[o + 1]; }
  landOeffnen(0);
}
function landOeffnen(nr) { // eine Landschaft auspacken: Farben, Tiefe für Zäune und Bäume, Glitzerpunkte, Überführung
  if (LAND.nr === nr) return; const l = LAND.roh[nr], N = LAND.b * LAND.h, v = new DataView(l), n = v.getUint32(0, true), k = v.getUint32(4, true), pal = new Int32Array(l.slice(8, 1032)), idx = new Uint8Array(l, 1032, N), t = new Uint8Array(l, 1032 + N, 2 * N), W = 1032 + 3 * N, D = W + 4 * n;
  LAND.nr = nr; LAND.px ||= new Int32Array(N); LAND.tiefe ||= new Uint16Array(N); for (let i = 0; i < N; i++) { LAND.px[i] = pal[idx[i]]; LAND.tiefe[i] = t[i] | t[i + N] << 8; }
  LAND.wellen = new Uint32Array(l.slice(W, D)); LAND.deck = new Uint32Array(l.slice(D, D + 4 * k)); LAND.oben = new Uint16Array(l.slice(D + 4 * k, D + 6 * k));
}
// Den sichtbaren Teil der Landschaft ausschneiden
function landschaftZuschneiden() {
  const { b, h } = BILD, dx = LAND.ox - BILD.ox, dy = LAND.oy - BILD.oy; BILD.grund = new Int32Array(b * h); BILD.tiefe = new Uint16Array(b * h); BILD.dunkel = new Uint8Array(b * h); BILD.takt = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const u = Math.max(0, Math.min(LAND.b - 1, x + dx)), v = Math.max(0, Math.min(LAND.h - 1, y + dy)), q = v * LAND.b + u, t = LAND.tiefe[q], p = y * b + x; BILD.grund[p] = LAND.px[q]; BILD.tiefe[p] = t ? Math.max(1, t - dy) : 0; }
  BILD.oben = BILD.tiefe; BILD.deck = null; if (LAND.deck.length) { BILD.oben = BILD.tiefe.slice(); BILD.deck = new Uint8Array(b * h); LAND.deck.forEach((q, i) => { const x = q % LAND.b - dx, y = (q / LAND.b | 0) - dy; if (x < 0 || y < 0 || x >= b || y >= h) return; BILD.deck[y * b + x] = 1; BILD.oben[y * b + x] = LAND.oben[i] ? Math.max(1, LAND.oben[i] - dy) : 0; }); } // oben: Tiefe für Pferde auf der Überführung
  const wellen = [], fall = [], F = ORT.fall || [0, 0, 0, 0]; for (const q of LAND.wellen) { const x = q % LAND.b - dx, y = (q / LAND.b | 0) - dy; if (x < 1 || y < 1 || x >= b - 1 || y >= h - 1) continue; const X = (x - BILD.ox) / M, Y = (y - BILD.oy) / MY; (X > F[0] && X < F[1] && Y > F[2] && Y < F[3] ? fall : wellen).push(y * b + x); }
  return { wellen, fall, zuschauer: zuschauerAufstellen() };
}
// ---------- Farbtafeln je Pferd: normal, leuchtend, weiß ----------
const TAFEL = [];
function tafelnBauen() {
  const m = (a, b, t) => mischwert(a, b, t), W = hex('#ffffff');
  PFERDE.forEach((P, i) => { const n = Int32Array.from(PFERDEFARBEN[i]), L = hex(P.leucht), glut = (r, w, c) => { const t = n.slice(); for (let k = 0; k < 6; k++) t[FL.haar + k] = m(m(n[FL.haar + Math.min(5, k + r)], L, 0.35), W, w); t[FL.kHaar] = m(L, W, w * 0.8); t[FL.iHaar] = m(n[FL.haar + 1], L, 0.5); for (let k = 1; k <= 6; k++) t[k] = m(n[k], L, c); return t; };
    TAFEL.push([n, glut(1, 0.05, 0.03), glut(2, 0.18, 0.05), glut(2, 0.36, 0.08)]); if (P.wolke) TAFEL[i].forEach(t => { t[FL.kHaar] = hex('#464166'); }); }); // helle Wolke braucht im Schnee eine dunkle Kante
}
// ---------- Pferd einsetzen ----------
// nr: Bildnummer, x/y: Bodenpunkt, fuss: Tiefe für Zäune davor (0 = nie verdeckt)
let EBENE = null; // Tiefenbild, gegen das gerade gemalt wird: unten oder auf der Überführung
function pferdEinsetzen(nr, spiegel, x, y, T, fuss = 0) {
  const R = PF.roh, o = PF.ab[nr], w = R[o], hh = R[o + 1], ox = R[o + 2] - 128, oy = R[o + 3] - 160, { b, h, px } = BILD, tiefe = EBENE || BILD.tiefe; x = Math.round(x); y = Math.round(y);
  const links = spiegel ? x - ox - w : x + ox, oben = y + oy; let q = o + 6;
  for (let j = 0; j < hh; j++, q += w) {
    const Y = oben + j; if (Y < 0 || Y >= h) continue; const z = Y * b;
    for (let i = 0; i < w; i++) { const c = R[q + i]; if (!c) continue; const X = spiegel ? links + w - 1 - i : links + i; if (X < 0 || X >= b || (fuss && tiefe[z + X] > fuss)) continue; px[z + X] = T[c]; }
  }
}
function pferdUmriss(nr, spiegel, x, y, c, fuss) { // dunkle Kante rings um das Tier, damit es sich von Sand, Zaun und Nachbarn abhebt
  const R = PF.roh, o = PF.ab[nr], w = R[o], hh = R[o + 1], ox = R[o + 2] - 128, oy = R[o + 3] - 160, { b, h, px } = BILD, tiefe = EBENE || BILD.tiefe; x = Math.round(x); y = Math.round(y);
  const links = spiegel ? x - ox - w : x + ox, oben = y + oy; let q = o + 6;
  for (let j = 0; j < hh; j++, q += w) for (let i = 0; i < w; i++) { if (!R[q + i]) continue; const X = spiegel ? links + w - 1 - i : links + i, Y = oben + j;
    if (i && i < w - 1 && j && j < hh - 1 && R[q + i - 1] && R[q + i + 1] && R[q + i - w] && R[q + i + w]) continue; // nur am Rand
    for (let k = 0; k < 4; k++) { const u = X + (k === 0 ? -1 : k === 1 ? 1 : 0), v = Y + (k === 2 ? -1 : k === 3 ? 1 : 0); if (u < 0 || v < 0 || u >= b || v >= h) continue; const p = v * b + u; if (tiefe[p] <= fuss) px[p] = c; } }
}
const SAND_DUNKEL = hex('#977660');
function flugSchatten(x, y, hoch, fuss) { // wer fliegt, wirft einen runden Schatten genau unter sich: Der Abstand zum Körper zeigt die Höhe
  const { b, h, px, dunkel, takt } = BILD, rx = 17, ry = 7; x = Math.round(x); y = Math.round(y) + 1;
  for (let j = -ry; j <= ry; j++) { const w = Math.floor(rx * Math.sqrt(1 - j * j / (ry * ry + 1))); for (let i = -w; i <= w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= b || Y >= h) continue; const p = Y * b + X; if (dunkel[p] === takt || EBENE[p] > fuss) continue; dunkel[p] = takt; px[p] = mischwert(px[p], SCHATTEN_TIEF, 0.62); } }
}
const SCHATTEN_TIEF = hex('#5b4038');
function pferdSchatten(nr, spiegel, x, y, hoch = 0, fuss = y) { // der Umriss fällt nach rechts unten, wie in T3. Überlappende Schatten werden nicht dunkler
  const R = PF.roh, o = PF.ab[nr], w = R[o], hh = R[o + 1], ox = R[o + 2] - 128, oy = R[o + 3] - 160, { b, h, px, dunkel, takt } = BILD, c = SAND_DUNKEL; x = Math.round(x + hoch * 0.6); y = Math.round(y + hoch * 0.25);
  const links = spiegel ? x - ox - w : x + ox; let q = o + 6;
  for (let j = 0; j < hh; j++, q += w) { const u = Math.max(-4, -(oy + j)), Y = y + Math.round(u * 0.3), v = Math.round(u * 0.62); if (Y < 0 || Y >= h) continue; const z = Y * b;
    for (let i = 0; i < w; i++) { if (!R[q + i]) continue; const X = (spiegel ? links + w - 1 - i : links + i) + v; if (X < 0 || X >= b) continue; const p = z + X; if (dunkel[p] === takt || EBENE[p] > fuss) continue; dunkel[p] = takt; px[p] = mischwert(px[p], c, 0.62); } }
}
function kopfStelle(nr) { const o = PF.ab[nr]; return [PF.roh[o + 4] - 128, PF.roh[o + 5] - 160]; }
// ---------- Zuschauer: kleine Menschen wie in T3 ----------
const MENSCH = {
  vornHoch: ['.sk.........ks..', '.ss.........ss..', '.kt..khhhk..tk..', '.kt.khhhhhk.tk..', '.kttkhfffhkttk..', '..tthfeffehtt...', '...tkfffffktk...', '...kttfffttTk...', '....ktttttTk....'],
  vornRuhe: ['................', '................', '.....khhhk......', '....khhhhhk.....', '....khfffhk.....', '....hfeffeh.....', '....kfffffk.....', '...ktttfttTk....', '..kttttttttTk...'],
  hintenHoch: ['.sk.........ks..', '.ss.........ss..', '.kt..khhhk..tk..', '.kt.khhhhhk.tk..', '.kttkhhhhhkttk..', '..tthhhhhHhtt...', '...tkhhhHHktk...', '...kttsssttTk...', '....ktttttTk....'],
  hintenRuhe: ['................', '................', '.....khhhk......', '....khhhhhk.....', '....khhhhhk.....', '....hhhhhHh.....', '....khhhHHk.....', '...ktttsttTk....', '..kttttttttTk...'],
  leibHoch: ['....ktttttTk....', '....ktttttTk....', '....ktttttTk....'], leibRuhe: ['..stkttttTkTs...', '..kskttttTksk...', '....ktttttTk....'],
  beine: ['....kppkpPk.....', '....kpk.kPk.....', '....kpk.kPk.....', '....kpk.kPk.....', '....bbk.kbb.....'], rock: ['....kpppppPk....', '...kpppppPPk....', '....ks..sk......', '....ks..sk......', '....bb..bb......'],
};
const HAUT = [['#f3c79a', '#5b3a28'], ['#e0a673', '#4e3022'], ['#b97a4d', '#3c2418'], ['#8a5636', '#2a1a14']], HAARE = ['#6b4327', '#3d2a22', '#c98d45', '#a4572c', '#8d8a8a', '#e3c36f'], HEMD = [['#c05a52', '#934248'], ['#4f7fae', '#3a5d88'], ['#d9a748', '#ab7a34'], ['#5f9d8f', '#44756e'], ['#b77a9a', '#8b5877'], ['#6f9a4c', '#4d7238'], ['#e8e0d0', '#b9ad9c'], ['#d67f45', '#a65a32']], HOSE = [['#4d6a86', '#374d66'], ['#6b5342', '#4c3a30'], ['#4f5a5a', '#394343'], ['#8a6a8e', '#664c6b']];
const STOFF = new Map(); // fertige Stempel
function menschStempel(z, hoch) {
  const k = z.art + (hoch ? 'H' : 'R'); if (STOFF.has(k)) return STOFF.get(k); const [a, haut, haar, hemd, hose, rock] = z.art.split('-').map(Number), F = { k: '#3a2622', s: HAUT[haut][0], f: HAUT[haut][0], e: HAUT[haut][1], h: HAARE[haar], H: HAUT[2][1], t: HEMD[hemd][0], T: HEMD[hemd][1], p: HOSE[hose][0], P: HOSE[hose][1], b: '#4a3029' };
  const Z_ = [...MENSCH[(a ? 'hinten' : 'vorn') + (hoch ? 'Hoch' : 'Ruhe')], ...MENSCH[hoch ? 'leibHoch' : 'leibRuhe'], ...MENSCH[rock ? 'rock' : 'beine']], L = []; Z_.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') L.push(i - 7, j - Z_.length + 1, hex(F[c])); })); const S = Int32Array.from(L); STOFF.set(k, S); return S;
}
const zahlAus = (x, y) => { let q = (x * 374761393 + y * 668265263) | 0; q = Math.imul(q ^ q >>> 13, 1274126177); return ((q ^ q >>> 16) >>> 0) / 4294967296; };
function zuschauerAufstellen() { // Weltmaß. Oben und im Innenfeld sieht man Gesichter, unten Rücken
  const L = [], reihe = (x0, y0, x1, y1, n, hinten) => { for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) : 0, r = (k) => zahlAus(x0 * 7 + i * 13 + k, y0 * 3 + k * 5), wahl = (l, k) => Math.floor(r(k) * l.length); L.push({ x: Math.round((x0 + (x1 - x0) * q + (r(1) - 0.5) * 4) * M), y: Math.round((y0 + (y1 - y0) * q + (r(2) - 0.5) * 3) * MY), art: [hinten ? 1 : 0, wahl(HAUT, 3), wahl(HAARE, 4), wahl(HEMD, 5), wahl(HOSE, 6), r(7) > 0.7 ? 1 : 0].join('-'), t: r(8) * 6.3, fahne: r(9) > 0.66 ? hex(PFERDE[Math.floor(r(10) * PFERDE.length)].leucht) : 0 }); } };
  for (const q of ORT.zuschauer) reihe(...q);
  return L.sort((a, b) => a.y - b.y);
}
const TAUBE = { f: { a: '#a9b8d8', b: '#e6eefb', c: '#ff8a5a', k: '#3f4766', o: '#2a1c22', m: '#ffd23f', r: '#ff5a5a' }, m: ['..kkk......', '.kaaak...mm', '.kaoakcmmmm', '.kaaakcmmmm', 'kkbbak...mm', 'kaabbak....', 'kaaabak....', '.kkkkk.....', '..c.c......'] }, ENTE = { f: { a: '#ffffff', b: '#d9e2ea', c: '#ffa53a', k: '#5a5264', o: '#2a1c22' }, m: ['.....kkk..', '....kaaak.', '....kaoakc', 'kk..kaaakc', 'kakkaaaak.', 'kaaabbaak.', '.kabbbaak.', '..kkkkkk..'] };
function tierStempel(T, spiegel) { const k = spiegel ? 'S' : 'N'; if (!T[k]) T[k] = Int32Array.from(T.m.flatMap((z, j) => [...z].flatMap((c, i) => c === '.' ? [] : [spiegel ? z.length - 1 - i : i, j - T.m.length, hex(T.f[c])]))); return T[k]; }
function stempelTief(S, x, y, fuss) { const { px, b, h, tiefe } = BILD; for (let k = 0; k < S.length; k += 3) { const u = x + S[k], v = y + S[k + 1]; if (u >= 0 && v >= 0 && u < b && v < h && tiefe[v * b + u] <= fuss) px[v * b + u] = S[k + 2]; } }
const HOLZ = hex('#7a4c30'), WIESENSCHATTEN = { wiese: hex('#46704a'), herbst: hex('#7d6034'), schnee: hex('#8ba6cb'), kirsche: hex('#4f8452'), strand: hex('#c09a63'), wueste: hex('#9a5636') }, WELLE = hex('#e8fbf6');
function maleZuschauer(L, t, jubel) {
  const holz = HOLZ, grau = WIESENSCHATTEN[ORT.thema];
  for (const z of L.zuschauer) {
    const j = z.jubel || jubel, x = z.x + BILD.ox, y = z.y + BILD.oy, takt = t * (5 + z.t % 2) + z.t * 2, hoch = Math.sin(takt * 0.5) < j * 1.6 - 0.6, hupf = Math.round(Math.max(0, Math.sin(takt)) * j * 6);
    for (let i = -4; i < 11; i++) for (let k = 0; k < 3; k++) { const X = x + i + k * 2, Y = y - 1 + k; if (X >= 0 && Y >= 0 && X < BILD.b && Y < BILD.h && BILD.tiefe[Y * BILD.b + X] <= y && !(k && i > 8)) misch(X, Y, grau, 0.55); }
    stempelTief(menschStempel(z, hoch), x, y - hupf, y);
    if (z.fahne) { const a = x + (hoch ? 6 : 7), o = y - hupf - (hoch ? 32 : 24), w = Math.sin(t * 6 + z.t); for (let i = 0; i < 17; i++) if (o + i >= 0 && BILD.tiefe[(o + i) * BILD.b + a] <= y) setz(a, o + i, holz); for (let i = 0; i < 12; i++) for (let k = 0; k < 7 - (i > 8 ? 1 : 0); k++) setz(a + 1 + i, o + k + Math.round(Math.sin(t * 7 + z.t - i * 0.55) * i * 0.16), k === 0 || w > 1 ? mischwert(z.fahne, WEISS_, 0.35) : k > 4 ? mischwert(z.fahne, holz, 0.3) : z.fahne); }
  }
  const K = tierStempel(TAUBE), kx = Math.round(ORT.klara[0] * M) + BILD.ox, ky = Math.round(ORT.klara[1] * MY) + BILD.oy; stempeln(K, kx, ky - Math.round(Math.max(0, Math.sin(t * 7)) * jubel * 4)); // Klara
  for (const [i, [X, Y]] of ORT.enten.entries()) { const q = t * 0.25 + i * 2.4, x = Math.round((X + Math.sin(q) * 7) * M) + BILD.ox, y = Math.round((Y + Math.cos(q * 1.3) * 2.4) * MY) + BILD.oy, l = Math.cos(q) < 0; for (let k = -2; k < 13; k++) misch(x + k, y, WELLE, 0.5); stempeln(tierStempel(ENTE, l), x, y + (Math.sin(t * 2 + i) > 0.4 ? 1 : 0)); }
}
const WASSER = ['#d6f3ee', '#f6fbe4', '#a9dcdb', '#82c2c8'].map(hex);
function maleWasser(L, t) { // Glitzern wandert mit dem Bach, der Wasserfall fließt
  const [hell, warm, mittel, tief] = WASSER, k = Math.floor(t * 5), { b, px, tiefe } = BILD;
  if (L.takt !== k) { L.takt = k; L.glanz = L.wellen.filter(p => { const x = p % b, y = (p / b) | 0, q = zahlAus((x + (y >> 1)) >> 2, y * 3 - k); return q > 0.965; }); }
  for (const p of L.glanz) px[p] = p % 7 ? hell : warm;
  const f = Math.floor(t * 26); for (const p of L.fall) { const x = p % b, y = (p / b) | 0, Y = (y - BILD.oy) / MY, q = zahlAus(x, Math.floor((y - f + zahlAus(x, 1) * 40) / 5)); if (Y > ORT.fall[3] - 3.5) { if (zahlAus(x >> 1, y * 7 + (f >> 2)) > 0.45) px[p] = q > 0.4 ? WEISS_ : hell; } else px[p] = q > 0.62 ? WEISS_ : q > 0.36 ? hell : q > 0.18 ? mittel : tief; }
}
