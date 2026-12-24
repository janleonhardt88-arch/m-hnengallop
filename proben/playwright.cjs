// Browser für die Prüfungen: das installierte Playwright oder ein Pfad dorthin in proben/playwright-pfad.txt (bleibt lokal)
const fs = require('fs'), ort = __dirname + '/playwright-pfad.txt';
module.exports = require(fs.existsSync(ort) ? fs.readFileSync(ort, 'utf8').trim() : 'playwright');
