// Stimmen die Knöpfe und Felder der Anleitung? Namen ändern die Links, der Google-Link landet in der Zeile für config.js, Haken bleiben gemerkt, nichts ragt hinaus, alles ist lesbar.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), W = path.join(__dirname, '..') + '/'; let ok = 0; const schlecht = [];
const pruef = (name, gut, war) => gut ? ok++ : schlecht.push(name + ' ' + (war === undefined ? '' : JSON.stringify(war))), seite = fs.readFileSync(W + 'fertig/anleitung/index.html');
const s = http.createServer((q, a) => { a.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); a.end(seite); });
// Schrift gegen den wirklichen Untergrund: der nächste Kasten mit deckender Farbe
const messen = () => {
  const zahl = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; }, hell = ([r, g, b]) => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const aus = [], lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while (n = lauf.nextNode()) {
    const p = n.parentElement; if (!n.data.trim() || /^(SCRIPT|STYLE)$/.test(p.tagName) || !p.getClientRects().length || p.closest('[aria-hidden]')) continue;
    let g = p; while (g && zahl(getComputedStyle(g).backgroundColor)[3] < 1) g = g.parentElement;
    const st = getComputedStyle(p), a = hell(zahl(st.color)), b = hell(zahl(getComputedStyle(g || document.body).backgroundColor)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(st.fontSize);
    if (k < 4.5 || px < 13) aus.push([n.data.trim().slice(0, 30), Math.round(k * 10) / 10, px]);
  }
  return aus;
};
s.listen(0, async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + s.address().port + '/', c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(String(e))); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.location().url) && fehler.push(m.text()));
  const zwischen = () => p.evaluate(() => navigator.clipboard.readText()), href = sel => p.locator(sel).evaluate(a => a.href);
  await p.goto(url); await p.evaluate(() => document.fonts.ready);
  pruef('Titel', await p.title() === 'Anleitung Essenstagebuch'); pruef('13 und 7 Schritte', JSON.stringify(await p.locator('[data-stand]').allInnerTexts()) === '["0 von 13","0 von 7"]', await p.locator('[data-stand]').allInnerTexts());
  await p.click('[data-k=code]'); pruef('Google-Code kopiert', await zwischen() === fs.readFileSync(W + 'google-teil.js', 'utf8')); pruef('Knopf meldet es', await p.locator('[data-k=code]').innerText() === 'Kopiert');
  pruef('gleich wie die Datei zum Hochladen', fs.readFileSync(W + 'google-teil.js', 'utf8') === fs.readFileSync(W + 'fertig/google-teil.txt', 'utf8'));
  const gut = 'https://script.google.com/macros/s/AKfycbx-Probe_123/exec';
  await p.fill('#fL', 'https://script.google.com/macros/s/AKfycbx/dev'); pruef('falscher Link fällt auf', /stimmt so nicht/.test(await p.locator('#gut').innerText())); pruef('und kommt nicht in die Zeile', /HIER DER LINK/.test(await p.locator('#config').innerText()));
  await p.fill('#fL', '  ' + gut + ' '); pruef('richtiger Link', /^Passt/.test(await p.locator('#gut').innerText()) && await href('#gut a') === gut); await p.click('[data-k=config]');
  const zeile = await zwischen(); pruef('Zeile für config.js', zeile === `window.ESSENSTAGEBUCH = "${gut}";`, zeile); const w = {}; new Function('window', zeile)(w); pruef('sie ist gültig', w.ESSENSTAGEBUCH === gut); pruef('Hinweis weg', await p.locator('#fehlt').isHidden());
  pruef('dieselbe Zeile wie in config.js', fs.readFileSync(W + 'fertig/website/config.js', 'utf8').includes('window.ESSENSTAGEBUCH = "'));
  await p.click('[data-k=E]'); pruef('Name kopiert', await zwischen() === 'essenstagebuch'); pruef('Formular', await href('#s-h2 a[data-h]') === 'https://github.com/new?owner=essenstagebuch&name=essenstagebuch.github.io&visibility=public', await href('#s-h2 a[data-h]'));
  await p.fill('#fE', 'Unser Koch-Buch!'); await p.locator('#fE').blur(); pruef('Name wird sauber', await p.inputValue('#fE') === 'unserkoch-buch', await p.inputValue('#fE')); pruef('Links gehen mit', /owner=unserkoch-buch&name=unserkoch-buch\.github\.io/.test(await href('#s-h2 a[data-h]')) && await href('#s-n1 a[data-h]') === 'https://unserkoch-buch.github.io/'); pruef('Jausomat bleibt', /owner=jausomat&/.test(await href('#s-j3 a[data-h]')));
  pruef('Hinweis zum Vorschaubild', await p.locator('[data-sonst=E]').isVisible() && await p.locator('[data-wenn=E]').isHidden()); await p.fill('#fE', ''); await p.locator('#fE').blur(); pruef('leer wird wieder der Vorschlag', await p.inputValue('#fE') === 'essenstagebuch');
  await p.click('[data-k=J]'); pruef('zweiter Name', await zwischen() === 'jausomat'); pruef('Vorlage', await href('#s-j3 a[data-h]') === 'https://github.com/new?template_owner=931maze&template_name=jause&owner=jausomat&name=jausomat.github.io&visibility=public'); await p.fill('#fJ', 'jause-o-mat'); pruef('Hinweis zur Umleitung', await p.locator('[data-sonst=J]').isVisible()); await p.fill('#fJ', 'jausomat');
  for (const x of ['g1', 'g2', 'j1']) await p.locator('#c-' + x).check(); pruef('Haken zählen', JSON.stringify(await p.locator('[data-stand]').allInnerTexts()) === '["2 von 13","1 von 7"]', await p.locator('[data-stand]').allInnerTexts());
  await p.reload(); pruef('alles gemerkt', await p.locator('#c-g2').isChecked() && await p.inputValue('#fL') === gut && /AKfycbx-Probe/.test(await p.locator('#config').innerText())); for (const x of await p.locator('[id^=c-]:not([id^=c-j])').all()) await x.check(); pruef('fertig', (await p.locator('[data-stand]').first().innerText()) === 'fertig');
  pruef('jeder Verweis hat ein Ziel', await p.evaluate(() => [...document.querySelectorAll('a')].every(a => a.hash && a.origin === location.origin ? document.querySelector(a.hash) : a.href.startsWith('https://') && !/[{}]/.test(a.href)))); await p.locator('details').evaluateAll(l => l.forEach(d => { d.open = true; }));
  for (const breite of [320, 360, 390, 720, 1024, 1280]) { await p.setViewportSize({ width: breite, height: 800 }); const r = await p.evaluate(() => ({ quer: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll('button,summary,input:not([type=checkbox]),.wege a,.haken')].filter(x => x.getClientRects().length && x.getBoundingClientRect().height < 44).length, raus: [...document.querySelectorAll('main *,header *')].filter(x => !x.closest('pre') && x.getClientRects().length && x.getBoundingClientRect().right > innerWidth + 1).map(x => x.className || x.tagName).slice(0, 3) })); pruef(breite + ' px', r.quer <= 0 && !r.klein && !r.raus.length, r); }
  const k = await p.evaluate(messen); pruef('gut lesbar', !k.length, k); pruef('keine Fehler', !fehler.length, fehler);
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await q.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('gesperrt')) } }); Object.defineProperty(window, 'localStorage', { get() { throw new Error('gesperrt'); } }); });
  await q.goto(url); await q.click('[data-k=E]'); pruef('Kopieren gesperrt: Text steht markiert da', await q.locator('.selbst textarea').inputValue() === 'essenstagebuch' && await q.evaluate(() => { const t = document.activeElement; return t.tagName === 'TEXTAREA' && t.selectionEnd === t.value.length; }));
  await b.close(); s.close(); console.log('Anleitung:', ok + ' in Ordnung', schlecht.length ? '\nFEHLER:\n' + schlecht.join('\n') : ''); process.exitCode = schlecht.length ? 1 : 0;
});
