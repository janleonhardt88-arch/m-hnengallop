// Deutsch und Englisch. Im Spiel stehen überall die deutschen Texte, sag() übersetzt erst beim Zeichnen. Neuer Text: hier die englische Zeile ergänzen, node proben/sprache.cjs meldet fehlende
const SPRACHE = { en: false };
const ENGLISCH = {
  'TIER': 'CRITTER', 'GALOPP': 'GALLOP', 'TIPPEN ZUM START': 'TAP TO START',
  'Knödel': 'Dumpling', 'Funki': 'Funky', 'Miezi': 'Whiskers', 'Wuffi': 'Woofy', 'Blubb': 'Bloop', 'Fluff': 'Fluff', 'Koko': 'Coco', 'Hoppel': 'Hopper', 'Rosti': 'Rusty', 'Watschel': 'Waddle',
  'steht schnell auf': 'gets up fast', 'holt andere ein': 'catches up fast', 'erholt sich fix': 'recovers fast', 'flott auf Geraden': 'fast on straights', 'zündet aus Kurven': 'fires out of turns', 'langer Schub': 'long boost', 'platzt später': 'pops later', 'lädt flink auf': 'charges fast', 'rutscht weniger': 'slides less', 'gleitet weit': 'glides far',
  'STEHAUF': 'BOUNCY', 'VERFOLGER': 'CHASER', 'LADEPROFI': 'CHARGER', 'GERADEAUS': 'STRAIGHTS', 'KURVENAS': 'CORNER ACE', 'AUSDAUER': 'STAMINA', 'GEDULDIG': 'PATIENT', 'FLINK': 'NIMBLE', 'KURVENFEST': 'GRIPPY', 'GLEITER': 'GLIDER',
  'Wiesen-Schleife': 'Meadow Loop', 'Herbst-Oval': 'Autumn Oval', 'Brücken-Acht': 'Bridge Eight', 'Schnee-Serpentine': 'Snow Serpentine', 'Kirschblüten-Park': 'Blossom Park', 'Strand-Bucht': 'Beach Bay', 'Wüsten-Canyon': 'Desert Canyon',
  'TEMPO': 'SPEED', 'AUFLADEN': 'CHARGE', 'SCHUB': 'BOOST', 'ANTIPPEN': 'TAP HERE', 'MÖHREN': 'CARROTS',
  'ALLE': 'ALL', ' RUNDEN': ' LAPS', '4 RENNEN, GEMISCHTE STRECKEN': '4 RACES, MIXED TRACKS', 'LEICHT': 'EASY', 'MITTEL': 'NORMAL', 'SCHWER': 'HARD', 'COMPUTERTIERE': 'COMPUTER RACERS',
  'TIPP AUF DEIN PLUS!': 'TAP YOUR PLUS!', 'WER SPIELT NOCH MIT?': 'WHO ELSE IS PLAYING?', 'ALLE FERTIG? DANN LOS!': "ALL READY? LET'S GO!", 'DIESES GERÄT ERKENNT NUR ': 'MAX. TOUCHES ON THIS DEVICE: ', ' FINGER': '',
  'FERTIG!': 'READY!', 'TIPPEN = WECHSELN': 'TAP = CHANGE', 'HALTEN = FERTIG': 'HOLD = READY', 'HALTEN = NOCHMAL': 'HOLD = AGAIN', 'HALTEN = WEITER': 'HOLD = NEXT',
  'TIPP: ': 'PICK: ', 'TIPP': 'PICK', 'TIPP +1': 'PICK +1', 'PLATZ +': 'PLACE +', 'NÄCHSTES MAL!': 'NEXT TIME!',
  'HALTEN: KRAFT LÄDT': 'HOLD: POWER CHARGES', 'BEIM HAKEN LOSLASSEN': 'LET GO AT THE TICK', 'HALTEN!': 'HOLD!', 'LOSLASSEN!': 'LET GO!', 'SUPER!': 'SUPER!', 'LÄNGER!': 'LONGER!', 'ZU LANG!': 'TOO LONG!', 'ZU FRÜH!': 'TOO EARLY!', 'ZU SPÄT!': 'TOO LATE!',
  'LOS!': 'GO!', 'LETZTE RUNDE!': 'LAST LAP!', 'RENNEN ': 'RACE ', ' VON ': ' OF ', ' GEWINNT!': ' WINS!', ' HOLT DEN POKAL!': ' WINS THE CUP!', 'GETEILTER POKAL!': 'SHARED CUP!',
  'ZURÜCK ZU DEN PLÄTZEN?': 'BACK TO THE START?', 'JA': 'YES', 'NEIN': 'NO', 'ALS APP INSTALLIEREN': 'INSTALL AS APP',
  'Tier-Galopp': 'Critter Gallop', 'Bitte das Tablet quer hinlegen.': 'Please turn the tablet sideways.', 'Das Spiel braucht einen aktuellen Browser, am besten Chrome.': 'This game needs an up-to-date browser, ideally Chrome.',
};
const sag = (w) => SPRACHE.en ? ENGLISCH[w] ?? w : w;
function spracheSetzen(en, merken) {
  SPRACHE.en = en; document.documentElement.lang = en ? 'en' : 'de'; document.title = sag('Tier-Galopp'); document.getElementById('drehen').textContent = sag('Bitte das Tablet quer hinlegen.');
  if (merken) try { localStorage.setItem('maehnen-galopp-sprache', en ? 'en' : 'de'); } catch { }
}
try { if (localStorage.getItem('maehnen-galopp-sprache') === 'en') spracheSetzen(true); } catch { }
