const zlib = require('zlib'), fs = require('fs');
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; };
const teil = (n, d) => { const l = Buffer.alloc(4), k = Buffer.concat([Buffer.from(n), d]), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(k)); return Buffer.concat([l, k, c]); };
module.exports = function png(datei, b, h, px, zoom = 1, grund = 0) { // px: Uint32Array in ABGR
  const B = b * zoom, H = h * zoom, roh = Buffer.alloc((B * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) roh.writeInt32LE((px[(y / zoom | 0) * b + (x / zoom | 0)] || grund) | 0, y * (B * 4 + 1) + 1 + x * 4);
  const k = Buffer.alloc(13); k.writeUInt32BE(B, 0); k.writeUInt32BE(H, 4); k[8] = 8; k[9] = 6;
  fs.writeFileSync(datei, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), teil('IHDR', k), teil('IDAT', zlib.deflateSync(roh)), teil('IEND', Buffer.alloc(0))]));
};
