// Prüft stumm, welches Stück wann läuft: Plätze, Tipp, Start, letzte Runde, Ehrung auf allen Strecken. node proben/musik.cjs
const { chromium } = require('./playwright.cjs'), path = require('path');
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] }), s = await br.newPage({ viewport: { width: 1280, height: 800 } }), f = []; s.on('pageerror', e => f.push(e.stack));
  await s.goto(require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht);
  const M = () => s.evaluate(() => ({ modus: Z.modus, strecke: LAND.nr, stueck: MUSIK.name, da: Object.keys(MUSIK.da).filter(k => MUSIK.da[k]).join(' '), rate: MUSIK.quelle && +MUSIK.quelle.playbackRate.value.toFixed(3), stimm: +TON.stimm.toFixed(3) }));
  await s.evaluate(() => { tonStart(); druck(Z.sitze[0]); lass(Z.sitze[0]); }); await s.waitForTimeout(1500); console.log(await M());
  for (let i = 0; i < 7; i++) {
    await s.evaluate((i) => { zuPlaetzen(); Z.wahl = i + 1; setzeStrecke(i); neuerPokal(); }, i); await s.waitForTimeout(1200); console.log(await M());
    await s.evaluate(() => { losGehts(); }); await s.waitForTimeout(600); const c = await M(); await s.waitForFunction(() => Z.rennen.los); await s.waitForTimeout(800); console.log('Zähler', c.stueck, await M());
    await s.evaluate(() => { Z.runde = 0; const r = Z.rennen; for (const p of r.pferde) p.s += STRECKE.L * (r.runden - 1); }); await s.waitForTimeout(1200); console.log('letzte Runde', await M()); await s.evaluate(() => { Z.rennen.pferde.forEach((p, i) => { p.platz = i + 1; }); zurEhrung(); }); await s.waitForTimeout(1200); console.log(await M());
  }
  console.log('Fehler', f.length ? f : 'keine'); await br.close();
})();
