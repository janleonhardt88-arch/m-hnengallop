// Die zehn Tiere: werte sind Tempo, Laden und Schub in Stufen (Summe 9), eigen ist die Besonderheit. Aussehen und Farben stehen in grafik/pferd.cjs und grafik/farben.cjs.
const PFERDE = [
  { id: 'knoedel', name: 'Knödel', kurz: 'steht schnell auf', talent: 'STEHAUF', werte: [3, 3, 3], eigen: { torkel: 0.5 },
    kontur: '#5a3310', leucht: '#ffe14d' },
  { id: 'funki', name: 'Funki', kurz: 'holt andere ein', talent: 'VERFOLGER', werte: [3, 4, 2], eigen: { sog: 0.04 },
    kontur: '#6b1f45', leucht: '#ff5fb0' },
  { id: 'miezi', name: 'Miezi', kurz: 'erholt sich fix', talent: 'LADEPROFI', werte: [2, 5, 2], eigen: { atem: 0.9 },
    kontur: '#33185e', leucht: '#a95cff' },
  { id: 'wuffi', name: 'Wuffi', kurz: 'flott auf Geraden', talent: 'GERADEAUS', werte: [4, 2, 3], eigen: { gerade: 1.01 },
    kontur: '#12315f', leucht: '#3f9cff' },
  { id: 'blubb', name: 'Blubb', kurz: 'zündet aus Kurven', talent: 'KURVENAS', werte: [2, 3, 4], eigen: { kurve: 1.12 },
    kontur: '#0e4a47', leucht: '#20e3c2' },
  { id: 'fluff', name: 'Fluff', kurz: 'langer Schub', talent: 'AUSDAUER', werte: [3, 2, 4], eigen: { tau: 1.3, schub: 0.85 }, wolke: true,
    kontur: '#464166', leucht: '#dce6ff' },
  { id: 'koko', name: 'Koko', kurz: 'platzt später', talent: 'GEDULDIG', werte: [4, 3, 2], eigen: { lunte: 1.4 }, fliegt: true,
    kontur: '#4f0f12', leucht: '#ff3b3b' },
  { id: 'hoppel', name: 'Hoppel', kurz: 'lädt flink auf', talent: 'FLINK', werte: [3, 3, 3], eigen: { laden: 1.06 },
    kontur: '#0f4527', leucht: '#3fe06a' },
  { id: 'rosti', name: 'Rosti', kurz: 'rutscht weniger', talent: 'KURVENFEST', werte: [3, 2, 4], eigen: { griff: 1.15 },
    kontur: '#4f2608', leucht: '#ff9a1f' },
  { id: 'watschel', name: 'Watschel', kurz: 'gleitet weit', talent: 'GLEITER', werte: [4, 2, 3], eigen: { tau: 1.18, schub: 0.98 },
    kontur: '#1a3d5c', leucht: '#7be8ff' },
];
if (typeof module !== 'undefined') module.exports = { PFERDE };
