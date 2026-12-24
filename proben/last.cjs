// Misst die Rechenzeit je Bild mit acht Pferden in jedem Abschnitt. node proben/last.cjs [breite] [hoehe] [dpr] [bremse] [profil]
const { chromium } = require('./playwright.cjs'), path = require('path');
const [B, H, D, BREMSE] = [1280, 800, 2, 1].map((v, i) => +(process.argv[i + 2] ?? v)), PROFIL = process.argv[6];
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: B, height: H }, deviceScaleFactor: D }), c = await s.context().newCDPSession(s);
  if (BREMSE > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: BREMSE });
  const t0 = Date.now(); await s.goto('file:///' + path.join(__dirname, '../Maehnen-Galopp.html').replace(/\\/g, '/') + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht); const auf = Date.now() - t0;
  if (PROFIL) { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 200 }); }
  const land = await s.evaluate(() => { const t = performance.now(); landschaftZuschneiden(); return performance.now() - t; });
  const messe = (vor) => s.evaluate(async (vor) => {
    Z.frage = 1; const p = (w) => { new Function(w)(); }; Z.frage = 0; p(vor); Z.frage = 1; const T = []; for (let i = 0; i < 240; i++) { Z.frage = 0; fortschreiten(TAKT); fortschreiten(TAKT); const t = performance.now(); zeichnen(); T.push(performance.now() - t); }
    T.sort((a, b) => a - b); Z.frage = 1; return { mittel: +(T.reduce((a, b) => a + b) / T.length).toFixed(2), p95: +T[228].toFixed(2), max: +T[239].toFixed(2) };
  }, vor);
  const sitzen = 'for (const q of Z.sitze) druck(q); for (const q of Z.sitze) lass(q);';
  console.log(`Bild ${await s.evaluate(() => BILD.b + 'x' + BILD.h)} · Bremse ${BREMSE}x · Seite bereit nach ${auf} ms · Landschaft ${land.toFixed(0)} ms`);
  if (PROFIL) await c.send('Profiler.start');
  console.log('Plätze ', await messe(sitzen)); console.log('Tipp   ', await messe('neuerPokal()'));
  console.log('Rennen ', await messe('losGehts(); Z.start = 0.1; Z.sitze.forEach((q, i) => { const p = pferdVon(q); p.rechner = computer(0.5 + i * 0.05, zufall); }); for (let i = 0; i < 400; i++) fortschreiten(TAKT);'));
  console.log('Laden  ', await messe('for (const p of Z.rennen.pferde) { p.rechner = null; druecke(Z.rennen, p.nr, true); }'));
  console.log('Ehrung ', await messe('Z.rennen.pferde.forEach((p, i) => { p.platz = i + 1; }); zurEhrung(); for (let i = 0; i < 200; i++) fortschreiten(TAKT);'));
  console.log('Pokal  ', await messe('zumPokal(); for (let i = 0; i < 200; i++) { fortschreiten(TAKT); }'));
  if (PROFIL) {
    const { profile: q } = await c.send('Profiler.stop'), z = {}; const id = Object.fromEntries(q.nodes.map(n => [n.id, n])); q.samples.forEach((k, i) => { const n = id[k].callFrame.functionName || '(ohne Namen)'; z[n] = (z[n] || 0) + q.timeDeltas[i]; });
    const S = Object.values(z).reduce((a, b) => a + b); for (const [n, v] of Object.entries(z).sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log((v / S * 100).toFixed(1).padStart(6) + ' %', n);
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
