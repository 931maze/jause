# Werkzeug zu Dreierlei

Gehört nicht zur App, nur zum Weiterbauen.

- `pruefen/` – automatische Prüfungen im Browser (Node und Playwright). Jede läuft für sich:
  `node pruefen/eintragen.js`, `knoepfe.js`, `ablage.js`, `speichern.js`, `gerichte.js`, `haerte.js`, `wechsel.js`, `kontrast.js`.
  Bildschirmfotos: `node pruefen/seiten.js <Ordner> 390 844 hell treffs,abend-nr4,fotos voll`
- `bilder/` – Blender-Skripte (Python-Paket `bpy`) für die Beispielfotos und die Teller, Gabeln, Gläser am Tisch.
  Beispiel: `python szenen.py kasnocken 900 200 final`, dann `python web.py fotos`.
  `symbol-192.png` und `symbol-512.png` braucht erst die Online-Version, fürs Symbol am Startbildschirm.

Die Beispiel-Abende sind erfunden, die Bilder am Computer gebaut. `kontrast.js` meldet im dunklen Modus
24-mal „Vor/Haupt/Nach“: Fehlalarm, der weiße Teller dahinter ist ein Bild, das die Prüfung nicht sieht.
