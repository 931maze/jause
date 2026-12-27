/* Kleine Helfer, die Abende selbst und das Bild aus drei Streifen. */
const $ = (s, w = document) => w.querySelector(s);
const $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zahl = (n, stellen = 0) => Number(n).toLocaleString('de-AT', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const ZEICHEN = {
  plus: '<path d="M12 4.5v15M4.5 12h15"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  zurueck: '<path d="M15 5l-7 7 7 7"/>', vor: '<path d="M9 5l7 7-7 7"/>',
  dreh: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  kamera: '<path d="M4 8h3.4L9 5.5h6L16.6 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.4" r="3.5"/>',
  weg: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  gross: '<path d="M14 4.5h5.5V10M19.5 4.5L13 11M10 19.5H4.5V14M4.5 19.5L11 13"/>',
  spiel: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[n]}</svg>`;

/* ── Datum ── */
const alsTag = s => new Date(s + 'T12:00');
const isoTag = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const heute = () => isoTag(new Date());
const datum = (s, was) => alsTag(s).toLocaleDateString('de-AT', { lang: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, kurz: { day: 'numeric', month: 'long' }, jahr: { day: 'numeric', month: 'long', year: 'numeric' }, monat: { month: 'long', year: 'numeric' } }[was]).replace('. ', '.\u00a0');
const plusMonate = (s, n) => { const d = alsTag(s), t = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(t, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return isoTag(d); };
const tageBis = s => Math.round((alsTag(s) - alsTag(heute())) / 864e5);
const vorZeit = s => {
  const t = -tageBis(s), a = alsTag(s), h = alsTag(heute()), m = (h.getFullYear() - a.getFullYear()) * 12 + h.getMonth() - a.getMonth() - (h.getDate() < a.getDate() ? 1 : 0), j = Math.floor(m / 12);
  return t < 1 ? 'heute' : t === 1 ? 'gestern' : t < 14 ? `vor ${t}\u00a0Tagen` : t < 70 ? `vor ${Math.round(t / 7)}\u00a0Wochen` : m < 24 ? `vor ${m}\u00a0Monaten` : `vor ${j}\u00a0Jahren`;
};
/* Vor 8 Uhr früh gehört noch zum Abend davor, damit 00:40 nach 23:50 kommt. */
const minuten = z => { const [h, m] = z.split(':').map(Number); return (h < 8 ? h + 24 : h) * 60 + m; };

/* ── Einstellungen und Leute ── */
const einst = () => ({ name: 'dreierlei', eigen: '', farbe: 'abend', leute: LEUTE, beispieleAus: false, kamera: true, drehung: 0, termin: '', bei: '', ...Speicher.stand.app.einstellungen });
/* Erst den aktuellen Stand abwarten, sonst überschreibt ein schneller Tipp, was auf einem anderen Gerät eingestellt wurde. */
const setzeEinst = async f => { await Speicher.bereit; return Speicher.setze('app', 'einstellungen', { ...Speicher.stand.app.einstellungen, ...(typeof f === 'function' ? f(einst()) : f) }); };
const appName = () => { const e = einst(); return e.name === 'eigen' ? e.eigen.trim() || 'Euer Name' : (NAMEN.find(n => n.id === e.name) || NAMEN[0]).name; };
const person = id => einst().leute.find(p => p.id === id) || { id: '', name: 'Offen', emoji: '' };
/* Namen fürs Bild. Beim allerersten Besuch bleiben sie unsichtbar, bis die echten da sind (.namenlos in stil.css). */
const wer = id => person(id).id ? `<span class="wer">${esc(person(id).name)}</span>` : '';
const aufzaehlen = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];

/* ── Abende ── Beispiele kommen aus daten.js, Gespeichertes mit gleicher id geht vor. */
const leererGang = () => ({ wer: '', name: '', emoji: '', zutaten: [], foto: null, notiz: '' });
const ganz = a => ({ titel: '', bei: '', musik: '', sieger: '', nachschlag: 0, ...a, ...Object.fromEntries(REIHE.map(k => [k, { ...leererGang(), ...a[k] }])), ablauf: a.ablauf || [], fotos: a.fotos || [], spruch: { text: '', wer: '', ...a.spruch } });
function abende() {
  const da = Speicher.stand.abende, l = [];
  if (!einst().beispieleAus) for (const b of BEISPIELE) if (!da[b.id]) l.push(ganz(b));
  for (const [id, a] of Object.entries(da)) if (!a.weg && a.datum) l.push(ganz({ ...a, id }));
  l.sort((a, b) => a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.id < b.id ? -1 : 1).forEach((a, i) => { a.nr = i + 1; });
  return l.reverse();
}
const abend = id => abende().find(a => a.id === id);
const titelVon = a => a.titel || 'Treff Nr. ' + a.nr;
const gangName = (a, k) => a[k].name || GAENGE[k].name;

/* Vor → Haupt → Nach → Vor: wer zuletzt die Vorspeise hatte, macht jetzt die Hauptspeise. drehung = von Hand weitergedreht. */
function naechsteKoeche(l = abende()) {
  const leute = einst().leute.map(p => p.id), a = l[0];
  let b = a ? { v: a.n.wer, h: a.v.wer, n: a.h.wer } : { v: leute[0], h: leute[1], n: leute[2] };
  if (new Set(Object.values(b)).size < 3 || !REIHE.every(k => leute.includes(b[k]))) b = Object.fromEntries(REIHE.map((k, i) => [k, leute[(i + l.length) % 3]]));
  const d = einst().drehung;
  return { basis: b, jetzt: Object.fromEntries(REIHE.map(k => [k, leute[(leute.indexOf(b[k]) + d % 3 + 3) % 3]])) };
}

/* ── Zutaten ── Eigene Zutaten stehen als „+Ingwer“ oder „+🫚 Ingwer“ in der Liste und zählen bei den Kalorien nicht mit. */
const EIN_EMOJI = /^\p{Extended_Pictographic}[\p{Emoji_Modifier}\u{FE0F}\u{200D}\p{Extended_Pictographic}]*/u;
function zutat(id) {
  if (ZUTAT[id]) return ZUTAT[id];
  const t = id.replace(/^\+/, ''), e = (t.match(EIN_EMOJI) || [''])[0];
  return { id, e: e || '🧺', name: t.slice(e.length).trim() || t, g: 0, kcal: 0, eigen: true };
}
const kcalZutat = id => { const z = zutat(id); return z.g * z.kcal / 100; };
const kcalGang = g => Math.round(g.zutaten.reduce((s, id) => s + kcalZutat(id), 0));
const kcalAbend = a => REIHE.reduce((s, k) => s + kcalGang(a[k]), 0) + a.nachschlag * kcalGang(a.h);
/* Bunte Punkte stehen für Zutaten ohne eigenes Emoji. In einer Liste gut, allein sagen sie nichts. */
const nurPunkt = e => '⚪🟣🔺🟤🟢⚫🧺'.includes(e);

/* ── Dreierlei ── Drei hohe Streifen nebeneinander: Vorspeise, Hauptspeise, Nachspeise. Ohne Foto eine ruhige Farbfläche mit dem Gericht als Emoji. */
const bildQuelle = id => esc(Speicher.bildUrl(id));
const zuschnitt = f => `object-position:${+f.x}% ${+f.y}%;transform-origin:${+f.x}% ${+f.y}%;transform:scale(${+f.z})`;
const streif = (g, k, lahm) => `<span class="streif ${k}">${g.foto ? `<img src="${bildQuelle(g.foto.id)}" alt="" draggable="false"${lahm ? ' loading="lazy"' : ''} style="${zuschnitt(g.foto)}">` : g.emoji ? `<b aria-hidden="true">${esc(g.emoji)}</b>` : ''}</span>`;
/* Zum Anschauen: Bild, Gericht, Name. Zum Wählen (Abend, Formular): drei Knöpfe, der gewählte Streifen wird breit. */
const dreiHtml = (a, lahm) => `<span class="drei">${REIHE.map(k => `<span class="spalte">${streif(a[k], k, lahm)}<span class="unter"><b>${esc(gangName(a, k))}</b>${wer(a[k].wer)}</span></span>`).join('')}</span>`;
const dreiWahl = (a, an, tu) => `<div class="drei wahl" role="group" aria-label="Gang wählen" data-an="${an}">${REIHE.map(k => `<button type="button" class="spalte" data-tu="${tu}" data-wert="${k}" aria-pressed="${k === an}" aria-label="${GAENGE[k].name}${a[k].name ? ': ' + esc(a[k].name) : ''}">${streif(a[k], k)}<span class="unter">${GAENGE[k].name}</span></button>`).join('')}</div>`;
