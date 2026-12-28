// Kontrast aller sichtbaren Texte in allen drei Looks. Auf Flächen wird gegen die wirkliche Hintergrundfarbe gerechnet.
// Liegt Schrift auf einem Foto oder Verlauf, wird die Seite ohne Schrift fotografiert und nachgemessen: Es zählt die Stelle, an der es fast am schlechtesten ist (95 %).
const { chromium, istIch, adresse, server } = require('./funktion.js');
const messen = ganz => {
  const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  const rgba = s => { g.clearRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
  const L = f => { const l = f.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const foto = '.kino .wort, .sichern', schlecht = {}, bilder = []; let n = 0;
  for (const e of (document.querySelector('dialog[open]') || document.body).querySelectorAll('*')) {
    const eigen = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join(''), platz = e.matches('input:not([type=checkbox],[type=range],[type=file]),textarea') && (e.value || e.placeholder), k = e.getBoundingClientRect(), mx = k.x + k.width / 2, my = k.y + k.height / 2;
    if (e.matches('.stempel') || !(/[\p{L}\d]/u.test(eigen) || platz) || !e.offsetWidth || e.closest('.sr,noscript') || e.closest('dialog:not([open])') || e.disabled) continue;
    const s = getComputedStyle(e, platz && !e.value ? '::placeholder' : null), px = parseFloat(s.fontSize), grenze = px >= 24 || px >= 18.66 && +s.fontWeight >= 700 ? 3 : 4.5, was = e.tagName + '.' + (typeof e.className === 'string' ? e.className : '') + ' „' + (eigen || platz).trim().slice(0, 22) + '“';
    let h = e, grund = null, halb = [];
    while (h) {
      const s = getComputedStyle(h), r = h.getBoundingClientRect(); if (h !== document.body && h !== document.documentElement && (mx < r.left || mx > r.right || my < r.top || my > r.bottom)) { h = h.parentElement; continue; } // steht außerhalb, z. B. „heute“ über dem Strich
      const q = rgba(s.backgroundColor); if (q[3] > 250) { grund = q; break; } if (q[3] > 5) halb.push(q); if (h.matches(foto)) break; h = h.parentElement;
    }
    if (!grund) { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(); bilder.push({ x: t.x, y: t.y + (ganz ? scrollY : 0), w: t.width, h: t.height, farbe: L(rgba(s.color)), grenze, was }); continue; }
    for (const q of halb.reverse()) grund = grund.map((v, i) => i < 3 ? v + (q[i] - v) * q[3] / 255 : 255);
    const farbe = rgba(s.color), deckt = s.opacity === '' ? 1 : +s.opacity; for (let i = 0; i < 3; i++) farbe[i] = grund[i] + (farbe[i] - grund[i]) * deckt;
    const wert = K(L(farbe), L(grund)); n++; if (wert < grenze) schlecht[was] = +wert.toFixed(2);
  }
  return [n, schlecht, bilder];
};
/* Bild der Seite ohne Schrift auswerten */
const nachmessen = async ([daten, l]) => {
  const b = await createImageBitmap(await (await fetch('data:image/png;base64,' + daten)).blob()), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0);
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  return l.map(t => { const w = Math.max(1, Math.round(t.w)), h = Math.max(1, Math.round(t.h)), d = g.getImageData(Math.round(t.x), Math.round(t.y), w, h).data, k = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) k.push(K(t.farbe, .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]))); k.sort((a, b) => a - b); return [t.was, +(k[Math.floor(k.length * .05)] || 0).toFixed(2), t.grenze]; });
};
(async () => {
  const b = await chromium.launch(), aus = []; let zahl = 0, fotos = 0;
  await Promise.all(['kino', 'hell', 'retro'].map(async look => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: look === 'kino' ? 'light' : 'dark', reducedMotion: 'reduce', locale: 'de-AT', timezoneId: 'Europe/Vienna' })).newPage(); await p.addInitScript(istIch, 'a'); await p.clock.install({ time: new Date('2026-12-26T21:40:00+01:00') });
    await p.goto(await adresse); await p.waitForTimeout(250); await p.evaluate(l => setzeEinst({ look: l, termin: '2027-01-16', bei: 'c' }), look);
    for (const x of ['treffs', 'abend-nr1', 'abend-nr2', 'abend-nr3', 'abend-nr4', 'naechster', 'bilanz', 'neu', 'bearbeiten-nr4', 'fotos', 'schreiben-nr3', 'schreiben-nr4', 'zettel', 'person', 'umschlag', 'gross', 'film0', 'film1', 'film5', 'film11', 'film12', 'meldung']) {
      await p.goto(await adresse + '#' + (/^(zettel|person|umschlag|gross|film|meldung)/.test(x) ? 'abend-nr4' : x)); await p.waitForTimeout(200);
      await p.evaluate(x => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (x === 'zettel') { TUN.probe(); blatt.querySelector('details').open = true; } if (x === 'person') TUN.person('b'); if (x === 'umschlag') TUN.umschlag(); if (x === 'gross') TUN.gross('b:teelichter'); if (x === 'meldung') melde('Foto gelöscht.', { knopf: 'Rückgängig' }); if (x.startsWith('film')) { TUN.film('nr4'); merk.film = +x.slice(4); filmZeichnen(); } }, x);
      await p.evaluate(async () => { const l = [...document.images]; l.forEach(i => { i.loading = 'eager'; }); await Promise.all(l.map(i => i.decode().catch(() => {}))); await document.fonts.ready; });
      const ganz = !/^(zettel|person|umschlag|gross|film)/.test(x), [n, r, l] = await p.evaluate(messen, ganz); zahl += n; for (const [k, v] of Object.entries(r)) aus.push(`${look} ${x}: ${v} ${k}`);
      if (l.length) { await p.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important}.ic,.stempel,.menue{visibility:hidden!important}' }).then(async s => { const bild = (await p.screenshot({ fullPage: ganz })).toString('base64'); await s.evaluate(e => e.remove()); for (const [was, wert, grenze] of await p.evaluate(nachmessen, [bild, l])) { fotos++; if (wert < grenze) aus.push(`${look} ${x} (auf Foto): ${wert} ${was}`); } }); }
    }
  }));
  await b.close(); server.close(); console.log(aus.length ? aus.slice(0, 60).join('\n') + '\n' + aus.length + ' Stellen' : 'alles über der Grenze', `(${zahl} Messungen auf Flächen, ${fotos} auf Fotos)`); process.exitCode = aus.length ? 1 : 0;
})();
