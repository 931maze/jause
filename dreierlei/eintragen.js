/* Eintragen und Bearbeiten, dazu alles rund um Fotos. Der Entwurf liegt in `entwurf`, die Seite wird daraus gezeichnet. */
let entwurf = null;
const frisch = {};           // blob:-Adresse → Bild, das erst beim Speichern hochgeladen wird
const ENTWURF = 'dreierlei:entwurf';

function neuerEntwurf() {
  const { jetzt } = naechsteKoeche(), e = einst(), da = abende().map(a => a.tuch), tuecher = Object.keys(TUECHER);
  return ganz({ id: Speicher.neueId(), neu: true, datum: e.termin && e.termin <= heute() ? e.termin : heute(), bei: e.bei, tuch: tuecher.find(t => !da.includes(t)) || tuecher[da.length % tuecher.length], ...Object.fromEntries(REIHE.map(k => [k, { ...leererGang(), wer: jetzt[k] }])) });
}
/* Angefangenes übersteht ein Neuladen. Nur noch nicht hochgeladene Fotos gehen dabei verloren. */
let merkUhr; const entwurfMerken = () => { clearTimeout(merkUhr); merkUhr = setTimeout(() => { try { entwurf ? localStorage.setItem(ENTWURF, JSON.stringify(entwurf)) : localStorage.removeItem(ENTWURF); } catch (e) { /* gesperrt */ } }, 300); };
function entwurfPruefen(d) {
  if (!d || !d.id || !d.v) return null; const a = ganz(d), gut = f => f && (!f.id.startsWith('blob:') || frisch[f.id]);
  for (const k of REIHE) if (!gut(a[k].foto)) a[k].foto = null; a.fotos = a.fotos.filter(gut); return a;
}
const entwurfHolen = () => { try { return entwurfPruefen(JSON.parse(localStorage.getItem(ENTWURF))); } catch (e) { return null; } };
const setzeFeld = (pfad, wert) => { const t = pfad.split('.'), l = t.pop(); t.reduce((o, x) => o[x], entwurf)[l] = wert; };

/* ── „Carbonara“ → 🍝 und passende Zutaten ── */
function erkenne(text) {
  const t = text.toLowerCase().trim(); if (t.length < 3) return null;
  const r = ERKENNEN.find(([m]) => new RegExp(m).test(t)), u = t.replace(/erdapfel/g, 'erdäpfel').replace(/kürbiskernöl/g, 'kernöl').replace(/süßkartoffel/g, 'batate').replace(/salzburger/g, '');
  const genannt = Object.values(ZUTAT).filter(z => z.such.split(' ').some(w => w.length > 3 && u.includes(w.slice(0, w.length > 7 ? -2 : w.length > 6 ? -1 : 99)))).map(z => z.id);
  if (!r && !genannt.length) return null;
  const e = genannt.map(id => ZUTAT[id].e).find(x => !nurPunkt(x));
  return { emoji: r ? r[1] : e || '🍽️', zutaten: [...new Set([...genannt, ...(r ? r[2].split(' ') : [])])] };
}

/* ── Seite ── */
const leuteWahl = (tu, wer, was, dazu = '') => `<div class="wahl" role="group" aria-label="${was}">${einst().leute.map(p => `<button type="button" data-tu="${tu}" data-wert="${p.id}" aria-pressed="${wer === p.id}" style="--f:${esc(p.farbe)}"><i>${esc(p.emoji)}</i>${esc(p.name)}</button>`).join('')}${dazu}</div>`;
function seiteFormular() {
  const a = entwurf, k = merk.gang, g = a[k];
  return `<div class="tuch vorschau-tisch" data-tuch="${esc(a.tuch)}"><div class="drei">${REIHE.map(x => `<button type="button" class="teller${x === k ? ' dran' : ''}" data-tu="f-gang" data-wert="${x}" aria-label="${GAENGE[x].name}${a[x].name ? ': ' + esc(a[x].name) : ''} eintragen">${tellerInnen(a[x], a.tuch)}</button>`).join('')}</div></div>
  <form class="formular" data-form="abend" novalidate>
    <section class="block" id="block-gang"><h2>Was gab es?</h2><div class="gangtabs" role="group" aria-label="Gang wählen">${REIHE.map(x => `<button type="button" data-tu="f-gang" data-wert="${x}" aria-pressed="${x === k}">${GAENGE[x].name}</button>`).join('')}</div>
      ${gangFelder(a, k, g)}</section>
    <section class="block"><h2>Wann und wo?</h2><div class="zwei-felder"><div><label for="f-datum">Datum</label><input type="date" id="f-datum" data-feld="datum" value="${esc(a.datum)}"></div><div><label for="f-titel">Name für den Abend <small>wenn ihr wollt</small></label><input id="f-titel" data-feld="titel" value="${esc(a.titel)}" maxlength="40" autocomplete="off" placeholder="Taco-Samstag"></div></div>
      <span class="lbl">Gekocht wurde bei</span>${leuteWahl('f-bei', a.bei, 'Gekocht wurde bei')}
      <span class="lbl">Tischtuch</span><div class="stoffe" role="group" aria-label="Tischtuch">${Object.entries(TUECHER).map(([id, t]) => `<button type="button" data-tu="f-tuch" data-wert="${id}" aria-pressed="${a.tuch === id}"><div class="tuch" data-tuch="${id}"></div>${esc(t.name)}</button>`).join('')}</div></section>
    <section class="block"><h2>Wie lief der Abend?</h2>${a.ablauf.map((p, i) => `<div class="eintrag"><input type="time" id="f-z${i}" data-feld="ablauf.${i}.z" value="${esc(p.z)}" aria-label="Uhrzeit"><input class="emo" id="f-e${i}" data-feld="ablauf.${i}.e" value="${esc(p.e)}" aria-label="Emoji"><button type="button" data-tu="f-zeitweg" data-wert="${i}" aria-label="Eintrag löschen">${ic('weg')}</button><input class="txt" id="f-t${i}" data-feld="ablauf.${i}.t" value="${esc(p.t)}" maxlength="140" autocomplete="off" aria-label="Was war da?" placeholder="Was war da?"></div>`).join('')}
      <div class="schnell">${SCHNELL.map(([e, t], i) => `<button type="button" data-tu="f-zeit" data-wert="${i}">${e} ${esc(t)}</button>`).join('')}<button type="button" data-tu="f-zeit" data-wert="">${ic('plus')}Etwas anderes</button></div></section>
    <section class="block"><h2>Fotos vom Abend</h2><p class="leise">Fotos vom selben Tag reihen sich mit ihrer Aufnahmezeit von selbst in den Abend ein.</p>${a.fotos.length ? `<div class="fotoliste">${a.fotos.map((f, i) => `<div><span class="film"><img src="${bildQuelle(f.id)}" alt="${esc(f.text || 'Foto')}"></span><button type="button" class="raus" data-tu="f-fotoweg" data-wert="${i}" aria-label="Foto entfernen">${ic('zu')}</button><input id="f-ft${i}" data-feld="fotos.${i}.text" value="${esc(f.text)}" maxlength="60" autocomplete="off" placeholder="Was sieht man?" aria-label="Bildtext"><input type="time" id="f-fz${i}" data-feld="fotos.${i}.t" value="${esc(f.t)}" aria-label="Aufgenommen um"></div>`).join('')}</div>` : ''}
      <label class="knopf still abstand">${ic('kamera')}Fotos aussuchen${dateiFeld('f-abend', true)}</label></section>
    <section class="block"><h2>Zum Drüberstreuen</h2><label for="f-spruch">Spruch des Abends</label><textarea id="f-spruch" data-feld="spruch.text" maxlength="160" placeholder="Was hat jemand gesagt, das hängen bleibt?">${esc(a.spruch.text)}</textarea>${a.spruch.text ? `<span class="lbl">Gesagt hat es</span>${leuteWahl('f-spruch', a.spruch.wer, 'Gesagt hat es')}` : ''}
      <label for="f-musik">Musik</label><input id="f-musik" data-feld="musik" value="${esc(a.musik)}" maxlength="60" autocomplete="off" placeholder="Was lief beim Kochen?">
      ${REIHE.some(x => a[x].name) ? `<span class="lbl">Goldener Löffel <small>für das beste Gericht</small></span><div class="wahl" role="group" aria-label="Goldener Löffel">${REIHE.filter(x => a[x].name).map(x => `<button type="button" class="ohne" data-tu="f-sieger" data-wert="${x}" aria-pressed="${a.sieger === x}">${esc(a[x].emoji)} ${esc(a[x].name)}</button>`).join('')}</div>` : ''}</section>
    <div class="sichern">${a.neu ? '' : `<button type="button" class="knopf still" data-tu="f-loeschen" aria-label="Treff löschen">${ic('weg')}</button>`}<button class="knopf"${merk.speichert ? ' disabled' : ''}>${merk.speichert ? 'Wird gespeichert …' : ic('haken') + 'Speichern'}</button></div>
  </form>`;
}
function gangFelder(a, k, g) {
  const tipp = erkenne(g.name), fehlt = tipp ? tipp.zutaten.filter(id => !g.zutaten.includes(id)) : [], s = merk.suche.toLowerCase().trim();
  const treffer = Object.entries(ZUTATEN).map(([gruppe, l]) => [gruppe, l.map(z => ZUTAT[z[0]]).filter(z => !s || z.such.includes(s))]).filter(([, l]) => l.length), genau = Object.values(ZUTAT).some(z => z.name.toLowerCase() === s);
  return `<div data-gangfeld="${k}"><label for="f-name">Gericht</label><input id="f-name" data-feld="${k}.name" value="${esc(g.name)}" maxlength="60" autocomplete="off" placeholder="${{ v: 'Bruschetta', h: 'Spaghetti Carbonara', n: 'Tiramisu' }[k]}">
    ${fehlt.length > 1 ? `<div class="tipp"><b aria-hidden="true">${[...new Set(fehlt.map(id => ZUTAT[id].e))].join('')}</b><button type="button" class="textknopf" data-tu="f-tipp">${ic('plus')}${fehlt.length} Zutaten übernehmen</button></div>` : ''}
    <span class="lbl">Gekocht von</span>${leuteWahl('f-wer', g.wer, 'Gekocht von')}
    <span class="lbl">Foto vom Teller</span><div class="bildfeld"><span class="teller">${tellerInnen(g, a.tuch, false)}</span><div>${g.foto ? `<label for="f-zoom">Näher ran</label><input type="range" id="f-zoom" min="1" max="3" step="0.01" data-zahl="${k}.foto.z" value="${+g.foto.z}"><p class="leise klein-text">Zieh das Bild am Teller zurecht.</p><button type="button" class="textknopf" data-tu="f-bildweg">Foto entfernen</button>` : `<label class="knopf still">${ic('kamera')}Foto aussuchen${dateiFeld('f-gang')}</label><p class="leise klein-text">Ohne Foto wird mit Emojis angerichtet.</p>`}</div></div>
    <span class="lbl">Emoji für den Teller</span><div class="emojis" role="group" aria-label="Emoji für den Teller">${[...new Set([...(g.emoji ? [g.emoji] : []), ...TELLER_EMOJI])].map(e => `<button type="button" data-tu="f-emoji" data-wert="${esc(e)}" aria-pressed="${g.emoji === e}">${esc(e)}</button>`).join('')}</div>
    <label for="f-suche">Zutaten</label>${g.zutaten.length ? `<div class="auswahl">${g.zutaten.map(zutat).map(z => `<button type="button" data-tu="f-zutat" data-wert="${esc(z.id)}" aria-label="${esc(z.name)} entfernen">${esc(z.e)} ${esc(z.name)}${ic('zu')}</button>`).join('')}</div>` : ''}
    <input id="f-suche" type="search" data-merk="suche" value="${esc(merk.suche)}" autocomplete="off" placeholder="Zutat suchen oder antippen">
    <div class="vorrat" tabindex="0" aria-label="Zutaten zur Auswahl">${s && !genau ? `<button type="button" class="eigene" data-tu="f-eigene">${ic('plus')}„${esc(merk.suche.trim())}“ als eigene Zutat</button>` : ''}${treffer.map(([gruppe, l]) => `<h4>${esc(gruppe)}</h4><div>${l.map(z => `<button type="button" data-tu="f-zutat" data-wert="${z.id}" aria-pressed="${g.zutaten.includes(z.id)}"><b aria-hidden="true">${z.e}</b>${esc(z.name)}</button>`).join('')}</div>`).join('')}</div>
    <label for="f-notiz">Notiz fürs nächste Mal</label><textarea id="f-notiz" data-feld="${k}.notiz" maxlength="200" placeholder="Mehr Knoblauch. Immer mehr Knoblauch.">${esc(g.notiz)}</textarea></div>`;
}

/* ── Speichern ── */
const speichereAbend = a => { const { nr, neu, beispiel, war, ...d } = a; return Speicher.setze('abende', a.id, d); };
const bilderVon = a => [...REIHE.map(k => a[k].foto).filter(Boolean), ...a.fotos];
async function formularSpeichern() {
  if (merk.speichert) return;
  const a = ganz(JSON.parse(JSON.stringify(entwurf)));
  if (!a.datum) { melde('Das Datum fehlt noch.'); $('#f-datum').focus(); return; }
  if (!REIHE.some(k => a[k].name.trim())) { melde('Ein Gericht braucht der Tisch mindestens.'); $('#f-name').focus(); return; }
  merk.speichert = true; zeichnen();
  try {
    await Speicher.bereit; const vorher = abend(a.id), oben = bilderVon(a).filter(f => f.id.startsWith('blob:')), ids = {};
    let i = 0; for (const f of oben) { if (oben.length > 1) melde(`Foto ${++i} von ${oben.length} wird gespeichert …`, { bleibt: true }); ids[f.id] = ids[f.id] || await Speicher.bildHoch(frisch[f.id]); f.id = ids[f.id]; }
    a.ablauf = a.ablauf.filter(p => p.t.trim()).sort((x, y) => (x.z ? minuten(x.z) : 0) - (y.z ? minuten(y.z) : 0)); if (a.sieger && !a[a.sieger].name) a.sieger = '';
    for (const k of REIHE) { delete a[k].emojiFest; if (a[k].name && !a[k].emoji) a[k].emoji = '🍽️'; }
    if (vorher && a.war) a.fotos.push(...vorher.fotos.filter(f => !a.war.includes(f.id) && !a.fotos.some(x => x.id === f.id))); // inzwischen von wem anderen dazugehängt
    const neuester = !abende()[0] || a.datum >= abende()[0].datum; await speichereAbend(a);
    if (entwurf.neu && neuester && (einst().drehung || einst().termin)) await setzeEinst({ drehung: 0, termin: '', bei: '' });
    if (vorher) { const jetzt = new Set(bilderVon(a).map(f => f.id)); bilderVon(vorher).filter(f => !jetzt.has(f.id) && !f.id.startsWith('b:')).forEach(f => Speicher.bildWeg(f.id)); }
    entwurf = null; entwurfMerken(); merk.speichert = false; melde('Steht am Tisch.'); location.hash = '#abend-' + a.id;
  } catch (e) { merk.speichert = false; zeichnen(); melde('Speichern hat nicht geklappt. ' + (e && e.message || '')); }
}
function formularLoeschen() {
  const a = abend(entwurf.id); if (!a) return; const war = Speicher.stand.abende[a.id];
  entwurf = null; entwurfMerken(); location.hash = '#treffs';
  const p = BEISPIELE.some(b => b.id === a.id) ? Speicher.setze('abende', a.id, { weg: true }) : Speicher.loesche('abende', a.id);
  p.then(() => melde(`„${titelVon(a)}“ ist gelöscht.`, { knopf: 'Rückgängig', tun: () => war ? Speicher.setze('abende', a.id, war) : Speicher.loesche('abende', a.id), danach: () => { if (war) bilderVon(ganz(war)).filter(f => !f.id.startsWith('b:')).forEach(f => Speicher.bildWeg(f.id)); } }), () => melde('Löschen hat nicht geklappt.'));
}

/* ── Fotos ── */
/* Aufnahmezeit aus dem JPEG lesen (EXIF, Feld 0x9003). Gibt { datum, zeit } oder null. */
async function aufnahmezeit(datei) {
  try {
    const v = new DataView(await datei.slice(0, 262144).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return null;
    for (let p = 2; p < v.byteLength - 12; p += 2 + v.getUint16(p + 2)) {
      if (v.getUint8(p) !== 0xFF) return null; if (v.getUint16(p) !== 0xFFE1 || v.getUint32(p + 4) !== 0x45786966) continue;
      const t = p + 10, le = v.getUint16(t) === 0x4949, u16 = o => v.getUint16(t + o, le), u32 = o => v.getUint32(t + o, le);
      const suche = (ifd, feld) => { for (let i = 0; i < u16(ifd); i++) { const e = ifd + 2 + i * 12; if (u16(e) === feld) return u32(e + 8); } return 0; };
      const exif = suche(u32(4), 0x8769), ort = exif && suche(exif, 0x9003); if (!ort) return null;
      const z = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/.exec(String.fromCharCode(...new Uint8Array(v.buffer, t + ort, 16))); return z && { datum: `${z[1]}-${z[2]}-${z[3]}`, zeit: z[4] };
    }
  } catch (e) { /* kein lesbares EXIF */ }
  return null;
}
/* Höchstens 1600 Pixel, neu gespeichert als JPEG. Aufnahmeort und andere versteckte Angaben fallen dabei weg. */
async function verkleinern(datei) {
  const url = URL.createObjectURL(datei), b = new Image(); b.src = url;
  try { await b.decode(); } catch (e) { throw new Error('Dieses Bild kann der Browser nicht öffnen.'); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  const f = Math.min(1, 1600 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(b.naturalWidth * f); c.height = Math.round(b.naturalHeight * f);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return new Promise((ok, nein) => c.toBlob(x => x ? ok(x) : nein(new Error('Dieses Bild ließ sich nicht verkleinern.')), 'image/jpeg', .82));
}
const folgetag = s => { const d = alsTag(s); d.setDate(d.getDate() + 1); return isoTag(d); };
const passtZu = (a, z) => z && (z.datum === a.datum || z.datum === folgetag(a.datum) && z.zeit < '08:00');

async function dateienAnnehmen(dateien, ziel) {
  if (!ziel.startsWith('f-')) await Speicher.bereit;
  const id = wohin()[1], da = [], pro = {}; let i = 0, fehler = '';
  for (const d of dateien) {
    if (dateien.length > 1) melde(`Foto ${++i} von ${dateien.length} …`, { bleibt: true });
    try { const zeit = await aufnahmezeit(d), blob = await verkleinern(d); da.push({ zeit, blob }); } catch (e) { fehler = e.message; }
  }
  if (!da.length) { melde(fehler || 'Das war kein Bild.'); return; }
  try {
    if (ziel.startsWith('f-')) {
      if (!entwurf) return;
      for (const { zeit, blob } of da) { const url = URL.createObjectURL(blob); frisch[url] = blob; if (ziel === 'f-gang') entwurf[merk.gang].foto = { id: url, z: 1.15, x: 50, y: 50 }; else entwurf.fotos.push({ id: url, text: '', t: passtZu(entwurf, zeit) ? zeit.zeit : '' }); }
      entwurfMerken(); zeichnen(); meldeWeg(); if (fehler) melde(fehler); return;
    }
    if (REIHE.includes(ziel)) { const neu = await Speicher.bildHoch(da[0].blob), a = abend(id); a[ziel].foto = { id: neu, z: 1.15, x: 50, y: 50 }; await speichereAbend(a); melde('Das Foto liegt am Teller.'); return; }
    /* Vom Kühlschrank aus sucht sich jedes Foto über das Aufnahmedatum seinen Abend, sonst kommt es zum neuesten. */
    const l = abende(); if (!l.length) { melde('Zuerst braucht es einen Treff, zu dem die Fotos gehören.'); return; }
    for (const { zeit, blob } of da) { const a = ziel === 'abend' ? abend(id) : l.find(x => passtZu(x, zeit)) || l[0]; (pro[a.id] = pro[a.id] || []).push({ id: await Speicher.bildHoch(blob), text: '', t: passtZu(a, zeit) ? zeit.zeit : '' }); }
    for (const [aid, neu] of Object.entries(pro)) { const a = abend(aid); a.fotos = [...a.fotos, ...neu]; await speichereAbend(a); }
    melde((da.length === 1 ? 'Foto hängt' : da.length + ' Fotos hängen') + ' bei ' + aufzaehlen(Object.keys(pro).map(x => `„${titelVon(abend(x))}“`)) + '.' + (fehler ? ' Eines ging nicht auf.' : ''));
  } catch (e) { melde('Das Foto ließ sich nicht speichern. ' + (e && e.message || '')); }
}

/* Bild am Teller mit dem Finger zurechtrücken */
addEventListener('pointerdown', ev => {
  const e = ev.target.closest('.bildfeld .essen.bild'); if (!e || !entwurf) return; ev.preventDefault();
  const f = entwurf[merk.gang].foto, b = $('img', e), r = e.getBoundingClientRect(), v = b.naturalWidth / b.naturalHeight, start = { ...f }, grenze = x => Math.min(100, Math.max(0, x));
  const zug = m => { const wx = f.z * Math.max(1, v) - 1, wy = f.z * Math.max(1, 1 / v) - 1; if (wx > .02) f.x = Math.round(grenze(start.x - (m.clientX - ev.clientX) / r.width / wx * 100)); if (wy > .02) f.y = Math.round(grenze(start.y - (m.clientY - ev.clientY) / r.height / wy * 100)); zeichnen(); };
  const aus = () => { removeEventListener('pointermove', zug); removeEventListener('pointerup', aus); removeEventListener('pointercancel', aus); entwurfMerken(); };
  addEventListener('pointermove', zug); addEventListener('pointerup', aus); addEventListener('pointercancel', aus);
});
