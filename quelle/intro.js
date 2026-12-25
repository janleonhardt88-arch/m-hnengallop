// Das Intro: erst das animierte JaJa-Games-Logo, dann der 8-Sekunden-Film. Tippen startet mit Ton, nochmal tippen überspringt. Am Ende fällt der Titel ins Bild.
const INTRO = { phase: location.hash.includes('spiel') ? 'aus' : 'bereit', seit: 0, uhr: 0, film: document.getElementById('film'), kasten: document.getElementById('intro'), tafel: document.getElementById('titel'), jaja: document.getElementById('jaja'), jajaBild: document.getElementById('jaja-bild'), puffer: null, px: null };
INTRO.stift = INTRO.tafel.getContext('2d'); INTRO.jStift = INTRO.jaja.getContext('2d'); INTRO.kasten.hidden = INTRO.phase === 'aus';
// Die 12 Teile des JaJa-Games-Logos: Lage im Bogen, Lage im Schriftzug, Größe
const JAJA_ZELLEN = [
  [2, 2, 81, 15, 116, 110], [354, 2, 21, 20, 113, 103], [697, 2, 37, 20, 32, 32], [797, 2, 219, 34, 58, 77], [2, 336, 281, 50, 58, 58],
  [180, 336, 339, 30, 60, 75], [364, 336, 401, 49, 57, 59], [539, 336, 479, 29, 78, 84], [777, 336, 562, 47, 61, 66], [2, 592, 628, 46, 90, 66],
  [276, 592, 723, 47, 61, 66], [463, 592, 788, 46, 52, 67],
], JAJA_DAUER = 2.15;
function filmLaden() { const t = document.getElementById('daten-film'), s = atob(t.textContent.trim()), b = new Uint8Array(s.length); t.remove(); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); INTRO.film.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); }
function filmGroesse(b, h, m) {
  INTRO.tafel.width = b; INTRO.tafel.height = h; INTRO.tafel.style.width = b * m + 'px'; INTRO.tafel.style.height = h * m + 'px'; INTRO.puffer = INTRO.stift.createImageData(b, h); INTRO.px = new Int32Array(INTRO.puffer.data.buffer);
  const dpr = window.devicePixelRatio || 1; INTRO.jaja.width = Math.max(1, Math.round(innerWidth * dpr)); INTRO.jaja.height = Math.max(1, Math.round(innerHeight * dpr));
}
function introPhase(p) { INTRO.phase = p; INTRO.seit = INTRO.uhr; }
function filmStart() {
  const f = INTRO.film; INTRO.jaja.hidden = true; f.muted = !TON.an; f.volume = 0.75; f.currentTime = 0; introPhase('film'); f.play().catch(introEnde);
}
function introStart() {
  const f = INTRO.film; clearTimeout(INTRO.weg); clearInterval(INTRO.leiser); INTRO.kasten.hidden = false; INTRO.kasten.style.opacity = 1;
  INTRO.jaja.hidden = false; INTRO.jTon = 0; introPhase('jaja');
  // Auf Tablets braucht das Video einmal die Nutzer-Geste, damit es nach dem Logo sicher mit Ton anläuft
  f.muted = true; const p = f.play(); if (p && p.then) p.then(() => { if (INTRO.phase === 'jaja') { f.pause(); f.currentTime = 0; } }).catch(() => { });
}
function introEnde() {
  if (INTRO.phase === 'aus') return; introPhase('aus'); INTRO.jaja.hidden = true; INTRO.kasten.style.opacity = 0; const f = INTRO.film, v = f.volume; let n = 10;
  INTRO.leiser = setInterval(() => { f.volume = Math.max(0, v * --n / 10); if (n <= 0) { clearInterval(INTRO.leiser); f.pause(); } }, 50); INTRO.weg = setTimeout(() => { INTRO.kasten.hidden = true; }, 600);
}
function introTipp() {
  if (INTRO.phase === 'bereit') introStart();
  else if (INTRO.phase === 'jaja' && INTRO.uhr - INTRO.seit > 0.5) filmStart();
  else if (INTRO.uhr - INTRO.seit > 0.7) introEnde();
}
const klemm01 = (x) => Math.max(0, Math.min(1, x)), glatt = (a, b, t) => { const u = klemm01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
function jajaMalen(t) {
  const c = INTRO.jStift, W = INTRO.jaja.width, H = INTRO.jaja.height, img = INTRO.jajaBild;
  c.save(); c.clearRect(0, 0, W, H);
  const blende = 1 - glatt(JAJA_DAUER - 0.3, JAJA_DAUER, t);
  c.fillStyle = '#10202B'; c.globalAlpha = blende; c.fillRect(0, 0, W, H);
  if (img && img.complete && img.naturalWidth) {
    const k = Math.min(W * 0.68 / 857, H * 0.24 / 150), ox = W / 2 - 428.5 * k, oy = H / 2 - 75 * k;
    for (let i = 0; i < JAJA_ZELLEN.length; i++) {
      const start = i === 1 ? 0 : i === 0 ? 0.34 : i === 2 ? 0.66 : i < 7 ? 0.44 + 0.055 * (i - 3) : 0.66 + 0.05 * (i - 7), a = t - start;
      if (a < 0) continue;
      const [ax, ay, lx, ly, lw, lh] = JAJA_ZELLEN[i], x = ox + lx * k, y = oy + ly * k, w = lw * k, h = lh * k;
      let px = x + w / 2, py = y + h, turn = 0, sx = 1, sy = 1, dy = 0;
      if (i < 2) {
        const fall = klemm01(a / 0.23); dy = -150 * k * (1 - fall * fall);
        const hit = a - 0.23;
        if (hit > 0) { const ring = Math.exp(-7.5 * hit); dy = -26 * k * Math.abs(Math.sin(9.5 * hit)) * ring * (hit < 0.33 ? 1 : 0.25); sy = 1 - 0.2 * Math.cos(19 * hit) * ring; sx = 2 - sy; }
        else { sy = 1.07; sx = 0.95; }
        if (i === 0) turn = -9 * Math.sin(Math.PI * klemm01((t - 1.12) / 0.34));
      } else if (i === 2) {
        py = y + h / 2; const pop = 1 + 1.9 * Math.exp(-9 * a) * Math.sin(15 * a); sx = sy = klemm01(a * 8) * pop; turn = 180 * Math.exp(-6 * a);
      } else {
        const u = klemm01(a / 0.26), ring = Math.exp(-9 * Math.max(0, a - 0.16));
        dy = (34 * (1 - u) * (1 - u) - 9 * Math.sin(16 * Math.max(0, a - 0.16)) * ring * (a > 0.16 ? 1 : 0)) * k;
        const wave = t - 1.28 - 0.035 * (i - 3); if (wave > 0 && wave < 0.26) dy -= 9 * k * Math.sin(Math.PI * wave / 0.26);
      }
      c.save(); c.globalAlpha = klemm01(a * 9) * blende; c.translate(px, py + dy); c.rotate(turn * Math.PI / 180); c.scale(sx, sy); c.translate(-px, -py);
      c.drawImage(img, ax, ay, lw * 3, lh * 3, x, y, w, h); c.restore();
    }
  }
  c.restore();
}
const einschlag = (t, h) => t < 0 ? null : t < 0.32 ? (1 - (t / 0.32) ** 2) * h : Math.abs(Math.sin((t - 0.32) * 9)) * 26 * Math.exp(-(t - 0.32) * 5); // Buchstabe fällt und federt nach
function introBild(dt) {
  INTRO.uhr += dt; Z.t += dt; const f = INTRO.film, t = INTRO.uhr - INTRO.seit;
  if (INTRO.phase === 'jaja') {
    if (INTRO.jTon === 0 && t >= 0.23) { INTRO.jTon = 1; KLANG.setzen(0); }
    if (INTRO.jTon === 1 && t >= 0.57) { INTRO.jTon = 2; KLANG.setzen(4); }
    if (INTRO.jTon === 2 && t >= 0.72) { INTRO.jTon = 3; KLANG.muenze(0); }
    jajaMalen(t);
    if (t >= JAJA_DAUER) filmStart();
    return;
  }
  if (INTRO.phase === 'film' && f.currentTime > 6.2) introPhase('titel');
  if (INTRO.phase === 'titel' && f.ended && t > 5.2) { introEnde(); return; }
  const alt = BILD.px, { b, h } = BILD; BILD.px = INTRO.px; BILD.px.fill(0);
  if (INTRO.phase === 'bereit') text(sag('TIPPEN ZUM START'), b >> 1, 56 + Math.round(Math.abs(Math.sin(INTRO.uhr * 3)) * 5), FARBE.weiss, { zoom: 4, rand: FARBE.holzK, breit: 3, dick: 2 });
  else if (INTRO.phase === 'titel') logo(b >> 1, 44, 6, (i) => einschlag(t - i * 0.07, h * 0.6));
  BILD.px = alt; INTRO.stift.putImageData(INTRO.puffer, 0, 0);
}
