/* Die Seiten. Jede Funktion gibt nur HTML zurück, gezeichnet wird in app.js. */

/* ── Kopf ── */
const kopfTitel = s => s === 'neu' ? 'Neuer Treff' : 'Treff bearbeiten';
function kopfHtml(seite, a) {
  const probe = '<button class="duenn" data-tu="probe">Probe</button>';
  if (seite === 'abend') return `<a class="hin" href="#treffs">${ic('zurueck')}Alle Treffs</a><a class="duenn" href="#bearbeiten-${esc(a.id)}">Bearbeiten</a>`;
  if (seite === 'neu' || seite === 'bearbeiten') return `<button class="hin" data-tu="abbrechen">${ic('zu')}Abbrechen</button>`;
  return `<a class="marke" href="#treffs">${esc(appName())}</a>${probe}`;
}

/* ── Startseite ── */
const treffHtml = (a, gross) => `<a class="treff${gross ? ' vorn' : ''}" href="#abend-${esc(a.id)}" data-abend="${esc(a.id)}" aria-label="${esc(titelVon(a))}, ${datum(a.datum, 'lang')}">
  <span class="titel"><small>${datum(a.datum, 'lang')}</small><strong>${esc(titelVon(a))}</strong></span>${dreiHtml(a, !gross)}</a>`;
function seiteTreffs() {
  const [neu, ...alt] = abende(); let jahr = '';
  if (!neu) return `<h1 class="sr">${esc(appName())}</h1><section class="band leerstand"><h2>Noch ist alles offen</h2><p>Sobald der erste Treff eingetragen ist, steht er hier mit euren drei Gängen.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>${felderHtml()}`;
  return `<h1 class="sr">${esc(appName())}</h1>${treffHtml(neu, true)}${vorschauHtml()}${erinnerungHtml(alt)}`
    + (alt.length ? `<section class="davor"><h2 class="band">Davor</h2><div class="reihe">${alt.map(a => treffHtml(a)).map((h, i) => { const j = alt[i].datum.slice(0, 4), neuesJahr = j !== (jahr || neu.datum.slice(0, 4)); jahr = j; return (neuesJahr ? `<h3 class="jahr">${j}</h3>` : '') + h; }).join('')}</div></section>` : '')
    + (abende().some(a => a.beispiel) ? '<p class="band leise fuss">Diese Treffs sind erfunden, die Fotos haben andere Leute gemacht. Wer, steht unter „Probe“. Dort lassen sie sich auch ausblenden.</p>' : '');
}
const fenster = () => { const a = abende()[0]; return a ? [plusMonate(a.datum, 1), plusMonate(a.datum, 2)] : [heute(), plusMonate(heute(), 1)]; };
function wannText() {
  const e = einst(), [von, bis] = fenster();
  return e.termin && e.termin >= heute() ? `${datum(e.termin, 'lang')}${person(e.bei).id ? ', bei ' + esc(person(e.bei).name) : ''}` : bis < heute() ? 'Es wird wieder Zeit' : `Irgendwann zwischen ${datum(von, 'kurz')} und ${datum(bis, 'kurz')}`;
}
/* Das leere Bild aus drei Farbflächen: So schaut ein Treff aus, bevor es Fotos gibt. */
function felderHtml() {
  const { jetzt } = naechsteKoeche(), z = Math.max(4, ...REIHE.map(k => [...person(jetzt[k]).name].length));
  return `<span class="felder" style="--z:${z}"><span class="drei">${REIHE.map(k => `<span class="feld ${k}"><span>${GAENGE[k].name}</span><b data-name="${esc(jetzt[k])}">${esc(person(jetzt[k]).name)}</b></span>`).join('')}</span></span>`;
}
const vorschauHtml = () => `<a class="treff vorschau" href="#naechster"><span class="titel"><strong>Nächster Treff</strong><small>${wannText()}</small></span>${felderHtml()}</a>`;
/* Jeden Tag ein anderes Foto von früher. */
function erinnerungHtml(alt) {
  const l = alt.flatMap(a => a.fotos.map(f => ({ ...f, a }))); if (!l.length) return '';
  const f = l[Math.floor(alsTag(heute()).getTime() / 864e5) % l.length];
  return `<a class="erinnerung" href="#abend-${esc(f.a.id)}">${filmHtml(f.id, f.text || 'Foto vom Treff', f.a.datum)}<span class="titel"><strong>Weißt du noch?</strong><small>${f.text ? esc(f.text) + '. ' : ''}${esc(titelVon(f.a))}, ${vorZeit(f.a.datum)}</small></span></a>`;
}

/* ── Fotos ── Der orange Datumsstempel kommt von den alten Kompaktkameras. */
const stempel = s => { const d = alsTag(s); return `${d.getDate()} ${d.getMonth() + 1} '${String(d.getFullYear()).slice(2)}`; };
const filmHtml = (id, text, tag, stil = '') => `<span class="film"><img src="${bildQuelle(id)}" alt="${esc(text)}" loading="lazy" decoding="async" draggable="false"${stil ? ` style="${stil}"` : ''}><span class="stempel" aria-hidden="true">${esc(stempel(tag))}</span></span>`;
const dateiFeld = (was, mehrere) => `<input type="file" accept="image/*" class="sr" data-datei="${was}"${mehrere ? ' multiple' : ''}>`;
const fotoDazu = () => `<label class="knopf still">${ic('kamera')}Fotos dazu${dateiFeld('abend', true)}</label>`;
const grossKnopf = (f, klasse = '', stil = '') => `<button class="${klasse}" data-tu="gross" data-wert="${esc(f.id)}" aria-label="${esc(f.text || 'Foto')} groß ansehen"${stil ? ` style="${stil}"` : ''}>`;

/* ── Ein Abend ── */
function seiteAbend(a) {
  const l = abende(), i = l.findIndex(x => x.id === a.id), gast = person(a.bei);
  const nachbar = (n, r) => n ? `<a href="#abend-${esc(n.id)}"><small>${r < 0 ? 'Davor' : 'Danach'}</small><strong>${esc(titelVon(n))}</strong></a>` : '<span></span>';
  return `<header class="titel band"><small>${datum(a.datum, 'lang')}</small><h1>${esc(titelVon(a))}</h1>${a.titel || gast.id ? `<p>${[a.titel ? `Treff Nr. ${a.nr}` : '', gast.id ? `bei ${wer(a.bei)}` : ''].filter(Boolean).join(', ')}</p>` : ''}</header>
    <section class="menue-karte" data-abend="${esc(a.id)}" data-an="${merk.an}" aria-label="Die drei Gänge">${dreiWahl(a, merk.an, 'gang')}<div class="gaenge">${REIHE.map(k => gangHtml(a, k)).join('')}</div></section>`
    + ablaufHtml(a) + ohneZeitHtml(a) + kalorienHtml(a)
    + (a.spruch.text ? `<section class="band spruch"><blockquote>„${esc(a.spruch.text)}“</blockquote>${person(a.spruch.wer).id ? `<p>${esc(person(a.spruch.wer).name)}</p>` : ''}</section>` : '')
    + nebenbeiHtml(a)
    + `<nav class="band weiter" aria-label="Andere Treffs">${nachbar(l[i + 1], -1)}${nachbar(l[i - 1], 1)}</nav>`;
}
function gangHtml(a, k) {
  const g = a[k], p = person(g.wer);
  return `<article class="gang${merk.an === k ? ' an' : ''}" id="gang-${k}"><small>${GAENGE[k].name}${p.id ? ' von ' + wer(g.wer) : ''}</small><h2>${esc(g.name || 'Noch offen')}</h2>
    ${g.zutaten.length ? `<ul class="zutaten">${g.zutaten.map(zutat).map(z => `<li><b aria-hidden="true">${esc(z.e)}</b>${esc(z.name)}</li>`).join('')}</ul>` : ''}${g.notiz ? `<p class="notiz">${esc(g.notiz)}</p>` : ''}
    ${g.foto ? `<button class="textknopf" data-tu="gross" data-wert="${esc(g.foto.id)}">${ic('gross')}Foto groß ansehen</button>` : `<label class="knopf still">${ic('kamera')}Foto dazu${dateiFeld(k)}</label>`}</article>`;
}

/* ── Abendverlauf ── Hinter jeder Uhrzeit liegt die Farbe, die der Himmel da ungefähr gehabt hat (himmel.js).
   Einträge ohne Uhrzeit gehen nicht verloren, sie stehen am Anfang. */
function punkte(a) {
  const t = a.ablauf.filter(p => p.t), zeiten = [...t.filter(p => p.z).map(p => minuten(p.z)), ...a.fotos.filter(f => f.t).map(f => minuten(f.t))], erste = zeiten.length ? Math.min(...zeiten) : 0;
  return [...t.map((p, i) => ({ ...p, m: p.z ? minuten(p.z) : erste || 1110 + i * 40 })), ...a.fotos.filter(f => f.t).map(f => ({ z: f.t, m: minuten(f.t), foto: f }))].sort((x, y) => x.m - y.m);
}
function ablaufHtml(a) {
  const l = punkte(a); if (!l.length) return `<section class="band ohne-himmel"><h2>So lief der Abend</h2><p class="leise">Noch keine Zeiten eingetragen.</p>${fotoDazu()}</section>`;
  const von = l[0].m, bis = l[l.length - 1].m, unter = Himmel.untergang(a.datum), sonne = l.some(p => p.z) && unter && unter > von - 20 && unter < bis + 20;
  if (sonne) l.splice(l.findIndex(p => p.m > unter) < 0 ? l.length : l.findIndex(p => p.m > unter), 0, { m: unter, sonne: true });
  const uhr = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`, luft = (p, n) => Math.min(76, Math.max(26, ((n ? n.m : p.m + 60) - p.m) * .5)).toFixed(0);
  return `<section class="himmel" aria-label="Abendverlauf"><header style="background:${Himmel.verlauf(a.datum, l[0].m - 45, l[0].m)}"><h2>So lief der Abend</h2><button class="knopf hell" data-tu="film">${ic('spiel')}Rückblick abspielen</button></header>
    <ol>${l.map((p, i) => `<li${p.sonne ? ' class="sonne"' : p.foto ? ' class="mit-foto"' : ''} style="--luft:${luft(p, l[i + 1])}px;background:${Himmel.verlauf(a.datum, p.m, l[i + 1] ? l[i + 1].m : p.m + 60)}">${p.sonne ? `<p>Sonnenuntergang ca. ${uhr(p.m)}</p>`
    : `<time>${esc(p.z || '')}</time>${p.foto ? `<figure>${grossKnopf(p.foto)}${filmHtml(p.foto.id, p.foto.text || 'Foto vom Treff', a.datum)}</button>${p.foto.text ? `<figcaption>${esc(p.foto.text)}</figcaption>` : ''}</figure>` : `<p>${p.e ? `<b aria-hidden="true">${esc(p.e)}</b>` : ''}${esc(p.t)}</p>`}`}</li>`).join('')}</ol>
    <footer style="background:${Himmel.farbe(a.datum, bis + 60)}"><label class="knopf hell">${ic('kamera')}Fotos dazu${dateiFeld('abend', true)}</label><p>Die Farben zeigen, wie hell es um diese Uhrzeit ungefähr war, gerechnet für die Mitte Österreichs.</p></footer></section>`;
}
function ohneZeitHtml(a) {
  const l = a.fotos.filter(f => !f.t);
  return l.length ? `<section class="ohne-zeit"><h2 class="band">Noch mehr Fotos</h2>${mosaik(l.map(f => ({ ...f, a })))}</section>` : '';
}

/* ── Rückblick ── Der Abend zum Zuschauen: Einträge, Fotos und Gerichte der Reihe nach. Passt ein Eintrag zu einem Gang, liegt dessen Foto dahinter. */
function schritte(a) {
  const l = punkte(a), offen = new Set(REIHE.filter(k => a[k].foto)), gast = person(a.bei), ende = l.length ? l[l.length - 1].m : 1200;
  const aus = [{ m: (l.length ? l[0].m : 1110) - 30, titel: titelVon(a), text: datum(a.datum, 'lang') + (gast.id ? ', bei ' + gast.name : '') }];
  for (const p of l) {
    if (p.foto) { aus.push({ m: p.m, z: p.z, foto: p.foto, text: p.foto.text }); continue; }
    const k = [...offen].find(x => p.e && p.e === a[x].emoji || a[x].name && p.t.toLowerCase().includes(a[x].name.toLowerCase()) || p.t.startsWith(GAENGE[x].name)); if (k) offen.delete(k);
    aus.push({ m: p.m, z: p.z, e: p.e, text: p.t, foto: k ? a[k].foto : null, stil: k });
  }
  for (const k of offen) aus.push({ m: ende, foto: a[k].foto, stil: k, text: a[k].name });
  for (const f of a.fotos) if (!f.t) aus.push({ m: ende + 30, foto: f, text: f.text });
  if (a.spruch.text) aus.push({ m: ende + 60, titel: `„${a.spruch.text}“`, text: person(a.spruch.wer).id ? person(a.spruch.wer).name : '' });
  return aus;
}
function rueckblickHtml(a, i, steht) {
  const l = schritte(a), s = l[i], dauer = Math.min(8, 2.6 + (s.text || '').length * .045 + (s.foto ? .8 : 0)).toFixed(1);
  return `<div class="szene" id="szene-${i}" style="background:${Himmel.verlauf(a.datum, s.m - 40, s.m + 40)}">${s.foto ? `<img src="${bildQuelle(s.foto.id)}" alt=""${s.stil ? ` style="object-position:${+s.foto.x}% ${+s.foto.y}%"` : ''}>` : ''}
      <div class="wort${s.foto ? ' ueber' : ''}">${s.z ? `<time>${esc(s.z)}</time>` : ''}${s.titel ? `<h2>${esc(s.titel)}</h2>` : s.e && !s.foto ? `<b aria-hidden="true">${esc(s.e)}</b>` : ''}${s.text ? `<p>${esc(s.text)}</p>` : ''}</div></div>
    <div class="strecke" aria-hidden="true">${l.map((x, n) => `<i${n < i ? ' class="war"' : n === i ? ` class="ist" style="--dauer:${dauer}s"` : ''}></i>`).join('')}</div>
    <button class="halb" data-tu="filmhin" data-wert="-1" aria-label="Zurück"${i ? '' : ' disabled'}></button><button class="halb rechts" data-tu="filmhin" data-wert="1" aria-label="Weiter"${i < l.length - 1 ? '' : ' disabled'}></button>
    <button class="rund halt" data-tu="filmhalt" aria-label="${steht ? 'Weiterspielen' : 'Anhalten'}">${ic(steht ? 'spiel' : 'pause')}</button><button class="rund zu" data-tu="zu" aria-label="Schließen" autofocus>${ic('zu')}</button>`;
}

/* ── Kalorien ── Schokolade: USDA 535 kcal je 100 g. Bewegung: MET × 75 kg = kcal pro Stunde (Compendium 2024). */
const GEGEN = [[535, 'Tafeln Milchschokolade'], [2 * 75, 'Stunden Abwasch'], [6 * 75, 'Stunden Wandern']];
const legende = () => `<p class="legende">${REIHE.map(k => `<span><i class="${k}"></i>${GAENGE[k].name}</span>`).join('')}</p>`;
function kalorienHtml(a) {
  const mit = REIHE.filter(k => a[k].zutaten.length); if (!mit.length) return '';
  const summe = kcalAbend(a), n = a.nachschlag, haupt = kcalGang(a.h), eigen = mit.flatMap(k => a[k].zutaten).map(zutat).filter(z => z.eigen).map(z => esc(z.name));
  return `<section class="band kalorien"><div><h2>Kalorien</h2><p class="riesig"><b>${zahl(summe)}</b> kcal pro Nase, geschätzt</p>
      <div class="balken" aria-hidden="true">${mit.map(k => `<i class="${k}" style="flex-grow:${kcalGang(a[k])}"></i>${k === 'h' && n && haupt ? `<i class="h" style="flex-grow:${n * haupt}"></i>` : ''}`).join('')}</div>
      <dl>${mit.map(k => `<dt><i class="${k}"></i>${esc(gangName(a, k))}</dt><dd>${zahl(kcalGang(a[k]))}</dd>${k === 'h' && n && haupt ? `<dt><i class="h"></i>${n} × Nachschlag</dt><dd>${zahl(n * haupt)}</dd>` : ''}`).join('')}<dt class="summe">Zu dritt</dt><dd class="summe">${zahl(summe * 3)}</dd></dl>
      ${haupt ? `<div class="nachschlag"><span>Nachschlag?</span><button data-tu="nachschlag" data-wert="-1" aria-label="Ein Nachschlag weniger"${n ? '' : ' disabled'}>−</button><output>${n}</output><button data-tu="nachschlag" data-wert="1" aria-label="Ein Nachschlag mehr"${n > 8 ? ' disabled' : ''}>+</button></div>` : ''}</div>
    <div><h3>Pro Nase sind das</h3><ul class="gegen">${GEGEN.map(([k, t]) => `<li><b>${zahl(summe / k, 1)}</b>${t}</li>`).join('')}</ul>
      <details><summary>So wird gerechnet</summary><p>Geschätzt, nicht abgewogen: angenommene Gramm pro Person mal Kalorien je 100 g.</p>
        ${mit.map(k => `<h4>${esc(gangName(a, k))}</h4><dl>${a[k].zutaten.map(zutat).filter(z => !z.eigen).map(z => `<dt>${esc(z.name)}, ${zahl(z.g)} g × ${zahl(z.kcal)}</dt><dd>${zahl(z.g * z.kcal / 100)}</dd>`).join('')}</dl>`).join('')}
        ${eigen.length ? `<p>Ohne Wert, darum nicht dabei: ${eigen.join(', ')}.</p>` : ''}
        <p>Zu dritt: ${zahl(summe)} × 3.<br>Schokolade: ÷ 535 (Tafel zu 100 g).<br>Abwasch: ÷ 150 (2 MET × 75 kg).<br>Wandern: ÷ 450 (6 MET × 75 kg).</p>
        <p>Quellen: <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">Kalorien, USDA FoodData Central</a>, <a href="https://pacompendium.com/home-activities/" target="_blank" rel="noopener">Abwasch</a> und <a href="https://pacompendium.com/walking/" target="_blank" rel="noopener">Wandern, 2024 Adult Compendium</a></p></details></div></section>`;
}
function nebenbeiHtml(a) {
  const g = a[a.sieger], p = g && person(g.wer), gold = g && g.name && p.id;
  return a.musik || gold ? `<dl class="band nebenbei">${gold ? `<div class="gold"><dt>Goldener Löffel</dt><dd>${esc(p.name)} für ${esc(g.name)}</dd></div>` : ''}${a.musik ? `<div class="musik"><dt>Musik</dt><dd>${esc(a.musik)}</dd></div>` : ''}</dl>` : '';
}

/* ── Alle Fotos ── */
const alleFotos = (l = abende()) => l.flatMap(a => [...REIHE.filter(k => a[k].foto).map(k => ({ ...a[k].foto, art: k, text: a[k].name, a })), ...a.fotos.map(f => ({ ...f, art: 'r', a }))]);
const FILTER = { '': 'Alle', v: 'Vorspeisen', h: 'Hauptspeisen', n: 'Nachspeisen', r: 'Rundherum' };
/* Am Handy drei in einer Reihe, am Schluss lieber zwei Paare als ein Foto allein, und das erste darf groß sein.
   Am größeren Schirm höchstens vier in einer Reihe (--k), die oberen Reihen haben weniger und damit größere Fotos. */
function mosaik(l, erstesGross = l.length > 2) {
  const r = l.length - (erstesGross ? 1 : 0), paare = r % 3 === 1 && r > 1 ? 4 : r % 3 === 2 ? 2 : 0, reihen = Math.ceil(l.length / 4), je = Math.floor(l.length / reihen), kleine = (reihen - l.length % reihen) * je;
  return `<div class="mosaik">${l.map((f, i) => { const n = i - (erstesGross ? 1 : 0), breit = n < 0 || r === 1; return grossKnopf(f, breit ? 'breit' : '', `--b:${breit ? 100 : n >= r - paare ? 50 : 33.33}%;--k:${i < kleine ? je : je + 1}`) + filmHtml(f.id, f.text || 'Foto vom Treff', f.a.datum, f.x === undefined ? '' : `object-position:${+f.x}% ${+f.y}%`) + '</button>'; }).join('')}</div>`;
}
function seiteFotos() {
  if (!abende().length) return `<section class="band leerstand"><h1>Fotos</h1><p>Sobald der erste Treff eingetragen ist, sammeln sich hier eure Fotos.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>`;
  const alle = alleFotos(), l = alle.filter(f => !merk.filter || f.art === merk.filter);
  return `<header class="band seitenkopf"><h1>Fotos</h1><label class="knopf still">${ic('kamera')}Fotos dazu${dateiFeld('irgendwo', true)}</label></header>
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
  return `<header class="titel band"><h1>Nächster Treff</h1><small>${wannText()}</small></header>${felderHtml()}
    <section class="band drehen"><button class="knopf" data-tu="drehen">${ic('dreh')}Eins weiterdrehen</button><p class="leise">Nach jedem Treff rückt ihr von selbst weiter: Vorspeise, Hauptspeise, Nachspeise und wieder von vorn.</p></section>
    <div class="paar"><section class="band schmal"><h2>Wann wieder?</h2><p>${a ? `Der letzte Treff war am ${datum(a.datum, 'kurz')}. Ein bis zwei Monate später, das wäre zwischen ${datum(von, 'kurz')} und ${datum(bis, 'jahr')}.` : 'Sucht euch einen Abend aus.'}</p>
      <div class="monate" aria-hidden="true"><i class="fenster" style="--v:${v(von)};--l:${(v(bis) - v(von)).toFixed(1)}"></i>${monate.join('')}<i class="heute" style="--v:${v(heute())}"><span>heute</span></i>${e.termin ? `<i class="pin${v(e.termin) > 68 ? ' links' : ''}" style="--v:${v(e.termin)}"><span>${datum(e.termin, 'kurz')}</span></i>` : ''}</div>
      <div class="zwei-felder"><div><label for="termin">Ausgemacht für</label><input type="date" id="termin" data-einst="termin" value="${esc(e.termin)}"></div><div><span class="lbl">Gekocht wird bei</span>${leuteWahl('gastgeber', e.bei, 'Gekocht wird bei')}</div></div>${bald ? `<p class="gleich">${bald}</p>` : ''}</section>
    <section class="band schmal"><h2>Was wir noch kochen wollen</h2><ul class="wuensche">${liste.map(x => `<li class="wunsch"><b aria-hidden="true">${esc(x.emoji)}</b><span>${esc(x.text)}</span><button data-tu="wunschweg" data-wert="${esc(x.id)}" aria-label="${esc(x.text)} streichen">${ic('zu')}</button></li>`).join('')}</ul>
      <form class="zeile" data-form="wunsch"><label class="sr" for="wunsch">Neue Idee</label><input id="wunsch" data-merk="wunsch" value="${esc(w)}" maxlength="90" autocomplete="off" placeholder="Was fehlt noch?"><button class="knopf" aria-label="Idee aufschreiben">${w ? `<span aria-hidden="true">${esc(we)}</span>` : ''}${ic('plus')}</button></form></section></div>`;
}

/* ── Bilanz ── */
function seiteBilanz() {
  const l = abende(), e = einst(); if (!l.length) return `<section class="band leerstand"><h1>Bilanz</h1><p>Nach dem ersten Treff wird hier mitgezählt: Zutaten, Gänge, Kalorien und goldene Löffel.</p><a class="knopf" href="#neu">${ic('plus')}Ersten Treff eintragen</a></section>`;
  const gaenge = l.flatMap(a => REIHE.filter(k => a[k].name || a[k].zutaten.length).map(k => ({ ...a[k], k, a }))), wo = {};
  for (const g of gaenge) for (const id of new Set(g.zutaten)) (wo[id] = wo[id] || []).push(g);
  const vorrat = Object.entries(wo).map(([id, g]) => ({ z: zutat(id), g })).sort((x, y) => y.g.length - x.g.length || (x.z.name < y.z.name ? -1 : 1)), oft = vorrat.length ? vorrat[0].g.length : 1;
  const offen = merk.alleZutaten ? vorrat : vorrat.slice(0, 24), fund = vorrat.find(x => x.z.id === merk.zutat) || vorrat[0], kcal = l.map(kcalAbend), max = Math.max(...kcal, 1);
  const gekocht = e.leute.map(p => ({ p, n: REIHE.map(k => gaenge.filter(g => g.k === k && g.wer === p.id).length) })), meist = Math.max(1, ...gekocht.map(x => x.n.reduce((s, y) => s + y, 0)));
  const gold = e.leute.map(p => ({ p, n: l.filter(a => a.sieger && a[a.sieger].wer === p.id && a[a.sieger].name).length })).sort((x, y) => y.n - x.n), was = n => REIHE.map((k, i) => `${n[i]}-mal ${GAENGE[k].name}`).join(', ');
  return `<section class="band"><h1>Bilanz</h1><ul class="zahlen"><li><b>${l.length}</b>${l.length === 1 ? 'Treff' : 'Treffs'}</li><li><b>${gaenge.length}</b>Gänge gekocht</li><li><b>${vorrat.length}</b>verschiedene Zutaten</li><li><b>${zahl(alleFotos(l).length)}</b>Fotos</li></ul></section>
    ${vorrat.length ? `<section class="band speis"><h2>Zutaten</h2><p class="leise">Je größer, desto öfter war sie dabei. Antippen zeigt, worin.</p>
      <p class="fund" role="status"><strong>${esc(fund.z.name)}</strong> war in ${aufzaehlen(fund.g.slice(0, 3).map(g => esc(g.name || GAENGE[g.k].name)))}${fund.g.length > 3 ? ` und noch ${fund.g.length - 3}-mal` : ''}.</p>
      <div class="vorratsliste">${offen.map(({ z, g }) => `<button data-tu="zutat" data-wert="${esc(z.id)}" aria-pressed="${fund.z.id === z.id}" aria-label="${esc(z.name)}, ${g.length}-mal" style="--g:${(26 + 30 * (oft > 1 ? (g.length - 1) / (oft - 1) : 0)).toFixed(0)}px">${nurPunkt(z.e) ? `<span>${esc(z.name)}</span>` : esc(z.e)}</button>`).join('')}</div>
      ${vorrat.length > 24 ? `<button class="textknopf" data-tu="zutaten">${merk.alleZutaten ? 'Weniger zeigen' : `Alle ${vorrat.length} zeigen`}</button>` : ''}</section>` : ''}
    <section class="band zweispalt"><div><h2>Wer hat was gekocht?</h2>${legende()}
      <ul class="anteile">${gekocht.map(({ p, n }) => `<li><span>${esc(p.name)}</span><div class="balken hoch" role="img" aria-label="${esc(p.name)}: ${was(n)}" title="${was(n)}" style="width:${(n.reduce((s, y) => s + y, 0) / meist * 100).toFixed(1)}%">${REIHE.map((k, i) => n[i] ? `<i class="${k}" style="flex-grow:${n[i]}">${n[i]}</i>` : '').join('')}</div></li>`).join('')}</ul></div>
      <div><h2>Kalorien pro Nase</h2>${legende()}<ul class="anteile kcal">${l.map((a, i) => { const t = REIHE.map(k => [k, kcalGang(a[k]) * (k === 'h' ? 1 + a.nachschlag : 1)]).filter(([, w]) => w), text = t.map(([k, w]) => `${GAENGE[k].name} ${zahl(w)}`).join(', '); return `<li><a href="#abend-${esc(a.id)}"><span>${esc(titelVon(a))}<b>${zahl(kcal[i])}</b></span><div class="balken" title="${text}" style="width:${(kcal[i] / max * 100).toFixed(1)}%">${t.map(([k, w]) => `<i class="${k}" style="flex-grow:${w}"></i>`).join('')}</div><span class="sr">${text}</span></a></li>`; }).join('')}</ul></div></section>
    <section class="band"><h2>Goldene Löffel</h2><ul class="podest">${gold.map(({ p, n }) => `<li><b>${n}</b>${esc(p.name)}</li>`).join('')}</ul></section>`;
}

/* ── Zettel „Probe“ ── */
function probeHtml() {
  const e = einst(), wo = { claude: 'Einträge und Fotos liegen bei dieser Probe und sind auch auf deinen anderen Geräten da.', geraet: 'Einträge und Fotos liegen nur in diesem Browser.', fluechtig: 'Dieser Browser lässt nichts speichern: Beim Schließen ist alles weg.', verbindet: 'Der Speicher wird gerade verbunden …', getrennt: 'Der Speicher ist gerade nicht erreichbar.' }[Speicher.art];
  return `<div class="blatt-kopf"><h2>Zum Ausprobieren</h2><button class="rund" data-tu="zu" aria-label="Schließen">${ic('zu')}</button></div>
    <p>Hier ist noch nichts fix. Tipp dich durch und schreib im Chat, was anders gehört.</p>
    <h3>Welche Farben?</h3><div class="farben" role="group" aria-label="Farben">${Object.entries(FARBEN).map(([id, name]) => `<button data-tu="farbe" data-wert="${id}" aria-pressed="${e.farbe === id}"><span class="drei" data-farbe="${id}">${REIHE.map(k => `<i class="${k}"></i>`).join('')}</span>${name}</button>`).join('')}</div>
    <h3>Wie soll es heißen?</h3><div class="namen">${NAMEN.map(n => `<button data-tu="name" data-wert="${n.id}" aria-pressed="${e.name === n.id}"><b>${esc(n.name)}</b><code>${esc(n.adresse)}</code><span>${esc(n.warum)}</span></button>`).join('')}</div>
    <label for="eigen">Oder etwas Eigenes</label><input id="eigen" data-einst="eigen" value="${esc(e.eigen)}" maxlength="24" autocomplete="off" placeholder="Name eintippen">
    <h3>Wer kocht?</h3><div class="drei-namen">${e.leute.map((p, i) => `<div><input id="le-${p.id}" aria-label="Emoji für ${esc(p.name)}" data-leute="${i}.emoji" value="${esc(p.emoji)}"><input id="ln-${p.id}" aria-label="Name ${i + 1}" data-leute="${i}.name" value="${esc(p.name)}" maxlength="12" autocomplete="off"></div>`).join('')}</div>
    <h3>Anzeige</h3><label class="schalter"><input type="checkbox" id="bsp" data-einst="beispiele"${e.beispieleAus ? '' : ' checked'}>Erfundene Beispiel-Treffs zeigen</label><label class="schalter"><input type="checkbox" id="kam" data-einst="kamera"${e.kamera ? ' checked' : ''}>Datum im Foto, wie bei alten Kameras</label>
    <h3>Speicher</h3><p>${wo}</p>
    <details><summary>Wer die Beispielfotos gemacht hat</summary><p>Aus dem Bildverzeichnis <a href="https://storage.googleapis.com/openimages/web/index.html" target="_blank" rel="noopener">Open Images</a>, dort als <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a> eingetragen. Für die Probe verkleinert, beschnitten und leicht eingefärbt.</p>
      <ul class="nachweis">${Object.values(NACHWEIS).map(([titel, von, pfad]) => `<li><a href="https://www.flickr.com/photos/${esc(pfad)}" target="_blank" rel="noopener">${esc(titel)}</a>, ${esc(von)}</li>`).join('')}</ul></details>`;
}

/* ── Foto groß ── */
function grossHtml(l, i) {
  const f = l[i];
  return `<div class="bahn" tabindex="0" aria-label="Fotos, seitlich wischen">${l.map(x => `<figure>${filmHtml(x.id, x.text || 'Foto vom Treff', x.a.datum)}</figure>`).join('')}</div>
    <div class="dazu"><p><strong>${esc(f.text || titelVon(f.a))}</strong><span>${f.text ? esc(titelVon(f.a)) + ', ' : ''}${datum(f.a.datum, 'jahr')}</span></p>
      ${l.length > 1 ? `<button class="rund" data-tu="blaettern" data-wert="-1" aria-label="Voriges Foto"${i ? '' : ' disabled'}>${ic('zurueck')}</button><button class="rund" data-tu="blaettern" data-wert="1" aria-label="Nächstes Foto"${i < l.length - 1 ? '' : ' disabled'}>${ic('vor')}</button>` : ''}</div>
    ${f.art === 'r' ? `<button class="weg" data-tu="fotoweg" data-wert="${esc(f.id)}">Foto löschen</button>` : ''}<button class="rund zu" data-tu="zu" aria-label="Schließen" autofocus>${ic('zu')}</button>`;
}
