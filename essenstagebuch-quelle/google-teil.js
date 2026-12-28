/* ══════════════════════════════════════════════════════════════════════
   Essenstagebuch · Google-Teil

   Hält eure Einträge in einer Google-Tabelle und die Fotos in einem Ordner,
   beides in deinem Google Drive unter „Essenstagebuch“. Legt sich selbst an.

   Einbauen: alles kopieren, auf script.google.com in ein neues Projekt
   einfügen, speichern, als Web-App bereitstellen (Ausführen als: Ich,
   Zugriff: Jeder). Der Link, der dabei herauskommt, gehört in config.js.
   In diesem Code gibt es nichts einzustellen.
   ══════════════════════════════════════════════════════════════════════ */

var NAME = 'Essenstagebuch';
var ARTEN = ['leute', 'abende', 'gerichte', 'fotos', 'verlauf', 'saetze', 'wuensche', 'app'];

/* Code vergessen? Oben „codeZeigen“ auswählen und auf „Ausführen“ tippen, dann steht er unten im Protokoll. */
function codeZeigen() {
  Logger.log('Euer Gruppen-Code: ' + (PropertiesService.getScriptProperties().getProperty('CODE') || 'noch keiner'));
}

/* Neuer Code gewünscht? „codeLoeschen“ ausführen und danach die Seite öffnen, sie fragt nach einem neuen. Die Einträge bleiben. */
function codeLoeschen() {
  PropertiesService.getScriptProperties().deleteProperty('CODE');
  Logger.log('Der alte Gruppen-Code gilt nicht mehr. Öffne jetzt gleich eure Seite und such einen neuen aus.');
}

/* Was die App schickt, kommt hier an, und jede Antwort geht hier hinaus. */
function doPost(e) {
  var antwort;
  try {
    var frage = JSON.parse(e.postData.contents);
    antwort = antworte(String(frage.m), frage.a || {});
  } catch (f) {
    antwort = { ok: false, code: f.kuerzel || 'fehler', error: f.kuerzel ? f.message : 'Im Google-Teil ist etwas schiefgegangen: ' + f.message };
  }
  return ContentService.createTextOutput(JSON.stringify(antwort)).setMimeType(ContentService.MimeType.JSON);
}

/* Wer den Link im Browser öffnet, sieht nur, dass alles läuft. */
function doGet() {
  return ContentService.createTextOutput('Der Google-Teil vom Essenstagebuch läuft. Dieser Link gehört in die Datei config.js.');
}

function antworte(was, a) {
  if (was === 'einrichten') return einrichten(a);
  var merk = PropertiesService.getScriptProperties().getProperties();
  if (!merk.CODE) throw fehler('erststart', 'Es gibt noch keinen Gruppen-Code.');
  if (schlicht(a.code) !== merk.CODE) {
    Utilities.sleep(800); // bremst, wer Codes durchprobiert
    throw fehler('code', 'Der Gruppen-Code fehlt oder stimmt nicht.');
  }
  if (was === 'stand') return stand(+a.seit || 0, +merk.NR || 0);
  if (was === 'schreib') return schreib(a.l, +a.seit || 0);
  if (was === 'bild') return bildAblegen(a);
  if (was === 'bilder') return bilder(a.ids, a.gross);
  if (was === 'bildweg') return bildWeg(a.id);
  throw fehler('nein', 'Das kennt der Google-Teil nicht: ' + was);
}

/* ── Erster Start ── Wer die Seite als Erster öffnet, legt den Gruppen-Code fest. Dabei entstehen Ordner und Tabelle. */
function einrichten(a) {
  return allein(function () {
    var merk = PropertiesService.getScriptProperties(), code = schlicht(a.neu);
    if (merk.getProperty('CODE')) throw fehler('code', 'Der Gruppen-Code ist schon festgelegt.');
    if (!/^[a-z0-9-]{6,40}$/.test(code)) throw fehler('nein', 'Der Gruppen-Code braucht 6 bis 40 Zeichen: a bis z, Ziffern und Bindestrich.');
    if (!merk.getProperty('TABELLE')) {
      var ordner = DriveApp.createFolder(NAME), fotos = ordner.createFolder('Fotos'), klein = ordner.createFolder('Fotos klein');
      var datei = SpreadsheetApp.create(NAME), blatt = datei.getSheets()[0];
      blatt.setName('Einträge');
      kopfzeile(blatt, ['Art', 'Kennung', 'Nr', 'Geändert', 'Kurz', 'Daten', 'Gelöscht']);
      kopfzeile(datei.insertSheet('Fotos'), ['Kennung', 'Datei', 'Datei klein', 'Hochgeladen']);
      DriveApp.getFileById(datei.getId()).moveTo(ordner);
      merk.setProperties({ TABELLE: datei.getId(), FOTOS: fotos.getId(), KLEIN: klein.getId(), NR: '0' });
    }
    merk.setProperty('CODE', code);
    return { ok: true };
  });
}

/* ── Einträge ── Eine Zeile je Eintrag. Jede Änderung bekommt die nächste Nummer, so holt sich ein Handy nur, was neu ist. */
function stand(seit, nr) {
  if (seit === nr) return { ok: true, nr: nr, neu: [] };
  var voll = !seit || seit > nr; // erstes Mal, oder die Tabelle hat neu angefangen
  var neu = zeilen(blatt('Einträge'), 7).filter(function (z) { return ARTEN.indexOf(z[0]) >= 0 && (voll ? z[5] : +z[2] > seit); });
  return { ok: true, nr: nr, voll: voll, neu: neu.map(function (z) { return [z[0], z[1], z[5] ? JSON.parse(z[5]) : null]; }) };
}

/* l = [[Art, Kennung, Felder oder null], …]. Geschrieben werden nur die mitgeschickten Felder, was andere am selben Eintrag geändert haben, bleibt.
   null heißt löschen. Der alte Inhalt steht dann noch in der letzten Spalte, falls es ein Versehen war. */
function schreib(l, seit) {
  if (!Array.isArray(l) || !l.length || l.length > 200) throw fehler('nein', 'Damit kann der Google-Teil nichts anfangen.');
  return allein(function () {
    var merk = PropertiesService.getScriptProperties(), b = blatt('Einträge'), alle = zeilen(b, 7), vorher = alle.length, wo = {}, geaendert = {}, nr = +merk.getProperty('NR') || 0;
    alle.forEach(function (z, i) { wo[z[0] + '/' + z[1]] = i; nr = Math.max(nr, +z[2] || 0); });
    l.forEach(function (x) {
      var art = String(x[0]), id = kennung(x[1]), felder = x[2], i = wo[art + '/' + id];
      if (ARTEN.indexOf(art) < 0 || felder && (typeof felder !== 'object' || Array.isArray(felder))) throw fehler('nein', 'Damit kann der Google-Teil nichts anfangen.');
      if (i === undefined) { if (!felder) return; i = wo[art + '/' + id] = alle.length; alle.push([art, id, '', '', '', '', '']); }
      var z = alle[i], d = z[5] ? JSON.parse(z[5]) : {}, daten = '';
      if (felder) { for (var f in felder) d[f] = felder[f]; daten = JSON.stringify(d); }
      if (daten.length > 45000) throw fehler('nein', 'Der Eintrag ist zu lang.');
      nr++;
      alle[i] = [art, id, String(nr), jetzt(), felder ? kurz(d) : '', daten, felder ? '' : z[5] || z[6]];
      geaendert[i] = true;
    });
    for (var i in geaendert) if (+i < vorher) setze(b, +i + 2, [alle[i]]);
    if (alle.length > vorher) setze(b, vorher + 2, alle.slice(vorher));
    merk.setProperty('NR', String(nr));
    SpreadsheetApp.flush();
    return stand(seit, nr);
  });
}

/* ── Fotos ── Jedes liegt zweimal im Drive: groß und als kleine Vorschau. Anschauen geht nur über die App, freigegeben wird nichts. */
function bildAblegen(a) {
  var id = kennung(a.id), merk = PropertiesService.getScriptProperties().getProperties();
  if (!a.g || !a.k) throw fehler('nein', 'Das Foto ist leer angekommen.');
  if (fotoListe()[id]) return { ok: true }; // war schon da, nur die Antwort ist verloren gegangen
  var gross = DriveApp.getFolderById(merk.FOTOS).createFile(alsBild(a.g, jetzt().slice(0, 10) + ' ' + id));
  var klein = DriveApp.getFolderById(merk.KLEIN).createFile(alsBild(a.k, id));
  return allein(function () {
    var b = blatt('Fotos');
    setze(b, b.getLastRow() + 1, [[id, gross.getId(), klein.getId(), jetzt()]]);
    SpreadsheetApp.flush();
    return { ok: true };
  });
}

/* Schickt so viele Fotos, wie in eine Antwort passen. Was fehlt, fragt die App noch einmal an. null heißt: gibt es nicht. */
function bilder(ids, gross) {
  var liste = fotoListe(), b = {}, menge = 0, ende = Date.now() + 20000;
  (ids || []).slice(0, 40).forEach(function (id) {
    if (menge > 3000000 || Date.now() > ende) return;
    var f = liste[id];
    b[id] = null;
    if (f) try { b[id] = Utilities.base64Encode(DriveApp.getFileById(gross ? f[1] : f[2]).getBlob().getBytes()); menge += b[id].length; } catch (e) { /* im Drive gelöscht */ }
  });
  return { ok: true, b: b };
}

/* Gelöschte Fotos wandern in den Papierkorb von Google Drive. */
function bildWeg(id) {
  var f = fotoListe()[kennung(id)];
  if (f) [f[1], f[2]].forEach(function (datei) { try { DriveApp.getFileById(datei).setTrashed(true); } catch (e) { /* schon weg */ } });
  return { ok: true };
}

/* ── Kleine Helfer ── */
function fotoListe() {
  var l = {};
  zeilen(blatt('Fotos'), 4).forEach(function (z) { l[z[0]] = z; });
  return l;
}
function alsBild(text, name) { return Utilities.newBlob(Utilities.base64Decode(text), 'image/jpeg', name + '.jpg'); }
function blatt(name) { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('TABELLE')).getSheetByName(name); }
function zeilen(b, breite) { var n = b.getLastRow() - 1; return n < 1 ? [] : b.getRange(2, 1, n, breite).getValues(); }
/* '@' heißt: alles bleibt Text. Sonst macht Google aus manchen Kennungen Zahlen oder Tage. */
function setze(b, ab, zeilen) {
  var fehlen = ab + zeilen.length - 1 - b.getMaxRows();
  if (fehlen > 0) b.insertRowsAfter(b.getMaxRows(), fehlen + 200);
  b.getRange(ab, 1, zeilen.length, zeilen[0].length).setNumberFormat('@').setValues(zeilen);
}
function kopfzeile(b, titel) { setze(b, 1, [titel]); b.getRange(1, 1, 1, titel.length).setFontWeight('bold'); b.setFrozenRows(1); }
function kurz(d) { return ' ' + String(d.name || d.titel || d.text || d.t || d.datum || '').replace(/\s+/g, ' ').slice(0, 80); }
function kennung(id) { id = String(id); if (!/^[\w-]{1,60}$/.test(id)) throw fehler('nein', 'Damit kann der Google-Teil nichts anfangen.'); return id; }
function schlicht(code) { return String(code || '').trim().toLowerCase(); }
function jetzt() { return Utilities.formatDate(new Date(), 'Europe/Vienna', 'yyyy-MM-dd HH:mm'); }
function fehler(kuerzel, text) { var f = new Error(text); f.kuerzel = kuerzel; return f; }
/* Schreiben drei zugleich, kommt einer nach dem anderen dran. */
function allein(tu) { var s = LockService.getScriptLock(); s.waitLock(25000); try { return tu(); } finally { s.releaseLock(); } }
