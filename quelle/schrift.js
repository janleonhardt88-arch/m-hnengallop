// Eigene Pixelschrift, 5 x 7, Großbuchstaben. Punkte der Umlaute liegen zwei Zeilen darüber.
const GLYPHEN = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', C: '.####|#....|#....|#....|#....|#....|.####', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '####|#...|#...|###.|#...|#...|####', F: '####|#...|#...|###.|#...|#...|#...', G: '.####|#....|#....|#..##|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '###|.#.|.#.|.#.|.#.|.#.|###', J: '..##|...#|...#|...#|...#|#..#|.##.', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#...|#...|#...|#...|#...|#...|####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|##..#|#.#.#|#..##|#..##|#...#', O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#', S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|.#.#.|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.##.|#..#|#..#|#..#|#..#|#..#|.##.', 1: '.#.|##.|.#.|.#.|.#.|.#.|###', 2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.', 4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.', 6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|..#..|.#...|.#...', 8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|....#|.###.',
  '.': '.|.|.|.|.|.|#', ',': '..|..|..|..|..|.#|#.', '!': '#|#|#|#|#|.|#', '?': '.###.|#...#|....#|...#.|..#..|.....|..#..', ':': '.|.|#|.|.|#|.', '-': '...|...|...|###|...|...|...', '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
  '/': '....#|....#|...#.|..#..|.#...|#....|#....', ' ': '..|..|..|..|..|..|..', '>': '#...|##..|###.|####|###.|##..|#...', '=': '...|...|###|...|###|...|...', "'": '#|#|.|.|.|.|.',
};
const UML = { 'Ä': 'A', 'Ö': 'O', 'Ü': 'U' }, GLYPH = {};
for (const z in GLYPHEN) GLYPH[z] = GLYPHEN[z].split('|');
const luft = (zoom) => zoom < 3 ? zoom : zoom - 1, zeichenBreite = (z, zoom) => (GLYPH[UML[z] || z] || GLYPH['?'])[0].length * zoom + luft(zoom);
function textBreite(t, zoom = 1) { let b = 0; for (const z of t.toUpperCase()) b += zeichenBreite(z, zoom); return b - luft(zoom); }
// Vergrößern mit geglätteten Schrägen: verdoppeln (Scale2x) oder verdreifachen (Scale3x) statt grober Klötze
function groesserMal(B, n, eckig = false) { // eckig: volle Ecken bleiben stehen, sonst sieht ein D aus wie ein O
  const h = B.length, b = B[0].length, g = (x, y) => y >= 0 && x >= 0 && y < h && x < b ? B[y][x] : 0, R = Array.from({ length: h * n }, () => new Uint8Array(b * n));
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const P = g(x, y), A = g(x, y - 1), C = g(x + 1, y), D = g(x - 1, y), E = g(x, y + 1), s = (i, j, v) => { R[y * n + j][x * n + i] = v; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s(i, j, P); const m = n - 1;
    if (eckig && P && ((A === P || E === P) && (D === P || C === P))) continue;
    if (D === A && D !== E && A !== C) s(0, 0, A); if (A === C && A !== D && C !== E) s(m, 0, C); if (E === D && E !== C && D !== A) s(0, m, D); if (C === E && C !== A && E !== D) s(m, m, E);
  }
  return R;
}
const GROSS = new Map(), STUFEN = { 1: [], 2: [2], 3: [3], 4: [2, 2], 6: [2, 3], 8: [2, 2, 2] };
function glyphe(z, zoom) { // Punkte eines Zeichens, Zeile 0 ist die Oberkante der Großbuchstaben
  const k = z + zoom; if (GROSS.has(k)) return GROSS.get(k); const g = GLYPH[UML[z] || z] || GLYPH['?'], b = g[0].length; let B = [new Uint8Array(b), new Uint8Array(b), new Uint8Array(b), ...g.map(r => Uint8Array.from(r, c => c === '#' ? 1 : 0))]; if (UML[z]) B[1][1] = B[1][3] = 1;
  for (const n of STUFEN[zoom] || []) B = groesserMal(B, n, zoom < 6); const L = []; B.forEach((r, j) => r.forEach((v, i) => { if (v) L.push([i, j - 3 * zoom]); })); GROSS.set(k, L); return L;
}
function textPunkte(t, zoom, setz) { let x = 0; for (const z of t.toUpperCase()) { for (const [i, j] of glyphe(z, zoom)) setz(x + i, j); x += zeichenBreite(z, zoom); } }
if (typeof module !== 'undefined') module.exports = { textBreite, textPunkte };
