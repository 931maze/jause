/* Eintragen: jeder sein Gericht, dazu Treff, Sätze und Fotos. Was man gerade ausfüllt, liegt in `entwurf`, die Seite wird daraus gezeichnet. */
let entwurf = null, entwurfUhr = 0;
/* Angefangenes übersteht ein Neuladen, samt den Fotos. Nach zwei Tagen ist es kein Entwurf mehr, sondern vergessen. */
const entwurfMerken = () => { clearTimeout(entwurfUhr); entwurfUhr = setTimeout(() => Speicher.halten('entwurf', entwurf && { ...entwurf, stand: Date.now() }), 300); };
const FELDER = { gericht: ['gang', 'wer', 'name', 'emoji', 'zutaten', 'foto', 'notiz'], treff: ['datum', 'titel', 'bei', 'spruch', 'musik', 'sieger'] };
function entwurfFuer(seite, id) {
  const weg = location.hash; if (entwurf && entwurf.weg === weg) return;
  const alt = Speicher.lesen('entwurf'); entwurf = alt && alt.weg === weg && Date.now() - alt.stand < 1728e5 ? alt : { ...(seite === 'gericht' ? altesGericht(id) : seite === 'anlegen' ? neuerTreff() : seite === 'bearbeiten' ? alterTreff(id) : neuesGericht(id)), weg };
  merk.suche = ''; merk.sicher = false; if (entwurf === alt) fotosPruefen(entwurf);
}
/* Nach dem Neuladen: Fotos, die der Browser nicht behalten hat, fliegen aus dem Entwurf. */
async function fotosPruefen(d) {
  const weg = []; for (const id of d.bilder) if (!await Speicher.hatBild(id)) weg.push(id); if (!weg.length || d !== entwurf) return;
  d.bilder = d.bilder.filter(id => !weg.includes(id)); if (d.fotos) d.fotos = d.fotos.filter(f => !weg.includes(f.id)); if (d.foto && weg.includes(d.foto.id)) d.foto = null; zeichnen();
}
const setzeFeld = (pfad, wert) => { const t = pfad.split('.'), l = t.pop(); t.reduce((o, x) => o[x], entwurf)[l] = wert; };
const kopie = x => JSON.parse(JSON.stringify(x)), gleich = (x, y) => JSON.stringify(x) === JSON.stringify(y);
/* Was sich beim Bearbeiten geändert hat (war = so lag es in der Ablage). Nur das wird gespeichert: Vielleicht schreibt gerade wer anderer am selben Eintrag. */
const anders = d => Object.fromEntries(FELDER[d.art].filter(k => !gleich(d[k], d.war[k])).map(k => [k, typeof d[k] === 'string' ? d[k].trim() : d[k]]));
/* Steht schon etwas drin, um das es schade wäre? */
const voll = d => d.war ? Object.keys(anders(d)).length > 0 : !!(d.name || d.titel || d.notiz || d.bilder.length || (d.zutaten || []).length);

/* ── „Carbonara“ → 🍝 und passende Zutaten ── */
function erkenne(text) {
  const t = text.toLowerCase().trim(); if (t.length < 3) return null;
  const r = ERKENNEN.find(([m]) => new RegExp(m).test(t)), u = t.replace(/erdapfel/g, 'erdäpfel').replace(/kürbiskernöl/g, 'kernöl').replace(/süßkartoffel/g, 'batate').replace(/salzburger/g, '');
  const genannt = Object.values(ZUTAT).filter(z => z.such.split(' ').some(w => w.length > 3 && u.includes(w.slice(0, w.length > 7 ? -2 : w.length > 6 ? -1 : 99)))).map(z => z.id);
  if (!r && !genannt.length) return null;
  const e = genannt.map(id => ZUTAT[id].e).find(x => !nurPunkt(x));
  return { emoji: r ? r[1] : e || '🍽️', zutaten: [...new Set([...genannt, ...(r ? r[2].split(' ') : [])])] };
}

/* ── Treff ── */
/* Ist ein Abend ausgemacht und noch nicht eingetragen, geht es wohl um den. */
const treffTag = () => { const t = einst().termin; return t && t <= abendHeute() && !abende().some(a => a.datum >= t) ? t : abendHeute(); };
const neuerTreff = () => ({ art: 'treff', neu: true, datum: treffTag(), titel: '', bei: einst().bei, bilder: [] });
function alterTreff(id) { const a = abend(id), t = kopie(Object.fromEntries(FELDER.treff.map(k => [k, a[k]]))); return { ...t, art: 'treff', id, war: kopie(t), bilder: [] }; }
/* Ein Tag, ein Treff: Fangen zwei zugleich an, landen beide beim selben, weil der Tag in der Kennung steckt. Leere Felder überschreiben nichts. */
function treffAnlegen(l, d) {
  const S = Speicher.stand.abende, e = einst(), da = abende().find(a => a.datum === d.datum), neuester = !abende()[0] || d.datum > abende()[0].datum;
  let id = da ? da.id : 't' + d.datum, n = 1; while (!da && S[id] && S[id].datum) id = `t${d.datum}-${++n}`;
  l.push(['abende', id, { datum: d.datum, ...(d.titel.trim() && { titel: d.titel.trim() }), ...(d.bei && { bei: d.bei }), ...(!da && { zeit: Date.now(), ...(neuester && { plan: naechsteKoeche() }) }) }]);
  if (!da && neuester && (e.drehung || e.termin || e.bei)) l.push(['app', 'einstellungen', { drehung: 0, termin: '', bei: '' }]);
  return id;
}
const leuteWahl = (tu, wer, was) => `<div class="wahl-reihe" role="group" aria-label="${was}">${leute().map(p => `<button type="button" data-tu="${tu}" data-wert="${esc(p.id)}" aria-pressed="${wer === p.id}">${esc(p.emoji)} ${esc(p.name)}</button>`).join('')}</div>`;
const wannUndWo = t => `<div class="zwei-felder"><div><label for="f-datum">Wann war das?</label><input type="date" id="f-datum" data-feld="datum" value="${esc(t.datum)}"></div><div><label for="f-titel">Name für den Abend <small>wenn du magst</small></label><input id="f-titel" data-feld="titel" value="${esc(t.titel)}" maxlength="40" autocomplete="off" placeholder="Taco-Samstag"></div></div><span class="lbl">Gekocht wurde bei</span>${leuteWahl('f-bei', t.bei, 'Gekocht wurde bei')}`;
const sichernHtml = (was, text = 'Speichern', achtung = '') => `${merk.sicher && achtung ? `<p class="achtung" role="alert">${achtung}</p>` : ''}<div class="sichern">${was ? `<button type="button" class="knopf still" data-tu="f-loeschen"${merk.sicher ? '' : ` aria-label="${was} löschen"`}>${merk.sicher ? 'Ja, löschen' : ic('weg')}</button>` : ''}<button class="knopf">${ic('haken')}${text}</button></div>`;
/* Ein Treff gehört allen. Wer ihn löscht, soll vorher sehen, was damit alles verschwindet. */
const allesVon = a => { const n = [[a.gerichte.length, 'Gericht', 'Gerichte'], [a.gerichte.filter(g => g.foto).length + a.fotos.length, 'Foto', 'Fotos'], [a.ablauf.length, 'Moment', 'Momente'], [saetze(a).length, 'Eintrag', 'Einträge']].filter(x => x[0]).map(([n, eins, viele]) => `${n}\u00a0${n === 1 ? eins : viele}`); return `„${esc(titelVon(a))}“ wirklich löschen?${n.length ? ` Damit verschwinden auch ${aufzaehlen(n)}, bei allen.` : ''}`; };
function seiteTreff() {
  const t = entwurf, a = abend(t.id), mit = a ? a.gerichte : [];
  return `<header class="band seitenkopf"><h1>${t.neu ? 'Neuer Treff' : 'Treff bearbeiten'}</h1>${t.neu ? '<p class="leise">Lege den Abend an, dann gibt jeder sein Gericht und seine Fotos dazu.</p>' : ''}</header>
  <form class="formular" data-form="treff" novalidate><section class="block">${wannUndWo(t)}</section>
    ${t.neu ? '' : `<section class="block"><h2>Und sonst?</h2><label for="f-spruch">Spruch des Abends</label><textarea id="f-spruch" data-feld="spruch.text" maxlength="160" placeholder="Was hat jemand gesagt, das hängen bleibt?">${esc(t.spruch.text)}</textarea>${t.spruch.text ? `<span class="lbl">Gesagt hat es</span>${leuteWahl('f-spruch', t.spruch.wer, 'Gesagt hat es')}` : ''}
      <label for="f-musik">Musik</label><input id="f-musik" data-feld="musik" value="${esc(t.musik)}" maxlength="60" autocomplete="off" placeholder="Was lief beim Kochen?">
      ${mit.length ? `<span class="lbl">Goldener Löffel <small>für das beste Gericht</small></span><div class="wahl-reihe" role="group" aria-label="Goldener Löffel">${mit.map(g => `<button type="button" data-tu="f-sieger" data-wert="${esc(g.id)}" aria-pressed="${t.sieger === g.id}">${esc(g.emoji)} ${esc(g.name)}</button>`).join('')}</div>` : ''}</section>`}
    ${sichernHtml(t.neu ? '' : 'Treff', t.neu ? 'Treff anlegen' : 'Speichern', a && allesVon(a))}</form>`;
}
function treffSpeichern() {
  const t = entwurf; if (!t.datum) { melde('Das Datum fehlt noch.'); $('#f-datum').focus(); return; }
  if (t.neu) { const l = [], id = treffAnlegen(l, t); Speicher.schreibe(l); fertig('#abend-' + id, 'Angelegt. Jetzt kann jeder sein Gericht dazugeben.'); return; }
  if (voll(t)) Speicher.setze('abende', t.id, anders(t)); fertig('#abend-' + t.id, 'Gespeichert.');
}

/* ── Gericht ── */
function neuesGericht(id) {
  const da = abend(id) || abende().find(a => a.datum === treffTag()), w = merk.fuer || ich(); merk.fuer = '';
  const g = { ...neuerTreff(), art: 'gericht', id: Speicher.neueId(), abend: da ? da.id : '', wer: w, name: '', emoji: '', zutaten: [], foto: null, notiz: '', fotos: [] }; g.gang = gangFuer(g); return g;
}
function altesGericht(id) { const g = kopie(gericht(id)); return { ...g, art: 'gericht', war: Object.fromEntries(FELDER.gericht.map(k => [k, kopie(g[k])])), emojiFest: g.emoji !== (erkenne(g.name) || {}).emoji, fotos: [], bilder: [] }; }
/* Wer beim Drehen für etwas eingeteilt war, hat das wohl auch gekocht. */
function gangFuer(g) {
  const a = abend(g.abend), b = a ? belegung(a) : naechsteKoeche(), frei = k => !a || !a.gerichte.some(x => x.gang === k);
  return REIHE.find(k => b[k] === g.wer && frei(k)) || REIHE.find(frei) || 'h';
}
/* Zuerst das Gericht, dann der Abend dazu. Wer oben „Anderer Tag?“ antippt, bekommt den Abend gleich dort zum Ändern. */
function seiteGericht() {
  const g = entwurf, a = abend(g.abend), fremd = person(g.wer).id && g.wer !== ich() ? person(g.wer).name : '';
  const wann = a ? `${esc(titelVon(a))}, ${datum(a.datum, 'kurz')}` : g.datum ? `Neuer Treff, ${datum(g.datum, 'kurz')}` : 'Neuer Treff';
  return `<header class="band seitenkopf"><h1>${!g.neu ? 'Gericht ändern' : fremd ? `Was hat ${esc(fremd)} gekocht?` : 'Was hast du gekocht?'}</h1><p class="wann">${wann}</p>${g.neu && !g.treffOffen ? `<button class="textknopf" data-tu="f-treffwahl">Anderer ${a ? 'Treff' : 'Tag'}?</button>` : ''}</header>
  <form class="formular" data-form="gericht" novalidate>${g.treffOffen ? abendWahl(g, a) : ''}
    <section class="block gerichtfeld"><div class="was"><div class="wahl-reihe drei-gaenge" role="group" aria-label="Gang">${REIHE.map(k => `<button type="button" data-tu="f-gang" data-wert="${k}" aria-pressed="${k === g.gang}">${GAENGE[k].name}</button>`).join('')}</div>
      <label for="f-name">Gericht</label><input id="f-name" data-feld="name" value="${esc(g.name)}" maxlength="60" autocomplete="off" placeholder="${{ v: 'Bruschetta', h: 'Spaghetti Carbonara', n: 'Tiramisu' }[g.gang]}"></div>
      ${fotoFeld(g)}<div>${zutatenFeld(g)}
      <label for="f-notiz">Notiz fürs nächste Mal <small>wenn du magst</small></label><textarea id="f-notiz" data-feld="notiz" maxlength="200" placeholder="Mehr Knoblauch.">${esc(g.notiz)}</textarea>
      <span class="lbl">Gekocht von</span>${leuteWahl('f-wer', g.wer, 'Gekocht von')}</div></section>
    ${g.neu && !a && !g.treffOffen ? abendWahl(g, a) : ''}
    ${g.neu ? `<section class="block"><h2>Noch mehr Fotos vom Abend?</h2>${g.fotos.length ? `<div class="fotoliste">${g.fotos.map((f, i) => `<div><span class="film">${bild(f, f.text || 'Foto')}</span><button type="button" class="rund raus" data-tu="f-fotoweg" data-wert="${i}" aria-label="Foto entfernen">${ic('zu')}</button><input id="f-ft${i}" data-feld="fotos.${i}.text" value="${esc(f.text)}" maxlength="60" autocomplete="off" placeholder="Was sieht man?" aria-label="Bildtext"></div>`).join('')}</div>` : '<p class="leise">Fotos vom selben Tag reihen sich mit ihrer Aufnahmezeit von selbst in den Abend ein.</p>'}<label class="knopf still">${ic('kamera')}Fotos aussuchen${dateiFeld('f-abend', true)}</label></section>` : ''}
    ${sichernHtml(g.neu ? '' : 'Gericht', 'Speichern', g.neu ? '' : `„${esc(gericht(g.id).name)}“ wirklich löschen?`)}</form>`;
}
function abendWahl(g, a) {
  const l = abende().filter(frisch).slice(0, 3), tag = !a && abende().find(x => x.datum === g.datum); if (a && !l.includes(a)) l.push(a);
  return `<section class="block"><h2>${g.treffOffen && l.length ? 'Für welchen Treff?' : 'Der Abend'}</h2>${l.length ? `<div class="wahl-reihe" role="group" aria-label="Für welchen Treff?"><button type="button" data-tu="f-treff" data-wert="" aria-pressed="${!a}">Neuer Treff</button>${l.map(x => `<button type="button" data-tu="f-treff" data-wert="${esc(x.id)}" aria-pressed="${x === a}">${esc(titelVon(x))}, ${datum(x.datum, 'kurz')}</button>`).join('')}</div>` : ''}${a ? '' : wannUndWo(g)}${tag ? `<p class="leise hinweis">An dem Tag gibt es schon „${esc(titelVon(tag))}“. Dein Gericht kommt dort dazu.</p>` : ''}</section>`;
}
/* Das Foto klebt schon hier so da, wie es später auf der Seite klebt. Solange keines da ist, steht das Emoji dort. */
const fotoFeld = g => `<div class="fotofeld">${g.foto ? `<span class="abzug" style="${schief(g.id, 1)}"><span class="bild ausschnitt">${bild(g.foto)}</span></span><p class="leise">Zieh das Bild im Rahmen zurecht.</p><label for="f-zoom">Näher ran</label><input type="range" id="f-zoom" min="1" max="3" step="0.01" data-zahl="foto.z" value="${+g.foto.z}"><button type="button" class="textknopf" data-tu="f-bildweg">Foto entfernen</button>`
  : `<label class="aufmachen abzug" style="${schief(g.id, 1)}">${rahmen(null, g.emoji || '🍽️')}<span class="knopf still">${ic('kamera')}Foto aussuchen</span>${dateiFeld('f-gericht')}</label>
    <span class="lbl">Emoji <small>solange kein Foto da ist</small></span><div class="emojis" role="group" aria-label="Emoji für das Gericht">${[...new Set([...(g.emoji ? [g.emoji] : []), ...TELLER_EMOJI])].map(e => `<button type="button" data-tu="f-emoji" data-wert="${esc(e)}" aria-pressed="${g.emoji === e}">${esc(e)}</button>`).join('')}</div>`}</div>`;
function zutatenFeld(g) {
  const tipp = erkenne(g.name), fehlt = tipp ? tipp.zutaten.filter(id => !g.zutaten.includes(id)) : [], s = merk.suche.toLowerCase().trim();
  const treffer = Object.entries(ZUTATEN).map(([gruppe, l]) => [gruppe, l.map(z => ZUTAT[z[0]]).filter(z => !s || z.such.includes(s))]).filter(([, l]) => l.length), genau = Object.values(ZUTAT).some(z => z.name.toLowerCase() === s);
  return `${fehlt.length > 1 && (g.neu || !g.zutaten.length) ? `<div class="tipp"><b aria-hidden="true">${[...new Set(fehlt.map(id => ZUTAT[id].e))].join('')}</b><button type="button" class="textknopf" data-tu="f-tipp">${ic('plus')}${fehlt.length} Zutaten übernehmen</button></div>` : ''}
    <label for="f-suche">Zutaten</label>${g.zutaten.length ? `<div class="auswahl">${g.zutaten.map(zutat).map(z => `<button type="button" data-tu="f-zutat" data-wert="${esc(z.id)}" aria-label="${esc(z.name)} entfernen">${esc(z.e)} ${esc(z.name)}${ic('zu')}</button>`).join('')}</div>` : ''}
    <input id="f-suche" type="search" data-merk="suche" value="${esc(merk.suche)}" maxlength="30" autocomplete="off" placeholder="Zutat suchen oder antippen">
    <div class="vorrat" tabindex="0" aria-label="Zutaten zur Auswahl">${s && !genau ? `<button type="button" class="eigene" data-tu="f-eigene">${ic('plus')}„${esc(merk.suche.trim())}“ als eigene Zutat</button>` : ''}${treffer.map(([gruppe, l]) => `<h4>${esc(gruppe)}</h4><div>${l.map(z => `<button type="button" data-tu="f-zutat" data-wert="${z.id}" aria-pressed="${g.zutaten.includes(z.id)}"><b aria-hidden="true">${z.e}</b>${esc(z.name)}</button>`).join('')}</div>`).join('')}</div>`;
}
function gerichtSpeichern() {
  const g = entwurf, l = []; g.name = g.name.trim(); g.notiz = g.notiz.trim();
  if (!g.name) { melde('Wie heißt das Gericht?'); $('#f-name').focus(); return; }
  if (!person(g.wer).id) { melde('Wer hat es gekocht?'); $('[data-tu=f-wer]').focus(); return; }
  if (!g.abend && !g.datum) { melde('Das Datum fehlt noch.'); $('#f-datum').focus(); return; }
  const aid = g.abend || treffAnlegen(l, g), a = { id: aid, datum: g.abend ? abend(g.abend).datum : g.datum }, alt = g.war && g.war.foto; g.emoji = g.emoji || '🍽️';
  if (g.neu) l.push(['gerichte', g.id, { ...Object.fromEntries(FELDER.gericht.map(k => [k, g[k]])), abend: aid, von: ich(), zeit: Date.now() }]); else if (voll(g)) l.push(['gerichte', g.id, anders(g)]);
  /* Erst das Foto, dann der Eintrag, der darauf zeigt. */
  if (g.foto && g.bilder.includes(g.foto.id)) Speicher.bildHoch(g.foto.id); if (l.length) Speicher.schreibe(l); fotosDazu(a, g.fotos);
  if (alt && (!g.foto || g.foto.id !== alt.id)) Speicher.bildWeg(alt.id);
  const n = abende().find(x => x.id === aid), fehlt = g.neu && n ? fehltNoch(n) : []; fertig('#abend-' + aid, fehlt.length ? `Gespeichert. ${aufzaehlen(fehlt.map(p => p.name))} ${fehlt.length > 1 ? 'fehlen' : 'fehlt'} noch.` : 'Gespeichert.');
}

/* ── Fertig, verwerfen, löschen ── */
const bilderIm = d => [...(d.foto ? [d.foto.id] : []), ...(d.fotos || []).map(f => f.id)];
function fertig(ziel, text) { const d = entwurf, da = bilderIm(d); entwurf = null; entwurfMerken(); d.bilder.filter(id => !da.includes(id)).forEach(Speicher.bildVergessen); location.hash = ziel; melde(text); }
function verwerfen() {
  const d = entwurf; entwurf = null; entwurfMerken();
  location.hash = d && (d.abend || d.war) ? '#abend-' + (d.abend || d.id) : '#treffs'; if (d && voll(d)) melde('Nichts gespeichert.', { knopf: 'Doch weitermachen', tun: () => { entwurf = d; entwurfMerken(); location.hash = d.weg; }, danach: () => d.bilder.forEach(Speicher.bildVergessen) });
}
/* Gelöscht ist sofort, zurückholen geht acht Sekunden lang. Erst danach wandern auch die Fotos in den Papierkorb. */
function entferne(l, bilder, text) {
  const war = l.map(([s, id]) => [s, id, Speicher.stand[s][id]]); Speicher.schreibe(l.map(([s, id]) => [s, id, null]));
  melde(text, { knopf: 'Rückgängig', tun: () => Speicher.schreibe(war), danach: () => bilder.forEach(id => Speicher.bildWeg(id)) });
}
function formularLoeschen() {
  if (!merk.sicher) { merk.sicher = true; return; } const d = entwurf; entwurf = null; entwurfMerken();
  if (d.art === 'gericht') { const g = gericht(d.id); location.hash = '#abend-' + g.abend; entferne([['gerichte', g.id]], g.foto ? [g.foto.id] : [], `„${g.name}“ ist gelöscht.`); return; }
  const a = abend(d.id), l = [['abende', a.id]]; for (const s of ['gerichte', 'fotos', 'verlauf', 'saetze']) for (const [id, x] of Object.entries(Speicher.stand[s])) if (x.abend === a.id) l.push([s, id]);
  location.hash = '#treffs'; entferne(l, [...a.gerichte.filter(g => g.foto).map(g => g.foto.id), ...a.fotos.map(f => f.id)], `„${titelVon(a)}“ ist gelöscht.`);
}

/* ── Schreiben ── Eine leere Seite zu einem Abend. Das Handy kann reihum gehen: oben wird gewechselt, gesichert wird alles auf einmal.
   je = { Person: { text, striche: Wege im Schreibfeld, strich: dasselbe zugeschnitten zum Speichern, war: so liegt es in der Ablage } }
   Was hier niemand anrührt, folgt der Ablage und wird auch nicht gespeichert. Sonst ginge verloren, was wer anderer gerade am eigenen Handy schreibt. */
let brief = null; const FELD = [320, 150];
const briefMerken = () => Speicher.halten('brief-' + brief.abend, { ...brief, live: '' });
const briefWeg = () => { const war = brief; brief = null; Speicher.halten('brief-' + war.abend, null); return war; };
const angeruehrt = s => s.text.trim() !== s.war.text || (s.strich || {}).d !== s.war.d;
const schieben = (d, dx, dy) => d.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${+x + dx} ${+y + dy}`);
function zuschneiden(striche) {
  const p = striche.flatMap(d => [...d.matchAll(/(-?\d+) (-?\d+)/g)].map(m => [+m[1], +m[2]])); if (!p.length) return null;
  const x = Math.min(...p.map(q => q[0])) - 6, y = Math.min(...p.map(q => q[1])) - 6; return { w: Math.max(...p.map(q => q[0])) - x + 6, h: Math.max(...p.map(q => q[1])) - y + 6, d: schieben(striche.join(''), -x, -y) };
}
/* Rundet die Ecken zwischen den Punkten ab, die der Finger hinterlässt. */
function glatt(p) {
  const r = p.map(q => q.map(Math.round)), m = (a, b) => Math.round((a + b) / 2); if (r.length < 2) return `M${r[0].join(' ')}L${r[0][0] + 1} ${r[0][1]}`;
  return `M${r[0].join(' ')}` + r.slice(1, -1).map((q, i) => `Q${q.join(' ')} ${m(q[0], r[i + 2][0])} ${m(q[1], r[i + 2][1])}`).join('') + `L${r[r.length - 1].join(' ')}`;
}
function briefFuer(a) {
  if (!brief || brief.abend !== a.id) { const m = Speicher.lesen('brief-' + a.id); brief = m && m.je ? m : { abend: a.id, wer: '', je: {} }; }
  if (merk.schreiber) { brief.wer = merk.schreiber; merk.schreiber = ''; }
  if (!person(brief.wer).id) brief.wer = ich() || (leute().find(p => !satzVon(a, p.id).text) || leute()[0]).id;
  if (!brief.je[brief.wer] || !angeruehrt(brief.je[brief.wer])) { const { text, strich: s } = satzVon(a, brief.wer), da = brief.je[brief.wer]; if (!da || da.war.text !== text || da.war.d !== (s || {}).d) brief.je[brief.wer] = { text, strich: s, war: { text, d: (s || {}).d }, striche: s ? schieben(s.d, Math.round((FELD[0] - s.w) / 2), Math.round((FELD[1] - s.h) / 2)).match(/M[^M]+/g) : [] }; }
  return brief.je[brief.wer];
}
const briefNeues = () => Object.entries(brief.je).filter(([, s]) => angeruehrt(s));
function seiteSchreiben(a) {
  const s = briefFuer(a), p = person(brief.wer), wege = [...s.striche, ...(brief.live ? [brief.live] : [])];
  return `<header class="band seitenkopf"><h1>${esc(titelVon(a))}</h1><p class="wann">${datum(a.datum, 'lang')}</p></header>
  <form class="formular brief" data-form="satz" novalidate>${leuteWahl('s-wer', brief.wer, 'Wer schreibt?')}
    <div class="bogen"${hand(brief.wer)}><label class="sr" for="s-text">Was ist dir geblieben, ${esc(p.name)}?</label><div class="wachs" data-text="${esc(s.text)}"><textarea id="s-text" data-satz="1" maxlength="600" placeholder="Was ist dir geblieben, ${esc(p.name)}?">${esc(s.text)}</textarea></div>
      <div class="tafel"><svg data-tafel="1" viewBox="0 0 ${FELD.join(' ')}" role="img" aria-label="Feld zum Unterschreiben und Kritzeln">${wege.map(d => `<path d="${esc(d)}"/>`).join('')}</svg>${wege.length ? '' : '<span>Unterschreib mit dem Finger oder kritzel was dazu</span>'}</div></div>
    ${s.striche.length ? '<button type="button" class="textknopf" data-tu="s-zurueck">Letzten Strich weg</button>' : ''}
    <div class="schnell" role="group" aria-label="Falls dir nichts einfällt">${ANSTOSS.map((t, i) => `<button type="button" data-tu="s-anstoss" data-wert="${i}">${esc(t.replace(':', ''))}</button>`).join('')}</div>
    ${sichernHtml('')}</form>`;
}
function briefSpeichern() {
  const a = abend(brief.abend), neu = briefNeues(); if (!neu.length && !saetze(a).some(s => s.wer === brief.wer)) { melde('Ein Wort reicht schon. Oder ein Kritzler.'); $('#s-text').focus(); return; }
  if (neu.length) Speicher.schreibe(neu.map(([id, s]) => ['saetze', a.id + '-' + id, { abend: a.id, wer: id, text: s.text.trim(), strich: s.strich, zeit: Date.now() }]));
  if (!ich()) TUN.ich(brief.wer); briefWeg(); location.hash = '#abend-' + a.id;
  const n = fehltNoch(a).length || frisch(a) ? leute().find(p => !saetze(a).some(s => s.wer === p.id)) : null; melde('Gespeichert.', n && neu.length ? { knopf: `${n.name} ist dran`, tun: () => TUN.schreibt(a.id + ' ' + n.id) } : {});
}
/* Mit dem Finger zeichnen. Der Strich, der gerade entsteht, steht in brief.live, damit ihn ein Neuzeichnen nicht verschluckt. */
addEventListener('pointerdown', ev => {
  const t = ev.target.closest('[data-tafel]'); if (!t || !brief || brief.live) return; ev.preventDefault();
  const r = t.getBoundingClientRect(), hier = m => [m.clientX - r.left, m.clientY - r.top].map((w, i) => Math.min(FELD[i] - 4, Math.max(4, w / [r.width, r.height][i] * FELD[i]))), p = [hier(ev)];
  const zug = m => { if (m.pointerId !== ev.pointerId) return; for (const c of m.getCoalescedEvents ? m.getCoalescedEvents() : [m]) { const q = hier(c), l = p[p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 2.5) p.push(q); } brief.live = glatt(p); zeichnen(); };
  const aus = m => {
    if (m.pointerId !== ev.pointerId) return; removeEventListener('pointermove', zug); removeEventListener('pointerup', aus); removeEventListener('pointercancel', aus); if (!brief) return;
    const s = brief.je[brief.wer]; brief.live = ''; if (s.striche.join('').length > 9000) melde('Mehr passt nicht hin.'); else { s.striche = [...s.striche, glatt(p)]; s.strich = zuschneiden(s.striche); } briefMerken(); zeichnen();
  };
  brief.live = glatt(p); zeichnen(); addEventListener('pointermove', zug); addEventListener('pointerup', aus); addEventListener('pointercancel', aus);
});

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
  } catch (e) { /* nichts Lesbares drin */ }
  return null;
}
/* Einmal groß (höchstens 1600 Pixel) und einmal klein für die Übersichten, neu gespeichert als JPEG. Aufnahmeort und andere versteckte Angaben fallen dabei weg. */
async function verkleinern(datei) {
  const url = URL.createObjectURL(datei), b = new Image(); b.src = url;
  try { await b.decode(); } catch (e) { throw hoppla('Dieses Bild kann der Browser nicht öffnen.'); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  const auf = (quelle, w, h, kante, guete) => { const f = Math.min(1, kante / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f); c.getContext('2d').drawImage(quelle, 0, 0, c.width, c.height); return new Promise((ok, nein) => c.toBlob(x => x ? ok([x, c]) : nein(hoppla('Dieses Bild ließ sich nicht verkleinern.')), 'image/jpeg', guete)); };
  const [gross, c] = await auf(b, b.naturalWidth, b.naturalHeight, 1600, .82), [klein] = await auf(c, c.width, c.height, 640, .74); return { gross, klein };
}
const tagDanach = (s, n = 1) => { const d = alsTag(s); d.setDate(d.getDate() + n); return isoTag(d); };
const passtZu = (a, z) => !!z && (z.datum === a.datum || z.datum === tagDanach(a.datum) && z.zeit < '08:00');
/* Jedes Foto geht mit seinem Eintrag einzeln hinaus. So ist da, was schon oben ist, auch wenn wer mittendrin das Handy einsteckt. */
function fotosDazu(a, l) {
  l.forEach((f, i) => { Speicher.bildHoch(f.id); Speicher.setze('fotos', Speicher.neueId(), { abend: a.id, bild: f.id, wer: ich(), text: (f.text || '').trim(), t: f.t ?? (passtZu(a, f.zeit) ? f.zeit.zeit : ''), zeit: Date.now() + i }); });
}
const wieViele = n => n === 1 ? 'Foto ist' : n + ' Fotos sind';

async function dateienAnnehmen(dateien, ziel) {
  const [was, id] = ziel.split(':'), da = [], wen = merk.person, d = entwurf; let i = 0, fehler = '';
  for (const x of dateien) {
    if (dateien.length > 1) melde(`Foto ${++i} von ${dateien.length} …`, { bleibt: true });
    try { const zeit = await aufnahmezeit(x), { gross, klein } = await verkleinern(x); da.push({ zeit, id: await Speicher.bildNeu(gross, klein) }); } catch (e) { fehler = warum(e); }
  }
  if (!da.length) { melde(fehler || 'Das war kein Bild.'); return; }
  const neu = { id: da[0].id, z: 1, x: 50, y: 50 }; if (dateien.length > 1) meldeWeg(); if (fehler) melde(fehler);
  if (was === 'f-gericht' || was === 'f-abend') {
    if (!d || d !== entwurf) { da.forEach(f => Speicher.bildVergessen(f.id)); return; } const a = { datum: d.abend ? abend(d.abend).datum : d.datum };
    d.bilder.push(...da.map(f => f.id)); if (was === 'f-gericht') d.foto = neu; else d.fotos.push(...da.map(f => ({ id: f.id, text: '', t: passtZu(a, f.zeit) ? f.zeit.zeit : '' }))); entwurfMerken(); zeichnen(); return;
  }
  if (was === 'person') { const alt = person(wen).foto; Speicher.bildHoch(neu.id); Speicher.setze('leute', wen, { foto: { ...neu, y: 35 } }); if (alt) Speicher.bildWeg(alt.id); return; }
  if (was === 'gericht') { Speicher.bildHoch(neu.id); Speicher.setze('gerichte', id, { foto: neu }); melde('Das Foto ist da.'); return; }
  if (was === 'abend') { fotosDazu(abend(id), da); melde(wieViele(da.length) + ' da.' + (fehler ? ' Eines ging nicht auf.' : '')); return; }
  /* Von der Fotoseite aus sucht sich jedes Foto über seine Aufnahmezeit den Abend. Geht das nicht, wird gefragt. */
  const l = abende(), pro = new Map(), offen = [];
  for (const f of da) { const a = l.find(x => passtZu(x, f.zeit)) || !f.zeit && l.find(x => x.datum === abendHeute()); if (a) pro.set(a, [...(pro.get(a) || []), f]); else offen.push(f); }
  for (const [a, f] of pro) fotosDazu(a, f); if (pro.size) melde(wieViele(da.length - offen.length) + ' jetzt bei ' + aufzaehlen([...pro.keys()].map(a => `„${titelVon(a)}“`)) + '.');
  if (offen.length) { const z = offen[0].zeit; merk.z = { fotos: offen, tag: !z ? abendHeute() : z.zeit < '08:00' ? tagDanach(z.datum, -1) : z.datum }; zettel('wohin'); }
}

/* Bild im Rahmen mit dem Finger zurechtrücken */
addEventListener('pointerdown', ev => {
  const e = ev.target.closest('.ausschnitt'), b = e && $('img', e); if (!b || !entwurf) return; ev.preventDefault();
  const f = entwurf.foto, r = e.getBoundingClientRect(), v = b.naturalWidth / b.naturalHeight / (r.width / r.height), start = { ...f }, grenze = x => Math.min(100, Math.max(0, x));
  const zug = m => { const wx = f.z * Math.max(1, v) - 1, wy = f.z * Math.max(1, 1 / v) - 1; if (wx > .02) f.x = Math.round(grenze(start.x - (m.clientX - ev.clientX) / r.width / wx * 100)); if (wy > .02) f.y = Math.round(grenze(start.y - (m.clientY - ev.clientY) / r.height / wy * 100)); zeichnen(); };
  const aus = () => { removeEventListener('pointermove', zug); removeEventListener('pointerup', aus); removeEventListener('pointercancel', aus); entwurfMerken(); };
  addEventListener('pointermove', zug); addEventListener('pointerup', aus); addEventListener('pointercancel', aus);
});
