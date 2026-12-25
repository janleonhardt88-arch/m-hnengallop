// Alle Pferdebilder fürs Spiel, auf alle Kerne verteilt: node grafik/pferdebogen.cjs  ->  grafik/pferde.bin
// Aufbau: je Bild 6 Byte Kopf (Breite, Höhe, x + 128, y + 160, Kopf x + 128, Kopf y + 160), danach die Farbplätze. Reihenfolge wie in liste().
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const G = 1.15, GRAD = Math.PI / 180, PHASEN = 10;
const ZUSTAND = [{ mlen: 1 }, { mlen: 1.3, duck: 0.3 }, { mlen: 1.6, duck: 0.65 }, { mlen: 1.95, duck: 1 }, { mlen: 1.6, reck: 1 }];
const { ARTEN } = require('./pferd.cjs');
function liste() { // [tier, winkel, haltung]
  const L = [];
  for (let a = 0; a < ARTEN.length; a++) {
    for (let z = 0; z < 5; z++) for (let w = -90; w <= 90; w += 15) for (let p = 0; p < PHASEN; p++) L.push([a, w * GRAD, { G, lauf: 1, phase: p / PHASEN, ...ZUSTAND[z] }]);
    for (let w = -90; w <= 90; w += 15) L.push([a, w * GRAD, { G, lauf: 0, phase: 0, schwindel: 1, wehen: 0.3 }]); // Torkeln: dreht sich im Kreis
    for (let p = 0; p < 6; p++) L.push([a, 0.12, { G, lauf: 0, phase: p / 6, flach: 1, kopfNick: Math.sin(p / 6 * 6.283) * 0.05 }]); // steht am Start
    for (let p = 0; p < 6; p++) L.push([a, 0.24, { G: 1.5, lauf: 0, phase: p / 6, flach: 1, wehen: 0.35, mlen: 1.2, kopfNick: 0.12 + Math.sin(p / 6 * 6.283) * 0.08 }]); // Siegerehrung
    L.push([a, 0.3, { G: 2.15, lauf: 0, phase: 0.1, flach: 1, wehen: 0.3, mlen: 1.05 }]); // Kopf für Listen
    L.push([a, 0.3, { G: 3.3, lauf: 0, phase: 0.1, flach: 1, wehen: 0.3, mlen: 1.05, nurKopf: 46 }]); // großer Kopf für die Ecktasten
  }
  return L;
}
function zuschnitt(s, r) { // nur das Quadrat um den Kopf, Kopf im Nullpunkt
  if (!r) return s; const n = 2 * r + 1, idx = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.round(s.kopf[0]) - s.x - r + i, v = Math.round(s.kopf[1]) - s.y - r + j; if (u >= 0 && v >= 0 && u < s.b && v < s.h) idx[j * n + i] = s.idx[v * s.b + u]; }
  return { b: n, h: n, x: -r, y: -r, kopf: [0, 0], idx };
}
module.exports = { liste, PHASEN };
if (!isMainThread) { const { bild } = require('./pferd.cjs'), L = liste(); parentPort.on('message', (i) => { const [a, w, H] = L[i], s = zuschnitt(bild(a, w, H), H.nurKopf); if (s.b > 255 || s.h > 255 || s.x < -128 || s.x > 127 || s.y < -160 || s.y > 95) throw new Error('Bild ' + i + ' zu groß ' + [s.b, s.h, s.x, s.y]); parentPort.postMessage([i, Buffer.concat([Buffer.from([s.b, s.h, s.x + 128, s.y + 160, s.kopf[0] + 128, s.kopf[1] + 160]), Buffer.from(s.idx)])]); }); }
else if (require.main === module) {
  const L = liste(), aus = new Array(L.length); let n = 0, fertig = 0; const t0 = Date.now(); console.log(L.length, 'Bilder');
  for (let k = 0; k < Math.max(2, os.cpus().length - 2); k++) {
    const w = new Worker(__filename); const weiter = () => { if (n < L.length) w.postMessage(n++); else w.terminate(); };
    w.on('message', ([i, b]) => { aus[i] = Buffer.from(b); if (++fertig % 500 === 0) console.log(fertig, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (fertig === L.length) { const roh = Buffer.concat(aus); fs.writeFileSync(path.join(__dirname, 'pferde.bin'), roh); console.log('roh', (roh.length / 1e6).toFixed(1), 'MB, gepackt', (zlib.deflateRawSync(roh, { level: 9 }).length / 1e6).toFixed(2), 'MB,', ((Date.now() - t0) / 1000).toFixed(0), 's'); } weiter(); });
    w.on('error', e => { console.error(e); process.exit(1); }); weiter();
  }
}
