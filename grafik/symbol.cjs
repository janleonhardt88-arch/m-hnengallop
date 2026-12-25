// Das App-Symbol: drei Köpfe aus dem Gemini-Bogen auf Sonnenstrahlen und Wiese. node grafik/symbol.cjs schreibt symbol/symbol-192.png, symbol-512.png (runde Ecken) und symbol-maske-512.png (volle Fläche für Android)
const fs = require('fs'), path = require('path'), { bogen, rechnen } = require('./freisteller.cjs'), png = require('../proben/png.cjs');
const Q = bogen('Gemini-Tiere-Koepfe.jpeg', 1344, 756), rgb = (h) => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) | 0;
// [Mitte x, Oberkante y im Bogen, Breite des Ausschnitts, Höhe, Mitte x, Oberkante y und Höhe im Symbol als Bruchteil, ab wann ein rosa Rand entfernt wird]
const KOEPFE = [[181, 84, 250, 268, 0.27, 0.13, 0.52, 45], [833, 72, 230, 278, 0.755, 0.12, 0.53, 12], [506, 80, 260, 272, 0.5, 0.33, 0.70, 12]]; // Miezi, Blubb, vorn Wuffi
function symbol(n, rund) {
  const px = new Int32Array(n * n), setz = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) px[y * n + x] = c; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n, v = (y + 0.5) / n, w = Math.atan2(v - 0.62, u - 0.5) / (2 * Math.PI) * 16, huegel = v - 0.76 - 0.10 * (2 * u - 1) ** 2;
    px[y * n + x] = rgb(huegel > 0.02 ? '#6fa544' : huegel > 0 ? '#a9d05c' : ((w % 1) + 1) % 1 < 0.5 ? '#ffd75a' : '#ffe996');
  }
  for (const [mx, oy, qb, qh, zx, zy, zh, saumAb] of KOEPFE) {
    const h = Math.round(zh * n), f = qh / h, b = Math.round(qb / f), k = rechnen(Q, b, h, (u, v) => [mx - qb / 2 + u * f, oy + v * f], { farben: 48, saumAb }), X = Math.round(zx * n - b / 2), Y = Math.round(zy * n), r = Math.max(2, Math.round(n / 42));
    for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) if (k.px[j * b + i]) for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) if (p * p + q * q <= r * r + 1) setz(X + i + p, Y + j + q, rgb('#fffaf0'));
    for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) if (k.px[j * b + i]) setz(X + i, Y + j, k.px[j * b + i]);
  }
  if (rund) { const r = n * 0.21; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = Math.max(r - x - 0.5, x + 0.5 - n + r, 0), c = Math.max(r - y - 0.5, y + 0.5 - n + r, 0); if (a * a + c * c > r * r) px[y * n + x] = 0; } }
  return px;
}
const ziel = path.join(__dirname, '../symbol'); fs.mkdirSync(ziel, { recursive: true });
png(path.join(ziel, 'symbol-512.png'), 128, 128, symbol(128, true), 4); png(path.join(ziel, 'symbol-192.png'), 96, 96, symbol(96, true), 2); png(path.join(ziel, 'symbol-maske-512.png'), 128, 128, symbol(128, false), 4);
