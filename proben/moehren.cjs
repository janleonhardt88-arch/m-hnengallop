// Prüft die Einstellkarte mit echten Klicks auf allen vier Plätzen. node proben/moehren.cjs [breite] [hoehe] [dpr]
const { chromium } = require('./playwright.cjs'), path = require('path'), [B, H, D] = [1280, 800, 2].map((v, i) => +(process.argv[i + 2] ?? v));
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: B, height: H }, deviceScaleFactor: D }), fehler = []; s.on('pageerror', e => fehler.push(e.stack)); let gut = 0;
  const pruefe = (n, ok, was = '') => { ok ? gut++ : fehler.push(n); console.log(ok ? '  ok  ' : 'FEHLER', n, ok ? '' : JSON.stringify(was)); };
  await s.goto(require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht);
  for (let i = 1; i < 5; i++) await s.keyboard.press(String(i));
  const klick = async (i, z) => { const p = await s.evaluate(([i, z]) => { const q = Z.sitze[i], [x, y] = kartenMitte(q), d = q.dreh ? -1 : 1; return [(x + d * 20) * ansicht.s, (y + d * (KARTE.kopf + (z + 0.5) * KARTE.zeile - KARTE_H / 2)) * ansicht.s]; }, [i, z]); await s.mouse.click(...p); await s.waitForTimeout(40); }, moe = (i) => s.evaluate((i) => Z.sitze[i].moehren.join(''), i);
  const pferd = await s.evaluate(() => Z.sitze.map(q => q.pferd).join(''));
  for (let i = 0; i < 4; i++) { for (const z of [i % 3, (i + 1) % 3, 1]) { const zahl = async () => [...await moe(i)].filter(q => +q === z).length, a = await zahl(); await klick(i, z); const b = await zahl(); pruefe('Platz ' + (i + 1) + ' Zeile ' + z + ': der Tipp gibt eine Möhre', b === Math.min(2, a + 1), [a, b]); } }
  pruefe('Karte wechselt kein Pferd', pferd === await s.evaluate(() => Z.sitze.map(q => q.pferd).join('')));
  const mm = await s.evaluate(() => { const h = KARTE.zeile * ansicht.s; return { zeile: +h.toFixed(1), frei: Z.sitze.every(q => { const [x, y] = kartenMitte(q); return Math.abs(y - BILD.h / 2) > KARTE_H / 2; }) }; }); pruefe('Karten überlappen nicht, Zeile ' + mm.zeile + ' CSS-Pixel hoch', mm.frei);
  await s.waitForTimeout(100); await s.screenshot({ path: path.join(__dirname, `../pruefbilder/moehren-${B}x${H}-start.png`) });
  await s.evaluate(() => neuerPokal()); await s.waitForTimeout(200); await s.evaluate(() => { Z.sitze[0].bereit = true; }); const vor = await s.evaluate(() => pferdVon(Z.sitze[0]).e.schub); await klick(0, 2); await klick(0, 2);
  const nach = await s.evaluate(() => [pferdVon(Z.sitze[0]).e.schub, Z.sitze[0].bereit, eigenschaften({ ...PFERDE[Z.sitze[0].pferd], moehren: [2, 2] }).schub]); pruefe('vor dem Rennen umlegen wirkt sofort', nach[0] === nach[2] && nach[0] > vor && !nach[1], [vor, nach]); await s.screenshot({ path: path.join(__dirname, `../pruefbilder/moehren-${B}x${H}-tipp.png`) });
  await s.evaluate(() => losGehts()); await klick(0, 0); pruefe('im Rennen gesperrt', await moe(0) === '22', await moe(0)); await s.evaluate(() => { Z.rennen.pferde.forEach((p, i) => { p.platz = i + 1; }); zurEhrung(); zumTipp(); }); pruefe('Möhren bleiben bis zum nächsten Rennen', await moe(0) === '22');
  console.log(gut, 'gut,', fehler.length, 'Fehler', fehler); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
