// Bilder jeder Strecke mitten im Rennen, stumm: node proben/orte.cjs [breite] [hoehe] [dpr] [sekunde ...]  ->  pruefbilder/ort-<nr>-<sekunde>.png
const { chromium } = require('./playwright.cjs'), path = require('path'), fs = require('fs'), [B, H, D] = [1280, 800, 2].map((v, i) => +(process.argv[i + 2] ?? v)), ZEIT = process.argv.slice(5).map(Number); if (!ZEIT.length) ZEIT.push(3);
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: B, height: H }, deviceScaleFactor: D }), fehler = []; s.on('pageerror', e => fehler.push(e.stack));
  await s.goto(require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht); const foto = (n) => s.screenshot({ path: path.join(__dirname, `../pruefbilder/ort-${B}x${H}-${n}.png`) });
  await s.evaluate(() => { Z.sitze.forEach(q => { druck(q); lass(q); }); }); await s.waitForTimeout(400); await foto('start');
  for (let i = 0; i < 7; i++) {
    const ms = await s.evaluate((i) => { zuPlaetzen(); Z.wahl = i + 1; const t = performance.now(); setzeStrecke(i); const ms = performance.now() - t; neuerPokal(); return ms; }, i); if (i === 1) { await s.waitForTimeout(300); await foto('tipp'); }
    for (const z of ZEIT) { const u = await s.evaluate((z) => { if (Z.modus !== 'rennen') { losGehts(); Z.start = 0.05; Z.erstes = false; Z.sitze.forEach((q, k) => { pferdVon(q).rechner = computer(0.5 + k * 0.12, zufall); }); } while (Z.modus === 'rennen' && Z.rennen.zeit < z + 0.05) fortschreiten(TAKT); zeichnen(); stift.putImageData(puffer, 0, 0); return leinwand.toDataURL(); }, z); fs.writeFileSync(path.join(__dirname, `../pruefbilder/ort-${B}x${H}-${i}-${z}.png`), Buffer.from(u.split(',')[1], 'base64')); }
    console.log(i, 'Wechsel', ms.toFixed(0), 'ms');
  }
  console.log('Fehler', fehler.length ? fehler : 'keine'); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
