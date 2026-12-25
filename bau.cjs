// Baut alles in eine einzige Datei: node bau.cjs
const fs = require('fs'), zlib = require('zlib'), { FARBEN, tafel } = require('./grafik/farben.cjs'), { STRECKEN } = require('./quelle/strecke.js');
const teile = ['sprache', 'strecke', 'rennen', 'pferde', 'schrift', 'leinwand', 'bilder', 'computer', 'ton', 'ablauf', 'zeichnen', 'intro', 'start'];
const js = teile.map(n => fs.readFileSync(`${__dirname}/quelle/${n}.js`, 'utf8').replace(/^if \(typeof module.*$/gm, '')).join('\n');
new (require('vm').Script)(js, { filename: 'spiel.js' }); // bricht bei Tippfehlern und doppelten Namen ab
const b64 = (n) => fs.readFileSync(`${__dirname}/${n}`).toString('base64'), gepackt = (n) => zlib.deflateSync(fs.readFileSync(`${__dirname}/grafik/${n}.bin`), { level: 9 }).toString('base64');
const masse = JSON.parse(fs.readFileSync(__dirname + '/musik/masse.json', 'utf8')), lieder = Object.keys(masse);
const ziel = __dirname + '/Maehnen-Galopp.html';
fs.writeFileSync(ziel, `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Tier-Galopp</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#6f9a4c">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#6f9a4c;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
canvas{display:block;position:fixed;left:0;top:0;image-rendering:crisp-edges;image-rendering:pixelated;touch-action:none}
#intro{position:fixed;inset:0;transition:opacity .5s;background:#6f9a4c}
#film,#jaja{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
#jaja{image-rendering:auto}
#drehen{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font:bold 24px sans-serif;color:#3a2426;background:#a5c663;text-align:center;padding:24px}
[hidden]{display:none!important}
</style></head>
<body><canvas id="bild"></canvas><div id="intro"><video id="film" playsinline preload="auto" disablepictureinpicture poster="data:image/jpeg;base64,${b64('intro/standbild.jpg')}"></video><canvas id="titel"></canvas><canvas id="jaja" hidden></canvas><img id="jaja-bild" hidden src="data:image/png;base64,${b64('intro/jaja-games.png')}"></div><div id="drehen" hidden>Bitte das Tablet quer hinlegen.</div>
<script type="text/plain" id="daten-pferde">${gepackt('pferde')}</script>
<script type="text/plain" id="daten-koepfe">${gepackt('koepfe')}</script>
${STRECKEN.map((_, i) => i).map(i => `<script type="text/plain" id="daten-landschaft-${i}">${gepackt('landschaft-' + i)}</script>`).join('\n')}
${lieder.map(n => `<script type="text/plain" id="daten-musik-${n}">${b64('musik/' + n + '.mp3')}</script>`).join('\n')}
<script type="text/plain" id="daten-film">${b64('intro/maehnen-galopp-intro.mp4')}</script>
<script>
'use strict';
const LIED = ${JSON.stringify(Object.fromEntries(lieder.map(n => [n, { start: masse[n].start, dauer: masse[n].dauer }])))};
const PFERDEFARBEN = ${JSON.stringify(FARBEN.map((_, i) => [...tafel(i)]))};
${js}
</script></body></html>
`);
console.log('gebaut', (fs.statSync(ziel).size / 1048576).toFixed(1), 'MB');
