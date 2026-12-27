/* Hält alles zusammen: welche Seite, zeichnen, tippen, melden. */
const merk = { seite: '', id: '', look: '', ich: '', person: '', blatt: '', schreiber: '', filter: '', wunsch: '', zutat: '', alleZutaten: false, gang: 'v', suche: '', speichert: false, gross: null, film: 0, filmId: '', filmSteht: false };
try { merk.look = localStorage.getItem('dreierlei:look') || ''; merk.ich = localStorage.getItem('dreierlei:ich') || ''; } catch (e) { /* gesperrt */ }
const kopf = $('#kopf'), inhalt = $('#inhalt'), blatt = $('#blatt'), gross = $('#gross'), film = $('#film'), deckel = $('#deckel');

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

const SEITEN = { treffs: 'Treffs', fotos: 'Fotos', naechster: 'Nächster Treff', bilanz: 'Wir drei', neu: 'Neuer Treff' };
function wohin() {
  const h = location.hash.slice(1), m = /^(abend|bearbeiten|schreiben)-([\w-]+)$/.exec(h); return m ? [m[1], m[2]] : [SEITEN[h] ? h : 'treffs', ''];
}
function zeichnen(neu) {
  let [seite, id] = wohin(); const a = id ? abend(id) : null, e = einst();
  if (id && !a) { if (Speicher.art === 'verbindet') { fuellen(kopf, kopfHtml('')); fuellen(inhalt, '<div class="band leerstand"><p class="leise">Einen Moment …</p></div>', true); return; } seite = 'treffs'; }
  const formular = seite === 'neu' || seite === 'bearbeiten';
  if (formular && (!entwurf || (seite === 'neu' ? !entwurf.neu : entwurf.id !== id))) { const alt = entwurfHolen(); entwurf = alt && (seite === 'neu' ? alt.neu : alt.id === id) ? alt : seite === 'neu' ? neuerEntwurf() : { ...JSON.parse(JSON.stringify(a)), war: a.fotos.map(f => f.id) }; merk.gang = 'v'; merk.suche = ''; }
  document.documentElement.className = look(); document.body.dataset.ton = seite === 'abend' || seite === 'schreiben' ? a.nr % 4 : '';
  document.body.className = 'seite-' + seite + (e.kamera ? ' kamera' : ' ohne-kamera') + (formular || seite === 'schreiben' ? ' im-formular' : '') + (Speicher.namenlos ? ' namenlos' : ''); document.title = seite === 'treffs' ? appName() : (a && seite !== 'bearbeiten' ? titelVon(a) : formular ? kopfTitel(seite) : SEITEN[seite]) + ' – ' + appName();
  fuellen(kopf, kopfHtml(seite, a), neu); fuellen(inhalt, { treffs: seiteTreffs, abend: () => seiteAbend(a), schreiben: () => seiteSchreiben(a), fotos: seiteFotos, naechster: seiteNaechster, bilanz: seiteBilanz, neu: seiteFormular, bearbeiten: seiteFormular }[seite](), neu);
  $$('#tabs a').forEach(t => { if (t.getAttribute('href') === '#' + (id ? 'treffs' : seite)) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  $('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor; enden();
  if (blatt.open) fuellen(blatt, merk.blatt === 'person' ? personHtml() : probeHtml()); if (deckel.open) fuellen(deckel, deckelHtml()); if (gross.open) grossZeichnen(); if (film.open) filmZeichnen();
  merk.seite = seite; merk.id = id;
}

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
  const vorher = merk.seite, vorherId = merk.id, [seite, id] = wohin(), abendId = [seite, vorher].includes('schreiben') ? '' : seite === 'abend' ? id : vorher === 'abend' ? vorherId : '';
  if (vorher) hoehe[vorher + vorherId] = merk.y || 0; for (const d of [blatt, gross, film]) if (d.open) d.close();
  const zurueck = ['treffs', 'fotos', 'bilanz'].includes(seite) && ['abend', 'bearbeiten', 'neu', 'schreiben'].includes(vorher);
  const tun = () => { zeichnen(true); if (vorher === 'schreiben' && merk.seite === 'abend') $('#saetze').scrollIntoView({ behavior: 'instant' }); else scrollTo(0, zurueck ? hoehe[seite] || 0 : 0); };
  const taufen = an => { const t = abendId && $(`[data-abend="${abendId}"]`); if (t) { $('.abzug', t).style.viewTransitionName = an ? 'titelbild' : ''; $('.text,.schild', t).style.viewTransitionName = an ? 'titeltext' : ''; } };
  if (!vorher || !document.startViewTransition || ruhig() || document.hidden) tun();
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
  if (knopf) { const b = document.createElement('button'); b.textContent = knopf; b.onclick = () => { danach = null; meldeWeg(); Promise.resolve(tun()).catch(() => melde('Das hat nicht geklappt.')); }; m.append(b); }
  danach = d || null; ([gross, blatt, film, deckel].find(d => d.open) || document.body).append(m); if (!bleibt) meldeUhr = setTimeout(meldeWeg, knopf ? 8000 : 4200);
}
const sichern = (p, text = 'Speichern hat nicht geklappt.') => p.catch(e => melde(text + ' ' + warum(e)));

/* ── Foto groß ── */
const grossListe = () => merk.seite === 'abend' ? alleFotos([abend(merk.id)]) : alleFotos().filter(f => !merk.filter || f.art === merk.filter);
const grossZeichnen = () => { const l = grossListe(); if (!l.length) { gross.close(); return; } merk.gross = Math.min(merk.gross, l.length - 1); fuellen(gross, grossHtml(l, merk.gross)); };
const grossHin = weich => { const b = $('.bahn', gross); b.scrollTo({ left: merk.gross * b.clientWidth, behavior: weich && !ruhig() ? 'smooth' : 'instant' }); };
gross.addEventListener('scroll', ev => { const b = ev.target; if (!b.classList.contains('bahn')) return; clearTimeout(merk.bahn); merk.bahn = setTimeout(() => { const i = Math.round(b.scrollLeft / b.clientWidth); if (i !== merk.gross && gross.open) { merk.gross = i; grossZeichnen(); } }, 90); }, true);

/* ── Rückblick ── Die Uhr ist die Animation des Balkens oben: anhalten heißt Animation anhalten, und ohne Animation läuft nichts von selbst. */
function filmZeichnen() {
  const a = abend(merk.filmId); if (!a) { film.close(); return; }
  const l = schritte(a); merk.film = Math.min(merk.film, l.length - 1); film.dataset.ton = a.nr % 4; film.classList.toggle('steht', merk.filmSteht);
  fuellen(film, rueckblickHtml(a, merk.film, merk.filmSteht)); const n = l[merk.film + 1]; if (n && n.foto) new Image().src = Speicher.bildUrl(n.foto.id);
}
const filmHin = n => { const l = schritte(abend(merk.filmId)).length; if (merk.film + n < 0 || merk.film + n >= l) return; merk.film += n; filmZeichnen(); };
film.addEventListener('animationend', ev => { if (ev.animationName === 'strecke') filmHin(1); });

/* ── Was beim Antippen passiert ── */
const G = () => entwurf[merk.gang];
const TUN = {
  probe() { zettel('probe'); },
  person(w) { merk.person = w; zettel('person'); },
  /* Wer bist du? Gemerkt wird es nur auf diesem Gerät. Ist der Umschlag noch zu, klappt er dabei auf. */
  ich(w) {
    merk.ich = w; try { localStorage.setItem('dreierlei:ich', w); } catch (e) { /* gesperrt */ } zeichnen(); if (!deckel.open) return;
    if (ruhig()) deckel.close(); else { deckel.classList.add('auf'); setTimeout(() => deckel.classList.contains('auf') && deckel.close(), 1600); }
  },
  umschlag() { blatt.close(); deckelZu(); },
  hand: w => sichern(setzeEinst(x => ({ leute: x.leute.map(p => p.id === merk.person ? { ...p, hand: +w } : p) }))),
  bildweg() { const alt = person(merk.person).foto; sichern(setzeEinst(x => ({ leute: x.leute.map(p => p.id === merk.person ? { ...p, foto: null } : p) })).then(() => Speicher.bildWeg(alt.id))); },
  schreibt(w) { const [id, p] = w.split(' '); merk.schreiber = p; if (merk.seite === 'schreiben') zeichnen(); else location.hash = '#schreiben-' + id; },
  's-wer'(w) { brief.wer = w; }, 's-zurueck'() { const s = brief.je[brief.wer]; s.striche = s.striche.slice(0, -1); s.strich = zuschneiden(s.striche); },
  's-anstoss'(w) { const s = brief.je[brief.wer]; s.text = (s.text.trim() ? s.text.trim() + '\n' : '') + ANSTOSS[w] + ' '; merk.fokus = '#s-text'; },
  zu(w, e) { e.closest('dialog').close(); },
  name: w => sichern(setzeEinst({ name: w })),
  /* Ohne Angabe kommt der nächste Look dran. Jedes Gerät bleibt bei seinem, wer noch keinen gewählt hat, sieht den zuletzt gewählten. Darum stört es nicht, wenn jemand nicht speichern darf. */
  look(w) {
    const l = Object.keys(LOOKS), neu = LOOKS[w] ? w : l[(l.indexOf(look()) + 1) % l.length], tun = () => { merk.look = neu; zeichnen(); };
    if (!document.startViewTransition || ruhig() || document.hidden) tun(); else document.startViewTransition(tun).ready.catch(() => {});
    if (!blatt.open) melde(`Look ${l.indexOf(neu) + 1}: ${LOOKS[neu][0]}`);
    try { localStorage.setItem('dreierlei:look', neu); } catch (e) { /* gesperrt */ }
    setzeEinst({ look: neu }).catch(() => {});
  },
  rutsch(w, e) { const r = $('.rutsche', e.closest('section')), [a, b] = r.children; r.scrollBy({ left: w * (b ? b.offsetLeft - a.offsetLeft : a.offsetWidth), behavior: ruhig() ? 'instant' : 'smooth' }); },
  film(w) { merk.filmId = w; merk.film = 0; merk.filmSteht = false; film.replaceChildren(); film.showModal(); filmZeichnen(); },
  filmhin: w => filmHin(+w),
  filmhalt() { merk.filmSteht = !merk.filmSteht; filmZeichnen(); },
  filter(w) { merk.filter = w; zeichnen(); },
  zutat(w) { merk.zutat = merk.zutat === w ? '' : w; zeichnen(); },
  zutaten() { merk.alleZutaten = !merk.alleZutaten; zeichnen(); },
  /* Die Namen wandern sichtbar ins nächste Feld. */
  drehen() {
    const tun = () => sichern(setzeEinst(e => ({ drehung: e.drehung + 1 }))), taufen = an => $$('.rolle b').forEach(b => { b.style.viewTransitionName = an ? 'name-' + b.dataset.name : ''; });
    if (!document.startViewTransition || ruhig() || document.hidden) { tun(); return; }
    taufen(true); const v = document.startViewTransition(async () => { await Speicher.bereit; tun(); await 0; await 0; taufen(true); }); v.finished.catch(() => {}).then(() => taufen(false)); v.ready.catch(() => {});
  },
  gastgeber: w => sichern(setzeEinst(e => ({ bei: e.bei === w ? '' : w }))),
  async nachschlag(w) { await Speicher.bereit; const a = abend(merk.id); a.nachschlag = Math.min(9, Math.max(0, a.nachschlag + +w)); sichern(speichereAbend(a)); },
  async wunschweg(w) {
    await Speicher.bereit; const war = Speicher.stand.wuensche[w], fest = WUENSCHE_BEISPIEL.some(x => x.id === w);
    sichern((fest ? Speicher.setze('wuensche', w, { weg: true }) : Speicher.loesche('wuensche', w)).then(() => melde('Von der Liste gestrichen.', { knopf: 'Rückgängig', tun: () => fest ? Speicher.loesche('wuensche', w) : Speicher.setze('wuensche', w, war) })));
  },
  gross(w) { const l = grossListe(); merk.gross = Math.max(0, l.findIndex(f => f.id === w)); gross.innerHTML = grossHtml(l, merk.gross); gross.showModal(); grossHin(); },
  blaettern(w) { merk.gross = Math.min(grossListe().length - 1, Math.max(0, merk.gross + +w)); grossZeichnen(); grossHin(true); },
  async fotoweg(w) {
    await Speicher.bereit; const f = grossListe().find(x => x.id === w), a = abend(f.a.id), alt = a.fotos; gross.close(); a.fotos = alt.filter(x => x.id !== w);
    sichern(speichereAbend(a).then(() => melde('Foto gelöscht.', { knopf: 'Rückgängig', tun: () => { const n = abend(a.id); n.fotos = alt; return speichereAbend(n); }, danach: () => { if (!w.startsWith('b:')) Speicher.bildWeg(w); } })));
  },
  abbrechen() {
    if (merk.seite === 'schreiben') { const neues = briefNeues().length, war = briefWeg(); location.hash = '#abend-' + war.abend; if (neues) melde('Nichts gespeichert.', { knopf: 'Doch weitermachen', tun: () => { brief = war; briefMerken(); location.hash = '#schreiben-' + war.abend; } }); return; }
    const neu = entwurf && entwurf.neu, id = entwurf && entwurf.id, war = entwurf; entwurf = null; entwurfMerken(); location.hash = neu || !id ? '#treffs' : '#abend-' + id; if (war && (war.v.name || war.h.name || war.n.name)) melde('Nichts gespeichert.', { knopf: 'Doch weitermachen', tun: () => { entwurf = war; entwurfMerken(); location.hash = neu ? '#neu' : '#bearbeiten-' + id; } });
  },
  /* Formular */
  'f-gang'(w) { merk.gang = w; merk.suche = ''; zeichnen(); const b = $('.probebild'); if (b.getBoundingClientRect().top < 0) b.scrollIntoView({ behavior: ruhig() ? 'instant' : 'smooth' }); },
  'f-wer'(w) { G().wer = w; }, 'f-bei'(w) { entwurf.bei = entwurf.bei === w ? '' : w; }, 'f-spruch'(w) { entwurf.spruch.wer = entwurf.spruch.wer === w ? '' : w; }, 'f-sieger'(w) { entwurf.sieger = entwurf.sieger === w ? '' : w; },
  'f-emoji'(w) { G().emoji = w; G().emojiFest = true; },
  'f-zutat'(w) { const g = G(); g.zutaten = g.zutaten.includes(w) ? g.zutaten.filter(x => x !== w) : [...g.zutaten, w]; },
  'f-eigene'() { const t = '+' + merk.suche.trim(), g = G(); if (!g.zutaten.includes(t)) g.zutaten = [...g.zutaten, t]; merk.suche = ''; },
  'f-tipp'() { const g = G(); g.zutaten = [...new Set([...g.zutaten, ...erkenne(g.name).zutaten])]; },
  'f-bildweg'() { G().foto = null; }, 'f-fotoweg'(w) { entwurf.fotos.splice(+w, 1); }, 'f-zeitweg'(w) { entwurf.ablauf.splice(+w, 1); },
  'f-zeit'(w) { const [e, t] = w === '' ? ['⭐', ''] : SCHNELL[w], d = new Date(), z = entwurf.datum === heute() ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''; entwurf.ablauf.push({ z, e, t }); merk.fokus = `#f-${w === '' ? 't' : 'z'}${entwurf.ablauf.length - 1}`; },
  'f-loeschen': () => formularLoeschen(),
};
document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-tu]');
  if (e && !e.disabled) { const t = e.dataset.tu; TUN[t](e.dataset.wert, e); if (t.startsWith('f-') && entwurf && t !== 'f-gang' || t.startsWith('s-') && brief) { if (entwurf) entwurfMerken(); if (brief) briefMerken(); zeichnen(); if (merk.fokus) { const f = $(merk.fokus); f?.focus(); if (f?.nodeName === 'TEXTAREA') f.setSelectionRange(f.value.length, f.value.length); merk.fokus = ''; } } return; }
  if (ev.target === blatt || ev.target === gross) ev.target.close();
  const tab = ev.target.closest('#tabs a[aria-current]'); if (tab && tab.hash === '#' + merk.seite) { ev.preventDefault(); scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' }); }
});

/* ── Was beim Tippen passiert ── */
const einEmoji = t => { const s = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(t.trim())].map(x => x.segment) : [...t.trim()]; return s[s.length - 1] || ''; };
document.addEventListener('input', ev => {
  const e = ev.target, d = e.dataset;
  if (d.merk) { merk[d.merk] = e.value; zeichnen(); }
  else if (d.satz && brief) { brief.je[brief.wer].text = e.value; e.parentElement.dataset.text = e.value; briefMerken(); }
  else if (d.feld && entwurf) {
    setzeFeld(d.feld, d.feld.endsWith('.e') ? einEmoji(e.value) : e.value); const m = /^([vhn])\.name$/.exec(d.feld);
    if (m && !entwurf[m[1]].emojiFest) entwurf[m[1]].emoji = (erkenne(e.value) || {}).emoji || (e.value.trim().length > 2 ? '🍽️' : '');
    entwurfMerken(); zeichnen();
  } else if (d.zahl && entwurf) { setzeFeld(d.zahl, +e.value); entwurfMerken(); zeichnen(); }
});
document.addEventListener('change', ev => {
  const e = ev.target, d = e.dataset;
  if (d.datei) { const l = [...e.files]; e.value = ''; if (l.length) dateienAnnehmen(l, d.datei); }
  else if (d.einst === 'beispiele') sichern(setzeEinst({ beispieleAus: !e.checked }));
  else if (d.einst === 'kamera') sichern(setzeEinst({ kamera: e.checked }));
  else if (d.einst === 'eigen') sichern(setzeEinst({ eigen: e.value, name: e.value.trim() ? 'eigen' : 'dreierlei' }));
  else if (d.einst) sichern(setzeEinst({ [d.einst]: e.value }));
  else if (d.leute) { const [i, was] = d.leute.split('.'), wert = (was === 'emoji' ? einEmoji(e.value) : e.value.trim()) || LEUTE[i][was]; e.value = wert; sichern(setzeEinst(x => ({ leute: x.leute.map((p, n) => n === +i ? { ...p, [was]: wert } : p) }))); }
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); if (ev.target.dataset.form === 'abend') { formularSpeichern(); return; } if (ev.target.dataset.form === 'satz') { briefSpeichern(); return; }
  const t = merk.wunsch.trim(); if (!t) { $('#wunsch').focus(); return; } merk.wunsch = '';
  sichern(Speicher.setze('wuensche', Speicher.neueId(), { emoji: (erkenne(t) || {}).emoji || '🍽️', text: t, wer: ich(), zeit: Date.now() }));
});
document.addEventListener('keydown', ev => {
  if (!(gross.open || film.open) || !/^Arrow(Left|Right)$/.test(ev.key)) return;
  ev.preventDefault(); const r = ev.key === 'ArrowLeft' ? -1 : 1; if (film.open) filmHin(r); else TUN.blaettern(r);
});

/* ── Zettel und Umschlag ── */
function zettel(was) { merk.blatt = was; blatt.innerHTML = was === 'person' ? personHtml() : probeHtml(); blatt.setAttribute('aria-label', was === 'person' ? person(merk.person).name : 'Zum Ausprobieren'); if (!blatt.open) blatt.showModal(); blatt.scrollTop = 0; }
const deckelZu = () => { deckel.classList.remove('auf'); deckel.innerHTML = deckelHtml(); deckel.showModal(); };
deckel.addEventListener('animationend', ev => { if (ev.animationName === 'aufklappen') deckel.close(); });
deckel.addEventListener('close', () => { deckel.classList.remove('auf'); merk.ich = merk.ich || 'gast'; });

/* ── Los ── */
function los(vorher) {
  if (vorher && vorher.entwurf) entwurf = entwurfPruefen(vorher.entwurf); if (vorher && vorher.wunsch) merk.wunsch = vorher.wunsch; if (vorher && vorher.brief) brief = { ...vorher.brief, live: '' };
  Speicher.start(() => zeichnen()); if (!merk.ich) deckelZu();
}
window.claude?.hot?.snapshot?.(() => ({ entwurf, brief, wunsch: merk.wunsch }));
if (window.claude?.hot?.ready) window.claude.hot.ready(los); else los(window.claude?.hot?.data ?? {});
