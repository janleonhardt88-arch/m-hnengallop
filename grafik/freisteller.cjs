// Liest einen Gemini-Bogen mit magentafarbenem Grund und rechnet Ausschnitte auf Spielgröße herunter: Mittelwert je Punkt, leicht nachgeschärft, wenige Farben
const { execFileSync } = require('child_process'), path = require('path');
function bogen(name, B = 2688, H = 1512, tuerkis = false) { const d = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(__dirname, '../Entwuerfe/Bilder', name), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e9 }); if (d.length !== B * H * 3) throw Error(name + ' hat andere Maße'); return { d, B, H, tuerkis, deckung: tuerkis ? deckungTuerkis : deckung }; }
const deckung = (r, g, b) => 1 - Math.max(0, Math.min(1, (Math.min(r, b) - g - 95) / 90)); // Magenta: Rot und Blau hoch, Grün niedrig
const deckungTuerkis = (r, g, b) => 1 - Math.max(0, Math.min(1, (Math.min(g, b) - r - 95) / 90)); // für rosa Blüten: Grund in Türkis
// Bildpunkte dicht am Grund tragen dessen Farbe mit sich. sauber() merkt sich, welche weit genug weg liegen
function sauber(Q, r = 4) { const { d, B, H } = Q, N = B * H, g = new Uint8Array(N), z = new Uint8Array(N); for (let p = 0; p < N; p++) g[p] = Q.deckung(d[p * 3], d[p * 3 + 1], d[p * 3 + 2]) < 0.97 ? 1 : 0; for (let y = 0; y < H; y++) { let l = -99; for (let x = 0; x < B; x++) { const p = y * B + x; if (g[p]) l = x; if (x - l <= r) z[p] = 1; } l = 1e9; for (let x = B - 1; x >= 0; x--) { const p = y * B + x; if (g[p]) l = x; if (l - x <= r) z[p] = 1; } } const f = new Uint8Array(N); for (let x = 0; x < B; x++) { let l = -99; for (let y = 0; y < H; y++) { const p = y * B + x; if (z[p]) l = y; if (y - l <= r) f[p] = 1; } l = 1e9; for (let y = H - 1; y >= 0; y--) { const p = y * B + x; if (z[p]) l = y; if (l - y <= r) f[p] = 1; } } return f; }
// wo(u, v) liefert zu einem Punkt im Ziel (Bruchteile erlaubt) die Stelle im Bogen
function rechnen(Q, b, h, wo, { schaerfe = 0.55, farben = 40, saum = [58, 32, 34], proben = 6, saumAb = 45, unrein = null } = {}) {
  const C = new Float32Array(b * h * 3), da = new Uint8Array(b * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { let A = 0, R = 0, G = 0, L = 0, n = 0;
    for (let j = 0; j < proben; j++) for (let i = 0; i < proben; i++) { const [X, Y] = wo(x + (i + 0.5) / proben, y + (j + 0.5) / proben), o = Math.max(0, Math.min(Q.H - 1, Math.floor(Y))) * Q.B + Math.max(0, Math.min(Q.B - 1, Math.floor(X))), p = o * 3, r = Q.d[p], g = Q.d[p + 1], l = Q.d[p + 2], a = Q.deckung(r, g, l); A += a; if (unrein && unrein[o]) continue; n += a; R += r * a; G += g * a; L += l * a; }
    const p = y * b + x; if (A > proben * proben / 2) { da[p] = n > 1.5 ? 1 : 2; if (da[p] === 1) { C[p * 3] = R / n; C[p * 3 + 1] = G / n; C[p * 3 + 2] = L / n; } } }
  for (let runde = 0; runde < 4; runde++) { const L = []; for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const p = y * b + x; if (da[p] !== 2) continue; let n = 0; const m = [0, 0, 0]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j, q = Y * b + X; if (X < 0 || Y < 0 || X >= b || Y >= h || da[q] !== 1) continue; n++; for (let c = 0; c < 3; c++) m[c] += C[q * 3 + c]; } if (n) L.push([p, m.map(v => v / n * (runde ? 1 : 0.72))]); } for (const [p, m] of L) { da[p] = 1; C.set(m, p * 3); } } // Randpunkte übernehmen die Farbe von innen, etwas dunkler
  for (let p = 0; p < da.length; p++) if (da[p] === 2) da[p] = 0;
  const F = new Float32Array(C.length), punkte = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const p = y * b + x; if (!da[p]) continue; let n = 0; const m = [0, 0, 0]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= b || Y >= h || !da[Y * b + X]) continue; n++; for (let c = 0; c < 3; c++) m[c] += C[(Y * b + X) * 3 + c]; }
    let f = [0, 1, 2].map(c => Math.max(0, Math.min(255, C[p * 3 + c] + (C[p * 3 + c] - m[c] / n) * schaerfe))); const rosa = unrein && !Q.tuerkis ? Math.min(f[0], f[2]) - f[1] : 0; if (rosa > 8) f = [f[0] - rosa, f[1], f[2] - rosa]; if (saum && n < 9 && (Q.tuerkis ? Math.min(f[1], f[2]) - f[0] : Math.min(f[0], f[2]) - f[1]) > saumAb) f = saum; F.set(f, p * 3); punkte.push(f); }
  const T = palette(punkte, farben), px = new Int32Array(b * h); for (let p = 0; p < b * h; p++) if (da[p]) { const f = T[naechste(T, F[p * 3], F[p * 3 + 1], F[p * 3 + 2])]; px[p] = 255 << 24 | Math.round(f[2]) << 16 | Math.round(f[1]) << 8 | Math.round(f[0]); }
  return { b, h, px };
}
function naechste(T, r, g, b) { let k = 0, m = 1e9; for (let i = 0; i < T.length; i++) { const t = T[i], e = 0.3 * (t[0] - r) ** 2 + 0.59 * (t[1] - g) ** 2 + 0.11 * (t[2] - b) ** 2; if (e < m) { m = e; k = i; } } return k; }
function palette(P, n) { // Medianschnitt, danach drei Runden Mittelwerte
  let K = [P]; while (K.length < n) { let w = -1, a = 0, s = 0; K.forEach((L, i) => { if (L.length < 2) return; for (let c = 0; c < 3; c++) { let u = 1e9, o = -1e9; for (const f of L) { if (f[c] < u) u = f[c]; if (f[c] > o) o = f[c]; } const e = (o - u) * [0.8, 1, 0.55][c] * Math.sqrt(L.length); if (e > w) { w = e; a = i; s = c; } } }); if (w <= 0) break; const L = K[a].sort((x, y) => x[s] - y[s]), m = L.length >> 1; K.splice(a, 1, L.slice(0, m), L.slice(m)); }
  let T = K.map(L => [0, 1, 2].map(c => L.reduce((q, f) => q + f[c], 0) / L.length));
  for (let r = 0; r < 3; r++) { const S = T.map(() => [0, 0, 0, 0]); for (const f of P) { const s = S[naechste(T, ...f)]; s[0] += f[0]; s[1] += f[1]; s[2] += f[2]; s[3]++; } T = S.map((s, i) => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : T[i]); }
  return T;
}
module.exports = { bogen, rechnen, deckung, sauber };
