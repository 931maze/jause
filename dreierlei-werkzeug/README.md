# Werkzeug zu Dreierlei

Gehört nicht zur App, nur zum Weiterbauen.

Die App hat gerade drei Looks zum Ausprobieren: Kino, Hell und Retro. Aufbau und Funktionen sind überall gleich, nur
`dreierlei/stil.css` unterscheidet sie (je ein Abschnitt, dazu die Farben ganz oben). Steht der Sieger fest, fliegen die
anderen beiden Abschnitte, der Knopf im Kopf und die Auswahl im Zettel „Zum Ausprobieren“ hinaus.

- `pruefen/` – automatische Prüfungen im Browser (Node und Playwright). Jede läuft für sich, zum Beispiel `node pruefen/eintragen.js`:
  - `eintragen.js`: neuer Treff mit Fotos, bearbeiten, löschen, rückgängig
  - `knoepfe.js`: alle übrigen Knöpfe, Look, Rückblick, Filter, Entwurf
  - `ablage.js`, `speichern.js`: gemeinsame Ablage mit Fehlern, Verzögerung, zweitem Gerät und alten Einstellungen
  - `wechsel.js`: Seitenwechsel, Look-Wechsel und Rückblick in Echtzeit
  - `gerichte.js`: vom Gericht zum Emoji und zu den Zutaten
  - `haerte.js`: sehr lange Wörter auf fünf Bildschirmbreiten in allen Looks, dazu die Größe aller Knöpfe
  - `kontrast.js`: Lesbarkeit in allen Looks, auch dort, wo Schrift auf einem Foto liegt
  - `seiten.js`: Bildschirmfotos, `node pruefen/seiten.js <Ordner> 390 844 kino treffs,abend-nr4,fotos voll`
- `machen/` – so sind die Schriftdateien und das App-Symbol entstanden.
- `alt/` – die beiden verworfenen Fassungen, die App braucht nichts davon: im Ordner selbst die erste mit dem Tischtuch,
  unter `streifen/` die zweite mit den drei Bildstreifen.

Die Beispiel-Abende sind erfunden. Die Beispielfotos kommen aus dem Bildverzeichnis Open Images und sind dort als CC BY 2.0
eingetragen. Titel, Namen und Adressen stehen unter `NACHWEIS` in `dreierlei/daten.js`.
