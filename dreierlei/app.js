/* Hält alles zusammen: welche Seite, zeichnen, tippen, melden. */
const merk = { seite: '', id: '', filter: '', wunsch: '', zutat: '', regalAuf: false, gang: 'v', suche: '', speichert: false, gross: null };
const kopf = $('#kopf'), inhalt = $('#inhalt'), blatt = $('#blatt'), gross = $('#gross');

/* ── Zeichnen ── */
/* Nur ändern, was anders ist: so laufen Übergänge weiter, und niemand verliert beim Tippen den Cursor. */
function angleichen(alt, neu) {
  if (alt.nodeType !== neu.nodeType || alt.nodeName !== neu.nodeName || alt.id !== neu.id) { alt.replaceWith(neu); return; }
  if (alt.nodeType !== 1) { if (alt.data !== neu.data) alt.data = neu.data; return; }
  for (const { name } of [...alt.attributes]) if (!neu.hasAttribute(name) && !(name === 'open' && alt.nodeName === 'DETAILS')) alt.removeAttribute(name);
  for (const { name, value } of neu.attributes) if (alt.getAttribute(name) !== value) alt.setAttribute(name, value);
  kinder(alt, neu);
  if (/^(INPUT|TEXTAREA)$/.test(alt.nodeName) && alt.type !== 'file') { if (alt.type === 'checkbox') alt.checked = neu.checked; else if (alt.value !== neu.value) alt.value = neu.value; }
}
function kinder(alt, neu) { const a = [...alt.childNodes], n = [...neu.childNodes]; n.forEach((k, i) => a[i] ? angleichen(a[i], k) : alt.append(k)); a.slice(n.length).forEach(k => k.remove()); }
/* <template> lädt beim Zerlegen keine Bilder, nur was wirklich auf die Seite kommt, wird geholt. */
function fuellen(ziel, html, ganzNeu) { const t = document.createElement('template'); t.innerHTML = html; if (ganzNeu) ziel.replaceChildren(t.content); else kinder(ziel, t.content); }

const SEITEN = { treffs: 'Treffs', fotos: 'Fotos', naechster: 'Nächster Treff', bilanz: 'Bilanz', neu: 'Neuer Treff' };
function wohin() {
  const h = location.hash.slice(1), m = /^(abend|bearbeiten)-([\w-]+)$/.exec(h); return m ? [m[1], m[2]] : [SEITEN[h] ? h : 'treffs', ''];
}
function zeichnen(neu) {
  let [seite, id] = wohin(); const a = id ? abend(id) : null, e = einst();
  if (id && !a) { if (Speicher.art === 'verbindet') { fuellen(kopf, kopfHtml('')); fuellen(inhalt, '<div class="band leerstand"><p>Einen Moment …</p></div>', true); return; } seite = 'treffs'; }
  const formular = seite === 'neu' || seite === 'bearbeiten';
  if (formular && (!entwurf || (seite === 'neu' ? !entwurf.neu : entwurf.id !== id))) { const alt = entwurfHolen(); entwurf = alt && (seite === 'neu' ? alt.neu : alt.id === id) ? alt : seite === 'neu' ? neuerEntwurf() : { ...JSON.parse(JSON.stringify(a)), war: a.fotos.map(f => f.id) }; merk.gang = 'v'; merk.suche = ''; }
  const tuch = seite === 'abend' ? a.tuch : formular ? entwurf.tuch : (abende()[0] || { tuch: 'rot' }).tuch;
  document.documentElement.dataset.tuch = tuch; $('meta[name=theme-color]').content = (TUECHER[tuch] || TUECHER.rot).tief;
  document.body.className = (e.kamera ? 'kamera' : 'ohne-kamera') + (formular ? ' im-formular' : '') + (Speicher.namenlos ? ' namenlos' : ''); document.title = seite === 'treffs' ? appName() : (seite === 'abend' ? titelVon(a) : formular ? kopfTitel(seite) : SEITEN[seite]) + ' – ' + appName();
  kopf.className = 'kopf' + (['fotos', 'naechster', 'bilanz'].includes(seite) ? ' klein' : '');
  fuellen(kopf, kopfHtml(seite, a), neu); fuellen(inhalt, { treffs: seiteTreffs, abend: () => seiteAbend(a), fotos: seiteFotos, naechster: seiteNaechster, bilanz: seiteBilanz, neu: seiteFormular, bearbeiten: seiteFormular }[seite](), neu);
  $$('#tabs a').forEach(t => { if (t.getAttribute('href') === '#' + (seite === 'abend' || seite === 'bearbeiten' ? 'treffs' : seite)) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  if (blatt.open) fuellen(blatt, probeHtml()); if (gross.open) grossZeichnen();
  merk.seite = seite; merk.id = id; kerze();
}
const kopfTitel = s => s === 'neu' ? 'Neuer Treff' : 'Treff bearbeiten';

/* ── Seitenwechsel ── Beim Öffnen eines Abends rutschen die drei Teller an ihren neuen Platz. */
const hoehe = {};
function wechseln() {
  const vorher = merk.seite, vorherId = merk.id, [seite, id] = wohin(), abendId = seite === 'abend' ? id : vorher === 'abend' ? vorherId : '';
  if (vorher) hoehe[vorher + vorherId] = merk.y || 0; if (blatt.open) blatt.close(); if (gross.open) gross.close();
  const zurueck = ['treffs', 'fotos', 'bilanz'].includes(seite) && ['abend', 'bearbeiten', 'neu'].includes(vorher);
  const tun = () => { zeichnen(true); scrollTo(0, zurueck ? hoehe[seite] || 0 : 0); kerze(); };
  const taufen = an => { const t = abendId && $(`.tisch[data-abend="${abendId}"]`); if (t) $$('.teller', t).forEach(x => { x.style.viewTransitionName = an ? 'teller-' + x.dataset.gang : ''; }); };
  if (!vorher || !document.startViewTransition || ruhig() || document.hidden) tun();
  else { taufen(true); const v = document.startViewTransition(() => { tun(); taufen(true); }); v.finished.catch(() => {}).then(() => taufen(false)); v.ready.catch(() => {}); }
  if (vorher) inhalt.focus({ preventScroll: true });
}
addEventListener('hashchange', wechseln);

/* Kerze: wie weit der Abend schon an der Bildmitte vorbei ist */
function kerze() { const u = $('.uhr'); if (!u) return; const r = u.getBoundingClientRect(); u.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .5 - r.top) / r.height)).toFixed(4)); }
addEventListener('scroll', () => { merk.y = scrollY; requestAnimationFrame(kerze); }, { passive: true });
let breite = innerWidth; addEventListener('resize', () => { kerze(); if (merk.seite === 'bilanz' && (breite < 640) !== (innerWidth < 640) || (breite < 1000) !== (innerWidth < 1000)) zeichnen(); breite = innerWidth; });

/* ── Meldungen ── */
let meldeUhr, danach;
const meldeWeg = () => { clearTimeout(meldeUhr); $$('.meldung').forEach(m => m.remove()); if (danach) { const d = danach; danach = null; d(); } };
function melde(text, { knopf, tun, danach: d, bleibt } = {}) {
  meldeWeg(); const m = document.createElement('div'); m.className = 'meldung'; m.setAttribute('role', 'status'); m.textContent = text;
  if (knopf) { const b = document.createElement('button'); b.textContent = knopf; b.onclick = () => { danach = null; meldeWeg(); Promise.resolve(tun()).catch(() => melde('Das hat nicht geklappt.')); }; m.append(b); }
  danach = d || null; (gross.open ? gross : blatt.open ? blatt : document.body).append(m); if (!bleibt) meldeUhr = setTimeout(meldeWeg, knopf ? 8000 : 4200);
}
const sichern = (p, text = 'Speichern hat nicht geklappt.') => p.catch(e => melde(text + ' ' + (e && e.message || '')));

/* ── Foto groß ── */
const grossListe = () => merk.seite === 'abend' ? alleFotos([abend(merk.id)]) : alleFotos().filter(f => !merk.filter || f.art === merk.filter);
const grossZeichnen = () => { const l = grossListe(); if (!l.length) { gross.close(); return; } merk.gross = Math.min(merk.gross, l.length - 1); fuellen(gross, grossHtml(l, merk.gross)); };
const grossHin = weich => { const b = $('.bahn', gross); b.scrollTo({ left: merk.gross * b.clientWidth, behavior: weich && !ruhig() ? 'smooth' : 'instant' }); };
gross.addEventListener('scroll', ev => { const b = ev.target; if (!b.classList.contains('bahn')) return; clearTimeout(merk.bahn); merk.bahn = setTimeout(() => { const i = Math.round(b.scrollLeft / b.clientWidth); if (i !== merk.gross && gross.open) { merk.gross = i; grossZeichnen(); } }, 90); }, true);

/* ── Was beim Antippen passiert ── */
const G = () => entwurf[merk.gang];
const TUN = {
  probe() { blatt.innerHTML = probeHtml(); blatt.showModal(); blatt.scrollTop = 0; },
  zu(w, e) { e.closest('dialog').close(); },
  name: w => sichern(setzeEinst({ name: w })),
  filter(w) { merk.filter = w; zeichnen(); },
  zutat(w) { merk.zutat = merk.zutat === w ? '' : w; zeichnen(); },
  regal() { merk.regalAuf = !merk.regalAuf; zeichnen(); },
  drehen: () => sichern(setzeEinst(e => ({ drehung: e.drehung + 1 }))),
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
    sichern(speichereAbend(a).then(() => melde('Foto abgenommen.', { knopf: 'Rückgängig', tun: () => { const n = abend(a.id); n.fotos = alt; return speichereAbend(n); }, danach: () => { if (!w.startsWith('b:')) Speicher.bildWeg(w); } })));
  },
  abbrechen() { const neu = entwurf && entwurf.neu, id = entwurf && entwurf.id, war = entwurf; entwurf = null; entwurfMerken(); location.hash = neu || !id ? '#treffs' : '#abend-' + id; if (war && (war.v.name || war.h.name || war.n.name)) melde('Nichts gespeichert.', { knopf: 'Doch weitermachen', tun: () => { entwurf = war; entwurfMerken(); location.hash = neu ? '#neu' : '#bearbeiten-' + id; } }); },
  /* Formular */
  'f-gang'(w) { merk.gang = w; merk.suche = ''; zeichnen(); const b = $('#block-gang'), r = b.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) b.scrollIntoView({ behavior: ruhig() ? 'instant' : 'smooth' }); },
  'f-wer'(w) { G().wer = w; }, 'f-bei'(w) { entwurf.bei = entwurf.bei === w ? '' : w; }, 'f-tuch'(w) { entwurf.tuch = w; }, 'f-spruch'(w) { entwurf.spruch.wer = entwurf.spruch.wer === w ? '' : w; }, 'f-sieger'(w) { entwurf.sieger = entwurf.sieger === w ? '' : w; },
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
  if (e && !e.disabled) { const t = e.dataset.tu; TUN[t](e.dataset.wert, e); if (t.startsWith('f-') && entwurf && t !== 'f-gang') { entwurfMerken(); zeichnen(); if (merk.fokus) { $(merk.fokus)?.focus(); merk.fokus = ''; } } return; }
  const t = ev.target.closest('.tisch a.teller'); if (t && merk.seite === 'abend') { ev.preventDefault(); $('#gang-' + t.dataset.gang).scrollIntoView({ behavior: ruhig() ? 'instant' : 'smooth' }); }
  if (ev.target === blatt || ev.target === gross) ev.target.close();
  const tab = ev.target.closest('#tabs a[aria-current]'); if (tab && tab.hash === '#' + merk.seite) { ev.preventDefault(); scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' }); }
});

/* ── Was beim Tippen passiert ── */
const einEmoji = t => { const s = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(t.trim())].map(x => x.segment) : [...t.trim()]; return s[s.length - 1] || ''; };
document.addEventListener('input', ev => {
  const e = ev.target, d = e.dataset;
  if (d.merk) { merk[d.merk] = e.value; zeichnen(); }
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
  ev.preventDefault(); if (ev.target.dataset.form === 'abend') { formularSpeichern(); return; }
  const t = merk.wunsch.trim(); if (!t) { $('#wunsch').focus(); return; } merk.wunsch = '';
  sichern(Speicher.setze('wuensche', Speicher.neueId(), { emoji: (erkenne(t) || {}).emoji || '🍽️', text: t, zeit: Date.now() }));
});
document.addEventListener('keydown', ev => { if (gross.open && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); TUN.blaettern(ev.key === 'ArrowLeft' ? -1 : 1); } });

/* ── Los ── */
function los(vorher) {
  if (vorher && vorher.entwurf) entwurf = entwurfPruefen(vorher.entwurf); if (vorher && vorher.wunsch) merk.wunsch = vorher.wunsch;
  Speicher.start(() => zeichnen());
}
window.claude?.hot?.snapshot?.(() => ({ entwurf, wunsch: merk.wunsch }));
if (window.claude?.hot?.ready) window.claude.hot.ready(los); else los(window.claude?.hot?.data ?? {});
