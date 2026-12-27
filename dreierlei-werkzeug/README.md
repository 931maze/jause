# Werkzeug zu Dreierlei

Gehört nicht zur App, nur zum Weiterbauen.

- `pruefen/` – automatische Prüfungen im Browser (Node und Playwright). Jede läuft für sich, zum Beispiel `node pruefen/eintragen.js`:
  - `eintragen.js`: neuer Treff mit Fotos, bearbeiten, löschen, rückgängig
  - `knoepfe.js`: alle übrigen Knöpfe, Rückblick, Farben, Filter, Entwurf
  - `ablage.js`, `speichern.js`: gemeinsame Ablage mit Fehlern, Verzögerung und zweitem Gerät
  - `wechsel.js`: Seitenwechsel und Rückblick in Echtzeit
  - `gerichte.js`: vom Gericht zum Emoji und zu den Zutaten
  - `haerte.js`: sehr lange Wörter auf fünf Bildschirmbreiten
  - `kontrast.js`: Lesbarkeit in allen Farben, hell und dunkel
  - `seiten.js`: Bildschirmfotos, `node pruefen/seiten.js <Ordner> 390 844 hell treffs,abend-nr4,fotos voll`
- `machen/` – so sind die Titelschrift und das App-Symbol entstanden.
- `alt/` – Bilder, Schriften und Blender-Skripte der ersten Fassung mit dem Tischtuch. Die App braucht nichts davon.

Die Beispiel-Abende sind erfunden. Die Beispielfotos kommen aus dem Bildverzeichnis Open Images und sind dort als CC BY 2.0
eingetragen. Titel, Namen und Adressen stehen unter `NACHWEIS` in `dreierlei/daten.js`.
