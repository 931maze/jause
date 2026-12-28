// node seiten.js <Zielordner> <breite> <hoehe> <kino|hell|retro> <hash,hash,…> [voll]
const { chromium, istIch, adresse, server } = require('./funktion.js');
(async () => {
  const [ziel, w, h, look, hashes, voll] = process.argv.slice(2); require('fs').mkdirSync(ziel, { recursive: true });
  const b = await chromium.launch(), fehler = [];
  await Promise.all(hashes.split(',').map(async x => {
    const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 700, hasTouch: +w < 700, reducedMotion: 'reduce', locale: 'de-AT', timezoneId: 'Europe/Vienna', deviceScaleFactor: voll ? 1 : 2 }), p = await c.newPage();
    await p.addInitScript(istIch, 'a'); await p.addInitScript(l => { if (!localStorage.getItem('dreierlei:stand')) localStorage.setItem('dreierlei:stand', JSON.stringify({ app: { einstellungen: { look: l } }, abende: {}, wuensche: {} })); }, look);
    p.on('console', m => m.type() === 'error' && fehler.push(x + ': ' + m.text())); p.on('pageerror', e => fehler.push(x + ': ' + e.stack)); p.on('requestfailed', r => fehler.push(x + ' fehlt: ' + r.url())); p.on('response', r => r.status() >= 400 && fehler.push(x + ' ' + r.status() + ' ' + r.url()));
    await p.goto(await adresse + '#' + x); await p.waitForTimeout(500); await p.evaluate(l => setzeEinst({ look: l }), look); await p.waitForTimeout(200);
    if (voll) { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); }); await p.waitForTimeout(300); }
    const breit = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (breit[0] > breit[1]) fehler.push(`${x}: zu breit ${breit}`);
    await p.screenshot({ path: `${ziel}/${look}-${x}-${w}.png`, fullPage: !!voll }); await c.close();
  }));
  await b.close(); server.close(); console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
})();
