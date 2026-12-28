/* Hält alles zusammen: welche Seite, zeichnen, tippen, melden. */
const merk = { seite: '', id: '', ich: Speicher.lesen('ich') || '', einladen: !!Speicher.lesen('einladen'), person: '', blatt: '', z: {}, fuer: '', schreiber: '', filter: '', wunsch: '', zutat: '', alleZutaten: false, suche: '', sicher: false, code: '', namen: START_EMOJI.map(emoji => ({ name: '', emoji })), gross: null, film: 0, filmId: '', filmSteht: false };
const kopf = $('#kopf'), lage = $('#lage'), inhalt = $('#inhalt'), blatt = $('#blatt'), gross = $('#gross'), film = $('#film'), deckel = $('#deckel');

/* ── Zeichnen ── */
/* Nur ändern, was anders ist: so laufen Übergänge weiter, und niemand verliert beim Tippen den Cursor. */
function angleichen(alt, neu) {
  if (alt.nodeType !== neu.nodeType || alt.nodeName !== neu.nodeName || alt.id !== neu.id) { alt.replaceWith(neu); return; }
  if (alt.nodeType !== 1) { if (alt.data !== neu.data) alt.data = neu.data; return; }
  for (const { name } of [...alt.attributes]) if (!neu.hasAttribute(name) && !(name === 'open' && alt.nodeName === 'DETAILS')) alt.removeAttribute(name);
  for (const { name, value } of neu.attributes) if (alt.getAttribute(name) !== value) alt.setAttribute(name, value);
  const wert = neu.value; kinder(alt, neu); /* vorher lesen: der Text wandert beim Angleichen aus dem neuen Feld ins alte */
  if (/^(INPUT|TEXTAREA)$/.test(alt.nodeName) && alt.type !== 'file') { if (alt.type === 'checkbox') alt.checked = neu.checked; else if (alt.value !== wert) alt.value = wert; }
}
function kinder(alt, neu) { const a = [...alt.childNodes], n = [...neu.childNodes]; n.forEach((k, i) => a[i] ? angleichen(a[i], k) : alt.append(k)); a.slice(n.length).forEach(k => k.remove()); }
/* <template> lädt beim Zerlegen keine Bilder, nur was wirklich auf die Seite kommt, wird geholt. */
function fuellen(ziel, html, ganzNeu) { const t = document.createElement('template'); t.innerHTML = html; if (ganzNeu) ziel.replaceChildren(t.content); else kinder(ziel, t.content); }

const SEITEN = { treffs: 'Treffs', fotos: 'Fotos', naechster: 'Nächster Treff', bilanz: 'Wir drei' }, FORMULARE = ['neu', 'dazu', 'gericht', 'anlegen', 'bearbeiten'];
function wohin() {
  const h = location.hash.slice(1), m = /^(abend|dazu|gericht|bearbeiten|schreiben)-([\w-]+)$/.exec(h); return m ? [m[1], m[2]] : [SEITEN[h] || h === 'neu' || h === 'anlegen' ? h : 'treffs', ''];
}
function zeichnen(neu) {
  const vorab = vorabHtml(); document.body.classList.toggle('zu', !!vorab);
  if (vorab) { document.body.className = 'zu'; document.title = NAME; fuellen(kopf, ''); lage.textContent = ''; fuellen(inhalt, vorab, merk.seite !== 'vorab'); merk.seite = 'vorab'; if (deckel.open) deckel.close(); return; }
  if (merk.seite === 'vorab') { merk.seite = ''; neu = true; } if (!merk.ich && !deckel.open) deckelZu();
  let [seite, id] = wohin(); const g = seite === 'gericht' ? gericht(id) : null, a = g ? abend(g.abend) : id ? abend(id) : null; if (id && !a) { seite = 'treffs'; id = ''; }
  const formular = FORMULARE.includes(seite); if (formular) entwurfFuer(seite, id);
  document.body.className = 'seite-' + seite + (einst().kamera ? '' : ' ohne-kamera') + (formular || seite === 'schreiben' ? ' im-formular' : ''); document.title = seite === 'treffs' ? NAME : (SEITEN[seite] || (formular ? kopfTitel[seite] : titelVon(a))) + ' – ' + NAME;
  fuellen(kopf, kopfHtml(seite, a), neu); lage.innerHTML = lageHtml(); fuellen(inhalt, { treffs: seiteTreffs, abend: () => seiteAbend(a), schreiben: () => seiteSchreiben(a), fotos: seiteFotos, naechster: seiteNaechster, bilanz: seiteBilanz, neu: seiteGericht, dazu: seiteGericht, gericht: seiteGericht, anlegen: seiteTreff, bearbeiten: seiteTreff }[seite](), neu);
  $$('#tabs a').forEach(t => { if (t.getAttribute('href') === '#' + (id ? 'treffs' : seite)) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  merk.seite = seite; merk.id = id;
  if (blatt.open) fuellen(blatt, ZETTEL[merk.blatt]()); if (deckel.open) fuellen(deckel, deckelHtml()); if (gross.open) grossZeichnen(); if (film.open) filmZeichnen();
  enden(); bilderHolen();
}
/* ── Fotos holen ── Erst wenn sie in Sicht kommen: überall zuerst das kleine, das große nur dort, wo man den Unterschied sieht. */
function bilderHolen() {
  for (const b of $$('img[data-bild]')) {
    const r = b.getBoundingClientRect(); if (!r.width || r.bottom < -400 || r.top > innerHeight + 600 || r.right < -300 || r.left > innerWidth + 400) continue;
    const id = b.dataset.bild; if (!Speicher.istGross(id)) { Speicher.braucht(id); if (r.width * devicePixelRatio > 640) Speicher.braucht(id, true); }
  }
}
let holUhr = 0; const gleichHolen = () => { if (!holUhr) holUhr = setTimeout(() => { holUhr = 0; bilderHolen(); }, 120); };
addEventListener('scroll', gleichHolen, { capture: true, passive: true }); addEventListener('resize', gleichHolen);

/* ── Seitliche Reihen ── Die Pfeile sind blass, wo es nicht weitergeht, und weg, wenn alles Platz hat. */
function enden() {
  for (const r of $$('.rutsche')) {
    const links = r.scrollLeft < 4, rechts = r.scrollLeft > r.scrollWidth - r.clientWidth - 4, p = $('.pfeile', r.parentElement);
    p.hidden = links && rechts; p.children[0].setAttribute('aria-disabled', links); p.children[1].setAttribute('aria-disabled', rechts);
  }
}
addEventListener('resize', enden);
addEventListener('scroll', ev => { if (ev.target.classList && ev.target.classList.contains('rutsche')) enden(); }, { capture: true, passive: true });

/* ── Seitenwechsel ── Beim Öffnen eines Abends wächst sein Titelbild an den neuen Platz. */
const hoehe = {};
function wechseln() {
  const vorher = merk.seite, vorherId = merk.id, [seite, id] = wohin(), abendId = seite === 'abend' && SEITEN[vorher] ? id : vorher === 'abend' && SEITEN[seite] ? vorherId : '';
  if (entwurf && entwurf.weg !== location.hash && !voll(entwurf)) { entwurf = null; entwurfMerken(); } // nichts drin, also beim nächsten Mal frisch beginnen
  if (vorher) hoehe[vorher + vorherId] = merk.y || 0; for (const d of [blatt, gross, film]) if (d.open) d.close();
  /* Zurück geht es dorthin, wo man war. Nur nach dem Schreiben springt der Abend zu den Sätzen, und nach dem Eintragen beginnt er oben. */
  const zurueck = SEITEN[seite] && vorher && !SEITEN[vorher], tun = () => { zeichnen(true); if (vorher === 'schreiben' && merk.seite === 'abend') $('#saetze').scrollIntoView({ behavior: 'instant' }); else scrollTo(0, zurueck ? hoehe[seite] || 0 : 0); bilderHolen(); };
  const taufen = an => { const t = abendId && $(`[data-abend="${abendId}"]`); if (t) { $('.abzug', t).style.viewTransitionName = an ? 'titelbild' : ''; $('.text,.schild', t).style.viewTransitionName = an ? 'titeltext' : ''; } };
  if (!vorher || vorher === 'vorab' || !document.startViewTransition || ruhig() || document.hidden) tun();
  else { taufen(true); const v = document.startViewTransition(() => { tun(); taufen(true); }); v.finished.catch(() => {}).then(() => taufen(false)); v.ready.catch(() => {}); }
  if (vorher) inhalt.focus({ preventScroll: true });
}
addEventListener('hashchange', wechseln);
addEventListener('scroll', () => { merk.y = scrollY; }, { passive: true });

/* ── Meldungen ── */
let meldeUhr, danach;
const meldeWeg = () => { clearTimeout(meldeUhr); $$('.meldung').forEach(m => m.remove()); if (danach) { const d = danach; danach = null; d(); } };
function melde(text, { knopf, tun, danach: d, bleibt } = {}) {
  meldeWeg(); const m = document.createElement('div'); m.className = 'meldung'; m.setAttribute('role', 'status'); m.textContent = text;
  if (knopf) { const b = document.createElement('button'); b.textContent = knopf; b.onclick = () => { danach = null; meldeWeg(); tun(); }; m.append(b); }
  danach = d || null; ([gross, blatt, film, deckel].find(d => d.open) || document.body).append(m); if (!bleibt) meldeUhr = setTimeout(meldeWeg, knopf ? 8000 : 4200);
}

/* ── Foto groß ── */
const grossListe = () => merk.seite === 'abend' ? alleFotos([abend(merk.id)]) : alleFotos().filter(f => !merk.filter || f.art === merk.filter);
const grossZeichnen = () => { const l = grossListe(); if (!l.length) { gross.close(); return; } merk.gross = Math.min(merk.gross, l.length - 1); fuellen(gross, grossHtml(l, merk.gross)); };
const grossHin = weich => { const b = $('.bahn', gross); b.scrollTo({ left: merk.gross * b.clientWidth, behavior: weich && !ruhig() ? 'smooth' : 'instant' }); };
gross.addEventListener('scroll', ev => { const b = ev.target; if (!b.classList.contains('bahn')) return; clearTimeout(merk.bahn); merk.bahn = setTimeout(() => { const i = Math.round(b.scrollLeft / b.clientWidth); if (i !== merk.gross && gross.open) { merk.gross = i; grossZeichnen(); } }, 90); }, true);

/* ── Rückblick ── Die Uhr ist die Animation des Balkens oben: anhalten heißt Animation anhalten, und ohne Animation läuft nichts von selbst. */
function filmZeichnen() {
  const a = abend(merk.filmId); if (!a) { film.close(); return; }
  const l = schritte(a); merk.film = Math.min(merk.film, l.length - 1); film.classList.toggle('steht', merk.filmSteht);
  fuellen(film, rueckblickHtml(a, merk.film, merk.filmSteht)); const n = l[merk.film + 1]; if (n && n.foto) Speicher.braucht(n.foto.id, true); bilderHolen();
}
const filmHin = n => { const l = schritte(abend(merk.filmId)).length; if (merk.film + n < 0 || merk.film + n >= l) return; merk.film += n; filmZeichnen(); };
film.addEventListener('animationend', ev => { if (ev.animationName === 'strecke') filmHin(1); });

/* ── Was beim Antippen passiert ── */
const TUN = {
  plus() { zettel('plus'); }, einst() { zettel('einst'); }, person(w) { merk.person = w; zettel('person'); },
  /* Wer bist du? Gemerkt wird es nur auf diesem Gerät. Ist der Umschlag noch zu, klappt er dabei auf. */
  ich(w) {
    merk.ich = w; Speicher.halten('ich', w); zeichnen(); if (!deckel.open) return;
    if (ruhig()) deckel.close(); else { deckel.classList.add('auf'); setTimeout(() => deckel.classList.contains('auf') && deckel.close(), 1600); }
  },
  umschlag() { blatt.close(); deckelZu(); }, teilen: () => linkSchicken(), nochmal: () => Speicher.nochmal(),
  hand: w => Speicher.setze('leute', merk.person, { hand: +w }),
  bildweg() { const alt = person(merk.person).foto; Speicher.setze('leute', merk.person, { foto: null }); Speicher.bildWeg(alt.id); },
  fuer(w) { const [id, p] = w.split(' '); merk.fuer = p; location.hash = '#dazu-' + id; },
  schreibt(w) { const [id, p] = w.split(' '); merk.schreiber = p; if (merk.seite === 'schreiben') zeichnen(); else location.hash = '#schreiben-' + id; },
  's-wer'(w) { brief.wer = w; }, 's-zurueck'() { const s = brief.je[brief.wer]; s.striche = s.striche.slice(0, -1); s.strich = zuschneiden(s.striche); },
  's-anstoss'(w) { const s = brief.je[brief.wer]; s.text = (s.text.trim() ? s.text.trim() + '\n' : '') + ANSTOSS[w] + ' '; merk.fokus = '#s-text'; },
  moment(w) { const v = w && w !== 'neu' ? Speicher.stand.verlauf[w] : null, a = v ? abend(v.abend) : w === 'neu' ? abende()[0] : abend(merk.id); merk.z = v ? { z: '', e: '', ...v, id: w } : { abend: a.id, z: a.datum === abendHeute() ? uhrzeit() : '', e: '', t: '' }; zettel('moment'); },
  'z-schnell'(w) { const [e, t] = SCHNELL[w]; Object.assign(merk.z, { e, t }); zeichnen(); },
  momentweg() { const { id, t } = merk.z; blatt.close(); entferne([['verlauf', id]], [], `„${t}“ ist gelöscht.`); },
  fototext(w) { const f = Speicher.stand.fotos[w]; merk.z = { id: w, text: f.text || '', t: f.t || '', abend: f.abend }; zettel('foto'); },
  fotoweg(w) { const f = Speicher.stand.fotos[w]; gross.close(); entferne([['fotos', w]], [f.bild], 'Foto gelöscht.'); },
  wohin(w) { const { fotos, tag } = merk.z, l = []; if (w === 'neu') { w = treffAnlegen(l, { datum: tag, titel: '', bei: '' }); Speicher.schreibe(l); } blatt.close(); fotosDazu(abend(w), fotos); merk.z = {}; location.hash = '#abend-' + w; melde(wieViele(fotos.length) + ' da.'); },
  zu(w, e) { e.closest('dialog').close(); },
  rutsch(w, e) { const r = $('.rutsche', e.closest('section')), [a, b] = r.children; r.scrollBy({ left: w * (b ? b.offsetLeft - a.offsetLeft : a.offsetWidth), behavior: ruhig() ? 'instant' : 'smooth' }); },
  film(w) { merk.filmId = w; merk.film = 0; merk.filmSteht = false; film.replaceChildren(); film.showModal(); filmZeichnen(); },
  filmhin: w => filmHin(+w),
  filmhalt() { merk.filmSteht = !merk.filmSteht; filmZeichnen(); },
  filter(w) { merk.filter = w; zeichnen(); },
  zutat(w) { merk.zutat = merk.zutat === w ? '' : w; zeichnen(); },
  zutaten() { merk.alleZutaten = !merk.alleZutaten; zeichnen(); },
  /* Die Namen wandern sichtbar ins nächste Feld. */
  drehen() {
    const tun = () => setzeEinst({ drehung: einst().drehung + 1 }), taufen = an => $$('.rolle b').forEach(b => { b.style.viewTransitionName = an ? 'name-' + b.dataset.name : ''; });
    if (!document.startViewTransition || ruhig() || document.hidden) { tun(); return; }
    taufen(true); const v = document.startViewTransition(() => { tun(); taufen(true); }); v.finished.catch(() => {}).then(() => taufen(false)); v.ready.catch(() => {});
  },
  gastgeber: w => setzeEinst({ bei: einst().bei === w ? '' : w }),
  nachschlag(w) { const a = abend(merk.id); Speicher.setze('abende', a.id, { nachschlag: Math.min(9, Math.max(0, a.nachschlag + +w)) }); },
  wunschweg: w => entferne([['wuensche', w]], [], 'Von der Liste gestrichen.'),
  gross(w) { const l = grossListe(); merk.gross = Math.max(0, l.findIndex(f => f.id === w)); gross.innerHTML = grossHtml(l, merk.gross); gross.showModal(); grossHin(); },
  blaettern(w) { merk.gross = Math.min(grossListe().length - 1, Math.max(0, merk.gross + +w)); grossZeichnen(); grossHin(true); },
  abbrechen() {
    if (merk.seite !== 'schreiben') { verwerfen(); return; }
    const neues = briefNeues().length, war = briefWeg(); location.hash = '#abend-' + war.abend; if (neues) melde('Nichts gespeichert.', { knopf: 'Doch weitermachen', tun: () => { brief = war; briefMerken(); location.hash = '#schreiben-' + war.abend; } });
  },
  /* Formular */
  'f-treffwahl'() { entwurf.treffOffen = true; },
  'f-treff'(w) { entwurf.abend = w; entwurf.treffOffen = true; if (!entwurf.gangFest) entwurf.gang = gangFuer(entwurf); },
  'f-gang'(w) { entwurf.gang = w; entwurf.gangFest = true; },
  'f-wer'(w) { entwurf.wer = w; if (entwurf.neu && !entwurf.gangFest) entwurf.gang = gangFuer(entwurf); },
  'f-bei'(w) { entwurf.bei = entwurf.bei === w ? '' : w; }, 'f-spruch'(w) { entwurf.spruch.wer = entwurf.spruch.wer === w ? '' : w; }, 'f-sieger'(w) { entwurf.sieger = entwurf.sieger === w ? '' : w; },
  'f-emoji'(w) { entwurf.emoji = w; entwurf.emojiFest = true; },
  'f-zutat'(w) { const l = entwurf.zutaten; entwurf.zutaten = l.includes(w) ? l.filter(x => x !== w) : [...l, w]; },
  'f-eigene'() { const t = '+' + merk.suche.trim(); if (!entwurf.zutaten.includes(t)) entwurf.zutaten = [...entwurf.zutaten, t]; merk.suche = ''; },
  'f-tipp'() { entwurf.zutaten = [...new Set([...entwurf.zutaten, ...erkenne(entwurf.name).zutaten])]; },
  'f-bildweg'() { entwurf.foto = null; }, 'f-fotoweg'(w) { entwurf.fotos.splice(+w, 1); },
  'f-loeschen': () => formularLoeschen(),
};
document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-tu]');
  if (e && !e.disabled) {
    const t = e.dataset.tu; if (t !== 'f-loeschen') merk.sicher = false; TUN[t](e.dataset.wert, e);
    if (t.startsWith('f-') && entwurf || t.startsWith('s-') && brief) { if (entwurf) entwurfMerken(); if (brief) briefMerken(); zeichnen(); if (merk.fokus) { const f = $(merk.fokus); f?.focus(); if (f?.nodeName === 'TEXTAREA') f.setSelectionRange(f.value.length, f.value.length); merk.fokus = ''; } } return;
  }
  if (ev.target === blatt || ev.target === gross) ev.target.close();
  const tab = ev.target.closest('#tabs a[aria-current]'); if (tab && tab.hash === '#' + merk.seite) { ev.preventDefault(); scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' }); }
});

/* ── Was beim Tippen passiert ── */
const einEmoji = t => { const s = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(t.trim())].map(x => x.segment) : [...t.trim()]; return s[s.length - 1] || ''; };
document.addEventListener('input', ev => {
  const e = ev.target, d = e.dataset;
  if (d.merk) { merk[d.merk] = e.value; zeichnen(); }
  else if (d.namen) { const [i, was] = d.namen.split('.'); merk.namen[i][was] = was === 'emoji' ? einEmoji(e.value) : e.value; zeichnen(); }
  else if (d.z) { merk.z[d.z] = d.z === 'e' ? einEmoji(e.value) : e.value; zeichnen(); }
  else if (d.satz && brief) { brief.je[brief.wer].text = e.value; e.parentElement.dataset.text = e.value; briefMerken(); }
  else if (d.feld && entwurf) {
    setzeFeld(d.feld, e.value); if (d.feld === 'name' && !entwurf.emojiFest) entwurf.emoji = (erkenne(e.value) || {}).emoji || (e.value.trim().length > 2 ? '🍽️' : '');
    if (d.feld === 'datum' && entwurf.neu && entwurf.gang && !entwurf.gangFest) entwurf.gang = gangFuer(entwurf);
    entwurfMerken(); zeichnen();
  } else if (d.zahl && entwurf) { setzeFeld(d.zahl, +e.value); entwurfMerken(); zeichnen(); }
});
document.addEventListener('change', ev => {
  const e = ev.target, d = e.dataset;
  if (d.datei) { const l = [...e.files]; e.value = ''; if (merk.blatt === 'plus' && blatt.open) blatt.close(); if (l.length) dateienAnnehmen(l, d.datei); }
  else if (d.einst === 'kamera') setzeEinst({ kamera: e.checked });
  else if (d.einst) setzeEinst({ [d.einst]: e.value });
  else if (d.person) { const p = person(merk.person), wert = (d.person === 'emoji' ? einEmoji(e.value) : e.value.trim()) || p[d.person]; e.value = wert; Speicher.setze('leute', p.id, { [d.person]: wert }); }
});
const FORM = {
  gericht: () => gerichtSpeichern(), treff: () => treffSpeichern(), satz: () => briefSpeichern(), erststart: () => erststart(), code: () => codeOeffnen(), namen: () => namenSpeichern(),
  wunsch() { const t = merk.wunsch.trim(); if (!t) { $('#wunsch').focus(); return; } merk.wunsch = ''; Speicher.setze('wuensche', Speicher.neueId(), { emoji: (erkenne(t) || {}).emoji || '🍽️', text: t, wer: ich(), zeit: Date.now() }); },
  moment() {
    const { id, abend: a, z, e, t } = merk.z; if (!t.trim()) { melde('Schreib kurz dazu, was da war.'); $('#z-t').focus(); return; }
    Speicher.setze('verlauf', id || Speicher.neueId(), { abend: a, z, e: e || '⭐', t: t.trim(), ...(!id && { wer: ich(), zeit: Date.now() }) }); blatt.close(); if (merk.id !== a) location.hash = '#abend-' + a; melde('Steht im Abendverlauf.');
  },
  foto() { const { id, text, t, abend: a } = merk.z; Speicher.setze('fotos', id, { text: text.trim(), t, abend: a }); blatt.close(); },
};
document.addEventListener('submit', ev => { ev.preventDefault(); FORM[ev.target.dataset.form](); });
document.addEventListener('keydown', ev => {
  if (!(gross.open || film.open) || !/^Arrow(Left|Right)$/.test(ev.key)) return;
  ev.preventDefault(); const r = ev.key === 'ArrowLeft' ? -1 : 1; if (film.open) filmHin(r); else TUN.blaettern(r);
});

/* ── Zettel und Umschlag ── */
function zettel(was) { merk.blatt = was; blatt.innerHTML = ZETTEL[was](); blatt.setAttribute('aria-label', $('h2', blatt).textContent); if (!blatt.open) blatt.showModal(); blatt.scrollTop = 0; bilderHolen(); }
/* Wird die Frage „Wohin?“ weggetippt, braucht die Fotos niemand mehr. */
blatt.addEventListener('close', () => { if (merk.blatt === 'wohin' && merk.z.fotos) merk.z.fotos.forEach(f => Speicher.bildVergessen(f.id)); merk.blatt = ''; });
const deckelZu = () => { deckel.classList.remove('auf'); deckel.innerHTML = deckelHtml(); deckel.showModal(); bilderHolen(); };
deckel.addEventListener('animationend', ev => { if (ev.animationName === 'aufklappen') deckel.close(); });
deckel.addEventListener('close', () => { deckel.classList.remove('auf'); if (document.body.className !== 'zu') merk.ich = merk.ich || 'gast'; });

/* ── Los ── */
function los(vorher) {
  if (vorher && vorher.entwurf) entwurf = vorher.entwurf; if (vorher && vorher.wunsch) merk.wunsch = vorher.wunsch; if (vorher && vorher.brief) brief = { ...vorher.brief, live: '' };
  Speicher.start(() => zeichnen(), (text, e) => melde(text + ' ' + warum(e)));
}
/* Ab dem zweiten Mal geht das Buch auch ohne Netz auf (sw.js). In der Vorschau auf claude.ai gibt es das nicht. */
if (!window.claude && isSecureContext && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.claude?.hot?.snapshot?.(() => ({ entwurf, brief, wunsch: merk.wunsch }));
if (window.claude?.hot?.ready) window.claude.hot.ready(los); else los(window.claude?.hot?.data ?? {});
