// Hilfen für die Prüfungen. Jede startet ihren eigenen kleinen Server für die App und dazu ein nachgebautes Google (google.js), am Ende räumt sie beides weg.
// Geprüft werden die Quellen in app/. Die fertige Fassung prüft man mit APP=../fertig/website node pruefen/….js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { google, betrieb } = require('./google'), { saat } = require('./beispiele');
const APP = path.resolve(process.env.APP || path.join(__dirname, '../app')), T = path.join(__dirname, 'fotos') + '/', AUS = path.join(os.tmpdir(), 'essenstagebuch') + '/', CODE = 'marille-7k4q9x'; fs.mkdirSync(AUS, { recursive: true });
const ART = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
/* welt.link steht in config.js. Leer = noch kein Google verbunden. welt.tot = auch die Seite selbst ist nicht erreichbar. */
const welt = { link: '', google: null, tot: false, zu: () => {} };
const server = http.createServer((frage, antwort) => {
  if (welt.tot) { frage.socket.destroy(); return; }
  const pfad = new URL(frage.url, 'http://x').pathname; if (pfad.endsWith('/config.js')) { antwort.writeHead(200, { 'content-type': ART.js }); antwort.end(`window.ESSENSTAGEBUCH = ${JSON.stringify(welt.link || 'HIER_DEN_LINK_EINFUEGEN')};`); return; }
  fs.readFile(path.join(APP, path.normalize(pfad).replace(/\/$/, '/index.html')), (fehler, inhalt) => { antwort.writeHead(fehler ? 404 : 200, { 'content-type': ART[pfad.split('.').pop()] || (pfad.endsWith('/') ? ART.html : 'application/octet-stream') }); antwort.end(inhalt); });
});
const adresse = new Promise(r => server.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${server.address().port}/`)));

/* Google einschalten. was: 'beispiele' = vier Treffs liegen schon dort, 'leute' = nur die drei Namen, 'code' = nur eingerichtet, 'neu' = noch gar nichts */
async function verbinde(was = 'beispiele') {
  const g = google(), { S, bilder } = saat(), a = { code: CODE };
  if (was !== 'neu') g.frag('einrichten', { neu: CODE });
  const l = []; if (was === 'beispiele' || was === 'leute') for (const [s, x] of Object.entries(S)) if (was === 'beispiele' || s === 'leute') for (const [id, f] of Object.entries(x)) l.push([s, id, f]); if (l.length) g.frag('schreib', { ...a, l });
  if (was === 'beispiele') for (const [id, b] of Object.entries(bilder)) { const t = b.toString('base64'); g.frag('bild', { ...a, id, g: t, k: t }); }
  const b = await betrieb(g); welt.link = b.link; welt.google = g; welt.zu = b.zu; g.aufrufe.length = 0; return g;
}

let ok = 0; const schlecht = [];
const pruef = (name, gut, war = '') => { if (gut) ok++; else schlecht.push(name + ' ' + (typeof war === 'string' ? war : JSON.stringify(war))); };
/* Ein Handy, die Uhr steht auf Samstag, 26. Dezember 2026, 21:40. ich: wer am Umschlag schon angetippt wurde, '' = noch niemand */
const istIch = i => { for (const v of ['', 'geraet:', 'claude:']) if (i && !localStorage.getItem('essenstagebuch:' + v + 'ich')) localStorage.setItem('essenstagebuch:' + v + 'ich', JSON.stringify(i)); };
const neu = async (b, { ich = 'a', ...extra } = {}) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'de-AT', timezoneId: 'Europe/Vienna', ...extra }), p = await c.newPage();
  p.fehler = []; p.on('console', m => m.type() === 'error' && p.fehler.push(m.text())); p.on('pageerror', e => p.fehler.push(e.stack));
  await p.addInitScript(istIch, ich); await p.clock.install({ time: new Date('2026-12-26T21:40:00+01:00') }); return p;
};
const auf = async (p, h = '', code = CODE) => { await p.goto(await adresse + (welt.link && code ? '?code=' + code : '') + '#' + h); await p.waitForFunction(() => Speicher.art !== 'verbindet' && Speicher.lage !== 'verbindet'); await p.waitForTimeout(250); };
/* Warten, bis alles bei Google angekommen ist. */
const fertig = p => p.waitForFunction(() => Speicher.offen === 0, null, { timeout: 15000 });
const text = async (p, s) => (await p.locator(s).first().innerText()).replace(/\u00a0/g, ' ');
const ende = async (b, name, seiten) => {
  seiten.forEach(p => p.fehler.forEach(f => schlecht.push('Konsole: ' + f))); await b.close(); server.close(); welt.zu();
  console.log(name, ok + ' in Ordnung', schlecht.length ? '\nFEHLER:\n' + schlecht.join('\n') : ''); process.exitCode = schlecht.length ? 1 : 0;
};
module.exports = { chromium, verbinde, welt, neu, istIch, auf, fertig, pruef, text, ende, T, AUS, APP, CODE, adresse, server };
