/* Die Seiten. Jede Funktion gibt nur HTML zurück, gezeichnet wird in app.js. Dasselbe HTML gilt für alle Looks, den Unterschied macht stil.css. */

/* ── Kopf ── */
const alleNamen = () => aufzaehlen(einst().leute.map(p => p.name)), namen = () => `<span class="wer">${esc(alleNamen())}</span>`;
const kopfTitel = s => s === 'neu' ? 'Neuer Treff' : 'Treff bearbeiten';
const lookKnopf = () => { const l = Object.keys(LOOKS), i = l.indexOf(look()); return `<button class="pille" data-tu="look" aria-label="Anderen Look zeigen. Jetzt: ${LOOKS[l[i]][0]}, ${i + 1} von ${l.length}">${ic('look')}<span>Look</span> ${i + 1}/${l.length}</button>`; };
function kopfHtml(seite, a) {
  if (['neu', 'bearbeiten', 'schreiben'].includes(seite)) return `<button class="rund" data-tu="abbrechen" aria-label="Abbrechen">${ic('zu')}</button>`;
  if (seite === 'abend') return `<a class="rund hin" href="#treffs" aria-label="Alle Treffs">${ic('zurueck')}</a><span class="rechts">${lookKnopf()}<a class="rund aendern" href="#bearbeiten-${esc(a.id)}" aria-label="Bearbeiten">${ic('stift')}</a></span>`;
  return `<a class="marke" href="#treffs"><b>${esc(appName())}</b><small style="--n:${alleNamen().length + 4}">von ${namen()}</small></a><span class="rechts">${lookKnopf()}<button class="rund" data-tu="probe" aria-label="${ich() ? esc(person(ich()).name) + ': ' : ''}Look, Name und Leute">${ich() ? gesicht(ich()) : ic('mehr')}</button></span>`;
}

/* ── Bausteine ── */
const rutsche = (titel, html, klasse) => `<section class="${klasse}"><header class="band zeile"><h2>${titel}</h2><div class="pfeile"><button class="rund" data-tu="rutsch" data-wert="-1" aria-label="${titel}: zurück">${ic('zurueck')}</button><button class="rund" data-tu="rutsch" data-wert="1" aria-label="${titel}: weiter">${ic('vor')}</button></div></header><div class="rutsche" tabindex="0" role="group" aria-label="${titel}, seitlich wischen">${html}</div></section>`;
const gangVon = (g, k) => GAENGE[k].name + (person(g.wer).id ? ' von ' + wer(g.wer) : '');
/* Wer beim nächsten Mal was kocht. data-name lässt die Namen beim Weiterdrehen wandern. */
function rollenHtml() {
  const { jetzt } = naechsteKoeche();
  return `<span class="rollen">${REIHE.map(k => { const p = person(jetzt[k]); return `<span class="rolle ${k}${p.id === ich() ? ' du' : ''}"><span>${GAENGE[k].name}</span><b data-name="${esc(p.id)}"${lang(p.name)}><i aria-hidden="true">${esc(p.emoji)}</i> <span class="wer">${esc(p.name)}</span></b></span>`; }).join('')}</span>`;
}

/* ── Startseite ── */
/* Das Heft weiß, wer gerade blättert, und sagt, was als Nächstes ansteht. */
function grussHtml(a) {
  const i = ich(); if (!i) return '';
  const { jetzt } = naechsteKoeche(), k = REIHE.find(x => jetzt[x] === i), e = einst(), tage = e.termin ? tageBis(e.termin) : -1;
  return `<p class="band gruss">Servus ${esc(person(i).name)}! ${a && !saetze(a).some(s => s.wer === i) ? `<a href="#schreiben-${esc(a.id)}">Dein Satz fehlt noch.</a>`
    : `<a href="#naechster">${tage === 0 ? 'Heute' : tage === 1 ? 'Morgen' : tage > 1 ? `In ${tage} Tagen` : 'Beim nächsten Mal'} machst du die ${GAENGE[k].name}.</a>`}</p>`;
}
/* Jeden Tag ein anderer Satz, am liebsten von wem anderen. Lange hören nach einem Satzzeichen auf. */
const tagNr = () => Math.floor(alsTag(heute()).getTime() / 864e5);
const kurz = (s, n) => s.length <= n ? s : (/^.{40,}[.!?](?=\s)/s.exec(s.slice(0, n)) || [s.slice(0, n).replace(/\s+\S*$/, '') + ' …'])[0];
function auszug(a, n = 120) {
  const alle = saetze(a).filter(s => s.text), andere = alle.filter(s => s.wer !== ich()), l = andere.length ? andere : alle; if (!l.length) return '';
  const s = l[tagNr() % l.length]; return `<span class="auszug"${hand(s.wer)}>${esc(kurz(s.text, n))} <small>${wer(s.wer)}</small></span>`;
}
const heldHtml = a => `<section class="held" data-abend="${esc(a.id)}" ${ton(a)}><a class="bildlink abzug" style="${schief(a.id)}" href="#abend-${esc(a.id)}" tabindex="-1" aria-hidden="true">${titelBild(a, false)}</a>
  <div class="text"><p class="wann">${datum(a.datum, 'lang')}</p><h2><a href="#abend-${esc(a.id)}">${esc(titelVon(a))}</a></h2>
    <ul class="trio">${REIHE.map(k => `<li>${rahmen(a[k].foto, a[k].emoji)}<span class="sr">${GAENGE[k].name}:</span><strong>${esc(gangName(a, k))}</strong>${wer(a[k].wer, true)}</li>`).join('')}</ul>
    ${auszug(a)}<div class="tasten"><a class="knopf" href="#abend-${esc(a.id)}">Aufschlagen</a><button class="knopf still" data-tu="film" data-wert="${esc(a.id)}">${ic('spiel')}Rückblick</button></div></div></section>`;
const plakat = a => `<a class="plakat" href="#abend-${esc(a.id)}" data-abend="${esc(a.id)}" ${ton(a)}><span class="abzug" style="${schief(a.id)}">${titelBild(a)}</span><span class="schild"><strong>${esc(titelVon(a))}</strong><small>${datum(a.datum, 'kurz')}</small></span></a>`;
function seiteTreffs() {
  const [neu, ...alt] = abende(), jahre = {};
  if (!neu) return `<h1 class="sr">${esc(appName())}</h1><section class="band leerstand"><b class="gross-emoji" aria-hidden="true">${einst().leute.map(p => esc(p.emoji)).join('')}</b><h2>Noch ist alles offen</h2><p>Sobald der erste Treff eingetragen ist, steht er hier mit euren drei Gängen.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>${vorschauHtml()}`;
  for (const a of alt) (jahre[a.datum.slice(0, 4)] = jahre[a.datum.slice(0, 4)] || []).push(a);
  return `<h1 class="sr">${esc(appName())}</h1>${grussHtml(neu)}${heldHtml(neu)}${vorschauHtml()}`
    + (alt.length ? `<section class="frueher"><h2 class="band">Frühere Treffs</h2>${Object.keys(jahre).sort().reverse().map(j => `${j === neu.datum.slice(0, 4) ? '' : `<h3 class="band jahr">${j}</h3>`}<div class="plakate${jahre[j].length % 2 ? ' ungerade' : ''}">${jahre[j].map(plakat).join('')}</div>`).join('')}</section>` : '')
    + gerichteHtml() + erinnerungHtml(alt)
    + (abende().some(a => a.beispiel) ? '<p class="band leise fuss">Diese Treffs sind erfunden, auch die Sätze und Sprüche. Die Fotos haben andere Leute gemacht, wer, steht rechts oben unter „Zum Ausprobieren“. Dort lässt sich alles ausblenden.</p>' : '');
}
const fenster = () => { const a = abende()[0]; return a ? [plusMonate(a.datum, 1), plusMonate(a.datum, 2)] : [heute(), plusMonate(heute(), 1)]; };
function wannText() {
  const e = einst(), [von, bis] = fenster();
  return e.termin && e.termin >= heute() ? `${datum(e.termin, 'lang')}${person(e.bei).id ? ', bei ' + esc(person(e.bei).name) : ''}` : bis < heute() ? 'Es wird wieder Zeit' : `Irgendwann zwischen ${datum(von, 'kurz')} und ${datum(bis, 'kurz')}`;
}
const vorschauHtml = () => `<a class="vorschau" href="#naechster"><span class="oben"><strong>Nächster Treff</strong><small>${wannText()}</small></span>${rollenHtml()}</a>`;
/* Alles, was es schon gegeben hat, das Neueste zuerst. */
function gerichteHtml() {
  const l = abende().flatMap(a => REIHE.filter(k => a[k].name).map(k => ({ ...a[k], k, a }))).slice(0, 24);
  return l.length < 4 ? '' : rutsche('Schon gekocht', l.map(g => `<a class="gericht" href="#abend-${esc(g.a.id)}">${rahmen(g.foto, g.emoji)}<strong>${esc(g.name)}</strong><small>${gangVon(g, g.k)}</small></a>`).join(''), 'gerichte');
}
/* Jeden Tag ein anderes Foto von früher. */
function erinnerungHtml(alt) {
  const l = alt.flatMap(a => a.fotos.map(f => ({ ...f, a }))); if (!l.length) return '';
  const f = l[tagNr() % l.length];
  return `<a class="erinnerung" href="#abend-${esc(f.a.id)}"><span class="abzug" style="${schief(f.id)}">${filmHtml(f, f.a.datum)}</span><span class="schild"><strong>Weißt du noch?</strong><small>${f.text ? esc(f.text) + '. ' : ''}${esc(titelVon(f.a))}, ${vorZeit(f.a.datum)}</small>${auszug(f.a)}</span></a>`;
}

/* ── Fotos ── Der orange Datumsstempel kommt von den alten Kompaktkameras. */
const stempel = s => { const d = alsTag(s); return `${d.getDate()} ${d.getMonth() + 1} '${String(d.getFullYear()).slice(2)}`; };
const filmHtml = (f, tag, lahm = true) => `<span class="film">${bild(f, lahm, f.text || 'Foto vom Treff')}<span class="stempel" aria-hidden="true">${esc(stempel(tag))}</span></span>`;
const dateiFeld = (was, mehrere) => `<input type="file" accept="image/*" class="sr" data-datei="${was}"${mehrere ? ' multiple' : ''}>`;
const fotoDazu = () => `<label class="knopf still">${ic('kamera')}Fotos dazu${dateiFeld('abend', true)}</label>`;
const grossKnopf = (f, klasse = '', stil = '') => `<button class="${klasse}" data-tu="gross" data-wert="${esc(f.id)}" aria-label="${esc(f.text || 'Foto')} groß ansehen"${stil ? ` style="${stil}"` : ''}>`;

/* ── Ein Abend ── */
const dauer = a => { const z = [...a.ablauf.map(p => p.z), ...a.fotos.map(f => f.t)].filter(Boolean).sort((x, y) => minuten(x) - minuten(y)); return z.length > 1 ? `${esc(z[0])} bis ${esc(z[z.length - 1])}` : ''; };
function seiteAbend(a) {
  const l = abende(), i = l.findIndex(x => x.id === a.id), daten = [wievielter(a) + (person(a.bei).id ? ` bei ${wer(a.bei)}` : ''), dauer(a)].filter(Boolean).join(', ');
  const nachbar = (n, r) => n ? `<a class="nachbar" href="#abend-${esc(n.id)}" ${ton(n)}>${titelBild(n)}<span><small>${r < 0 ? 'Davor' : 'Danach'}</small><strong>${esc(titelVon(n))}</strong></span></a>` : '<span></span>';
  return `<header class="held innen" data-abend="${esc(a.id)}" ${ton(a)}><span class="abzug" style="${schief(a.id)}">${titelBild(a, false)}</span><div class="text"><p class="wann">${datum(a.datum, 'lang')}</p><h1>${esc(titelVon(a))}</h1><p class="eckdaten">${daten}</p>
      <div class="tasten"><button class="knopf" data-tu="film" data-wert="${esc(a.id)}">${ic('spiel')}Rückblick abspielen</button></div></div></header>
    ${saetzeHtml(a)}${rutsche('Die drei Gänge', REIHE.map(k => gangHtml(a, k)).join(''), 'gaenge')}
    <div class="zwei-spalten"><div>${ablaufHtml(a)}</div><div>${spruchHtml(a)}${kalorienHtml(a)}${nebenbeiHtml(a)}</div></div>${ohneZeitHtml(a)}
    <nav class="band weiter" aria-label="Andere Treffs">${nachbar(l[i + 1], -1)}${nachbar(l[i - 1], 1)}</nav>`;
}
/* Was hängen geblieben ist: jeder schreibt selbst, in seiner Schrift. Wer fehlt, wird eingeladen. */
function saetzeHtml(a) {
  const da = saetze(a), i = ich(), fehlt = einst().leute.filter(p => !da.some(s => s.wer === p.id)), andere = fehlt.filter(p => p.id !== i), ziel = `#schreiben-${esc(a.id)}`;
  return `<section class="band saetze" id="saetze"><h2>Was hängen geblieben ist</h2><div class="stapel">${da.map(s => `<article class="satz"${hand(s.wer)}><header>${gesicht(s.wer)}${wer(s.wer)}${s.wer === i ? `<a class="textknopf" href="${ziel}">Ändern</a>` : ''}</header>${s.text ? `<p>${esc(s.text)}</p>` : ''}${kritzel(s.strich)}</article>`).join('')}
    ${fehlt.length > andere.length ? `<article class="satz leer"${hand(i)}><header>${gesicht(i)}${wer(i)}</header><p>Und du?</p><a class="knopf" href="${ziel}">${ic('stift')}Schreib was dazu</a></article>` : ''}</div>
    ${andere.length ? `<p class="fehlt"><span>${aufzaehlen(andere.map(p => wer(p.id)))} ${andere.length > 1 ? 'fehlen' : 'fehlt'} noch.</span> <button class="textknopf" data-tu="schreibt" data-wert="${esc(a.id)} ${esc(andere[0].id)}">${i ? 'Handy weitergeben' : 'Schreib was dazu'}</button></p>` : ''}${a.beispiel ? '<p class="leise erfunden">Ein erfundener Abend zum Ausprobieren, auch die Sätze.</p>' : ''}</section>`;
}
function gangHtml(a, k) {
  const g = a[k];
  return `<article class="gang" id="gang-${k}">${g.foto ? `<button class="aufmachen abzug" style="${schief(a.id + k, 1)}" data-tu="gross" data-wert="${esc(g.foto.id)}" aria-label="${esc(gangName(a, k))} groß ansehen">${rahmen(g.foto)}</button>` : `<label class="aufmachen abzug" style="${schief(a.id + k, 1)}">${rahmen(null, g.emoji)}<span class="knopf still">${ic('kamera')}Foto dazu</span>${dateiFeld(k)}</label>`}
    <div class="gang-text"><small>${gangVon(g, k)}</small><h3>${esc(g.name || 'Noch offen')}</h3>${g.zutaten.length ? `<ul class="zutaten">${g.zutaten.map(zutat).map(z => `<li><b aria-hidden="true">${esc(z.e)}</b>${esc(z.name)}</li>`).join('')}</ul>` : ''}${g.notiz ? `<p class="notiz"${hand(g.wer)}>${esc(g.notiz)}</p>` : ''}</div></article>`;
}

/* ── Abendverlauf ── Einträge ohne Uhrzeit gehen nicht verloren, sie stehen am Anfang. */
function punkte(a) {
  const t = a.ablauf.filter(p => p.t), zeiten = [...t.filter(p => p.z).map(p => minuten(p.z)), ...a.fotos.filter(f => f.t).map(f => minuten(f.t))], erste = zeiten.length ? Math.min(...zeiten) : 0;
  return [...t.map((p, i) => ({ ...p, m: p.z ? minuten(p.z) : erste || 1110 + i * 40 })), ...a.fotos.filter(f => f.t).map(f => ({ z: f.t, m: minuten(f.t), foto: f }))].sort((x, y) => x.m - y.m);
}
function ablaufHtml(a) {
  const l = punkte(a);
  return `<section class="band ablauf"><h2>So lief der Abend</h2>${l.length ? `<ol>${l.map(p => p.foto ? `<li class="mit-foto"><b class="punkt" aria-hidden="true">${ic('kamera')}</b><time>${esc(p.z)}</time><figure>${grossKnopf(p.foto, 'abzug', schief(p.foto.id))}${filmHtml(p.foto, a.datum)}</button>${p.foto.text ? `<figcaption>${esc(p.foto.text)}</figcaption>` : ''}</figure></li>`
    : `<li><b class="punkt" aria-hidden="true">${esc(p.e || '•')}</b>${p.z ? `<time>${esc(p.z)}</time>` : ''}<p>${esc(p.t)}</p></li>`).join('')}</ol>` : '<p class="leise">Noch keine Zeiten eingetragen.</p>'}${fotoDazu()}</section>`;
}
function ohneZeitHtml(a) {
  const l = a.fotos.filter(f => !f.t);
  return l.length ? `<section class="ohne-zeit"><h2 class="band">Noch mehr Fotos</h2>${mosaik(l.map(f => ({ ...f, a })))}</section>` : '';
}
const spruchHtml = a => a.spruch.text ? `<section class="band spruch"${hand(a.spruch.wer)}><blockquote>„${esc(a.spruch.text)}“</blockquote>${person(a.spruch.wer).id ? `<p>${wer(a.spruch.wer, true)}</p>` : ''}</section>` : '';

/* ── Rückblick ── Der Abend zum Zuschauen: Einträge, Fotos und Gerichte der Reihe nach. Passt ein Eintrag zu einem Gang, liegt dessen Foto dahinter,
   sonst bleibt das letzte Foto verschwommen im Hintergrund. */
function schritte(a) {
  const l = punkte(a), gast = person(a.bei), wo = new Map(), frei = p => !p.foto && !wo.has(p);
  for (const k of REIHE) if (a[k].foto) wo.set(l.find(p => frei(p) && p.e && p.e === a[k].emoji) || l.find(p => frei(p) && (a[k].name && p.t.toLowerCase().includes(a[k].name.toLowerCase()) || p.t.startsWith(GAENGE[k].name))) || k, k);
  const aus = [{ titel: titelVon(a), text: datum(a.datum, 'lang') + (gast.id ? ', bei ' + gast.name : ''), foto: titelFoto(a) }];
  for (const p of l) {
    if (p.foto) { aus.push({ z: p.z, foto: p.foto, text: p.foto.text }); continue; }
    aus.push({ z: p.z, e: p.e, text: p.t, foto: wo.has(p) ? a[wo.get(p)].foto : null });
  }
  for (const k of REIHE) if (wo.has(k)) aus.push({ foto: a[k].foto, text: a[k].name });
  for (const f of a.fotos) if (!f.t) aus.push({ foto: f, text: f.text });
  if (a.spruch.text) aus.push({ titel: `„${a.spruch.text}“`, text: person(a.spruch.wer).id ? person(a.spruch.wer).name : '', von: a.spruch.wer });
  for (const s of saetze(a)) aus.push({ satz: true, von: s.wer, text: s.text, strich: s.strich });
  aus.forEach((s, i) => { s.dahinter = s.foto || (i ? aus[i - 1].dahinter : null); }); return aus;
}
function rueckblickHtml(a, i, steht) {
  const l = schritte(a), s = l[i], lang = Math.min(8, 2.6 + (s.text || '').length * .045 + (s.foto ? .8 : 0)).toFixed(1);
  return `<div class="szene${s.foto ? ' mit-foto' : ''}" id="szene-${i}">${s.dahinter ? bild(s.dahinter, false) : ''}
      <div class="wort${s.satz ? ' schrift' : ''}"${s.von ? hand(s.von) : ''}>${s.satz ? `<header>${gesicht(s.von)}${wer(s.von)}</header>` : ''}${s.z ? `<time>${esc(s.z)}</time>` : ''}${s.titel ? `<h2>${esc(s.titel)}</h2>` : s.e && !s.foto ? `<b aria-hidden="true">${esc(s.e)}</b>` : ''}${s.text ? `<p>${esc(s.text)}</p>` : ''}${s.strich ? kritzel(s.strich, 1.1) : ''}</div></div>
    <div class="strecke" aria-hidden="true">${l.map((x, n) => `<i${n < i ? ' class="war"' : n === i ? ` class="ist" style="--dauer:${lang}s"` : ''}></i>`).join('')}</div>
    <button class="halb" data-tu="filmhin" data-wert="-1" aria-label="Zurück"${i ? '' : ' disabled'}></button><button class="halb rechts" data-tu="filmhin" data-wert="1" aria-label="Weiter"${i < l.length - 1 ? '' : ' disabled'}></button>
    <button class="rund halt" data-tu="filmhalt" aria-label="${steht ? 'Weiterspielen' : 'Anhalten'}">${ic(steht ? 'spiel' : 'pause')}</button><button class="rund zu" data-tu="zu" aria-label="Schließen" autofocus>${ic('zu')}</button>`;
}

/* ── Kalorien ── Schokolade: USDA 535 kcal je 100 g. Bewegung: MET × 75 kg = kcal pro Stunde (Compendium 2024). */
const GEGEN = [['🍫', 535, 'Tafeln Milchschokolade'], ['🧽', 2 * 75, 'Stunden Abwasch'], ['🥾', 6 * 75, 'Stunden Wandern']];
const legende = () => `<p class="legende">${REIHE.map(k => `<span><i class="${k}"></i>${GAENGE[k].name}</span>`).join('')}</p>`;
function kalorienHtml(a) {
  const mit = REIHE.filter(k => a[k].zutaten.length); if (!mit.length) return '';
  const summe = kcalAbend(a), n = a.nachschlag, haupt = kcalGang(a.h), eigen = mit.flatMap(k => a[k].zutaten).map(zutat).filter(z => z.eigen).map(z => esc(z.name));
  return `<section class="band kalorien"><h2>Kalorien</h2><p class="riesig"><b>${zahl(summe)}</b> kcal pro Nase, geschätzt</p>
      <div class="balken" aria-hidden="true">${mit.map(k => `<i class="${k}" style="flex-grow:${kcalGang(a[k])}"></i>${k === 'h' && n && haupt ? `<i class="h" style="flex-grow:${n * haupt}"></i>` : ''}`).join('')}</div>
      <dl>${mit.map(k => `<dt><i class="${k}"></i>${esc(gangName(a, k))}</dt><dd>${zahl(kcalGang(a[k]))}</dd>${k === 'h' && n && haupt ? `<dt><i class="h"></i>${n} × Nachschlag</dt><dd>${zahl(n * haupt)}</dd>` : ''}`).join('')}<dt class="summe">Zu dritt</dt><dd class="summe">${zahl(summe * 3)}</dd></dl>
      ${haupt ? `<div class="nachschlag"><span>Nachschlag?</span><button data-tu="nachschlag" data-wert="-1" aria-label="Ein Nachschlag weniger"${n ? '' : ' disabled'}>−</button><output>${n}</output><button data-tu="nachschlag" data-wert="1" aria-label="Ein Nachschlag mehr"${n > 8 ? ' disabled' : ''}>+</button></div>` : ''}
      <h3>Pro Nase sind das</h3><ul class="gegen">${GEGEN.map(([e, k, t]) => `<li><i aria-hidden="true">${e}</i><b>${zahl(summe / k, 1)}</b>${t}</li>`).join('')}</ul>
      <details><summary>So wird gerechnet</summary><p>Geschätzt, nicht abgewogen: angenommene Gramm pro Person mal Kalorien je 100 g.</p>
        ${mit.map(k => `<h4>${esc(gangName(a, k))}</h4><dl>${a[k].zutaten.map(zutat).filter(z => !z.eigen).map(z => `<dt>${esc(z.name)}, ${zahl(z.g)} g × ${zahl(z.kcal)}</dt><dd>${zahl(z.g * z.kcal / 100)}</dd>`).join('')}</dl>`).join('')}
        ${eigen.length ? `<p>Ohne Wert, darum nicht dabei: ${eigen.join(', ')}.</p>` : ''}
        <p>Zu dritt: ${zahl(summe)} × 3.<br>Schokolade: ÷ 535 (Tafel zu 100 g).<br>Abwasch: ÷ 150 (2 MET × 75 kg).<br>Wandern: ÷ 450 (6 MET × 75 kg).</p>
        <p>Quellen: <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">Kalorien, USDA FoodData Central</a>, <a href="https://pacompendium.com/home-activities/" target="_blank" rel="noopener">Abwasch</a> und <a href="https://pacompendium.com/walking/" target="_blank" rel="noopener">Wandern, 2024 Adult Compendium</a></p></details></section>`;
}
function nebenbeiHtml(a) {
  const g = a[a.sieger], p = g && person(g.wer), gold = g && g.name && p.id;
  return a.musik || gold ? `<dl class="band nebenbei">${gold ? `<div class="gold"><i aria-hidden="true">🥄</i><dt>Goldener Löffel</dt><dd>${wer(g.wer)} für ${esc(g.name)}</dd></div>` : ''}${a.musik ? `<div class="musik"><i aria-hidden="true">🎶</i><dt>Musik</dt><dd>${esc(a.musik)}</dd></div>` : ''}</dl>` : '';
}

/* ── Alle Fotos ── */
const alleFotos = (l = abende()) => l.flatMap(a => [...REIHE.filter(k => a[k].foto).map(k => ({ ...a[k].foto, art: k, text: a[k].name, a })), ...a.fotos.map(f => ({ ...f, art: 'r', a }))]);
const FILTER = { '': 'Alle', v: 'Vorspeisen', h: 'Hauptspeisen', n: 'Nachspeisen', r: 'Rundherum' };
/* Am Handy drei in einer Reihe, am Schluss lieber zwei Paare als ein Foto allein, und das erste darf groß sein.
   Am größeren Schirm höchstens vier in einer Reihe (--k), die oberen Reihen haben weniger und damit größere Fotos. */
function mosaik(l, erstesGross = l.length > 2) {
  const r = l.length - (erstesGross ? 1 : 0), paare = r % 3 === 1 && r > 1 ? 4 : r % 3 === 2 ? 2 : 0, reihen = Math.ceil(l.length / 4), je = Math.floor(l.length / reihen), kleine = (reihen - l.length % reihen) * je;
  return `<div class="mosaik">${l.map((f, i) => { const n = i - (erstesGross ? 1 : 0), breit = n < 0 || r === 1; return grossKnopf(f, breit ? 'breit' : '', `--b:${breit ? 100 : n >= r - paare ? 50 : 33.33}%;--k:${i < kleine ? je : je + 1}`) + filmHtml(f, f.a.datum) + '</button>'; }).join('')}</div>`;
}
function seiteFotos() {
  if (!abende().length) return `<section class="band leerstand"><h1>Fotos</h1><p>Sobald der erste Treff eingetragen ist, sammeln sich hier eure Fotos.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>`;
  const alle = alleFotos(), l = alle.filter(f => !merk.filter || f.art === merk.filter);
  return `<header class="band zeile seitenkopf"><h1>Fotos</h1><label class="knopf still">${ic('kamera')}Fotos dazu${dateiFeld('irgendwo', true)}</label></header>
    <div class="filter" role="group" aria-label="Fotos filtern">${Object.entries(FILTER).map(([k, t]) => `<button data-tu="filter" data-wert="${k}" aria-pressed="${merk.filter === k}">${t}</button>`).join('')}</div>
    ${!l.length ? '<p class="band leise nix">Hier ist noch nichts.</p>' : merk.filter ? mosaik(l, false) : abende().filter(a => l.some(f => f.a.id === a.id)).map(a => `<section class="album"><h2 class="band"><a href="#abend-${esc(a.id)}">${esc(titelVon(a))}</a><small>${datum(a.datum, 'jahr')}</small></h2>${mosaik(l.filter(f => f.a.id === a.id))}</section>`).join('')}`;
}

/* ── Nächster Treff ── */
function seiteNaechster() {
  const l = abende(), e = einst(), [von, bis] = fenster(), a = l[0];
  const anfang = a ? a.datum : heute(), T = s => alsTag(s).getTime(), t0 = T(anfang), t1 = Math.max(T(plusMonate(anfang, 3)), T(heute()) + 12 * 864e5, e.termin ? T(e.termin) + 12 * 864e5 : 0), v = s => ((T(s) - t0) / (t1 - t0) * 100).toFixed(1);
  const monate = []; for (let d = alsTag(anfang); d.getTime() < t1;) { const s = isoTag(d); if ((t1 - T(s)) / (t1 - t0) > .1) monate.push(`<b style="--v:${v(s)}">${alsTag(s).toLocaleDateString('de-AT', { month: 'short' }).replace('.', '')}</b>`); d = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12); }
  const tage = e.termin ? tageBis(e.termin) : 0, bald = e.termin >= heute() && e.termin ? tage === 0 ? 'Heute ist es so weit.' : tage === 1 ? 'Morgen ist es so weit.' : `Noch ${tage} Tage.` : '';
  const w = merk.wunsch, we = (erkenne(w) || {}).emoji || '🍽️', wuensche = Object.entries(Speicher.stand.wuensche).filter(([, x]) => !x.weg).map(([id, x]) => ({ ...x, id }));
  const liste = [...(e.beispieleAus ? [] : WUENSCHE_BEISPIEL.filter(x => !Speicher.stand.wuensche[x.id])), ...wuensche.sort((x, y) => (x.zeit || 0) - (y.zeit || 0))];
  return `<header class="band seitenkopf"><h1>Nächster Treff</h1><p class="leise">${wannText()}</p>${ich() ? `<p class="ansage">${esc(person(ich()).name)}, du machst die ${GAENGE[REIHE.find(k => naechsteKoeche().jetzt[k] === ich())].name}.</p>` : ''}</header>
    <section class="band dran">${rollenHtml()}<div class="drehen"><button class="knopf" data-tu="drehen">${ic('dreh')}Eins weiterdrehen</button><p class="leise">Nach jedem Treff rückt ihr von selbst weiter: Vorspeise, Hauptspeise, Nachspeise und wieder von vorn.</p></div></section>
    <div class="zwei-spalten"><section class="band karte"><h2>Wann wieder?</h2><p>${a ? `Der letzte Treff war am ${datum(a.datum, 'kurz')}. Ein bis zwei Monate später, das wäre zwischen ${datum(von, 'kurz')} und ${datum(bis, 'jahr')}.` : 'Sucht euch einen Abend aus.'}</p>
      <div class="monate" aria-hidden="true"><i class="fenster" style="--v:${v(von)};--l:${(v(bis) - v(von)).toFixed(1)}"></i>${monate.join('')}<i class="heute" style="--v:${v(heute())}"><span>heute</span></i>${e.termin ? `<i class="pin${v(e.termin) > 68 ? ' links' : ''}" style="--v:${v(e.termin)}"><span>${datum(e.termin, 'kurz')}</span></i>` : ''}</div>
      <div class="zwei-felder"><div><label for="termin">Ausgemacht für</label><input type="date" id="termin" data-einst="termin" value="${esc(e.termin)}"></div><div><span class="lbl">Gekocht wird bei</span>${leuteWahl('gastgeber', e.bei, 'Gekocht wird bei')}</div></div>${bald ? `<p class="gleich">${bald}</p>` : ''}</section>
    <section class="band karte"><h2>Was wir noch kochen wollen</h2><ul class="wuensche">${liste.map(x => `<li class="wunsch"${hand(x.wer)}><b aria-hidden="true">${esc(x.emoji)}</b><span>${esc(x.text)}</span><button data-tu="wunschweg" data-wert="${esc(x.id)}" aria-label="${esc(x.text)} streichen">${ic('zu')}</button></li>`).join('')}</ul>
      <form class="zeile" data-form="wunsch"><label class="sr" for="wunsch">Neue Idee</label><input id="wunsch" data-merk="wunsch" value="${esc(w)}" maxlength="90" autocomplete="off" placeholder="Was fehlt noch?"><button class="knopf" aria-label="Idee aufschreiben">${w ? `<span aria-hidden="true">${esc(we)}</span>` : ''}${ic('plus')}</button></form></section></div>`;
}

/* ── Wir drei ── Zuerst die Leute, dann die Zahlen. */
function wirHtml(l, gaenge) {
  const weg = new Set(), zaehle = (id, wer) => gaenge.filter(g => (g.wer === wer) && g.zutaten.includes(id)).length;
  return `<ul class="band wir">${einst().leute.map(p => {
    const meine = gaenge.filter(g => g.wer === p.id), gold = l.filter(a => a.sieger && a[a.sieger].name && a[a.sieger].wer === p.id).length;
    /* Womit jemand gern kocht: mindestens zweimal dabei, und bei den anderen seltener. Jede Zutat nur einmal. */
    const lieb = [...new Set(meine.flatMap(g => g.zutaten))].filter(id => !nurPunkt(zutat(id).e) && !weg.has(id) && zaehle(id, p.id) > 1).map(id => [id, 3 * zaehle(id, p.id) - gaenge.filter(g => g.zutaten.includes(id)).length]).sort((x, y) => y[1] - x[1])[0]; if (lieb) weg.add(lieb[0]);
    return `<li${hand(p.id)}${lang(p.name)}><button data-tu="person" data-wert="${esc(p.id)}"><span class="abzug" style="${schief(p.id, 2.4)}">${rahmen(p.foto, p.emoji, false)}</span><strong class="wer">${esc(p.name)}</strong><span class="sr">, Bild, Name und Handschrift ändern</span></button>
      ${meine.length ? `<p><b>${meine.length}</b> ${meine.length === 1 ? 'Gang' : 'Gänge'} gekocht</p>` : ''}${gold ? `<p><b>${gold}</b> ${gold === 1 ? 'goldener' : 'goldene'} Löffel</p>` : ''}${lieb ? `<p>Kocht gern mit ${esc(zutat(lieb[0]).name)}</p>` : ''}</li>`;
  }).join('')}</ul>`;
}
function seiteBilanz() {
  const l = abende(), e = einst(); if (!l.length) return `<header class="band seitenkopf"><h1>Wir drei</h1></header>${wirHtml([], [])}<section class="band"><p>Nach dem ersten Treff wird hier mitgezählt: Zutaten, Gänge, Kalorien und goldene Löffel.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>`;
  const gaenge = l.flatMap(a => REIHE.filter(k => a[k].name || a[k].zutaten.length).map(k => ({ ...a[k], k, a }))), wo = {};
  for (const g of gaenge) for (const id of new Set(g.zutaten)) (wo[id] = wo[id] || []).push(g);
  const vorrat = Object.entries(wo).map(([id, g]) => ({ z: zutat(id), g })).sort((x, y) => y.g.length - x.g.length || (x.z.name < y.z.name ? -1 : 1)), oft = vorrat.length ? vorrat[0].g.length : 1;
  const offen = merk.alleZutaten ? vorrat : vorrat.slice(0, 24), fund = vorrat.find(x => x.z.id === merk.zutat) || vorrat[0], rest = fund ? fund.g.length - 3 : 0, kcal = l.map(kcalAbend), max = Math.max(...kcal, 1);
  const gekocht = e.leute.map(p => ({ p, n: REIHE.map(k => gaenge.filter(g => g.k === k && g.wer === p.id).length) })), meist = Math.max(1, ...gekocht.map(x => x.n.reduce((s, y) => s + y, 0)));
  const was = n => REIHE.map((k, i) => `${n[i]}-mal ${GAENGE[k].name}`).join(', ');
  return `<header class="band seitenkopf"><h1>Wir drei</h1></header>${wirHtml(l, gaenge)}${l.some(a => a.beispiel) ? '<p class="band leise erfunden">Derzeit gezählt aus erfundenen Treffs.</p>' : ''}<section><h2 class="band">In Zahlen</h2><ul class="band zahlen"><li><b>${l.length}</b>${l.length === 1 ? 'Treff' : 'Treffs'}</li><li><b>${gaenge.length}</b>Gänge gekocht</li><li><b>${vorrat.length}</b>verschiedene Zutaten</li><li><b>${zahl(alleFotos(l).length)}</b>Fotos</li></ul></section>
    ${vorrat.length ? `<section class="band speis"><h2>Zutaten</h2><p class="leise">Je größer, desto öfter war sie dabei. Antippen zeigt, worin.</p>
      <p class="fund" role="status"><strong>${esc(fund.z.name)}</strong> war in ${aufzaehlen([...fund.g.slice(0, 3).map(g => esc(g.name || GAENGE[g.k].name)), ...(rest === 1 ? ['einem weiteren Gericht'] : rest > 1 ? [`${rest} weiteren Gerichten`] : [])])}.</p>
      <div class="vorratsliste">${offen.map(({ z, g }) => `<button data-tu="zutat" data-wert="${esc(z.id)}" aria-pressed="${fund.z.id === z.id}" aria-label="${esc(z.name)}, ${g.length}-mal" style="--g:${(26 + 30 * (oft > 1 ? (g.length - 1) / (oft - 1) : 0)).toFixed(0)}px">${nurPunkt(z.e) ? `<span>${esc(z.name)}</span>` : esc(z.e)}</button>`).join('')}</div>
      ${vorrat.length > 24 ? `<button class="textknopf" data-tu="zutaten">${merk.alleZutaten ? 'Weniger zeigen' : `Alle ${vorrat.length} zeigen`}</button>` : ''}</section>` : ''}
    <div class="zwei-spalten"><section class="band karte"><h2>Wer hat was gekocht?</h2>${legende()}
      <ul class="anteile">${gekocht.map(({ p, n }) => `<li><span>${wer(p.id, true)}</span><div class="balken hoch" role="img" aria-label="${esc(p.name)}: ${was(n)}" title="${was(n)}" style="width:${(n.reduce((s, y) => s + y, 0) / meist * 100).toFixed(1)}%">${REIHE.map((k, i) => n[i] ? `<i class="${k}" style="flex-grow:${n[i]}">${n[i]}</i>` : '').join('')}</div></li>`).join('')}</ul></section>
      <section class="band karte"><h2>Kalorien pro Nase</h2>${legende()}<ul class="anteile kcal">${l.map((a, i) => { const t = REIHE.map(k => [k, kcalGang(a[k]) * (k === 'h' ? 1 + a.nachschlag : 1)]).filter(([, w]) => w), text = t.map(([k, w]) => `${GAENGE[k].name} ${zahl(w)}`).join(', '); return `<li><a href="#abend-${esc(a.id)}"><span>${esc(titelVon(a))}<b>${zahl(kcal[i])}</b></span><div class="balken" title="${text}" style="width:${(kcal[i] / max * 100).toFixed(1)}%">${t.map(([k, w]) => `<i class="${k}" style="flex-grow:${w}"></i>`).join('')}</div><span class="sr">${text}</span></a></li>`; }).join('')}</ul></section></div>`;
}

/* ── Zettel „Probe“ ── */
function probeHtml() {
  const wo = { claude: 'Einträge und Fotos liegen bei dieser Probe und sind auch auf deinen anderen Geräten da.', geraet: 'Einträge und Fotos liegen nur in diesem Browser.', fluechtig: 'Dieser Browser lässt nichts speichern: Beim Schließen ist alles weg.', verbindet: 'Der Speicher wird gerade verbunden …', getrennt: 'Der Speicher ist gerade nicht erreichbar.' }[Speicher.art];
  return `<div class="blatt-kopf"><h2>Zum Ausprobieren</h2><button class="rund" data-tu="zu" aria-label="Schließen">${ic('zu')}</button></div>
    <p>Hier ist noch nichts fix. Tipp dich durch und schreib im Chat, was anders gehört.</p>
    <h3>Wer bist du?</h3>${leuteWahl('ich', ich(), 'Wer bist du?')}<button class="textknopf" data-tu="umschlag">Umschlag noch einmal zeigen</button>
    <h3>Welcher Look?</h3><div class="looks" role="group" aria-label="Look">${Object.entries(LOOKS).map(([id, [name, was]]) => `<button data-tu="look" data-wert="${id}" aria-pressed="${look() === id}"><span class="mini ${id}" data-ton="0" aria-hidden="true"><img src="bilder/foto-steak.webp" alt=""><i></i><i></i></span><span><b>${name}</b><span>${was}</span></span></button>`).join('')}</div>
    <h3>Wie soll es heißen?</h3><div class="namen">${NAMEN.map(n => `<button data-tu="name" data-wert="${n.id}" aria-pressed="${einst().name === n.id}"><b>${esc(n.name)}</b><code>${esc(n.adresse)}</code><span>${esc(n.warum)}</span></button>`).join('')}</div>
    <label for="eigen">Oder etwas Eigenes</label><input id="eigen" data-einst="eigen" value="${esc(einst().eigen)}" maxlength="24" autocomplete="off" placeholder="Name eintippen">
    <h3>Wer kocht?</h3><div class="kochende">${einst().leute.map(p => `<button data-tu="person" data-wert="${esc(p.id)}"${hand(p.id)}>${gesicht(p.id)}<strong>${esc(p.name)}</strong><span>Name, Bild, Handschrift</span>${ic('vor')}</button>`).join('')}</div>
    <h3>Anzeige</h3><label class="schalter"><input type="checkbox" id="bsp" data-einst="beispiele"${einst().beispieleAus ? '' : ' checked'}>Erfundene Beispiel-Treffs zeigen</label><label class="schalter"><input type="checkbox" id="kam" data-einst="kamera"${einst().kamera ? ' checked' : ''}>Datum im Foto, wie bei alten Kameras</label>
    <h3>Speicher</h3><p>${wo}</p>
    <details><summary>Wer die Beispielfotos gemacht hat</summary><p>Aus dem Bildverzeichnis <a href="https://storage.googleapis.com/openimages/web/index.html" target="_blank" rel="noopener">Open Images</a>, dort als <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a> eingetragen. Für die Probe verkleinert und beschnitten.</p>
      <ul class="nachweis">${Object.values(NACHWEIS).map(([titel, von, pfad]) => `<li><a href="https://www.flickr.com/photos/${esc(pfad)}" target="_blank" rel="noopener">${esc(titel)}</a>, ${esc(von)}</li>`).join('')}</ul></details>`;
}

/* ── Zettel zu einer Person ── */
function personHtml() {
  const l = einst().leute, i = Math.max(0, l.findIndex(p => p.id === merk.person)), p = l[i], du = p.id === ich();
  return `<div class="blatt-kopf"><h2>${du ? 'Das bist du' : `Das ist ${esc(p.name)}`}</h2><button class="rund" data-tu="zu" aria-label="Schließen">${ic('zu')}</button></div>
    <div class="passbild"${hand(p.id)}><span class="abzug" style="${schief(p.id, 2.4)}">${rahmen(p.foto, p.emoji, false)}</span><div><label class="knopf still">${ic('kamera')}${p.foto ? 'Anderes Foto' : 'Foto aussuchen'}${dateiFeld('person')}</label>${p.foto ? '<button class="textknopf" data-tu="bildweg">Foto entfernen</button>' : ''}</div></div>
    <div class="drei-namen"><div><label for="p-name">Name</label><input id="p-name" data-leute="${i}.name" value="${esc(p.name)}" maxlength="12" autocomplete="off"></div><div><label for="p-emoji">Emoji</label><input id="p-emoji" data-leute="${i}.emoji" value="${esc(p.emoji)}"></div></div>
    <h3>Handschrift</h3><div class="haende" role="group" aria-label="Handschrift">${Array.from({ length: HAENDE }, (_, n) => `<button data-tu="hand" data-wert="${n}" data-hand="${n}" data-stift="${i}" aria-pressed="${(p.hand ?? i) === n}">Hat geschmeckt, ${esc(p.name)}</button>`).join('')}</div>
    ${du ? '' : `<button class="knopf" data-tu="ich" data-wert="${esc(p.id)}">Das bin ich</button>`}`;
}

/* ── Umschlag ── Wer das Heft zum ersten Mal in die Hand nimmt, sagt kurz, wer er ist. Danach weiß es die App auf diesem Gerät. */
function deckelHtml() {
  const l = abende(), erst = l[l.length - 1];
  return `<div class="einband" tabindex="-1" autofocus><span class="abzug">${l[0] ? titelBild(l[0], false) : rahmen(null, einst().leute.map(p => p.emoji))}</span>
    <div class="etikett"><h1>${esc(appName())}</h1><p>von ${namen()}</p>${erst ? `<small>seit ${datum(erst.datum, 'monat')}</small>` : ''}</div>
    <div class="fragen"><h2>Wer bist du?</h2><div class="drei">${einst().leute.map(p => `<button data-tu="ich" data-wert="${esc(p.id)}"${hand(p.id)}${lang(p.name)}>${gesicht(p.id)}${wer(p.id)}</button>`).join('')}</div><button class="textknopf" data-tu="ich" data-wert="gast">Nur schauen</button></div></div>`;
}

/* ── Foto groß ── */
function grossHtml(l, i) {
  const f = l[i];
  return `<div class="bahn" tabindex="0" aria-label="Fotos, seitlich wischen">${l.map(x => `<figure>${filmHtml({ id: x.id, text: x.text }, x.a.datum)}</figure>`).join('')}</div>
    <div class="dazu"><p><strong>${esc(f.text || titelVon(f.a))}</strong><span>${f.text ? esc(titelVon(f.a)) + ', ' : ''}${datum(f.a.datum, 'jahr')}</span></p>
      ${l.length > 1 ? `<button class="rund" data-tu="blaettern" data-wert="-1" aria-label="Voriges Foto"${i ? '' : ' disabled'}>${ic('zurueck')}</button><button class="rund" data-tu="blaettern" data-wert="1" aria-label="Nächstes Foto"${i < l.length - 1 ? '' : ' disabled'}>${ic('vor')}</button>` : ''}</div>
    ${f.art === 'r' ? `<button class="weg" data-tu="fotoweg" data-wert="${esc(f.id)}">Foto löschen</button>` : ''}<button class="rund zu" data-tu="zu" aria-label="Schließen" autofocus>${ic('zu')}</button>`;
}
