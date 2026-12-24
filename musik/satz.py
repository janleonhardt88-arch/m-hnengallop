"""Satztechnik für Mähnen-Galopp: Thema, Harmonie, Begleitmuster, Schlagzeug, Gitarre und der nahtlose Kreis.
Instrumente: BBC Symphony Orchestra Discover, Virtuosity Drums (sfizz), Ample Guitar M Lite. Der Klangkern (echt.py) ist nicht Teil dieses Projekts, sein Ordner steht in musik/studio-pfad.txt.
"""
import sys, json, os, subprocess, time
from pathlib import Path
sys.dont_write_bytecode = True
hier = Path(__file__).parent; STUDIO = (hier.parent/(hier/'studio-pfad.txt').read_text(encoding='utf8').strip()).resolve(); sys.path.insert(0, str(STUDIO))
from echt import *
SECTION.update(bn='Woodwinds_Bassoons_a3', pc='Woodwinds_Piccolo', tuba='Brass_Tuba', ti='Percussion_Percussion')
RANGE.update(bn=(34, 74), pc=(74, 105), tuba=(28, 60), ti=(57, 72)); EARLY.update(bn=.03, pc=.03, tuba=.02, ti=0)
RAND = .3                                                         # Sekunden Überhang vor und nach dem Kreis, darin liegen die Sprungmarken

# So viele ms nach der Note setzt eine Gruppe hörbar ein, gemessen an Einzelnoten: lang, kurz, gezupft. Bei Galopptempo zählt das.
SPAET = dict(v1=(43, 28, 0), v2=(26, 15, 3), va=(17, 32, 9), vc=(45, 22, 24), cb=(60, 54, 35), tp=(49, 15), tb=(51, 26), hn=(60, 6), fl=(50, 3), ob=(26, 24), cl=(32, 0), bn=(40, 0), pc=(4, 0), tuba=(35, 23))
_bbc = bbc
def bbc(S, sec, noten, art=0, **k):
    w = SPAET.get(sec, (0, 0, 0)); out = []
    for n in noten: v = w[2 if 'p' in n.a else 1 if "'" in n.a or art == 1 else 0]/1000; out.append(n.but(t=n.t-v, d=n.d+(v if n.a.count("'") == 0 else 0)*.5))
    return _bbc(S, sec, out, art, **k)

# Thema, notiert in G. Zeichen: ' kurz, ! betont, . Pause
A = """G4:.5! B4:.5 D5:.5 B4:.5 E5:.5! D5:.5 B4:1 | A4:.5! C5:.5 E5:.5 C5:.5 D5:1! B4:1 | G4:.5! B4:.5 D5:.5 G5:.5 F#5:.5! E5:.5 D5:1 | C5:.5! E5:.5 D5:.5 B4:.5 A4:1.5! .:.5
G4:.5! B4:.5 D5:.5 B4:.5 E5:.5! D5:.5 B4:1 | C5:.5! E5:.5 G5:.5 E5:.5 D5:1! B4:1 | A4:.5! B4:.5 C5:.5 D5:.5 E5:.5! F#5:.5 G5:1 | D5:.5! B4:.5 A4:.5 F#4:.5 G4:1.5! .:.5"""
B = """E5:1.5! F#5:.5 G5:1 E5:1 | C5:.5 D5:.5 E5:1! G5:1.5 .:.5 | D5:1.5! E5:.5 D5:1 B4:1 | A4:2! .:.5 D5:.5 E5:.5 F#5:.5
G5:1.5! F#5:.5 E5:1 B4:1 | C5:1! E5:1 G5:1 A5:1 | B5:1! A5:.5 G5:.5 F#5:1 A5:1 | D5:1! F#5:1 A5:1.5 .:.5"""
C = """B4:.5! D5:.25 B4:.25 D5:.5 G5:.5 B5:.5! G5:.5 D5:1 | C5:.5! F5:.25 C5:.25 F5:.5 A5:.5 C6:.5! A5:.5 F5:1 | E5:.5! G5:.25 E5:.25 G5:.5 C6:.5 B5:.5! A5:.5 G5:1 | D5:.5! B4:.5 G4:.5 B4:.5 A4:1.5! .:.5
B4:.5! D5:.25 B4:.25 D5:.5 G5:.5 B5:.5! G5:.5 D5:1 | C5:.5! F5:.25 C5:.25 F5:.5 A5:.5 C6:.5! A5:.5 F5:1 | E5:.5! G5:.5 C6:.5 G5:.5 F#5:.5! A5:.5 D6:.5 A5:.5 | G5:1! .:.5 G5:.5 F#5:.5 E5:.5 D5:.5 C5:.5"""
THEMA = dict(A=A, B=B, C=C)
GEGEN = "G3:2 F#3:2 | E3:2 G3:2 | B3:2 A3:1 G3:1 | F#3:2 A3:2 | B3:2 G3:2 | E3:1 G3:1 C4:2 | D4:2 C4:2 | A3:1 C4:1 F#3:1.5 .:.5"
HARMONIE = dict(A='G G|Am G|G D|C D|G G|C G|Am D|D G', B='Em Em|C C|G G|D D|Em Em|C C|G D|D D7', C='G G|F F|C C|G D|G G|F F|C D|G D')
GRIFF = dict(G='320033', Am='x02210', D='xx0232', D7='xx0212', C='x32010', Em='022000', F='133211')
TON = dict(G=(7, 11, 2), Am=(9, 0, 4), D=(2, 6, 9), D7=(2, 6, 9, 0), C=(0, 4, 7), Em=(4, 7, 11), F=(5, 9, 0))
STAMM = dict(G=7, Am=9, D=2, D7=2, C=0, Em=4, F=5)
LEITER_G = {7, 9, 11, 0, 2, 4, 6}

class Stueck(Song):
    """up: Halbtöne über G. teile: Liste (Name, Thema A, B oder C, Energie), je acht Takte."""
    def __init__(s, titel, bpm, teile, up=0, **k):
        super().__init__(titel, bpm, [(n, 8, e, 1.) for n, _, e in teile], drift=0., **k); s.up = up
        s.lead = .6; s.end = s.grid[-1]+s.lead; s.n = int((s.end+4.5)*sr); s.seconds = s.n/sr
        s.harm = [c for _, t, _ in teile for takt in HARMONIE[t].split('|') for c in takt.split()]; s.teile = teile
    def akk(s, takt, schlag=0.): return s.harm[int(takt*2+schlag//2) % len(s.harm)]
    def thema(s, teil, v=.8, up=0, text=None, **k): return s.line(s[teil], re.sub(r'(\S+):([\d.]+)!', r'\1!:\2', text or THEMA[{n: t for n, t, _ in s.teile}[teil]]).replace('\n', ' | '), v, up=up+s.up, **k)
    def lage(s, takt, schlag, mitte, n=3):
        pc = [(q+s.up) % 12 for q in TON[s.akk(takt, schlag)]]
        return sorted(sorted((m for m in range(int(mitte)-12, int(mitte)+13) if m % 12 in pc), key=lambda m: (abs(m-mitte), m))[:n])
    def begleitung(s, teil, muster, mitte, n=3, v=.6, gap=.9, zeichen=''):
        """Akkorde nah an einer mittleren Lage (klingende MIDI-Note)."""
        out = []
        for i in range(8):
            b = s[teil]+i
            for sch, c, ln in s.grid_(muster[i % len(muster)] if isinstance(muster, list) else muster):
                t = s.at(b, sch); e = sch+ln; t1 = s.at(b+int(e//4), e % 4, 0)
                for m in s.lage(b, sch, mitte, n): out.append(Note(t, m, max(.06, (t1-t)*gap), v*{'X': 1.1, 'x': .85, 'o': .6}[c]*(.75+.3*s.en(b)), zeichen, b*4+sch))
        return out
    def bass(s, teil, muster, tief=28, v=.8, zeichen='', gap=.85):
        """1 Grundton, 5 Quinte, 3 Terz, 8 Oktave, L Leitton zum nächsten Akkord."""
        out = []
        for i in range(8):
            b = s[teil]+i; q = muster[i % len(muster)] if isinstance(muster, list) else muster; st = 4/len(q)
            for j, c in enumerate(q):
                if c in '.-': continue
                ln = 1
                while j+ln < len(q) and q[j+ln] == '-': ln += 1
                sch = j*st; a = s.akk(b, sch); g = (STAMM[a]+s.up) % 12; r = g+12*int(np.ceil((tief-g)/12))
                if c == 'L': g2 = (STAMM[s.akk(b, sch+2)]+s.up) % 12; m = min((g2+12*w-1 for w in range(1, 6)), key=lambda w: abs(w-r))
                else: m = r+{'1': 0, '5': 7 if r+7 < tief+14 else -5, '3': 3 if a in ('Am', 'Em') else 4, '8': 12}[c]
                t = s.at(b, sch); e = sch+ln*st; out.append(Note(t, m, max(.08, (s.at(b+int(e//4), e % 4, 0)-t)*gap), v*(1.05 if sch % 2 == 0 else .9)*(.75+.3*s.en(b)), zeichen, b*4+sch))
        return out
    def unter(s, noten, abstand=3):
        """Zweite Stimme unter der Melodie: Akkordton auf dem Schlag, sonst Terz in der Tonart."""
        out = []; leiter = {(q+s.up) % 12 for q in LEITER_G}
        for n in noten:
            pc = {(q+s.up) % 12 for q in TON[s.akk(int(n.beat//4), n.beat % 4)]}; wahl = pc if n.beat % 1 == 0 else leiter
            out.append(n.but(m=next(q for q in range(n.m-abstand, n.m-13, -1) if q % 12 in wahl), v=n.v*.9))
        return out
    def fiedel(s, noten):
        """Bluegrass-Strich: die meisten unbetonten Achtel teilen sich in zwei Sechzehntel."""
        out = []; r = np.random.default_rng(5); d = 60/s.bpm*.25
        for n in noten:
            if n.beat % 1 == .5 and n.d < 60/s.bpm*.6 and r.random() < .8: out += [n.but(d=d*.9), n.but(t=n.t+d, d=d*.9, v=n.v*.72, a='')]
            else: out.append(n)
        return out
def lage(noten, um): return [n.but(m=n.m+um) for n in noten]
def kurz(noten, grenze=.33): return [n.but(a=n.a+"'") if n.d < grenze else n for n in noten]
def art(noten, z): return [n.but(a=z) for n in noten]

def trommeln(S, spuren):
    """spuren: (Gruppe, Taste, Teil, Muster oder Liste je Takt, Stärke[, Takte])."""
    g = {}; r = np.random.default_rng(S.rng_seed*31)
    for grp, taste, wo, muster, v, *rest in spuren:
        for i in rest[0] if rest else range(8):
            m = muster[i % len(muster)] if isinstance(muster, list) else muster; st = 4/len(m); b = S[wo]+i
            for j, c in enumerate(m):
                if c in '.-': continue
                a = {'X': 1., 'x': .8, 'o': .58, 'g': .34, '1': .3, '2': .45, '3': .6, '4': .75, '5': .95}[c]*v*(.8+.25*S.en(b))
                g.setdefault(grp, []).append((S.at(b, j*st)+r.normal(0, .0025), taste, a*r.uniform(.92, 1.06)))
    jobs = []; vor = {82: .085, 54: .05}                          # Shaker und Tamburin schwellen erst an
    for grp, hs in g.items():
        noten = [(round(float(max(.01, t-vor.get(k, 0))), 5), k, int(np.clip(6+v*114, 1, 127)), .1) for t, k, v in sorted(hs)]
        for mic, cc in MIC.items(): jobs.append(dict(name=f'{grp}-{mic}', host='drums', notes=noten, seconds=S.seconds, cc={**cc, 71: 45}))
    y = {n: fit(x, S.n) for n, x in play(jobs, 3).items()}
    return {grp: y[f'{grp}-close']+y[f'{grp}-over']*.8+y[f'{grp}-room']*.4 for grp in g}
def gitarre(S, muster=None, capo=0, v=.7, zupf=None):
    for i in range(5):                                            # das Gitarren-Plug-in bleibt manchmal stumm, dann neu einspielen (minimal andere Stärke, damit der Zwischenspeicher nicht greift)
        x = gitarre_(S, muster, capo, v+i*.004, zupf)
        if np.abs(x).max() > .01: return x
    raise SystemExit('Gitarre bleibt stumm')
def gitarre_(S, muster, capo, v, zupf):
    """Offene Griffe mit Kapodaster, je Takthälfte der passende Akkord. zupf: Reihenfolgen mit T für die tiefste Saite."""
    st = Strings(S, 'steel', ' '.join(name(key(q)+capo) for q in TUNE['std'].split()), seed_=21, wander=3., tight=2.)
    for b in range(S.bars):
        for h in (0, 1):
            gr = GRIFF[S.akk(b, h*2)]
            if zupf: st.pick(b, gr, '. . . . '*h+zupf[(b+h) % len(zupf)].replace('T', str(6-next(i for i, c in enumerate(gr) if c != 'x'))), v)
            else: m = muster[b % len(muster)]; k = len(m)//2; st.strum(b, gr, '.'*(k*h)+m[k*h:k*h+k]+'.'*(k*(1-h)), v, let=False)
    for i in range(6):                                            # eine Saite klingt, bis sie wieder gebraucht wird
        q = sorted((e for e in st.ev if e[1] == i), key=lambda e: e[0]); nach = [e[0] for e in q[1:]]+[S.end+1]
        st.ev = [e for e in st.ev if e[1] != i]+[(e[0], i, e[2], min(e[3], 2.4, max(.05, n-e[0]-.01)), e[4], '' if e[5] == '=' else e[5]) for e, n in zip(q, nach)]
    return comp(real_guitar(st), -16, 2.5, .008, .1)

def kreis(S, y):
    """Vorlauf und Ausklang in den Kreis falten."""
    a, b = int(round(S.lead*sr)), int(round(S.end*sr)); x = y[:, a:b].copy(); L = b-a; x[:, L-a:] += y[:, :a]; t = y[:, b:]; x[:, :t.shape[1]] += t; return x
def fertig(kurzname, S, **m):
    t = time.time(); x = kreis(S, S.mix()); L = x.shape[1]; v = 4*sr; r = int(RAND*sr); mp3 = hier/f'{kurzname}.mp3'
    y = master(S, np.concatenate([x[:, -v:], x, x[:, :v]], 1), loop=True, **m); z = y[:, v-r:v+L+r]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', '-map_metadata', '-1', str(mp3)], input=z.T.astype('<f4').tobytes(), check=True)
    q = read(mp3); a = int(RAND/2*sr); fl = z[:, r:r+L]; teil = lambda b0, k: fl[:, int(S.grid[b0*4]*sr):int(S.grid[(b0+k)*4]*sr)]
    log = dict(titel=S.title, bpm=S.bpm, dauer=round(L/sr, 5), start=RAND/2, kb=round(mp3.stat().st_size/1024), lufs=round(lufs(fl), 1), spitze=round(float(db(truepeak(q).max())), 2), teile={n: round(lufs(teil(b0, k)), 1) for n, b0, k in S.form},
               naht=seam(q[:, a+L-4800:a+L], q[:, a:a+4800]), balance=balance(S.stems), eq=S.log.get('eq'), limiter=S.log.get('limiter'), mischzeit=round(time.time()-t))
    (hier/f'.{kurzname}.json').write_text(json.dumps(log, ensure_ascii=False, default=float), encoding='utf8'); print(json.dumps(log, ensure_ascii=False, default=float), flush=True)
