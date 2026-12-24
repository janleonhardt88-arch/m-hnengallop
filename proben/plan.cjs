// Grundriss aller Strecken mit Zäunen, Pfeilen und Überführung, ohne Landschaft: node proben/plan.cjs -> pruefbilder/plan.png
const { STRECKEN, baueStrecke, SCHRAEG, M, MY } = require('../quelle/strecke.js'), png = require('./png.cjs'), path = require('path');
const b = 1000, h = 1140, px = new Int32Array(b * h).fill(0xff63c6a5 | 0), c = (r, g, u) => 255 << 24 | u << 16 | g << 8 | r;
STRECKEN.forEach((d, n) => { const S = baueStrecke(d), ox = 10 + (n % 2) * 490, oy = 10 + (n >> 1) * 280, set = (x, y, f) => { x = Math.round(x + ox); y = Math.round(y + oy); if (x >= 0 && y >= 0 && x < b && y < h) px[y * b + x] = f; };
  for (const oben of [0, 1]) for (let s = 0; s < S.L; s += 0.4) { if (S.oben(s) !== !!oben) continue; const hub = S.hub(s) / MY; for (let e = -S.halb - 6; e <= S.halb + 6; e += 0.5) { const q = S.ort(s, e), a = Math.abs(e); set(q.x, q.z * SCHRAEG - hub, a > S.halb + 5 ? c(120, 70, 40) : a > S.halb ? c(150, 190, 90) : s < 3 ? c(255, 255, 255) : S.pfeil(s) && a < 6 ? c(255, 250, 210) : oben && hub > 12 ? c(190, 140, 90) : c(235, 210, 160)); } }
  for (const [x, y] of [[27, 8], [453, 8], [27, 262], [453, 262]]) for (let w = 0; w < 6.3; w += 0.01) { const X = x + Math.cos(w) * 52, Y = y + Math.sin(w) * 50; if (X > 27 && X < 453 && Y > 8 && Y < 262) set(X, Y, c(200, 60, 60)); }
  for (const [x0, y0, x1, y1, k] of d.zuschauer) for (let i = 0; i < k; i++) for (let j = 0; j < 9; j++) set(x0 + (x1 - x0) * i / Math.max(1, k - 1) + j % 3, y0 + (y1 - y0) * i / Math.max(1, k - 1) - (j / 3 | 0), c(60, 60, 200));
  console.log(d.name.padEnd(18), 'Länge', S.L, 'Rennen', S.L * d.runden, 'engster Radius', (1 / Math.max(...S.k.map(Math.abs))).toFixed(0), S.mitte >= 0 ? 'Überführung bei ' + S.mitte : ''); });
png(path.join(__dirname, '../pruefbilder/plan.png'), b, h, px, 2);
