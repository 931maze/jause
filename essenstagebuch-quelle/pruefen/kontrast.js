// Ist jede Schrift gut lesbar? Auf Flächen wird gegen die wirkliche Hintergrundfarbe gerechnet.
// Liegt Schrift auf einem Foto, einem Verlauf oder dem Karton, wird die Seite ohne Schrift fotografiert und nachgemessen: Es zählt die Stelle, an der es fast am schlechtesten ist (95 %).
const { chromium, verbinde, neu, auf, ende, pruef } = require('./funktion.js');
/* menue = nur die Leiste unten (die steht fest am Schirm), sonst alles andere */
const messen = ([ganz, menue]) => {
  const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  const rgba = s => { g.clearRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
  const L = f => { const l = f.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const foto = '.wort, .sichern', schlecht = {}, bilder = []; let n = 0;
  for (const e of (document.querySelector('dialog[open]') || document.body).querySelectorAll('*')) {
    const eigen = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join(''), platz = e.matches('input:not([type=checkbox],[type=range],[type=file]),textarea') && (e.value || e.placeholder), k = e.getBoundingClientRect(), mx = k.x + k.width / 2, my = k.y + k.height / 2;
    if (e.matches('.stempel') || !(/[\p{L}\d]/u.test(eigen) || platz) || !e.offsetWidth || e.closest('.sr,noscript') || e.closest('dialog:not([open])') || e.disabled || !!e.closest('.menue') !== menue) continue;
    const s = getComputedStyle(e, platz && !e.value ? '::placeholder' : null), px = parseFloat(s.fontSize), grenze = px >= 24 || px >= 18.66 && +s.fontWeight >= 700 ? 3 : 4.5, was = e.tagName + '.' + (typeof e.className === 'string' ? e.className : '') + ' „' + (eigen || platz).trim().slice(0, 22) + '“';
    let h = e, grund = null, halb = [];
    while (h) {
      const s = getComputedStyle(h), r = h.getBoundingClientRect(); if (h !== document.body && h !== document.documentElement && (mx < r.left || mx > r.right || my < r.top || my > r.bottom)) { h = h.parentElement; continue; } // steht außerhalb, z. B. „heute“ über dem Strich
      const q = rgba(s.backgroundColor); if (s.backgroundImage !== 'none' && h !== e) break; if (q[3] > 250) { grund = q; break; } if (q[3] > 5) halb.push(q); if (h.matches(foto)) break; h = h.parentElement;
    }
    if (!grund) { for (const k of e.childNodes) if (k.nodeType === 3 && /[\p{L}\d]/u.test(k.data)) { const r = document.createRange(); r.selectNodeContents(k); for (const t of r.getClientRects()) if (t.width > 1 && t.right > 0 && t.left < innerWidth) bilder.push({ x: Math.max(0, t.x), y: t.y + (ganz ? scrollY : 0), w: Math.min(t.width, innerWidth - Math.max(0, t.x)), h: t.height, farbe: L(rgba(s.color)), grenze, was }); } continue; }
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
  await verbinde('beispiele'); const b = await chromium.launch(), aus = [], seiten = []; let zahl = 0, fotos = 0;
  const messe = async (liste, hell) => {
    const p = await neu(b, { colorScheme: hell, isMobile: false, hasTouch: false }); seiten.push(p); await auf(p, ''); await p.addStyleTag({ content: '.vorrat{max-height:none!important}.sichern{position:static!important}' }); // ganz zeigen, sonst wird gemessen, was gerade weggescrollt oder verdeckt ist
    for (const x of liste) {
      await p.setViewportSize({ width: 390, height: /^(plus|einst|person)$/.test(x) ? 1700 : 844 });
      await p.evaluate(x => { location.hash = '#' + x; }, /^(plus|einst|person|umschlag|gross|film|meldung|achtung|lage|code)/.test(x) ? 'abend-nr4' : x); await p.waitForTimeout(150);
      await p.evaluate(x => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (x === 'plus') TUN.plus(); if (x === 'einst') { TUN.einst(); } if (x === 'person') TUN.person('b'); if (x === 'umschlag') TUN.umschlag(); if (x === 'gross') TUN.gross('b-teelichter'); if (x === 'meldung') melde('Foto gelöscht.', { knopf: 'Rückgängig' }); if (x === 'lage') $('#lage').textContent = 'Gerade keine Verbindung. Du siehst den letzten Stand.'; if (x === 'code') return Speicher.mitCode('falsch-falsch'); if (x.startsWith('film')) { TUN.film('nr4'); merk.film = +x.slice(4); filmZeichnen(); } }, x);
      if (x === 'bearbeiten-nr4') await p.locator('[data-tu=f-loeschen]').click();
      await p.evaluate(async () => { for (const d of document.querySelectorAll('details')) d.open = true; scrollTo(0, 0); bilderHolen(); await new Promise(r => setTimeout(r, 200)); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); await document.fonts.ready; });
      const zettel = /^(plus|einst|person|umschlag|gross|film)/.test(x);
      for (const [ganz, menue] of zettel ? [[false, false]] : [[true, false], [false, true]]) {
        const [n, r, l] = await p.evaluate(messen, [ganz, menue]); zahl += n; for (const [k, v] of Object.entries(r)) aus.push(`${x}: ${v} ${k}`); if (!l.length) continue;
        const s = await p.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important}::placeholder{color:transparent!important}.ic,.stempel,.menue .plus{visibility:hidden!important}' + (menue ? '' : '.menue,.meldung{visibility:hidden!important}') }), bild = (await p.screenshot({ fullPage: ganz })).toString('base64'); await s.evaluate(e => e.remove());
        for (const [was, wert, grenze] of await p.evaluate(nachmessen, [bild, l])) { fotos++; if (wert < grenze) aus.push(`${x} (nachgemessen): ${wert} ${was}`); }
      }
    }
  };
  await Promise.all([messe(['treffs', 'abend-nr1', 'abend-nr2', 'abend-nr3', 'abend-nr4', 'naechster', 'bilanz'], 'light'), messe(['neu', 'dazu-nr4', 'gericht-nr4-v', 'bearbeiten-nr4', 'anlegen', 'fotos', 'schreiben-nr3', 'schreiben-nr4'], 'dark'), messe(['plus', 'einst', 'person', 'umschlag', 'gross', 'meldung', 'lage', 'code'], 'light'), messe(['film0', 'film1', 'film3', 'film5', 'film10', 'film12', 'film13'], 'dark')]);
  pruef('Alles gut lesbar', !aus.length, '\n' + [...new Set(aus)].slice(0, 60).join('\n')); console.log(`${zahl} Stellen gerechnet, ${fotos} nachgemessen`); await ende(b, 'Lesbarkeit:', seiten);
})();
