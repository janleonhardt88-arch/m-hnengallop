"""Misst die Musik ohne Anhören: python musik/pruefen.py [wiese ...]
Einsatz: Median und Streuung in ms je Stimme gegen die Noten. Tonhöhe: Anteil der Melodienoten, deren Grundton oder Oberton in der Mischung klar heraussteht."""
import lied, satz
from satz import *
def einsatz(x, ts):
    m = np.abs(x).max(0); h = 48; e = np.sqrt(np.convolve(m[:len(m)//h*h].reshape(-1, h).max(1)**2, np.ones(3)/3, 'same')); d = []; ts = sorted(set(round(t, 2) for t in ts)); top = np.quantile(e, .99)
    for i, t in enumerate(ts):
        if (i and t-ts[i-1] < .16): continue
        a = int((t-.12)*1000); q = e[max(0, a):a+320]
        if len(q) < 320 or q.max() < .05*top: continue
        lo = q[:40].min(); d.append(int(np.argmax(q > lo+.5*(q.max()-lo)))-120)
    return (round(float(np.median(d))), round(float(np.percentile(d, 85)-np.percentile(d, 15))), len(d)) if d else None
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); merk = {}; alt = lied.bbc
    def bbc2(S, sec, notes, *a, **k): x = alt(S, sec, notes, *a, **k); merk.setdefault(id(S), []).append((sec, notes, x)); return x
    lied.bbc = bbc2
    for n in sys.argv[1:] or lied.STUECKE:
        S, _ = getattr(lied, n)(); y = S.mix().mean(0); print(n, 'Stimme: Median ms, Streuung ms, Noten'); print('  ', {s: einsatz(x, [q.t for q in ns]) for s, ns, x in merk[id(S)]})
        gut = {}; W = 8192; f = np.fft.rfftfreq(32768, 1/sr)
        for t, th, _ in S.teile:
            z = [];
            for q in S.thema(t):
                if q.d < .15: continue
                a = int((q.t+.03)*sr); X = np.abs(np.fft.rfft(y[a:a+W]*np.hanning(W), 32768)); best = -99
                for o in (0, 12, 24):
                    h = 440*2**((q.m+o-69)/12); nah = X[(f > h*.985) & (f < h*1.015)].max(); um = np.median(X[(f > h*.7) & (f < h*1.4)]); best = max(best, 20*np.log10(nah/um))
                z.append(best > 12)
            gut[t] = f'{100*np.mean(z):.0f} %'
        print('   Melodie erkennbar', gut, '\n   Stimmen dB gegen Rest', balance(S.stems), flush=True)
