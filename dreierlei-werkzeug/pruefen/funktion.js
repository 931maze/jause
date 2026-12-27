// Hilfen für die Prüfungen. Jede startet ihren eigenen kleinen Server für den App-Ordner und räumt ihn am Ende wieder weg.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const APP = process.env.DREIERLEI || path.join(__dirname, '../../dreierlei'), T = path.join(__dirname, 'fotos') + '/', AUS = path.join(os.tmpdir(), 'dreierlei') + '/'; fs.mkdirSync(AUS, { recursive: true });
const ART = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const server = http.createServer((frage, antwort) => {
  const datei = path.join(APP, path.normalize(new URL(frage.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  fs.readFile(datei, (fehler, inhalt) => { antwort.writeHead(fehler ? 404 : 200, { 'content-type': ART[datei.split('.').pop()] || 'application/octet-stream' }); antwort.end(inhalt); });
});
const adresse = new Promise(r => server.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${server.address().port}/`)));

let ok = 0; const schlecht = [];
const pruef = (name, gut, war = '') => { if (gut) ok++; else schlecht.push(name + ' ' + (typeof war === 'string' ? war : JSON.stringify(war))); };
/* Ein Handy-Fenster, die Uhr steht auf Samstag, 26. Dezember 2026, 21:40. ich: wer am Umschlag schon angetippt wurde, '' = noch niemand */
const istIch = i => { if (i && !localStorage.getItem('dreierlei:ich')) localStorage.setItem('dreierlei:ich', i); };
const neu = async (b, { ich = 'a', ...extra } = {}) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'de-AT', timezoneId: 'Europe/Vienna', ...extra }), p = await c.newPage();
  p.fehler = []; p.on('console', m => m.type() === 'error' && p.fehler.push(m.text())); p.on('pageerror', e => p.fehler.push(e.stack));
  await p.addInitScript(istIch, ich); await p.clock.install({ time: new Date('2026-12-26T21:40:00+01:00') }); return p;
};
const auf = async (p, h = '') => { await p.goto(await adresse + '#' + h); await p.waitForTimeout(350); };
const text = async (p, s) => (await p.locator(s).first().innerText()).replace(/\u00a0/g, ' ');
const ende = async (b, name, seiten) => {
  seiten.forEach(p => p.fehler.forEach(f => schlecht.push('Konsole: ' + f))); await b.close(); server.close();
  console.log(name, ok + ' in Ordnung', schlecht.length ? '\nFEHLER:\n' + schlecht.join('\n') : ''); process.exitCode = schlecht.length ? 1 : 0;
};
module.exports = { chromium, neu, istIch, auf, pruef, text, ende, T, AUS, adresse, server };
