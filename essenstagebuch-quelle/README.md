# Essenstagebuch

Ein gemeinsames Tagebuch für einen Kochtreff zu dritt: Vorspeise, Hauptspeise, Nachspeise, reihum. Jeder trägt sein Gericht,
die Zutaten und seine Fotos selbst ein. Mit dem Jausomat im Hauptordner hat das nichts zu tun, es liegt nur im selben Repo.

- `fertig/` – alles zum Hochladen:
  - `website/` kommt zu GitHub. In `config.js` gehört der Link zum Google-Teil.
  - `google-teil.txt` kommt als Code in ein Projekt auf script.google.com.
  - `jausomat-alte-adresse/` schickt alle, die noch den alten Link vom Jausomat haben, zum neuen weiter.
- `ANLEITUNG.md` – Schritt für Schritt: online stellen, und wie der Jausomat zu einer schöneren Adresse kommt. Dasselbe als Seite
  zum Abhaken und Kopieren liegt in `fertig/anleitung/`.
- `app/` – die Quellen der Seite. Nach jeder Änderung `node machen/bauen.js`, das füllt `fertig/`.
- `google-teil.js` – die Quelle vom Google-Teil.
- `machen/` – so entstehen die fertigen Dateien (`bauen.js`), die Anleitungen (`anleitung.js`), App-Symbol und Vorschaubild (`zeichen.js`), die Schriftdateien
  (`schriften.py`), Karton und Leinen (`papier.py`).
- `alt/` – verworfene Entwürfe, die App braucht nichts davon.

## Wie es zusammenhängt

Der Browser spricht nur mit dem Google-Teil, einer Web-App in Apps Script. Der hält die Einträge in einer Google-Tabelle und die
Fotos in einem Ordner, beides im Drive von dem, der ihn eingerichtet hat. Auf GitHub liegt kein einziger Eintrag. Hinein kommt nur,
wer den Gruppen-Code hat, er steckt im verschickten Link.

`app/speicher.js` kennt drei Orte: Google (fertige Seite), die Datenbank von claude.ai (Probe dort) und nur dieses Gerät (solange in
`config.js` noch kein Link steht). Was jemand einträgt, steht sofort da und wartet notfalls am Handy, bis wieder Netz ist.
Geschrieben werden immer nur die geänderten Felder, darum überschreiben sich drei Handys nicht.

Einträge liegen in kleinen Sammlungen: `leute` (a, b, c), `abende`, `gerichte`, `verlauf`, `fotos`, `saetze`, `wuensche` und
`app/einstellungen`. Gelöschtes bleibt in der Tabelle in der Spalte „Gelöscht“ lesbar, gelöschte Fotos liegen im Papierkorb vom Drive.

## Prüfen

`node pruefen/alle.js` lässt alles laufen (Node und Playwright, rund 45 Sekunden), einzelne zum Beispiel mit
`node pruefen/eintragen.js`. Die fertigen Dateien prüft man mit `APP=fertig/website node pruefen/alle.js`. Google ist dabei
nachgebaut (`google.js` führt den echten Google-Teil aus, mit nachgemachtem Drive und nachgemachter Tabelle).

- `eintragen.js`: eigenes Gericht mit Zutaten und Fotos, ändern, löschen, Fotos finden ihren Abend
- `treffs.js`: Abende anlegen, ändern, löschen, zurückholen
- `drei.js`: drei Handys zugleich, vom ersten Start an
- `netz.js`: kein Netz, Fehler, langsames Netz, falscher Link, Flugmodus
- `geraet.js`: erst ohne Google, dann verbinden; dazu die Probe auf claude.ai mit nachgebauter Datenbank
- `knoepfe.js`, `persoenlich.js`, `wechsel.js`: alles andere zum Antippen, Umschlag, Sätze, Kritzeln, Seitenwechsel, Rückblick
- `haerte.js`, `kontrast.js`: lange Wörter auf fünf Bildschirmbreiten, Größe der Knöpfe, Lesbarkeit
- `gerichte.js`: vom Gericht zum Emoji und zu den Zutaten
- `anleitung.js`, `umzug.js`: Knöpfe und Links der Anleitung, Weiterleitung von der alten Jausomat-Adresse

Die Beispiel-Abende dafür sind erfunden. Die Beispielfotos kommen aus dem Bildverzeichnis Open Images und sind dort als
CC BY 2.0 eingetragen, Titel und Namen stehen unter `NACHWEIS` in `pruefen/beispiele.js`.
