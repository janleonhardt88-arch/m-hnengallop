// Das Intro: ein Film von zehn Sekunden (intro/Intro.md). Tippen startet ihn mit Ton, nochmal tippen überspringt. Am Ende fällt der Titel ins Bild
const INTRO = { phase: location.hash.includes('spiel') ? 'aus' : 'bereit', seit: 0, uhr: 0, film: document.getElementById('film'), kasten: document.getElementById('intro'), tafel: document.getElementById('titel'), puffer: null, px: null };
INTRO.stift = INTRO.tafel.getContext('2d'); INTRO.kasten.hidden = INTRO.phase === 'aus';
function filmLaden() { const t = document.getElementById('daten-film'), s = atob(t.textContent.trim()), b = new Uint8Array(s.length); t.remove(); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); INTRO.film.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); }
function filmGroesse(b, h, m) { INTRO.tafel.width = b; INTRO.tafel.height = h; INTRO.tafel.style.width = b * m + 'px'; INTRO.tafel.style.height = h * m + 'px'; INTRO.puffer = INTRO.stift.createImageData(b, h); INTRO.px = new Int32Array(INTRO.puffer.data.buffer); }
function introPhase(p) { INTRO.phase = p; INTRO.seit = INTRO.uhr; }
function introStart() { const f = INTRO.film; clearTimeout(INTRO.weg); clearInterval(INTRO.leiser); INTRO.kasten.hidden = false; INTRO.kasten.style.opacity = 1; f.muted = !TON.an; f.volume = 0.75; f.currentTime = 0; introPhase('film'); f.play().catch(introEnde); }
function introEnde() {
  if (INTRO.phase === 'aus') return; introPhase('aus'); INTRO.kasten.style.opacity = 0; const f = INTRO.film, v = f.volume; let n = 10;
  INTRO.leiser = setInterval(() => { f.volume = Math.max(0, v * --n / 10); if (n <= 0) { clearInterval(INTRO.leiser); f.pause(); } }, 50); INTRO.weg = setTimeout(() => { INTRO.kasten.hidden = true; }, 600);
}
function introTipp() { if (INTRO.phase === 'bereit') introStart(); else if (INTRO.uhr - INTRO.seit > 0.7) introEnde(); }
const einschlag = (t, h) => t < 0 ? null : t < 0.32 ? (1 - (t / 0.32) ** 2) * h : Math.abs(Math.sin((t - 0.32) * 9)) * 26 * Math.exp(-(t - 0.32) * 5); // Buchstabe fällt und federt nach
function introBild(dt) {
  INTRO.uhr += dt; Z.t += dt; const f = INTRO.film; if (INTRO.phase === 'film' && f.currentTime > 8.2) introPhase('titel'); const t = INTRO.uhr - INTRO.seit;
  if (INTRO.phase === 'titel' && f.ended && t > 5.2) { introEnde(); return; }
  const alt = BILD.px, { b, h } = BILD; BILD.px = INTRO.px; BILD.px.fill(0);
  if (INTRO.phase === 'bereit') text(sag('TIPPEN ZUM START'), b >> 1, h - 64 - Math.round(Math.abs(Math.sin(INTRO.uhr * 3)) * 5), FARBE.weiss, { zoom: 4, rand: FARBE.holzK, breit: 3, dick: 2 });
  else if (INTRO.phase === 'titel') logo(b >> 1, (h >> 1) - 56, 8, (i) => einschlag(t - i * 0.07, h * 0.6));
  BILD.px = alt; INTRO.stift.putImageData(INTRO.puffer, 0, 0);
}
