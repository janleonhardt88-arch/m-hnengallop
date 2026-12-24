"""Musik für Mähnen-Galopp: ein Thema, neun Stücke, alle laufen nahtlos im Kreis.
python musik/lied.py [wiese herbst acht schnee kirsche strand wueste ruhe fest]   Schreibt musik/<name>.mp3 und musik/masse.json. Braucht lokal installierte Instrumente, siehe satz.py.
"""
from satz import *

def wiese():
    """Bluegrass-Galopp: Geigen vorn, Gitarre und gezupfte Bässe treiben, Flöten antworten."""
    S = Stueck('Wiesengalopp', 152, [('a1', 'A', .7), ('a2', 'A', .85), ('b', 'B', .8), ('c', 'C', 1.)], rng=3); alle = ('a1', 'a2', 'b', 'c')
    a1, a2, b, c = S.thema('a1', .9), S.fiedel(S.thema('a2', .95)), S.thema('b', .85), S.thema('c', 1.)
    S.add('gitarre', gitarre(S, ['B---D-d-B---D-du', 'B---D-d-B--uD-du'], v=.78), -23, .3, dict(room=-14))
    ba = sum([S.bass(t, ['1---5---1---5---', '1---5---1-1-5-L-'], v=.95, zeichen='p') for t in alle], [])
    S.add('bass', eq(bbc(S, 'cb', ba), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -21, 0, dict(room=-18)); S.add('celli', bbc(S, 'vc', lage(ba, 12)), -25, .05, dict(room=-16))
    S.add('geige', bbc(S, 'v1', kurz(a1+a2+c)+b, level=1.), -18, -.22, dict(studio=-13)); S.add('geige2', bbc(S, 'v2', kurz(S.unter(a2)+S.unter(c))+lage(b, -12), seed_=2), -22, .22, dict(studio=-13))
    S.add('floete', bbc(S, 'fl', lage(S.thema('a2', .7), 12)+lage(b, 12), seed_=3), -23, .3, dict(hall=-15)); S.add('pikkolo', bbc(S, 'pc', kurz(lage(c, 12)), seed_=4), -27, .35, dict(hall=-14))
    S.add('klarinette', bbc(S, 'cl', S.begleitung('b', 'x---x---x---x---', 64, 3, .55)+S.begleitung('a2', '..x...x...x...x.', 66, 3, .6, zeichen="'"), seed_=5), -27, -.35, dict(hall=-16))
    S.add('horn', bbc(S, 'hn', S.thema('b', .7, text=GEGEN)+S.begleitung('c', 'X-------x-------', 60, 3, .7), seed_=6), -24, -.1, dict(hall=-12))
    S.add('galopp', bbc(S, 'va', S.begleitung('c', 'x.ooX.oox.ooX.oo', 62, 3, .8, zeichen="'")+S.begleitung('b', 'x.oox.oox.oox.oo', 60, 2, .5, zeichen="'"), 1, seed_=7), -25, .15, dict(studio=-14))
    T = []
    for t in alle:
        voll = t != 'a1'; T += [('kick', 36, t, ['X.......X.......', 'X.......X.....x.'] if voll else 'X.......X.......', .85), ('snare', 38, t, ['g.ggX.ggg.ggX.gg']*7+['g.ggX.ggo.xxXxXX'], .72 if voll else .5), ('shaker', 82, t, 'o.g.x.g.o.g.x.g.', .7)]
        if voll: T += [('tamb', 54, t, '....x.......x...', .7), ('becken', 49, t, 'X...............', .7, range(1))]
        if t in ('b', 'c'): T += [('huf', 76, t, 'X...x...X...x...', .6), ('huf', 77, t, '..xo..xo..xo..xo', .5)]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-22, 0), snare=(-23, .04), shaker=(-32, .4), tamb=(-30, -.35), becken=(-28, -.2), huf=(-29, .2))[k]; S.add(k, x, l, q, dict(room=-16))
    return S, dict(target=-16., tilt='pop')

def herbst():
    """Jagdgalopp im Dreierschwung: Hörner, Klarinetten und Fagotte."""
    S = Stueck('Herbstjagd', 138, [('a1', 'A', .75), ('b', 'B', .8), ('a2', 'A', .9), ('c', 'C', 1.)], up=3, rng=7, eight=1/6); alle = ('a1', 'b', 'a2', 'c')
    ohne16 = re.sub(r'(\S+):\.25 (\S+):\.25', r'\1:.5', THEMA['C'])      # im Dreierschwung laufen nur Achtel
    ruf = 'D4:.5! D4:.5 G4:1 D4:.5! D4:.5 G4:1 | .:4 | D4:.5! G4:.5 B4:1 A4:.5! G4:.5 F#4:1 | .:4 | D4:.5! D4:.5 G4:1 D4:.5! D4:.5 G4:1 | .:4 | E4:.5! E4:.5 G4:1 F#4:.5! F#4:.5 A4:1 | G4:2! .:2'
    a1, a2, b, c = S.thema('a1', .9), S.thema('a2', .95), S.thema('b', .85), S.thema('c', .95, text=ohne16)
    S.add('gitarre', gitarre(S, ['B-D-B-Du'], capo=3, v=.72), -25, -.35, dict(room=-14))
    ba = sum([S.bass(t, ['1-5-1-5-', '1-1-5-L-'], v=.95, zeichen='p') for t in alle], [])
    S.add('bass', eq(bbc(S, 'cb', ba), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -21, 0, dict(room=-18)); S.add('fagott', bbc(S, 'bn', art(lage(ba, 12), "'"), 1, seed_=2), -24, .15, dict(hall=-16))
    S.add('horn', bbc(S, 'hn', lage(kurz(a1), -12)+S.thema('b', .7, text=GEGEN)+lage(a2, -12)+S.thema('c', .9, text=ruf), seed_=3, level=1.), -20, -.15, dict(hall=-11))
    S.add('klarinette', bbc(S, 'cl', kurz(a1)+S.unter(b)+kurz(S.unter(a2))+kurz(c), seed_=4), -20.5, .2, dict(hall=-14)); S.add('oboe', bbc(S, 'ob', b+kurz(a2)+kurz(S.unter(c)), seed_=5), -22, .35, dict(hall=-14))
    S.add('floete', bbc(S, 'fl', b+kurz(lage(a2, 12)), seed_=6), -23, .1, dict(hall=-13))
    S.add('streicher', bbc(S, 'v2', S.begleitung('a2', 'x.oxx.ox', 63, 3, .7, zeichen="'")+S.begleitung('c', 'x.oxx.ox', 63, 3, .7, zeichen="'")+S.begleitung('b', 'x.o.x.o.', 63, 3, .7, zeichen="'"), 1, seed_=7), -25, -.25, dict(studio=-13))
    S.add('celli', bbc(S, 'vc', S.thema('b', .8, text=GEGEN)+S.begleitung('c', 'X---x---', 55, 2, .7), seed_=8), -24, .1, dict(hall=-14))
    T = []
    for t in alle:
        voll = t in ('a2', 'c'); T += [('kick', 36, t, 'X...X...', .8), ('snare', 38 if voll else 37, t, ['..Xo..Xo']*7+['..XxXxXX'], .7), ('tamb', 54, t, 'x.oxx.ox', .6 if voll else .4)]
        T += [('tom', 41, t, 'X..xX..x', .6), ('becken', 49, t, 'X.......', .65, range(1))] if voll else [('huf', 76, t, 'X..xX..x', .6), ('huf', 77, t, '..x...x.', .5)]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-22, 0), snare=(-25, .04), tamb=(-31, -.35), tom=(-27, .2), becken=(-28, .2), huf=(-28, .25))[k]; S.add(k, x, l, q, dict(room=-15))
    return S, dict(target=-16., tilt='pop')

def acht():
    """Zirkuspolka: Tuba und Posaunen im Wechsel, Trompeten und Pikkolo, Xylofon in der Mitte."""
    S = Stueck('Zirkus-Acht', 160, [('a1', 'A', .8), ('c', 'C', .85), ('b', 'B', .85), ('a2', 'A', 1.)], up=-2, rng=11); alle = ('a1', 'c', 'b', 'a2')
    a1, a2, b, c = S.thema('a1', .9), S.thema('a2', 1.), S.thema('b', .85), S.thema('c', .95)
    ba = sum([S.bass(t, ['1---5---1---5---', '1---5---1-1-5-L-'], v=.95, tief=29) for t in alle], []); pah = {t: S.begleitung(t, '..x...x...x...x.', 58, 3, .75, zeichen="'") for t in alle}
    S.add('tuba', bbc(S, 'tuba', art(ba, "'"), 1, level=1.), -20, 0, dict(hall=-15)); S.add('bass', bbc(S, 'cb', art(ba, 'p'), seed_=2), -23, .05, dict(room=-16))
    S.add('posaune', bbc(S, 'tb', pah['a1']+pah['a2'], 1, seed_=3), -24, .25, dict(hall=-14)); S.add('horn', bbc(S, 'hn', pah['c']+S.thema('b', .8, text=GEGEN), seed_=4), -23.5, -.2, dict(hall=-13))
    S.add('trompete', bbc(S, 'tp', kurz(a1)+kurz(a2), seed_=5, level=.95), -19, -.12, dict(hall=-12)); S.add('klarinette', bbc(S, 'cl', kurz(S.unter(a1)+S.unter(a2)+S.unter(c))+b, seed_=6), -21.5, .3, dict(hall=-14))
    S.add('pikkolo', bbc(S, 'pc', kurz(lage(S.fiedel(a2), 12))+lage(b, 12), seed_=7), -24, .15, dict(hall=-13)); S.add('floete', bbc(S, 'fl', kurz(c)+kurz(lage(a1, 12)), seed_=8), -23, -.3, dict(hall=-14))
    S.add('xylofon', bbc(S, 'tu', c+a2, 2, seed_=9), -22, .2, dict(hall=-14)); S.add('streicher', bbc(S, 'v2', S.begleitung('b', '..x...x...x...x.', 65, 3, .7, zeichen='p')+S.begleitung('a2', '..x...x...x...x.', 65, 3, .8, zeichen="'"), 1, seed_=10), -26, -.3, dict(studio=-13))
    T = []
    for t in alle:
        T += [('kick', 36, t, 'X...o...X...o...', .8), ('snare', 38, t, ['..x...x...x...x.', '..x...x...x.ggx.', '..x...x...x...x.', '..x...x...xxXxxx'] if t != 'b' else ['..x...x...x...x.', '..x...x...x.ggx.', '..x...x...x...x.', '..x...x...xxXxxx']+['..x...x...x...x.']*3+['1122334455555555'], .62)]
        T += [('becken', 49, t, 'X...............', .75, range(1)), ('hut', 42, t, '..x...x...x...x.', .5)]
        if t == 'c': T += [('huf', 76, t, 'X...X...X...X...', .6), ('huf', 77, t, '..xo..xo..xo..xo', .55), ('glocke', 56, t, '........x...x...', .4, (3, 7))]
        if t in ('b', 'a2'): T += [('tamb', 54, t, '..o...x...o...x.', .6)]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-22, 0), snare=(-23, .04), hut=(-32, .35), becken=(-27, -.2), huf=(-27, -.25), glocke=(-32, .3), tamb=(-31, -.35))[k]; S.add(k, x, l, q, dict(room=-14))
    return S, dict(target=-16., tilt='pop')

def schnee():
    """Schlittenfahrt: Schellen, Glockenspiel, Celesta, gezupfte Streicher und warme Hörner."""
    S = Stueck('Schlittengalopp', 146, [('a1', 'A', .7), ('a2', 'A', .85), ('b', 'B', .85), ('c', 'C', .95)], up=-5, rng=13); alle = ('a1', 'a2', 'b', 'c')
    a1, a2, b, c = [S.thema(t, v, up=12) for t, v in zip(alle, (.85, .9, .85, .9))]
    S.add('glocken', bbc(S, 'tu', a1+a2+c, 3), -23, .2, dict(hall=-11)); S.add('celesta', bbc(S, 'ce', a1+S.unter(a2)+S.unter(c)+S.begleitung('b', 'x.x.x.x.x.x.x.x.', 79, 1, .5), 1, seed_=2), -23, -.25, dict(hall=-11))
    S.add('floete', bbc(S, 'fl', kurz(a2)+b, seed_=3), -20, .1, dict(hall=-12)); S.add('klarinette', bbc(S, 'cl', kurz(S.unter(a2))+S.unter(b), seed_=4), -23, -.2, dict(hall=-13))
    S.add('geige', bbc(S, 'v1', art(a1, 'p')+kurz(c)+b, seed_=5), -21, -.25, dict(hall=-13))
    zup = sum([S.begleitung(t, '..x...x...x...x.', 64, 3, .75, zeichen='p') for t in ('a1', 'a2')], [])+S.begleitung('b', 'x---x---x---x---', 62, 3, .5)+S.begleitung('c', 'x.oox.oox.oox.oo', 64, 2, .7, zeichen="'"); S.add('bratsche', bbc(S, 'va', zup, seed_=6), -24, .25, dict(hall=-14))
    ba = {t: S.bass(t, ['1---5---1---5---', '1---5---1---L---'], v=.9, zeichen='p') for t in alle}; voll = sum(ba.values(), [])
    S.add('bass', eq(bbc(S, 'cb', voll, seed_=7), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -21.5, 0, dict(room=-16)); S.add('celli', bbc(S, 'vc', lage(ba['a1']+ba['a2']+ba['c'], 12)+S.thema('b', .8, text=GEGEN), seed_=8), -24, .1, dict(hall=-14))
    S.add('horn', bbc(S, 'hn', S.thema('b', .75, text=GEGEN, up=12)+S.begleitung('c', 'X-------x-------', 60, 3, .7)+S.begleitung('a2', 'x---------------', 57, 3, .45), seed_=9), -23, -.1, dict(hall=-11))
    S.add('gitarre', gitarre(S, ['B---D-d-B---D-du'], capo=7, v=.65), -27, .35, dict(room=-14)); S.add('fagott', bbc(S, 'bn', art(lage(ba['a2']+ba['b']+ba['c'], 12), "'"), 1, seed_=10), -27, -.15, dict(hall=-15))
    T = []
    for t in alle:
        T += [('schellen', 83, t, 'X.o.x.o.X.o.x.o.', .8), ('huf', 76, t, 'X...x...X...x...', .5), ('huf', 77, t, '..x...x...x...x.', .4), ('kick', 36, t, 'x.......x.......', .6)]
        if t != 'a1': T += [('snare', 37 if t == 'a2' else 38, t, ['....x..g....x...']*7+['....x..g..x.xxxx'], .5), ('triangel', 81, t, 'x...............', .55, range(0, 8, 2))]
        if t in ('b', 'c'): T += [('becken', 49, t, 'X...............', .55, range(1))]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-24, 0), snare=(-27, .04), schellen=(-28, .3), huf=(-30, -.25), triangel=(-33, -.4), becken=(-30, -.2))[k]; S.add(k, x, l, q, dict(room=-14, hall=-20))
    return S, dict(target=-16., tilt='pop')

def ruhe():
    """Im Stall: gezupfte Gitarre, Klarinette und Flöte, langsamer Hufschritt."""
    S = Stueck('Stall am Morgen', 100, [('a', 'A', .6), ('b', 'B', .7)], rng=17); a, b = S.thema('a', .7), S.thema('b', .7)
    S.add('gitarre', gitarre(S, v=.72, zupf=['T 3 2 3', 'T 2 1 2']), -20, -.2, dict(studio=-13))
    S.add('klarinette', bbc(S, 'cl', a+lage(S.unter(b), -12), level=.8), -19.5, .15, dict(hall=-11)); S.add('floete', bbc(S, 'fl', b+[n for n in S.unter(a) if n.beat//4 >= 4], seed_=2, level=.8), -21, .3, dict(hall=-10))
    ba = [S.bass('a', '1-------5-------', v=.8, zeichen='p'), S.bass('b', ['1-------5-------', '1-------5---L---'], v=.85, zeichen='p')]
    S.add('bass', bbc(S, 'cb', ba[0]+ba[1], seed_=3), -23, 0, dict(room=-15)); S.add('celli', bbc(S, 'vc', S.thema('b', .6, text=GEGEN)+lage(ba[0], 12), seed_=4), -25, .1, dict(hall=-12))
    S.add('streicher', bbc(S, 'v2', S.begleitung('b', 'x---------------', 64, 3, .4)+S.begleitung('a', '....x.......x...', 64, 2, .5, zeichen='p'), seed_=5), -28, -.3, dict(hall=-11)); S.add('harfe', bbc(S, 'ce', S.begleitung('b', 'x...x...x...x...', 72, 1, .5), 0, seed_=6), -28, .35, dict(hall=-11))
    T = sum([[('huf', 76, t, 'x.......x.......', .4), ('huf', 77, t, '....x.......x...', .35), ('shaker', 82, t, 'o...x...o...x.g.', .5)] for t in 'ab'], [])
    for k, x in trommeln(S, T).items(): l, q = dict(huf=(-33, .2), shaker=(-35, -.3))[k]; S.add(k, x, l, q, dict(room=-12))
    return S, dict(target=-18., tilt='soft')

def fest():
    """Siegerehrung: das Thema als Festmarsch mit vollem Blech."""
    S = Stueck('Goldene Möhre', 126, [('a', 'A', 1.), ('b', 'B', .85)], up=3, rng=19); a, b = S.thema('a', 1.), S.thema('b', .85)
    ba = S.bass('a', ['1---5---1---5---', '1---5---1-1-5-L-'], v=1.)+S.bass('b', '1---5---1---5---', v=.9)
    S.add('trompete', bbc(S, 'tp', a+S.unter(a)+[n for n in S.unter(b) if n.beat//4 >= 12], level=.95), -18.5, -.15, dict(hall=-11)); S.add('horn', bbc(S, 'hn', lage(a, -12)+S.thema('b', .8, text=GEGEN), seed_=2), -21, .15, dict(hall=-11))
    S.add('posaune', bbc(S, 'tb', S.begleitung('a', 'X.x.x.x.X.x.x.x.', 58, 3, .8, zeichen="'")+S.begleitung('b', 'x-------x-------', 57, 3, .6), seed_=3), -23, .3, dict(hall=-12)); S.add('tuba', bbc(S, 'tuba', art(ba, "'"), 1, seed_=4), -21, 0, dict(hall=-14)); S.add('bass', bbc(S, 'cb', ba, 1, seed_=5), -24, .1, dict(hall=-14))
    S.add('geige', bbc(S, 'v1', kurz(lage(a, 12), .3)+b, seed_=6), -20.5, -.3, dict(hall=-12)); S.add('floete', bbc(S, 'fl', b+kurz(lage(a, 12), .3), seed_=7), -22.5, .2, dict(hall=-12)); S.add('glocken', bbc(S, 'tu', a, 3, seed_=8), -27, .3, dict(hall=-11))
    schlag = [(t, i, q) for t in 'ab' for i in range(8) for q in ((0, 2) if t == 'a' else (0,))]; S.add('pauke', bbc(S, 'ti', [Note(S.at(S[t]+i, q), 57+((STAMM[S.akk(S[t]+i, q)]+S.up-57) % 12), .4, .8 if t == 'a' else .6) for t, i, q in schlag], seed_=9), -25, 0, dict(hall=-12))
    T = [('kick', 36, 'a', 'X.......X.......', .85), ('snare', 38, 'a', ['x.ooX.o.x.ooX.o.', 'x.ooX.o.x.ooXxxx'], .7), ('becken', 49, 'a', 'X...............', .7, range(0, 8, 2)), ('kick', 36, 'b', 'x.......x.......', .7), ('snare', 38, 'b', ['g.g.x.g.g.g.x.g.']*7+['1.1.2.2.33445555'], .6), ('becken', 57, 'b', 'X...............', .6, range(0, 8, 4)), ('tamb', 54, 'a', '....x.......x...', .7)]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-23, 0), snare=(-24, .04), becken=(-26, -.2), tamb=(-31, .35))[k]; S.add(k, x, l, q, dict(room=-14))
    return S, dict(target=-16., tilt='pop')

def kirsche():
    """Blütengalopp: Flöte und Oboe über gezupften Streichern, Celesta tupft dazu."""
    S = Stueck('Blütengalopp', 142, [('a1', 'A', .7), ('b', 'B', .8), ('a2', 'A', .85), ('c', 'C', .95)], up=2, rng=23); alle = ('a1', 'b', 'a2', 'c')
    a1, a2, b, c = S.thema('a1', .85), S.thema('a2', .9), S.thema('b', .85), S.thema('c', .9)
    S.add('floete', bbc(S, 'fl', kurz(lage(a1, 12))+lage(b, 12)+kurz(lage(a2, 12))+S.unter(c)), -20, .15, dict(hall=-12)); S.add('oboe', bbc(S, 'ob', S.unter(b)+kurz(a2), seed_=2), -23, -.25, dict(hall=-13))
    S.add('geige', bbc(S, 'v1', art(a1, 'p')+b+art(S.unter(a2), 'p')+kurz(c), seed_=3, level=.95), -20, -.2, dict(studio=-13)); S.add('celesta', bbc(S, 'ce', S.begleitung('a1', 'x.x.x.x.x.x.x.x.', 79, 1, .5)+lage(a2, 12)+S.begleitung('c', 'x.x.x.x.x.x.x.x.', 81, 1, .55), 1, seed_=4), -25, .3, dict(hall=-11))
    zup = sum([S.begleitung(t, '..x...x...x...x.', 65, 3, .75, zeichen='p') for t in ('a1', 'a2')], [])+S.begleitung('b', 'x---x---x---x---', 63, 3, .5)+S.begleitung('c', 'x.oox.oox.oox.oo', 64, 2, .7, zeichen="'"); S.add('bratsche', bbc(S, 'va', zup, seed_=5), -23, .2, dict(studio=-13))
    ba = {t: S.bass(t, ['1---5---1---5---', '1---5---1---L---'], v=.9, zeichen='p') for t in alle}; voll = sum(ba.values(), [])
    S.add('bass', eq(bbc(S, 'cb', voll, seed_=6), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -21, 0, dict(room=-16)); S.add('celli', bbc(S, 'vc', lage(ba['a1']+ba['a2']+ba['c'], 12)+S.thema('b', .75, text=GEGEN), seed_=7), -24, .1, dict(hall=-14))
    S.add('gitarre', gitarre(S, ['B---D-d-B---D-du'], capo=2, v=.66), -25, -.35, dict(room=-14)); S.add('horn', bbc(S, 'hn', S.thema('b', .6, text=GEGEN)+S.begleitung('c', 'X-------x-------', 60, 3, .6), seed_=8), -25, -.1, dict(hall=-11)); S.add('klarinette', bbc(S, 'cl', kurz(S.unter(a1))+kurz(lage(S.unter(c), -12)), seed_=9), -25, .3, dict(hall=-14))
    T = []
    for t in alle:
        T += [('kick', 36, t, 'x.......x.......', .7), ('huf', 76, t, 'X...x...X...x...', .5), ('huf', 77, t, '..xo..xo..xo..xo', .42), ('shaker', 82, t, 'o.g.x.g.o.g.x.g.', .6)]
        if t != 'a1': T += [('snare', 37 if t == 'b' else 38, t, ['....x..g....x.g.']*7+['....x..g..x.xxxx'], .5), ('triangel', 81, t, 'x...............', .5, range(0, 8, 2)), ('becken', 49, t, 'X...............', .5, range(1))]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-24, 0), snare=(-27, .04), huf=(-29, -.25), shaker=(-33, .4), triangel=(-33, -.4), becken=(-31, -.2))[k]; S.add(k, x, l, q, dict(room=-14))
    return S, dict(target=-16., tilt='pop')

def strand():
    """Strandparty: Xylofon und Gitarre im Calypso-Schwung, Bläser antworten."""
    S = Stueck('Strandgalopp', 148, [('a1', 'A', .75), ('c', 'C', .85), ('b', 'B', .85), ('a2', 'A', 1.)], up=5, rng=29); alle = ('a1', 'c', 'b', 'a2')
    a1, a2, b, c = S.thema('a1', .9), S.thema('a2', .95), S.thema('b', .85), S.thema('c', .9)
    S.add('xylofon', bbc(S, 'tu', a1+S.unter(c)+a2, 2), -20, .15, dict(room=-13)); S.add('gitarre', gitarre(S, ['B--D-uD-.uD-B-Du', 'B--D-uD-.uD-B-D-'], capo=5, v=.76), -21.5, -.3, dict(room=-14))
    ba = sum([S.bass(t, ['1-----5-..5-1---', '1-----5-..1-5-L-'], v=.95, zeichen='p') for t in alle], [])
    S.add('bass', eq(bbc(S, 'cb', ba, seed_=2), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -20.5, 0, dict(room=-18)); S.add('fagott', bbc(S, 'bn', art(lage(ba, 12), "'"), 1, seed_=3), -27, .1, dict(room=-15))
    S.add('floete', bbc(S, 'fl', kurz(c)+b+kurz(lage(a2, 12)), seed_=4), -20.5, .3, dict(hall=-14)); S.add('klarinette', bbc(S, 'cl', S.unter(b)+kurz(S.unter(a2)), seed_=5), -23, -.2, dict(hall=-14))
    S.add('trompete', bbc(S, 'tp', S.begleitung('c', '......x.x.....x.', 67, 3, .6, zeichen="'")+S.begleitung('a2', '......x.x.....x.', 69, 3, .65, zeichen="'")+kurz([n for n in b if n.beat//4 >= S['b']+4]), seed_=6), -23, -.12, dict(hall=-13)); S.add('horn', bbc(S, 'hn', S.thema('b', .7, text=GEGEN, up=-12), seed_=7), -25, .15, dict(hall=-12))
    S.add('streicher', bbc(S, 'v2', S.begleitung('b', 'x..x..x.x..x..x.', 65, 3, .6, zeichen='p')+S.begleitung('a1', '......x.......x.', 65, 3, .6, zeichen='p'), seed_=8), -26, .35, dict(studio=-13))
    T = []
    for t in alle:
        T += [('kick', 36, t, 'X..x....X..x....', .8), ('rim', 37, t, 'x..x..x...x.x...', .6), ('shaker', 82, t, 'o.x.o.x.o.x.o.x.', .7), ('holz', 76, t, 'x.......x.......', .4), ('holz', 77, t, '...x..x....x..x.', .45)]
        if t != 'a1': T += [('snare', 38, t, ['....x.......x..g']*7+['....x...x.x.xxxx'], .5), ('glocke', 56, t, 'x...x...x...x...', .35), ('becken', 49, t, 'X...............', .6, range(1))]
        if t in ('b', 'a2'): T += [('tamb', 54, t, '..x...x...x...x.', .5), ('tom', 45, t, '..............xx', .5, (1, 3, 5))]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-22, 0), rim=(-27, .1), snare=(-26, .04), shaker=(-31, .4), holz=(-29, -.3), glocke=(-34, .3), becken=(-29, -.2), tamb=(-32, -.35), tom=(-28, .2))[k]; S.add(k, x, l, q, dict(room=-15))
    return S, dict(target=-16., tilt='pop')

def wueste():
    """Canyon-Ritt: Trompete und Geige, Schlagzeug wie ein Güterzug, Gitarre im Wechselbass."""
    S = Stueck('Canyon-Ritt', 156, [('a1', 'A', .75), ('b', 'B', .85), ('c', 'C', .9), ('a2', 'A', 1.)], up=-3, rng=31); alle = ('a1', 'b', 'c', 'a2')
    a1, a2, b, c = S.thema('a1', .9), S.thema('a2', 1.), S.thema('b', .9), S.thema('c', .95)
    S.add('gitarre', gitarre(S, ['B---D-duB---D-du', 'B---D-duB--uDudu'], capo=9, v=.78), -22, .3, dict(room=-14))
    ba = sum([S.bass(t, ['1---5---1---5---', '1---5---1-1-5-L-'], v=.95, zeichen='p') for t in alle], [])
    S.add('bass', eq(bbc(S, 'cb', ba), ('pk', 90, .8, 2), ('pk', 900, .8, 3)), -20.5, 0, dict(room=-18)); S.add('celli', bbc(S, 'vc', S.begleitung('b', 'x.xxx.xxx.xxx.xx', 55, 2, .55, zeichen="'")+S.begleitung('a2', 'x.xxx.xxx.xxx.xx', 55, 2, .6, zeichen="'"), 1, seed_=2), -25, .1, dict(studio=-14))
    S.add('trompete', bbc(S, 'tp', kurz(a1)+b+kurz(a2), seed_=3, level=.95), -19, -.1, dict(hall=-10)); S.add('trompete2', bbc(S, 'tp', S.unter(b)+kurz(S.unter(a2)), seed_=4), -23, .2, dict(hall=-10))
    S.add('geige', bbc(S, 'v1', kurz(S.fiedel(c))+S.fiedel(a2)+lage(b, 12), seed_=5), -20.5, -.3, dict(studio=-13)); S.add('horn', bbc(S, 'hn', S.thema('b', .85, text=GEGEN)+S.begleitung('c', 'X-------x-------', 59, 3, .7)+S.begleitung('a1', 'x---------------', 57, 3, .5), seed_=6), -23, .1, dict(hall=-10))
    S.add('pikkolo', bbc(S, 'pc', kurz(lage(c, 12)), seed_=7), -27, .35, dict(hall=-12)); S.add('xylofon', bbc(S, 'tu', S.unter(c)+a1, 2, seed_=8), -26, .25, dict(room=-14))
    T = []
    for t in alle:
        T += [('kick', 36, t, 'X...x...X...x...', .8), ('snare', 38, t, ['ggxgggxgggxgggxg']*7+['ggxgggxgggxgxXxX'], .62 if t != 'a1' else .48), ('huf', 76, t, 'X...X...X...X...', .5), ('huf', 77, t, '..xo..xo..xo..xo', .5), ('tamb', 54, t, '....x.......x...', .6)]
        if t != 'a1': T += [('becken', 49, t, 'X...............', .7, range(1))]
        if t in ('c', 'a2'): T += [('tom', 41, t, 'X.......X.....x.', .55)]
    for k, x in trommeln(S, T).items(): l, q = dict(kick=(-22, 0), snare=(-24, .04), huf=(-28, .25), tamb=(-31, -.35), becken=(-28, -.2), tom=(-27, .15))[k]; S.add(k, x, l, q, dict(room=-14))
    return S, dict(target=-16., tilt='pop')

STUECKE = ['wiese', 'herbst', 'acht', 'schnee', 'kirsche', 'strand', 'wueste', 'ruhe', 'fest']
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); arg = sys.argv[1:]
    if arg and arg[0] == '-eins': S, m = globals()[arg[1]](); fertig(arg[1], S, **m); sys.exit()
    offen = arg or STUECKE[:]; lauf = []; versuch = {}
    while offen or lauf:
        while offen and len(lauf) < 2: k = offen.pop(0); lauf.append((k, subprocess.Popen([sys.executable, __file__, '-eins', k], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding='utf8', errors='replace', env={**os.environ, 'PYTHONIOENCODING': 'utf8', 'OMP_NUM_THREADS': '2', 'OPENBLAS_NUM_THREADS': '2'})))
        for k, q in lauf[:]:
            try: out, _ = q.communicate(timeout=1)
            except subprocess.TimeoutExpired: continue
            lauf.remove((k, q))
            if q.returncode and versuch.get(k, 0) < 4: versuch[k] = versuch.get(k, 0)+1; offen.append(k); print(k, 'neuer Versuch', out[-600:], flush=True); continue      # das Orchester-Plug-in fällt manchmal aus, Fertiges liegt im Zwischenspeicher
            print(f'== {k} {"ok" if not q.returncode else "FEHLER"}\n{out[-2500:]}', flush=True)
    f = hier/'masse.json'; d = json.loads(f.read_text(encoding='utf8')) if f.exists() else {}
    for n in STUECKE:
        if (q := hier/f'.{n}.json').exists(): d[n] = json.loads(q.read_text(encoding='utf8')); q.unlink()
    f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf8')
