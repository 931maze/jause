// Kontrast aller sichtbaren Texte gegen ihren wirklichen Hintergrund (nur einfarbige Flächen), alle Tücher, hell und dunkel
const { chromium, adresse, server } = require('./funktion.js');
(async () => { const b = await chromium.launch(), aus = [];
  await Promise.all(['light', 'dark'].map(async f => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: f, reducedMotion: 'reduce', locale: 'de-AT' })).newPage();
    for (const x of ['treffs', 'abend-nr3', 'naechster', 'bilanz', 'neu', 'fotos']) { await p.goto(await adresse + '#' + x); await p.waitForTimeout(350);
      for (const tuch of ['rot', 'gruen', 'blau', 'senf', 'blume', 'rosa', 'minze', 'nacht']) {
        const r = await p.evaluate(t => { document.documentElement.dataset.tuch = t; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
          const rgba = s => { g.clearRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; }, L = ([r, gg, bb]) => { const l = [r, gg, bb].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
          const schlecht = {}; for (const e of document.querySelectorAll('body *')) { if (e.matches('.stempel') || !/[\p{L}\d]/u.test([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('')) || !e.offsetWidth || e.closest('.sr,dialog,noscript') || e.disabled) continue;
            let h = e, bg = null, muster = false; while (h) { const s = getComputedStyle(h); if (s.backgroundImage !== 'none' && !h.matches('.knopf,.kuehlschrank')) { muster = true; break; } const q = rgba(s.backgroundColor); if (q[3] > 250) { bg = q; break; } h = h.parentElement; } if (muster || !bg) continue;
            const s = getComputedStyle(e), v = rgba(s.color), a = L(v), z = L(bg), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), gross = parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700;
            if (k < (gross ? 3 : 4.5)) schlecht[(e.className && e.className.baseVal === undefined ? '.' + e.className : e.tagName) + ' „' + e.textContent.trim().slice(0, 22) + '“'] = +k.toFixed(2); } return schlecht; }, tuch);
        for (const [k, v] of Object.entries(r)) aus.push(`${f} ${x} ${tuch}: ${v} ${k}`); } } }));
  await b.close(); server.close(); console.log(aus.length ? aus.slice(0, 60).join('\n') + '\n' + aus.length + ' Stellen' : 'alles über der Grenze'); })();
