// App-Symbol: drei Streifen in den drei Tönen. Aufruf: node zeichen.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [g, luft] of [[180, 4], [64, 2]]) {
    await p.setViewportSize({ width: g, height: g });
    await p.setContent(`<body style="margin:0;background:#fff"><div style="display:grid;grid-template-columns:1fr 1.45fr 1fr;gap:${luft}px;height:${g}px"><i style="background:#f0a67c"></i><i style="background:#b0476f"></i><i style="background:#2f2d73"></i></div>`);
    await p.screenshot({ path: path.join(__dirname, `../../dreierlei/bilder/zeichen-${g}.png`) });
  }
  await b.close();
})();
