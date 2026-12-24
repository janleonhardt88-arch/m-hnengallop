// Spielt die gebaute Datei im Browser mit echten Eingaben durch, stumm. node proben/browser.cjs [breite] [hoehe] [dpr] [menschen] [computer]
const { chromium } = require('./playwright.cjs'), path = require('path'), fs = require('fs');
const [B, H, D, M, C] = [1280, 800, 2, 3, 2].map((v, i) => +(process.argv[i + 2] ?? v)), ziel = path.join(__dirname, '../pruefbilder'), name = `${B}x${H}-${M}m${C}c`;
(async () => {
  fs.mkdirSync(ziel, { recursive: true });
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }).catch(() => chromium.launch({ args: ['--mute-audio'] }));
  const s = await br.newPage({ viewport: { width: B, height: H }, deviceScaleFactor: D }), fehler = [], netz = [];
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => m.type() === 'error' && fehler.push(m.text())); s.on('request', q => !q.url().startsWith('file:') && !/^(data|blob):/.test(q.url()) && netz.push(q.url()));
  await s.goto('file:///' + path.join(__dirname, '../Maehnen-Galopp.html').replace(/\\/g, '/') + '#spiel'); await s.waitForTimeout(2500);
  const foto = (n) => s.screenshot({ path: path.join(ziel, `${name}-${n}.png`) }), stand = () => s.evaluate(() => ({ modus: Z.modus, nr: Z.nr, los: Z.rennen && Z.rennen.los }));
  const plaetze = [0, 3, 1, 2].slice(0, M).map(i => String(i + 1)), halte = async (ms) => { for (const p of plaetze) await s.keyboard.down(p); await s.waitForTimeout(ms); for (const p of plaetze) await s.keyboard.up(p); };
  await foto('1-start'); for (const p of plaetze) { await s.keyboard.press(p); await s.waitForTimeout(60); }
  for (let i = 0; i < C; i++) { const q = await s.evaluate(() => { const k = KNOEPFE.find(k => k.id === 'mehr'); return [k.x() * ansicht.s, k.y() * ansicht.s]; }); await s.mouse.click(q[0], q[1]); }
  await s.waitForTimeout(200); await foto('2-plaetze'); await halte(650); await s.waitForTimeout(1200);
  const messung = [];
  const anzahl = await s.evaluate(() => RENNEN_JE_POKAL());
  for (let nr = 1; nr <= anzahl; nr++) {
    if (nr === 1) { await s.keyboard.press(plaetze[0]); await s.waitForTimeout(200); await foto('3-tipp'); } await s.waitForTimeout(900); await halte(650); await s.waitForTimeout(1500); if (nr === 1) await foto('4-start'); await s.waitForFunction(() => Z.rennen.los, null, { timeout: 9000 });
    // Menschen spielen mit einfachem Blick auf Kurve und Mähne, über echte Tasten
    const an = {}, t0 = Date.now(); let bild = 0, plan = {};
    while ((await stand()).modus === 'rennen' && Date.now() - t0 < 120000) {
      const L = await s.evaluate(() => Z.sitze.map(q => { const p = q.pferd >= 0 && pferdVon(q); return p ? { l: p.laden, k: Math.abs(STRECKE.kr(p.s + 6)) > 0.012, t: p.torkel > 0, z: p.ziel !== null, h: p.halten } : null; }));
      for (const [i, p] of plaetze.entries()) { const q = L[+p - 1]; if (!q) continue; const will = q.t || q.z ? false : i === 0 ? q.k : i === 1 ? q.l < 0.9 : i === 2 ? q.l < 1.4 && (Date.now() / 1700 % 1) < 0.86 : q.k; if (will !== !!an[p]) { an[p] = will; will ? await s.keyboard.down(p) : await s.keyboard.up(p); } }
      const t = Date.now() - t0; if (nr === 1 && t > 2500 + bild * 5000 && bild < 6) await foto('5-rennen-' + bild++); if (nr > 1 && t > 9000 && bild < 5 + nr) { bild = 5 + nr; await foto('5-strecke-' + nr); }; await s.waitForTimeout(25);
    }
    for (const p of plaetze) if (an[p]) await s.keyboard.up(p); messung.push(((Date.now() - t0) / 1000).toFixed(1)); await s.waitForTimeout(3200); await foto(`6-ehrung-${nr}`); await halte(650); await s.waitForTimeout(2500);
  }
  await s.waitForTimeout(2000); await foto('7-pokal'); const ende = await s.evaluate(() => ({ modus: Z.modus, feld: Z.feld.map(f => PFERDE[f.pferd].name + ' ' + f.muenzen), bild: BILD.b + 'x' + BILD.h }));
  const takt = await s.evaluate(() => { let t = performance.now(); for (let i = 0; i < 60; i++) zeichnen(); return (performance.now() - t) / 60; });
  console.log(name, 'Renndauer', messung.join(' / '), 's', JSON.stringify(ende), 'Zeichnen', takt.toFixed(2), 'ms je Bild'); console.log('Fehler', fehler.length ? fehler : 'keine', '· Netz', netz.length ? netz : 'keins'); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
