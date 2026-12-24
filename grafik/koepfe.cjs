// Die acht Kopfbilder für Tasten und Listen aus Gemini-Koepfe-1.jpeg. node grafik/koepfe.cjs schreibt grafik/koepfe.bin
// Aufbau: je Größe der Halbmesser, dann acht Quadrate aus Farbwerten, 0 = durchsichtig
const fs = require('fs'), path = require('path'), { bogen, rechnen } = require('./freisteller.cjs'), Q = bogen('Gemini-Koepfe-1.jpeg'), F = 1.344;
const MITTEN = [[276, 300], [755, 300], [1252, 297], [1764, 300], [284, 816], [759, 816], [1254, 816], [1763, 816]], HALS = 205; // Mitte und Halbmesser des runden Anschnitts, am verkleinerten Bild (2000 breit) abgelesen
const GROESSEN = [...Array.from({ length: 11 }, (_, i) => [39 - i, 226]), [23, 216], [20, 214], [15, 206]]; // Halbmesser im Spiel (die Ecktaste wächst mit dem Bildschirm), Halbmesser im Bild
const alle = GROESSEN.map(([R, ab]) => MITTEN.map(([mx, my], i) => { const n = 2 * R + 1; return rechnen(Q, n, n, (u, v) => { let x = (u - n / 2) / R * ab, y = (v - n / 2) / R * ab; const w = Math.hypot(x, y); if (y > 0 && x < 60 && w > HALS) { x *= HALS / w; y *= HALS / w; } return [(mx + x) * F, (my + y) * F]; }, { saumAb: i === 6 ? 999 : 45 }); }));
fs.writeFileSync(path.join(__dirname, 'koepfe.bin'), Buffer.concat(alle.flatMap((L, g) => [Buffer.from(Int32Array.of(GROESSEN[g][0]).buffer), ...L.map(k => Buffer.from(k.px.buffer))])));
const W = 8 * 78, px = new Int32Array(W * 210).fill(0xffcbeefb | 0); let y = 1; for (const L of [alle[2], ...alle.slice(-3)]) { L.forEach((k, i) => { for (let p = 0; p < k.px.length; p++) if (k.px[p]) px[(y + (p / k.b | 0)) * W + i * 78 + p % k.b] = k.px[p]; }); y += L[0].h + 3; }
require('../proben/png.cjs')(path.join(__dirname, '../pruefbilder/koepfe-neu.png'), W, 210, px, 3);
