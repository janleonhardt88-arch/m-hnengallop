// Die acht Pferde: werte sind Tempo, Laden und Schub in Stufen (Summe 9), eigen ist die Besonderheit. Aussehen und Farben stehen in grafik/pferd.cjs und grafik/farben.cjs.
const PFERDE = [
  { id: 'knoedel', name: 'Knödel', kurz: 'steht schnell auf', talent: 'STEHAUF', werte: [3, 3, 3], eigen: { torkel: 0.5 },
    kontur: '#5a3310', leucht: '#ffe14d' },
  { id: 'pinsel', name: 'Pinsel', kurz: 'erholt sich schnell', talent: 'LADEPROFI', werte: [2, 5, 2], eigen: { atem: 0.9 },
    kontur: '#33185e', leucht: '#a95cff' },
  { id: 'flitzer', name: 'Flitzer', kurz: 'schnell auf Geraden', talent: 'GERADEAUS', werte: [5, 2, 2], eigen: { gerade: 1.02 },
    kontur: '#12315f', leucht: '#3fb0ff' },
  { id: 'woelkchen', name: 'Wölkchen', kurz: 'langer Schub', talent: 'AUSDAUER', werte: [3, 2, 4], eigen: { tau: 1.3, schub: 0.85 },
    kontur: '#5c5264', leucht: '#ffffff' },
  { id: 'zicke', name: 'Zicke', kurz: 'zündet aus Kurven', talent: 'KURVENAS', werte: [2, 3, 4], eigen: { kurve: 1.12 },
    kontur: '#4f0f12', leucht: '#ff3b3b' },
  { id: 'bremse', name: 'Bremse', kurz: 'rutscht weniger', talent: 'KRÄFTIG', werte: [3, 2, 4], eigen: { griff: 1.15 },
    kontur: '#4f2608', leucht: '#ff9a1f' },
  { id: 'funki', name: 'Funki', kurz: 'schnell hinter anderen', talent: 'VERFOLGER', werte: [3, 4, 2], eigen: { sog: 0.04 },
    kontur: '#6b1f45', leucht: '#ff5fb0' },
  { id: 'keks', name: 'Keks', kurz: 'platzt später', talent: 'GEDULDIG', werte: [4, 3, 2], eigen: { lunte: 1.4 },
    kontur: '#0f4527', leucht: '#3fe06a' },
];
if (typeof module !== 'undefined') module.exports = { PFERDE };
