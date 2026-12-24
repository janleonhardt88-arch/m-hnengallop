// Durchfahrt unter und über der Überführung als Bildreihe, stumm: node proben/bruecke.cjs -> pruefbilder/bruecke.png
const { chromium } = require('./playwright.cjs'), path = require('path'), png = require('./png.cjs');
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), s = await br.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }); s.on('pageerror', e => console.log(e.stack));
  await s.goto(require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht);
  const e = await s.evaluate(() => { cancelAnimationFrame(0); Z.sitze.forEach(q => { druck(q); lass(q); }); Z.wahl = 3; neuerPokal(); losGehts(); Z.start = 0.05; Z.erstes = false; Z.sitze.forEach((q, k) => { pferdVon(q).rechner = computer(0.4 + k * 0.15, zufall); });
    const X = 250, Y = 110, B = 330, H = 260, R = [], nimm = () => { zeichnen(); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) R.push(BILD.px[(Y + y) * BILD.b + X + x]); }; let n = 0, weg = {}, jetzt = {};
    for (let i = 0; i < 60 * 60 && Z.modus === 'rennen'; i++) { fortschreiten(TAKT); const P = Z.rennen.pferde; for (const p of P) { if (verdeckt(wo(p))) { jetzt[p.nr] = (jetzt[p.nr] || 0) + 1 / 60; weg[p.nr] = Math.max(weg[p.nr] || 0, jetzt[p.nr]); } else jetzt[p.nr] = 0; } if (n < 8 && P.some(p => { const o = wo(p); return !o.oben && Math.abs(o.x - 427) < 75 && Math.abs(o.f - 267) < 75; }) && i % 14 === 0) { nimm(); n++; } }
    return { B, H, n, R, weg }; });
  const sp = 4, ze = Math.ceil(e.n / sp), P = new Int32Array(e.B * sp * e.H * ze); for (let k = 0; k < e.n; k++) for (let y = 0; y < e.H; y++) for (let x = 0; x < e.B; x++) P[((k / sp | 0) * e.H + y) * e.B * sp + (k % sp) * e.B + x] = e.R[k * e.B * e.H + y * e.B + x];
  png(path.join(__dirname, '../pruefbilder/bruecke.png'), e.B * sp, e.H * ze, P, 1); console.log('längste Zeit verdeckt je Pferd', Object.values(e.weg).map(v => v.toFixed(2) + ' s').join(', ')); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
