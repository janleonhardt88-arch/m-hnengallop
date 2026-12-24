// Zeichnet ein Pferd nach dem Vorbild T3 als Pixelbild: glatter Körper aus verschmolzenen Formen, Haar aus Strähnen,
// feste Farbstufen, dunkle Kontur. Läuft nur beim Bauen, das Spiel bekommt fertige Bilder (pferdebogen.cjs).
// Pferdemaß: v nach vorn, r nach rechts, u nach oben. Eine Einheit ist ein Bildpunkt.
const SE = 0.56, CE = 0.83; // Blick auf das Pferd: flacher als auf die Bahn, wie in T3
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// Farbplätze. Das Spiel tauscht die Haarfarben beim Leuchten aus.
const F = { leer: 0, fell: 1, haar: 7, socke: 13, huf: 17, maul: 20, auge: 23, glanz: 24, blesse: 25, kFell: 28, kHaar: 29, iFell: 30, iHaar: 31, nuester: 32 }; // fell 6, haar 6, socke 4, huf 3, maul 3, blesse 3
// l Länge, h Höhe, d Dicke, k Kopf, b Beine, n Halslänge, fuss Dicke der Fesseln, reck Kopf nach vorn
const ARTEN = [
  { id: 'knoedel', l: 0.86, h: 0.8, d: 1.3, k: 1.22, b: 0.7, n: 0.74, bein: 1.15, fuss: 1.1, maehne: 'puschel', m: 1.25, blesse: 0, maul: 1 },
  { id: 'pinsel', l: 1, h: 1, d: 0.94, k: 1, b: 1.02, n: 1.02, bein: 1, fuss: 1, maehne: 'locken', m: 1.12, blesse: 0, maul: 0 },
  { id: 'flitzer', l: 1.07, h: 1.02, d: 0.92, k: 1, b: 1.08, n: 1.02, bein: 0.95, fuss: 1, maehne: 'glatt', m: 1.05, blesse: 1, maul: 0 },
  { id: 'woelkchen', l: 0.97, h: 0.98, d: 1, k: 1, b: 1, n: 1, bein: 1, fuss: 1, maehne: 'wolke', m: 1.1, blesse: 0, maul: 0 },
  { id: 'zicke', l: 0.99, h: 1.02, d: 0.92, k: 0.98, b: 1.05, n: 1.06, bein: 0.95, fuss: 1, maehne: 'iro', m: 1.15, blesse: 0, maul: 0 },
  { id: 'bremse', l: 1.12, h: 1.08, d: 1.24, k: 1.1, b: 0.96, n: 1.02, bein: 1.28, fuss: 1.5, maehne: 'zopf', m: 1.12, blesse: 1, maul: 0 },
  { id: 'funki', l: 0.82, h: 0.82, d: 0.95, k: 1.18, b: 0.92, n: 0.82, bein: 0.98, fuss: 1, maehne: 'wellen', m: 1.05, blesse: 0, maul: 1 },
  { id: 'keks', l: 1, h: 0.98, d: 1.06, k: 1.04, b: 0.98, n: 0.98, bein: 1.05, fuss: 1, maehne: 'kraus', m: 1.1, blesse: 1, maul: 0 },
];

/* Haltung: phase 0..1 Galopp · lauf 0..1 (0 steht) · mlen Mähnenlänge 1..2 · duck 0..1 beim Laden · reck 0..1 im Schub · G Größe */
function baue(A, H) {
  const T = [], G = H.G || 1, ph = H.phase, lauf = H.lauf ?? 1, duck = H.duck || 0, reck = H.reck || 0; // Teile: {a,b,ra,rb,g(ruppe),m(aterial),s(trähne),o(Helligkeit)}
  const wipp = lauf * Math.sin(TAU * (ph + 0.03)), nick = lauf * 0.1 * Math.sin(TAU * (ph + 0.27)) - reck * 0.06 + (H.nick || 0), auf = lauf * (1.6 + 1.7 * wipp) - duck * 2.2 + (H.hoch || 0) + (lauf ? 0 : Math.sin(TAU * ph) * 0.35);
  const beinH = 20.5 * A.b * A.h, cn = Math.cos(nick), sn = Math.sin(nick);
  const K = (v, r, u) => { v *= A.l; u = beinH + u * A.h; const u0 = u - beinH - 5; return [(v * cn - u0 * sn) * G, r * G, (beinH + 5 + v * sn + u0 * cn + auf) * G]; }; // Rumpfpunkt
  const teil = (a, b, ra, rb, g, m, o = 0, s = 0) => T.push({ a, b, ra: ra * G, rb: rb * G, g, m, o, s });
  const D = A.d;
  // Rumpf: Brust, Bauch, Kruppe, Widerrist
  teil(K(-13, 0, 6.6), K(-9.5, 0, 6.6), 6.6 * D, 6.4 * D, 0, F.fell); teil(K(-7, 0, 5.6), K(7, 0, 5), 6.1 * D, 6.5 * D, 0, F.fell); teil(K(11.4, 0, 6.8), K(11.2, 0, 4.8), 5.8 * D, 5.6 * D, 0, F.fell); teil(K(8, 0, 9.8), K(1, 0, 8.4), 3.2 * D, 2.8 * D, 0, F.fell);
  // Hals und Kopf
  const hv = 21.5 * mix(1, A.n, 0.7) + reck * 3 + duck * 1.2, hu = 6.8 + 15.4 * A.n * (1 - 0.3 * reck - 0.2 * duck) - lauf * 0.6 * Math.sin(TAU * (ph + 0.15)), k = A.k, kopf = K(hv, 0, hu);
  teil(K(11, 0, 7.8), [mix(K(11, 0, 7.8)[0], kopf[0], 0.94), 0, mix(K(11, 0, 7.8)[2], kopf[2], 0.94)], 5.2 * mix(D, 1, 0.3), 3.1 * k, 0, F.fell);
  const sk = -0.62 + reck * 0.3 + (H.kopfNick || 0), dr = H.kopfDreh || 0, kv = (v, r, u) => { v *= k; r *= k; u *= k; const a = v * Math.cos(sk) - u * Math.sin(sk), c = v * Math.sin(sk) + u * Math.cos(sk), e = a * Math.cos(dr) - r * Math.sin(dr), f = a * Math.sin(dr) + r * Math.cos(dr); return [kopf[0] + e * G, kopf[1] + f * G, kopf[2] + c * G]; };
  teil(kv(0.4, 0, 0.4), kv(3, 0, 0.1), 4 * k, 3.6 * k, 0, F.fell); teil(kv(1.4, 0, -1.6), kv(3.4, 0, -1.4), 2.9 * k, 2.4 * k, 0, F.fell); teil(kv(4, 0, 0.2), kv(10.4, 0, -0.5), 3 * k, 2.35 * k, 0, F.fell);
  teil(kv(10.8, 0, -0.2), kv(11.6, 0, -1.1), 2.45 * k, 2.1 * k, 0, A.maul ? F.maul : F.fell, A.maul ? 0.25 : -0.1);
  if (A.blesse) teil(kv(4.6, 0, 2.25), kv(11, 0, 1.6), 1.15 * k, 1.25 * k, 20, F.blesse, 0.3);
  for (const r of [-1, 1]) {
    const ohr = [kv(-0.6, r * 2.1, 3), kv(-1.4 - reck * 2, r * 2.7, 7.6)]; teil(ohr[0], ohr[1], 1.7 * k, 0.75 * k, 21 + (r > 0), F.fell, 0.1);
    if (!H.schwindel) { teil(kv(4, r * 2.95, 1.1), kv(4.1, r * 2.95, 0.4), 1.4 * k, 1.35 * k, 23, F.auge); teil(kv(4.75, r * 3.95, 1.75), kv(4.75, r * 3.95, 1.75), 0.55, 0.55, 24, F.glanz); }
    teil(kv(12.6, r * 1.35, 0.1), kv(12.6, r * 1.35, 0.1), 0.8, 0.8, 25, F.nuester);
  }
  // Beine: Bodenphase kurz, dann Schwung nach vorn. Hinten und vorn um einen halben Sprung versetzt
  const huefte = [[-12, -1, 0, 1], [-12, 1, 0.11, 1], [11, -1, 0.46, 0], [11, 1, 0.58, 0]];
  huefte.forEach(([v, r, off, hinten], i) => {
    const q = ((ph + off) % 1 + 1) % 1, steht = 0.3, L = beinH, weit = (hinten ? 13 : 14) * A.l * lauf * (1 + reck * 0.12), mitte = hinten ? -1.5 : 3.2; let fv, fu;
    if (q < steht) { const t = q / steht; fv = mix(weit, -weit, t); fu = 0; } else { const t = (q - steht) / (1 - steht), e = t * t * (3 - 2 * t); fv = mix(-weit, weit, e); fu = Math.sin(Math.PI * Math.pow(t, 0.8)) * (hinten ? 7 : 9.6) * A.b * lauf + Math.sin(Math.PI * t) * 1.5 * lauf; }
    const rr = r * (3.1 * D + (hinten ? 0.5 : 0)), oben = K(v, 0, hinten ? 4.6 : 2.4), O = [oben[0], rr * G, oben[2]], fern = 0;
    const fx = (v * A.l + mitte * lauf + fv) * G, luft = lauf * Math.max(0, wipp) * 2.2 * G, fz = (fu + 3.2 * A.h) * G + luft, P = [fx, rr * 0.92 * G, fz]; // Fesselgelenk
    let l1 = (hinten ? 13.6 : 11) * A.b * A.h * G + (hinten ? 1.5 * G : 0), l2 = (hinten ? 11 : 10) * A.b * A.h * G; const dx = P[0] - O[0], dz = P[2] - O[2]; let d = Math.hypot(dx, dz);
    const max = (l1 + l2) * 0.995; if (d > max) { const f = max / d; P[0] = O[0] + dx * f; P[2] = O[2] + dz * f; d = max; } d = Math.max(d, Math.abs(l1 - l2) + 0.5);
    const c = klemm((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), w = Math.atan2(P[2] - O[2], P[0] - O[0]), biege = hinten ? -Math.acos(c) : Math.acos(c), kn = [O[0] + Math.cos(w + biege) * l1, rr * 0.97 * G, O[2] + Math.sin(w + biege) * l1];
    const g = 1 + i, dick = A.bein, so = A.fuss > 1.5 ? F.socke : F.fell;
    if (hinten) { const mi = [mix(O[0], kn[0], 0.5), rr * G, mix(O[2], kn[2], 0.5)]; teil(O, mi, 5.2 * mix(D, 1, 0.4), 3.7 * dick, g, F.fell); teil(mi, kn, 3.7 * dick, 1.95 * dick, g, F.fell); } else { const mi = [mix(O[0], kn[0], 0.45), rr * G, mix(O[2], kn[2], 0.45)]; teil(O, mi, 3.9 * mix(D, 1, 0.4), 2.7 * dick, g, F.fell); teil(mi, kn, 2.7 * dick, 1.8 * dick, g, F.fell); }
    teil(kn, P, 1.75 * dick, 1.45 * dick, g, F.fell); const m1 = [mix(kn[0], P[0], 0.55), P[1], mix(kn[2], P[2], 0.55)]; teil(m1, P, 1.5 * dick, 1.6 * dick * A.fuss, g, F.socke);
    // Fessel und Huf: im Stand flach, im Schwung nach hinten geklappt
    const kipp = q < steht ? 0.55 : mix(-1.9, 0.75, Math.pow((q - steht) / (1 - steht), 1.3)) * lauf + (1 - lauf) * 0.55, hx = Math.sin(kipp), hz = -Math.cos(kipp), E1 = [P[0] + hx * 2.2 * G, P[1], P[2] + hz * 2.2 * G * A.h]; teil(P, E1, 1.55 * dick * A.fuss, 1.5 * dick * mix(1, A.fuss, 0.6), g, F.socke);
    teil(E1, [E1[0] + hx * 1.3 * G + 0.5 * G, P[1], Math.max(1.3 * G, E1[2] + hz * 1.3 * G)], 1.7 * dick, 1.95 * dick, g, F.huf);
  });
  // Haar: Strähnen aus kurzen Stücken. Wind ist auf den Galopp abgestimmt, damit die Schleife schließt
  let s = 1; const ml = H.mlen || 1, w = (i, a) => Math.sin(TAU * ph * (lauf ? 1 : 1) - i) * a, m = A.m * mix(1, A.h, 0.5), zug = klemm(0.42 * lauf + 0.5 * reck + 0.2 * duck + (H.wehen || 0), 0, 1), heb = (ml - 1) * 5.5 * (1 - reck);
  const straehne = (p, n, len, ra, rb, g, o, welle, richt, fall) => { len *= mix(0.62, 1, klemm(lauf + (H.wehen || 0))); // richt: Seitwärtsrichtung, fall: wie stark das Haar hängt
    let v = p, si = s++; for (let j = 1; j <= n; j++) { const q = j / n, L = len * q, x = p[0] - L * mix(0.35, 0.98, zug) * G, z = p[2] + (-L * mix(fall, fall * 0.22, zug) + Math.sin(q * Math.PI * 0.75) * heb + w(j * 0.95 + si * 1.7, welle * q)) * G, y = p[1] + (richt * L * mix(0.35, 0.12, zug) + w(j * 0.8 + si, welle * 0.7 * q)) * G, neu = [x, y, z]; teil(v, neu, mix(ra, rb, (j - 1) / n), mix(ra, rb, q), g, F.haar, o, si); v = neu; } };
  const nk = kv(-1.6, 0, 3.4), wr = K(9.4, 0, 12.4), an = (q) => { const x = mix(nk[0], wr[0], q), z = mix(nk[2], wr[2], q) + Math.sin(q * Math.PI) * 0.9 * G; return [x, 0, z]; }, st = kv(1.4, 0, 3.7), art = A.maehne, gm = 30;
  const kugel = (p, r, o) => teil(p, p, r, r, gm + (s++ % 7), F.haar, o, s);
  if (art === 'puschel') { // dicker Schopf, fällt über Hals und Augen
    for (let i = 0; i < 9; i++) { const q = i / 8, p = an(q); for (const r of [-1, 1]) straehne([p[0], r * 1.4 * G, p[2] + 1 * G], 5, (13 + (i * 5 % 4) * 1.8) * ml * m, 2.6 * m, 0.7, gm + (i * 2 + (r > 0)) % 9, (i * 2 % 3 - 1) * 0.16, 1.5, r * 0.62, 0.8); }
    for (const r of [-1.4, -0.5, 0.5, 1.4]) straehne([st[0] + 0.6 * G, r * 1.5 * G, st[2] + 0.8 * G], 3, 8 * mix(1, ml, 0.4), 2.3, 0.8, gm + 10 + Math.round(r + 2), r * 0.1, 0.6, r * 0.7, 0.6); teil(kv(1, 0, 4.4), kv(5.4, 0, 3.4), 2.5, 1.5, gm + 14, F.haar, 0.14, s++);
  } else if (art === 'locken') { // lange Wellen mit losen Spitzen
    for (let i = 0; i < 11; i++) { const q = i / 10, p = an(q * 0.92); straehne([p[0], (i % 2 ? 1.2 : -1.2) * G, p[2] + 0.6 * G], 8, (20 + (i * 7 % 5) * 2.4) * ml * m * (1 - q * 0.3), 2 * m, 0.55, gm + i % 7, (i * 2 % 3 - 1) * 0.2, 2.7, (i % 3 - 1) * 0.42, 0.5 + (i % 4) * 0.12); }
    for (const r of [-1, 1]) straehne([st[0], r * G, st[2] + 0.4 * G], 4, 9, 1.8, 0.7, gm + 9 + r, r * 0.14, 1.2, r * 0.5, 0.1);
  } else if (art === 'glatt') { // glatt und windschnittig
    for (let i = 0; i < 12; i++) { const q = i / 11, p = an(q * 0.94); straehne([p[0], (i % 3 - 1) * 1.1 * G, p[2] + 0.7 * G], 6, (18 + (i * 5 % 4) * 2.6) * ml * m, 1.75 * m, 0.45, gm + i % 7, (i * 2 % 3 - 1) * 0.2, 1.5, (i % 3 - 1) * 0.36, 0.3 + (i % 4) * 0.12); }
    for (const r of [-1, 0, 1]) straehne([st[0] + 0.6 * G, r * 1.2 * G, st[2] + 0.4 * G], 4, 9.5, 1.6, 0.5, gm + 9 + r, r * 0.12, 1, r * 0.4, 0.12);
  } else if (art === 'iro') { // Flammenkamm
    for (let i = 0; i < 13; i++) { const q = i / 12, p = an(q * 0.98), L = (8.6 + (i * 5 % 4) * 2) * ml * m; let v = [p[0] + 0.4 * G, 0, p[2] - 0.4 * G], si = s++; const f = (i % 3 - 1) * 0.5; for (let j = 1; j <= 4; j++) { const t = j / 4, zz = L * t, neu = [p[0] - zz * mix(0.72, 1.02, zug) * G - 0.8 * t * t * G, (f * 2.4 * t + w(j + i, 0.7 * t)) * G, p[2] + (zz * mix(0.72, 0.36, zug) - t * t * 1.6 + w(j * 0.9 + i * 1.3, 1.1 * t)) * G]; teil(v, neu, mix(2.35, 0.4, (j - 1) / 4) * m, mix(2.35, 0.4, t) * m, gm + i % 7, F.haar, (i * 2 % 3 - 1) * 0.2, si); v = neu; } }
    for (const r of [-0.6, 0.6]) straehne([st[0], r * G, st[2] + 0.8 * G], 3, 7, 1.9, 0.5, gm + 8 + (r > 0), r * 0.2, 0.7, 0, -0.45);
  } else if (art === 'zopf') { // geflochten, unten mit Quaste
    const n = 8; for (let i = 0; i < n; i++) { const q = i / (n - 1), p = an(q * 0.98); for (const r of [-1, 1]) teil([p[0] + 1.7 * G, r * 0.7 * G, p[2] + 2 * G], [p[0] - 1.6 * G, r * 3 * G, p[2] - 1.4 * G], 2.5 * m, 1.9 * m, gm + (i * 2 + (r > 0)) % 8, F.haar, i % 2 ? 0.16 : -0.14, s++); }
    const e = an(1); for (const r of [-1, 1]) { let v = [e[0] - G, r * 4 * D * G, e[2] - 2.4 * G]; const len = 3 + Math.round((ml - 1) * 5); for (let j = 0; j < len; j++) { const neu = [v[0] - (0.7 + zug * 2.6 * (ml - 0.7)) * G, v[1] + r * 0.4 * G + w(j, 0.5) * G, v[2] - mix(3, 0.9, klemm(zug * (ml - 0.6))) * G + w(j + 1, 0.6) * G]; teil(v, neu, 2.3 * m, 1.7 * m, gm + 8 + j % 3, F.haar, j % 2 ? 0.16 : -0.1, s++); v = neu; } teil(v, [v[0] - 1.2 * G - zug * 2 * G, v[1], v[2] - 3.4 * G], 1.5 * m, 2.4 * m, gm + 12, F.haar, 0.08, s++); }
    for (const r of [-1, 0, 1]) straehne([st[0] + 1 * G, r * 1.2 * G, st[2] + 0.6 * G], 3, 7, 1.9, 0.8, gm + 13 + r, r * 0.12, 0.5, r * 0.7, 0.65);
    if (ml > 1.15) for (let i = 0; i < 7; i++) { const p = an(i / 6); straehne([p[0], (i % 2 ? 1.4 : -1.4) * G, p[2] + 1.6 * G], 5, 13 * (ml - 0.6) * m, 1.7, 0.5, gm + 16 + i % 4, (i % 3 - 1) * 0.18, 1.5, (i % 2 ? 0.4 : -0.4), 0.25); }
  } else if (art === 'wolke') { // Wolkenballen, nach hinten kleiner und lockerer
    const z = 1 + (ml - 1) * 0.6; for (let i = 0; i < 7; i++) { const p = an(i / 6), nj = 4 + Math.round((ml - 1) * 3.4) - (i > 4 ? 1 : 0); for (let j = 0; j < nj; j++) { const zf = (i * 7 + j * 5) % 6 / 5, x = p[0] - (j * 3.3 * z * mix(0.55, 1, zug) + zf * 1.6 - 0.6) * G, y = ((i + j) % 2 ? 1.8 : -1.8) * (1 - j * 0.1); kugel([x, (y + w(i + j, 0.6)) * G, p[2] + (1.4 - j * mix(2, 0.55, zug) + (zf - 0.5) * 2.4 + heb * 0.35 * j / 3 + w(i * 1.4 + j, 0.9)) * G], (3.5 - j * 0.42 + zf * 0.9) * m, 0.16 + ((i + j) % 3 - 1) * 0.1); } }
    for (let i = 0; i < 6; i++) { const p = an(i / 5); straehne([p[0] - 3 * G, (i % 2 ? 1.6 : -1.6) * G, p[2] + 1.4 * G], 6, (15 + (i * 5 % 4) * 2.4) * ml * m, 2.3 * m, 0.7, gm + i % 7, 0.16, 2.4, (i % 2 ? 0.4 : -0.4), 0.4 + (i % 3) * 0.15); }
    kugel([st[0] + 0.5 * G, 0, st[2] + 1 * G], 3, 0.2); kugel([st[0] + 2.8 * G, 1.5 * G, st[2] - 0.2 * G], 2.2, 0.1); kugel([st[0] + 2.8 * G, -1.5 * G, st[2] - 0.2 * G], 2.2, 0.1); kugel([st[0] - 1.6 * G, 0, st[2] + 2 * G], 2.4, 0.24);
  } else if (art === 'wellen') { // große weiche Wellen, Lockenschopf
    for (let i = 0; i < 10; i++) { const q = i / 9, p = an(q); straehne([p[0], (i % 2 ? 1.4 : -1.4) * G, p[2] + 0.8 * G], 7, (16 + (i * 5 % 4) * 2) * ml * m, 2.2 * m, 0.7, gm + i % 7, (i * 2 % 3 - 1) * 0.18, 2.4, i % 2 ? 0.5 : -0.5, 0.55); }
    for (const r of [-1, 0, 1]) kugel([st[0] + (1 - Math.abs(r)) * 1.6 * G, r * 2.4 * G, st[2] + 0.8 * G], 2.7, r * 0.14); kugel([st[0] - 1.6 * G, 0, st[2] + 2 * G], 2.4, 0.16); straehne(st, 4, 9, 2, 0.7, gm + 9, 0.12, 1.4, 0.3, 0.1);
  } else { // kraus: runder Lockenkopf
    for (let i = 0; i < 9; i++) { const q = i / 8, p = an(q); for (const r of [-1, 0, 1]) for (let j = 0; j < 3 + Math.round((ml - 1) * 3); j++) { const zf = (i * 5 + j * 3 + r + 7) % 5 / 4; kugel([p[0] - ((r ? 0.2 : 1.8) + j * 2.8 * mix(0.7, 1.15, zug) + (i % 2) * 0.9) * G, (r * (2.7 + j * 0.55) + w(i + j, 0.4)) * G, p[2] + ((r ? -0.6 : 2.2) - j * mix(2, 0.45, zug) + (zf - 0.5) * 1.6 + heb * 0.4 * j / 2 + w(i * 1.7 + j, 0.6)) * G], (2 + zf * 0.75) * m, ((i * 2 + j + r + 1) % 3 - 1) * 0.24); } }
    for (const [v, r, u] of [[1.6, -2, 0.4], [1.6, 2, 0.4], [2, 0, 1.4], [0, -1.4, 2], [0, 1.4, 2]]) kugel([st[0] + v * G, r * G, st[2] + u * G], 2.3, (v + r) * 0.06);
  }
  // Schweif: weht waagerecht und schlägt am Ende hoch
  const zs = klemm(zug + 0.28 * lauf);
  const sa = K(-18, 0, 9.8), dick = { puschel: 1.15, wolke: 1.2, kraus: 1.1, zopf: 1.15 }[art] || 1, sl = { glatt: 25, iro: 22, zopf: 25, locken: 25, puschel: 18 }[art] || 21;
  if (art === 'wolke') { const n = 8 + Math.round((ml - 1) * 4); for (let j = 0; j < n; j++) for (const e of [-1, 1]) { const zf = (j * 5 + e + 1) % 4 / 3; kugel([sa[0] - (0.6 + j * 2.6 + (e > 0) * 1.1) * G, (e * 1.4 + w(j, 0.8)) * G, sa[2] + (Math.sin(j * 0.45) * 3 * zs - j * mix(1.9, 0.8, zs) + e * 1.5 * Math.sin(j / n * Math.PI) + w(j * 0.8, 1)) * G], (1.5 + Math.sin((j + 0.5) / n * Math.PI) * 1.9 + zf * 0.5) * m, 0.12 + (j % 3 - 1) * 0.1); } }
  else for (let i = 0; i < 9; i++) { // Bündel, in der Mitte am dicksten, Spitzen laufen auseinander
    const a = i / 8 - 0.5, a2 = (i * 4 % 9) / 8 - 0.5, L = sl * (0.7 + (i * 5 % 7) * 0.06) * mix(1, ml, 0.75) * m, n = 9; let v = [sa[0] + 1.5 * G, a * 1.2 * G, sa[2]], si = s++; const locke = art === 'locken' || art === 'wellen' || art === 'kraus' ? 2.4 : 1.3;
    for (let j = 1; j <= n; j++) { const q = j / n, bauch = Math.sin(q * Math.PI * 0.85), x = sa[0] - L * q * mix(0.45, 0.96, zs) * G, y = (a * 6 * bauch + a * 4 * q + w(j * 0.7, 1.4 * q)) * G, z = sa[2] + (Math.sin(q * 2.5) * 4.4 * mix(0.6, 1, zs) - q * q * L * mix(0.85, 0.3, zs) * (1 - reck * 0.5) + a2 * (8.5 * bauch + 6 * q * q) + w(j * 0.8 + 0.6, locke * q) + Math.max(0, q - 0.55) * 9 * (0.4 + zs)) * G, neu = [x, y, z]; teil(v, neu, mix(1.3, 1.85, bauch) * dick * (1 - (j - 1) / n * 0.7), mix(1.3, 1.85, bauch) * dick * (1 - q * 0.7), 60 + i, F.haar, (i % 3 - 1) * 0.2, si); v = neu; }
  }
  T.kopf = kv(4.5, 0, 1.5); return T;
}

const LICHT = (() => { const l = [-0.32, 0.74, 0.58], n = Math.hypot(...l); return l.map(v => v / n); })(); // im Bild: von links oben
/* Ein Bild. winkel: Richtung auf dem Schirm (0 nach rechts, 90 Grad nach unten). Rückgabe: { b, h, x, y, idx } mit Fußpunkt als Nullpunkt */
function bild(art, winkel, H) {
  const A = ARTEN[art], T = baue(A, H), seit = Math.cos(winkel) < 0 ? -1 : 1, steil = Math.asin(klemm(Math.sin(winkel), -1, 1)), roll = H.flach ? 0 : steil * 0.36 * klemm((1.45 - Math.abs(steil)) / 0.5), rest = steil - roll, g = Math.atan2(Math.sin(rest) / SE, seit * Math.cos(rest)), cr = Math.cos(roll * seit), sr = Math.sin(roll * seit), rx = Math.cos(g), rz = Math.sin(g), N = T.length;
  // Teile gleich in Schirmkoordinaten: X rechts, Y oben, Z zum Betrachter
  const P = new Float32Array(N * 8); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, zmax = -1e9; const hk = Math.cos(H.kipp || 0), hs = Math.sin(H.kipp || 0);
  const schirm = ([v, r0, u0]) => { const r = r0 * hk - u0 * hs, u = u0 * hk + r0 * hs, X = v * rx - r * rz, W = v * rz + r * rx; const Y = u * CE - W * SE; return [X * cr + Y * sr, Y * cr - X * sr, W * CE + u * SE]; };
  T.forEach((t, i) => { const e = [t.a, t.b].map(schirm); const R = Math.max(t.ra, t.rb); P.set([...e[0], ...e[1], t.ra, t.rb], i * 8); for (const q of e) { x0 = Math.min(x0, q[0] - R); x1 = Math.max(x1, q[0] + R); y0 = Math.min(y0, q[1] - R); y1 = Math.max(y1, q[1] + R); zmax = Math.max(zmax, q[2] + R); } });
  x0 = Math.floor(x0) - 2; x1 = Math.ceil(x1) + 2; const oben = Math.ceil(y1) + 2, unten = Math.floor(y0) - 2, b = x1 - x0, h = oben - unten;
  const rumpf = [], beine = [[], [], [], []], einzeln = []; T.forEach((t, i) => { if (t.g === 0) rumpf.push(i); else if (t.g <= 4) beine[t.g - 1].push(i); else einzeln.push(i); });
  const kegel = (i, x, y, z) => { const o = i * 8, ax = P[o], ay = P[o + 1], az = P[o + 2], bx = P[o + 3] - ax, by = P[o + 4] - ay, bz = P[o + 5] - az, px = x - ax, py = y - ay, pz = z - az, l = bx * bx + by * by + bz * bz; let t = l > 1e-6 ? (px * bx + py * by + pz * bz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (P[o + 6] + (P[o + 7] - P[o + 6]) * t); };
  const smin = (a, c, k) => { const q = Math.max(0, k - Math.abs(a - c)) / k; return Math.min(a, c) - q * q * k * 0.25; };
  let nah = -1; // Nummer des nächsten Teils bei der letzten Abfrage
  const koerper = (L, x, y, z) => { // nur Rumpf und Beine, weich verschmolzen
    let d = 1e9, m = 1e9, n = -1; for (const i of L.r) { const e = kegel(i, x, y, z); if (e < m) { m = e; n = i; } d = d > 1e8 ? e : smin(d, e, 3.2); }
    for (const B of L.b) { let q = 1e9, mm = 1e9, nn = -1; for (const i of B) { const e = kegel(i, x, y, z); if (e < mm) { mm = e; nn = i; } q = q > 1e8 ? e : smin(q, e, 1.1); } if (nn < 0) continue; const alt = d; d = d > 1e8 ? q : Math.min(smin(alt, q, 2.6), d); if (mm < m) { m = mm; n = nn; } }
    nah = n; return d;
  };
  const feld = (L, x, y, z) => { let d = koerper(L, x, y, z), n = nah; for (const i of L.e) { const e = kegel(i, x, y, z); if (e < d) { d = e; n = i; } } nah = n; return d; };
  const U = 3, tiefe = new Float32Array(b * h).fill(-1e9), idx = new Uint8Array(b * h), grp = new Int16Array(b * h).fill(-1), HZ = [];
  // Je Bildpunkt neun Strahlen: Mehrheit entscheidet über Material, Mittelwert über die Helligkeit
  const trifft = (o, x, y, rand) => { const ax = P[o], ay = P[o + 1], bx = P[o + 3] - ax, by = P[o + 4] - ay, l = bx * bx + by * by, px = x - ax, py = y - ay; let t = l > 1e-6 ? (px * bx + py * by) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dy = py - by * t, R = Math.max(P[o + 6], P[o + 7]) + rand; return dx * dx + dy * dy < R * R; };
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < b - 1; i++) {
    const X = x0 + i + 0.5, Y = oben - j - 0.5, L = { r: [], b: [[], [], [], []], e: [] }; for (const q of rumpf) if (trifft(q * 8, X, Y, 4.2)) L.r.push(q); beine.forEach((B, c) => { for (const q of B) if (trifft(q * 8, X, Y, 3.4)) L.b[c].push(q); }); for (const q of einzeln) if (trifft(q * 8, X, Y, 0.8)) L.e.push(q);
    if (!L.r.length && !L.e.length && !L.b.some(B => B.length)) continue;
    const stimmen = new Map(); let n = 0;
    for (let v = 0; v < U; v++) for (let u = 0; u < U; u++) {
      const x = x0 + i + (u + 0.5) / U, y = oben - j - (v + 0.5) / U; let z = zmax + 1, d = 0, ok = false; for (let q = 0; q < 60 && z > -60; q++) { d = feld(L, x, y, z); if (d < 0.06) { ok = true; break; } z -= Math.max(0.05, d * 0.92); } if (!ok) continue; n++;
      const t = nah, e = 0.35, nx = feld(L, x + e, y, z) - feld(L, x - e, y, z), ny = feld(L, x, y + e, z) - feld(L, x, y - e, z), nz = feld(L, x, y, z + e) - feld(L, x, y, z - e), l = Math.hypot(nx, ny, nz) || 1; let hell = (nx * LICHT[0] + ny * LICHT[1] + nz * LICHT[2]) / l + T[t].o; if (T[t].g >= 1 && T[t].g <= 4) { const r = (T[t].g % 2 ? -1 : 1) * rx; hell -= r < -0.15 ? 0.34 : 0.04; }
      const m = T[t].m, k = m === F.haar ? 1000 + T[t].s : m; if (m === F.haar) hell += 0.14; const S = stimmen.get(k) || { n: 0, hell: 0, z: 0, t }; S.n++; S.hell += hell; S.z += z; stimmen.set(k, S);
    }
    if (n < 5) continue; let best = null; for (const S of stimmen.values()) if (!best || S.n > best.n || (S.n === best.n && S.z / S.n > best.z / best.n)) best = S; for (const [k, S] of stimmen) if ((k === F.auge || k === F.glanz || k === F.nuester) && S.n >= 4) best = S;
    const t = T[best.t], p = j * b + i, l = best.hell / best.n; tiefe[p] = best.z / best.n; grp[p] = t.m === F.haar ? 100 + t.g : t.g; HZ.push(p);
    const st = (gr) => { let q = 0; for (const s of gr) if (l > s) q++; return q; };
    idx[p] = t.m === F.fell ? F.fell + st([-0.32, 0.12, 0.56, 0.86, 0.975]) : t.m === F.haar ? F.haar + st([-0.18, 0.2, 0.52, 0.8, 0.97]) : t.m === F.socke ? F.socke + st([0, 0.42, 0.8]) : t.m === F.huf ? F.huf + st([0.25, 0.75]) : t.m === F.maul ? F.maul + st([0.1, 0.65]) : t.m === F.blesse ? F.blesse + st([0.1, 0.6]) : t.m;
  }
  // Einzelne Ausreißer in der Helligkeit glätten
  for (let r = 0; r < 2; r++) { const alt = idx.slice(); for (const p of HZ) { const c = alt[p]; if (c >= F.auge && c <= F.glanz || c === F.nuester) continue; const z = {}; let gl = 0; for (const q of [p - 1, p + 1, p - b, p + b]) { const e = alt[q]; if (e === c) gl++; if (e && grp[q] === grp[p]) z[e] = (z[e] || 0) + 1; } if (gl) continue; let m = 0, w = 0; for (const e in z) if (z[e] > w) { w = z[e]; m = +e; } if (w >= 2) idx[p] = m; } }
  // Kontur außen, innen nur an echten Tiefensprüngen
  const neu = []; for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) {
    const p = j * b + i, leer = !idx[p]; let k = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= b || y >= h) continue; const q = y * b + x; if (!idx[q]) continue; const haar = grp[q] >= 100;
      if (leer) { k = Math.max(k, haar ? F.kHaar : F.kFell); } else if (grp[q] !== grp[p] && !(idx[p] >= F.auge && idx[p] <= F.nuester)) { const dz = tiefe[q] - tiefe[p], hp = grp[p] >= 100; if (haar && hp ? dz > 2.6 : haar !== hp ? dz > 0.7 && haar : dz > 3.4) k = Math.max(k, haar ? F.iHaar : F.iFell); } }
    if (k) neu.push(p, k);
  }
  for (let i = 0; i < neu.length; i += 2) idx[neu[i]] = neu[i + 1];
  // auf das Nötige beschneiden
  let a0 = b, a1 = -1, c0 = h, c1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) if (idx[j * b + i]) { a0 = Math.min(a0, i); a1 = Math.max(a1, i); c0 = Math.min(c0, j); c1 = Math.max(c1, j); }
  const nb = a1 - a0 + 1, nh = c1 - c0 + 1, aus = new Uint8Array(nb * nh); for (let j = 0; j < nh; j++) for (let i = 0; i < nb; i++) aus[j * nb + i] = idx[(j + c0) * b + i + a0];
  const kp = schirm(T.kopf); return { b: nb, h: nh, x: x0 + a0, y: c0 - oben, idx: aus, kopf: [Math.round(kp[0]), Math.round(-kp[1])] };
}
module.exports = { F, ARTEN, bild, SE };
