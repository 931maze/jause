# Werkzeug zu Dreierlei

Gehört nicht zur App, nur zum Weiterbauen.

Die App hat gerade drei Looks zum Ausprobieren: Album, Heft und Retro (im Code `kino`, `hell` und `retro`). Aufbau und
Funktionen sind überall gleich, nur `dreierlei/stil.css` unterscheidet sie (je ein Abschnitt, dazu die Farben ganz oben).
Steht der Sieger fest, fliegen die anderen beiden Abschnitte, der Knopf im Kopf und die Auswahl im Zettel „Zum Ausprobieren“
hinaus.

Persönliches: Auf dem Umschlag sagt jeder einmal, wer er ist, das merkt sich nur das Gerät. Was jemand zu einem Abend
schreibt oder kritzelt, liegt als eigener Eintrag in der Sammlung `saetze` (`<Abend>-<Person>`), damit sich drei Handys
nicht in die Quere kommen. Bild und Handschrift stehen bei den Leuten in `app/einstellungen`.

- `pruefen/` – automatische Prüfungen im Browser (Node und Playwright). Jede läuft für sich, zum Beispiel `node pruefen/eintragen.js`:
  - `eintragen.js`: neuer Treff mit Fotos, bearbeiten, löschen, rückgängig
  - `knoepfe.js`: alle übrigen Knöpfe, Look, Rückblick, Filter, Entwurf
  - `ablage.js`, `speichern.js`: gemeinsame Ablage mit Fehlern, Verzögerung, zweitem Gerät und alten Einstellungen
  - `wechsel.js`: Seitenwechsel, Look-Wechsel und Rückblick in Echtzeit
  - `gerichte.js`: vom Gericht zum Emoji und zu den Zutaten
  - `persoenlich.js`: Umschlag, Sätze, Kritzeln mit Maus und Finger, zwei Handys zugleich, Bild und Handschrift, alte und fremde Daten
  - `haerte.js`: sehr lange Wörter und Namen auf fünf Bildschirmbreiten in allen Looks, dazu die Größe aller Knöpfe
  - `kontrast.js`: Lesbarkeit in allen Looks, auch dort, wo Schrift auf einem Foto liegt
  - `seiten.js`: Bildschirmfotos, `node pruefen/seiten.js <Ordner> 390 844 kino treffs,abend-nr4,fotos voll`
- `machen/` – so sind die Schriftdateien (`schriften.py`), Karton und Leinen (`papier.py`) und das App-Symbol (`zeichen.js`) entstanden.
- `alt/` – die beiden verworfenen Fassungen, die App braucht nichts davon: im Ordner selbst die erste mit dem Tischtuch,
  unter `streifen/` die zweite mit den drei Bildstreifen.

Die Beispiel-Abende sind erfunden, auch die Sätze und Kritzeleien. Die Beispielfotos kommen aus dem Bildverzeichnis Open Images und sind dort als CC BY 2.0
eingetragen. Titel, Namen und Adressen stehen unter `NACHWEIS` in `dreierlei/daten.js`.
