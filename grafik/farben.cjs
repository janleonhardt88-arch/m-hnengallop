// Farben der zehn Tiere, abgestimmt auf T3 und die neuen Tierköpfe. Je Tier: Fell/Körper und Haar/Leuchtmerkmal dunkel -> hell, Zweitfarbe (socke: Bauch/Wangen/Pfoten), Huf/Pfoten/Spitzen, Maul/Schnabel, Blesse/Augenring, Konturen
const { F } = require('./pferd.cjs');
const P = (fell, haar, socke, huf, maul, blesse, kf, kh) => ({ fell, haar, socke, huf, maul, blesse, kf, kh });
const huf = ['#3a2a28', '#54403a', '#75594c'], weiss = ['#b9a692', '#efe6d8', '#ffffff'];
const FARBEN = [
  // 0 Knödel (Goldenes Pony)
  P(['#8a5532', '#b3753f', '#d59650', '#e6ad68', '#f3c884', '#ffe3ae'], ['#b98238', '#dba648', '#f0cd6c', '#f9e594', '#fdf3bd', '#fffce6'], ['#c99a64', '#e6c491', '#f7e3bb', '#fff3d8'], huf, ['#c98683', '#eeb3a6', '#fbd3c4'], weiss, '#4a2a1c', '#7a4d20'),
  // 1 Funki (Rosa Pony)
  P(['#a85a70', '#cc8290', '#e9a9ac', '#f5c4bf', '#fbd9d0', '#fff0e8'], ['#8c3458', '#b9507a', '#de7499', '#ee97b2', '#f8bccb', '#ffe2e8'], ['#b9617e', '#dc8b9f', '#f2b2bc', '#fcd3d5'], ['#7a3450', '#9f4c6a', '#c26a86'], ['#cf7f8c', '#eda5a8', '#fac8c3'], weiss, '#6a2840', '#6e2446'),
  // 2 Miezi (Schoko-Katze, violetter Schopf & Schwanz)
  P(['#3d2b2b', '#523a39', '#684c48', '#7d5f59', '#94746c', '#b09188'], ['#4c287c', '#6a3aa0', '#8b52c4', '#a970e0', '#c996f4', '#e7caff'], ['#6e5652', '#8e756e', '#b49b92', '#dac5bb'], ['#2a1d1f', '#3d2c2e', '#564142'], ['#c46e78', '#e6949c', '#fbbbc0'], ['#d4b9a8', '#f0dfd2', '#ffffff'], '#26181a', '#301658'),
  // 3 Wuffi (Kastanienbrauner Welpe, himmelblauer Schopf & Schwanz — klarer Kontrast zu Knödel)
  P(['#6b381a', '#8f4f24', '#b46a32', '#cf8444', '#e3a15f', '#f6c286'], ['#235a9c', '#337bc4', '#4ca1e4', '#70c3f6', '#9fe0ff', '#dbf6ff'], ['#c9b296', '#e4d4bd', '#f7ede0', '#ffffff'], ['#3c2214', '#583420', '#784a30'], ['#d6b898', '#f0dec4', '#fff5e6'], weiss, '#381c0e', '#163d70'),
  // 4 Blubb (Ozean-Türkis Oktopus, leuchtend aquamariner Kamm & Tentakelspitzen)
  P(['#165c6b', '#1f7b8a', '#2c9eab', '#44bcc5', '#6fd6dc', '#a6eef0'], ['#147e78', '#1ca89b', '#2cd0ba', '#56ebd2', '#95f9e6', '#d8fff7'], ['#2f8f9e', '#52b8c4', '#86dce3', '#c4f5f7'], ['#0f4352', '#175e70', '#237c91'], ['#3ab0bd', '#66d0d8', '#9beaf0'], ['#c8f5f5', '#e8ffff', '#ffffff'], '#0c3642', '#0d5450'),
  // 5 Fluff (Warmes Karamell-Creme-Lama, wolkenweißes Wollfell mit klarer dunkler Kontur für Schnee-Kontrast)
  P(['#876444', '#ab855d', '#caa579', '#dfc096', '#efd6b2', '#fbe9cd'], ['#707696', '#989ec0', '#c4cae0', '#e3e8f6', '#f5f8ff', '#ffffff'], ['#b9a48c', '#d8c7b0', '#f0e4d2', '#ffffff'], ['#4a3a35', '#68544d', '#8a736b'], ['#ab8469', '#cca588', '#e6c5aa'], weiss, '#3e2c22', '#464166'),
  // 6 Koko (Scharlachroter Papagei, feuerroter Kamm & Schwanz, gelber Schnabel, blau-gelbe Flügelspitzen)
  P(['#7d1818', '#ab2420', '#d43628', '#ea4f36', '#f7734c', '#ffa370'], ['#8c1414', '#bd201c', '#e63322', '#ff5730', '#ff8b4a', '#ffc978'], ['#1d5e9e', '#2c82cc', '#4ea8e6', '#8cd0ff'], ['#b97e18', '#e6a824', '#ffd44c'], ['#b87e14', '#e3a620', '#ffd648'], ['#d8d0c4', '#f2ece2', '#ffffff'], '#470f10', '#540e0d'),
  // 7 Hoppel (Karamell-Hase, limettengrüner Blattschopf & Puschelschwanz)
  P(['#6d472c', '#90613e', '#b07b52', '#c79468', '#dcb084', '#f2cfa8'], ['#2c662c', '#428c38', '#5db646', '#82d85a', '#b0f078', '#e0ffb8'], ['#bda690', '#dccab6', '#f2e6d8', '#ffffff'], ['#523522', '#704b33', '#906447'], ['#d49496', '#f0b6b6', '#ffd6d6'], weiss, '#3e2518', '#1c4720'),
  // 8 Rosti (Rostroter Fuchs, feueroranger Buschschwanz & Stirnbüschel, dunkle Pfoten)
  P(['#7a2e14', '#a6431c', '#cc5c24', '#e37732', '#f29548', '#ffba70'], ['#a64212', '#d45e1a', '#f27e24', '#ffa13a', '#ffc462', '#ffe79e'], ['#c9b6a4', '#e6d9cb', '#f7efe6', '#ffffff'], ['#261a18', '#3c2a26', '#58413b'], ['#d4bca6', '#eee0d0', '#ffffff'], weiss, '#421a0d', '#6e280a'),
  // 9 Watschel (Dunkelblauer/Schwarzer Pinguin, weißer Bauch, oranger Schnabel, eisblauer Schopf)
  P(['#161f2e', '#223047', '#314563', '#445d80', '#5e7ba0', '#83a2c4'], ['#2a7aa6', '#42a0cc', '#66c5eb', '#92e0ff', '#c2f2ff', '#ecfbff'], ['#b9c4d4', '#d8e2ee', '#eef4fa', '#ffffff'], ['#b55514', '#de741c', '#ff9b30'], ['#c45c14', '#eb7e1e', '#ffa834'], ['#d2e0ee', '#edf5fc', '#ffffff'], '#0e1420', '#184b6e'),
];
const hex = (s) => { const n = parseInt(s.slice(1), 16); return 255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; };
function tafel(i) { const c = FARBEN[i], t = new Int32Array(33), setze = (o, l) => l.forEach((f, j) => { t[o + j] = hex(f); }); setze(F.fell, c.fell); setze(F.haar, c.haar); setze(F.socke, c.socke); setze(F.huf, c.huf); setze(F.maul, c.maul); setze(F.blesse, c.blesse); t[F.auge] = hex('#241417'); t[F.glanz] = hex('#ffffff'); t[F.kFell] = t[F.iFell] = hex(c.kf); t[F.kHaar] = t[F.iHaar] = hex(c.kh); t[F.nuester] = hex(c.kf); return t; }
module.exports = { FARBEN, tafel, hex };
