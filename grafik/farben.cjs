// Farben der acht Pferde, aus T3 abgelesen. Je Pferd: Fell und Haar dunkel -> hell, Fessel, Huf, Maul, Blesse, Konturen
const { F } = require('./pferd.cjs');
const P = (fell, haar, socke, huf, maul, blesse, kf, kh) => ({ fell, haar, socke, huf, maul, blesse, kf, kh });
const huf = ['#3a2a28', '#54403a', '#75594c'], weiss = ['#b9a692', '#efe6d8', '#ffffff'];
const FARBEN = [
  P(['#8a5532', '#b3753f', '#d59650', '#e6ad68', '#f3c884', '#ffe3ae'], ['#b98238', '#dba648', '#f0cd6c', '#f9e594', '#fdf3bd', '#fffce6'], ['#c99a64', '#e6c491', '#f7e3bb', '#fff3d8'], huf, ['#c98683', '#eeb3a6', '#fbd3c4'], weiss, '#4a2a1c', '#7a4d20'),
  P(['#5a3540', '#7c4b48', '#9d6352', '#b27560', '#c58b72', '#dcaa90'], ['#40266a', '#5b3488', '#7a48a6', '#9762bf', '#b887d8', '#dcbcf2'], ['#40284f', '#5a3a6c', '#74508a', '#9068a6'], ['#2c1c38', '#43305a', '#5c4678'], ['#6b4040', '#8c5a50', '#a87260'], weiss, '#351f2c', '#2c1850'),
  P(['#6d432c', '#955f3b', '#b57c4b', '#ca935a', '#dba968', '#f0cb92'], ['#2b5688', '#3f79ad', '#55a0ca', '#74c3df', '#9fe2ee', '#dbf8fb'], ['#5a91b6', '#8cc3dc', '#c3e6f0', '#f0fbff'], ['#2a4a68', '#3f6b8e', '#5c90b4'], ['#7a4c38', '#a06a4c', '#bd8662'], weiss, '#3b2620', '#1f3f66'),
  P(['#8a6a4e', '#b08d68', '#d0ad83', '#e3c79d', '#f0dcb6', '#fdf1d6'], ['#7e8299', '#a7abc0', '#cfd3e2', '#ecEEf6', '#fbfcff', '#ffffff'], ['#a39c9c', '#cbc6c4', '#ece8e4', '#ffffff'], ['#5d5458', '#7e7678', '#a29a9a'], ['#a5806a', '#cba384', '#e2c2a0'], weiss, '#54402f', '#5c6078'),
  P(['#64211a', '#8c3022', '#b0452c', '#cb5a35', '#df7444', '#f29c66'], ['#6d1717', '#961f1c', '#bd2c20', '#dc4727', '#f06d35', '#ffa55c'], ['#541c18', '#742a20', '#973c2a', '#b45338'], huf, ['#6d2820', '#93402e', '#b4583c'], weiss, '#3d1414', '#45100f'),
  P(['#5a2f1f', '#7c432a', '#9b5a35', '#b06d40', '#c08050', '#d9a274'], ['#8c3d1c', '#b95424', '#de7230', '#f08f45', '#f9b065', '#ffd79c'], ['#a2897a', '#cdb8a6', '#ede0d0', '#ffffff'], huf, ['#6b3c28', '#8e5638', '#ab6e48'], weiss, '#341c15', '#5c2412'),
  P(['#a85a70', '#cc8290', '#e9a9ac', '#f5c4bf', '#fbd9d0', '#fff0e8'], ['#8c3458', '#b9507a', '#de7499', '#ee97b2', '#f8bccb', '#ffe2e8'], ['#b9617e', '#dc8b9f', '#f2b2bc', '#fcd3d5'], ['#7a3450', '#9f4c6a', '#c26a86'], ['#cf7f8c', '#eda5a8', '#fac8c3'], weiss, '#6a2840', '#6e2446'),
  P(['#57351f', '#7a4c2e', '#99643c', '#b07849', '#c18d5a', '#d9ae7e'], ['#2c5a30', '#437a3c', '#5f9c48', '#80bb58', '#a8d672', '#dcf4ac'], ['#2e5a34', '#437a44', '#5c9a58', '#7cb872'], ['#1f3f26', '#305a36', '#467a4a'], ['#744a32', '#976644', '#b27e56'], weiss, '#38241a', '#1c3f24'),
];
const hex = (s) => { const n = parseInt(s.slice(1), 16); return 255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; };
function tafel(i) { const c = FARBEN[i], t = new Int32Array(33), setze = (o, l) => l.forEach((f, j) => { t[o + j] = hex(f); }); setze(F.fell, c.fell); setze(F.haar, c.haar); setze(F.socke, c.socke); setze(F.huf, c.huf); setze(F.maul, c.maul); setze(F.blesse, c.blesse); t[F.auge] = hex('#241417'); t[F.glanz] = hex('#ffffff'); t[F.kFell] = t[F.iFell] = hex(c.kf); t[F.kHaar] = t[F.iHaar] = hex(c.kh); t[F.nuester] = hex(c.kf); return t; }
module.exports = { FARBEN, tafel, hex };
