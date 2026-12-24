// Malt die Landschaft jeder Strecke im Stil von T3: node grafik/landschaft.cjs [nr]  ->  grafik/landschaft-<nr>.bin (Palette, Bild, Tiefe, Überführung) und pruefbilder/landschaft-<nr>.png
// Ein Weltmaß sind M Bildpunkte. Das Feld (480 x 270) liegt mittig in 1280 x 800, der Rest ist Rand für breitere Bildschirme.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), png = require('../proben/png.cjs');
const { TEILE, WIESEN, T, rgb, hell, farbe, hex, spiegel } = require('./zuschnitt.cjs'), { SCHRAEG, M, MY, STRECKEN, baueStrecke } = require('../quelle/strecke.js'), { deko } = require('./deko.cjs');
if (process.argv[2] === undefined) { for (let i = 0; i < STRECKEN.length; i++) require('child_process').execFileSync(process.execPath, [__filename, String(i)], { stdio: 'inherit' }); process.exit(0); }
const NR = +process.argv[2], O = STRECKEN[NR], thema = O.thema, HERBST = thema === 'herbst', EIS = thema === 'schnee', KIRSCHE = thema === 'kirsche', STRAND = thema === 'strand', WUESTE = thema === 'wueste';
const b = 1280, h = 800, ox = 160, oy = 116, S = baueStrecke(O), N = b * h;
const px = new Int32Array(N), tiefe = new Uint16Array(N), oben = new Uint16Array(N), deck = new Uint8Array(N), schatten = new Float32Array(N);
const streu = (x, y, z = 0) => { let q = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; q = Math.imul(q ^ q >>> 13, 1274126177); return ((q ^ q >>> 16) >>> 0) / 4294967296; };
const weich = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), c = v * v * (3 - 2 * v); return (streu(i, j, z) * (1 - a) + streu(i + 1, j, z) * a) * (1 - c) + (streu(i, j + 1, z) * (1 - a) + streu(i + 1, j + 1, z) * a) * c; };
const mische = (g, c, a) => { const p = rgb(g), q = rgb(c); return farbe(p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a, p[2] + (q[2] - p[2]) * a); }, klemm = (x, a = 0, c = 1) => Math.max(a, Math.min(c, x));
let ebene = null; // gesetzt, solange an der Überführung gemalt wird: liefert je Spalte, ab welchem Fußpunkt ein unten laufendes Pferd davor steht
const setz = (x, y, c, t) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= b || y >= h) return; px[y * b + x] = c; if (ebene) { const p = y * b + x; oben[p] = t || 0; deck[p] = 1; tiefe[p] = ebene(x); } else if (t) tiefe[y * b + x] = t; }, ab = (x, y, a) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < b && y < h) schatten[y * b + x] = Math.max(schatten[y * b + x], a); };

// ---------- Abstände: Bahn, Bach, Teich (in Weltmaß) ----------
const d = new Float32Array(N).fill(1e6), wo = new Int16Array(N), seite = new Int8Array(N);
for (let s = 0; s < S.L; s += 0.5) { const q = S.ort(s, 0), cx = q.x * M + ox, cy = q.z * SCHRAEG * MY + oy; for (let y = Math.floor(cy - 78); y <= cy + 78; y++) for (let x = Math.floor(cx - 92); x <= cx + 92; x++) { if (x < 0 || y < 0 || x >= b || y >= h) continue; const dx = (x + 0.5 - cx) / M, dz = (y + 0.5 - cy) / MY / SCHRAEG, e = dx * dx + dz * dz, p = y * b + x; if (e < d[p]) { d[p] = e; wo[p] = s; seite[p] = dx * -q.rz + dz * q.rx >= 0 ? 1 : -1; } } }
for (let p = 0; p < N; p++) d[p] = Math.sqrt(d[p]);
// ---------- Was wo steht (in Bildkoordinaten des Kernfelds) ----------
const LAGE = [
  { bach: [[246, -110], [251, -40], [243, -8], [231, 22], [238, 54], [232, 92], [227, 122], [227, 150], [234, 170], [262, 176], [300, 172], [330, 158], [346, 142]], teiche: [[360, 132, 27, 19]], nass: (X, Y) => X > 200 && X < 398 && Y < 192 && (X < 268 || Y > 100), fall: 50,
    deko: [['stall', 182, 252], ['wagen', 172, 332], ['koerbe', 668, 200], ['decke', 582, 262], ['bluete', 700, 330], ['bluete', 340, 86]],
    baeume: [], buesche: [[170, 186, 0], [396, 180, 1], [296, 108, 5], [312, 186, 2], [386, 100, 0], [199, 74, 2], [268, 70, 5], [165, 122, 5], [271, 156, 2], [92, 186, 4]],
    steine: [[219, 55, 0], [246, 54, 1], [244, 82, 2], [258, 184, 1], [336, 118, 0], [386, 146, 2], [318, 164, 2], [232, 18, 2]], rosen: [[348, 126, 4], [355, 141, 5], [372, 124, 4], [369, 138, 3.4]] },
  { bach: [], teiche: [[240, 137, 52, 19], [200, 142, 30, 13], [284, 133, 32, 14]], nass: (X, Y) => X > 150 && X < 332 && Y > 104 && Y < 172, fall: -999,
    deko: [['ahorn', 190, 268], ['kuerbis', 178, 338], ['scheuche', 262, 232], ['birke', 660, 262], ['ballen', 676, 322], ['karre', 606, 330], ['laub', 262, 326], ['pilze', 600, 212]],
    baeume: [], buesche: [ [214, 112, 5], [330, 106, 2]].filter(q => q[0] !== 214 && q[0] !== 330),
    steine: [[168, 152, 1], [312, 124, 0], [232, 160, 2], [286, 152, 1], [196, 122, 2]], rosen: [[196, 144, 4], [207, 138, 5], [292, 130, 4], [300, 137, 3.4], [280, 141, 4]] },
  { bach: [[352, 116], [361, 128], [362, 139], [366, 158], [361, 178], [362, 214], [358, 238], [364, 262], [352, 320], [350, 400]], teiche: [[350, 109, 28, 12]], nass: (X, Y) => X > 300 && X < 396 && Y > 88, fall: 139,
    deko: [['eiche', 188, 290], ['apfel', 276, 262], ['beet', 156, 338], ['trog', 572, 292], ['felsen', 706, 196], ['bluete', 708, 330], ['bluete', 384, 52]],
    baeume: [[240, 14, 6]], buesche: [ [330, 170, 1], [384, 176, 0], [320, 124, 5], [384, 100, 3], [148, 156, 1], [214, 36, 2], [268, 34, 4], [240, 224, 0]],
    steine: [[347, 146, 0], [380, 145, 1], [376, 166, 2], [340, 184, 1], [326, 104, 2], [240, 46, 1], [372, 246, 0]], rosen: [[338, 105, 4], [345, 114, 5], [364, 104, 4]] },
  { bach: [], teiche: [], nass: () => false, fall: -999,
    deko: [['huette', 172, 224], ['feuer', 166, 312], ['laterne', 219, 240], ['mann', 204, 366], ['schlitten', 494, 42], ['lichter', 432, 566]],
    baeume: [], buesche: [], steine: [], rosen: [] },
  { bach: [], teiche: [[116, 164, 23, 11]], nass: (X, Y) => X > 78 && X < 160 && Y > 130 && Y < 200, fall: -999,
    deko: [['kirsche', 172, 292], ['bank', 264, 374], ['laterne', 236, 318], ['brunnen', 427, 92], ['pavillon', 622, 300], ['eis', 706, 306], ['tulpen', 698, 376], ['strauch', 372, 60], ['strauch', 484, 60]],
    baeume: [], buesche: [], steine: [[96, 176, 1], [138, 170, 0]], rosen: [[108, 160, 4], [128, 166, 5], [122, 158, 3.4]] },
  { bach: [], teiche: [], meer: [[318, -140], [317, 10], [322, 58], [340, 88], [376, 97], [430, 95], [520, 88], [840, 70]], nass: (X, Y) => X > 285 && Y < 125, fall: -999,
    deko: [['huette', 186, 268], ['schirm', 316, 262], ['zwei', 388, 344], ['burg', 276, 366], ['banane', 160, 374], ['turm', 562, 146], ['bretter', 640, 224], ['boot', 742, 222], ['felsen', 330, 180]],
    baeume: [], buesche: [], steine: [], rosen: [] },
  { bach: [[240, -140], [245, -40], [236, 20], [243, 60], [238, 98], [242, 135], [238, 172], [244, 215], [236, 260], [242, 420]], teiche: [], nass: (X) => X > 205 && X < 275, fall: -999,
    deko: [['lehmhaus', 178, 292], ['fass', 158, 370], ['planwagen', 318, 296], ['windrad', 668, 306], ['feigen', 706, 366], ['bogen', 346, 122], ['felsen', 522, 106], ['kaktus', 356, 500], ['akazie', 508, 512], ['busch', 596, 268]],
    baeume: [], buesche: [], steine: [], rosen: [] },
][NR];
const BACH = LAGE.bach, FALL = LAGE.fall, FX = O.fall || [0, 0], BRUECKEN = !O.bretter ? [] : O.bretter[0].length ? O.bretter : [O.bretter], anBruecke = (X, Y, rx, vor, nach) => BRUECKEN.some(([x, y0, y1]) => Math.abs(X - x) < rx && Y > y0 - vor && Y < y1 + nach), imFall = (X) => X > FX[0] && X < FX[1];
const bachAbstand = (x, y) => { let m = 99; for (let i = 1; i < BACH.length; i++) { const [ax, ay] = BACH[i - 1], [cx, cy] = BACH[i], ux = cx - ax, uy = (cy - ay) / SCHRAEG, vx = x - ax, vy = (y - ay) / SCHRAEG, t = klemm((vx * ux + vy * uy) / (ux * ux + uy * uy)), e = vx - ux * t, f = vy - uy * t; m = Math.min(m, Math.sqrt(e * e + f * f)); } const teich = Math.min(...LAGE.teiche.map(([tx, ty, ra, rb]) => (Math.sqrt(((x - tx) / ra) ** 2 + ((y - ty) / rb) ** 2) - 1) * 17)); return Math.min(m - 7.2 - Math.sin(y * 0.23 + x * 0.11) * 1.2 - (weich(x / 7, y / 7, 5) - 0.5) * 2.4 - (Math.abs(y - FALL) < 6 ? 1.5 : 0), teich + (weich(x / 8, y / 8, 6) - 0.5) * 3.4); };
const w = new Float32Array(N).fill(99); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const X = (x + 0.5 - ox) / M, Y = (y + 0.5 - oy) / MY; if (LAGE.nass(X, Y)) w[y * b + x] = LAGE.meer ? meerAbstand(X, Y) : bachAbstand(X, Y); }
function meerAbstand(x, y) { const K = LAGE.meer; let m = 1e9; for (let i = 1; i < K.length; i++) { const [ax, ay] = K[i - 1], [cx, cy] = K[i], ux = cx - ax, uy = (cy - ay) / SCHRAEG, vx = x - ax, vy = (y - ay) / SCHRAEG, t = klemm((vx * ux + vy * uy) / (ux * ux + uy * uy)); m = Math.min(m, Math.hypot(vx - ux * t, vy - uy * t)); } let drin = false; const V = [...K, [840, -140]]; for (let a = 0, e = V.length - 1; a < V.length; e = a++) { const [xa, ya] = V[a], [xe, ye] = V[e]; if (ya > y !== ye > y && x < (xe - xa) * (y - ya) / (ye - ya) + xa) drin = !drin; } return (drin ? -m : m) + (weich(x / 14, y / 11, 6) - 0.5) * 7 + (weich(x / 4, y / 4, 7) - 0.5) * 1.6; }

// ---------- Wiese: aus Stücken von T3 genäht ----------
const HALB = S.halb, RAND = HALB + 0.6;
{
  const P = 26, U = 9, stueck = []; for (const [x, y, br, ho] of WIESEN) for (let j = 0; j + P <= ho; j += 2) for (let i = 0; i + P <= br; i += 2) { let m = 0; for (let v = 2; v < P; v += 4) for (let u = 2; u < P; u += 4) m += hell(T.px[(y + j + v) * T.b + x + i + u]); stueck.push([x + i, y + j, m / 36]); }
  const sch = P - U; for (let gy = -4; gy < h; gy += sch) for (let gx = -4; gx < b; gx += sch) {
    const mx = gx + P / 2, my = gy + P / 2, X = (mx - ox) / M, Y = (my - oy) / MY, aussen = Math.max(0, Math.max(Math.abs(X - 240) / 262, Math.abs(Y - 135) / 158) - 0.86) * 90, ziel = 171 - Math.min(38, aussen) + (weich(mx / 120, my / 90, 11) - 0.5) * 30;
    let best = null, bw = 1e18; for (let k = 0; k < 900; k++) { const s = stueck[Math.floor(streu(gx, gy, 100 + k) * stueck.length)]; let e = (s[2] - ziel) ** 2 * 190; for (let v = 0; v < P && e < bw; v++) for (let u = 0; u < P; u++) { if (u >= U && v >= U) break; const x = gx + u, y = gy + v; if (x < 0 || y < 0 || x >= b || y >= h || !px[y * b + x]) continue; const A = rgb(px[y * b + x]), C = rgb(T.px[(s[1] + v) * T.b + s[0] + u]); e += (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2 + (A[2] - C[2]) ** 2; } if (e < bw) { bw = e; best = s; } }
    // Naht entlang des kleinsten Unterschieds, links und oben
    const f = (u, v) => { const x = gx + u, y = gy + v; if (x < 0 || y < 0 || x >= b || y >= h || !px[y * b + x]) return -1; const A = rgb(px[y * b + x]), C = rgb(T.px[(best[1] + v) * T.b + best[0] + u]); return (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2 + (A[2] - C[2]) ** 2; };
    const naht = (quer) => { const E = []; for (let i = 0; i < P; i++) { E.push([]); for (let j = 0; j < U; j++) { const e = quer ? f(i, j) : f(j, i); E[i].push(Math.max(0, e) + (i ? Math.min(...[-1, 0, 1].map(q => E[i - 1][j + q] ?? 1e12)) : 0)); } } const R = []; let j = E[P - 1].indexOf(Math.min(...E[P - 1])); for (let i = P - 1; i >= 0; i--) { R[i] = j; if (i) { let m = 1e18, n = j; for (const q of [-1, 0, 1]) if ((E[i - 1][j + q] ?? 1e13) < m) { m = E[i - 1][j + q]; n = j + q; } j = n; } } return R; };
    const L = naht(false), O = naht(true); for (let v = 0; v < P; v++) for (let u = 0; u < P; u++) { const x = gx + u, y = gy + v; if (x < 0 || y < 0 || x >= b || y >= h) continue; const p = y * b + x; if (px[p] && ((u < L[v] && gx >= 0) || (v < O[u] && gy >= 0))) continue; px[p] = T.px[(best[1] + v) * T.b + best[0] + u]; }
  }
}
// ---------- Farben je Jahreszeit ----------
const rampe = (L, q) => { const f = klemm(q) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)); return mische(L[i], L[i + 1], f - i); };
if (HERBST) for (let p = 0; p < N; p++) { const [r, g, u] = rgb(px[p]); px[p] = farbe(klemm(r * 0.55 + g * 0.75, 0, 255), klemm(r * 0.25 + g * 0.82, 0, 255), klemm(u * 0.85 + 6, 0, 255)); }
if (EIS) { const L = ['#b4c8e0', '#d3e0ee', '#e9f0f8', '#f7faff', '#ffffff'].map(hex); for (let p = 0; p < N; p++) { const x = p % b, y = (p / b) | 0; px[p] = rampe(L, 0.3 + (hell(px[p]) - 150) / 170 + (weich(x / 46, y / 22, 13) - 0.5) * 0.7); } }
if (KIRSCHE) for (let p = 0; p < N; p++) { const [r, g, u] = rgb(px[p]); px[p] = farbe(klemm(r * 0.96 + 6, 0, 255), klemm(g * 1.04 + 6, 0, 255), klemm(u * 1.12 + 10, 0, 255)); }
const boden = (L, mitte, spanne, gross) => { L = L.map(hex); for (let p = 0; p < N; p++) { const x = p % b, y = (p / b) | 0; px[p] = rampe(L, mitte + (hell(px[p]) - 160) / spanne + (weich(x / 52, y / 20, 13) - 0.5) * gross + (weich(x / 13 + y / 40, y / 4, 14) - 0.5) * 0.28); } }; // Sand: flache Wellen statt Halmen
if (STRAND) boden(['#e2c283', '#ecd096', '#f4dca8', '#f9e6ba', '#fdf0cf'], 0.52, 420, 0.5);
if (WUESTE) boden(['#c97845', '#d98a53', '#e59b62', '#edab73', '#f4bd88'], 0.5, 380, 0.6);
const BLATT = { rot: ['#5e211c', '#9c3527', '#cb5530', '#e88344', '#f7b56c'], orange: ['#713016', '#b0501e', '#dc7d2b', '#f0a93f', '#fcd471'], gold: ['#74501a', '#ad8023', '#d9ad35', '#f0d05a', '#fbea94'], tanne: ['#1c4346', '#2b6059', '#4b8576', '#cfe1ee', '#ffffff'], reif: ['#5b7893', '#8daac3', '#bcd1e2', '#e6eff8', '#ffffff'] };
for (const k in BLATT) BLATT[k] = BLATT[k].map(hex);
function umfaerben(s, art) { // nur das Laub, Stamm und Kontur bleiben
  const L = BLATT[art], q = s.px.map(c => { if (!c) return 0; const [r, g, u] = rgb(c); return g > r - 4 && g > u ? hell(c) + 1 : 0; }), S = [...q].filter(v => v).sort((a, c) => a - c); return { b: s.b, h: s.h, px: s.px.map((c, i) => { if (!q[i]) return c; let l = 0, r = S.length; while (l < r) { const m = (l + r) >> 1; S[m] < q[i] ? l = m + 1 : r = m; } return rampe(L, l / S.length); }) };
}
// ---------- Wasser und Ufer ----------
const wasser = (STRAND ? ['#2f9fc0', '#45b5cb', '#5fc6d2', '#7fd6d8', '#a9e8e0'] : WUESTE ? ['#3f9fae', '#52b0b6', '#67bfbd', '#80cdc5', '#a3dfd2'] : EIS ? ['#9cc6de', '#afd4e8', '#bfe0ef', '#d2ebf5', '#e8f6fb'] : ['#6fa9b0', '#7fb8ba', '#8cc3c1', '#9bd0c8', '#b5e0d4']).map(hex), erde = (WUESTE ? ['#7a3526', '#a04a30', '#bb5e3a', '#cf7447', '#e39560'] : ['#5e3f2f', '#7c5b43', '#946d4e', '#a9805b', '#c19a70']).map(hex), halme = (HERBST ? ['#96793a', '#b5933f', '#cfae52'] : EIS ? ['#a9bfd8', '#c6d6e8', '#e4edf7'] : STRAND ? ['#8fa852', '#b3b862', '#d3c179'] : WUESTE ? ['#a8803f', '#c39a4c', '#d9b566'] : KIRSCHE ? ['#5f9a52', '#78b058', '#93c462'] : ['#5c8a4c', '#729c4c', '#8bae52']).map(hex), wellen = [];
for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
  const p = y * b + x, e = w[p]; if (STRAND) { // Meer: Schaumkante, flach und hell am Ufer, nach draußen tiefer. Davor nasser Sand
    if (e > 4) continue; if (e >= 0) { px[p] = mische(px[p], hex('#c79f66'), e < 1 ? 0.55 : 0.4 * (1 - e / 4)); continue; }
    const tief = 1 - Math.exp(e / 34), q = weich(x / 22, y / 6, 22) * 0.6 + weich(x / 8, y / 3, 23) * 0.4; let c = rampe([wasser[4], wasser[3], wasser[2], wasser[1], wasser[0]], tief + (q - 0.5) * 0.24);
    const welle = -e + (weich(x / 18, y / 12, 24) - 0.5) * 5; if (e > -1.3 - weich(x / 6, y / 6, 25)) c = hex('#ffffff'); else if ((welle > 6 && welle < 7.1) || (welle > 14 && welle < 14.8)) c = mische(c, hex('#ffffff'), 0.7); else if (q > 0.7) c = mische(c, hex('#ffffff'), 0.16);
    px[p] = c; if (e < -3 && streu(x, y, 29) > 0.6) wellen.push(p); continue; }
  if (e > (WUESTE ? 15 : 5.5)) continue; const X = (x - ox) / M, Y = (y - oy) / MY, gx = (w[Math.min(N - 1, p + 3)] || 0) - (w[p - 3] || 0), gy = (w[p + 3 * b] || 0) - (w[p - 3 * b] || 0), l = Math.hypot(gx, gy) || 1, nord = -gy / l * 0.75 - gx / l * 0.65; // Ufer zur Sonne hin zeigt Erde
  const ho = nord > 0.15 ? 4.6 * klemm((nord - 0.15) * 2.2) : 0;
  if (WUESTE && e >= 0) { // Schlucht: gestreifte Felswände, oben und links hoch, unten nur eine Kante
    const wand = 3 + 10 * klemm((nord + 0.55) * 1.3) + (weich(x / 7, y / 7, 27) - 0.5) * 3; if (e < wand) { const st = e / wand * 5 + (weich(x / 9, y / 9, 28) - 0.5) * 1.4 + (streu(x >> 1, y, 20) - 0.5) * 0.5; px[p] = e > wand - 0.8 ? hex('#f7c896') : e > wand - 1.6 ? erde[0] : mische(erde[[1, 2, 1, 3, 2, 4][Math.max(0, Math.min(5, Math.floor(st)))]], hex('#4a2a2c'), 0.34 * (1 - e / wand)); } continue; }
  if (e >= 0) { if (e < ho) { const q = weich(x / 5, y / 3, 21) + (e / ho - 0.5) * 0.9; px[p] = e > ho - 0.7 ? erde[0] : erde[q < 0.3 ? 1 : q < 0.62 ? 2 : q < 0.95 ? 3 : 4]; } else if (e < 0.9) px[p] = halme[streu(x, y, 3) > 0.5 ? 0 : 1]; continue; }
  let c = weich(x / 16, y / 9, 22) + weich(x / 6, y / 3.5, 23) * 0.4; c = wasser[c < 0.45 ? 1 : c < 0.95 ? 2 : 3];
  if (nord > 0.15 && e > -1.1) c = hex('#a9cbd6'); else if (nord > 0.15 && e > -3) c = hex('#6d95a0'); else if (e > -0.8) c = hex('#a8d8cd');
  const drueber = Y < FALL - 5 && imFall(X), st = Y > FALL - 5 && Y < FALL + 5 && imFall(X); if (EIS && nord <= 0.15 && e < -1 && Math.abs(weich(x / 11, y / 7, 26) - 0.5) < 0.012) c = hex('#f4fbff'); if (drueber) c = mische(c, hex('#a9dccf'), 0.22); if (st) { const q = streu(x, 0, 31); c = q < 0.4 ? hex('#d9f3ee') : q < 0.75 ? hex('#a9dcdb') : hex('#7fbcc4'); }
  px[p] = c; if (!EIS && e < -1.6 && d[p] > RAND + 3) wellen.push(p);
}
// Halme hängen am Südufer ins Wasser
if (!EIS && !STRAND && !WUESTE) for (let y = 2; y < h - 2; y++) for (let x = 2; x < b - 2; x++) { const p = y * b + x; if (w[p] < 0 && w[p + b] >= 0 && streu(x, y, 33) > 0.45) { const n = 1 + Math.floor(streu(x, y, 34) * 4), k = halme[Math.floor(streu(x, y, 35) * 2)]; for (let i = -1; i < n; i++) setz(x + (i > 1 ? Math.round(streu(x, y, 36) * 2 - 1) : 0), y - i, k); } }

// ---------- Sandbahn ----------
const sand = (STRAND ? ['#a9744a', '#bd875a', '#c89466', '#d1a072', '#d9ab7d', '#e2b98d'] : ['#cda877', '#dcbf8f', '#e6cd9e', '#ecd8ab', '#f0dfb5', '#f5e8c6']).map(hex), KANTE = hex(STRAND ? '#96643f' : '#c49d6e');
function sandFarbe(s, l, x, y, kante) {
  const D = Math.abs(l), q = weich(l / 2.4, s / 34 + streu(Math.round(l / 2.4), 3) * 9, 42) * 0.5 + weich(l / 1.1, s / 15, 43) * 0.28 + weich(l / 7, s / 60, 44) * 0.35 + weich(x / 40, y / 30, 45) * 0.12;
  let c = sand[q < 0.34 ? 1 : q < 0.42 ? 2 : q < 0.54 ? 3 : q < 0.82 ? 4 : 5]; if (D > kante - 0.7) c = KANTE; else if (D > kante - 1.6) c = sand[1]; else if (D > kante - 3 && c !== sand[1]) c = sand[2];
  if (EIS && D < kante - 0.7) { const f = weich(x / 9, y / 6, 48) + weich(x / 3, y / 2.5, 49) * 0.35 + klemm((D - HALB + 7) / 9) * 0.45; if (f > 1.02) c = mische(c, hex('#f4f8fd'), f > 1.14 ? 0.85 : 0.5); }
  if (S.pfeil(s) && D < 13.5) { const u = (s + D * 0.72) % 19, n = streu(x, y, 46); if (u < 4.4 && n > 0.07) c = mische(c, hex('#fffaf0'), 0.86); else if (u >= 4.4 && u < 5.3) c = mische(c, hex('#b98c58'), 0.55); }
  return c;
}
for (let p = 0; p < N; p++) { const x = p % b, y = (p / b) | 0, kante = RAND + (weich(x / 5, y / 5, 41) - 0.5) * 1.7; if (d[p] <= kante) px[p] = sandFarbe(wo[p], d[p] * seite[p], x, y, kante); }
for (let i = 0; i < 260; i++) { const s = streu(i, 1, 47) * S.L, q = S.ort(s, (streu(i, 2, 47) - 0.5) * 2 * (HALB - 3)), x = Math.round(q.x * M + ox), y = Math.round(q.z * SCHRAEG * MY + oy), k = streu(i, 3, 47); if (k < 0.35) { setz(x, y, hex('#b9906a')); setz(x + 1, y, hex('#a87c58')); } else for (let j = 0; j < 4 + k * 8; j++) { const e = S.ort(s + j * 0.6, (streu(i, 2, 47) - 0.5) * 2 * (HALB - 3)); setz(e.x * M + ox, e.z * SCHRAEG * MY + oy, sand[k > 0.7 ? 0 : 1]); } } // Kiesel und Rillen
// Grasbüschel am Bahnrand
for (let y = 3; y < h - 3; y++) for (let x = 3; x < b - 3; x++) { const p = y * b + x, kante = RAND + (weich(x / 5, y / 5, 41) - 0.5) * 1.7; if (d[p] <= kante || d[p] > kante + 1) continue; px[p] = halme[streu(x, y, 51) > 0.55 ? 1 : 2]; if (streu(x, y, 52) > 0.62) { const k = halme[Math.floor(streu(x, y, 53) * 3)], n = 2 + Math.floor(streu(x, y, 54) * 3); for (let i = 0; i < n; i++) setz(x + Math.round((streu(x, y, 55) - 0.5) * i), y - i, k); } }
// Ziellinie
for (let u = 0.4 - HALB; u <= HALB - 0.4; u += 0.4) for (let v = 0; v < 9; v += 0.4) { const q = S.ort(v, u); setz(q.x * M + ox, q.z * SCHRAEG * MY + oy, hex((Math.floor((u + 24) / 4.5) + Math.floor(v / 4.5)) % 2 ? '#fffaf0' : '#5a3d38')); }

// ---------- Brücke ----------
const holz = { k: hex('#4b2c20'), d: hex('#6e4731'), m: hex('#92623f'), h: hex('#b9824f'), s: hex('#dba767') };
for (let p = 0; p < N; p++) { const X = (p % b - ox) / M, Y = (((p / b) | 0) - oy) / MY; const B_ = d[p] > HALB + 1.6 ? 0 : BRUECKEN.find(([x, y0, y1]) => Math.abs(X - x) < 18 && Y > y0 && Y < y1); if (!B_) continue; const BRUECKE = B_[0], x = p % b, y = (p / b) | 0, br = Math.floor((x + 3) / 6), i = (x + 3) % 6; px[p] = Math.abs(X - BRUECKE) > 17.2 ? holz.k : i === 0 ? holz.d : [hex('#c19860'), hex('#b88d5a'), hex('#ab8054'), hex('#c8a26c')][Math.floor(streu(br, Math.floor(y / 14), 61) * 4)]; if (i && streu(Math.floor(x / 2), y, 62) > 0.93) px[p] = hex('#a37749'); }
for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const p = y * b + x, X = (x - ox) / M, Y = (y - oy) / MY; if (w[p] < 0 && BRUECKEN.some(([x, y0, y1]) => Math.abs(X - x) < 18 && Y > (y0 + y1) / 2 && Y < y1 + 12) && d[p] > HALB && d[p] < HALB + 8) px[p] = mische(px[p], hex('#3f6783'), 0.75 * klemm((HALB + 8 - d[p]) / 3)); } // Schatten unter der Brücke

// ---------- Dinge, nach Tiefe sortiert ----------
const dinge = []; const ding = (y, f) => dinge.push([y, f]);
function strich(x1, y1, x2, y2, r, F, t) { // runder Balken mit Licht von oben links, F: Kontur, dunkel, mittel, hell
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, v = nx * -0.5 + ny * -0.86 >= 0 ? 1 : -1;
  for (let y = Math.floor(Math.min(y1, y2) - r - 2); y <= Math.max(y1, y2) + r + 2; y++) for (let x = Math.floor(Math.min(x1, x2) - r - 2); x <= Math.max(x1, x2) + r + 2; x++) { const a = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (l * l); if (a < 0 || a > 1) continue; const q = ((x - x1) * nx + (y - y1) * ny) * v; if (Math.abs(q) > r + 1) continue; setz(x, y, Math.abs(q) > r ? F[0] : q > r - 1.1 ? F[3] : q > -r + 1.2 ? F[2] : F[1], t); }
}
const balken = [holz.k, holz.d, holz.m, holz.h];
function pfosten(x, y, ho = 21, t = Math.round(y)) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < ho; j++) for (let i = -3; i <= 3; i++) { const o = ho - 1 - j; if (o < 1 && Math.abs(i) === 3) continue; const c = Math.abs(i) === 3 || o === 0 ? holz.k : o < 3 ? holz.s : i === -2 ? holz.h : i < 1 ? holz.m : i === 1 ? hex('#7f5438') : holz.d; if (j < 2 && streu(x + i, y + j, 71) > 0.55) continue; setz(x + i, y - j, c, t); } if (EIS) for (let i = -2; i <= 2; i++) setz(x + i, y - ho + (Math.abs(i) > 1 ? 1 : 0), hex('#f7fbff'), t); }
function zaunschatten(x1, y1, x2, y2) { for (const u of [15, 7]) { const l = Math.hypot(x2 - x1, y2 - y1); for (let i = 0; i <= l * 2; i++) { const q = i / l / 2, x = x1 + (x2 - x1) * q + u * 0.95, y = y1 + (y2 - y1) * q + u * 0.42; for (let v = -1; v <= 1; v++) ab(x, y + v, 0.62), ab(x + 1, y + v, 0.62); } } for (let u = 0; u < 21; u++) for (let v = -3; v <= 2; v++) ab(x1 + u * 0.95 + v, y1 + u * 0.42, 0.62); }
const rampeNah = (x, z) => { if (S.mitte < 0) return false; for (let s = S.mitte - O.ueber.lang; s < S.mitte + O.ueber.lang; s += 3) { const q = S.ort(s, 0); if (Math.hypot(q.x - x, q.z - z) < HALB + 5) return true; } return false; };
for (const se of [-1, 1]) { // Zaun rund um die Bahn, an der Brücke unterbrochen
  const ZA = HALB + 6, P = []; let laenge = 0; for (let s = 0; s < S.L; s++) { const a = S.ort(s, se * ZA), c = S.ort(s + 1, se * ZA); laenge += Math.hypot(c.x - a.x, (c.z - a.z) * SCHRAEG); } const n = Math.round(laenge / 16), je = laenge / n; let weg = 0, k = 0;
  for (let s = 0; s < S.L; s++) { const a = S.ort(s, se * ZA), c = S.ort(s + 1, se * ZA); if (weg >= k * je) { P.push([a.x * M + ox, a.z * SCHRAEG * MY + oy, a.x, a.z * SCHRAEG, s]); k++; } weg += Math.hypot(c.x - a.x, (c.z - a.z) * SCHRAEG); }
  const luecke = (q) => anBruecke(q[2], q[3], 21, 5, 7) || S.oben(q[4]) || rampeNah(q[2], q[3] / SCHRAEG);
  P.forEach((q, i) => { const r = P[(i + 1) % P.length]; if (Math.hypot(q[0] - r[0], q[1] - r[1]) > 60) return; if (luecke(q) || luecke(r)) return; zaunschatten(q[0], q[1], r[0], r[1]); const t = Math.max(q[1], r[1]); ding(Math.min(q[1], r[1]) + 0.1, () => { for (const u of [15, 7]) strich(q[0], q[1] - u, r[0], r[1] - u, 1.7, balken, Math.round(t)); }); });
  P.forEach((q) => { if (!luecke(q)) ding(q[1] + 0.2, () => pfosten(q[0], q[1])); });
}
// Brückengeländer mit Bogen
for (const [BRUECKE, BY0, BY1] of BRUECKEN) for (const se of [-1, 1]) { const Q = []; for (let i = 0; i <= 4; i++) { const X = BRUECKE - 18 + i * 9; let y = 0, m = 9e9; for (let s = 0; s < S.L; s++) { const q = S.ort(s, se * (HALB + 1.8)); if (q.z * SCHRAEG > BY0 && q.z * SCHRAEG < BY1 + 3 && Math.abs(q.x - X) < m) { m = Math.abs(q.x - X); y = q.z * SCHRAEG; } } Q.push([X * M + ox, y * MY + oy, Math.sin(i / 4 * Math.PI) * 5]); }
  const g = Math.max(...Q.map(q => q[1])); ding(g, () => { for (let i = 1; i < 4; i++) for (let j = 0; j < 13 + Q[i][2]; j++) for (let u = -1; u <= 1; u++) setz(Q[i][0] + u, Q[i][1] - j, u < 0 ? holz.h : u ? holz.k : holz.m, Math.round(g)); for (let i = 0; i < 4; i++) { strich(Q[i][0], Q[i][1] - 14 - Q[i][2], Q[i + 1][0], Q[i + 1][1] - 14 - Q[i + 1][2], 1.8, balken, Math.round(g)); strich(Q[i][0], Q[i][1] - 2, Q[i + 1][0], Q[i + 1][1] - 2, 1.2, balken, Math.round(g)); } pfosten(Q[0][0], Q[0][1] + 1, 23); pfosten(Q[4][0], Q[4][1] + 1, 23); }); }
// Heuballen in den Außenkurven: hier landet, wer zu schnell in die Kurve schießt
const heu = ['#7d5426', '#b98534', '#d9a94a', '#ecc768', '#f8e29a'].map(hex);
function ballen(x, y) { x = Math.round(x); y = Math.round(y); for (let i = -9; i <= 12; i++) for (let j = -1; j < 4; j++) if (i + j * 2 < 13) ab(x + i + 3 + j, y + j, 0.5); for (let j = 0; j < 13; j++) for (let i = -8; i <= 8; i++) { const ran = Math.abs(i) === 8 || j === 0 || j === 12; if (ran && Math.abs(i) === 8 && (j === 0 || j === 12)) continue; const q = streu(x + i, (y - j) >> 1, 72), o = j >= 8; let c = ran ? heu[0] : o ? heu[q > 0.45 ? 4 : 3] : heu[q > 0.72 ? 3 : q > 0.25 ? 2 : 1]; if (!ran && (i === -4 || i === 4)) c = hex(o ? '#c07a4a' : '#9c5434'); if (!ran && j === 7) c = heu[1]; if (EIS && !ran && o) c = hex(q > 0.3 ? '#ffffff' : '#dbe7f3'); setz(x + i, y - j, c, y + 1); } }
for (const se of [-1, 1]) { let bl = null; for (let s = 0; s < S.L; s++) { const k = S.k[s]; if (Math.sign(k) !== -se || Math.abs(k) < 0.019) continue; const m = S.ort(s, se * (HALB + 1.6)); if (anBruecke(m.x, m.z * SCHRAEG, 24, 0, 5)) continue; if (bl && Math.hypot(m.x - bl.x, (m.z - bl.z) * SCHRAEG * 1.15) < 8.9) continue; bl = m; const X = m.x * M + ox, Y = m.z * SCHRAEG * MY + oy + 4; ding(Y, () => ballen(X, Y)); } }
// Bäume, Büsche, Steine
function stempel(s, x, y, fuss) { x = Math.round(x - s.b / 2); y = Math.round(y); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.b; i++) { const c = s.px[j * s.b + i]; if (c) setz(x + i, y - s.h + 1 + j, c, fuss ?? y); } }
function baumschatten(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r * 2; i <= r * 2; i++) { const q = Math.hypot(i / 1.75, j) + (weich((x + i) / 5, (y + j) / 4, 81) - 0.5) * 6; if (q < r) ab(x + i + r * 0.55, y + j + 1, 0.7); } }
const belegt = [], frei = (X, Y, r) => { const x = X * M + ox, y = Y * MY + oy; for (let a = 0; a < 8; a++) for (const q of [r, r * 0.5, 0]) { const u = Math.round(x + Math.cos(a * 0.785) * q), v = Math.round(y + Math.sin(a * 0.785) * q * 0.7); if (u < 0 || v < 0 || u >= b || v >= h) continue; if (d[v * b + u] < HALB + 10 || w[v * b + u] < 4) return false; } return true; };
const baeume = [['baumA', 0], ['baumB', 0], ['baumC', 0], ['tanne', 0], ['baumC', 1], ['baumA', 1], ['tanne', 1], ['baumB', 1]];
const baum = (X, Y, n) => { const [a, sp] = baeume[EIS && n % 4 !== 1 ? 3 + (n % 2) * 3 : n % 8], art = HERBST ? (a === 'tanne' ? null : ['rot', 'orange', 'gold', 'orange', 'gold', 'rot', 'orange', 'gold'][Math.floor(streu(X, Y, 98) * 8)]) : EIS ? (a === 'tanne' ? 'tanne' : 'reif') : null, roh = art ? umfaerben(TEILE[a], art) : TEILE[a], s = sp ? spiegel(roh) : roh, x = X * M + ox, y = Y * MY + oy; belegt.push([X, Y, 17]); baumschatten(x, y - 3, a === 'tanne' ? 17 : 21); const mitte = a === 'baumA' ? 8 : a === 'baumB' ? -12 : a === 'baumC' ? -2 : 0; ding(y, () => stempel(s, x + (sp ? -mitte : mitte), y)); };
const busch = (X, Y, n) => { const neu = { wiese: 'bluete', herbst: 'busch', schnee: 'beeren', kirsche: 'strauch', strand: n % 4 ? 'hibiskus' : 'felsen', wueste: ['busch', 'feigen', 'busch', 'felsen'][n % 4] }[thema]; if ((n % 3 === 1 || STRAND || WUESTE) && DEKO[neu]) { dekoSetzen(neu, X * M + ox, Y * MY + oy); return; } const u = [TEILE.buschA, TEILE.buschB, TEILE.buschC][n % 3], s = HERBST ? umfaerben(u, ['orange', 'rot', 'gold'][Math.floor(streu(X, Y, 99) * 3)]) : EIS ? umfaerben(u, 'reif') : u, q = n > 2 ? spiegel(s) : s, x = X * M + ox, y = Y * MY + oy; belegt.push([X, Y, 9]); for (let j = -5; j <= 6; j++) for (let i = -s.b / 2; i <= s.b / 2 + 7; i++) if (Math.hypot(i / (s.b / 2 + 4), j / 6) < 1) ab(x + i + 5, y - 2 + j, 0.6); ding(y, () => stempel(q, x, y)); };
const stein = (X, Y, n) => { const s = [TEILE.steinA, TEILE.steinB, TEILE.steinC][n % 3], x = X * M + ox, y = Y * MY + oy; ding(y, () => stempel(s, x, y)); };
// Gegenstände aus den Gemini-Bögen, Stelle in Punkten des Spielbilds bei 1280 x 800 (854 x 534). Nichts davon darf in die Bahn ragen
const DEKO = LAGE.deko ? deko(thema) : {}, HOLZIG = { wiese: ['eiche', 'birke', 'apfel', 'pappel'], herbst: ['ahorn', 'birke', 'rot', 'tanne'], schnee: ['tanne', 'lichter', 'kahl', 'fichte'], kirsche: ['kirsche', 'blass', 'weide', 'jung'], strand: ['palme', 'dattel', 'zwei', 'banane'], wueste: ['kaktus', 'yucca', 'akazie', 'saeule'] }[thema];
function dekoSetzen(n, x, y) {
  const s = DEKO[n], hoch = HOLZIG.includes(n); belegt.push([(x - ox) / M, (y - oy) / MY, hoch ? 17 : 14]); if (hoch) baumschatten(x, y - 3, Math.min(20, s.b * 0.24)); else if (n !== 'decke') for (let j = -7; j <= 7; j++) for (let i = -s.b / 2; i <= s.b / 2 + 12; i++) if (Math.hypot((i - 4) / (s.b / 2 + 5), j / 7) < 1) ab(x + i + 3, y - 4 + j, 0.6);
  let zu = 0; for (let p = 0; p < s.px.length; p++) if (s.px[p]) { const X = Math.round(x - s.b / 2) + p % s.b, Y = Math.round(y) - s.h + 1 + (p / s.b | 0); if (X >= 0 && Y >= 0 && X < b && Y < h && d[Y * b + X] < HALB) zu++; } ding(y, () => stempel(s, x, y)); return zu;
}
for (const [n, x, y] of LAGE.deko || []) { const zu = dekoSetzen(n, x + 240 * M + ox - 427, y + 135 * MY + oy - 267); if (zu) console.log('  verdeckt die Bahn:', n, zu, 'Punkte'); }
LAGE.baeume.forEach(q => baum(...q)); // im Innenfeld wenige, damit die Bahn frei bleibt
LAGE.buesche.forEach(([X, Y, n]) => { if (frei(X, Y, 9)) busch(X, Y, n); });
LAGE.steine.forEach(([X, Y, n]) => stein(X, Y, n));
for (let i = 0; i < 900; i++) { // Wald am Bildrand
  const X = -ox / M - 8 + streu(i, 1, 91) * (b / M + 16), Y = -oy / MY + 8 + streu(i, 2, 92) * (h / MY + 26), aussen = Math.max(Math.abs(X - 240) / 254, Math.abs(Y - 135) / 150), n = Math.floor(streu(i, 3, 93) * 8);
  if (aussen < 0.98 || !frei(X, Y, 18) || ![14, 24, 34, 44].every(q => frei(X, Y - q, 27)) || belegt.some(q => Math.hypot(q[0] - X, (q[1] - Y) * 1.35) < q[2] + (aussen > 1.16 ? 9 : 17))) continue; if ((WUESTE && streu(i, 4, 94) > 0.4) || (STRAND && streu(i, 4, 94) > 0.7)) continue; if (LAGE.deko && (n % 3 || STRAND || WUESTE)) dekoSetzen(HOLZIG[(n + i) % 4], X * M + ox, Y * MY + oy); else baum(X, Y, n);
}
for (let i = 0; i < 200; i++) { const X = -20 + streu(i, 1, 95) * 520, Y = -16 + streu(i, 2, 96) * 306, a = Math.max(Math.abs(X - 240) / 240, Math.abs(Y - 135) / 135); if (a < 0.99 || !frei(X, Y, 14) || belegt.some(q => Math.hypot(q[0] - X, (q[1] - Y) * 1.5) < q[2] + 12)) continue; busch(X, Y, Math.floor(streu(i, 3, 97) * 6)); }
// Blumen in Gruppen
const BLUETE = (KIRSCHE ? [['#ffc4d8', '#fff0f5'], ['#ffffff', '#f4c542'], ['#ffa9c6', '#ffe6ee'], ['#ffe27a', '#f0a63a'], ['#f58fb4', '#ffe27a'], ['#c9a6ee', '#fff0c0']] : HERBST ? [['#e07a2c', '#8c3b1c'], ['#c9472c', '#7a261c'], ['#f0b53c', '#a86a20'], ['#d9662b', '#f3c65a'], ['#b04a2a', '#e59a4a'], ['#f3d469', '#c08a2a']] : [['#ffffff', '#f4c542'], ['#ffe27a', '#f0a63a'], ['#ff9db4', '#ffe27a'], ['#e2788f', '#ffd0a0'], ['#b49be8', '#ffe9a8'], ['#ff9a52', '#ffe27a']]).map(q => q.map(hex));
for (let i = 0; i < 420; i++) { const X = -ox / M + streu(i, 1, 101) * b / M, Y = -oy / MY + streu(i, 2, 102) * h / MY, a = Math.max(Math.abs(X - 240) / 262, Math.abs(Y - 135) / 158); if (a > 1.05 && i % 3 || !frei(X, Y, 8)) continue;
  const [f, m] = BLUETE[Math.floor(streu(i, 3, 103) ** 1.5 * 6)], n = 3 + Math.floor(streu(i, 4, 104) * 5); for (let j = 0; j < n; j++) { const x = Math.round(X * M + ox + (streu(i, j, 105) - 0.5) * 24), y = Math.round(Y * MY + oy + (streu(i, j, 106) - 0.5) * 13), g = streu(i, j, 107); if (d[y * b + x] < HALB + 3 || w[y * b + x] < 1) continue;
    if (STRAND || WUESTE) { if (j > 2) continue; if (g > 0.55) { const k = STRAND ? ['#ffffff', '#f3b9a0', '#e9d2b0'] : ['#a9583a', '#c27248', '#8f4630'], c = hex(k[Math.floor(g * 97) % 3]); setz(x, y, c); setz(x + 1, y, c); setz(x, y - 1, mische(c, hex('#ffffff'), 0.4)); setz(x + 1, y + 1, hex(STRAND ? '#cda76a' : '#9c5a38')); } else if (g > 0.2) for (let q = -2; q <= 2; q++) for (let v = 0; v < 5 - Math.abs(q); v++) setz(x + q + (q > 0 ? v >> 1 : -(v >> 1)), y - v, halme[(q + 5 + v) % 3]); else if (STRAND && g < 0.05) for (const [u, v] of [[0, -2], [0, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [-1, 1], [1, 1], [-2, 2], [2, 2]]) setz(x + u, y + v, hex('#f0834f')); continue; }
    if (EIS) { if (j < 2 && g > 0.3) { const r = 3 + g * 5; for (let v = -3; v <= 1; v++) for (let u = -r; u <= r; u++) if (Math.hypot(u / r, v / 3.4) < 1) setz(x + u, y + v, hex(v < 0 ? '#ffffff' : '#b9cde4')); } else if (j === 3) for (let q = 0; q < 5; q++) setz(x + (q % 3) - 1, y - (q >> 1), hex('#a98a5e')); continue; }
    if (HERBST && g > 0.25) { setz(x, y, f); setz(x + 1, y, f); setz(x + (g > 0.6 ? 1 : 0), y + 1, m); if (g > 0.7) setz(x - 1, y - 1, f); continue; } for (let q = 1; q < 4; q++) setz(x + (g > 0.5 ? 0 : (q > 1 ? 1 : 0)), y + q + 1, halme[g > 0.5 ? 0 : 1]); if (g > 0.35) { for (const [u, v] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) setz(x + u, y + v, f); setz(x, y, m); if (g > 0.8) { setz(x - 1, y - 1, mische(f, px[y * b + x], 0.35)); setz(x + 1, y + 1, mische(f, hex('#c08a90'), 0.4)); } } else { setz(x, y, f); setz(x + 1, y, f); setz(x, y - 1, m); } } }
// Seerosen
for (const [X, Y, r] of LAGE.rosen) ding(-1, () => { const x = X * M + ox, y = Y * MY + oy; for (let j = -r; j <= r; j++) for (let i = -r * 1.6; i <= r * 1.6; i++) { const q = Math.hypot(i / 1.6, j) / r; if (q > 1 || (i > 0 && Math.abs(j) < i * 0.35)) continue; setz(x + i, y + j, hex(q > 0.8 ? '#3f7a4c' : j < 0 ? '#8fbf5a' : '#6ea653')); } if (r > 4.5) { setz(x - 2, y - 2, hex('#ffd3e2')); setz(x - 1, y - 3, hex('#ffffff')); setz(x, y - 2, hex('#ffb3cd')); setz(x - 1, y - 2, hex('#ffe27a')); } });

// ---------- Überführung: die Bahn steigt an, ein Bretterdeck führt über die andere Durchfahrt ----------
const UE = O.ueber, von = UE ? S.mitte - UE.lang : 0, bis = UE ? S.mitte + UE.lang : 0, RD = HALB + 2.2;
if (UE) for (let s = von; s < bis; s += 0.4) { const u = S.hub(s) * 0.9; if (u > 2) for (let e = -RD; e <= RD; e += 0.4) { const q = S.ort(s, e); ab(q.x * M + ox + u * 0.95, q.z * SCHRAEG * MY + oy + u * 0.42 - 1, 0.9); } }
function ueberfuehrung() {
  const kanteY = new Float32Array(b).fill(-1); let x0 = b, x1 = 0; const quer = S.ort(S.mitte, RD).z > S.ort(S.mitte, 0).z ? 1 : -1, bild = (s, e) => { const q = S.ort(s, e); return [q.x * M + ox, q.z * SCHRAEG * MY + oy, S.hub(s)]; }; // quer: Seite zum Betrachter
  for (let s = von; s < bis; s += 0.1) { const [x, y] = bild(s, quer * RD), i = Math.round(x); kanteY[i] = y; x0 = Math.min(x0, i); x1 = Math.max(x1, i); }
  const st = (kanteY[x1] - kanteY[x0]) / (x1 - x0); ebene = (x) => Math.max(1, Math.round(x < x0 ? kanteY[x0] + (x - x0) * st : x > x1 ? kanteY[x1] + (x - x1) * st : kanteY[x]));
  const stein = ['#6f6258', '#94867a', '#ab9d8f', '#c2b5a5', '#d8ccba'].map(hex), untenFrei = (x, z) => { let m = 99; for (let s = S.L * 0.5; s < S.L; s += 1) { const q = S.ort(s, 0); m = Math.min(m, Math.hypot(q.x - x, q.z - z)); } return m < HALB + 4; };
  // Mauer an den Rampen, offener Durchgang unter dem Deck
  const zu = new Map(); for (let s = von; s < bis; s += 0.1) { const [x, y, u] = bild(s, quer * RD), i = Math.round(x); if (zu.has(i)) continue; const q = S.ort(s, quer * RD), auf = untenFrei(q.x, q.z); zu.set(i, auf); if (u < 1) continue;
    if (!auf) for (let j = Math.round(y - u); j <= Math.round(y); j++) { const v = j - y, re = Math.floor((v + 200) / 6), sp = Math.floor((i + (re % 2) * 6) / 12), fu = ((v + 200) % 6) < 1 || (i + (re % 2) * 6) % 12 === 0; setz(i, j, fu ? stein[0] : mische(stein[1 + Math.floor(streu(sp, re, 121) * 3)], stein[4], ((v + 200) % 6) < 2.2 ? 0.45 : 0), 0); } }
  const P = [...zu].sort((a, c) => a[0] - c[0]); for (let i = 1; i < P.length; i++) if (P[i][1] !== P[i - 1][1]) { const x = P[i][0], y = kanteY[x], u = 27, r = P[i][1] ? -1 : 1; for (let v = 0; v < 9; v++) for (let j = 0; j < u + 2; j++) setz(x + r * v, y + r * v * st - j, v === 0 || v === 8 || j % 7 === 0 ? stein[0] : stein[r * v < 0 ? 3 - (v >> 2) : 2 - (v >> 2)], 0); }
  // Fläche
  for (let s = von; s < bis; s += 0.16) { const f = Math.abs(s - S.mitte), u = S.hub(s); for (let e = -RD; e <= RD; e += 0.16) { const [x, y] = bild(s, e), X = Math.round(x), Y = Math.round(y - u); let c; if (f < UE.flach + 5) { const br = Math.floor((s + 500) / 3.4), i = (s + 500) % 3.4; c = i < 0.5 ? holz.d : [hex('#c19860'), hex('#b88d5a'), hex('#ab8054'), hex('#c8a26c')][Math.floor(streu(br, Math.floor(e / 15), 61) * 4)]; if (i >= 0.5 && streu(X, Y >> 1, 62) > 0.94) c = hex('#a37749'); if (S.pfeil(s) && Math.abs(e) < 13.5 && (s + Math.abs(e) * 0.72) % 19 < 4.4) c = mische(c, hex('#fffaf0'), 0.8); } else c = sandFarbe(s, e, X, Y, HALB + 1.2); const l = f < UE.flach + 5 ? 0 : klemm(1 - Math.abs(f - (UE.flach + UE.lang) / 2) / 26) * (s < S.mitte ? -0.1 : 0.12); if (l) c = mische(c, hex(l < 0 ? '#fff6dc' : '#9c7c58'), Math.abs(l)); setz(X, Y, Math.abs(e) > RD - 0.7 ? holz.k : c, 0); } }
  for (let s = von + 14; s < bis - 14; s += 0.1) { const [x, y, u] = bild(s, quer * (RD + 0.2)); if (!zu.get(Math.round(x))) continue; for (let j = 0; j < 8; j++) setz(x, y - u + j, j === 0 ? holz.s : j < 3 ? holz.h : j < 6 ? holz.m : holz.k, 0); } // Tragbalken
  // Geländer: hinten zuerst, damit das vordere darüber liegt
  for (const se of [-quer, quer]) { const n = Math.round(2 * UE.lang / 15.4), Q = []; for (let i = 0; i <= n; i++) { const s = von + (bis - von) * i / n, [x, y, u] = bild(s, se * (RD + (S.hub(s) < 2 ? 3.8 : 0.6))); Q.push([x, y - u, Math.round(y)]); } for (let i = 0; i < n; i++) for (const u of [15, 7]) strich(Q[i][0], Q[i][1] - u, Q[i + 1][0], Q[i + 1][1] - u, 1.7, balken, Math.max(Q[i][2], Q[i + 1][2])); Q.forEach(q => pfosten(q[0], q[1], 21, q[2])); }
  ebene = null;
}

// Schatten einmal auftragen, dann die Dinge
for (let p = 0; p < N; p++) if (schatten[p]) { const wa = w[p] < 0, sa = d[p] < RAND; px[p] = mische(px[p], hex(wa ? '#4f7f90' : sa ? (STRAND ? '#7d5338' : '#9c7c68') : STRAND ? '#c09a63' : WUESTE ? '#9a5636' : KIRSCHE ? '#4f8452' : HERBST ? '#7d6034' : EIS ? '#8ba6cb' : '#4a7750'), schatten[p] * (sa ? 0.62 : 0.86)); }
dinge.sort((a, c) => a[0] - c[0]); for (const q of dinge) q[1](); if (UE) ueberfuehrung();

// ---------- Palette mit 255 Farben, dann ablegen ----------
{
  const Z = new Map(); for (let p = 0; p < N; p++) { const c = px[p] & 0xf8f8f8; const e = Z.get(c) || [0, 0, 0, 0]; const q = rgb(px[p]); e[0] += q[0]; e[1] += q[1]; e[2] += q[2]; e[3]++; Z.set(c, e); }
  const F = [...Z.values()].map(e => [e[0] / e[3], e[1] / e[3], e[2] / e[3], Math.sqrt(e[3])]); let K = [F.reduce((a, c) => a[3] > c[3] ? a : c).slice(0, 3)]; const D = new Float64Array(F.length).fill(1e18);
  while (K.length < 255) { const k = K[K.length - 1]; let m = -1, mw = -1; F.forEach((f, i) => { const e = (f[0] - k[0]) ** 2 + (f[1] - k[1]) ** 2 + (f[2] - k[2]) ** 2; if (e < D[i]) D[i] = e; const g = D[i] * f[3]; if (g > mw) { mw = g; m = i; } }); K.push(F[m].slice(0, 3)); }
  const naechste = (f) => { let m = 0, e = 1e18; for (let i = 0; i < K.length; i++) { const k = K[i], q = (f[0] - k[0]) ** 2 + (f[1] - k[1]) ** 2 + (f[2] - k[2]) ** 2; if (q < e) { e = q; m = i; } } return m; };
  for (let r = 0; r < 8; r++) { const A = K.map(() => [0, 0, 0, 0]); for (const f of F) { const a = A[naechste(f)]; for (let i = 0; i < 3; i++) a[i] += f[i] * f[3]; a[3] += f[3]; } K = K.map((k, i) => A[i][3] ? A[i].slice(0, 3).map(v => v / A[i][3]) : k); }
  const sonne = ([r, g, b]) => { const L = 0.3 * r + 0.59 * g + 0.11 * b, w = g > r && g > b + 18 ? Math.max(0, Math.min(1, (L - 114) / 26)) * (1 - Math.max(0, Math.min(1, (L - 182) / 20))) : 0; return [r + 18 * w, g + 10 * w, b + 3 * w]; }; // Wiese so hell und warm wie in T3 (mittlere Helligkeit 164)
  const merk = new Map(), idx = Buffer.alloc(N); for (let p = 0; p < N; p++) { let m = merk.get(px[p]); if (m === undefined) merk.set(px[p], m = naechste(rgb(px[p]))); idx[p] = m; px[p] = farbe(...sonne(K[m])); }
  K = K.map(sonne);
  const W = Buffer.from(Uint32Array.from(wellen.filter(p => tiefe[p] === 0)).buffer), t = Buffer.from(tiefe.buffer), tl = Buffer.alloc(N * 2); for (let p = 0; p < N; p++) { tl[p] = t[p * 2]; tl[p + N] = t[p * 2 + 1]; } // Tiefe byteweise getrennt, packt besser
  const kopf = Buffer.alloc(8); kopf.writeUInt32LE(W.length / 4, 0); const DL = []; for (let p = 0; p < N; p++) if (deck[p]) DL.push(p); kopf.writeUInt32LE(DL.length, 4); const DP = Buffer.from(Uint32Array.from(DL).buffer), DO = Buffer.from(Uint16Array.from(DL, p => oben[p]).buffer); const pal = Buffer.alloc(256 * 4); K.forEach((k, i) => pal.writeInt32LE(farbe(...k), i * 4)); pal.writeInt32LE(px[0], 255 * 4);
  const roh = Buffer.concat([kopf, pal, idx, tl, W, DP, DO]); fs.writeFileSync(path.join(__dirname, `landschaft-${NR}.bin`), roh); console.log(O.name, 'gepackt', (zlib.deflateRawSync(roh, { level: 9 }).length / 1e6).toFixed(2), 'MB, Wellen', W.length / 4);
}
png(path.join(__dirname, `../pruefbilder/landschaft-${NR}.png`), b, h, px, 1);
