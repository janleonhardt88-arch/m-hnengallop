// Wie viel von jedem Pferd bleibt im Gedränge sichtbar, und was lernt man aus den Wörtern? Rechnet echte Rennen im gebauten Spiel durch, stumm.
// node proben/pulk.cjs [kennung] [datei]   schreibt die schlimmsten Bilder nach pruefbilder/pulk-<kennung>-*.png
const { chromium } = require('./playwright.cjs'), path = require('path'), fs = require('fs'), url = require('url'), png = require('./png.cjs');
const kennung = process.argv[2] || 'neu', ziel = path.join(__dirname, '../pruefbilder'); fs.mkdirSync(ziel, { recursive: true });
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }), fehler = [];
  s.on('pageerror', e => fehler.push(e.message)); await s.goto(url.pathToFileURL(path.resolve(process.argv[3] || path.join(__dirname, '../Maehnen-Galopp.html'))).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht); await s.waitForTimeout(300);
  for (const [n, art] of [[4, 'gleich'], [4, 'versetzt'], [3, 'versetzt'], [2, 'gleich'], [2, 'versetzt']]) {
    const e = await s.evaluate(([n, art]) => {
      let z = 12345; const zahl = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648, alt = Math.random; Math.random = zahl;
      for (const q of Z.sitze) { q.pferd = -1; q.unten = false; } finger.clear(); Z.computer = 0; Z.erstes = true; for (const q of Z.sitze) { q.geschafft = 0; }
      const ordnung = [0, 3, 1, 2].slice(0, n); ordnung.forEach((i, k) => { Z.sitze[i].pferd = k; });
      neuerPokal(); losGehts(); Z.start = 0.05;
      const echt = window.pferdEinsetzen; let wem = null, gemalt = null, nr = 0;
      window.pferdEinsetzen = (bild, links, x, y, T, fuss) => { const B = PF.roh, o = PF.ab[bild], w = B[o], h = B[o + 1], ox = B[o + 2] - 128, oy = B[o + 3] - 160, X = Math.round(x), Y = Math.round(y), l = links ? X - ox - w : X + ox; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = B[o + 6 + j * w + i], u = links ? l + w - 1 - i : l + i, v = Y + oy + j; if (c && u >= 0 && v >= 0 && u < BILD.b && v < BILD.h) { gemalt[nr]++; if (BILD.tiefe[v * BILD.b + u] <= fuss) { wem[v * BILD.b + u] = nr + 1; soll[v * BILD.b + u] = T[c]; } } } nr++; echt(bild, links, x, y, T, fuss); };
      let soll = null; const werte = [], unter = [0, 0], dunkel = {}, laengste = {}, wartet = {}, woerter = {}; let schlimm = null, min = 9, bilder = 0;
      for (let i = 0; i < 60 * 70 && Z.modus === 'rennen'; i++) {
        if (Z.rennen.los) for (const q of menschen()) { // einfaches Verhalten: halten, bei voller Mähne loslassen
          const p = pferdVon(q); if (!p) continue; const w = wartet[q.i] = Math.max(0, (wartet[q.i] || 0) - 1 / 60);
          if (p.ziel !== null) { if (q.unten) lass(q); } else if (!q.unten && p.torkel <= 0 && p.atem <= 0 && !w) { druck(q); }
          else if (q.unten && p.torkel > 0) lass(q); else if (q.unten && p.laden >= 0.9 + (art === 'versetzt' ? q.i * 0.03 : 0)) { lass(q); if (art === 'versetzt') wartet[q.i] = zahl() * 0.7; }
        }
        const vorher = Z.sitze.map(q => q.wort + q.wortZeit); fortschreiten(TAKT); if (Z.modus !== 'rennen') break;
        Z.sitze.forEach((q, k) => { if (q.pferd >= 0 && q.wort && q.wort + q.wortZeit !== vorher[k] && !/HALTEN|LOSLASSEN/.test(q.wort)) woerter[q.wort] = (woerter[q.wort] || 0) + 1; });
        if (i % 6 || Z.rennen.fertig) continue;
        const N = BILD.b * BILD.h; wem = new Uint8Array(N); soll = new Int32Array(N); gemalt = new Array(n).fill(0); nr = 0; const L = Z.rennen.pferde.map(p => ({ p, y: wo(p).f })).sort((a, b) => a.y - b.y); zeichnen();
        const sicht = new Array(n).fill(0); for (let k = 0; k < N; k++) if (wem[k] && BILD.px[k] === soll[k]) sicht[wem[k] - 1]++;
        const a = sicht.map((v, k) => v / Math.max(1, gemalt[k])); bilder++; werte.push(...a); a.forEach((v, k) => { if (v < 0.5) unter[0]++; if (v < 0.3) unter[1]++; const id = L[k].p.nr; dunkel[id] = v < 0.35 ? (dunkel[id] || 0) + 0.1 : 0; laengste[id] = Math.max(laengste[id] || 0, dunkel[id]); });
        const m = Math.min(...a) + a.reduce((x, y) => x + y, 0) / n; if (m < min) { min = m; schlimm = { px: Array.from(BILD.px), t: Z.rennen.zeit, a: a.map(v => +v.toFixed(2)) }; }
      }
      window.pferdEinsetzen = echt; Math.random = alt; werte.sort((a, b) => a - b); const r = { b: BILD.b, h: BILD.h, bilder, median: werte[werte.length >> 1], zehn: werte[werte.length / 10 | 0], unter50: unter[0] / werte.length, unter30: unter[1] / werte.length, laengste: Math.max(...Object.values(laengste)), woerter, schlimm };
      zuPlaetzen(); return r;
    }, [n, art]);
    png(path.join(ziel, `pulk-${kennung}-${n}-${art}.png`), e.b, e.h, Int32Array.from(e.schlimm.px), 3);
    console.log(`${n} Pferde ${art}`.padEnd(20), `sichtbar Median ${(e.median * 100).toFixed(0)} %, schlechtestes Zehntel ${(e.zehn * 100).toFixed(0)} %, unter 50 %: ${(e.unter50 * 100).toFixed(0)} %, unter 30 %: ${(e.unter30 * 100).toFixed(0)} % der Zeit, längste Strecke fast verdeckt ${e.laengste.toFixed(1)} s · schlimmstes Bild bei ${e.schlimm.t.toFixed(1)} s`, e.schlimm.a.join(' '), JSON.stringify(e.woerter));
  }
  console.log('Fehler', fehler.length ? fehler : 'keine'); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
