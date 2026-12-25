// Die zehn Kopfbilder für Tasten und Listen: 2 Ponys aus Gemini-Koepfe-1.jpeg + 8 neue Tiere aus Gemini-Tiere-Koepfe.jpeg.
// node grafik/koepfe.cjs schreibt grafik/koepfe.bin
// Aufbau: je Größe der Halbmesser, dann zehn Quadrate aus Farbwerten, 0 = durchsichtig
const fs = require('fs'), path = require('path'), { bogen, rechnen } = require('./freisteller.cjs');
const Q_PFERD = bogen('Gemini-Koepfe-1.jpeg', 2688, 1512);
const Q_TIERE = bogen('Gemini-Tiere-Koepfe.jpeg', 1344, 756);
// [quelle, mx, my, skal, hals, saumAb]  — mx, my in Bildkoordinaten; skal: wie groß ab (226) im Quellbild ist
const QUELLEN = [
  [Q_PFERD, 276 * 1.344, 300 * 1.344, 1.344, 205 * 1.344, 45],     // 0 Knödel (Pony)
  [Q_PFERD, 1254 * 1.344, 816 * 1.344, 1.344, 205 * 1.344, 999],   // 1 Funki (Rosa Pony)
  [Q_TIERE, 180, 224, 0.62, 124, 45],                              // 2 Miezi (Katze)
  [Q_TIERE, 505, 222, 0.64, 126, 45],                              // 3 Wuffi (Hund)
  [Q_TIERE, 833, 220, 0.63, 126, 45],                              // 4 Blubb (Oktopus)
  [Q_TIERE, 1170, 210, 0.67, 132, 45],                             // 5 Fluff (Lama)
  [Q_TIERE, 168, 560, 0.65, 130, 45],                              // 6 Koko (Papagei)
  [Q_TIERE, 506, 554, 0.69, 136, 45],                              // 7 Hoppel (Hase)
  [Q_TIERE, 839, 562, 0.65, 128, 45],                              // 8 Rosti (Fuchs)
  [Q_TIERE, 1168, 574, 0.62, 124, 45],                             // 9 Watschel (Pinguin)
];
const GROESSEN = [...Array.from({ length: 11 }, (_, i) => [39 - i, 226]), [23, 216], [20, 214], [15, 206]];
const alle = GROESSEN.map(([R, ab]) => QUELLEN.map(([Q, mx, my, skal, hals, saumAb], i) => {
  const n = 2 * R + 1, Rq = ab * skal;
  return rechnen(Q, n, n, (u, v) => {
    let x = (u - n / 2) / R * Rq, y = (v - n / 2) / R * Rq;
    if (i < 2) { const w = Math.hypot(x, y); if (y > 0 && x < 60 * skal && w > hals) { x *= hals / w; y *= hals / w; } }
    return [mx + x, my + y];
  }, { saumAb });
}));
fs.writeFileSync(path.join(__dirname, 'koepfe.bin'), Buffer.concat(alle.flatMap((L, g) => [Buffer.from(Int32Array.of(GROESSEN[g][0]).buffer), ...L.map(k => Buffer.from(k.px.buffer))])));
const W = 10 * 78, px = new Int32Array(W * 210).fill(0xffcbeefb | 0);
let y = 1;
for (const L of [alle[2], ...alle.slice(-3)]) {
  L.forEach((k, i) => { for (let p = 0; p < k.px.length; p++) if (k.px[p]) px[(y + (p / k.b | 0)) * W + i * 78 + p % k.b] = k.px[p]; });
  y += L[0].h + 3;
}
require('../proben/png.cjs')(path.join(__dirname, '../pruefbilder/koepfe-neu.png'), W, 210, px, 3);
console.log('10 Köpfe gepackt:', (fs.statSync(path.join(__dirname, 'koepfe.bin')).size / 1024).toFixed(0), 'KB');
