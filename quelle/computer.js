// Computerpferde: laden in der Kurve, zünden am Ausgang. koennen 0..1 bestimmt, wie genau.
// patzer 0..1 macht sie menschlich: sie trödeln vor dem Laden, lassen zu früh los, achten nicht auf die Kurven und halten ab und zu zu lange
// Drei Stufen zur Wahl auf der Starttafel. tempo: so schnell laufen Computerpferde im Verhältnis. Gemessen mit node proben/gegner.cjs
const STAERKEN = [{ wort: 'LEICHT', patzer: 1, tempo: 0.92 }, { wort: 'MITTEL', patzer: 0.6, tempo: 1 }, { wort: 'SCHWER', patzer: 0, tempo: 1 }];
function computer(koennen, zufall, patzer = 0) {
  let ziel = 0.9, zuLang = false, troedeln = 0;
  const neu = () => { ziel = 0.9 - patzer * 0.55 * zufall(); zuLang = zufall() < patzer * 0.07; troedeln = patzer * 1.5 * zufall(); };
  let an = false, warte = 0.3 + zufall() * 0.5, plan = null;
  const traege = () => 0.06 + (1 - koennen) * 0.42 * zufall();
  const frei = (r, s) => { for (let x = 0; x < 260; x += 8) if (Math.abs(r.strecke.kr(s + x)) > 0.013) return x; return 260; };
  return (r, p, dt) => {
    if (p.torkel > 0 || p.ziel !== null) { an = false; warte = 0.3; plan = null; return false; }
    if (warte > 0) { warte -= dt; if (warte <= 0 && plan !== null) { an = plan; plan = null; } return an; }
    if (plan !== null) return an;
    const kurve = Math.abs(r.strecke.kr(p.s + 5)) > 0.013, f = frei(r, p.s + 6);
    if (!an) { if (kurve || f > 210 || (f > 90 && zufall() < 0.004) || zufall() < patzer * 0.03) { neu(); plan = true; warte = traege() + troedeln; } }
    else if (zuLang) return an;
    else if ((p.laden > ziel && (f > 60 || patzer > 0 && ziel < 0.8)) || (p.laden > 0.45 && !kurve && f > 50 && f < 170) || p.laden > 1 + 0.12 * koennen) { plan = false; warte = traege() * 0.7; }
    return an;
  };
}
if (typeof module !== 'undefined') module.exports = { computer, STAERKEN };
