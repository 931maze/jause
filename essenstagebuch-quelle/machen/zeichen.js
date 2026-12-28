// App-Symbol: drei Teller in den Farben der drei Gänge. Aufruf: node zeichen.js
const { chromium } = require('playwright'), path = require('path');
const teller = (x, y, farbe) => `<circle cx="${x}" cy="${y}" r="37" fill="${farbe}"/><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="#0e0d0d" stroke-opacity=".34" stroke-width="4"/>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const g of [180, 64]) {
    await p.setViewportSize({ width: g, height: g });
    await p.setContent(`<body style="margin:0"><svg viewBox="0 0 180 180" width="${g}" height="${g}" style="display:block;background:#0e0d0d">${teller(90, 54, '#1fa390')}${teller(49, 124, '#dd5a3c')}${teller(131, 124, '#8f7be0')}</svg>`);
    await p.screenshot({ path: path.join(__dirname, `../../dreierlei/bilder/zeichen-${g}.png`) });
  }
  await b.close();
})();
