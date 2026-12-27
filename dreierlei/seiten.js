/* Die Seiten. Jede Funktion gibt nur HTML zurück, gezeichnet wird in app.js. */
const GANG_EMOJI = { v: '🥣', h: '🍲', n: '🍮' };

/* ── Kopf ── */
function kopfHtml(seite, a) {
  const probe = `<button class="probe" data-tu="probe">${ic('kosten')}Probe</button>`;
  if (seite === 'treffs') {
    const l = abende(), namen = aufzaehlen(einst().leute.map(p => esc(p.name)));
    return `<div class="kopf-in"><h1 class="marke"><b>${esc(appName())}</b><span>${namen}${l.length ? ', am Herd seit ' + datum(l[l.length - 1].datum, 'monat') : ''}</span></h1>${probe}</div>`;
  }
  if (seite === 'abend') return `<div class="abendkopf"><div class="leiste"><a href="#treffs">${ic('zurueck')}Alle Treffs</a><a href="#bearbeiten-${esc(a.id)}">${ic('stift')}Bearbeiten</a></div>
    <h1>${esc(titelVon(a))}</h1><p>${a.titel ? `Treff Nr. ${a.nr} am` : 'Am'} ${datum(a.datum, 'lang')}${person(a.bei).id ? ', bei ' + esc(person(a.bei).name) : ''}</p></div>`;
  if (seite === 'neu' || seite === 'bearbeiten') return `<div class="abendkopf"><div class="leiste"><button data-tu="abbrechen">${ic('zu')}Abbrechen</button></div><h1>${seite === 'neu' ? 'Neuer Treff' : 'Treff bearbeiten'}</h1></div>`;
  return `<div class="kopf-in"><a class="marke" href="#treffs"><b>${esc(appName())}</b></a>${probe}</div>`;
}

/* ── Startseite ── */
function seiteTreffs() {
  const [neu, ...alt] = abende();
  if (!neu) return `<section class="tuch tisch ohne-karte" data-tuch="rot"><div class="platte">${REIHE.map(k => `<span class="teller" style="${wo(PLAN.hoch[k], PLAN.breit[k])}"><img class="porzellan" src="bilder/teller_blau.webp" alt=""><span class="essen leer"></span></span>`).join('')}</div></section>
    <div class="band leerstand"><h2>Der Tisch ist gedeckt</h2><p>Sobald der erste Treff eingetragen ist, liegt er hier als eigener Tisch mit euren drei Gängen.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></div>`;
  return tischHtml(neu) + vorschauHtml() + (alt.length ? `<h2 class="band ueber">Frühere Tische</h2><div class="reihe">${alt.map(a => tischHtml(a)).join('')}</div>` : '')
    + (abende().some(a => a.beispiel) ? '<p class="fuss leise">Die Beispiel-Treffs sind erfunden, die Bilder am Computer gebaut. Unter „Probe“ lassen sie sich ausblenden.</p>' : '');
}
const fenster = () => { const a = abende()[0]; return a ? [plusMonate(a.datum, 1), plusMonate(a.datum, 2)] : [heute(), plusMonate(heute(), 1)]; };
function vorschauHtml() {
  const e = einst(), { jetzt } = naechsteKoeche(), [von, bis] = fenster(), wer = REIHE.map((k, i) => [person(jetzt[k]), i * 2 * Math.PI / 3 - Math.PI / 2]);
  const wann = e.termin && e.termin >= heute() ? `${datum(e.termin, 'lang')}${person(e.bei).id ? ' bei ' + esc(person(e.bei).name) : ''}.` : bis < heute() ? 'Es wird wieder Zeit.' : `Irgendwann zwischen ${datum(von, 'kurz')} und ${datum(bis, 'kurz')}.`;
  return `<a class="band vorschau" href="#naechster"><span class="mini-dreh"><img src="bilder/drehbrett.webp" alt="">${wer.map(([p, w]) => `<i style="--f:${esc(p.farbe)};--x:${(Math.cos(w) * 27).toFixed(0)};--y:${(Math.sin(w) * 27).toFixed(0)}">${esc(p.emoji)}</i>`).join('')}</span>
    <span><strong class="h2">Nächster Treff</strong><span>${wann} ${esc(person(jetzt.v).name)} macht die Vorspeise, ${esc(person(jetzt.h).name)} die Hauptspeise, ${esc(person(jetzt.n).name)} die Nachspeise.</span></span></a>`;
}

/* ── Ein Abend ── */
function seiteAbend(a) {
  const l = abende(), i = l.findIndex(x => x.id === a.id), extras = kassetteHtml(a) + goldHtml(a), ablauf = ablaufHtml(a), bon = bonHtml(a);
  const nachbar = (n, r) => n ? `<a class="textknopf" href="#abend-${esc(n.id)}">${r < 0 ? ic('zurueck') : ''}${esc(titelVon(n))}${r > 0 ? ic('vor') : ''}</a>` : '<span></span>';
  return tischHtml(a, { karte: false })
    + `<section class="band gaenge" aria-label="Die drei Gänge">${REIHE.map(k => gangHtml(a, k)).join('')}</section>`
    + `<section class="band ablauf"><div class="ablauf-in${ablauf && bon ? '' : ' einzeln'}"><div><h2>So lief der Abend</h2>${ablauf || '<p class="leise">Noch keine Zeiten eingetragen.</p>'}${fotoDazu()}</div>${bon ? `<div class="bon-platz">${bon}</div>` : ''}</div></section>`
    + ohneZeitHtml(a)
    + (a.spruch.text ? `<section class="band spruch"><blockquote>»${esc(a.spruch.text)}«</blockquote>${person(a.spruch.wer).id ? `<p>${esc(person(a.spruch.wer).emoji)} ${esc(person(a.spruch.wer).name)}</p>` : ''}</section>` : '')
    + (extras ? `<section class="band extras${a.musik && a.sieger ? ' zwei' : ''}">${extras}</section>` : '')
    + `<nav class="band weiter" aria-label="Andere Treffs">${nachbar(l[i + 1], -1)}${nachbar(l[i - 1], 1)}</nav>`;
}

const stempel = s => { const d = alsTag(s); return `${d.getDate()} ${d.getMonth() + 1} '${String(d.getFullYear()).slice(2)}`; };
const filmHtml = (id, text, tag, stil = '') => `<span class="film"><img src="${bildQuelle(id)}" alt="${esc(text)}" loading="lazy" decoding="async" draggable="false"${stil ? ` style="${stil}"` : ''}></span><span class="stempel" aria-hidden="true">${esc(stempel(tag))}</span>`;
const dateiFeld = (was, mehrere) => `<input type="file" accept="image/*" class="sr" data-datei="${was}"${mehrere ? ' multiple' : ''}>`;
const fotoDazu = () => `<label class="knopf still">${ic('kamera')}Fotos dazu${dateiFeld('abend', true)}</label>`;

function gangHtml(a, k) {
  const g = a[k], p = person(g.wer), name = g.name || 'Noch offen';
  return `<article class="gang" id="gang-${k}">
    ${g.foto ? `<div class="gang-bild"><button data-tu="gross" data-wert="${esc(g.foto.id)}" aria-label="${esc(name)} groß ansehen">${filmHtml(g.foto.id, name, a.datum, `object-position:${+g.foto.x}% ${+g.foto.y}%`)}</button></div>`
    : `<div class="gang-bild tuch" data-tuch="${esc(a.tuch)}"><span class="teller">${tellerInnen(g, a.tuch, false)}</span><label class="knopf foto-dazu">${ic('kamera')}Foto dazu${dateiFeld(k)}</label></div>`}
    <div class="gang-text"><small>${GAENGE[k].name}</small><h3>${esc(name)}</h3>${p.id ? `<p class="koch"><i style="--f:${esc(p.farbe)}">${esc(p.emoji)}</i>von ${esc(p.name)}</p>` : ''}
    ${g.zutaten.length ? `<ul class="zutaten">${g.zutaten.map(zutat).map(z => `<li><b>${esc(z.e)}</b>${esc(z.name)}</li>`).join('')}</ul>` : ''}${g.notiz ? `<p class="hand">${esc(g.notiz)}</p>` : ''}</div></article>`;
}

function polaHtml(f, i, magnet = '') {
  return `<figure class="pola" style="--r:${[-2.4, 1.6, -1, 2.6, -1.8, 1][i % 6]}${magnet ? `;--m:'${esc(magnet)}'` : ''}"><button data-tu="gross" data-wert="${esc(f.id)}" aria-label="${esc(f.text || 'Foto')} groß ansehen">${filmHtml(f.id, f.text || 'Foto vom Treff', f.a.datum, f.x ? `object-position:${+f.x}% ${+f.y}%` : '')}</button><figcaption>${esc(f.text)}</figcaption></figure>`;
}

const WACHS = '<stop stop-color="#c9b692"/><stop offset=".22" stop-color="#f3e6c8"/><stop offset=".45" stop-color="#fffaf0"/><stop offset=".78" stop-color="#ecdcb9"/><stop offset="1" stop-color="#bda57c"/>';
const KERZE = {
  kopf: `<svg viewBox="0 0 60 130"><defs><linearGradient id="wachs">${WACHS}</linearGradient></defs><path d="M10 16h40v116H10z" fill="url(#wachs)"/><ellipse cx="30" cy="16" rx="20" ry="5.5" fill="#fff0c4"/><ellipse cx="30" cy="16.5" rx="14" ry="3.4" fill="#ffd98a"/><path d="M30 16c-.6-4 1.2-6-.4-11" fill="none" stroke="#3a2a22" stroke-width="2.6" stroke-linecap="round"/>
    <g stroke="#a98f63" stroke-opacity=".45"><path d="M9 17c3-1 7 2 8 4 1 3 0 9 0 15v31a5 5 0 0 1-10 0V24c0-4 0-6 2-7z" fill="#f4e8cc"/><path d="M20 20.5c3 .5 6 1 7 3 .7 2 .3 6 .3 10v11a4 4 0 0 1-8 0V26c0-3-.5-5.5.7-5.5z" fill="#fffaf0"/><path d="M52 17c-4 0-9 2-10 5-.8 3 0 7 0 13v52a5.3 5.3 0 0 0 10.6 0V25c0-4 1-8-.6-8z" fill="#efe0bf"/><path d="M34 21c3-.4 5 1 5.3 3.5.3 2 0 4 0 6v5a3.3 3.3 0 0 1-6.6 0V26c0-2-.4-4.8 1.3-5z" fill="#fdf5e3"/></g></svg>`,
  flamme: '<svg viewBox="0 0 28 46"><path d="M14 1c1 9 11 15 11 28 0 9-5 16-11 16S3 38 3 29C3 17 13 12 14 1z" fill="#ff9d2e"/><path d="M14 15c1 6 6 10 6 18 0 7-3 11-6 11s-6-4-6-11c0-8 5-11 6-18z" fill="#ffe07a"/><path d="M14 30c1 3 3 5 3 8 0 4-1 6-3 6s-3-2-3-6c0-3 2-5 3-8z" fill="#fffbe8"/></svg>',
  fuss: '<svg class="halter" viewBox="0 0 124 58" aria-hidden="true"><path d="M98 33c15-11 27 5 6 11" fill="none" stroke="#1d4f9e" stroke-width="8" stroke-linecap="round"/><path d="M98 33c15-11 27 5 6 11" fill="none" stroke="#fbf8f1" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="54" cy="43" rx="52" ry="12.5" fill="#d9d2c6"/><ellipse cx="54" cy="40" rx="52" ry="12.5" fill="#fffdf8" stroke="#1d4f9e" stroke-width="3"/><ellipse cx="54" cy="40.5" rx="37" ry="7.5" fill="#e9e3d8"/><path d="M28 9a26 6 0 0 0 52 0v25a26 7 0 0 1-52 0z" fill="#fbf8f1"/><path d="M66 14.3C74 13.3 80 11.5 80 9v25c0 2.8-5.5 5-14 6z" fill="#d5cdbf"/><path d="M28 9a26 6 0 0 0 52 0" fill="none" stroke="#1d4f9e" stroke-width="3" stroke-linecap="round"/></svg>',
};
/* Die Kerze brennt beim Scrollen herunter, --p stellt app.js. Fotos mit Uhrzeit stehen dort, wo sie entstanden sind. */
function ablaufHtml(a) {
  const punkte = [...a.ablauf.filter(p => p.z && p.t), ...a.fotos.filter(f => f.t).map(f => ({ z: f.t, foto: { ...f, a } }))].map(p => ({ ...p, m: minuten(p.z) })).sort((x, y) => x.m - y.m);
  if (!punkte.length) return '';
  let vor = punkte[0].m, n = 0;
  return `<div class="uhr"><div class="schacht" aria-hidden="true"><div class="stange">${KERZE.kopf}</div></div><div class="flamme" aria-hidden="true"><div>${KERZE.flamme}</div></div>${KERZE.fuss}<ol>${punkte.map((p, i) => { const luft = i ? Math.min(80, Math.max(22, (p.m - vor) * .55)) : 0; vor = p.m; return `<li style="--luft:${luft.toFixed(0)}"><time>${esc(p.z)}</time>${p.foto ? polaHtml(p.foto, n++) : `<div><b aria-hidden="true">${esc(p.e)}</b><p>${esc(p.t)}</p></div>`}</li>`; }).join('')}</ol></div>`;
}
function ohneZeitHtml(a) {
  const l = a.fotos.filter(f => !f.t);
  return l.length ? `<section class="band"><h2>Fotos vom Abend</h2><div class="streifen" tabindex="0" aria-label="Fotos, seitlich wischen">${l.map((f, i) => polaHtml({ ...f, a }, i)).join('')}</div></section>` : '';
}

/* ── Kassabon ── Schokolade: USDA 535 kcal je 100 g. Bewegung: MET × 75 kg = kcal pro Stunde (Compendium 2024). */
const GEGEN = [['🍫', 535, 'Tafeln Milchschokolade'], ['🧽', 2 * 75, 'Stunden Abwasch'], ['🥾', 6 * 75, 'Stunden Wandern']];
function bonHtml(a) {
  const mit = REIHE.filter(k => a[k].zutaten.length); if (!mit.length) return '';
  const summe = kcalAbend(a), n = a.nachschlag, haupt = kcalGang(a.h), eigen = mit.flatMap(k => a[k].zutaten).map(zutat).filter(z => z.eigen).map(z => esc(z.name)), w = zufall(a.id + 'strich');
  let x = 0; const striche = []; while (x < 100) { const s = .5 + Math.floor(w() * 3) * .5, l = .6 + Math.floor(w() * 3) * .5; striche.push(`#241a18 ${x}% ${x + s}%`, `transparent ${x + s}% ${x + s + l}%`); x += s + l; }
  return `<aside class="bon" aria-label="Kalorien-Bon"><header><b>${esc(appName())}</b>Beleg ${String(a.nr).padStart(4, '0')}<br>${datum(a.datum, 'bon')}</header><hr>
    <dl>${mit.map(k => `<dt>${esc(gangName(a, k))}</dt><dd>${zahl(kcalGang(a[k]))}</dd>`).join('')}${n ? `<dt>${n} × Nachschlag</dt><dd>${zahl(n * haupt)}</dd>` : ''}</dl><hr>
    <dl class="summe"><dt>Pro Nase</dt><dd>${zahl(summe)} kcal</dd><dt>Zu dritt</dt><dd>${zahl(summe * 3)} kcal</dd></dl>
    ${haupt ? `<div class="nachschlag"><span>Nachschlag?</span><button data-tu="nachschlag" data-wert="-1" aria-label="Ein Nachschlag weniger"${n ? '' : ' disabled'}>−</button><output>${n}</output><button data-tu="nachschlag" data-wert="1" aria-label="Ein Nachschlag mehr"${n > 8 ? ' disabled' : ''}>+</button></div>` : ''}<hr>
    <p>Pro Nase sind das</p><ul class="gegen">${GEGEN.map(([e, k, t]) => `<li><b aria-hidden="true">${e}</b><span>${zahl(summe / k, 1)} ${t}</span></li>`).join('')}</ul>
    <details><summary>So wird gerechnet</summary><p>Geschätzt, nicht abgewogen: angenommene Gramm pro Person mal Kalorien je 100 g.</p>
      ${mit.map(k => `<p>${esc(gangName(a, k))}</p><dl>${a[k].zutaten.map(zutat).filter(z => !z.eigen).map(z => `<dt>${esc(z.name)} ${zahl(z.g)} g × ${zahl(z.kcal)}</dt><dd>${zahl(z.g * z.kcal / 100)}</dd>`).join('')}</dl>`).join('')}
      ${eigen.length ? `<p>Ohne Wert, darum nicht dabei: ${eigen.join(', ')}.</p>` : ''}
      <p>Zu dritt: ${zahl(summe)} × 3.<br>Schokolade: ÷ 535 (Tafel zu 100 g).<br>Abwasch: ÷ 150 (2 MET × 75 kg).<br>Wandern: ÷ 450 (6 MET × 75 kg).</p>
      <p>Quellen: <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">Kalorien, USDA FoodData Central</a>, <a href="https://pacompendium.com/home-activities/" target="_blank" rel="noopener">Abwasch</a> und <a href="https://pacompendium.com/walking/" target="_blank" rel="noopener">Wandern, 2024 Adult Compendium</a></p></details>
    <div class="balken" style="--strich:linear-gradient(90deg,${striche.join(',')})"></div><footer>Danke für den Hunger</footer></aside>`;
}

/* ── Musik und goldener Löffel ── */
const kassetteHtml = a => a.musik ? `<div class="kassette" role="img" aria-label="Musik: ${esc(a.musik)}"><div><small>Musik am ${datum(a.datum, 'jahr')}</small><b>${esc(a.musik)}</b><svg viewBox="0 0 200 60"><rect width="200" height="60" rx="30" fill="#2b2426"/><rect x="66" y="14" width="68" height="32" rx="4" fill="#5b4a46"/>${[34, 166].map(x => `<g class="spule" style="transform-origin:${x}px 30px"><circle cx="${x}" cy="30" r="20" fill="#f6efe4"/><circle cx="${x}" cy="30" r="8" fill="#2b2426"/>${[0, 60, 120, 180, 240, 300].map(w => `<path d="M${x} 13v7" stroke="#2b2426" stroke-width="4" transform="rotate(${w} ${x} 30)"/>`).join('')}</g>`).join('')}</svg></div></div>` : '';
const goldHtml = a => { const g = a[a.sieger], p = g && person(g.wer); return g && g.name && p.id ? `<div class="gold"><div class="loeffel"><img src="bilder/loeffel_gold.webp" alt=""></div><h3>Goldener Löffel für ${esc(p.name)}</h3><p>${esc(g.emoji)} ${esc(g.name)} war das Beste am ganzen Abend.</p></div>` : ''; };

/* ── Kühlschrank ── */
const alleFotos = (l = abende()) => l.flatMap(a => [...REIHE.filter(k => a[k].foto).map(k => ({ ...a[k].foto, art: k, text: a[k].name, a })), ...a.fotos.map(f => ({ ...f, art: 'r', a }))]);
const FILTER = { '': 'Alles', v: 'Vorspeisen', h: 'Hauptspeisen', n: 'Nachspeisen', r: 'Rundherum' };
function seiteFotos() {
  const alle = alleFotos(), l = alle.filter(f => !merk.filter || f.art === merk.filter);
  return `<div class="kueche"><div class="kuehlschrank"><img class="griff" src="bilder/griff.webp" alt="">
    <div class="schild"><h1>Kühlschranktür</h1><label class="knopf">${ic('kamera')}Fotos dazu${dateiFeld('irgendwo', true)}</label></div>
    <div class="filter" role="group" aria-label="Fotos filtern">${Object.entries(FILTER).map(([k, t]) => `<button data-tu="filter" data-wert="${k}" aria-pressed="${merk.filter === k}">${t}</button>`).join('')}</div>
    ${l.length ? `<div class="wand">${l.map((f, i) => { const z = [...new Set(REIHE.flatMap(k => f.a[k].zutaten).map(id => zutat(id).e))].filter(e => !nurPunkt(e)); return polaHtml(f, i, z[(i * 5 + 2) % z.length] || '🧲'); }).join('')}</div>` : '<p class="nix">Hier hängt noch nichts.</p>'}</div></div>`;
}

/* ── Drehteller ── */
function seiteNaechster() {
  const l = abende(), e = einst(), { basis, jetzt } = naechsteKoeche(l), [von, bis] = fenster(), a = l[0], rand = (TUECHER[a ? a.tuch : 'rot'] || TUECHER.rot).teller;
  const anfang = a ? a.datum : heute(), T = s => alsTag(s).getTime(), t0 = T(anfang), t1 = Math.max(T(plusMonate(anfang, 3)), T(heute()) + 12 * 864e5, e.termin ? T(e.termin) + 12 * 864e5 : 0), v = s => ((T(s) - t0) / (t1 - t0) * 100).toFixed(1);
  const monate = []; for (let d = alsTag(anfang); d.getTime() < t1;) { const s = isoTag(d); if ((t1 - T(s)) / (t1 - t0) > .1) monate.push(`<b style="--v:${v(s)}">${alsTag(s).toLocaleDateString('de-AT', { month: 'short' }).replace('.', '')}</b>`); d = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12); }
  const tage = e.termin ? tageBis(e.termin) : 0, wann = e.termin >= heute() && e.termin ? tage === 0 ? 'Heute ist es so weit.' : tage === 1 ? 'Morgen ist es so weit.' : `Noch ${tage} Tage.` : '';
  const w = merk.wunsch, we = (erkenne(w) || {}).emoji || '🍽️', wuensche = Object.entries(Speicher.stand.wuensche).filter(([, x]) => !x.weg).map(([id, x]) => ({ ...x, id }));
  const liste = [...(e.beispieleAus ? [] : WUENSCHE_BEISPIEL.filter(x => !Speicher.stand.wuensche[x.id])), ...wuensche.sort((x, y) => (x.zeit || 0) - (y.zeit || 0))];
  return `<section class="band zweispalt"><div class="dreh-rahmen"><div class="dreh"><img class="schatten" src="bilder/drehbrett.webp" alt=""><div class="brett" style="--w:${e.drehung * 120}"><img src="bilder/drehbrett.webp" alt="">${REIHE.map(k => `<div class="platz" style="--a:${e.leute.findIndex(p => p.id === basis[k]) * 120};--w:${e.drehung * 120}"><img src="bilder/teller_${rand}.webp" alt=""><span><b aria-hidden="true">${GANG_EMOJI[k]}</b>${GAENGE[k].kurz}</span></div>`).join('')}</div>
      ${e.leute.map((p, i) => `<div class="sitz${i ? '' : ' oben'}" style="--f:${esc(p.farbe)};--x:${[0, 38, -38][i]};--y:${[-42, 31, 31][i]}"><i>${esc(p.emoji)}</i>${esc(p.name)}</div>`).join('')}</div></div>
    <div><h1>Wer kocht was?</h1><ul class="wer">${REIHE.map(k => `<li><i style="--f:${esc(person(jetzt[k]).farbe)}">${esc(person(jetzt[k]).emoji)}</i><span><strong>${esc(person(jetzt[k]).name)}</strong> macht die ${GAENGE[k].name}</span></li>`).join('')}</ul>
      <button class="knopf" data-tu="drehen">${ic('dreh')}Eins weiterdrehen</button><p class="leise klein-text">Von selbst rückt jeder nach jedem Treff einen Gang weiter: Vorspeise, Hauptspeise, Nachspeise und wieder von vorn.</p></div></section>
    <section class="band feldband"><div class="schmal"><h2>Wann wieder?</h2><p>${a ? `Der letzte Treff war am ${datum(a.datum, 'kurz')}. In ein bis zwei Monaten wäre das zwischen ${datum(von, 'kurz')} und ${datum(bis, 'jahr')}.` : 'Sucht euch einen Abend aus.'}</p>
      <div class="monate" aria-hidden="true"><i class="fenster" style="--v:${v(von)};--l:${v(bis) - v(von)}"></i>${monate.join('')}<i class="heute" style="--v:${v(heute())}">heute</i>${e.termin ? `<i class="pin" style="--v:${v(e.termin)}">🍽️</i>` : ''}</div>
      <div class="zwei-felder"><div><label for="termin">Ausgemacht für</label><input type="date" id="termin" data-einst="termin" value="${esc(e.termin)}"></div><div><span class="lbl" id="bei-l">Gekocht wird bei</span><div class="wahl" role="group" aria-labelledby="bei-l">${e.leute.map(p => `<button data-tu="gastgeber" data-wert="${p.id}" aria-pressed="${e.bei === p.id}" style="--f:${esc(p.farbe)}"><i>${esc(p.emoji)}</i>${esc(p.name)}</button>`).join('')}</div></div></div>${wann ? `<p class="gleich">${wann}</p>` : ''}</div></section>
    <section class="band"><div class="schmal"><h2>Was wir noch kochen wollen</h2><ul>${liste.map(x => `<li class="wunsch"><b aria-hidden="true">${esc(x.emoji)}</b><span>${esc(x.text)}</span><button data-tu="wunschweg" data-wert="${esc(x.id)}" aria-label="${esc(x.text)} streichen">${ic('weg')}</button></li>`).join('')}</ul>
      <form class="zeile" data-form="wunsch"><label class="sr" for="wunsch">Neue Idee</label><input id="wunsch" data-merk="wunsch" value="${esc(w)}" maxlength="90" autocomplete="off" placeholder="Was fehlt noch?"><button class="knopf" aria-label="Idee aufschreiben">${w ? `<span aria-hidden="true">${esc(we)}</span>` : ''}${ic('plus')}</button></form></div></section>`;
}

/* ── Bilanz ── */
function seiteBilanz() {
  const l = abende(), e = einst(); if (!l.length) return `<div class="band leerstand"><h1>Bilanz</h1><p>Nach dem ersten Treff wird hier mitgezählt: Zutaten, Teller, Kalorien und goldene Löffel.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></div>`;
  const gaenge = l.flatMap(a => REIHE.filter(k => a[k].name || a[k].zutaten.length).map(k => ({ ...a[k], k, a }))), regal = {};
  for (const g of gaenge) for (const id of new Set(g.zutaten)) (regal[id] = regal[id] || []).push(g);
  const vorrat = Object.entries(regal).map(([id, g]) => ({ z: zutat(id), g })).sort((x, y) => y.g.length - x.g.length || (x.z.name < y.z.name ? -1 : 1));
  const proBrett = innerWidth < 640 ? 5 : innerWidth < 1000 ? 8 : 11, bretter = []; for (let i = 0; i < vorrat.length; i += proBrett) bretter.push(vorrat.slice(i, i + proBrett));
  const meist = vorrat.length ? vorrat[0].g.length : 1, offen = merk.regalAuf ? bretter : bretter.slice(0, 4), fund = vorrat.find(x => x.z.id === merk.zutat) || vorrat[0], kcal = l.map(kcalAbend), max = Math.max(...kcal, 1);
  const gold = e.leute.map(p => ({ p, n: l.filter(a => a.sieger && a[a.sieger].wer === p.id && a[a.sieger].name).length })).sort((x, y) => y.n - x.n);
  return `<section class="band"><h1>Bilanz</h1><div class="zahlen"><div><b>${l.length}</b><span>${l.length === 1 ? 'Treff' : 'Treffs'}</span></div><div><b>${gaenge.length}</b><span>Gänge gekocht</span></div><div><b>${vorrat.length}</b><span>verschiedene Zutaten</span></div><div><b>${zahl(alleFotos(l).length)}</b><span>Fotos an der Tür</span></div></div></section>
    <section class="speis band"><h2>Speisekammer</h2><p>Je größer, desto öfter war die Zutat dabei. Antippen verrät, worin.</p>
      <p class="fund" role="status">${fund ? `<strong>${esc(fund.z.e)} ${esc(fund.z.name)}</strong> war in ${aufzaehlen(fund.g.slice(0, 3).map(g => esc(g.name || GAENGE[g.k].name)))}${fund.g.length > 3 ? ` und noch ${fund.g.length - 3}-mal` : ''}.` : ''}</p>
      <div class="regal">${offen.map(b => `<div class="brettl">${b.map(({ z, g }) => `<button data-tu="zutat" data-wert="${esc(z.id)}" data-n="${g.length}×" aria-pressed="${fund.z.id === z.id}"${nurPunkt(z.e) ? ' class="glasl"' : ''} aria-label="${esc(z.name)}, ${g.length}-mal" style="--g:${(28 + 28 * (meist > 1 ? (g.length - 1) / (meist - 1) : 0)).toFixed(0)}">${nurPunkt(z.e) ? `🫙<small>${z.eigen ? '' : esc(z.e)}</small>` : esc(z.e)}</button>`).join('')}</div>`).join('')}</div>
      ${bretter.length > 4 ? `<button class="textknopf" data-tu="regal">${merk.regalAuf ? 'Weniger zeigen' : 'Alle Zutaten zeigen'}</button>` : ''}</section>
    <section class="band zweispalt oben"><div><h2>Wer hat was gekocht?</h2><p class="leise">Ein Teller pro Gang. Sind die Türme gleich hoch, war es gerecht.</p>
      <div class="stapel"><span></span>${REIHE.map(k => `<span class="kopf-z">${GAENGE[k].kurz}</span>`).join('')}${e.leute.map(p => `<span class="name"><i style="--f:${esc(p.farbe)}">${esc(p.emoji)}</i>${esc(p.name)}</span>${REIHE.map(k => { const n = gaenge.filter(g => g.k === k && g.wer === p.id).length; return `<span class="turm" role="img" aria-label="${esc(p.name)}: ${n}-mal ${GAENGE[k].name}">${'<i></i>'.repeat(Math.min(n, 6))}<b>${n}</b></span>`; }).join('')}`).join('')}</div></div>
      <div><h2>Kalorien pro Nase</h2><p class="leise">Geschätzt, die Rechnung steht am Bon vom jeweiligen Abend.</p><ul class="kcal">${l.map((a, i) => `<li><a href="#abend-${esc(a.id)}"><span>${esc(titelVon(a))}<b>${zahl(kcal[i])}</b></span><div class="tuch" data-tuch="${esc(a.tuch)}" style="--l:${(kcal[i] / max * 100).toFixed(1)}"></div></a></li>`).join('')}</ul>
      <h2 class="abstand">Goldene Löffel</h2><ul class="podest">${gold.map(({ p, n }) => `<li><span class="koch"><i style="--f:${esc(p.farbe)}">${esc(p.emoji)}</i>${esc(p.name)}</span><span class="gl" aria-hidden="true">${'<img src="bilder/loeffel_gold.webp" alt="">'.repeat(Math.min(n, 9))}</span><strong>${n || 'noch keiner'}</strong></li>`).join('')}</ul></div></section>`;
}

/* ── Zettel „Probe“ ── */
function probeHtml() {
  const e = einst(), wo_ = { claude: 'Einträge und Fotos liegen bei dieser Probe und sind auch auf deinen anderen Geräten da.', geraet: 'Einträge und Fotos liegen nur in diesem Browser.', fluechtig: 'Dieser Browser lässt nichts speichern: Beim Schließen ist alles weg.', verbindet: 'Der Speicher wird gerade verbunden …', getrennt: 'Der Speicher ist gerade nicht erreichbar.' }[Speicher.art];
  return `<div class="blatt-kopf"><h2>Zum Ausprobieren</h2><button class="zu" data-tu="zu" aria-label="Schließen">${ic('zu')}</button></div>
    <p>Hier ist noch nichts fix. Tipp dich durch und schreib im Chat, was anders gehört.</p>
    <h3 class="abstand">Wie soll es heißen?</h3><div class="namen">${NAMEN.map(n => `<button data-tu="name" data-wert="${n.id}" aria-pressed="${e.name === n.id}"><b>${esc(n.name)}</b><code>${esc(n.adresse)}</code><span>${esc(n.warum)}</span></button>`).join('')}</div>
    <label for="eigen">Oder etwas Eigenes</label><input id="eigen" data-einst="eigen" value="${esc(e.eigen)}" maxlength="24" autocomplete="off" placeholder="Name eintippen">
    <h3 class="abstand">Wer kocht?</h3><div class="drei-namen">${e.leute.map((p, i) => `<div><input id="le-${p.id}" aria-label="Emoji für ${esc(p.name)}" data-leute="${i}.emoji" value="${esc(p.emoji)}"><input id="ln-${p.id}" aria-label="Name ${i + 1}" data-leute="${i}.name" value="${esc(p.name)}" maxlength="12" autocomplete="off"></div>`).join('')}</div>
    <h3 class="abstand">Anzeige</h3><label class="schalter"><input type="checkbox" id="bsp" data-einst="beispiele"${e.beispieleAus ? '' : ' checked'}>Erfundene Beispiel-Treffs zeigen</label><label class="schalter"><input type="checkbox" id="kam" data-einst="kamera"${e.kamera ? ' checked' : ''}>Fotos wie aus der Einwegkamera</label>
    <p class="leise abstand">${wo_}</p>`;
}

/* ── Foto groß ── */
function grossHtml(l, i) {
  return `<div class="bahn" tabindex="0">${l.map(f => `<div><figure class="pola"><button data-tu="zu" aria-label="Foto schließen">${filmHtml(f.id, f.text || 'Foto vom Treff', f.a.datum)}</button><figcaption>${esc(f.text || titelVon(f.a))}</figcaption></figure></div>`).join('')}</div>
    ${l[i] && l[i].art === 'r' ? `<button class="weg" data-tu="fotoweg" data-wert="${esc(l[i].id)}">Foto abnehmen</button>` : ''}<button class="zu" data-tu="zu" aria-label="Schließen">${ic('zu')}</button>
    ${l.length > 1 ? `<nav><button data-tu="blaettern" data-wert="-1" aria-label="Voriges Foto"${i ? '' : ' disabled'}>${ic('zurueck')}</button><button data-tu="blaettern" data-wert="1" aria-label="Nächstes Foto"${i < l.length - 1 ? '' : ' disabled'}>${ic('vor')}</button></nav>` : ''}`;
}
