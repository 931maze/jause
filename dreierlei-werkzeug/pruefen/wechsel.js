// Seitenwechsel mit laufenden Übergängen: Scrollstand, Fokus, schnelles Tippen
const { chromium, pruef, ende, AUS, adresse } = require('./funktion.js');
(async () => { const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'de-AT', deviceScaleFactor: 1 }), p = await c.newPage(); p.fehler = []; p.on('console', m => m.type() === 'error' && p.fehler.push(m.text())); p.on('pageerror', e => p.fehler.push(e.stack));
  await p.goto(await adresse); await p.waitForTimeout(500);
  await p.locator('.karte').first().click(); await p.waitForTimeout(130); await p.screenshot({ path: AUS + 'w1.png' }); await p.waitForTimeout(900);
  pruef('Abend offen', await p.locator('#kopf h1').innerText() === 'Krampus-Schmaus'); pruef('oben', await p.evaluate(() => scrollY) === 0); pruef('Namen wieder weg', await p.evaluate(() => $$('.teller').every(t => !t.style.viewTransitionName))); pruef('Fokus im Inhalt', await p.evaluate(() => document.activeElement.id) === 'inhalt');
  await p.locator('.tisch .teller').nth(2).click(); await p.waitForTimeout(1200); pruef('Teller springt zum Gang', await p.evaluate(() => Math.abs($('#gang-n').getBoundingClientRect().top)) < 60, String(await p.evaluate(() => $('#gang-n').getBoundingClientRect().top)));
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(100); await p.goBack(); await p.waitForTimeout(900); pruef('zurück', await p.locator('.karte').count() === 4);
  await p.evaluate(() => scrollTo(0, 1300)); await p.waitForTimeout(150); await p.locator('.karte').nth(2).click(); await p.waitForTimeout(900); await p.locator('.leiste a').first().click(); await p.waitForTimeout(900); const y = await p.evaluate(() => scrollY); pruef('Scrollstand gemerkt', Math.abs(y - 1300) < 60, String(y));
  await p.locator('#tabs a').nth(0).click(); await p.waitForTimeout(900); pruef('nochmal Treffs = nach oben', await p.evaluate(() => scrollY) < 5, String(await p.evaluate(() => scrollY)));
  await p.locator('#tabs a').nth(3).click(); await p.waitForTimeout(700); await p.locator('[data-tu=drehen]').click(); await p.waitForTimeout(350); await p.screenshot({ path: AUS + 'w2.png' }); await p.waitForTimeout(900); await p.screenshot({ path: AUS + 'w3.png' });
  for (const i of [1, 4, 0, 3, 1]) { await p.locator('#tabs a').nth(i).click(); await p.waitForTimeout(60); } await p.waitForTimeout(900); pruef('schnelles Tippen', await p.locator('.schild').count() === 1);
  await ende(b, 'Seitenwechsel:', [p]); })();
