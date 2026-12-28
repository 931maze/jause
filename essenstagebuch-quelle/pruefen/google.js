// Nachgebautes Google für die Prüfungen: führt den echten Google-Teil (google-teil.js) aus und benimmt sich dabei wie Google,
// samt Umleitung auf eine zweite Adresse, Ordnern, Tabelle, Grenzen der Zellen und Umwandeln von Zahlen in Zellen ohne Textformat.
const vm = require('vm'), fs = require('fs'), path = require('path'), http = require('http');
const CODE = fs.readFileSync(path.join(__dirname, '../google-teil.js'), 'utf8');

function google() {
  let nr = 0; const dateien = {}, ordner = {}, tabellen = {}, merk = {}, g = { dateien, ordner, tabellen, merk, protokoll: [], aufrufe: [], warte: 0, zugleich: 0, meisten: 0 };
  const id = art => `${art}_${++nr}_${Math.random().toString(36).slice(2, 10)}`;
  const blob = (bytes, typ, name) => ({ getBytes: () => bytes, getContentType: () => typ, getName: () => name });
  function blatt(name) {
    let zellen = [], format = [], max = 1000;
    const b = {
      zellen: () => zellen, getName: () => name, setName(n) { name = n; return b; }, setFrozenRows() { return b; }, getMaxRows: () => max, insertRowsAfter(nach, wie) { max += wie; return b; },
      getLastRow() { for (let i = zellen.length; i; i--) if ((zellen[i - 1] || []).some(z => z !== '' && z !== undefined)) return i; return 0; },
      getRange(z, s, h = 1, w = 1) {
        if (z + h - 1 > max || s + w - 1 > 26 || h < 1 || w < 1) throw new Error('The coordinates of the range are outside the dimensions of the sheet.');
        const r = {
          getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => ((zellen[z - 1 + i] || [])[s - 1 + j]) ?? '')),
          setNumberFormat(f) { for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) (format[z - 1 + i] = format[z - 1 + i] || [])[s - 1 + j] = f; return r; }, setFontWeight: () => r,
          setValues(v) {
            if (v.length !== h || v.some(x => x.length !== w)) throw new Error('The number of rows or columns in the data does not match the range.');
            v.forEach((x, i) => x.forEach((w0, j) => {
              if (w0 === undefined) throw new Error('undefined in einer Zelle'); if (String(w0).length > 50000) throw new Error('Your input contains more than the maximum of 50000 characters in a single cell.');
              const text = (format[z - 1 + i] || [])[s - 1 + j] === '@';
              (zellen[z - 1 + i] = zellen[z - 1 + i] || [])[s - 1 + j] = text ? String(w0) : /^-?\d+(\.\d+)?(e\d+)?$/i.test(w0) ? Number(w0) : /^\d{4}-\d\d-\d\d/.test(w0) ? new Date(w0) : /^=/.test(w0) ? '#FORMEL' : w0;
            })); return r;
          },
        }; return r;
      },
    }; return b;
  }
  const datei = (name, inhalt, wo) => { const i = id('datei'), d = { id: i, name, inhalt, ordner: wo, weg: false, getId: () => i, getName: () => name, getBlob: () => inhalt, moveTo(o) { d.ordner = o.getId(); return d; }, setTrashed(w) { d.weg = w; return d; } }; dateien[i] = d; return d; };
  const mappe = (name, wo) => { const i = id('ordner'), o = { name, in: wo, getId: () => i, getName: () => name, createFolder: n => mappe(n, i), createFile: b => datei(b.getName(), b, i) }; ordner[i] = o; return o; };
  let schloss = false;
  const welt = {
    console, JSON, Math, Date, Array, String, Object, Error, RegExp,
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ t, setMimeType() { return this; } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => k in merk ? merk[k] : null, getProperties: () => ({ ...merk }), setProperty(k, v) { merk[k] = String(v); }, setProperties(x) { for (const k in x) merk[k] = String(x[k]); }, deleteProperty(k) { delete merk[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() { if (schloss) throw new Error('Lock timeout'); schloss = true; }, releaseLock() { schloss = false; } }) },
    Utilities: { sleep() {}, base64Decode: t => { if (!/^[A-Za-z0-9+/=]*$/.test(t)) throw new Error('Could not decode string.'); return Buffer.from(t, 'base64'); }, base64Encode: b => Buffer.from(b).toString('base64'), newBlob: blob, formatDate: d => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vienna', dateStyle: 'short', timeStyle: 'short' }).format(d) },
    Logger: { log: t => g.protokoll.push(t) },
    DriveApp: { createFolder: n => mappe(n, 'wurzel'), getFolderById: i => { if (!ordner[i]) throw new Error('No item with the given ID could be found.'); return ordner[i]; }, getFileById: i => { if (!dateien[i]) throw new Error('No item with the given ID could be found.'); return dateien[i]; } },
    SpreadsheetApp: {
      flush() {}, create(name) { const d = datei(name, null, 'wurzel'), b = [blatt('Tabellenblatt1')], t = { getId: () => d.id, getSheets: () => b, insertSheet(n) { const x = blatt(n); b.push(x); return x; }, getSheetByName: n => b.find(x => x.getName() === n) || null }; tabellen[d.id] = t; return t; },
      openById: i => { if (!tabellen[i]) throw new Error('Unexpected error while getting the method or property openById'); return tabellen[i]; },
    },
  };
  vm.createContext(welt); vm.runInContext(CODE, welt);
  g.welt = welt; g.ruf = body => vm.runInContext('doPost', welt)({ postData: { contents: body } }).t; g.frag = (m, a) => JSON.parse(g.ruf(JSON.stringify({ m, a })));
  /* Die Einträge, wie sie in der Tabelle stehen: { abende: { id: {…} }, … } */
  g.stand = () => { const s = {}; for (const z of tabellen[merk.TABELLE].getSheetByName('Einträge').zellen().slice(1)) if (z && z[5]) (s[z[0]] = s[z[0]] || {})[z[1]] = JSON.parse(z[5]); return s; };
  return g;
}

/* Zwei Server wie bei Google: der erste nimmt an und leitet um, der zweite liefert die Antwort. g.stoer kann Aufrufe scheitern lassen:
   'weg' = kein Netz, 'antwort-weg' = angekommen, aber die Antwort geht verloren, 'html' = Googles eigene Fehlerseite (die darf der Browser nicht lesen), {…} = diese Antwort */
function betrieb(g) {
  const antworten = {}, frei = { 'access-control-allow-origin': '*' }; let n = 0;
  const zwei = http.createServer((f, a) => { const k = f.url.slice(1), t = antworten[k]; delete antworten[k]; a.writeHead(t === undefined ? 404 : 200, { ...frei, 'content-type': 'application/json; charset=utf-8' }); a.end(t || ''); });
  const eins = http.createServer((f, a) => {
    if (f.method !== 'POST') { if (g.stoer && g.stoer('get') === 'weg') { f.socket.destroy(); return; } a.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); a.end(vm.runInContext('doGet()', g.welt).t); return; }
    const teile = []; f.on('data', t => teile.push(t)); f.on('end', async () => {
      const body = Buffer.concat(teile).toString('utf8'), { m, a: arg } = JSON.parse(body); g.aufrufe.push(m); g.zugleich++; g.meisten = Math.max(g.meisten, g.zugleich);
      const stoer = g.stoer && g.stoer(m, arg); if (g.warte) await new Promise(r => setTimeout(r, g.warte)); g.zugleich--;
      if (stoer === 'weg') { f.socket.destroy(); return; }
      if (stoer === 'html') { a.writeHead(500, { 'content-type': 'text/html' }); a.end('<html>Ein Fehler ist aufgetreten</html>'); return; }
      const t = typeof stoer === 'object' && stoer ? JSON.stringify(stoer) : g.ruf(body); if (stoer === 'antwort-weg') { f.socket.destroy(); return; }
      const k = 'echo' + ++n; antworten[k] = t; a.writeHead(302, { ...frei, location: `http://127.0.0.1:${zwei.address().port}/${k}` }); a.end();
    });
  });
  const an = s => new Promise(r => s.listen(0, '127.0.0.1', r));
  return Promise.all([an(eins), an(zwei)]).then(() => ({ link: `http://127.0.0.1:${eins.address().port}/macros/s/PROBE/exec`, zu() { eins.closeAllConnections?.(); zwei.closeAllConnections?.(); eins.close(); zwei.close(); } }));
}
module.exports = { google, betrieb };

if (require.main === module) {
  /* Der Google-Teil allein, ohne App: node pruefen/google.js */
  let ok = 0; const schlecht = [], pruef = (n, gut, war = '') => gut ? ok++ : schlecht.push(n + ' ' + JSON.stringify(war)), g = google(), C = 'marille-7k4q9x', f = (m, a) => g.frag(m, { code: C, ...a });
  let r = f('stand', { seit: 0 }); pruef('Vor dem Einrichten: erststart', r.code === 'erststart', r);
  r = f('schreib', { l: [['app', 'x', { a: 1 }]] }); pruef('Vor dem Einrichten lässt sich nichts schreiben', r.code === 'erststart', r);
  for (const neu of ['', 'kurz', 'mit leer', 'ü-umlaut', 'x'.repeat(41)]) { r = f('einrichten', { neu }); pruef('Schlechter Code abgelehnt: ' + neu, r.code === 'nein', r); }
  pruef('Bis dahin liegt nichts im Drive', !Object.keys(g.ordner).length);
  r = f('einrichten', { neu: ' Marille-7K4Q9X ' }); pruef('Einrichten klappt', r.ok, r); r = f('einrichten', { neu: 'fremder-code' }); pruef('Zweites Einrichten abgelehnt', r.code === 'code', r);
  const T = () => g.tabellen[g.merk.TABELLE], namen = Object.values(g.ordner).map(o => o.name); pruef('Ordner angelegt', namen.join() === 'Essenstagebuch,Fotos,Fotos klein', namen);
  pruef('Tabelle liegt im Ordner', g.ordner[g.dateien[g.merk.TABELLE].ordner].name === 'Essenstagebuch');
  for (const code of ['', 'falsch-123', undefined]) { r = g.frag('stand', { code, seit: 0 }); pruef('Falscher Code: nichts', r.code === 'code' && !r.neu, r); }
  r = f('stand', { seit: 0 }); pruef('Leer am Anfang', r.ok && r.nr === 0 && !r.neu.length, r);
  r = f('schreib', { seit: 0, l: [['abende', 't2026-12-28', { datum: '2026-12-28', titel: 'Eins' }], ['gerichte', '1e5', { name: '=1+1', zutaten: ['ei', '+🫚 Ingwer'] }]] });
  pruef('Schreiben liefert gleich den neuen Stand', r.ok && r.nr === 2 && r.neu.length === 2, r); pruef('Kennung wie eine Zahl bleibt Text', r.neu[1][1] === '1e5' && r.neu[1][2].zutaten[1] === '+🫚 Ingwer', r.neu[1]);
  pruef('Keine Formel in der Tabelle', T().getSheetByName('Einträge').zellen().flat().every(z => typeof z === 'string' && !/^[=+]/.test(z) && z !== '#FORMEL'), T().getSheetByName('Einträge').zellen());
  r = f('schreib', { seit: 1, l: [['abende', 't2026-12-28', { musik: 'Jazz' }]] }); pruef('Nur neue Zeilen seit 1', r.nr === 3 && r.neu.length === 2, r); pruef('Felder werden gemischt', g.stand().abende['t2026-12-28'].titel === 'Eins' && g.stand().abende['t2026-12-28'].musik === 'Jazz');
  r = f('stand', { seit: 3 }); pruef('Nichts Neues', r.nr === 3 && r.neu.length === 0 && !r.voll, r);
  r = f('schreib', { seit: 3, l: [['gerichte', '1e5', null], ['gerichte', 'gibtsnicht', null]] }); pruef('Löschen kommt als null an', r.neu.length === 1 && r.neu[0][2] === null, r); pruef('Gelöschtes steht noch in der letzten Spalte', /=1\+1/.test(T().getSheetByName('Einträge').zellen()[2][6]), T().getSheetByName('Einträge').zellen()[2]);
  r = f('stand', { seit: 0 }); pruef('Erstes Mal ohne Gelöschtes', r.voll && r.neu.length === 1, r); r = f('stand', { seit: 99 }); pruef('Handy weiß mehr als die Tabelle: alles neu', r.voll && r.neu.length === 1, r);
  r = f('schreib', { seit: 0, l: [['gerichte', '1e5', { name: 'Wieder da' }]] }); pruef('Wiederherstellen geht', g.stand().gerichte['1e5'].name === 'Wieder da');
  for (const l of [null, [], [['quatsch', 'x', {}]], [['app', 'a/b', {}]], [['app', '', {}]], [['app', 'x', 'text']], [['app', 'x', [1]]], [['app', 'x', { t: 'x'.repeat(46000) }]]]) { const vor = g.merk.NR; r = f('schreib', { l }); pruef('Unsinn abgelehnt: ' + JSON.stringify(l).slice(0, 40), r.code === 'nein' && g.merk.NR === vor, r); }
  const lang = []; for (let i = 0; i < 1300; i++) lang.push(['wuensche', 'w' + i, { text: 'Wunsch ' + i }]); for (let i = 0; i < 1300; i += 200) r = f('schreib', { seit: 0, l: lang.slice(i, i + 200) }); pruef('Mehr als tausend Zeilen', r.ok && Object.keys(g.stand().wuensche).length === 1300, r.error);
  const B = Buffer.from([255, 216, 255, 1, 2, 3]).toString('base64'); r = f('bild', { id: 'b1', g: B, k: B }); pruef('Foto hochladen', r.ok, r); f('bild', { id: 'b1', g: B, k: B }); pruef('Zweimal geschickt, einmal abgelegt', Object.values(g.dateien).filter(d => /\.jpg$/.test(d.name)).length === 2, Object.values(g.dateien).map(d => d.name));
  r = f('bilder', { ids: ['b1', 'nix'], gross: true }); pruef('Foto holen', r.b.b1 === B && r.b.nix === null, r); r = f('bild', { id: 'b2', g: '', k: '' }); pruef('Leeres Foto abgelehnt', r.code === 'nein', r); r = f('bild', { id: 'b3', g: '§§', k: B }); pruef('Kaputtes Foto meldet Fehler', r.code === 'fehler', r);
  f('bildweg', { id: 'b1' }); pruef('Gelöschtes Foto liegt im Papierkorb', Object.values(g.dateien).filter(d => d.weg).length === 2); r = f('bildweg', { id: 'nix' }); pruef('Fremdes Foto löschen stört nicht', r.ok, r);
  r = f('unsinn', {}); pruef('Unbekannter Aufruf', r.code === 'nein', r); r = JSON.parse(g.ruf('kein json')); pruef('Kaputte Anfrage', !r.ok && r.code === 'fehler', r);
  vm.runInContext('codeZeigen()', g.welt); pruef('Code steht im Protokoll', g.protokoll[0].includes(C), g.protokoll); vm.runInContext('codeLoeschen()', g.welt); r = f('stand', { seit: 0 }); pruef('Nach dem Löschen: neuer Code nötig', r.code === 'erststart', r);
  r = f('einrichten', { neu: 'neuer-code-1' }); r = g.frag('stand', { code: 'neuer-code-1', seit: 0 }); pruef('Neuer Code, alte Einträge', r.ok && r.neu.length > 1300 && Object.keys(g.ordner).length === 3, r.neu && r.neu.length);
  console.log('Google-Teil', ok + ' in Ordnung', schlecht.length ? '\nFEHLER:\n' + schlecht.join('\n') : ''); process.exitCode = schlecht.length ? 1 : 0;
}
