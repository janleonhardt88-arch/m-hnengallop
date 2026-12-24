// Das ganze Bild entsteht in einem Pixelfeld und wird dann ganzzahlig vergrößert.
// Farben sind vorzeichenbehaftete 32-Bit-Zahlen (hex() in bilder.js), das rechnet der Browser deutlich schneller.
const BILD = { b: 853, h: 533, ox: 0, oy: 0, px: null, grund: null, tiefe: null, dunkel: null, takt: 0 };
function setz(x, y, c) { if (x >= 0 && y >= 0 && x < BILD.b && y < BILD.h) BILD.px[y * BILD.b + x] = c; }
function mischwert(g, c, a) { const A = a * 256 | 0, B = 256 - A; return -16777216 | (Math.imul(g & 0xff00ff, B) + Math.imul(c & 0xff00ff, A)) >>> 8 & 0xff00ff | (Math.imul(g & 0xff00, B) + Math.imul(c & 0xff00, A)) >>> 8 & 0xff00; } // Rot und Blau in einem Schritt, Grün im zweiten. a in 0..1
function misch(x, y, c, a) { if (x < 0 || y < 0 || x >= BILD.b || y >= BILD.h) return; const p = y * BILD.b + x; BILD.px[p] = mischwert(BILD.px[p], c, a); } // a in 0..1
function plus(x, y, c, a) { // Licht dazu
  if (x < 0 || y < 0 || x >= BILD.b || y >= BILD.h) return; const p = y * BILD.b + x, g = BILD.px[p];
  BILD.px[p] = 255 << 24 | Math.min(255, (g >> 16 & 255) + (c >> 16 & 255) * a) << 16 | Math.min(255, (g >> 8 & 255) + (c >> 8 & 255) * a) << 8 | Math.min(255, (g & 255) + (c & 255) * a);
}
function zeile(x, y, b, c, a) { // waagerechter Strich
  if (y < 0 || y >= BILD.h) return; const x0 = Math.max(0, x), x1 = Math.min(BILD.b, x + b), o = y * BILD.b, px = BILD.px; if (x1 <= x0) return;
  if (a >= 1) px.fill(c, o + x0, o + x1); else { const A = a * 256 | 0, B = 256 - A, rb = Math.imul(c & 0xff00ff, A), gr = Math.imul(c & 0xff00, A); for (let i = o + x0; i < o + x1; i++) { const g = px[i]; px[i] = -16777216 | (Math.imul(g & 0xff00ff, B) + rb) >>> 8 & 0xff00ff | (Math.imul(g & 0xff00, B) + gr) >>> 8 & 0xff00; } }
}
function balken(x, y, b, h, r, c, a = 1) { for (let j = 0; j < h; j++) { const v = Math.max(0, r - Math.min(j, h - 1 - j)), e = v ? r - Math.floor(Math.sqrt(r * r - v * v) + 0.35) : 0; zeile(x + e, y + j, b - 2 * e, c, a); } } // Kasten mit runden Ecken
function kasten(x, y, b, h, c, a = 1) { for (let j = 0; j < h; j++) zeile(x, y + j, b, c, a); }
function scheibe(x, y, r, c, a = 1, ry = r) { // Zugabe von 0,35 verhindert einzelne Zacken an den vier Enden
  const R1 = r + 0.35, R2 = ry + 0.35; x = Math.round(x); y = Math.round(y);
  for (let j = -Math.floor(R2); j <= R2; j++) { const w = Math.floor(R1 * Math.sqrt(1 - (j * j) / (R2 * R2))); zeile(x - w, y + j, 2 * w + 1, c, a); }
}
const RINGE = new Map(); // Punkte je Größe: [x, y, Anteil im Uhrzeigersinn ab oben, ...]
function ring(x, y, r, d, c, a = 1, von = 0, bis = 1) { // von/bis als Anteil
  const k = r * 1000 + d; let L = RINGE.get(k); x = Math.round(x); y = Math.round(y);
  if (!L) { L = []; const R1 = r + 0.35, R0 = r - d + 0.35; for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const q = i * i + j * j; if (q <= R1 * R1 && q > R0 * R0) L.push(i, j, (Math.atan2(i, -j) / (2 * Math.PI) + 1) % 1); } RINGE.set(k, L); }
  for (let k = 0; k < L.length; k += 3) if (L[k + 2] >= von && L[k + 2] <= bis) a >= 1 ? setz(x + L[k], y + L[k + 1], c) : misch(x + L[k], y + L[k + 1], c, a);
}
function sichel(x, y, r, c, a) { // Schatten einer runden Taste, nur der Teil, der darunter hervorschaut
  const w = (j) => Math.abs(j) > r + 0.35 ? -1 : Math.floor(Math.sqrt((r + 0.35) ** 2 - j * j)); for (let j = 4 - r; j <= r + 4; j++) { const u = w(j - 4), v = w(j); if (v < 0) zeile(x + 1 - u, y + j, 2 * u + 1, c, a); else { if (u + 1 > v) zeile(x + v + 1, y + j, u + 1 - v, c, a); if (u - 1 > v) zeile(x + 1 - u, y + j, u - 1 - v, c, a); } }
}
// Kachel: einmal gemaltes Bild, zeilenweise kopiert. Durchsichtig bleibt nur der Rand links und rechts
const KACHELN = new Map();
function kachel(k, x, y, r, malen) { // malen(mx, my) zeichnet um die Mitte
  let L = KACHELN.get(k); x = Math.round(x); y = Math.round(y);
  if (!L) { const alt = { ...BILD }, n = 2 * r + 1; Object.assign(BILD, { b: n, h: n, px: new Int32Array(n * n) }); malen(r, r); L = []; for (let j = 0; j < n; j++) { const z = BILD.px.subarray(j * n, j * n + n); let i0 = 0, i1 = n; while (i0 < n && !z[i0]) i0++; while (i1 > i0 && !z[i1 - 1]) i1--; if (i1 > i0) L.push([i0 - r, j - r, z.slice(i0, i1)]); } Object.assign(BILD, alt); KACHELN.set(k, L); }
  const { b, h, px } = BILD; for (const [u, v, z] of L) { const X = x + u, Y = y + v; if (Y < 0 || Y >= h) continue; const l = Math.max(0, -X), re = Math.min(z.length, b - X); if (re > l) px.set(l || re < z.length ? z.subarray(l, re) : z, Y * b + X + l); }
}
// Drehung in Vierteln: 0 unten, 1 links, 2 oben, 3 rechts (Sitzplatz am Tablet)
function gedreht(x, y, dreh) { return dreh === 0 ? [x, y] : dreh === 1 ? [-y, x] : dreh === 2 ? [-x, -y] : [y, -x]; }
// Stempel: einmal ausgerechnete Punktliste [x, y, farbe, ...]
function stempeln(S, x, y) { const px = BILD.px, b = BILD.b, h = BILD.h; for (let k = 0; k < S.length; k += 3) { const u = x + S[k], v = y + S[k + 1]; if (u >= 0 && v >= 0 && u < b && v < h) px[v * b + u] = S[k + 2]; } }
const STEMPEL = new Map();
function text(t, x, y, c, o = {}) { // Mitte bei x, y. c ist eine Farbe oder eine Liste von Farbstreifen von oben nach unten
  const zoom = o.zoom || 2, dreh = o.dreh || 0, dick = o.dick || 0, k = t + '|' + c + '|' + zoom + dreh + dick + (o.breit || '') + '|' + (o.rand || ''); let S = STEMPEL.get(k);
  if (!S) {
    const b = textBreite(t, zoom), pu = [], L = [], da = new Set(); textPunkte(t, zoom, (i, j) => { pu.push([i - Math.floor(b / 2), j - Math.floor(3.5 * zoom), j]); da.add(i - Math.floor(b / 2) + ',' + (j - Math.floor(3.5 * zoom))); });
    const w = o.breit || (zoom > 1 ? 2 : 1); if (o.rand) for (const [i, j] of pu) for (let n = -w; n <= w + dick; n++) for (let m = -w; m <= w; m++) { if (Math.abs(m) === w && (n === -w || n === w + dick) && w > 1) continue; const q = i + m + ',' + (j + n); if (!da.has(q)) { da.add(q); L.push(...gedreht(i + m, j + n, dreh), o.rand); } }
    for (const [i, j, z] of pu) L.push(...gedreht(i, j, dreh), Array.isArray(c) ? c[Math.max(0, Math.min(c.length - 1, Math.floor(z / (7 * zoom) * c.length)))] : c);
    if (STEMPEL.size > 900) STEMPEL.clear(); STEMPEL.set(k, S = Int32Array.from(L));
  }
  stempeln(S, Math.round(x), Math.round(y));
}
if (typeof module !== 'undefined') module.exports = { BILD, setz, misch, plus, kasten, scheibe, ring, text, gedreht, stempeln };
