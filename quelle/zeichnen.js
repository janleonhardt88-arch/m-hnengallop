// Alles, was auf dem Bild zu sehen ist. Vorbild für Farben, Licht und Schatten ist T3 (Entwuerfe/Bilder/T3.jpeg)
const FARBE = Object.fromEntries(Object.entries({ dunkel: '#3a2426', papier: '#fbeecb', papierD: '#e6cf9c', holz: '#a46a3c', holzH: '#c48a52', holzM: '#8a5531', holzD: '#5a3421', holzK: '#38201a', weiss: '#ffffff', gold: '#f9cf4a', goldD: '#b9791f', goldH: '#fff2b0', rot: '#d9503c', gruen: '#5da844', gruenD: '#2c5a30', silber: '#d5d9e2', silberD: '#8d94a8', bronze: '#d99760', bronzeD: '#93592f' }).map(([k, v]) => [k, hex(v)]));
const ECKE = { r: 104, k: 37 }, RAND = 13, HOCH = 0.86; // Ecktaste: Viertelkreis in der Bildschirmecke, r Halbmesser, k Halbmesser des Kopfbilds, RAND Breite der Ladeanzeige. HOCH: Höhe im schrägen Blick
const rein = (s, tief, quer = 0) => { const [x, y] = gedreht(quer, -tief, s.dreh); return [s.x + x, s.y + y]; }; // Punkt vor dem Platz, Richtung Tischmitte
const VOLL_AB = R.voll;
const blinkt = () => Math.floor(Z.t * 14) % 2;
// Kleine Zeichnungen aus Buchstaben, mit geglätteten Schrägen vergrößert
function zeichnung(zeilen, farben, zoom, ax, ay, dreh = 0) { const K = Object.keys(farben); let B = zeilen.map(r => Uint8Array.from(r, c => c === '.' ? 0 : K.indexOf(c) + 1)); for (const n of STUFEN[zoom]) B = groesserMal(B, n); return Int32Array.from(B.flatMap((r, j) => [...r].flatMap((c, i) => c ? [...gedreht(i - ax * zoom, j - ay * zoom, dreh), farben[K[c - 1]]] : []))); }

// ---------- Pferde ----------
const KOPFE = {}; // runde Kopfbilder für Tasten und Listen, als Stempel je Drehung
function ecktaste(s, art, malen) { // Viertelkreis in der Ecke: außen die Rinne der Ladeanzeige, innen Farbe. malen bekommt den Mittelpunkt des Kopfbilds
  const R = ECKE.r, [aussen, rinne, innen] = art.farben; for (let k = 0; k < 5; k++) ringViertel(s, R + 7 - k, 1, FARBE.dunkel, 0.1 + k * 0.05);
  kachel('e' + s.i + art.name, s.ex, s.ey, R + 2, (u, v) => { scheibe(u, v, R + 2, FARBE.holzK); scheibe(u, v, R, aussen); scheibe(u, v, R - 2, rinne); scheibe(u, v, R - RAND, aussen); scheibe(u, v, R - RAND - 2, innen); malen(u + s.x - s.ex, v + s.y - s.ey); });
}
const VIERTEL = (s) => s.sy < 0 ? (s.sx > 0 ? 0 : 0.75) : (s.sx > 0 ? 0.25 : 0.5); // Anfang des sichtbaren Bogens, im Uhrzeigersinn ab oben
const BOGEN = new Map();
function ringViertel(s, r, d, c, a = 1, anteil = 1) { // Bogen in der Ecke, füllt sich vom unteren Bildrand des Spielers her
  const v = VIERTEL(s), k = r * 100 + d + '/' + v; let L = BOGEN.get(k);
  if (!L) { L = []; for (let j = 0; j <= r; j++) for (let i = 0; i <= r; i++) { const q = i * i + j * j; if (q > (r + 0.35) ** 2 || q <= (r - d + 0.35) ** 2) continue; L.push(i * s.sx, j * s.sy, Math.atan2(j, i) / (Math.PI / 2)); } BOGEN.set(k, L = Float32Array.from(L)); }
  for (let q = 0; q < L.length; q += 3) if (L[q + 2] <= anteil) a >= 1 ? setz(s.ex + L[q], s.ey + L[q + 1], c) : misch(s.ex + L[q], s.ey + L[q + 1], c, a);
}
function kopfRund(i, x, y, r, dreh, rand, grund, hell = 0) { kachel('k' + i + '/' + r + '/' + dreh + '/' + rand + hell, x, y, r + rand + hell, (u, v) => { if (hell) scheibe(u, v, r + rand + hell, FARBE.weiss); scheibe(u, v, r + rand, TIEF[i]); kopfMalen(i, u, v, r, dreh, grund); }); }
function kopfMalen(i, x, y, r, dreh = 0, grund) {
  if (grund !== undefined) scheibe(x, y, r, grund); const k = i + '/' + r + '/' + dreh;
  if (!KOPFE[k]) {
    const { n, px } = kopfBild(i, r), S = []; for (let q = 0; q < px.length; q++) { const a = q % n - r, b = (q / n | 0) - r; if (px[q] && (b < 0 || a * a + b * b <= (r + 0.35) ** 2)) S.push(...gedreht(a, b, dreh), px[q]); } // Ohren und Strähnen dürfen über den Rand ragen
    KOPFE[k] = Int32Array.from(S);
  }
  stempeln(KOPFE[k], Math.round(x), Math.round(y));
}
// Lichtspur nach einem Schub: drei wehende Bänder mit hellem Kern, wie hinter dem blauen und dem rosa Pferd in T3
const GLUT = [[1, 0.9, 0.62, 0.3], [0.85, 0.5, 0.16, 0], [0.75, 0.36, 0, 0], [0.26, 0.24, 0.2, 0.16, 0.11, 0.06, 0.03]]; // Deckkraft von der Mitte nach außen, je Band
function spurMalen(p) {
  const D = BILD.deck, S = p.spur, n = S.length, c = LICHT[p.pferd], hell = mischwert(c, FARBE.weiss, 0.8); if (n < 3) return;
  for (const k of p.nurVoll ? [3, 2, 1, 0] : [3, 1, 0]) {
    let vx = 0, vy = 0, X0 = -1, Y0 = -1; const w = [0, 2.3, 4.1, 0.6][k], weit = [2.5, 7, 8.5, 1][k], br = GLUT[k].length - 1, hof = k === 3;
    for (let i = 0; i < n; i++) {
      const q = S[i], unten = D && !q.o, a = Math.min(1, (1 - i / n) * 1.35) * q.k * (p.nurVoll ? 1 : 0.7), u = Math.sin(q.n * 0.3 + w - Z.t * 3) * weit * (0.3 + i / n), x = q.x + q.nx * u, y = q.y - 9 + q.ny * u + i * 0.12;
      if (i && a > 0.05) {
        const steil = Math.abs(y - vy) > Math.abs(x - vx), m = Math.max(1, Math.ceil(Math.max(Math.abs(x - vx), Math.abs(y - vy))));
        for (let j = 0; j < m; j++) { const X = Math.round(vx + (x - vx) * j / m), Y = Math.round(vy + (y - vy) * j / m); if (steil ? Y === Y0 : X === X0) continue; X0 = X; Y0 = Y; if (unten && X >= 0 && Y >= 0 && X < BILD.b && Y < BILD.h && D[Y * BILD.b + X] && BILD.tiefe[Y * BILD.b + X] > q.f) continue; for (let e = -br; e <= br; e++) { const g = GLUT[k][Math.abs(e)] * a; if (g > 0.02) misch(steil ? X + e : X, steil ? Y : Y + e, e || hof ? c : hell, g); } }
      }
      vx = x; vy = y;
    }
  }
}
const ladestand = (p) => p.halten && p.atem <= 0 ? Math.min(1.2, p.laden) : 0;
const ELLIPSEN = new Map(); // Randpunkte [x, y, Anteil im Uhrzeigersinn ab hinten]
function ellipse(rx, ry) {
  const k = rx * 1000 + ry; if (ELLIPSEN.has(k)) return ELLIPSEN.get(k); const L = [], da = new Set(), n = Math.ceil(rx * 9);
  for (let i = 0; i < n; i++) { const w = i / n * 6.28319, x = Math.round(Math.sin(w) * rx), y = Math.round(-Math.cos(w) * ry), q = x * 1000 + y; if (!da.has(q)) { da.add(q); L.push(x, y, i / n); } } ELLIPSEN.set(k, L); return L;
}
const RX = 32, RY = 14;
function boden(x, y, c, a, fuss) { if (x < 0 || y < 0 || x >= BILD.b || y >= BILD.h) return; const p = y * BILD.b + x; if (EBENE[p] <= fuss) BILD.px[p] = a >= 1 ? c : mischwert(BILD.px[p], c, a); } // Licht am Boden verschwindet hinter Zaun und Stroh
function standflaeche(x, y, rx, ry, c, a, fuss) { for (let j = -ry; j <= ry; j++) { const w = Math.floor(rx * Math.sqrt(1 - j * j / (ry * ry))); for (let i = -w; i <= w; i++) boden(x + i, y + j, c, a, fuss); } } // dunkler Boden unter dem eigenen Tier, davor steht auch helles Fell klar
function nase(p, o, rx, ry) { // Spitze am Ring: dorthin läuft mein Tier
  const l = Math.hypot(o.rx, o.rz * SCHRAEG) || 1, u = o.rx / l, v = o.rz * SCHRAEG / l, ab = 1 / Math.hypot(u / rx, v / ry), x = o.x + u * ab, y = o.y + v * ab, fz = Math.round(o.f), c = LICHT[p.pferd], d = TIEF[p.pferd];
  for (let j = -18; j <= 18; j++) for (let i = -18; i <= 18; i++) { const vor = i * u + j * v, quer = Math.abs(i * v - j * u); if (vor < -4) continue; if (quer * 1.7 <= 13 - vor) boden(Math.round(x) + i, Math.round(y) + j, c, 1, fz + 12); else if (quer * 1.7 <= 17 - vor) boden(Math.round(x) + i, Math.round(y) + j, d, 1, fz + 12); }
}
function bodenring(p, o) { // dünner Ring in Sitzfarbe unter dem eigenen Tier
  if (!p.sitz) return; const x = Math.round(o.x), y = Math.round(o.y), fz = Math.round(o.f), E = ellipse(RX, RY), c = LICHT[p.pferd], d = TIEF[p.pferd];
  standflaeche(x, y, RX, RY, d, 0.2, fz); if (ladestand(p) <= 0.06) nase(p, o, RX, RY);
  for (let k = 0; k < E.length; k += 3) { boden(x + E[k], y + E[k + 1] + 2, d, 0.9, fz); boden(x + E[k], y + E[k + 1] - 1, d, 0.75, fz); } for (let k = 0; k < E.length; k += 3) { boden(x + E[k], y + E[k + 1], c, 1, fz); boden(x + E[k], y + E[k + 1] + 1, c, 1, fz); }
}
// Laden: der Lichtring schließt sich um das Pferd. Voll: er brennt wie in T3. Hintere Hälfte hinter dem Pferd, vordere davor
function ladering(p, o, vorn) {
  const c = ladestand(p); if (c <= 0.06) return; const voll = c >= R.voll, l = Math.min(1, c), x = Math.round(o.x), y = Math.round(o.y), fz = Math.round(o.f), rx = RX + 3 + Math.round(l * 9), ry = RY + 2 + Math.round(l * 4), E = ellipse(rx, ry), f = LICHT[p.pferd], hell = mischwert(f, FARBE.weiss, voll ? (blinkt() ? 0.95 : 0.7) : 0.55), satt = mischwert(f, TIEF[p.pferd], 0.22), t = Z.t;
  if (!vorn) { standflaeche(x, y, rx, ry, TIEF[p.pferd], 0.1 + 0.12 * l, fz); if (p.sitz) nase(p, o, rx + 2, ry + 2); }
  for (let k = 0; k < E.length; k += 3) {
    const u = E[k], v = E[k + 1], q = E[k + 2]; if ((v > 0) !== vorn) continue; const an = voll || Math.abs(((q + 0.5) % 1) - 0.5) < l / R.voll * 0.5; // schließt sich von hinten nach vorn
    if (!an) { boden(x + u, y + v, f, 0.45, fz); continue; }
    boden(x + u, y + v, hell, 1, fz); boden(x + u, y + v + 1, hell, 1, fz); boden(x + u, y + v + 2, f, 1, fz); boden(x + u, y + v - 1, f, 1, fz); boden(x + u, y + v + 3, TIEF[p.pferd], 0.8, fz); boden(x + u, y + v - 2, TIEF[p.pferd], 0.6, fz); if (voll) { boden(x + u, y + v + 4, f, 0.35, fz); boden(x + u, y + v + 5, f, 0.18, fz); }
    const h = (voll ? 17 : 4) * Math.max(0, Math.sin(u * 0.62 + t * 9 + v) * 0.5 + Math.sin(u * 0.27 - t * 13) * 0.55 + 0.12); for (let j = 2; j < h; j++) boden(x + u + Math.round(Math.sin(t * 8 + j * 0.5)), y + v - j, j < h * 0.45 ? hell : j < h * 0.8 ? f : satt, 1 - j / h * 0.5, fz);
  }
}
function schein(p, o) { // weiches Licht, vor allen Pferden gemalt, damit es keines überstrahlt
  const l = Math.min(1, ladestand(p)); if (l <= 0.3) return; const r = Math.round(24 + l * 21), x = Math.round(o.x), y = Math.round(o.y) - 16;
  const c = LICHT[p.pferd], k = 0.24 * l, rr = r * r, { b, h, px } = BILD; for (let j = Math.max(-r, -y); j <= r && y + j < h; j++) { const w = Math.floor(Math.sqrt(rr - j * j)), z = (y + j) * b + x; for (let i = Math.max(-w, -x); i <= w && x + i < b; i++) px[z + i] = mischwert(px[z + i], c, (1 - (i * i + j * j) / rr) * k); }
}
function bildVon(p) { // welches Bild zeigt das Pferd gerade
  const c = ladestand(p), st = Math.min(1, p.schub / 75), a = p.pferd * JE;
  if (p.torkel > 0) { const g = Math.atan2(p.bz, p.bx) + (1 - p.torkel / p.torkelGesamt) * 6.283 * (p.nr % 2 ? 1 : -1) + Math.sin(Z.t * 16) * 0.3, x = Math.cos(g), z = Math.sin(g); return { nr: a + 650 + 6 + Math.max(-6, Math.min(6, Math.round(Math.atan2(z * SCHRAEG, Math.abs(x)) / (Math.PI / 12)))), links: x < 0, hoch: Math.abs(Math.sin(Z.t * 9)) * 7, T: 0 }; }
  if (p.v < 9 && !Z.rennen.los) return { nr: a + 663 + Math.floor(Z.t * 7 + p.nr * 1.7) % 6, links: p.bx < 0, hoch: 0, T: c >= R.voll ? 1 + blinkt() * 2 : 0 };
  const z = st > 0.3 ? 4 : c >= R.voll ? 3 : c > 0.5 ? 2 : c > 0.22 ? 1 : 0;
  return { nr: a + z * 130 + (p.wi + 6) * 10 + Math.floor(p.phase * 10) % 10, links: p.bx < 0, hoch: 0, T: c >= R.voll ? (blinkt() ? 3 : 2) : c > 0.45 || st > 0.35 ? 1 : 0 };
}
function rennpferd(p, o, B) {
  pferdUmriss(B.nr, B.links, o.x, o.y - B.hoch * HOCH, TIEF[p.pferd], Math.round(o.f));
  pferdEinsetzen(B.nr, B.links, o.x, o.y - B.hoch * HOCH, TAFEL[p.pferd][B.T], Math.round(o.f));
  if (p.torkel > 0) { const [kx, ky] = kopfStelle(B.nr); for (let i = 0; i < 4; i++) { const w = Z.t * 7 + i * 1.57; stern(o.x + (B.links ? -kx : kx) + Math.cos(w) * 15, o.y + ky - 14 - B.hoch + Math.sin(w) * 5, i % 2 ? FARBE.gold : FARBE.weiss); } }
}
function zeiger(i, x, y, l = -1) { // hier läuft mein Pferd. Beim Laden (l 0 bis 1) füllt sich der Pfeil von der Spitze her, voll blinkt er
  x = Math.round(x); y = Math.round(y); const voll = l >= 1, r = l < 0 ? 10 : 12, c = voll && blinkt() ? FARBE.weiss : LICHT[i], h = r - 3; if (voll) y -= 2 + blinkt() * 2;
  for (let j = 0; j < r + 2; j++) kasten(x - r + j, y + j, 2 * (r - j) + 1, 1, voll ? FARBE.holzK : TIEF[i]); for (let j = 0; j < h; j++) kasten(x - h + j, y + 2 + j, 2 * (h - j) + 1, 1, l < 0 || (h - j) / h <= l + 0.05 ? (j ? c : mischwert(c, FARBE.weiss, 0.6)) : mischwert(TIEF[i], FARBE.holzK, 0.4));
}
function jetzt(i, x, y) { // jetzt loslassen: volle Mähne auf den Pfeilen
  x = Math.round(x); y = Math.round(y) - 3 - blinkt() * 2; for (let j = 0; j < 8; j++) kasten(x - 7 + j, y + 10 + j, 15 - 2 * j, 1, LICHT[i]); scheibe(x, y, 14, TIEF[i]); scheibe(x, y, 13, LICHT[i]); scheibe(x, y, 10, FARBE.weiss); scheibe(x, y, 9, FARBE.gruen);
  for (const [a, b] of HAKEN) for (const [e, g] of [[0, 0], [1, 0], [0, 1], [1, 1]]) setz(x + Math.trunc(a * 1.6) + e, y + Math.trunc(b * 1.6) + g, FARBE.weiss);
}
function stern(x, y, f) { x = Math.round(x); y = Math.round(y); kasten(x - 2, y, 5, 1, f); kasten(x, y - 2, 1, 5, f); kasten(x - 1, y - 1, 3, 3, f); }
const STAUB_H = hex('#fff6de'), STAUB_M = hex('#f3e4c0'), STAUB_D = hex('#c9a877'), WOLKE_M = hex('#eef0f4'), WOLKE_D = hex('#b9bccb');
function funkeMalen(f) {
  const x = Math.round(f.x), y = Math.round(f.y - f.h * HOCH), a = Math.min(1, f.t * 5);
  if (f.art === 'staub') { const q = f.t / f.T, r = f.gr * (1.7 - q * 0.9), b = Math.min(0.8, q * 1.1); scheibe(x, y + 1, r, STAUB_D, b * 0.55); scheibe(x, y, r * 0.85, STAUB_M, b * 0.8); scheibe(x - 1, y - 1, r * 0.55, STAUB_H, b); }
  else if (f.art === 'wolke') { const q = f.t / f.T, r = f.gr * (1.8 - q), b = Math.min(0.92, q * 1.6); scheibe(x + 1, y + 2, r, WOLKE_D, b * 0.8); scheibe(x, y, r * 0.92, WOLKE_M, b); scheibe(x - 1, y - 1, r * 0.62, FARBE.weiss, b); }
  else if (f.art === 'licht') { setz(x, y, f.c); misch(x, y - 1, f.c, 0.7 * a); misch(x, y + 1, f.c, 0.7 * a); misch(x + 1, y, f.c, 0.7 * a); misch(x - 1, y, f.c, 0.7 * a); }
  else if (f.art === 'konfetti') { const s = Math.sin(f.w + Z.t * 9) > 0; kasten(x, y, s ? f.gr : 2, s ? 2 : f.gr, f.c, a); }
  else kasten(x, y, 2, 2, f.c, a);
}
const FALTER = [[96, 214, '#f7c948'], [205, 30, '#f08ab8'], [330, 128, '#fff6dc'], [446, 120, '#6fb6e0'], [22, 170, '#fff6dc'], [246, 250, '#f7c948']].map(([x, y, c]) => [x, y, hex(c), hex('#5a3421')]);
function falterMalen() {
  FALTER.forEach(([X, Y, c, k], i) => {
    const t = Z.t * 0.35 + i * 7, x = Math.round((X + Math.sin(t * 1.3) * 16 + Math.sin(t * 3.7) * 5) * M) + BILD.ox, y = Math.round((Y + Math.sin(t * 1.9) * 7 + Math.cos(t * 5) * 2) * M) + BILD.oy, auf = Math.floor(Z.t * 9 + i) % 3;
    setz(x, y, k); setz(x, y + 1, k); for (const e of auf ? [-1, 1] : [1]) { setz(x + e, y - 1, c); setz(x + e, y, c); if (auf === 2) { setz(x + 2 * e, y - 1, c); setz(x + 2 * e, y - 2, c); } else setz(x + e, y - 2, c); }
  });
}

const LAUB = ['#e07a2c', '#c9472c', '#f0b53c', '#d9662b', '#f3d469'].map(hex), BLUETEN = ['#ffc4d8', '#ffffff', '#ffa9c6', '#ffe0ea', '#f58fb4'].map(hex), MOEWE = [hex('#ffffff'), hex('#8c9bb0'), hex('#f5a53a')], STEPPE = ['#8a5a2c', '#b9803f', '#d3a35c'].map(hex);
function moewenMalen() { // Strand: drei Möwen segeln über die Bucht, ihr Schatten läuft mit
  const { b, h } = BILD; for (let i = 0; i < 3; i++) { const t = Z.t * (22 + i * 5) + i * 370, x = Math.round(t % (b + 120)) - 60, y = Math.round(h * (0.1 + i * 0.13) + Math.sin(Z.t * 0.5 + i * 2) * 14), auf = Math.sin(Z.t * 7 + i * 2) * (Math.sin(Z.t * 0.6 + i) > -0.2 ? 1 : 0.15);
    for (let u = -7; u <= 7; u++) misch(x + u + 16, y + 34, FARBE.dunkel, 0.16); for (const e of [-1, 1]) for (let u = 1; u <= 10; u++) { const v = Math.round(-auf * u * 0.55 - (u < 5 ? u * 0.4 : 2 - (u - 5) * 0.35)); kasten(x + e * u, y + v, 1, u < 7 ? 2 : 1, MOEWE[u > 7 ? 1 : 0]); } kasten(x - 4, y - 1, 8, 3, MOEWE[0]); kasten(x + 4, y - 2, 3, 3, MOEWE[0]); kasten(x + 7, y - 1, 2, 1, MOEWE[2]); kasten(x - 6, y, 2, 2, MOEWE[1]); }
}
function steppeMalen() { // Wüste: zwei Steppenläufer rollen hinter dem Zaun vorbei
  const { b } = BILD; for (let i = 0; i < 2; i++) { const t = Z.t * (34 + i * 9) + i * 520, x = Math.round(t % (b + 90)) - 45, boden = BILD.oy + Math.round((i ? 262 : 14) * MY), y = boden - 7 - Math.round(Math.abs(Math.sin(Z.t * 3.1 + i)) * 9), w = Z.t * 5 + i;
    for (let u = -7; u <= 7; u++) misch(x + u + 4, boden, FARBE.dunkel, 0.25); for (let v = -7; v <= 7; v++) for (let u = -7; u <= 7; u++) { const q = Math.hypot(u, v); if (q > 7.3) continue; const s = Math.sin(Math.atan2(v, u) * 3 + w + q * 0.9), n = zahlAus(u + 20, v + 20); if (q > 6 ? n > 0.45 : s > 0.1 || n > 0.8) setz(x + u, y + v, STEPPE[q > 5.5 ? 0 : s > 0.6 ? 2 : 1]); } }
}
function wetterMalen() { // Herbst: Blätter segeln. Kirschblüte: Blütenblätter. Schnee: Flocken fallen, nahe größer und schneller
  const { b, h } = BILD, eis = ORT.thema === 'schnee', bluete = ORT.thema === 'kirsche', n = Math.round(b * h / (eis ? 5200 : bluete ? 9000 : 16000)); for (let i = 0; i < n; i++) { const nah = zahlAus(i, 3), v = (eis ? 16 : 13) + nah * 20, x = ((zahlAus(i, 1) * b + Z.t * (eis ? 6 : 15) + Math.sin(Z.t * (0.7 + nah) + i) * (eis ? 7 : 16)) % (b + 20) + b + 20) % (b + 20) - 10, y = (zahlAus(i, 2) * h + Z.t * v) % (h + 12) - 6;
    if (eis) { kasten(Math.round(x), Math.round(y), nah > 0.55 ? 2 : 1, nah > 0.55 ? 2 : 1, FARBE.weiss, 0.65 + nah * 0.3); continue; } const q = Math.sin(Z.t * 3 + i * 2), c = (bluete ? BLUETEN : LAUB)[i % 5], X = Math.round(x), Y = Math.round(y); if (bluete) { kasten(X, Y, q > 0 ? 3 : 2, 2, c); if (q > 0.4) setz(X + 1, Y - 1, c); continue; } if (q > 0.3) { kasten(X - 1, Y, 4, 2, c); setz(X, Y - 1, c); setz(X + 1, Y + 2, mischwert(c, FARBE.dunkel, 0.3)); } else if (q > -0.4) { kasten(X, Y - 1, 2, 4, c); setz(X + 2, Y, mischwert(c, FARBE.dunkel, 0.3)); } else kasten(X - 1, Y, 3, 1, mischwert(c, FARBE.dunkel, 0.2)); }
}

// ---------- Tafeln und Plätze ----------
const BRETTER = new Map();
function tafel(x, y, b, h) { // Holzrahmen aus Brettern mit Maserung, innen Papier
  const F = FARBE; kasten(x + b - 7, y + 9, 12, h - 16, F.dunkel, 0.3); kasten(x + 9, y + h - 7, b - 6, 13, F.dunkel, 0.3); balken(x, y, b, h, 7, F.holzK); balken(x + 2, y + 2, b - 4, h - 4, 6, F.holzM);
  const k = b * 1000 + h; if (!BRETTER.has(k)) {
    const L = []; for (let j = 2; j < h - 2; j++) for (let i = 2; i < b - 2; i++) {
      const re = Math.min(i, b - 1 - i), un = Math.min(j, h - 1 - j), rand = Math.min(re, un); if (rand > 11 || (re < 5 && un < 5)) continue;
      const [u, v] = un <= re ? [i, j] : [j + 77, i], w = zahlAus((u / 19) | 0, v * 7 + (u % 19 > 9 ? 3 : 0)); L.push(i, j, rand === 2 ? F.holzH : rand === 11 ? F.holzD : w > 0.82 ? F.holzD : w > 0.55 ? F.holz : w < 0.12 ? F.holzH : F.holzM);
    } BRETTER.set(k, Int32Array.from(L));
  }
  stempeln(BRETTER.get(k), x, y); balken(x + 12, y + 12, b - 24, h - 24, 3, F.papierD); balken(x + 14, y + 14, b - 28, h - 28, 3, F.papier);
  for (const [u, v] of [[6, 6], [b - 9, 6], [6, h - 9], [b - 9, h - 9]]) { kasten(x + u, y + v, 3, 3, F.holzK); setz(x + u, y + v, F.goldH); }
}
function schild(w, x, y, d, grund, f = FARBE.weiss, zoom = 2) { // Wort auf eigenem Grund, damit es auf Zaun und Wiese lesbar bleibt
  const um = /[ÄÖÜ]/i.test(w) ? 2 * zoom - 1 : 0, B = textBreite(w, zoom) + 6 + 4 * zoom, H = 7 * zoom + 8 + um, b = d % 2 ? H : B, h = d % 2 ? B : H, u = Math.round(x - b / 2), v = Math.round(y - h / 2), [tx, ty] = gedreht(0, um >> 1, d);
  balken(u + 1, v + 3, b, h, 6, FARBE.dunkel, 0.3); balken(u, v, b, h, 6, mischwert(grund, FARBE.holzK, 0.45)); balken(u + 1, v + 1, b - 2, h - 2, 5, grund); text(w, x + tx, y + ty, f, { dreh: d, zoom });
}
function muenze(x, y) { scheibe(x, y, 7, FARBE.goldD); scheibe(x, y, 6, FARBE.gold); kasten(Math.round(x) - 2, Math.round(y) - 3, 2, 6, FARBE.goldH); }
function marke(i, x, y, r = 7) { scheibe(x, y, r, TIEF[i]); scheibe(x, y, r - 2, LICHT[i]); }
const HAKEN = [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]];
const HAND = ['....kk.......', '...kwwk......', '...kwwk......', '...kwwk......', '...kwwkkk....', '...kwwkwwkkk.', '...kwwwwwwwwk', '.kkkwwwwwwwwk', 'kwwkwwwwwwwwk', 'kwwwwwwwwwwwk', '.kwwwwwwwwwwk', '..kwwwwwwwwwk', '..kwwwwwwwwk.', '...kwwwwwwwk.', '...kwwwwwwwk.', '...kkkkkkkkk.'];
const HAENDE = [0, 1, 2, 3].map(d => zeichnung(HAND, { k: FARBE.dunkel, w: FARBE.weiss }, 3, 4, 0, d));
const hinweis = (s) => !s.kennt && Math.floor((Z.t - Math.max(Z.t0, s.sprung)) / 1.8) % 2 === 0; // erst das Wechseln zeigen, dann das Bestätigen
// Alles Weitere eines Platzes steht neben seiner Taste am Bildschirmrand. ab: Abstand von der Taste, zeile 0 liegt am Rand
const neben = (s, ab, tief) => [s.ex + s.sx * (ECKE.r + ab), s.ey + s.sy * tief];
function schildNeben(s, w, zeile, grund, f = FARBE.weiss, ab = 10, zoom = 2) { w = sag(w); const [x, y] = neben(s, ab + ((textBreite(w, zoom) + 6 + 4 * zoom) >> 1), (zoom > 2 ? 19 : 15) + zeile * 24); schild(w, x, y, s.dreh, grund, f, zoom); }
// Einstellkarte eines Platzes: Balken in Sitzfarbe, jede Möhre hängt ein orangenes Stück an. In Richtung des Spielers gedreht
const MOEHRE_KLEIN = [0, 2].map(d => zeichnung(['...g.g.', '....g..', '..koog.', '.koOok.', 'koOok..', 'kook...', '.kk....'], { g: hex('#5da844'), k: hex('#7a3a12'), o: hex('#ee8534'), O: hex('#ffbe78') }, 2, 3, 3, 0, d));
const KARTEN_WORT = ['TEMPO', 'AUFLADEN', 'SCHUB'];
function karteMalen(s) {
  const i = s.pferd, B = KARTE.b, H = KARTE_H, [cx, cy] = kartenMitte(s), d = s.dreh ? -1 : 1, X = cx - (B >> 1), Y = cy - (H >> 1);
  const feld = (u, v, b, h, c, a) => kasten(d > 0 ? X + u : X + B - u - b, d > 0 ? Y + v : Y + H - v - h, b, h, c, a), ort = (u, v) => d > 0 ? [X + u, Y + v] : [X + B - 1 - u, Y + H - 1 - v];
  balken(X + 1, Y + 3, B, H, 6, FARBE.dunkel, 0.3); balken(X, Y, B, H, 6, FARBE.holzK); balken(X + 2, Y + 2, B - 4, H - 4, 5, TIEF[i]); feld(4, KARTE.kopf, B - 8, H - KARTE.kopf - 4, FARBE.papier);
  text(s.gelegt < 0 && Math.floor(Z.t / 1.6) % 2 ? sag('ANTIPPEN') : sag('MÖHREN'), ...ort(B >> 1, 14), FARBE.weiss, { dreh: s.dreh });
  const frisch = Z.t - s.gelegt; for (let z = 0; z < 3; z++) {
    const v = KARTE.kopf + z * KARTE.zeile, m = s.moehren.filter(q => q === z).length, w = PFERDE[i].werte[z]; if (z) feld(8, v, B - 16, 1, FARBE.papierD); if (frisch < 0.25 && s.moehren[1] === z && s.von !== z) feld(4, v + 1, B - 8, KARTE.zeile - 1, FARBE.goldH);
    text(sag(KARTEN_WORT[z]), ...ort(9 + (textBreite(sag(KARTEN_WORT[z]), 2) >> 1), v + 10), FARBE.holzD, { dreh: s.dreh });
    for (let q = 0; q < 7; q++) { const u = 9 + q * 17, voll = q < w, moe = !voll && q < w + m; feld(u, v + 20, 15, 10, voll || moe ? FARBE.holzK : FARBE.papierD); if (voll || moe) { feld(u + 1, v + 21, 13, 8, moe ? KARTEN_O : mischwert(LICHT[i], TIEF[i], 0.12)); feld(u + 1, v + 21, 13, 3, moe ? KARTEN_OH : mischwert(LICHT[i], FARBE.weiss, 0.5)); } else feld(u + 1, v + 21, 13, 8, FARBE.papier); }
  }
  const stelle = (z, n) => [16 + (PFERDE[i].werte[z] + n) * 17, KARTE.kopf + z * KARTE.zeile + 24]; // die Möhren liegen auf den Balken und fliegen beim Umlegen herüber
  s.moehren.forEach((z, k) => { const n = k && s.moehren[0] === z ? 1 : 0; let [u, v] = stelle(z, n); if (k && frisch < 0.35 && s.von !== z) { const [a, b] = stelle(s.von, s.moehren[0] === s.von ? 1 : 0), q = 1 - (1 - frisch / 0.35) ** 2; v = Math.round(b + (v - b) * q - Math.sin(q * Math.PI) * 14); u = Math.round(a + (u - a) * q); } else if (s.von === z && frisch < 0.3) u += Math.round(Math.sin(frisch * 42) * 2); else if (s.gelegt < 0) v -= Math.round(Math.abs(Math.sin(Z.t * 4 + k)) * 3); stempeln(MOEHRE_KLEIN[s.dreh ? 1 : 0], ...ort(u, v)); });
}
const KARTEN_O = hex('#ee8534'), KARTEN_OH = hex('#ffbe78');
function platzMalen(s) {
  const t = Z.t, { x, y, dreh: d, pferd: i } = s, frisch = Math.max(Z.t0, s.sprung), R = ECKE.r;
  if (i < 0) {
    if (Z.modus !== 'plaetze') return; const g = Math.round(Math.sin(t * 3 + s.i) * 1.5 + 1.5);
    ecktaste(s, { name: 'plus', farben: [FARBE.weiss, FARBE.gruenD, FARBE.gruen] }, () => { }); kasten(x - 20 - g, y - 4, 41 + 2 * g, 9, FARBE.weiss); kasten(x - 4, y - 20 - g, 9, 41 + 2 * g, FARBE.weiss); return;
  }
  const p = Z.modus === 'rennen' && pferdVon(s), an = (tief, quer, f) => f(...rein(s, tief, quer)), hell = s.unten;
  ecktaste(s, { name: i + (hell ? 'an' : 'aus'), farben: [LICHT[i], mischwert(TIEF[i], FARBE.holzK, 0.35), hell ? mischwert(LICHT[i], FARBE.weiss, 0.45) : mischwert(LICHT[i], TIEF[i], 0.42)] }, (u, v) => { scheibe(u, v, ECKE.k + 3, TIEF[i]); kopfMalen(i, u, v, ECKE.k, d, hell ? FARBE.weiss : FARBE.papier); });
  if (p && p.halten && p.laden > 0) { const l = Math.min(1, p.laden / VOLL_AB), voll = l >= 1, k = voll && blinkt() ? FARBE.weiss : mischwert(LICHT[i], FARBE.weiss, 0.35); ringViertel(s, R - 2, RAND - 2, k, 1, l); if (voll) for (let q = 0; q < 6; q++) ringViertel(s, R + 8 - q, 1, k, 0.2 + q * 0.13); }
  if (!p && s.unten && !s.verbraucht) ringViertel(s, R - 2, RAND - 2, FARBE.gold, 1, Math.min(1, (t - s.seit) / HALTEN_FERTIG)); else if (s.bereit) ringViertel(s, R - 2, RAND - 2, FARBE.gruen);
  if (!s.bereit && !s.unten && (Z.modus === 'plaetze' || Z.modus === 'tipp') && t - frisch > 0.3) { const halten = !hinweis(s), w = ((t - frisch) / 1.8) % 1, ab = halten ? w > 0.15 && w < 0.85 : w > 0.35 && w < 0.5; if (halten && ab) ringViertel(s, R - 2, RAND - 2, FARBE.gold, 1, Math.min(1, (w - 0.15) / 0.55)); an(ab ? -14 : -6, 14, (u, v) => stempeln(HAENDE[d], u, v)); }
  if (s.bereit) an(20, 20 * s.sx * (d ? -1 : 1), (u, v) => { scheibe(u, v, 15, FARBE.gruenD); scheibe(u, v, 14, FARBE.weiss); scheibe(u, v, 12, FARBE.gruen); for (const [a, b] of HAKEN) for (let e = -1; e < 2; e++) for (let g = -1; g < 2; g++) { const [m, n] = gedreht(a * 2 + e, b * 2 + g, d); setz(u + m, v + n, FARBE.weiss); } });
  if (karteOffen(s)) karteMalen(s); const auftrag = (zeile, ab) => s.bereit ? schildNeben(s, 'FERTIG!', zeile, FARBE.gruenD, FARBE.weiss, ab) : schildNeben(s, hinweis(s) ? 'TIPPEN = WECHSELN' : 'HALTEN = FERTIG', zeile, FARBE.dunkel, FARBE.gold, ab);
  if (Z.modus === 'plaetze') { schildNeben(s, PFERDE[i].name, 2, TIEF[i], FARBE.weiss, 2); schildNeben(s, PFERDE[i].kurz, 1, TIEF[i], FARBE.weiss, 7); auftrag(0, 10); }
  else if (Z.modus === 'tipp') {
    const b = t - s.sprung < 0.15 ? 3 : 0, [u, v] = neben(s, 34, 30); if (b) scheibe(u, v, 27 + b, FARBE.weiss); kopfRund(s.tipp, u, v, 23, d, 2, LICHT[s.tipp], 2); schildNeben(s, sag('TIPP: ') + sag(PFERDE[s.tipp].name), 1, TIEF[i], FARBE.weiss, 66); auftrag(0, 66);
  } else if (p) {
    if (!Z.rennen.los && Z.erstes) { schildNeben(s, 'HALTEN: KRAFT LÄDT', 1, TIEF[i]); schildNeben(s, 'BEIM HAKEN LOSLASSEN', 0, FARBE.dunkel, FARBE.gold); }
    else { const [u, v] = neben(s, 70, 20); kopfRund(s.tipp, u, v, 15, d, 2, LICHT[s.tipp]); if (!Z.rennen.los || t - Z.losT < 4) { const [a, b] = neben(s, 114, 18); text(sag('TIPP'), a, b, FARBE.gold, { dreh: d, rand: FARBE.dunkel }); } }
    if (Z.rennen.los) { const [u, v] = neben(s, 30, 22); text(p.platz + '.', u, v, p.ziel !== null ? FARBE.gold : FARBE.weiss, { dreh: d, zoom: 4, rand: TIEF[i] }); }
    if (s.wort === 'HALTEN!' && t < s.wortZeit) an(-8 - (Math.floor(t * 2.5) % 2) * 9, 2, (u, v) => stempeln(HAENDE[d], u, v));
  }
  const e = Z.modus !== 'plaetze' && !p && Z.feld.find(f => f.sitz === s);
  if (e && Z.modus !== 'tipp') {
    const da = Z.modus === 'ehrung' ? Math.min(s.neu, Math.floor(Math.max(0, t - Z.t0 - 0.9) / 0.26)) : s.neu; muenze(...neben(s, 20, 20)); text('' + (e.muenzen - (Z.modus === 'ehrung' ? s.neu - da : 0)), ...neben(s, 48, 20), FARBE.weiss, { dreh: d, zoom: 3, rand: FARBE.dunkel });
    if (Z.modus === 'ehrung') schildNeben(s, (e.gewinn ? sag('PLATZ +') + e.gewinn + ' ' : '') + (e.richtig ? sag('TIPP +1') : '') || 'NÄCHSTES MAL!', 1, TIEF[i], FARBE.weiss, 74);
    if (s.bereit) schildNeben(s, 'FERTIG!', 0, FARBE.gruenD, FARBE.weiss, 74); else schildNeben(s, Z.modus === 'pokal' ? 'HALTEN = NOCHMAL' : 'HALTEN = WEITER', 0, FARBE.dunkel, FARBE.gold, 74);
  }
}
function wortMalen(s) { // Zuruf im freien Streifen neben der Taste, verdeckt keine Pferde
  if (s.pferd < 0 || !s.wort || Z.t >= s.wortZeit) return; const gut = s.wort === 'SUPER!' || s.wort === 'LOSLASSEN!'; schildNeben(s, s.wort, 0, gut ? LICHT[s.pferd] : TIEF[s.pferd], gut ? TIEF[s.pferd] : FARBE.weiss, 92, 3);
}
// Schriftzug, jeder Buchstabe in einer Mähnenfarbe. fall(i) gibt je Buchstabe den Abstand nach oben, null heißt noch nicht da
function logo(x, y, z = 6, fall = null) {
  const reihe = (w, yy, von) => {
    let u = x - (textBreite(w, z) >> 1);
    [...w].forEach((b, i) => {
      const br = textBreite(b, z), h = fall ? fall(i + von * 2) : 0, m = u + (br >> 1), c = PFERDEFARBEN[(i + von) % PFERDEFARBEN.length], hub = Math.round(Math.sin(Z.t * 2.4 + i * 0.7 + von) * 2 - (h || 0)); u += br + luft(z); if (h === null) return;
      text(b, m, yy + hub + 4, FARBE.holzK, { zoom: z, rand: FARBE.holzK, breit: 3, dick: 3 }); text(b, m, yy + hub, [5, 4, 4, 3, 3, 2].map(k => c[FL.haar + k]), { zoom: z, rand: FARBE.holzK, breit: 3 });
    });
  };
  reihe(sag('TIER'), y, 0); reihe(sag('GALOPP'), y + Math.round(9.6 * z), 3);
}
const KAROTTE = zeichnung(['...gg.g..', '....gggg.', '.kkkkgg..', 'koOooogg.', 'kooooook.', '.kooOook.', '..koook..', '...kook..', '....kk...'], { g: hex('#5da844'), k: hex('#7a3a12'), o: hex('#ee8534'), O: hex('#ffbe78') }, 6, 5, 8);
function pokal(x, y) { // goldener Becher, aus dem die Karotte schaut. y ist der Boden
  const k = hex('#6e4212'), g = (w, j, h) => { for (let q = 0; q < h; q++) { kasten(x - w - 1, y + j + q, 2 * w + 3, 1, k); kasten(x - w, y + j + q, 2 * w + 1, 1, FARBE.gold); kasten(x - w + 1, y + j + q, Math.max(2, w >> 1), 1, FARBE.goldH); kasten(x + w - (w >> 1), y + j + q, (w >> 1) + 1, 1, FARBE.goldD); } };
  stempeln(KAROTTE, x + 1, y - 54);
  for (const e of [-1, 1]) { ring(x + e * 24, y - 52, 14, 7, k); ring(x + e * 24, y - 52, 13, 4, FARBE.gold); }
  for (let j = 0; j < 36; j++) g(Math.round(26 * Math.sqrt(1 - (j / 39) ** 2.4)), -69 + j, 1);
  kasten(x - 28, y - 71, 57, 2, k); g(27, -69, 5); kasten(x - 28, y - 64, 57, 1, k); g(4, -34, 20); g(13, -16, 6); g(21, -10, 8); kasten(x - 22, y - 11, 45, 1, k); kasten(x - 22, y - 2, 45, 2, k);
}

// Auswahl der Strecke: kleine Grundrisse in den Farben der Jahreszeit, ganz links alle gemischt
const GRUNDRISS = [], GRAS = { wiese: ['#8fb552', '#a5c663'], herbst: ['#d39a3e', '#e3b558'], schnee: ['#c9d9ea', '#f2f7fd'], kirsche: ['#a4cf74', '#f5b8cf'], strand: ['#5cc3cf', '#f6df9f'], wueste: ['#d98350', '#eda868'] };
function grundriss(i) {
  if (GRUNDRISS[i]) return GRUNDRISS[i]; const S = BAHNEN[i], [d, h] = GRAS[STRECKEN[i].thema].map(hex), B = 52, H = 44, F = new Int32Array(B * H); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) F[y * B + x] = zahlAus(x >> 1, y) > 0.72 ? d : h;
  const lauf = (von, bis, r, c) => { for (let s = von; s < bis; s += 2) { const q = S.ort(s, 0), x = 26 + (q.x - 240) * 0.108, y = 22 + (q.z * SCHRAEG - 137) * 0.165 - S.hub(s) * 0.09; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (u * u + v * v <= r * r) { const X = Math.round(x + u), Y = Math.round(y + v); if (X >= 0 && Y >= 0 && X < B && Y < H) F[Y * B + X] = c; } } }, eng = i === 3 ? 0.8 : 0;
  lauf(0, S.L, 3.4 - eng, FARBE.holzD); lauf(0, S.L, 2.4 - eng, hex('#f3e2ba')); if (S.mitte >= 0) { const u = STRECKEN[i].ueber.lang * 0.6; lauf(S.mitte - u, S.mitte + u, 3.4, FARBE.holzD); lauf(S.mitte - u - 6, S.mitte + u + 6, 2.4, FARBE.holzH); }
  const L = []; for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) L.push(x - 26, y - 22, F[y * B + x]); return GRUNDRISS[i] = Int32Array.from(L);
}
function wahlMalen(mx, y) {
  for (let i = 0; i <= STRECKEN.length; i++) { const x = WAHL_X(i), an = Z.wahl === i; if (an) balken(x - 31, y - 28, 62, 59, 6, FARBE.holzK); else balken(x - 28, y - 23, 56, 52, 4, FARBE.holzK); balken(x - (an ? 29 : 28), y - (an ? 26 : 25), an ? 58 : 56, an ? 52 : 50, 4, an ? FARBE.gold : FARBE.holzD);
    if (i) stempeln(grundriss(i - 1), x, y); else { STRECKEN.forEach((q, k) => { const a = Math.round(k * 52 / STRECKEN.length); kasten(x - 26 + a, y - 22, Math.round((k + 1) * 52 / STRECKEN.length) - a, 44, hex(GRAS[q.thema][k === 2 ? 0 : 1])); }); text(sag('ALLE'), x, y, FARBE.weiss, { rand: FARBE.holzK, breit: 2 }); }
    if (!an) misch4(x - 26, y - 22, 52, 44); }
  text(Z.wahl ? sag(ORT.name) + ', ' + ORT.runden + sag(' RUNDEN') : sag('4 RENNEN, GEMISCHTE STRECKEN'), mx, y + 41, FARBE.holzM);
}
function sprachwahl(x, y) { // DE und EN nebeneinander, die gewählte Sprache ist golden. Lesbar, egal welche gerade gilt
  balken(x - 30, y - 13, 61, 28, 6, FARBE.holzK); for (const [i, w] of [[0, 'DE'], [1, 'EN']]) { const an = SPRACHE.en === !!i, u = x - 28 + i * 29; balken(u, y - 11, 28, 23, 4, an ? FARBE.gold : FARBE.papierD); text(w, u + 14, y + 1, an ? FARBE.dunkel : FARBE.holzM); }
}
function misch4(x, y, b, h) { kasten(x, y, b, h, FARBE.papierD, 0.28); } // nicht gewählt: etwas blasser

// ---------- Szene ----------
function szene() {
  BILD.px.set(BILD.grund); BILD.takt = BILD.takt % 250 + 1; if (BILD.takt === 1) BILD.dunkel.fill(0); maleWasser(Z.L, Z.t);
  const r = Z.rennen, L = r.pferde.map(p => ({ p, o: wo(p), B: bildVon(p) })).sort((a, b) => a.o.f - b.o.f), fest = Z.modus === 'ehrung' || Z.modus === 'pokal';
  for (const z of Z.L.zuschauer) z.jubel = Z.modus === 'rennen' && r.los && L.some(({ o }) => Math.abs(o.x - BILD.ox - z.x) < 80 && Math.abs(o.y - BILD.oy - z.y) < 75) ? 1 : 0;
  const eb = (o) => { EBENE = o.oben ? BILD.oben : BILD.tiefe; };
  for (const { p, o } of L) { eb(o); bodenring(p, o); } for (const { p, o, B } of L) { eb(o); PFERDE[p.pferd].fliegt ? flugSchatten(o.x, o.y, B.hoch, o.f) : pferdSchatten(B.nr, B.links, o.x, o.y, B.hoch, o.f); }
  for (const f of Z.funken) if (f.art === 'staub' || f.art === 'wolke') funkeMalen(f);
  for (const { p, o } of L) if (!verdeckt(o)) schein(p, o); for (const { p } of L) spurMalen(p);
  maleZuschauer(Z.L, Z.t, fest || Z.ende ? 1 : Z.modus === 'rennen' ? 0.35 : 0.12); if (ORT.thema === 'wiese') falterMalen();
  for (const { p, o, B } of L) { eb(o); ladering(p, o, false); rennpferd(p, o, B); ladering(p, o, true); } EBENE = null;
  for (const f of Z.funken) if (f.art !== 'staub' && f.art !== 'wolke') funkeMalen(f);
  ({ herbst: wetterMalen, schnee: wetterMalen, kirsche: wetterMalen, strand: moewenMalen, wueste: steppeMalen })[ORT.thema]?.();
  // Pfeil über dem eigenen Pferd, solange es am Start steht oder im Pulk läuft. Pfeile halten untereinander Abstand
  const W = fest ? [] : L.filter(({ p, o }) => p.sitz && (Z.modus !== 'rennen' || !r.los || Z.t - Z.losT < 2.5 || p.dicht > 0.4 || ladestand(p) > 0.05 || verdeckt(o)) && p.ziel === null).map(({ p, o, B }) => { const [kx, ky] = kopfStelle(B.nr); return { p, x: o.x + (B.links ? -kx : kx), y: o.y + ky - 28 }; }).sort((a, b) => a.x - b.x);
  for (let q = 0; q < 6; q++) for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const e = 26 - (W[j].x - W[i].x); if (e > 0 && Math.abs(W[i].y - W[j].y) < 15) { W[i].x -= e / 2; W[j].x += e / 2; } }
  for (const w of W) if (r.los && w.p.halten && w.p.laden >= R.voll && STRECKE.pfeil(w.p.s)) jetzt(w.p.pferd, w.x, w.y); else zeiger(w.p.pferd, w.x, w.y - (r.los ? 0 : Math.abs(Math.sin(Z.t * 5 + w.p.nr)) * 5), r.los && ladestand(w.p) > 0.05 ? ladestand(w.p) / R.voll : -1);
}
function beidseitig(w, abstand, f, zoom, dick = 3) { const mx = BILD.b >> 1, my = BILD.h >> 1; for (const [d, o] of [[0, abstand], [2, -abstand]]) text(w, mx, my + o, f, { zoom, rand: FARBE.holzK, breit: zoom > 3 ? 3 : 2, dick, dreh: d }); }
function fuerOben(w, y) { // dieselbe Nachricht für alle, die gegenüber sitzen
  if (!Z.sitze.some(s => s.pferd >= 0 && s.dreh)) return; w = w.toUpperCase(); const b = textBreite(w, 2) + 20, m = BILD.b >> 1; balken(m - (b >> 1), y - 11, b, 22, 5, FARBE.holzK); balken(m - (b >> 1) + 2, y - 9, b - 4, 17, 4, FARBE.papier); text(w, m, y, FARBE.dunkel, { dreh: 2 });
}
function wimpel(x0, x1, y) {
  const tief = (x) => { const q = (x - x0) % 87 / 87; return Math.round(q * (1 - q) * 56); }; for (let x = x0; x <= x1; x++) kasten(x, y + tief(x), 1, 2, FARBE.holzD);
  for (let i = 0, x = x0 + 6; x < x1 - 14; i++, x += 21) { const h = tief(x + 7), c = KONFETTI[i % 5]; for (let j = 0; j < 14; j++) kasten(x + (j >> 1), y + 2 + h + j, 14 - 2 * (j >> 1), 1, j < 2 ? mischwert(c, FARBE.weiss, 0.35) : c); }
}
const PODEST = [[0, 62, FARBE.gold, FARBE.goldH, FARBE.goldD], [-116, 44, FARBE.silber, FARBE.weiss, FARBE.silberD], [116, 30, FARBE.bronze, hex('#f7c79a'), FARBE.bronzeD]];
function podest(x, y, i, breit = 52) {
  const [, h, c, hell, tief] = PODEST[i], l = x - breit, b = breit * 2; balken(l, y - h - 14, b + 1, h + 14, 3, FARBE.holzK); kasten(l + 2, y - h - 12, b - 3, 12, hell); kasten(l + 2, y - h, b - 3, h - 2, c);
  kasten(l + 2, y - h, 4, h - 2, hell); kasten(l + b - 5, y - h, 4, h - 2, tief); kasten(l + 2, y - 7, b - 3, 5, tief); text('' + (i + 1), x, y - (h >> 1) - 2, FARBE.holzK, { zoom: i > 1 ? 3 : 4 });
}
const STRAHLEN = []; for (let j = -84; j <= 84; j++) for (let i = -84; i <= 84; i++) { const q = i * i + j * j; if (q < 7056) STRAHLEN.push(i, j, (Math.atan2(j, i) / 6.2832 + 1) * 10, 0.5 * (1 - q / 7056)); }
const siegerBild = (e, i) => e * JE + 669 + Math.floor(Z.t * 7 + i * 2) % 6;
function schattenOval(x, y, rx, ry) { scheibe(x + 4, y + 1, rx, FARBE.dunkel, 0.25, ry); }
function zeichnen() {
  szene(); const mx = BILD.b >> 1, my = BILD.h >> 1, t = Z.t - Z.t0;
  if (Z.modus === 'plaetze') {
    const my = START_Y(); tafel(mx - 243, my - 160, 486, 320); logo(mx, my - 112); wahlMalen(mx, my + WAHL_Y);
    const n = menschen().length, m = Math.max(navigator.maxTouchPoints, Z.finger || 0), warn = m && n > Math.max(1, m);
    if (warn) schild(sag('DIESES GERÄT ERKENNT NUR ') + m + sag(' FINGER'), mx, my + 78, 0, FARBE.rot);
    else text(sag(n ? (n > 1 || Z.computer ? 'ALLE FERTIG? DANN LOS!' : 'WER SPIELT NOCH MIT?') : 'TIPP AUF DEIN PLUS!'), mx, my + 78, FARBE.dunkel);
    sprachwahl(mx + SPRACHE_X, my + SPRACHE_Y); text(sag('COMPUTERTIERE'), mx - 138, my + STUFE_Y - 25, FARBE.holzD);
    STAERKEN.forEach((q, i) => { const x = STUFE_X(i), an = Z.stufe === i; balken(x - 40, my + STUFE_Y - 14, 80, 30, 5, FARBE.holzK); balken(x - 38, my + STUFE_Y - 12, 76, 24, 4, an ? FARBE.gold : FARBE.papierD); text(sag(q.wort), x, my + STUFE_Y, an ? FARBE.dunkel : FARBE.holzM); });
    for (const [u, z] of [[104, 0], [190, 1]]) { scheibe(mx + u, my + COMPUTER_Y + 2, 16, FARBE.holzK); scheibe(mx + u, my + COMPUTER_Y, 16, FARBE.holzD); scheibe(mx + u, my + COMPUTER_Y, 14, FARBE.gold); kasten(mx + u - 6, my + COMPUTER_Y - 1, 13, 3, FARBE.dunkel); if (z) kasten(mx + u - 1, my + COMPUTER_Y - 6, 3, 13, FARBE.dunkel); }
    if (APP.frage) appMalen(mx);
    text('' + Z.computer, mx + 147, my + COMPUTER_Y, FARBE.dunkel, { zoom: 4 });
  } else if (Z.modus === 'tipp') {
    const n = Z.feld.length, sp = n === 4 || n < 3 ? 2 : 3, ze = Math.ceil(n / sp), Z_B = sp === 2 ? 248 : 184, B = Math.max(380, sp * Z_B + 28), H = ze * 57 + 62, y0 = my - (H >> 1) - (ze < 3 ? 13 : 6); tafel(mx - (B >> 1), y0, B, H);
    text(sag('RENNEN ') + Z.nr + '/' + RENNEN_JE_POKAL() + ': ' + sag(ORT.name), mx, y0 + 31, FARBE.dunkel);
    Z.feld.forEach((f, i) => {
      const inZeile = Math.min(sp, n - Math.floor(i / sp) * sp), x = Math.round(mx + ((i % sp) - (inZeile - 1) / 2) * Z_B - Z_B / 2 + 32), y = y0 + 74 + Math.floor(i / sp) * 57, l = x + 28, w = PFERDE[f.pferd], n_ = sag(w.name), was = sag(sp === 2 ? w.kurz : w.talent);
      scheibe(x, y, 23, TIEF[f.pferd]); scheibe(x, y, 21, LICHT[f.pferd]); kopfMalen(f.pferd, x, y, 20, 0, FARBE.papierD);
      text(n_, l + (textBreite(n_, 2) >> 1), y - 14, TIEF[f.pferd]); text(was, l + (textBreite(was, 2) >> 1), y + 4, FARBE.holzM); let q = 0; for (const s of menschen()) if (s.tipp === f.pferd) marke(s.pferd, l + 6 + q++ * 16, y + 20);
    });
  } else if (Z.modus === 'rennen') {
    const r = Z.rennen, tx = Math.round(ORT.schild[0] * M) + BILD.ox, ty = Math.round(ORT.schild[1] * MY) + BILD.oy;
    if (r.los) { kasten(tx - 17, ty + 8, 4, 12, FARBE.holzD); kasten(tx + 14, ty + 8, 4, 12, FARBE.holzD); balken(tx - 27, ty - 13, 55, 26, 3, FARBE.holzK); balken(tx - 25, ty - 11, 51, 22, 2, FARBE.papier); text(Z.runde + '/' + r.runden, tx + 1, ty + 1, FARBE.dunkel); }
    if (!r.los && Z.start <= 3) beidseitig('' + Math.max(1, Math.ceil(Z.start)), 42, FARBE.gold, 8);
    else if (r.los && Z.t - Z.losT < 0.9) beidseitig(sag('LOS!'), 40, FARBE.weiss, 8);
    if (Z.t - Z.letzte < 1.6) beidseitig(sag('LETZTE RUNDE!'), 26, Math.floor(Z.t * 8) % 2 ? FARBE.gold : FARBE.weiss, 4, 2);
  } else if (Z.modus === 'ehrung') {
    tafel(mx - 194, my - 140, 388, 260); text(sag('RENNEN ') + Z.nr + sag(' VON ') + RENNEN_JE_POKAL(), mx, my - 112, FARBE.dunkel); fuerOben(sag(PFERDE[Z.liste[0].pferd].name) + sag(' GEWINNT!'), my - 154); wimpel(mx - 178, mx + 178, my - 101); const drei = Z.liste.slice(0, 3), y = my + 86;
    drei.forEach((p, i) => { podest(mx + PODEST[i][0], y, i); text(sag(PFERDE[p.pferd].name), mx + PODEST[i][0], y + 11, FARBE.dunkel); });
    drei.forEach((p, i) => { const x = mx + PODEST[i][0], h = PODEST[i][1]; if (t < 0.2 + (2 - i) * 0.35) return; schattenOval(x, y - h - 6, 40, 5); pferdEinsetzen(siegerBild(p.pferd, i), false, x - 2, y - h - 6 - Math.max(0, Math.sin(Z.t * 7 + i)) * (i ? 2 : 8), TAFEL[p.pferd][i ? 0 : 1]); });
  } else if (Z.modus === 'pokal') {
    tafel(mx - 226, my - 140, 452, 260); const s = Z.rang[0], oben = Z.rang.filter(e => e.muenzen === s.muenzen), cx = mx - 100, w = oben.length > 1 ? sag('GETEILTER POKAL!') : sag(PFERDE[s.pferd].name) + sag(' HOLT DEN POKAL!'); text(w, mx, my - 110, FARBE.dunkel); fuerOben(w, my - 154);
    for (let k = 0; k < STRAHLEN.length; k += 4) if ((STRAHLEN[k + 2] + Z.t * 0.4) % 1 < 0.5) misch(cx + STRAHLEN[k], my - 6 + STRAHLEN[k + 1], FARBE.gold, STRAHLEN[k + 3]);
    scheibe(cx, my + 80, 92, hex('#7fa84c'), 1, 19); scheibe(cx, my + 82, 87, hex('#a5c663'), 1, 15);
    const k = Math.min(3, oben.length), PLATZ = k > 1 ? [[-64, 26], [54, 26], [-6, -32]] : [[-32, 78]];
    oben.slice(0, 3).map((e, i) => ({ e, i, x: cx + PLATZ[i][0], y: my + PLATZ[i][1] })).sort((a, b) => a.y - b.y).forEach(({ e, i, x, y }) => { schattenOval(x, y, 38, 6); pferdEinsetzen(siegerBild(e.pferd, i), k > 1 && i === 1, x, y - Math.max(0, Math.sin(Z.t * 6 + i)) * (i > 1 ? 4 : 8), TAFEL[e.pferd][1]); }); pokal(k > 1 ? cx : cx + 58, my + 92);
    Z.rang.forEach((e, i) => { const y = my - 74 + i * 22, x = mx + 26, n = sag(PFERDE[e.pferd].name); text(Z.rang.findIndex(q => q.muenzen === e.muenzen) + 1 + '.', x + 2, y, FARBE.dunkel); marke(e.pferd, x + 24, y); text(n, x + 38 + (textBreite(n, 2) >> 1), y, FARBE.dunkel); muenze(x + 148, y); text('' + e.muenzen, x + 170, y, FARBE.dunkel); });
  }
  for (const s of Z.sitze) platzMalen(s);
  if (Z.modus === 'rennen') for (const s of Z.sitze) wortMalen(s);
  ecken();
  if (Z.frage) { tafel(mx - 160, my - 62, 320, 128); text(sag('ZURÜCK ZU DEN PLÄTZEN?'), mx, my - 26, FARBE.dunkel); for (const [u, w, c] of [[-75, 'JA', FARBE.rot], [75, 'NEIN', FARBE.gruen]]) { balken(mx + u - 44, my + 6, 88, 38, 6, FARBE.holzK); balken(mx + u - 42, my + 8, 84, 33, 5, c); text(sag(w), mx + u, my + 24, FARBE.weiss, { zoom: 3, rand: FARBE.dunkel }); } }
}
function ecken() { // oben in der Mitte: Ton, daneben Zurück oder das Intro
  const f = FARBE, m = BILD.b >> 1, l = m - 24, r = m + 24, rund = (x) => { scheibe(x, 26, 17, f.dunkel, 0.35); scheibe(x, 24, 17, f.holzK); scheibe(x, 24, 15, f.holz); }; rund(l); kasten(l - 10, 21, 5, 7, f.weiss); for (let i = 0; i < 6; i++) kasten(l - 5 + i, 21 - i, 1, 7 + i * 2, f.weiss);
  if (TON.an) { kasten(l + 4, 21, 2, 7, f.weiss); kasten(l + 8, 18, 2, 13, f.weiss); } else for (let i = 0; i < 8; i++) { kasten(l + 3 + i, 20 + i, 2, 1, f.rot); kasten(l + 10 - i, 20 + i, 2, 1, f.rot); }
  rund(r); if (Z.modus === 'plaetze') for (let i = 0; i < 13; i++) kasten(r - 5 + i, 17 + (i >> 1), 1, 15 - 2 * (i >> 1), f.weiss); else { for (let i = 0; i < 9; i++) kasten(r - 10 + i, 24 - i, 1, 1 + i * 2, f.weiss); kasten(r - 1, 22, 11, 5, f.weiss); }
}
