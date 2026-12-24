// Liest T3 (die Stilvorlage) und rechnet es auf sein echtes Pixelraster zurück: 840 x 472 Punkte, je 3,2 Bildpunkte groß
const { execFileSync } = require('child_process'), path = require('path');
const B = 2688, H = 1512, P = 3.2, b = 840, h = 472;
function laden() {
  const d = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(__dirname, '../Entwuerfe/Bilder/T3.jpeg'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e9 });
  const px = new Int32Array(b * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { // Median der Mitte jeder Zelle, damit JPEG-Ränder verschwinden
    const R = [[], [], []]; for (let j = 0.9; j < 2.6; j += 0.8) for (let i = 0.9; i < 2.6; i += 0.8) { const p = (Math.min(H - 1, Math.floor(y * P + j)) * B + Math.min(B - 1, Math.floor(x * P + i))) * 3; for (let c = 0; c < 3; c++) R[c].push(d[p + c]); }
    const m = R.map(l => l.sort((a, c) => a - c)[l.length >> 1]); px[y * b + x] = 255 << 24 | m[2] << 16 | m[1] << 8 | m[0];
  }
  return { b, h, px };
}
module.exports = { laden };
if (require.main === module) { const png = require('../proben/png.cjs'), T = laden(); png(path.join(__dirname, '../pruefbilder/t3-raster.png'), T.b, T.h, T.px, 2); }
