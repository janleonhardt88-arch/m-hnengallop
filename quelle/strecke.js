// Strecke: geschlossene Mittellinie. Bild-y = Welt-z * SCHRAEG (Blick von oben, leicht schräg).
const SCHRAEG = 0.8;
const M = 2, MY = 2.1; // Bildpunkte je Maß der Kernfläche 480 x 270, waagerecht und senkrecht. Die Regeln rechnen im Weltmaß und merken davon nichts
// Ecken in Bildkoordinaten (Kernfeld 480 x 270) mit Kurvenradius in Weltmaß. Der Start liegt auf der unteren Geraden, gelaufen wird dort nach rechts.
// pfeile: hier lohnt sich ein voller Schub (node proben/schubstellen.cjs <nr>). Werte über L zählen von vorn weiter.
// Alles Weitere ist Umgebung: zuschauer [x0,y0,x1,y1,anzahl,rücken], klara (Taube), enten, schild (Rundenzahl), fall (Wasserfall), bretter (Holzbrücke [x,y0,y1])
const WIESE = {
  name: 'Wiesen-Schleife', thema: 'wiese', runden: 3, halb: 23, start: 190,
  ecken: [[60,212,44],[420,212,42],[420,62,40],[306,62,32],[268,136,30],[186,136,30],[160,62,32],[60,62,42]],
  pfeile: [[1016, 1252], [222, 288], [388, 428], [842, 912]],
  zuschauer: [[82,29,142,29,6],[326,29,394,29,7],[146,176,212,176,6],[350,176,384,176,4],[204,62,212,80,2],[259,60,254,78,2],[140,243,196,244,5,1],[296,244,346,243,5,1]],
  klara: [178, 174], enten: [[362,130],[351,134]], schild: [148, 152], fall: [200, 268, 44, 57], bretter: [227, 95, 165],
};
const OVAL = {
  name: 'Herbst-Oval', thema: 'herbst', runden: 4, halb: 23, start: 215,
  ecken: [[60,212,72],[420,212,72],[420,62,72],[60,62,72]],
  pfeile: [[212, 256], [398, 496], [698, 742], [882, 980]],
  zuschauer: [[150,29,214,29,7],[266,29,330,29,7],[150,175,206,177,6],[274,177,330,175,6],[176,99,204,98,3],[276,98,304,99,3],[150,244,206,245,5,1],[276,245,332,244,5,1]],
  klara: [240, 176], enten: [[222,134],[250,141],[262,131]], schild: [240, 106],
};
const ACHT = {
  name: 'Brücken-Acht', thema: 'wiese', runden: 3, halb: 21, start: 128,
  ecken: [[58,212,46],[178,212,40],[302,62,40],[422,62,46],[422,212,46],[302,212,40],[178,62,40],[58,62,46]],
  ueber: { x: 240, y: 137, lang: 92, flach: 34, hoch: 27 }, // hier führt die erste Durchfahrt über die zweite
  pfeile: [[58, 130], [672, 744], [394, 436], [998, 1040]],
  zuschauer: [[84,29,140,29,6],[340,29,396,29,6],[124,178,150,178,3],[226,34,254,34,3],[214,240,266,240,5,1],[84,244,140,244,5,1]],
  klara: [150, 122], enten: [[352,107],[342,112]], schild: [140, 146], fall: [340, 384, 133, 146], bretter: [362, 180, 245],
};
const SCHNEE = {
  name: 'Schnee-Serpentine', thema: 'schnee', runden: 2, halb: 20, start: 215,
  ecken: [[60,212,42],[420,212,32],[420,160.7,32],[165,160.7,32],[165,109.3,32],[420,109.3,32],[420,58,32],[60,58,42]],
  pfeile: [[270, 324], [560, 618], [856, 944], [1380, 1468]],
  zuschauer: [[110,27,170,27,6],[290,27,350,27,6],[90,168,112,170,3],[150,241,206,242,5,1],[280,242,336,241,5,1]],
  klara: [104, 183], enten: [], schild: [112, 132],
};
const KIRSCHE = {
  name: 'Kirschblüten-Park', thema: 'kirsche', runden: 2, halb: 20, start: 215,
  ecken: [[58,212,44],[422,212,44],[422,58,44],[300,58,46],[162,167,31],[318,167,31],[180,58,46],[58,58,44]],
  ueber: { x: 240, y: 105, lang: 78, flach: 32, hoch: 27 }, // die Schlinge kreuzt sich selbst
  pfeile: [[1184, 1340], [212, 262], [385, 425], [742, 786], [1000, 1042]],
  zuschauer: [[96,27,160,27,6],[320,27,384,27,6],[300,180,338,181,4],[130,242,192,242,5,1],[288,242,350,242,5,1]],
  klara: [337, 105], enten: [[110,163],[122,168]], schild: [158, 98],
};
const STRAND = {
  name: 'Strand-Bucht', thema: 'strand', runden: 3, halb: 22, start: 190,
  ecken: [[58,212,46],[422,212,42],[422,142,40],[262,142,40],[262,58,44],[58,58,46]],
  pfeile: [[912, 1040], [300, 326], [538, 600], [718, 780]],
  zuschauer: [[92,29,152,29,6],[186,29,240,29,5],[292,179,352,179,5],[120,245,180,245,5,1],[280,245,340,245,5,1]],
  klara: [120, 95], enten: [[372,44],[384,52]], schild: [212, 104],
};
const WUESTE = {
  name: 'Wüsten-Canyon', thema: 'wueste', runden: 3, halb: 20, start: 215, startAb: 160,
  ecken: [[56,212,46],[130,212,59],[176,172,62],[304,172,62],[350,212,59],[424,212,46],[424,58,46],[350,58,59],[304,98,62],[176,98,62],[130,58,59],[56,58,46]],
  pfeile: [[1074, 1140], [226, 258], [518, 595], [782, 810]],
  zuschauer: [[90,28,138,28,5],[342,28,390,28,5],[298,146,330,146,3],[92,243,140,243,4,1],[340,243,388,243,4,1]],
  klara: [116, 114], enten: [], schild: [286, 135], bretter: [[240,78,118],[240,152,192]],
};
const STRECKEN = [WIESE, OVAL, ACHT, SCHNEE, KIRSCHE, STRAND, WUESTE];
function baueStrecke(def) {
  const E = def.ecken.map(([x, y, r]) => [x, y / SCHRAEG, r]), n = E.length, roh = [];
  for (let i = 0; i < n; i++) {
    const a = E[(i + n - 1) % n], b = E[i], c = E[(i + 1) % n];
    const v = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const u = v(b, a), w = v(b, c), winkel = Math.acos(u[0] * w[0] + u[1] * w[1]), t = b[2] / Math.tan(winkel / 2);
    const p = [b[0] + u[0] * t, b[1] + u[1] * t], q = [b[0] + w[0] * t, b[1] + w[1] * t], h = b[2] / Math.sin(winkel / 2);
    const m = v([0, 0], [u[0] + w[0], u[1] + w[1]]), mx = b[0] + m[0] * h, mz = b[1] + m[1] * h;
    let von = Math.atan2(p[1] - mz, p[0] - mx), bis = Math.atan2(q[1] - mz, q[0] - mx);
    while (bis - von > Math.PI) bis -= 2 * Math.PI; while (von - bis > Math.PI) bis += 2 * Math.PI;
    for (let j = 0; j <= 24; j++) { const g = von + (bis - von) * j / 24; roh.push([mx + Math.cos(g) * b[2], mz + Math.sin(g) * b[2]]); }
  }
  // Startpunkt auf der unteren Geraden, gesucht unterhalb von startAb
  let k0 = 0; for (let i = 0; i < roh.length; i++) { const a = roh[i], b = roh[(i + 1) % roh.length]; if (a[1] > (def.startAb || 200) / SCHRAEG && b[1] > (def.startAb || 200) / SCHRAEG && a[0] < def.start && b[0] >= def.start) { k0 = i; roh.splice(i + 1, 0, [def.start, a[1]]); break; } }
  roh.unshift(...roh.splice(k0 + 1));
  const len = [0];
  for (let i = 1; i <= roh.length; i++) { const a = roh[i - 1], b = roh[i % roh.length]; len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = Math.round(len[roh.length]), px = [], pz = [];
  for (let s = 0, i = 0; s < L; s++) {
    const ziel = s * len[roh.length] / L;
    while (len[i + 1] < ziel) i++;
    const t = (ziel - len[i]) / (len[i + 1] - len[i]), a = roh[i], b = roh[(i + 1) % roh.length];
    px.push(a[0] + (b[0] - a[0]) * t); pz.push(a[1] + (b[1] - a[1]) * t);
  }
  const w = (s) => ((s % L) + L) % L;
  const rx = [], rz = [], roheK = [];
  for (let s = 0; s < L; s++) {
    const a = w(s - 4), b = w(s + 4), dx = px[b] - px[a], dz = pz[b] - pz[a], l = Math.hypot(dx, dz);
    rx.push(dx / l); rz.push(dz / l);
  }
  for (let s = 0; s < L; s++) { const a = w(s - 6), b = w(s + 6); roheK.push(Math.asin(Math.max(-1, Math.min(1, rx[a] * rz[b] - rz[a] * rx[b]))) / 12); }
  const k = roheK.map((_, s) => { let u = 0; for (let j = -8; j <= 8; j++) u += roheK[w(s + j)]; return u / 17; });
  // Überführung: Stelle der ersten Durchfahrt an der Kreuzung, davor und dahinter steigt die Bahn an
  let mitte = -1; if (def.ueber) { const u = def.ueber; for (let s = 0, m = 99; s < L / 2; s++) { const e = Math.hypot(px[s] - u.x, pz[s] - u.y / SCHRAEG); if (e < m) { m = e; mitte = s; } } }
  // d > 0 liegt rechts der Laufrichtung. Krümmung > 0 dreht nach rechts (Bild-y nach unten).
  return {
    def, L, halb: def.halb, k, px, pz, rx, rz, w,
    mitte, oben(s) { return mitte >= 0 && Math.abs(w(s) - mitte) < def.ueber.lang; },
    hub(s) { if (mitte < 0) return 0; const u = def.ueber, q = Math.max(0, Math.abs(w(s) - mitte) - u.flach) / (u.lang - u.flach); return q >= 1 ? 0 : u.hoch * (0.5 + 0.5 * Math.cos(Math.PI * q)); }, // Bildpunkte
    pfeil(s) { const f = w(s); return def.pfeile.some(([a, b]) => (f >= a && f <= b) || (f + L >= a && f + L <= b)); },
    kr(s) { const f = w(s), i = Math.floor(f), t = f - i; return k[i] * (1 - t) + k[(i + 1) % L] * t; },
    ort(s, d) {
      const f = w(s), i = Math.floor(f), j = (i + 1) % L, t = f - i;
      const ax = rx[i] * (1 - t) + rx[j] * t, az = rz[i] * (1 - t) + rz[j] * t;
      return { x: px[i] * (1 - t) + px[j] * t - az * d, z: pz[i] * (1 - t) + pz[j] * t + ax * d, rx: ax, rz: az };
    },
  };
}
if (typeof module !== 'undefined') module.exports = { SCHRAEG, M, MY, WIESE, STRECKEN, baueStrecke };
