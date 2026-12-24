// Schneidet den Spielton intern mit (nichts wird abgespielt) und misst Pegel. Ersetzt kein Anhören. node proben/ton.cjs [menschen]
const { chromium } = require('./playwright.cjs'), path = require('path'), fs = require('fs'), M = +(process.argv[2] || 4);
(async () => {
  const br = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] }), s = await br.newPage({ viewport: { width: 1280, height: 800 } }); await s.goto(require('url').pathToFileURL(path.join(__dirname, '../Maehnen-Galopp.html')).href + '#spiel'); await s.waitForFunction(() => typeof ansicht !== 'undefined' && ansicht);
  const e = await s.evaluate(async (M) => {
    tonStart(); const c = TON.ctx, p = c.createScriptProcessor(4096, 1, 1), teile = []; 
    TON.begrenzer.connect(p); p.connect(c.destination); p.onaudioprocess = (q) => teile.push(q.inputBuffer.getChannelData(0).slice());
    const warte = (ms) => new Promise(r => setTimeout(r, ms)), lies = () => { const n = teile.reduce((a, t) => a + t.length, 0), d = new Float32Array(n); let o = 0; for (const t of teile.splice(0)) { d.set(t, o); o += t.length; } return d; };
    const mess = (d) => { let sp = 0, q = 0; const f = []; for (let i = 0; i < d.length; i++) { sp = Math.max(sp, Math.abs(d[i])); q += d[i] * d[i]; if ((i + 1) % 4800 === 0) { f.push(Math.sqrt(q / 4800)); q = 0; } } f.sort((a, b) => a - b); const db = (v) => +(20 * Math.log10(v + 1e-9)).toFixed(1); return { spitze: db(sp), mittel: db(f[f.length >> 1]), laut: db(f[Math.floor(f.length * 0.95)]), sek: +(d.length / c.sampleRate).toFixed(1) }; };
    const aus = {}; await warte(3000); aus.plaetze = mess(lies()); for (let i = 0; i < M; i++) { druck(Z.sitze[i]); lass(Z.sitze[i]); } neuerPokal(); losGehts(); await warte(3400); aus.start = mess(lies());
    Z.sitze.slice(0, M).forEach((q, i) => { pferdVon(q).rechner = computer(0.4 + i * 0.07, zufall); }); await warte(15000); const d = lies(); aus.rennen = mess(d); Z.runde = 3; await warte(8000); aus.finale = mess(lies()); zurEhrung(); await warte(3000); aus.ehrung = mess(lies());
    return { aus, sr: c.sampleRate, d: [...d.filter((_, i) => i < c.sampleRate * 12)].map(v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) };
  }, M);
  console.log(M, 'Menschen, dB unter Vollaussteuerung'); for (const [k, v] of Object.entries(e.aus)) console.log(k.padEnd(9), JSON.stringify(v));
  const w = Buffer.alloc(44 + e.d.length * 2); w.write('RIFF', 0); w.writeUInt32LE(36 + e.d.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(e.sr, 24); w.writeUInt32LE(e.sr * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(e.d.length * 2, 40); e.d.forEach((v, i) => w.writeInt16LE(v, 44 + i * 2)); fs.writeFileSync(path.join(__dirname, '../pruefbilder/ton-rennen.wav'), w); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
