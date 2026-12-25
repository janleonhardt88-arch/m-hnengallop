// Zeichnet alle zehn Tiere nach dem Vorbild T3 als Pixelbild: glatter Körper aus verschmolzenen Formen, Haar/Federn/Tentakel,
// feste Farbstufen, dunkle Kontur. Läuft nur beim Bauen, das Spiel bekommt fertige Bilder (pferdebogen.cjs).
// Maß: v nach vorn, r nach rechts, u nach oben. Eine Einheit ist ein Bildpunkt.
const SE = 0.56, CE = 0.83; // Blick auf das Tier: flacher als auf die Bahn, wie in T3
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// Farbplätze. Das Spiel tauscht die Haarfarben (F.haar) beim Leuchten aus.
const F = { leer: 0, fell: 1, haar: 7, socke: 13, huf: 17, maul: 20, auge: 23, glanz: 24, blesse: 25, kFell: 28, kHaar: 29, iFell: 30, iHaar: 31, nuester: 32 }; // fell 6, haar 6, socke 4, huf 3, maul 3, blesse 3

const ARTEN = [
  { id: 'knoedel', typ: 'pferd', l: 0.86, h: 0.8, d: 1.3, k: 1.22, b: 0.7, n: 0.74, bein: 1.15, fuss: 1.1, maehne: 'puschel', m: 1.25, blesse: 0, maul: 1 },
  { id: 'funki', typ: 'pferd', l: 0.82, h: 0.82, d: 0.95, k: 1.18, b: 0.92, n: 0.82, bein: 0.98, fuss: 1, maehne: 'wellen', m: 1.05, blesse: 0, maul: 1 },
  { id: 'miezi', typ: 'katze' },
  { id: 'wuffi', typ: 'hund' },
  { id: 'blubb', typ: 'oktopus' },
  { id: 'fluff', typ: 'lama' },
  { id: 'koko', typ: 'papagei' },
  { id: 'hoppel', typ: 'hase' },
  { id: 'rosti', typ: 'fuchs' },
  { id: 'watschel', typ: 'pinguin' },
];

/* Haltung: phase 0..1 Laufzyklus · lauf 0..1 (0 steht) · mlen Leuchtgröße 1..2 · duck 0..1 beim Laden · reck 0..1 im Schub · G Größe */
function bauePferd(A, H) {
  const T = [], G = H.G || 1, ph = H.phase, lauf = H.lauf ?? 1, duck = H.duck || 0, reck = H.reck || 0;
  const wipp = lauf * Math.sin(TAU * (ph + 0.03)), nick = lauf * 0.1 * Math.sin(TAU * (ph + 0.27)) - reck * 0.06 + (H.nick || 0), auf = lauf * (1.6 + 1.7 * wipp) - duck * 2.2 + (H.hoch || 0) + (lauf ? 0 : Math.sin(TAU * ph) * 0.35);
  const beinH = 20.5 * A.b * A.h, cn = Math.cos(nick), sn = Math.sin(nick);
  const K = (v, r, u) => { v *= A.l; u = beinH + u * A.h; const u0 = u - beinH - 5; return [(v * cn - u0 * sn) * G, r * G, (beinH + 5 + v * sn + u0 * cn + auf) * G]; };
  const teil = (a, b, ra, rb, g, m, o = 0, s = 0) => T.push({ a, b, ra: ra * G, rb: rb * G, g, m, o, s });
  const D = A.d;
  teil(K(-13, 0, 6.6), K(-9.5, 0, 6.6), 6.6 * D, 6.4 * D, 0, F.fell); teil(K(-7, 0, 5.6), K(7, 0, 5), 6.1 * D, 6.5 * D, 0, F.fell); teil(K(11.4, 0, 6.8), K(11.2, 0, 4.8), 5.8 * D, 5.6 * D, 0, F.fell); teil(K(8, 0, 9.8), K(1, 0, 8.4), 3.2 * D, 2.8 * D, 0, F.fell);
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
  const huefte = [[-12, -1, 0, 1], [-12, 1, 0.11, 1], [11, -1, 0.46, 0], [11, 1, 0.58, 0]];
  huefte.forEach(([v, r, off, hinten], i) => {
    const q = ((ph + off) % 1 + 1) % 1, steht = 0.3, weit = (hinten ? 13 : 14) * A.l * lauf * (1 + reck * 0.12), mitte = hinten ? -1.5 : 3.2; let fv, fu;
    if (q < steht) { const t = q / steht; fv = mix(weit, -weit, t); fu = 0; } else { const t = (q - steht) / (1 - steht), e = t * t * (3 - 2 * t); fv = mix(-weit, weit, e); fu = Math.sin(Math.PI * Math.pow(t, 0.8)) * (hinten ? 7 : 9.6) * A.b * lauf + Math.sin(Math.PI * t) * 1.5 * lauf; }
    const rr = r * (3.1 * D + (hinten ? 0.5 : 0)), oben = K(v, 0, hinten ? 4.6 : 2.4), O = [oben[0], rr * G, oben[2]];
    const fx = (v * A.l + mitte * lauf + fv) * G, luft = lauf * Math.max(0, wipp) * 2.2 * G, fz = (fu + 3.2 * A.h) * G + luft, P = [fx, rr * 0.92 * G, fz];
    let l1 = (hinten ? 13.6 : 11) * A.b * A.h * G + (hinten ? 1.5 * G : 0), l2 = (hinten ? 11 : 10) * A.b * A.h * G; const dx = P[0] - O[0], dz = P[2] - O[2]; let d = Math.hypot(dx, dz);
    const max = (l1 + l2) * 0.995; if (d > max) { const f = max / d; P[0] = O[0] + dx * f; P[2] = O[2] + dz * f; d = max; } d = Math.max(d, Math.abs(l1 - l2) + 0.5);
    const c = klemm((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), w = Math.atan2(P[2] - O[2], P[0] - O[0]), biege = hinten ? -Math.acos(c) : Math.acos(c), kn = [O[0] + Math.cos(w + biege) * l1, rr * 0.97 * G, O[2] + Math.sin(w + biege) * l1];
    const g = 1 + i, dick = A.bein;
    if (hinten) { const mi = [mix(O[0], kn[0], 0.5), rr * G, mix(O[2], kn[2], 0.5)]; teil(O, mi, 5.2 * mix(D, 1, 0.4), 3.7 * dick, g, F.fell); teil(mi, kn, 3.7 * dick, 1.95 * dick, g, F.fell); } else { const mi = [mix(O[0], kn[0], 0.45), rr * G, mix(O[2], kn[2], 0.45)]; teil(O, mi, 3.9 * mix(D, 1, 0.4), 2.7 * dick, g, F.fell); teil(mi, kn, 2.7 * dick, 1.8 * dick, g, F.fell); }
    teil(kn, P, 1.75 * dick, 1.45 * dick, g, F.fell); const m1 = [mix(kn[0], P[0], 0.55), P[1], mix(kn[2], P[2], 0.55)]; teil(m1, P, 1.5 * dick, 1.6 * dick * A.fuss, g, F.socke);
    const kipp = q < steht ? 0.55 : mix(-1.9, 0.75, Math.pow((q - steht) / (1 - steht), 1.3)) * lauf + (1 - lauf) * 0.55, hx = Math.sin(kipp), hz = -Math.cos(kipp), E1 = [P[0] + hx * 2.2 * G, P[1], P[2] + hz * 2.2 * G * A.h]; teil(P, E1, 1.55 * dick * A.fuss, 1.5 * dick * mix(1, A.fuss, 0.6), g, F.socke);
    teil(E1, [E1[0] + hx * 1.3 * G + 0.5 * G, P[1], Math.max(1.3 * G, E1[2] + hz * 1.3 * G)], 1.7 * dick, 1.95 * dick, g, F.huf);
  });
  let s = 1; const ml = H.mlen || 1, w = (i, a) => Math.sin(TAU * ph - i) * a, m = A.m * mix(1, A.h, 0.5), zug = klemm(0.42 * lauf + 0.5 * reck + 0.2 * duck + (H.wehen || 0), 0, 1), heb = (ml - 1) * 5.5 * (1 - reck);
  const straehne = (p, n, len, ra, rb, g, o, welle, richt, fall) => { len *= mix(0.62, 1, klemm(lauf + (H.wehen || 0)));
    let v = p, si = s++; for (let j = 1; j <= n; j++) { const q = j / n, L = len * q, x = p[0] - L * mix(0.35, 0.98, zug) * G, z = p[2] + (-L * mix(fall, fall * 0.22, zug) + Math.sin(q * Math.PI * 0.75) * heb + w(j * 0.95 + si * 1.7, welle * q)) * G, y = p[1] + (richt * L * mix(0.35, 0.12, zug) + w(j * 0.8 + si, welle * 0.7 * q)) * G, neu = [x, y, z]; teil(v, neu, mix(ra, rb, (j - 1) / n), mix(ra, rb, q), g, F.haar, o, si); v = neu; } };
  const nk = kv(-1.6, 0, 3.4), wr = K(9.4, 0, 12.4), an = (q) => { const x = mix(nk[0], wr[0], q), z = mix(nk[2], wr[2], q) + Math.sin(q * Math.PI) * 0.9 * G; return [x, 0, z]; }, st = kv(1.4, 0, 3.7), art = A.maehne, gm = 30;
  const kugel = (p, r, o) => teil(p, p, r, r, gm + (s++ % 7), F.haar, o, s);
  if (art === 'puschel') {
    for (let i = 0; i < 9; i++) { const q = i / 8, p = an(q); for (const r of [-1, 1]) straehne([p[0], r * 1.4 * G, p[2] + 1 * G], 5, (13 + (i * 5 % 4) * 1.8) * ml * m, 2.6 * m, 0.7, gm + (i * 2 + (r > 0)) % 9, (i * 2 % 3 - 1) * 0.16, 1.5, r * 0.62, 0.8); }
    for (const r of [-1.4, -0.5, 0.5, 1.4]) straehne([st[0] + 0.6 * G, r * 1.5 * G, st[2] + 0.8 * G], 3, 8 * mix(1, ml, 0.4), 2.3, 0.8, gm + 10 + Math.round(r + 2), r * 0.1, 0.6, r * 0.7, 0.6); teil(kv(1, 0, 4.4), kv(5.4, 0, 3.4), 2.5, 1.5, gm + 14, F.haar, 0.14, s++);
  } else {
    for (let i = 0; i < 10; i++) { const q = i / 9, p = an(q); straehne([p[0], (i % 2 ? 1.4 : -1.4) * G, p[2] + 0.8 * G], 7, (16 + (i * 5 % 4) * 2) * ml * m, 2.2 * m, 0.7, gm + i % 7, (i * 2 % 3 - 1) * 0.18, 2.4, i % 2 ? 0.5 : -0.5, 0.55); }
    for (const r of [-1, 0, 1]) kugel([st[0] + (1 - Math.abs(r)) * 1.6 * G, r * 2.4 * G, st[2] + 0.8 * G], 2.7, r * 0.14); kugel([st[0] - 1.6 * G, 0, st[2] + 2 * G], 2.4, 0.16); straehne(st, 4, 9, 2, 0.7, gm + 9, 0.12, 1.4, 0.3, 0.1);
  }
  const zs = klemm(zug + 0.28 * lauf), sa = K(-18, 0, 9.8), dick = art === 'puschel' ? 1.15 : 1, sl = art === 'puschel' ? 18 : 21;
  for (let i = 0; i < 9; i++) {
    const a = i / 8 - 0.5, a2 = (i * 4 % 9) / 8 - 0.5, L = sl * (0.7 + (i * 5 % 7) * 0.06) * mix(1, ml, 0.75) * m, n = 9; let v = [sa[0] + 1.5 * G, a * 1.2 * G, sa[2]], si = s++; const locke = art === 'wellen' ? 2.4 : 1.3;
    for (let j = 1; j <= n; j++) { const q = j / n, bauch = Math.sin(q * Math.PI * 0.85), x = sa[0] - L * q * mix(0.45, 0.96, zs) * G, y = (a * 6 * bauch + a * 4 * q + w(j * 0.7, 1.4 * q)) * G, z = sa[2] + (Math.sin(q * 2.5) * 4.4 * mix(0.6, 1, zs) - q * q * L * mix(0.85, 0.3, zs) * (1 - reck * 0.5) + a2 * (8.5 * bauch + 6 * q * q) + w(j * 0.8 + 0.6, locke * q) + Math.max(0, q - 0.55) * 9 * (0.4 + zs)) * G, neu = [x, y, z]; teil(v, neu, mix(1.3, 1.85, bauch) * dick * (1 - (j - 1) / n * 0.7), mix(1.3, 1.85, bauch) * dick * (1 - q * 0.7), 60 + i, F.haar, (i % 3 - 1) * 0.2, si); v = neu; }
  }
  T.kopf = kv(4.5, 0, 1.5); return T;
}

// Vierbeiner-Helfer (Katze, Hund, Lama, Hase, Fuchs)
function vierbeiner(T, G, ph, lauf, duck, reck, H, cfg) {
  const wipp = lauf * Math.sin(TAU * (ph + 0.04));
  const nick = lauf * (cfg.nickAmp || 0.14) * Math.sin(TAU * (ph + 0.25)) - reck * (cfg.reckNick || 0.08) + (H.nick || 0);
  const hopp = cfg.hopp ? lauf * Math.pow(Math.max(0, Math.sin(TAU * ph)), 0.85) * cfg.hopp : 0;
  const auf = lauf * (1.2 + (cfg.wippAmp || 1.6) * wipp) + hopp - duck * (cfg.duckTiefe || 2.4) + (H.hoch || 0) + (lauf ? 0 : Math.sin(TAU * ph) * 0.35);
  const beinH = cfg.beinH, cn = Math.cos(nick), sn = Math.sin(nick);
  const K = (v, r, u) => { const u0 = u - 4; return [(v * cn - u0 * sn) * G, r * G, (beinH + 4 + v * sn + u0 * cn + auf) * G]; };
  const teil = (a, b, ra, rb, g, m, o = 0, s = 0) => T.push({ a, b, ra: ra * G, rb: rb * G, g, m, o, s });
  // Beine mit weicher IK
  cfg.beine.forEach(([v, r, off, hinten, dick, pfoteMat, beinL], i) => {
    const q = ((ph + off) % 1 + 1) % 1, steht = cfg.steht || 0.32;
    const weit = (hinten ? cfg.weitH : cfg.weitV) * lauf * (1 + reck * 0.15), mitte = hinten ? (cfg.mitteH || -1) : (cfg.mitteV || 2);
    let fv, fu;
    if (q < steht) { const t = q / steht; fv = mix(weit, -weit, t); fu = 0; }
    else { const t = (q - steht) / (1 - steht), e = t * t * (3 - 2 * t); fv = mix(-weit, weit, e); fu = Math.sin(Math.PI * Math.pow(t, 0.85)) * (hinten ? cfg.hubH : cfg.hubV) * lauf; }
    const oben = K(v, 0, hinten ? cfg.hueftU : cfg.schultU), O = [oben[0], r * G, oben[2]];
    const P = [(v + mitte * lauf + fv) * G, r * 0.92 * G, (fu + 2.2) * G + lauf * Math.max(0, wipp) * 1.5 * G + hopp * 0.55 * G];
    const L = (beinL || beinH) * G, l1 = L * 0.58, l2 = L * 0.56;
    const dx = P[0] - O[0], dz = P[2] - O[2]; let d = Math.hypot(dx, dz);
    const max = (l1 + l2) * 0.985; if (d > max) { const f = max / d; P[0] = O[0] + dx * f; P[2] = O[2] + dz * f; d = max; }
    d = Math.max(d, Math.abs(l1 - l2) + 0.4);
    const c = klemm((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), w = Math.atan2(P[2] - O[2], P[0] - O[0]);
    const kn = [O[0] + Math.cos(w + (hinten ? -1 : 1) * Math.acos(c)) * l1, r * 0.96 * G, O[2] + Math.sin(w + (hinten ? -1 : 1) * Math.acos(c)) * l1];
    const g = 1 + i;
    teil(O, kn, dick * (hinten ? 1.7 : 1.35), dick * 0.92, g, F.fell);
    const mi = [mix(kn[0], P[0], 0.45), P[1], mix(kn[2], P[2], 0.45)];
    teil(kn, mi, dick * 0.9, dick * 0.8, g, F.fell);
    teil(mi, P, dick * 0.85, dick * 0.95, g, pfoteMat);
    teil(P, [P[0] + 1.6 * G, P[1], Math.max(1.2 * G, P[2] - 0.5 * G)], dick * 0.95, dick * 1.05, g, pfoteMat);
  });
  return { K, teil, wipp, auf };
}

function baue(A, H) {
  if (A.typ === 'pferd') return bauePferd(A, H);
  const T = [], G = H.G || 1, ph = H.phase, lauf = H.lauf ?? 1, duck = H.duck || 0, reck = H.reck || 0, ml = H.mlen || 1;
  const teil = (a, b, ra, rb, g, m, o = 0, s = 0) => T.push({ a, b, ra: ra * G, rb: rb * G, g, m, o, s });
  const w = (i, a) => Math.sin(TAU * ph - i) * a;
  let si = 1;
  const kugel = (p, r, g, m, o = 0) => teil(p, p, r, r, g, m, o, si++);

  if (A.typ === 'katze') { // Miezi: schlanke Schoko-Katze, spitze Ohren, violetter Stirnschopf, Halskrause & langer S-Schwanz
    const { K } = vierbeiner(T, G, ph, lauf, duck, reck, H, {
      beinH: 13.5, nickAmp: 0.16, reckNick: 0.1, wippAmp: 1.8, duckTiefe: 2.8,
      weitH: 12.5, weitV: 13.5, hubH: 6.5, hubV: 8, hueftU: 4.5, schultU: 3.5,
      beine: [[-10.5, -3.4, 0, 1, 2.3, F.socke, 14], [-10.5, 3.4, 0.1, 1, 2.3, F.socke, 14], [10, -3.1, 0.48, 0, 2.1, F.socke, 13.5], [10, 3.1, 0.58, 0, 2.1, F.socke, 13.5]],
    });
    // Geschmeidiger Katzenrumpf
    teil(K(-11.5, 0, 6), K(-2, 0, 5.5), 5.6, 5.2, 0, F.fell);
    teil(K(-2, 0, 5.5), K(10, 0, 6.2), 5.2, 5.8, 0, F.fell);
    teil(K(9, 0, 2.8), K(12, 0, 4.5), 3.6, 3.4, 0, F.socke, 0.12); // helle Brust
    // Kopf
    const kopf = K(16 + reck * 2.5, 0, 13.5 - duck * 1.5 - reck * 1.5);
    teil(K(10, 0, 7), kopf, 4.4, 3.8, 0, F.fell);
    const sk = -0.15 + reck * 0.2 + (H.kopfNick || 0), kv = (v, r, u) => [kopf[0] + (v * Math.cos(sk) - u * Math.sin(sk)) * G, kopf[1] + r * G, kopf[2] + (v * Math.sin(sk) + u * Math.cos(sk)) * G];
    teil(kv(0, 0, 0.5), kv(3.2, 0, 0.2), 6.2, 5.4, 0, F.fell); // runder Katzenkopf
    teil(kv(3.8, -2.5, -1.2), kv(3.8, 2.5, -1.2), 3.2, 3.2, 0, F.fell); // pausbäckige Wangen
    teil(kv(5.2, 0, -1.4), kv(6.8, 0, -1.6), 2.3, 1.5, 0, F.maul, 0.2); // rosa Näschen
    for (const r of [-1, 1]) {
      // Große spitze Katzenohren
      teil(kv(0.2, r * 3.4, 4.2), kv(-0.6 - reck * 1.5, r * 4.4, 11.2), 2.7, 0.65, 21 + (r > 0), F.fell, 0.08);
      teil(kv(1.1, r * 3.2, 4.8), kv(0.3 - reck * 1.3, r * 4.0, 9.6), 1.5, 0.4, 21 + (r > 0), F.maul, 0.15);
      if (!H.schwindel) {
        teil(kv(4.6, r * 3.3, 1.3), kv(4.7, r * 3.3, 0.6), 1.9, 1.85, 23, F.auge);
        teil(kv(5.7, r * 4.2, 2.0), kv(5.7, r * 4.2, 2.0), 0.75, 0.75, 24, F.glanz);
      }
    }
    // Leuchtender violetter Schopf (kompakt & flauschig) & Halskrause
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 1.1, l = (4.2 + (i % 2) * 1.8) * mix(1, ml, 0.45);
      teil(kv(1.6, a * 2.2, 5.2), kv(1.6 - l * 0.9, a * 3.2, 5.4 + l * 0.35 + w(i, 0.6)), 2.2, 0.9, 30 + i, F.haar, (i % 3 - 1) * 0.18, si++);
    }
    for (let i = 0; i < 8; i++) { // flauschige Halskrause
      const ang = (i / 8) * TAU;
      kugel(K(11.8 + Math.cos(ang) * 3.4, Math.sin(ang) * 4.8, 8.8 + Math.cos(ang) * 1.1), (2.4 + (i % 2) * 0.4) * mix(1, ml, 0.3), 40 + i, F.haar, (i % 3 - 1) * 0.15);
    }
    // Langer geschwungener leuchtender Katzenschwanz
    const sa = K(-13, 0, 8.2), sLen = 22 * mix(1, ml, 0.65); let prev = sa, sId = si++;
    for (let j = 1; j <= 10; j++) {
      const q = j / 10, bogen = Math.sin(q * Math.PI * 1.25) * (1 - reck * 0.55) * 9;
      const neu = [sa[0] - q * sLen * mix(0.65, 1.05, reck) * G, (Math.sin(TAU * ph - q * 3.2) * 3.5 * q) * G, sa[2] + (q * 11 * (1 - reck * 0.65) + bogen + w(j * 0.6, 1.2 * q)) * G];
      teil(prev, neu, mix(2.3, 2.7, Math.sin(q * Math.PI)) * mix(1, ml, 0.35), mix(2.5, 1.5, q) * mix(1, ml, 0.35), 60 + j % 4, F.haar, (j % 3 - 1) * 0.16, sId);
      prev = neu;
    }
    T.kopf = kv(2, 0, 2); return T;
  }

  if (A.typ === 'hund') { // Wuffi: fröhlicher goldbrauner Welpe mit Schlappohren, weißer Blesse, blauem Schopf & Wedelschwanz
    const { K, wipp } = vierbeiner(T, G, ph, lauf, duck, reck, H, {
      beinH: 14.5, nickAmp: 0.13, reckNick: 0.08, wippAmp: 1.8, duckTiefe: 2.5,
      weitH: 12, weitV: 13, hubH: 6.5, hubV: 8.5, hueftU: 4.5, schultU: 3.5,
      beine: [[-10.5, -3.7, 0, 1, 2.7, F.socke, 15], [-10.5, 3.7, 0.12, 1, 2.7, F.socke, 15], [10.5, -3.4, 0.46, 0, 2.5, F.socke, 14.5], [10.5, 3.4, 0.58, 0, 2.5, F.socke, 14.5]],
    });
    teil(K(-11.5, 0, 6.2), K(10.5, 0, 6.5), 6.2, 6.4, 0, F.fell);
    teil(K(9.5, 0, 3.2), K(12, 0, 5.2), 4.0, 3.6, 0, F.socke, 0.14);
    const kopf = K(16.5 + reck * 2.5, 0, 14 - duck * 1.4 - reck * 1.4);
    teil(K(10.5, 0, 7.5), kopf, 4.8, 4.0, 0, F.fell);
    const sk = -0.14 + reck * 0.2 + (H.kopfNick || 0), kv = (v, r, u) => [kopf[0] + (v * Math.cos(sk) - u * Math.sin(sk)) * G, kopf[1] + r * G, kopf[2] + (v * Math.sin(sk) + u * Math.cos(sk)) * G];
    teil(kv(0, 0, 0.8), kv(3.2, 0, 0.4), 6.2, 5.5, 0, F.fell);
    teil(kv(4.5, 0, -0.9), kv(8.4, 0, -1.4), 3.7, 2.8, 0, F.maul, 0.22); // weiche runde Welpenschnauze
    teil(kv(3.4, 0, 2.6), kv(7.6, 0, 1.0), 1.6, 1.4, 20, F.blesse, 0.25); // weiße Blesse
    teil(kv(9.6, 0, -0.6), kv(9.8, 0, -0.9), 1.6, 1.5, 25, F.nuester); // große Hundenase
    for (const r of [-1, 1]) {
      // Große deutliche Schlappohren (weit nach unten & dunkel abgesetzt)
      const flapp = Math.max(0, wipp) * 2.2 + reck * 2.5;
      const o1 = kv(-0.6, r * 4.8, 4.0), o2 = kv(-3.6 - flapp * 0.7, r * (7.4 + flapp * 0.35), -4.2 + flapp * 0.9);
      teil(o1, o2, 3.6, 3.2, 21 + (r > 0), F.huf, 0.12);
      if (!H.schwindel) {
        teil(kv(4.2, r * 3.2, 1.6), kv(4.3, r * 3.2, 0.9), 1.9, 1.85, 23, F.auge);
        teil(kv(5.3, r * 4.1, 2.2), kv(5.3, r * 4.1, 2.2), 0.75, 0.75, 24, F.glanz);
      }
    }
    // Blauer flauschiger Welpenschopf (weich & kompakt) & Halskragen
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 1.1, l = (3.8 + (i % 3) * 1.3) * mix(1, ml, 0.4);
      teil(kv(1.6, a * 2.4, 5.4), kv(1.6 - l * 0.85, a * 3.2, 5.5 + l * 0.35 + w(i, 0.7)), 2.3, 0.9, 30 + i, F.haar, (i % 3 - 1) * 0.18, si++);
    }
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU;
      kugel(K(12 + Math.cos(ang) * 3.6, Math.sin(ang) * 5.2, 8.8 + Math.cos(ang) * 1.1), 2.5 * mix(1, ml, 0.3), 40 + i, F.haar, (i % 3 - 1) * 0.15);
    }
    // Fröhlicher geschwungener Wedelschwanz (braune Basis + flauschige blaue Spitze!)
    const sa = K(-13, 0, 8.5), sLen = 17 * mix(1, ml, 0.55); let prev = sa, sId = si++;
    for (let j = 1; j <= 8; j++) {
      const q = j / 8;
      const neu = [sa[0] - q * sLen * mix(0.42, 0.92, reck) * G, Math.sin(TAU * ph * 2 - q * 2.4) * 4.2 * q * G, sa[2] + (Math.sin(q * Math.PI * 0.75) * 10.5 * (1 - reck * 0.45) + q * 3) * G];
      teil(prev, neu, mix(2.3, 3.2, Math.sin(q * Math.PI)) * mix(1, ml, 0.3), mix(2.6, 1.3, q) * mix(1, ml, 0.3), 60 + j % 3, j <= 2 ? F.fell : F.haar, (j % 3 - 1) * 0.16, sId);
      prev = neu;
    }
    T.kopf = kv(2, 0, 2); return T;
  }

  if (A.typ === 'oktopus') { // Blubb: runder ozean-türkiser Oktopus auf 8 wuselnden Tentakeln mit leuchtendem Kamm & Tentakelspitzen
    const wipp = lauf * Math.sin(TAU * ph), squish = 1 - duck * 0.18, stretch = 1 + reck * 0.18;
    const auf = lauf * (2.6 + 2.4 * Math.abs(wipp)) - duck * 3.2 + (H.hoch || 0) + (lauf ? 0 : Math.sin(TAU * ph) * 0.5);
    const nick = -reck * 0.38 + lauf * 0.08 * wipp + (H.nick || 0), cn = Math.cos(nick), sn = Math.sin(nick);
    const K = (v, r, u) => { const u0 = u - 14; return [(v * stretch * cn - u0 * squish * sn) * G, r * G, (14 + v * stretch * sn + u0 * squish * cn + auf) * G]; };
    // Großer knuddeliger Oktopus-Kopf (Kugel-Birne)
    teil(K(-1, 0, 16), K(1.5, 0, 21), 10.8, 10.2, 0, F.fell);
    teil(K(0, 0, 12.5), K(2, 0, 14.5), 9.6, 9.2, 0, F.fell);
    // Helle Tupfen auf dem Kopf
    for (const [v, r, u] of [[-5, -5.5, 22], [-5, 5.5, 22], [-7.5, -2.5, 17], [-7.5, 2.5, 17]]) kugel(K(v, r, u), 2.1, 20, F.socke, 0.25);
    // Große süße Augen mit weißem Glanz
    for (const r of [-1, 1]) {
      if (!H.schwindel) {
        teil(K(8.2, r * 4.8, 17.5), K(8.4, r * 4.8, 16.5), 2.8, 2.7, 23, F.auge);
        teil(K(9.8, r * 5.6, 18.6), K(9.8, r * 5.6, 18.6), 1.15, 1.15, 24, F.glanz);
        teil(K(9.5, r * 4.1, 15.8), K(9.5, r * 4.1, 15.8), 0.55, 0.55, 24, F.glanz);
      }
    }
    // 8 wuselnde Tentakel (g = 1..8), Spitzen leuchten in F.haar!
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU + 0.39, dirV = Math.cos(ang), dirR = Math.sin(ang);
      const q = ((ph + (i % 2 ? 0.5 : 0) + i * 0.12) % 1 + 1) % 1;
      const schrittV = Math.sin(TAU * q) * 7.5 * lauf, hub = Math.max(0, Math.cos(TAU * q)) * 5.2 * lauf;
      const basis = K(dirV * 6.5, dirR * 6.5, 10.5);
      // Beim Schub (reck) strömen alle Tentakel wie ein Turbo-Tintenfisch nach hinten!
      const zielV = mix(dirV * 14.5 + schrittV, -17 - (i % 3) * 4, reck);
      const zielR = mix(dirR * 15.5, dirR * 7.5 + Math.sin(TAU * ph + i) * 2.5, reck);
      const zielU = mix(2.2 + hub, 7 + (i % 3) * 3.5 + Math.sin(TAU * ph + i) * 2.2, reck);
      const mitte = [mix(basis[0], zielV * G, 0.52), mix(basis[1], zielR * G, 0.52), mix(basis[2], (zielU + 5.5) * G, 0.52)];
      const ende = [zielV * G, zielR * G, Math.max(1.8 * G, zielU * G)];
      const spitze = [ende[0] + mix(dirV * 2.5, -5 * ml, reck) * G, ende[1] + dirR * 2.2 * G, ende[2] + (2.4 + Math.sin(TAU * q) * 1.4) * G];
      const g = 1 + i;
      teil(basis, mitte, 3.3, 2.5, g, F.fell);
      teil(mitte, ende, 2.5, 1.9, g, F.fell);
      teil(ende, spitze, 2.0 * mix(1, ml, 0.35), 1.4 * mix(1, ml, 0.4), 50 + i, F.haar, 0.16, si++);
    }
    // Wellenförmiger leuchtender Aquamarin-Kamm oben auf dem Kopf
    for (let i = 0; i < 7; i++) {
      const q = i / 6, h = (3.8 + Math.sin(q * Math.PI) * 3.5) * ml;
      const p0 = K(6 - q * 14, 0, 26.5 - q * 3), p1 = K(5 - q * 15.5 - reck * 3, Math.sin(TAU * ph + i) * 1.4, 26.5 - q * 3 + h);
      teil(p0, p1, 2.6, 1.9, 30 + i, F.haar, (i % 2 ? 0.18 : -0.08), si++);
    }
    T.kopf = K(3, 0, 19); return T;
  }

  if (A.typ === 'lama') { // Fluff: hochbeiniges flauschiges Creme-Lama mit langem Hals, Bananenohren & weißer Wolkenwolle
    const { K } = vierbeiner(T, G, ph, lauf, duck, reck, H, {
      beinH: 18, nickAmp: 0.11, reckNick: 0.06, wippAmp: 1.7, duckTiefe: 2.4,
      weitH: 11.5, weitV: 12, hubH: 6.5, hubV: 8, hueftU: 4.5, schultU: 3.5,
      beine: [[-10, -3.5, 0, 1, 2.4, F.huf, 18.5], [-10, 3.5, 0.12, 1, 2.4, F.huf, 18.5], [9.5, -3.2, 0.46, 0, 2.3, F.huf, 18], [9.5, 3.2, 0.58, 0, 2.3, F.huf, 18]],
    });
    // Flauschiger Woll-Rumpf
    teil(K(-11, 0, 6.8), K(9.5, 0, 7.2), 7.0, 6.8, 0, F.fell);
    for (let i = 0; i < 6; i++) { const v = -9 + i * 3.8; for (const r of [-4.2, 4.2]) kugel(K(v, r, 7.2 + (i % 2) * 1.2), 3.6, 0, F.fell, (i % 2 ? 0.1 : -0.05)); }
    // Charakteristisch hoher, aufrechter Lamahals!
    const halsUnten = K(9.5, 0, 9.5), kopf = K(13 + reck * 3.5, 0, 27.5 - duck * 2.5 - reck * 2.2);
    teil(halsUnten, kopf, 4.6, 3.6, 0, F.fell);
    // Weiße Wolken-Wolle am Hals & Kragen (leuchtet beim Laden!)
    for (let i = 0; i < 7; i++) {
      const q = i / 6, p = [mix(halsUnten[0], kopf[0], q * 0.82), 0, mix(halsUnten[2], kopf[2], q * 0.82)];
      for (const r of [-1, 1]) kugel([p[0] - 1.2 * G, r * 3.4 * G, p[2] + w(i, 0.4) * G], (3.0 - q * 0.4) * mix(1, ml, 0.35), 35 + i, F.haar, 0.12 + (i % 2) * 0.08);
    }
    const sk = -0.25 + reck * 0.25 + (H.kopfNick || 0), kv = (v, r, u) => [kopf[0] + (v * Math.cos(sk) - u * Math.sin(sk)) * G, kopf[1] + r * G, kopf[2] + (v * Math.sin(sk) + u * Math.cos(sk)) * G];
    teil(kv(0, 0, 0.5), kv(3.2, 0, 0), 4.6, 4.0, 0, F.fell);
    teil(kv(3.8, 0, -0.5), kv(8.5, 0, -1.0), 3.1, 2.3, 0, F.maul, 0.15);
    for (const r of [-1, 1]) {
      // Lange aufrechte Bananenohren
      const o1 = kv(-0.5, r * 2.6, 3.5), o2 = kv(-1.2 - reck * 2, r * 3.2, 11.2);
      teil(o1, o2, 1.8, 0.9, 21 + (r > 0), F.fell, 0.1);
      if (!H.schwindel) {
        teil(kv(3.8, r * 3.1, 1.3), kv(3.9, r * 3.1, 0.7), 1.5, 1.45, 23, F.auge);
        teil(kv(4.7, r * 3.9, 1.9), kv(4.7, r * 3.9, 1.9), 0.6, 0.6, 24, F.glanz);
      }
    }
    // Puschige weiße Wolkenhaube auf dem Kopf
    for (const [v, r, u, rad] of [[0.5, 0, 5.2, 3.4], [2.5, -2.0, 4.4, 2.5], [2.5, 2.0, 4.4, 2.5], [-1.8, 0, 4.8, 3.0], [-3.2, -1.8, 3.8, 2.4], [-3.2, 1.8, 3.8, 2.4]]) {
      kugel(kv(v - (ml - 1) * 1.5, r, u + (ml - 1) * 1.8), rad * mix(1, ml, 0.45), 30, F.haar, 0.18);
    }
    // Puschiger weißer Wolken-Schwanz
    const sa = K(-13.5, 0, 9.5);
    for (let j = 0; j < 4 + Math.round((ml - 1) * 3); j++) {
      kugel([sa[0] - j * 2.6 * G, (j % 2 ? 1.4 : -1.4) * G, sa[2] + (1.5 - j * 0.4 + w(j, 0.8)) * G], (3.4 - j * 0.35) * mix(1, ml, 0.35), 60 + j % 3, F.haar, 0.16);
    }
    T.kopf = kv(2, 0, 1.5); return T;
  }

  if (A.typ === 'papagei') { // Koko: scharlachroter Papagei mit gelbem Hakenschnabel, schlagenden Flügeln, feuerrotem Kamm & langen Schwanzfedern
    const flug = lauf * Math.sin(TAU * ph), gleit = reck;
    const auf = (lauf ? 11 + flug * 4.5 : 4 + Math.sin(TAU * ph) * 0.4) - duck * 3.5 + reck * 3 + (H.hoch || 0);
    const nick = mix(lauf ? -0.35 : -0.1, -0.68, gleit) + flug * 0.1 + (H.nick || 0), cn = Math.cos(nick), sn = Math.sin(nick);
    const K = (v, r, u) => { const u0 = u - 10; return [(v * cn - u0 * sn) * G, r * G, (10 + v * sn + u0 * cn + auf) * G]; };
    // Rundlicher Papageienkörper
    teil(K(-6, 0, 9), K(6, 0, 14), 7.6, 7.2, 0, F.fell);
    teil(K(2, 0, 15.5), K(7.5, 0, 20.5), 6.4, 5.6, 0, F.fell);
    const kopf = K(8.5, 0, 22.5);
    const kv = (v, r, u) => [kopf[0] + v * G, kopf[1] + r * G, kopf[2] + u * G];
    // Großer gelber Hakenschnabel
    teil(kv(5.2, 0, 0.2), kv(9.8, 0, -0.6), 3.4, 2.2, 20, F.maul, 0.22);
    teil(kv(9.4, 0, -0.6), kv(10.2, 0, -4.4), 2.1, 0.9, 20, F.maul, 0.12);
    teil(kv(5.0, 0, -2.2), kv(7.6, 0, -3.0), 2.2, 1.5, 25, F.nuester); // dunkler Unterschnabel
    for (const r of [-1, 1]) {
      // Weißer Augenring & dunkles Auge
      teil(kv(3.4, r * 3.6, 1.2), kv(3.5, r * 3.6, 1.2), 2.5, 2.5, 22, F.blesse, 0.2);
      if (!H.schwindel) {
        teil(kv(4.0, r * 4.5, 1.3), kv(4.1, r * 4.5, 1.0), 1.45, 1.4, 23, F.auge);
        teil(kv(4.8, r * 5.2, 1.8), kv(4.8, r * 5.2, 1.8), 0.6, 0.6, 24, F.glanz);
      }
      // Schlagende Flügel (g = 1, 2): rot oben, blau/gelbe Spitzen!
      const schlag = lauf ? Math.sin(TAU * (ph - 0.15)) * mix(1.0, 0.25, gleit) : -0.65;
      const sp = mix(17, 23, gleit) * (lauf ? 1 : 0.45), hoch = lauf ? schlag * 12 : -5;
      const f0 = K(2, r * 5.5, 14), f1 = K(-1 - gleit * 4, r * (5.5 + sp * 0.55), 14 + hoch * 0.55);
      const f2 = K(-4 - gleit * 8, r * (5.5 + sp), 13.5 + hoch);
      teil(f0, f1, 4.4, 3.6, 1 + (r > 0), F.fell, 0.08);
      teil(f1, f2, 3.4, 2.2, 1 + (r > 0), F.socke, 0.12); // blaue Schwungfedern
      teil([f1[0] - 2 * G, f1[1], f1[2] - 1.5 * G], [f2[0] - 3 * G, f2[1] * 0.92, f2[2] - 1.2 * G], 2.4, 1.5, 1 + (r > 0), F.huf, 0.18); // gelbe Akzente
      // Kleine gelbe Krallenfüße
      const b0 = K(-1, r * 3.2, 3.5), b1 = lauf ? K(-4.5, r * 3.2, 1.2) : [b0[0] + 1.5 * G, b0[1], 1.8 * G];
      teil(b0, b1, 1.5, 1.3, 3 + (r > 0), F.huf);
      teil(b1, [b1[0] + 3.2 * G, b1[1], Math.max(1.2 * G, b1[2] - 0.6 * G)], 1.3, 1.2, 3 + (r > 0), F.huf);
    }
    // Feuerroter leuchtender Federkamm auf dem Kopf
    for (let i = 0; i < 6; i++) {
      const q = i / 5, len = (8 + (i % 2) * 3) * ml;
      teil(kv(2.5 - q * 4.5, 0, 5.2), kv(2.5 - q * 4.5 - len * mix(0.6, 1.0, gleit), (i % 2 ? 1 : -1) * 1.4, 5.2 + len * (0.75 - q * 0.25) + w(i, 0.8)), 2.1, 0.6, 30 + i, F.haar, (i % 2 ? 0.2 : -0.05), si++);
    }
    // Lange leuchtende Papageien-Schwanzfedern
    const sa = K(-9, 0, 6.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 4 - 0.5) * 2, L = (22 + (1 - Math.abs(a)) * 8) * mix(1, ml, 0.65);
      let prev = sa, sId = si++;
      for (let j = 1; j <= 6; j++) {
        const q = j / 6;
        const neu = [sa[0] - q * L * G, (a * 4.5 * q + w(j + i, 1.2 * q)) * G, sa[2] + (-q * (7 - gleit * 5.5) + w(j * 0.8, 1.4 * q)) * G];
        teil(prev, neu, mix(2.2, 0.8, (j - 1) / 6), mix(2.2, 0.7, q), 60 + i, F.haar, (i % 3 - 1) * 0.18, sId);
        prev = neu;
      }
    }
    T.kopf = kv(2, 0, 2); return T;
  }

  if (A.typ === 'hase') { // Hoppel: rundlicher Karamell-Hase mit riesigen Ohren, echtem Hoppel-Sprung & grünem Blattschopf + Puschelschwanz
    const { K } = vierbeiner(T, G, ph, lauf, duck, reck, H, {
      beinH: 11.5, nickAmp: 0.22, reckNick: 0.14, wippAmp: 1.5, hopp: 6.2, duckTiefe: 3.0,
      weitH: 13.5, weitV: 12, hubH: 7, hubV: 9, hueftU: 4.5, schultU: 3.2,
      beine: [[-9.5, -4.4, 0, 1, 3.1, F.socke, 14], [-9.5, 4.4, 0.05, 1, 3.1, F.socke, 14], [9.5, -3.2, 0.48, 0, 2.2, F.socke, 12], [9.5, 3.2, 0.54, 0, 2.2, F.socke, 12]],
    });
    // Knuffiger runder Hasenkörper
    teil(K(-9.5, 0, 7.2), K(1, 0, 6.8), 7.6, 6.8, 0, F.fell);
    teil(K(1, 0, 6.8), K(9.5, 0, 7.2), 6.8, 6.2, 0, F.fell);
    teil(K(6, 0, 2.6), K(10.5, 0, 4.6), 4.4, 3.8, 0, F.socke, 0.15); // heller Bauch/Brust
    const kopf = K(13.5 + reck * 2.5, 0, 14.5 - duck * 1.5 - reck * 1.5);
    teil(K(8.5, 0, 8.5), kopf, 4.8, 4.2, 0, F.fell);
    const sk = -0.12 + reck * 0.22 + (H.kopfNick || 0), kv = (v, r, u) => [kopf[0] + (v * Math.cos(sk) - u * Math.sin(sk)) * G, kopf[1] + r * G, kopf[2] + (v * Math.sin(sk) + u * Math.cos(sk)) * G];
    teil(kv(0, 0, 0.6), kv(3.2, 0, 0.2), 6.2, 5.5, 0, F.fell);
    teil(kv(3.4, -2.8, -1.6), kv(3.4, 2.8, -1.6), 3.6, 3.6, 0, F.socke, 0.15); // runde weiße Hasenwangen
    teil(kv(6.2, 0, -0.6), kv(7.2, 0, -1.0), 1.8, 1.3, 0, F.maul, 0.25); // süßes rosa Näschen
    for (const r of [-1, 1]) {
      // Riesige Hasenohren (legen sich beim Schub aerodynamisch nach hinten!)
      const zurueck = reck * 9.5 + lauf * 2.5 + Math.sin(TAU * ph) * 1.2 * lauf;
      const o1 = kv(-0.5, r * 2.5, 4.8), o2 = kv(-2.5 - zurueck, r * 3.8, 18.2 - reck * 6.5);
      teil(o1, o2, 2.5, 1.7, 21 + (r > 0), F.fell, 0.08);
      teil(kv(0.3, r * 2.4, 6.2), kv(-1.5 - zurueck * 0.9, r * 3.5, 16.0 - reck * 5.8), 1.4, 0.9, 21 + (r > 0), F.maul, 0.15);
      if (!H.schwindel) {
        teil(kv(4.4, r * 3.3, 1.3), kv(4.5, r * 3.3, 0.6), 1.9, 1.85, 23, F.auge);
        teil(kv(5.5, r * 4.2, 2.0), kv(5.5, r * 4.2, 2.0), 0.75, 0.75, 24, F.glanz);
      }
    }
    // Grüner Blattschopf zwischen den Ohren & grüne Halskrause
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 1.1, l = (6.5 + (i % 2) * 2.5) * ml;
      teil(kv(2.2, a * 2.0, 5.2), kv(2.2 - l * 0.75, a * 3.5, 5.8 + l * 0.5 + w(i, 0.8)), 2.2, 0.7, 30 + i, F.haar, (i % 3 - 1) * 0.18, si++);
    }
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * TAU;
      kugel(K(10.5 + Math.cos(ang) * 3.5, Math.sin(ang) * 5.0, 9.2 + Math.cos(ang) * 1.2), 2.5 * mix(1, ml, 0.35), 40 + i, F.haar, (i % 2 ? 0.14 : -0.06));
    }
    // Großer leuchtender runder grüner Puschelschwanz!
    const sa = K(-15.5, 0, 8.2), br = 4.6 * mix(1, ml, 0.55);
    kugel(sa, br, 60, F.haar, 0.12);
    for (const [dv, dr, du] of [[-2.5, 0, 1.5], [-1.5, -2.5, 0.5], [-1.5, 2.5, 0.5], [-2.8, 0, -1.5]]) kugel([sa[0] + dv * G, dr * G, sa[2] + du * G], br * 0.65, 61, F.haar, 0.22);
    T.kopf = kv(2, 0, 2); return T;
  }

  if (A.typ === 'fuchs') { // Rosti: schlanker rostroter Fuchs, große spitze Ohren, weiße Wangen, dunkle Pfoten & RIESIGER leuchtender Buschschwanz!
    const { K } = vierbeiner(T, G, ph, lauf, duck, reck, H, {
      beinH: 14.5, nickAmp: 0.14, reckNick: 0.1, wippAmp: 1.7, duckTiefe: 2.5,
      weitH: 13.5, weitV: 14, hubH: 6.8, hubV: 8.5, hueftU: 4.5, schultU: 3.5,
      beine: [[-11, -3.3, 0, 1, 2.2, F.huf, 15], [-11, 3.3, 0.1, 1, 2.2, F.huf, 15], [10.5, -3.1, 0.46, 0, 2.1, F.huf, 14.5], [10.5, 3.1, 0.56, 0, 2.1, F.huf, 14.5]],
    });
    teil(K(-12, 0, 6.2), K(10.5, 0, 6.4), 5.6, 5.8, 0, F.fell);
    teil(K(9, 0, 2.8), K(12.5, 0, 5.2), 4.0, 3.6, 0, F.socke, 0.18); // weiße Fuchsbrust
    const kopf = K(16.5 + reck * 3, 0, 13.5 - duck * 1.4 - reck * 1.5);
    teil(K(10, 0, 7.2), kopf, 4.4, 3.6, 0, F.fell);
    const sk = -0.18 + reck * 0.22 + (H.kopfNick || 0), kv = (v, r, u) => [kopf[0] + (v * Math.cos(sk) - u * Math.sin(sk)) * G, kopf[1] + r * G, kopf[2] + (v * Math.sin(sk) + u * Math.cos(sk)) * G];
    teil(kv(0, 0, 0.6), kv(3.5, 0, 0.2), 5.6, 4.8, 0, F.fell);
    teil(kv(2.2, -3.4, -1.6), kv(2.2, 3.4, -1.6), 3.4, 3.4, 0, F.socke, 0.18); // flauschige weiße Fuchswangen
    teil(kv(4.5, 0, -0.6), kv(10.5, 0, -1.5), 3.0, 1.5, 0, F.fell); // spitze Fuchsschnauze
    teil(kv(5.2, 0, -1.8), kv(9.8, 0, -2.1), 2.3, 1.3, 0, F.socke, 0.16);
    teil(kv(11.4, 0, -1.4), kv(11.6, 0, -1.6), 1.25, 1.2, 25, F.nuester); // schwarze Stupsnase
    for (const r of [-1, 1]) {
      // Große spitze Fuchsohren mit dunklen Spitzen
      const o1 = kv(-0.2, r * 3.2, 4.0), om = kv(-1.0 - reck * 1.5, r * 4.2, 9.2), o2 = kv(-1.4 - reck * 2.2, r * 4.6, 12.2);
      teil(o1, om, 2.8, 1.6, 21 + (r > 0), F.fell, 0.08);
      teil(om, o2, 1.6, 0.55, 21 + (r > 0), F.huf, -0.1);
      if (!H.schwindel) {
        teil(kv(4.2, r * 3.0, 1.4), kv(4.3, r * 3.0, 0.8), 1.65, 1.6, 23, F.auge);
        teil(kv(5.1, r * 3.8, 2.0), kv(5.1, r * 3.8, 2.0), 0.65, 0.65, 24, F.glanz);
      }
    }
    // Leuchtend oranger Stirnschopf
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 1.1, l = (6.5 + (i % 2) * 2.5) * ml;
      teil(kv(1.5, a * 2.2, 5.2), kv(1.5 - l * 0.85, a * 3.4, 5.8 + l * 0.45 + w(i, 0.7)), 2.1, 0.65, 30 + i, F.haar, (i % 3 - 1) * 0.18, si++);
    }
    // RIESIGER leuchtend oranger Buschschwanz (fast so lang wie der Fuchs!)
    const sa = K(-13.5, 0, 7.6), sLen = 26 * mix(1, ml, 0.6); let prev = sa, sId = si++;
    for (let j = 1; j <= 9; j++) {
      const q = j / 9, dick = (2.2 + Math.sin(q * Math.PI * 0.92) * 4.4) * mix(1, ml, 0.35);
      const neu = [sa[0] - q * sLen * G, Math.sin(TAU * ph - q * 2.5) * 3.2 * q * G, sa[2] + (Math.sin(q * Math.PI * 0.8) * 6.5 * (1 - reck * 0.55) + w(j * 0.6, 1.2 * q)) * G];
      teil(prev, neu, dick, dick * (j === 9 ? 0.45 : 0.92), 60 + j % 3, j >= 8 ? F.blesse : F.haar, (j % 3 - 1) * 0.15, sId);
      prev = neu;
    }
    T.kopf = kv(2, 0, 2); return T;
  }

  // Watschel: Pinguin! Watschelt aufrecht hin & her, und RUTSCHT BEIM SCHUB AUF DEM BAUCH!
  const slide = reck; // 0 = aufrecht watscheln, 1 = Bauch-Rutsch-Torpedo!
  const watschel = lauf * Math.sin(TAU * ph), auf = (lauf ? Math.abs(watschel) * 1.6 : Math.sin(TAU * ph) * 0.3) * (1 - slide) - duck * 2.2 + (H.hoch || 0);
  const nick = mix(lauf * 0.08 - 0.12, -1.28, slide) + (H.nick || 0), cn = Math.cos(nick), sn = Math.sin(nick);
  const K = (v, r, u) => {
    const u0 = u - 10;
    const wR = r + watschel * 1.8 * (1 - slide) * (u / 24); // typisches Pinguin-Watscheln!
    const zBoden = mix(10, 7.2, slide);
    return [(v * cn - u0 * sn) * G, wR * G, (zBoden + v * sn + u0 * cn + auf) * G];
  };
  // Pummeliger Pinguin-Körper (dunkelblau/schwarz mit großem weißem Bauch!)
  teil(K(-1, 0, 10), K(0, 0, 21), 9.2, 7.2, 0, F.fell);
  teil(K(3.2, 0, 10.5), K(3.6, 0, 19.5), 7.4, 5.8, 0, F.socke, 0.22); // strahlend weißer Bauch
  const kopf = K(1, 0, 25.5);
  const kv = (v, r, u) => {
    const sk = slide * -0.55; // beim Bauch-Rutschen hebt der Pinguin den Kopf nach vorn!
    const a = v * Math.cos(sk) - u * Math.sin(sk), c = v * Math.sin(sk) + u * Math.cos(sk);
    return [kopf[0] + a * G, kopf[1] + r * G, kopf[2] + c * G];
  };
  teil(kv(0, 0, 0), kv(1.5, 0, 1), 6.8, 6.4, 0, F.fell);
  teil(kv(3.4, 0, -0.4), kv(4.2, 0, -0.8), 5.2, 4.6, 0, F.socke, 0.22); // weißes Gesicht
  // Oranger Pinguin-Schnabel
  teil(kv(6.2, 0, -0.6), kv(11.4, 0, -1.6), 2.7, 1.0, 20, F.maul, 0.2);
  for (const r of [-1, 1]) {
    if (!H.schwindel) {
      teil(kv(4.8, r * 3.3, 1.2), kv(4.9, r * 3.3, 0.6), 1.8, 1.75, 23, F.auge);
      teil(kv(5.9, r * 4.1, 1.8), kv(5.9, r * 4.1, 1.8), 0.72, 0.72, 24, F.glanz);
    }
    // Flügelchen / Flipper (wedeln beim Watscheln, nach hinten beim Bauch-Rutschen!)
    const wedel = Math.sin(TAU * ph + (r > 0 ? Math.PI : 0)) * 3.5 * lauf * (1 - slide);
    const f0 = K(0.5, r * 7.2, 18.5), f1 = K(-1.5 - slide * 6, r * (10.5 + wedel * 0.4 + slide * 3), 10.5 + wedel + slide * 3);
    teil(f0, f1, 2.7, 1.7, 1 + (r > 0), F.fell, -0.05);
    // Orange Watschelfüße (beim Rutschen hinten strampelnd!)
    const q = ((ph + (r > 0 ? 0.5 : 0)) % 1 + 1) % 1, tritt = Math.sin(TAU * q) * 4.5 * lauf, hub = Math.max(0, Math.cos(TAU * q)) * 3.5 * lauf;
    const p0 = K(0, r * 4.2, 3.2), p1 = slide > 0.2 ? K(tritt * 0.4, r * 4.5, -2.5 - hub * 0.5) : [(tritt + 2.8) * G, r * 4.4 * G, (1.6 + hub) * G];
    teil(p0, p1, 2.2, 2.5, 3 + (r > 0), F.huf, 0.14);
  }
  // Eisblauer leuchtender Felsenpinguin-Federschopf (kompakte Brauenbüschel!) & wehender Eis-Schal
  for (const r of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const l = (4.6 + i * 1.4) * mix(1, ml, 0.35);
      teil(kv(2.6, r * 2.6, 4.2), kv(2.6 - l * 0.8, r * (3.2 + l * 0.45), 4.6 + l * 0.42 + w(i, 0.5)), 1.9, 0.65, 30 + i + (r > 0 ? 4 : 0), F.haar, 0.16, si++);
    }
  }
  // Eisblauer wehender Schal am Hals (flattert fröhlich beim Watscheln & Bauch-Rutschen!)
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * TAU;
    kugel(K(0.5 + Math.cos(ang) * 5.8, Math.sin(ang) * 6.4, 21.5), 2.2 * mix(1, ml, 0.25), 40 + i, F.haar, (i % 2 ? 0.18 : 0.04));
  }
  const sa = K(-5.5, 0, 20.5); let prevP = sa, sIdP = si++;
  for (let j = 1; j <= 6; j++) {
    const q = j / 6, L = (12 + slide * 8) * mix(1, ml, 0.55);
    const neu = [sa[0] - q * L * G, (Math.sin(TAU * ph - q * 3.5) * 3.4 * q + 1.5 * q) * G, sa[2] + (Math.sin(q * Math.PI) * 3.5 - q * (4 - slide * 3.5) + w(j, 0.8 * q)) * G];
    teil(prevP, neu, mix(2.3, 1.5, q) * mix(1, ml, 0.25), mix(2.1, 1.1, q) * mix(1, ml, 0.25), 60 + j % 3, F.haar, (j % 2 ? 0.18 : 0.05), sIdP);
    prevP = neu;
  }
  T.kopf = kv(2, 0, 1.5); return T;
}

const LICHT = (() => { const l = [-0.32, 0.74, 0.58], n = Math.hypot(...l); return l.map(v => v / n); })();
/* Ein Bild. winkel: Richtung auf dem Schirm (0 nach rechts, 90 Grad nach unten). Rückgabe: { b, h, x, y, idx } mit Fußpunkt als Nullpunkt */
function bild(art, winkel, H) {
  const A = ARTEN[art], T = baue(A, H), seit = Math.cos(winkel) < 0 ? -1 : 1, steil = Math.asin(klemm(Math.sin(winkel), -1, 1)), roll = H.flach ? 0 : steil * 0.36 * klemm((1.45 - Math.abs(steil)) / 0.5), rest = steil - roll, g = Math.atan2(Math.sin(rest) / SE, seit * Math.cos(rest)), cr = Math.cos(roll * seit), sr = Math.sin(roll * seit), rx = Math.cos(g), rz = Math.sin(g), N = T.length;
  const P = new Float32Array(N * 8); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, zmax = -1e9; const hk = Math.cos(H.kipp || 0), hs = Math.sin(H.kipp || 0);
  const schirm = ([v, r0, u0]) => { const r = r0 * hk - u0 * hs, u = u0 * hk + r0 * hs, X = v * rx - r * rz, W = v * rz + r * rx; const Y = u * CE - W * SE; return [X * cr + Y * sr, Y * cr - X * sr, W * CE + u * SE]; };
  T.forEach((t, i) => { const e = [t.a, t.b].map(schirm); const R = Math.max(t.ra, t.rb); P.set([...e[0], ...e[1], t.ra, t.rb], i * 8); for (const q of e) { x0 = Math.min(x0, q[0] - R); x1 = Math.max(x1, q[0] + R); y0 = Math.min(y0, q[1] - R); y1 = Math.max(y1, q[1] + R); zmax = Math.max(zmax, q[2] + R); } });
  x0 = Math.floor(x0) - 2; x1 = Math.ceil(x1) + 2; const oben = Math.ceil(y1) + 2, unten = Math.floor(y0) - 2, b = x1 - x0, h = oben - unten;
  const rumpf = [], beine = Array.from({ length: 8 }, () => []), einzeln = [];
  T.forEach((t, i) => { if (t.g === 0) rumpf.push(i); else if (t.g >= 1 && t.g <= 8) beine[t.g - 1].push(i); else einzeln.push(i); });
  const kegel = (i, x, y, z) => { const o = i * 8, ax = P[o], ay = P[o + 1], az = P[o + 2], bx = P[o + 3] - ax, by = P[o + 4] - ay, bz = P[o + 5] - az, px = x - ax, py = y - ay, pz = z - az, l = bx * bx + by * by + bz * bz; let t = l > 1e-6 ? (px * bx + py * by + pz * bz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (P[o + 6] + (P[o + 7] - P[o + 6]) * t); };
  const smin = (a, c, k) => { const q = Math.max(0, k - Math.abs(a - c)) / k; return Math.min(a, c) - q * q * k * 0.25; };
  let nah = -1;
  const koerper = (L, x, y, z) => {
    let d = 1e9, m = 1e9, n = -1; for (const i of L.r) { const e = kegel(i, x, y, z); if (e < m) { m = e; n = i; } d = d > 1e8 ? e : smin(d, e, 3.2); }
    for (const B of L.b) { if (!B.length) continue; let q = 1e9, mm = 1e9, nn = -1; for (const i of B) { const e = kegel(i, x, y, z); if (e < mm) { mm = e; nn = i; } q = q > 1e8 ? e : smin(q, e, 1.1); } if (nn < 0) continue; const alt = d; d = d > 1e8 ? q : Math.min(smin(alt, q, 2.6), d); if (mm < m) { m = mm; n = nn; } }
    nah = n; return d;
  };
  const feld = (L, x, y, z) => { let d = koerper(L, x, y, z), n = nah; for (const i of L.e) { const e = kegel(i, x, y, z); if (e < d) { d = e; n = i; } } nah = n; return d; };
  const U = 3, tiefe = new Float32Array(b * h).fill(-1e9), idx = new Uint8Array(b * h), grp = new Int16Array(b * h).fill(-1), HZ = [];
  const trifft = (o, x, y, rand) => { const ax = P[o], ay = P[o + 1], bx = P[o + 3] - ax, by = P[o + 4] - ay, l = bx * bx + by * by, px = x - ax, py = y - ay; let t = l > 1e-6 ? (px * bx + py * by) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dy = py - by * t, R = Math.max(P[o + 6], P[o + 7]) + rand; return dx * dx + dy * dy < R * R; };
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < b - 1; i++) {
    const X = x0 + i + 0.5, Y = oben - j - 0.5, L = { r: [], b: [[], [], [], [], [], [], [], []], e: [] };
    for (const q of rumpf) if (trifft(q * 8, X, Y, 4.2)) L.r.push(q);
    beine.forEach((B, c) => { for (const q of B) if (trifft(q * 8, X, Y, 3.4)) L.b[c].push(q); });
    for (const q of einzeln) if (trifft(q * 8, X, Y, 0.8)) L.e.push(q);
    if (!L.r.length && !L.e.length && !L.b.some(B => B.length)) continue;
    const stimmen = new Map(); let n = 0;
    for (let v = 0; v < U; v++) for (let u = 0; u < U; u++) {
      const x = x0 + i + (u + 0.5) / U, y = oben - j - (v + 0.5) / U; let z = zmax + 1, d = 0, ok = false; for (let q = 0; q < 60 && z > -60; q++) { d = feld(L, x, y, z); if (d < 0.06) { ok = true; break; } z -= Math.max(0.05, d * 0.92); } if (!ok) continue; n++;
      const t = nah, e = 0.35, nx = feld(L, x + e, y, z) - feld(L, x - e, y, z), ny = feld(L, x, y + e, z) - feld(L, x, y - e, z), nz = feld(L, x, y, z + e) - feld(L, x, y, z - e), l = Math.hypot(nx, ny, nz) || 1;
      let hell = (nx * LICHT[0] + ny * LICHT[1] + nz * LICHT[2]) / l + T[t].o;
      if (T[t].g >= 1 && T[t].g <= 4 && A.typ !== 'oktopus' && A.typ !== 'papagei') { const r = (T[t].g % 2 ? -1 : 1) * rx; hell -= r < -0.15 ? 0.34 : 0.04; }
      const m = T[t].m, k = m === F.haar ? 1000 + T[t].s : m; if (m === F.haar) hell += 0.14; const S = stimmen.get(k) || { n: 0, hell: 0, z: 0, t }; S.n++; S.hell += hell; S.z += z; stimmen.set(k, S);
    }
    if (n < 5) continue; let best = null; for (const S of stimmen.values()) if (!best || S.n > best.n || (S.n === best.n && S.z / S.n > best.z / best.n)) best = S; for (const [k, S] of stimmen) if ((k === F.auge || k === F.glanz || k === F.nuester) && S.n >= 4) best = S;
    const t = T[best.t], p = j * b + i, l = best.hell / best.n; tiefe[p] = best.z / best.n; grp[p] = t.m === F.haar ? 100 + t.g : t.g; HZ.push(p);
    const st = (gr) => { let q = 0; for (const s of gr) if (l > s) q++; return q; };
    idx[p] = t.m === F.fell ? F.fell + st([-0.32, 0.12, 0.56, 0.86, 0.975]) : t.m === F.haar ? F.haar + st([-0.18, 0.2, 0.52, 0.8, 0.97]) : t.m === F.socke ? F.socke + st([0, 0.42, 0.8]) : t.m === F.huf ? F.huf + st([0.25, 0.75]) : t.m === F.maul ? F.maul + st([0.1, 0.65]) : t.m === F.blesse ? F.blesse + st([0.1, 0.6]) : t.m;
  }
  for (let r = 0; r < 2; r++) { const alt = idx.slice(); for (const p of HZ) { const c = alt[p]; if (c >= F.auge && c <= F.glanz || c === F.nuester) continue; const z = {}; let gl = 0; for (const q of [p - 1, p + 1, p - b, p + b]) { const e = alt[q]; if (e === c) gl++; if (e && grp[q] === grp[p]) z[e] = (z[e] || 0) + 1; } if (gl) continue; let m = 0, w = 0; for (const e in z) if (z[e] > w) { w = z[e]; m = +e; } if (w >= 2) idx[p] = m; } }
  const neu = []; for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) {
    const p = j * b + i, leer = !idx[p]; let k = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= b || y >= h) continue; const q = y * b + x; if (!idx[q]) continue; const haar = grp[q] >= 100;
      if (leer) { k = Math.max(k, haar ? F.kHaar : F.kFell); } else if (grp[q] !== grp[p] && !(idx[p] >= F.auge && idx[p] <= F.nuester)) { const dz = tiefe[q] - tiefe[p], hp = grp[p] >= 100; if (haar && hp ? dz > 2.6 : haar !== hp ? dz > 0.7 && haar : dz > 3.4) k = Math.max(k, haar ? F.iHaar : F.iFell); } }
    if (k) neu.push(p, k);
  }
  for (let i = 0; i < neu.length; i += 2) idx[neu[i]] = neu[i + 1];
  let a0 = b, a1 = -1, c0 = h, c1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) if (idx[j * b + i]) { a0 = Math.min(a0, i); a1 = Math.max(a1, i); c0 = Math.min(c0, j); c1 = Math.max(c1, j); }
  const nb = a1 - a0 + 1, nh = c1 - c0 + 1, aus = new Uint8Array(nb * nh); for (let j = 0; j < nh; j++) for (let i = 0; i < nb; i++) aus[j * nb + i] = idx[(j + c0) * b + i + a0];
  const kp = schirm(T.kopf); return { b: nb, h: nh, x: x0 + a0, y: c0 - oben, idx: aus, kopf: [Math.round(kp[0]), Math.round(-kp[1])] };
}
module.exports = { F, ARTEN, bild, SE };
