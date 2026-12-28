/* Die Zettel, die von unten hereinkommen, und die Seiten vor dem ersten Mal. Was ein Zettel gerade bearbeitet, liegt in merk.z. */
const zettelKopf = titel => `<div class="blatt-kopf"><h2>${titel}</h2><button class="rund" data-tu="zu" aria-label="Schließen">${ic('zu')}</button></div>`;
const ZETTEL = {
  /* ── Plus ── Was jeder dazugeben kann. Oben steht, was am ehesten dran ist. */
  plus() {
    const a = abende()[0], fuer = a ? `${esc(titelVon(a))}, ${datum(a.datum, 'kurz')}` : '', fehlt = a && fehltNoch(a).some(p => p.id === ich());
    const zeile = (e, titel, was) => `<b aria-hidden="true">${e}</b><span><strong>${titel}</strong><small>${was}</small></span>${ic('vor')}`;
    return `${zettelKopf('Eintragen')}<div class="auswahlliste">
      <a href="${fehlt ? '#dazu-' + esc(a.id) : '#neu'}">${zeile('🍽️', 'Mein Gericht', fehlt ? 'für ' + fuer : 'Was du gekocht hast, mit Zutaten und Foto')}</a>
      ${a ? `<label>${zeile('📷', 'Fotos', 'Sie finden ihren Abend über die Aufnahmezeit')}${dateiFeld('irgendwo', true)}</label>
      <button data-tu="moment" data-wert="neu">${zeile('⏰', 'Ein Moment', `So lief der Abend: ${fuer}`)}</button>
      <a href="#schreiben-${esc(a.id)}">${zeile('✍️', 'Ein paar Sätze', 'In deiner Handschrift, mit Platz zum Kritzeln')}</a>` : ''}
      <a href="#anlegen">${zeile('🥂', 'Neuer Treff', 'Nur den Abend anlegen, Gerichte kommen später')}</a></div>`;
  },
  /* ── Einstellungen ── */
  einst() {
    const wo = { google: 'Im Google Drive von dem, der die App eingerichtet hat, im Ordner „Essenstagebuch“. Hier liegt eine Kopie, damit alles schnell da ist.', claude: 'Bei dieser Vorschau auf claude.ai.', geraet: 'Nur in diesem Browser. Damit alle dasselbe sehen, gehört der Link vom Google-Teil in die Datei config.js.', fluechtig: 'Nirgends: Dieser Browser lässt nichts speichern, beim Schließen ist alles weg.', verbindet: 'Der Speicher wird gerade verbunden …' }[Speicher.art], n = Speicher.offen;
    return `${zettelKopf('Einstellungen')}<h3>Wer bist du?</h3>${leuteWahl('ich', ich(), 'Wer bist du?')}
      <h3>Bild, Name, Handschrift</h3><div class="kochende">${leute().map(p => `<button data-tu="person" data-wert="${esc(p.id)}"${hand(p.id)}>${gesicht(p.id)}<strong>${esc(p.name)}</strong>${ic('vor')}</button>`).join('')}</div>
      ${Speicher.art === 'google' ? `<h3>Die anderen dazuholen</h3><p>Wer diesen Link öffnet, ist dabei. Der Gruppen-Code steckt schon drin.</p><p class="link">${esc(einladung())}</p><button class="knopf" data-tu="teilen">${ic('teilen')}Link schicken</button>` : ''}
      <h3>Anzeige</h3><label class="schalter"><input type="checkbox" id="kam" data-einst="kamera"${einst().kamera ? ' checked' : ''}>Datum im Foto, wie bei alten Kameras</label><button class="textknopf" data-tu="umschlag">Buch zuklappen</button>
      <h3>Wo alles liegt</h3><p>${wo}</p>${Speicher.art === 'google' ? `<p class="leise">${n ? `${n === 1 ? 'Ein Eintrag ist' : n + ' Einträge sind'} noch unterwegs dorthin.` : 'Alles ist dort angekommen.'}</p>` : ''}`;
  },
  person() {
    const l = leute(), i = Math.max(0, l.findIndex(p => p.id === merk.person)), p = l[i], du = p.id === ich();
    return `${zettelKopf(du ? 'Das bist du' : `Das ist ${esc(p.name)}`)}
      <div class="passbild"${hand(p.id)}><span class="abzug" style="${schief(p.id, 2.4)}">${rahmen(p.foto, p.emoji)}</span><div><label class="knopf still">${ic('kamera')}${p.foto ? 'Anderes Foto' : 'Foto aussuchen'}${dateiFeld('person')}</label>${p.foto ? '<button class="textknopf" data-tu="bildweg">Foto entfernen</button>' : ''}</div></div>
      <div class="drei-namen"><div><label for="p-name">Name</label><input id="p-name" data-person="name" value="${esc(p.name)}" maxlength="12" autocomplete="off"></div><div><label for="p-emoji">Emoji</label><input id="p-emoji" data-person="emoji" value="${esc(p.emoji)}"></div></div>
      <h3>Handschrift</h3><div class="haende" role="group" aria-label="Handschrift">${Array.from({ length: HAENDE }, (_, n) => `<button data-tu="hand" data-wert="${n}" data-hand="${n}" data-stift="${i % 3}" aria-pressed="${(p.hand ?? i % HAENDE) === n}">Hat geschmeckt, ${esc(p.name)}</button>`).join('')}</div>
      ${du ? '' : `<button class="knopf" data-tu="ich" data-wert="${esc(p.id)}">Das bin ich</button>`}`;
  },
  /* ── Moment ── Eine Zeile im Abendverlauf. */
  moment() {
    const m = merk.z, a = abend(m.abend);
    return `${zettelKopf(m.id ? 'Moment ändern' : 'Was war da?')}<p class="leise">${esc(titelVon(a))}, ${datum(a.datum, 'kurz')}</p>
      <form data-form="moment" novalidate><div class="schnell">${SCHNELL.map(([e, t], i) => `<button type="button" data-tu="z-schnell" data-wert="${i}" aria-pressed="${m.t === t}">${e} ${esc(t)}</button>`).join('')}</div>
        <label for="z-t">Was war da?</label><input id="z-t" data-z="t" value="${esc(m.t)}" maxlength="140" autocomplete="off" placeholder="Die Sauce ist übergegangen">
        <div class="drei-namen"><div><label for="z-z">Um wie viel Uhr?</label><input type="time" id="z-z" data-z="z" value="${esc(m.z)}"></div><div><label for="z-e">Emoji</label><input id="z-e" class="emo" data-z="e" value="${esc(m.e)}" placeholder="⭐"></div></div>
        <div class="zettel-tasten">${m.id ? `<button type="button" class="knopf still" data-tu="momentweg" aria-label="Moment löschen">${ic('weg')}</button>` : ''}<button class="knopf">${ic('haken')}Speichern</button></div></form>`;
  },
  /* ── Foto ── Bildtext, Uhrzeit und zu welchem Abend es gehört. */
  foto() {
    const f = merk.z;
    return `${zettelKopf('Zum Foto')}<form data-form="foto" novalidate><label for="z-text">Was sieht man?</label><input id="z-text" data-z="text" value="${esc(f.text)}" maxlength="60" autocomplete="off" placeholder="Fast übergegangen">
      <label for="z-t">Aufgenommen um</label><input type="time" id="z-t" data-z="t" value="${esc(f.t)}">
      <label for="z-abend">Gehört zu</label><select id="z-abend" data-z="abend">${abende().map(a => `<option value="${esc(a.id)}"${a.id === f.abend ? ' selected' : ''}>${esc(titelVon(a))}, ${datum(a.datum, 'jahr')}</option>`).join('')}</select>
      <div class="zettel-tasten"><button class="knopf">${ic('haken')}Speichern</button></div></form>`;
  },
  /* ── Wohin? ── Fotos, die sich keinem Abend zuordnen lassen. */
  wohin() {
    const { fotos, tag } = merk.z, eins = fotos.length === 1, neu = !abende().some(a => a.datum === tag);
    return `${zettelKopf(eins ? 'Wohin mit dem Foto?' : `Wohin mit den ${fotos.length} Fotos?`)}<div class="fotoreihe">${fotos.slice(0, 5).map(f => `<span class="film">${bild(f)}</span>`).join('')}</div>
      <div class="auswahlliste">${neu ? `<button data-tu="wohin" data-wert="neu"><b aria-hidden="true">🥂</b><span><strong>Neuer Treff</strong><small>${datum(tag, 'lang')}</small></span>${ic('vor')}</button>` : ''}
        ${abende().slice(0, 6).map(a => `<button data-tu="wohin" data-wert="${esc(a.id)}"><b aria-hidden="true">${esc((hauptspeise(a) || a.gerichte[0] || {}).emoji || '🍽️')}</b><span><strong>${esc(titelVon(a))}</strong><small>${datum(a.datum, 'jahr')}</small></span>${ic('vor')}</button>`).join('')}</div>`;
  },
};

/* ── Einladen ── Der Link mit dem Gruppen-Code drin. */
const einladung = () => location.origin + location.pathname + '?code=' + encodeURIComponent(Speicher.code);
async function linkSchicken() {
  const url = einladung(), fertig = () => { merk.einladen = false; Speicher.halten('einladen', null); zeichnen(); };
  if (navigator.share) try { await navigator.share({ title: NAME, text: 'Unser Essenstagebuch', url }); fertig(); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); melde('Link kopiert. Jetzt in eure Gruppe einfügen.'); fertig(); } catch (e) { if (merk.blatt !== 'einst' || !blatt.open) zettel('einst'); melde('Kopieren geht hier nicht. Halte den Link gedrückt.'); }
}

/* ── Vor dem ersten Mal ── Gruppen-Code, Namen oder: kein Kontakt. Leer heißt: das Buch ist offen. */
const zufallsCode = () => { const n = crypto.getRandomValues(new Uint32Array(7)), z = 'abcdefghjkmnpqrstuvwxyz23456789'; return CODE_WORTE[n[6] % CODE_WORTE.length] + '-' + [...n.slice(0, 6)].map(x => z[x % z.length]).join(''); };
function vorabHtml() {
  const l = Speicher.lage, seite = html => `<div class="vorab">${LOGO}<div class="etikett"><h1>${NAME}</h1></div>${html}</div>`;
  if (l === 'verbindet') return seite('<p class="leise">Einen Moment …</p>');
  if (l === 'fehler') return seite(`<h2>Kein Kontakt</h2><p>${esc(Speicher.grund) || 'Gerade ist keine Verbindung da.'}</p><button class="knopf" data-tu="nochmal">Noch einmal versuchen</button>`);
  if (l === 'erststart') { merk.code = merk.code || zufallsCode(); return seite(`<form data-form="erststart" novalidate><h2>Euer Gruppen-Code</h2><p>Nur wer ihn kennt, kann euer Tagebuch öffnen. Nimm den Vorschlag oder denk dir einen eigenen aus. Er steckt danach im Link, den du den anderen schickst, eintippen muss ihn niemand mehr.</p>${codeFeld()}<p class="leise">Mindestens 6 Zeichen: Kleinbuchstaben ohne Umlaute, Ziffern, Bindestrich.</p><button class="knopf">Passt so</button></form>`); }
  if (l === 'code') return seite(`<form data-form="code" novalidate><h2>Wie heißt euer Gruppen-Code?</h2><p>Er steckt im Link, den ihr euch geschickt habt. Öffne am besten diesen Link noch einmal, dann musst du nichts tippen.</p>${codeFeld()}<button class="knopf">Tagebuch öffnen</button></form>`);
  if (!leute().length) return seite(`<form data-form="namen" novalidate><h2>Wer kocht mit?</h2><p>Emoji und Namen lassen sich später jederzeit ändern.</p>${merk.namen.map((p, i) => `<div class="namenszeile"><input class="emo" id="n-e${i}" data-namen="${i}.emoji" value="${esc(p.emoji)}" aria-label="Emoji für Person ${i + 1}"><input id="n-n${i}" data-namen="${i}.name" value="${esc(p.name)}" maxlength="12" autocomplete="off" aria-label="Name von Person ${i + 1}" placeholder="${i ? i + 1 + '. Name' : 'Dein Name'}"></div>`).join('')}<button class="knopf">Los geht’s</button></form>`);
  return '';
}
const codeFeld = () => `<label for="c-code">Gruppen-Code</label><input id="c-code" data-merk="code" value="${esc(merk.code)}" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">`;
async function erststart() {
  const c = merk.code.trim().toLowerCase(); if (!/^[a-z0-9-]{6,40}$/.test(c)) { melde('Bitte mindestens 6 Zeichen, nur a bis z, Ziffern und Bindestrich.'); $('#c-code').focus(); return; }
  melde('Wird eingerichtet, das dauert ein paar Sekunden …', { bleibt: true });
  try { await Speicher.einrichten(c); merk.einladen = true; Speicher.halten('einladen', true); meldeWeg(); } catch (e) { melde(warum(e)); if (e.code === 'code') Speicher.nochmal(); }
}
async function codeOeffnen() {
  if (!merk.code.trim()) { $('#c-code').focus(); return; } if (!await Speicher.mitCode(merk.code)) melde('Der stimmt nicht. Schau noch einmal genau.');
}
function namenSpeichern() {
  const l = merk.namen.map(p => ({ name: p.name.trim(), emoji: p.emoji })), i = l.findIndex(p => !p.name); if (i >= 0) { melde('Es braucht alle drei Namen.'); $('#n-n' + i).focus(); return; }
  Speicher.schreibe(l.map((p, i) => ['leute', 'abc'[i], { name: p.name, emoji: p.emoji || START_EMOJI[i], nr: i }]));
}
