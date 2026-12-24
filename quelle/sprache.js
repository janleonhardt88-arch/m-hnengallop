// Deutsch und Englisch. Im Spiel stehen überall die deutschen Texte, sag() übersetzt erst beim Zeichnen. Neuer Text: hier die englische Zeile ergänzen, node proben/sprache.cjs meldet fehlende
const SPRACHE = { en: false };
const ENGLISCH = {
  'MÄHNEN': 'MANE', 'GALOPP': 'GALLOP', 'TIPPEN ZUM START': 'TAP TO START',
  'Knödel': 'Dumpling', 'Pinsel': 'Brush', 'Flitzer': 'Dasher', 'Wölkchen': 'Cloudy', 'Zicke': 'Sassy', 'Bremse': 'Anchor', 'Funki': 'Funky', 'Keks': 'Cookie',
  'steht schnell auf': 'gets up fast', 'erholt sich schnell': 'recovers fast', 'schnell auf Geraden': 'fast on straights', 'langer Schub': 'long boost', 'zündet aus Kurven': 'fires out of turns', 'rutscht weniger': 'slides less', 'schnell hinter anderen': 'fast behind others', 'platzt später': 'pops later',
  'STEHAUF': 'BOUNCY', 'LADEPROFI': 'CHARGER', 'GERADEAUS': 'STRAIGHTS', 'AUSDAUER': 'STAMINA', 'KURVENAS': 'CORNER ACE', 'KRÄFTIG': 'STURDY', 'VERFOLGER': 'CHASER', 'GEDULDIG': 'PATIENT',
  'Wiesen-Schleife': 'Meadow Loop', 'Herbst-Oval': 'Autumn Oval', 'Brücken-Acht': 'Bridge Eight', 'Schnee-Serpentine': 'Snow Serpentine', 'Kirschblüten-Park': 'Blossom Park', 'Strand-Bucht': 'Beach Bay', 'Wüsten-Canyon': 'Desert Canyon',
  'TEMPO': 'SPEED', 'AUFLADEN': 'CHARGE', 'SCHUB': 'BOOST', 'ANTIPPEN': 'TAP HERE', 'MÖHREN': 'CARROTS',
  'ALLE': 'ALL', ' RUNDEN': ' LAPS', '4 RENNEN, GEMISCHTE STRECKEN': '4 RACES, MIXED TRACKS', 'LEICHT': 'EASY', 'MITTEL': 'NORMAL', 'SCHWER': 'HARD', 'COMPUTERPFERDE': 'COMPUTER HORSES',
  'TIPP AUF DEIN PLUS!': 'TAP YOUR PLUS!', 'WER SPIELT NOCH MIT?': 'WHO ELSE IS PLAYING?', 'ALLE FERTIG? DANN LOS!': "ALL READY? LET'S GO!", 'DIESES GERÄT ERKENNT NUR ': 'MAX. TOUCHES ON THIS DEVICE: ', ' FINGER': '',
  'FERTIG!': 'READY!', 'TIPPEN = WECHSELN': 'TAP = CHANGE', 'HALTEN = FERTIG': 'HOLD = READY', 'HALTEN = NOCHMAL': 'HOLD = AGAIN', 'HALTEN = WEITER': 'HOLD = NEXT',
  'TIPP: ': 'PICK: ', 'TIPP': 'PICK', 'TIPP +1': 'PICK +1', 'PLATZ +': 'PLACE +', 'NÄCHSTES MAL!': 'NEXT TIME!',
  'HALTEN: MÄHNE LÄDT': 'HOLD: MANE CHARGES', 'BEIM HAKEN LOSLASSEN': 'LET GO AT THE TICK', 'HALTEN!': 'HOLD!', 'LOSLASSEN!': 'LET GO!', 'SUPER!': 'SUPER!', 'LÄNGER!': 'LONGER!', 'ZU LANG!': 'TOO LONG!', 'ZU FRÜH!': 'TOO EARLY!', 'ZU SPÄT!': 'TOO LATE!',
  'LOS!': 'GO!', 'LETZTE RUNDE!': 'LAST LAP!', 'RENNEN ': 'RACE ', ' VON ': ' OF ', ' GEWINNT!': ' WINS!', ' HOLT DEN POKAL!': ' WINS THE CUP!', 'GETEILTER POKAL!': 'SHARED CUP!',
  'ZURÜCK ZU DEN PLÄTZEN?': 'BACK TO THE START?', 'JA': 'YES', 'NEIN': 'NO',
  'Mähnen-Galopp': 'Mane Gallop', 'Bitte das Tablet quer hinlegen.': 'Please turn the tablet sideways.', 'Das Spiel braucht einen aktuellen Browser, am besten Chrome.': 'This game needs an up-to-date browser, ideally Chrome.',
};
const sag = (w) => SPRACHE.en ? ENGLISCH[w] ?? w : w;
function spracheSetzen(en, merken) {
  SPRACHE.en = en; document.documentElement.lang = en ? 'en' : 'de'; document.title = sag('Mähnen-Galopp'); document.getElementById('drehen').textContent = sag('Bitte das Tablet quer hinlegen.');
  if (merken) try { localStorage.setItem('maehnen-galopp-sprache', en ? 'en' : 'de'); } catch { }
}
try { if (localStorage.getItem('maehnen-galopp-sprache') === 'en') spracheSetzen(true); } catch { }
