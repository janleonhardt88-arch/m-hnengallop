// Prüft, ob schon das erste Tippen auf dem Startbild ins Vollbild führt: als Tablet, als Gerät mit Stift oder Tastatur (meldet sich nicht als Fingergerät) und mit der Maus. node proben/vollbild.cjs
const { chromium } = require('./playwright.cjs'), path = require('path'), url = require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href;
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), fehler = []; let gut = 0; const pruefe = (was, ok, mehr) => { ok ? gut++ : fehler.push(was); console.log(ok ? '  ok  ' : 'FEHLER', was, ok ? '' : JSON.stringify(mehr)); };
  for (const [name, art, tippen] of [['Tablet', { hasTouch: true, isMobile: true }, 1], ['Tablet mit Stift oder Tastatur', { hasTouch: true }, 1], ['Maus', {}, 0]]) {
    const x = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, ...art }), s = await x.newPage(); s.on('pageerror', e => fehler.push(e.message)); const tipp = () => tippen ? s.touchscreen.tap(640, 400) : s.mouse.click(640, 400), voll = () => s.evaluate(() => !!document.fullscreenElement);
    await s.goto(url); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht && INTRO.film.readyState >= 3); const grob = await s.evaluate(() => matchMedia('(pointer: coarse)').matches), vorher = await voll();
    await tipp(); await s.waitForTimeout(500); const phase = await s.evaluate(() => INTRO.phase); pruefe(`${name}: erstes Tippen führt ins Vollbild und startet das Logo`, !vorher && await voll() && phase === 'jaja', { grob, voll: await voll(), phase });
    await s.waitForFunction(() => INTRO.phase === 'film', null, { timeout: 6000 }); await s.waitForTimeout(900); pruefe(`${name}: Film läuft im Vollbild`, await voll() && await s.evaluate(() => !INTRO.film.paused && INTRO.film.currentTime > 0.3), await voll());
    await s.evaluate(() => { introEnde(); return document.fullscreenElement && document.exitFullscreen(); }); await s.waitForTimeout(500); await tipp(); await s.waitForTimeout(400); pruefe(`${name}: nach dem Verlassen ${tippen ? 'holt der nächste Tipp das Vollbild zurück' : 'bleibt das Fenster ein Fenster'}`, await voll() === !!tippen, await voll()); await x.close();
  }
  console.log(gut, 'gut,', fehler.length, 'Fehler', fehler); await br.close(); process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
