// Installation als App: nur über den Link im Browser, nicht bei der heruntergeladenen Datei. Der Browser meldet selbst, wann er installieren kann, dann erscheint der Knopf unter der Starttafel
const APP = { frage: null, los: false };
if (location.protocol.startsWith('http')) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'app.webmanifest'; document.head.append(l);
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); APP.frage = e; }); addEventListener('appinstalled', () => { APP.frage = null; });
  if (navigator.serviceWorker) { const alt = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => { }); navigator.serviceWorker.addEventListener('controllerchange', () => { if (alt && INTRO.phase === 'bereit') location.reload(); }); } // neue Fassung gleich zeigen, aber nie mitten im Spiel
}
const APP_Y = () => START_Y() + 184, APP_B = () => textBreite(sag('ALS APP INSTALLIEREN'), 2) + 54;
function appMalen(mx) {
  const y = APP_Y(), b = APP_B(), l = mx - (b >> 1); balken(l, y - 16, b, 34, 6, FARBE.holzK); balken(l + 2, y - 14, b - 4, 28, 5, FARBE.gold); text(sag('ALS APP INSTALLIEREN'), mx + 12, y, FARBE.dunkel);
  kasten(l + 18, y - 9, 3, 9, FARBE.dunkel); for (let i = 0; i < 6; i++) kasten(l + 14 + i, y - 2 + i, 11 - 2 * i, 1, FARBE.dunkel); kasten(l + 12, y + 6, 15, 2, FARBE.dunkel); // Pfeil nach unten auf eine Linie
}
function appFragen() { // läuft beim Loslassen des Fingers, sonst lehnt der Browser ab. Erst das Vollbild verlassen, damit die Frage zu sehen ist
  const f = APP.frage; APP.los = false; APP.frage = null; if (!f) return; const frage = () => Promise.resolve(f.prompt()).catch(() => { }); document.fullscreenElement ? document.exitFullscreen().then(frage, frage) : frage();
}
