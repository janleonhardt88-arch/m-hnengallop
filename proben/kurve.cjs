// Grafikabnahme: dasselbe Rennen mit vier Menschen, bildgenau wiederholbar, damit man zwei Fassungen vergleichen kann. Stumm.
// node proben/kurve.cjs <kennung> [strecke 0-6] [tiere 0,5,6,1] [von s] [dauer s] [datei]   schreibt pruefbilder/kurve-<kennung>.mp4 (30 Bilder/s, Spielgröße 2560 x 1600 halbiert) und Einzelbilder alle 0,5 s
const { chromium } = require('./playwright.cjs'), path = require('path'), fs = require('fs'), url = require('url'), { spawn } = require('child_process'), png = require('./png.cjs');
const [kennung = 'neu', nr = '1', tiere = '0,5,6,1', von = '4', dauer = '10', datei = path.join(__dirname, '../Maehnen-Galopp.html')] = process.argv.slice(2), ziel = path.join(__dirname, '../pruefbilder/kurve-' + kennung); fs.mkdirSync(ziel, { recursive: true });
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }), fehler = []; s.on('pageerror', e => fehler.push(e.message));
  await s.goto(url.pathToFileURL(path.resolve(datei)).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht); await s.waitForTimeout(300);
  await s.evaluate(() => { window.requestAnimationFrame = () => 0; }); await s.waitForTimeout(150); // das letzte laufende Bild abwarten, sonst weichen zwei Aufnahmen ab
  const g = await s.evaluate(([nr, tiere]) => {
    let z = 4711; Math.random = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    Z.t = 100; Z.funken = []; Z.vorrat = []; Z.computer = 0; Z.erstes = false; finger.clear(); [0, 3, 1, 2].forEach((i, k) => { const q = Z.sitze[i]; q.unten = false; q.pferd = k < tiere.length ? tiere[k] : -1; q.geschafft = 9; q.kennt = true; });
    Z.wahl = nr + 1; neuerPokal(); losGehts(); Z.start = 0.5; const wartet = {};
    window.weiter = (n) => { for (let i = 0; i < n && Z.modus === 'rennen'; i++) {
      if (Z.rennen.los) for (const q of menschen()) { const p = pferdVon(q), w = wartet[q.i] = Math.max(0, (wartet[q.i] || 0) - TAKT); if (p.ziel !== null) { if (q.unten) lass(q); } else if (!q.unten && p.torkel <= 0 && p.atem <= 0 && !w) druck(q); else if (q.unten && (p.torkel > 0 || p.laden >= [1.0, 0.93, 0.98, 1.06][q.i])) { lass(q); wartet[q.i] = 0.25 + q.i * 0.15; } }
      fortschreiten(TAKT); } };
    window.bildDaten = () => { zeichnen(); const a = new Uint8Array(BILD.px.buffer); let t = ''; for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(t); };
    window.lage = () => Z.rennen.pferde.map(p => { const o = wo(p); return `${PFERDE[p.pferd].name} ${Math.round(o.x)},${Math.round(o.y)}`; }).join(' · ');
    return { b: BILD.b, h: BILD.h, je: Math.round(1 / TAKT / 30) };
  }, [+nr, tiere.split(',').map(Number)]);
  await s.evaluate(n => weiter(n), Math.round(+von * 30 * g.je));
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${g.b}x${g.h}`, '-r', '30', '-i', '-', '-vf', `scale=${g.b * 2}:${g.h * 2}:flags=neighbor`, '-pix_fmt', 'yuv420p', '-crf', '14', path.join(ziel, '../kurve-' + kennung + '.mp4')]); f.stderr.on('data', d => console.error(String(d)));
  for (let i = 0; i < +dauer * 30; i++) {
    const roh = Buffer.from(await s.evaluate(n => { weiter(n); return bildDaten(); }, g.je), 'base64'); if (!f.stdin.write(roh)) await new Promise(r => f.stdin.once('drain', r));
    if (i % 15 === 0) { const t = (+von + i / 30).toFixed(1); png(path.join(ziel, `t${t}.png`), g.b, g.h, new Int32Array(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length)), 3); console.log(t, await s.evaluate(() => lage())); }
  }
  f.stdin.end(); await new Promise(r => f.on('close', r)); console.log('Fehler', fehler.length ? fehler : 'keine'); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
