# Mane Gallop · Mähnen-Galopp

A small horse-racing party game for the whole family. Up to four players share one tablet, one button each.

**Play:** https://janleonhardt88-arch.github.io/maehnen-galopp/

Or download `Maehnen-Galopp.html` and open it in Chrome. It is one single file: no internet, no account, no ads, no tracking.

## How to play

1. Tap a plus in a corner of the screen to take a seat. Tap to change your horse, hold when you are ready. Missing players can be replaced by computer horses (easy, normal, hard).
2. Give your two carrots to speed, charge or boost. Then guess who will win.
3. Race: **hold** to charge the mane, **let go** for a boost. The mane charges faster in bends, but a boost works best on a straight. Hold too long and your horse stumbles in a cloud of confetti.
4. Win coins for your place and for a correct guess. Most coins at the end win the cup.

Seven tracks, eight horses, German and English (button on the first screen). On a laptop, use the mouse or the keys 1 to 4. Add `#spiel` to the address to skip the intro.

## Auf Deutsch

Ein kleines Pferderennen für die ganze Familie. Bis zu vier Leute spielen gemeinsam an einem Tablet, jeder mit einer Taste. **Halten** lädt die Mähne, **Loslassen** gibt Schub. In Kurven lädt sie schneller, auf der Geraden trägt der Schub am weitesten. Wer zu lange hält, torkelt. Spielen: Link oben öffnen, oder `Maehnen-Galopp.html` herunterladen und in Chrome öffnen.

## Build

`node bau.cjs` builds the single file from `quelle/` (game code), `grafik/` (packed pictures), `musik/` and `intro/`. No packages needed.

The probes in `proben/` play the game silently in Chrome and need Playwright, for example `node proben/finger.cjs`. The drawing scripts in `grafik/` and the music scripts in `musik/` are included for reading. The picture sheets and the instruments they use are not part of this repository, so the finished `.bin` and `.mp3` files are included instead.

Code, pictures, music and intro were made with the help of AI tools.
