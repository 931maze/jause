// Kontrast aller sichtbaren Texte gegen ihren wirklichen Hintergrund: alle Farben, hell und dunkel, auch von Hand umgestellt.
// Auf dem Abendhimmel zählt die ungünstigste Farbe im Verlauf. Schrift auf Fotos kann das hier nicht messen.
const { chromium, adresse, server } = require('./funktion.js');
const messen = () => {
  const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  const rgba = s => { g.clearRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
  const L = f => { const l = f.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const schlecht = {}; let n = 0;
  for (const e of document.querySelectorAll('body *')) {
    const eigen = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join(''), platz = e.matches('input:not([type=checkbox],[type=range],[type=file]),textarea') && (e.value || e.placeholder), k = e.getBoundingClientRect(), mx = k.x + k.width / 2, my = k.y + k.height / 2;
    if (e.matches('.stempel') || !(/[\p{L}\d]/u.test(eigen) || platz) || !e.offsetWidth || e.closest('.sr,noscript') || e.closest('dialog:not([open])') || e.disabled) continue;
    let h = e, gruende = null;
    while (h) {
      const s = getComputedStyle(h), bild = s.backgroundImage, r = h.getBoundingClientRect(); if (h !== document.body && h !== document.documentElement && (mx < r.left || mx > r.right || my < r.top || my > r.bottom)) { h = h.parentElement; continue; } // steht außerhalb, z. B. „heute“ über dem Strich
      if (bild !== 'none') { gruende = (bild.match(/rgba?\([^)]+\)/g) || []).map(rgba); break; }
      const q = rgba(s.backgroundColor); if (q[3] > 250) { gruende = [q]; break; } h = h.parentElement;
    }
    if (!gruende || !gruende.length || gruende.some(q => q[3] < 250)) continue;
    const s = getComputedStyle(e, platz && !e.value ? '::placeholder' : null), v = L(rgba(s.color)), wert = Math.min(...gruende.map(q => K(v, L(q)))), px = parseFloat(s.fontSize), gross = px >= 24 || px >= 18.66 && +s.fontWeight >= 700; n++;
    if (wert < (gross ? 3 : 4.5)) schlecht[e.tagName + '.' + (typeof e.className === 'string' ? e.className : '') + ' „' + (eigen || platz).trim().slice(0, 22) + '“'] = +wert.toFixed(2);
  }
  return [n, schlecht];
};
(async () => {
  const b = await chromium.launch(), aus = []; let zahl = 0;
  await Promise.all([['light', ''], ['dark', ''], ['light', 'dark'], ['dark', 'light']].map(async ([f, thema]) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: f, reducedMotion: 'reduce', locale: 'de-AT' })).newPage();
    for (const x of ['treffs', 'abend-nr1', 'abend-nr4', 'naechster', 'bilanz', 'neu', 'bearbeiten-nr4', 'fotos', 'probe']) {
      await p.goto(await adresse + '#' + (x === 'probe' ? 'treffs' : x)); await p.waitForTimeout(250);
      if (x === 'probe') await p.evaluate(() => { TUN.probe(); blatt.querySelector('details').open = true; });
      for (const farbe of ['abend', 'blau', 'petrol', 'grau']) {
        await p.evaluate(([fa, t]) => { document.documentElement.dataset.farbe = fa; if (t) document.documentElement.dataset.theme = t; }, [farbe, thema]);
        const [n, r] = await p.evaluate(messen); zahl += n;
        const grund = await p.evaluate(() => getComputedStyle(document.body).backgroundColor), soll = (thema || f) === 'dark' ? 'rgb(18, 17, 23)' : 'rgb(255, 255, 255)';
        if (grund !== soll) aus.push(`${f}/${thema}: Grund ${grund}`);
        for (const [k, v] of Object.entries(r)) aus.push(`${f}/${thema || '–'} ${x} ${farbe}: ${v} ${k}`);
      }
    }
  }));
  await b.close(); server.close(); console.log(aus.length ? aus.slice(0, 60).join('\n') + '\n' + aus.length + ' Stellen' : 'alles über der Grenze', `(${zahl} Messungen)`); process.exitCode = aus.length ? 1 : 0;
})();
