// Führt die Weiterleitung für die alte Jausomat-Adresse wirklich zur neuen, samt Gruppen-Code? Und zeigt sie am Startbildschirm-Symbol zuerst den Hinweis?
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); let ok = 0; const schlecht = [];
const pruef = (name, gut, war) => gut ? ok++ : schlecht.push(name + ' ' + (war ?? '')), seite = fs.readFileSync(path.join(__dirname, '../fertig/jausomat-alte-adresse/index.html'), 'utf8');
const s = http.createServer((q, a) => { if (/^\/jause\/(\?|$)/.test(q.url)) { a.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); a.end(seite); } else { a.writeHead(q.url.startsWith('/jause/') ? 200 : 404); a.end(); } });
s.listen(0, async () => {
  const b = await chromium.launch(), alt = 'http://127.0.0.1:' + s.address().port + '/jause/';
  const auf = async (wie, was) => { const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, ...wie })).newPage(); await p.route('https://jausomat.github.io/**', r => r.fulfill({ contentType: 'text/html', body: '<h1>neu</h1>' })); if (wie.symbol) await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true })); await p.goto(alt + was).catch(() => {}); await p.waitForTimeout(300); return p; };
  let p = await auf({}, '?code=abc-1%2F2&x=1#bestellen'); pruef('Browser: gleich zur neuen Adresse, alles kommt mit', p.url() === 'https://jausomat.github.io/?code=abc-1%2F2&x=1#bestellen', p.url());
  p = await auf({}, ''); pruef('ohne Code geht es auch', p.url() === 'https://jausomat.github.io/', p.url());
  p = await auf({ symbol: true }, '?code=abc'); pruef('Symbol: zuerst der Hinweis', p.url() === alt + '?code=abc' && /umgezogen/.test(await p.locator('h1').innerText()), p.url()); pruef('passt auf den Schirm', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)); await p.screenshot({ path: path.join(require('os').tmpdir(), 'essenstagebuch-umzug.png') }); await p.locator('#weiter').click(); await p.waitForTimeout(200); pruef('dann mit Code weiter', p.url() === 'https://jausomat.github.io/?code=abc', p.url());
  p = await auf({ javaScriptEnabled: false }, ''); pruef('ohne JavaScript bleibt der Knopf', await p.locator('#weiter').getAttribute('href') === 'https://jausomat.github.io/');
  await b.close(); s.close(); console.log('Umzug vom Jausomat:', ok + ' in Ordnung', schlecht.length ? '\nFEHLER:\n' + schlecht.join('\n') : ''); process.exitCode = schlecht.length ? 1 : 0;
});
