// Bildfläche, Finger und Takt
const leinwand = document.getElementById('bild'), stift = leinwand.getContext('2d', { alpha: false });
let puffer = null, ansicht = null, letzte = 0, rest = 0, last = 0, halb = false, takt = 0; // last: mittlere Zeichenzeit in ms
function groesse() { // ganzzahlige Pixel, wenn mindestens 800 x 480 Bildpunkte passen. Sonst gebrochen vergrößert statt winzig
  const dpr = window.devicePixelRatio || 1, W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr), quer = W >= H; document.getElementById('drehen').hidden = quer; if (!quer || !W || !LAND.px) return;
  const q = Math.min(W / 800, H / 480), g = Math.floor(q), s = g >= 1 && g / q >= 0.8 ? g : q, b = Math.min(LAND.b, Math.ceil(W / s)), h = Math.min(LAND.h, Math.ceil(H / s)), m = s / dpr;
  leinwand.style.width = b * m + 'px'; leinwand.style.height = h * m + 'px'; ansicht = { s: m }; if (b === BILD.b && h === BILD.h && Z.L) return;
  Object.assign(BILD, { b, h, ox: (b - 480 * M) >> 1, oy: (h - 270 * MY) >> 1 }); Z.L = landschaftZuschneiden();
  leinwand.width = b; leinwand.height = h; puffer = stift.createImageData(b, h); BILD.px = new Int32Array(puffer.data.buffer); filmGroesse(b, h, m);
  ECKE.r = Math.max(80, Math.min(108, 104 + (h - 534 >> 1))); ECKE.k = Math.round(ECKE.r * 0.36); const m_ = Math.round(ECKE.r * 0.41); KACHELN.clear();
  Z.sitze.forEach((s, i) => { const re = i % 2, ob = i > 1; Object.assign(s, { dreh: ob ? 2 : 0, ex: re ? b - 1 : 0, ey: ob ? 0 : h - 1, sx: re ? -1 : 1, sy: ob ? 1 : -1 }); s.x = s.ex + s.sx * m_; s.y = s.ey + s.sy * m_; }); // unten links, unten rechts, oben links, oben rechts
}
function bild(jetzt) {
  requestAnimationFrame(bild); if (!puffer || document.hidden) { letzte = jetzt; return; }
  const dt = Math.min(0.1, Math.max(0, jetzt - letzte) / 1000); letzte = jetzt;
  if (Z.film) { Z.film = false; introStart(); } if (INTRO.phase !== 'aus') { introBild(dt); return; }
  rest = Math.min(0.1, rest + dt);
  while (rest >= TAKT) { rest -= TAKT; if (!Z.frage) fortschreiten(TAKT); }
  if (halb && ++takt % 2) return; const t0 = performance.now(); // schwache Geräte zeichnen ruhig jedes zweite Bild, die Regeln laufen gleich weiter
  zeichnen(); const rennt = Z.modus === 'rennen'; musik(rennt ? (Z.rennen.los ? STRECKENLIED[LAND.nr] : null) : Z.modus === 'ehrung' || Z.modus === 'pokal' ? 'fest' : 'ruhe', rennt && Z.runde === Z.rennen.runden, LAND.nr);
  stift.putImageData(puffer, Z.ruckel > 0 ? Math.round(Math.sin(Z.t * 90) * Math.min(2, Z.ruckel * 1.6)) : 0, 0);
  last += (performance.now() - t0 - last) * 0.03; if (last > 13) halb = true; else if (last < 8) halb = false;
}
function vollbild(immer) { // immer: beim Tippen zum Start auf jedem Gerät, danach holt jeder Finger das Vollbild zurück, die Maus nicht. Bildschirm bleibt an
  const e = document.documentElement, los = e.requestFullscreen || e.webkitRequestFullscreen;
  if (immer && los && !document.fullscreenElement && !document.webkitFullscreenElement) try { Promise.resolve(los.call(e, { navigationUI: 'hide' })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { }); } catch { }
  if (navigator.wakeLock && !Z.wach) { Z.wach = true; navigator.wakeLock.request('screen').then(w => w.addEventListener('release', () => { Z.wach = false; }), () => { Z.wach = false; }); }
}
const stelle = (e) => { const b = leinwand.getBoundingClientRect(); return [(e.clientX - b.left) / ansicht.s, (e.clientY - b.top) / ansicht.s]; };
addEventListener('pointerdown', (e) => { e.preventDefault(); if (ansicht && INTRO.phase === 'aus') runter(e.pointerId, ...stelle(e)); }, { passive: false });
addEventListener('pointerup', (e) => { if (APP.los) { hoch(e.pointerId); appFragen(); return; } vollbild(e.pointerType !== 'mouse' || INTRO.phase === 'bereit'); if (ansicht && INTRO.phase !== 'aus') { tonStart(); introTipp(); } else hoch(e.pointerId); }); addEventListener('pointercancel', (e) => hoch(e.pointerId));
for (const n of ['contextmenu', 'touchstart', 'touchmove', 'gesturestart', 'selectstart']) addEventListener(n, (e) => e.preventDefault(), { passive: false });
addEventListener('keydown', (e) => { if (INTRO.phase !== 'aus') { if (ansicht && !e.repeat && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || (e.key >= '1' && e.key <= '4'))) { vollbild(INTRO.phase === 'bereit' && e.key !== 'Escape'); tonStart(); introTipp(); } return; } const i = '1234'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && !e.repeat && !Z.frage) { tonStart(); finger.set('t' + i, Z.sitze[i]); druck(Z.sitze[i]); } });
addEventListener('keyup', (e) => { const i = '1234'.indexOf(e.key); if (e.key.length === 1 && i >= 0) hoch('t' + i); });
addEventListener('blur', alleLos); addEventListener('resize', groesse);
document.addEventListener('visibilitychange', () => { alleLos(); if (INTRO.phase === 'film' || INTRO.phase === 'titel') { if (document.hidden) INTRO.film.pause(); else if (!INTRO.film.ended) INTRO.film.play().catch(introEnde); } if (TON.ctx) document.hidden ? TON.ctx.suspend() : TON.ctx.resume(); });
try { if (localStorage.getItem('maehnen-galopp-ton') === '0') TON.an = false; } catch { }
bilderLaden().then(() => { tafelnBauen(); aufstellen(); groesse(); filmLaden(); requestAnimationFrame(bild); }).catch((e) => { const d = document.getElementById('drehen'); d.textContent = sag('Das Spiel braucht einen aktuellen Browser, am besten Chrome.'); d.hidden = false; console.error(e); });
