// App-Symbol (drei Teller in den Farben der drei Gänge) und das Bild, das beim Verschicken vom Link erscheint. Aufruf: node zeichen.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), APP = path.join(__dirname, '../app') + '/', b64 = f => fs.readFileSync(APP + f).toString('base64');
const teller = (x, y, farbe) => `<circle cx="${x}" cy="${y}" r="37" fill="${farbe}"/><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="#0e0d0d" stroke-opacity=".34" stroke-width="4"/>`;
const drei = teller(90, 54, '#1fa390') + teller(49, 124, '#dd5a3c') + teller(131, 124, '#8f7be0');
/* Der Umschlag vom Buch. Manche Programme zeigen nur das mittlere Quadrat, darum steht alles Wichtige in der Mitte. */
const umschlag = `<style>@font-face{font-family:Stift;src:url(data:font/woff2;base64,${b64('fonts/stift.woff2')})}
body{margin:0;width:1200px;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:38px;padding-left:34px;box-sizing:border-box;background:#1e1c1b url(data:image/webp;base64,${b64('bilder/leinen.webp')}) 0 0/320px;box-shadow:inset 56px 0 0 rgba(0,0,0,.3),inset 58px 0 0 rgba(255,255,255,.06),inset 64px 0 6px rgba(0,0,0,.45)}
svg{width:216px;height:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
div{padding:22px 48px 30px;background:#f5f0e4;color:#1b1a17;outline:2px solid #b7a98a;outline-offset:-13px;box-shadow:0 12px 26px -8px #000;font:400 104px/1 Stift}</style><svg viewBox="8 14 164 150">${drei}</svg><div>Essenstagebuch</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const g of [180, 64]) {
    await p.setViewportSize({ width: g, height: g });
    await p.setContent(`<body style="margin:0"><svg viewBox="0 0 180 180" width="${g}" height="${g}" style="display:block;background:#0e0d0d">${drei}</svg>`);
    await p.screenshot({ path: APP + `bilder/zeichen-${g}.png` });
  }
  await p.setViewportSize({ width: 1200, height: 630 }); await p.setContent(umschlag); await p.evaluate(() => document.fonts.load('104px Stift')); await p.waitForTimeout(200);
  await p.screenshot({ path: APP + 'bilder/vorschau.jpg', type: 'jpeg', quality: 86 });
  await b.close();
})();
