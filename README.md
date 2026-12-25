# Critter Gallop · Tier-Galopp

A small animal-racing party game for the whole family. Up to four players share one tablet, one button each.

**Play:** https://janleonhardt88-arch.github.io/m-hnengallop/

**Install as an app:** open the link in Chrome on an Android tablet and tap INSTALL AS APP below the start board, or use the Chrome menu, "Add to home screen", "Install". After that it starts from its icon in full screen and works offline.

Or download `Maehnen-Galopp.html` and open it in Chrome. It is one single file: no internet, no account, no ads, no tracking.

## How to play

1. Tap a plus in a corner of the screen to take a seat. Tap to pick one of ten animals (two ponies, cat, puppy, octopus, llama, parrot, bunny, fox, penguin), hold when you are ready. Missing players can be replaced by computer racers (easy, normal, hard).
2. Give your two carrots to speed, charge or boost. Then guess who will win.
3. Race: **hold** to charge up, **let go** for a boost. Power charges faster in bends, but a boost works best on a straight. Hold too long and your racer stumbles in a cloud of confetti.
4. Win coins for your place and for a correct guess. Most coins at the end win the cup.

Seven tracks, ten animals, German and English (button on the first screen). On a laptop, use the mouse or the keys 1 to 4. Add `#spiel` to the address to skip the intro.

## Auf Deutsch

Ein kleines Tierrennen für die ganze Familie. Bis zu vier Leute spielen gemeinsam an einem Tablet, jeder mit einer Taste. Zehn Tiere stehen zur Wahl (zwei Ponys, Katze, Hund, Oktopus, Lama, Papagei, Hase, Fuchs und Pinguin). **Halten** lädt Kraft, **Loslassen** gibt Schub. In Kurven lädt sie schneller, auf der Geraden trägt der Schub am weitesten. Wer zu lange hält, torkelt in einer Konfettiwolke. Spielen: Link oben öffnen, oder `Maehnen-Galopp.html` herunterladen und in Chrome öffnen.

**Als App installieren:** Link in Chrome auf dem Tablet öffnen, dann unter der Starttafel auf ALS APP INSTALLIEREN tippen. Oder im Chrome-Menü „Zum Startbildschirm hinzufügen“ und „Installieren“. Danach startet das Spiel über sein Symbol im Vollbild, auch ohne Internet.

## Build

`node bau.cjs` builds the single file from `quelle/` (game code), `grafik/` (packed pictures), `musik/` and `intro/`. No packages needed.

The probes in `proben/` play the game silently in Chrome and need Playwright, for example `node proben/finger.cjs`. The drawing scripts in `grafik/` and the music scripts in `musik/` are included for reading. The picture sheets and the instruments they use are not part of this repository, so the finished `.bin` and `.mp3` files are included instead.

Code, pictures, music and intro were made with the help of AI tools.
