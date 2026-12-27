/* Kleine Helfer, die Abende selbst und ihre Bilder. */
const $ = (s, w = document) => w.querySelector(s);
const $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zahl = (n, stellen = 0) => Number(n).toLocaleString('de-AT', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const ZEICHEN = {
  haus: '<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', foto: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17.5l4.8-4.3 3.4 3 3-2.7 5 4.2"/>',
  tag: '<rect x="4" y="5.5" width="16" height="14.5" rx="3.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', bilanz: '<path d="M5.5 19.5v-7M12 19.5v-15M18.5 19.5v-10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', mehr: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3"/>',
  zurueck: '<path d="M15 5l-7 7 7 7"/>', vor: '<path d="M9 5l7 7-7 7"/>', stift: '<path d="M5 19l.8-3.7L16.2 4.9a1.5 1.5 0 0 1 2.1 0l.8.8a1.5 1.5 0 0 1 0 2.1L8.7 18.2z"/>',
  dreh: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>', look: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.9-.9 1.9-1.9 0-1.3-1-1.6-1-2.7 0-1 .8-1.7 1.9-1.7h2a3.7 3.7 0 0 0 3.7-3.7c0-3.9-3.8-7-8.5-7z"/><path d="M7.6 12h.01M9.6 8.2h.01M14 7.7h.01" stroke-width="2.7"/>',
  kamera: '<path d="M4 8h3.4L9 5.5h6L16.6 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.4" r="3.5"/>',
  weg: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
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
const einst = () => ({ name: 'dreierlei', eigen: '', look: 'kino', leute: LEUTE, beispieleAus: false, kamera: true, drehung: 0, termin: '', bei: '', ...Speicher.stand.app.einstellungen });
/* Erst den aktuellen Stand abwarten, sonst überschreibt ein schneller Tipp, was auf einem anderen Gerät eingestellt wurde. */
const setzeEinst = async f => { await Speicher.bereit; return Speicher.setze('app', 'einstellungen', { ...Speicher.stand.app.einstellungen, ...(typeof f === 'function' ? f(einst()) : f) }); };
const appName = () => { const e = einst(); return e.name === 'eigen' ? e.eigen.trim() || 'Euer Name' : (NAMEN.find(n => n.id === e.name) || NAMEN[0]).name; };
/* Der gewählte Look gilt sofort, gespeichert wird nebenbei (app.js). */
const look = () => [merk.look, einst().look].find(l => LOOKS[l]) || 'kino';
/* Eigene Fehler sind schon deutsch. Fremde haben ein Kürzel und einen englischen Text, mit dem am Tisch keiner etwas anfängt. */
const warum = e => !e ? '' : e.code === 'quota_or_state' || e.name === 'QuotaExceededError' ? 'Wahrscheinlich ist der Speicher voll.' : e instanceof DOMException ? 'Dieser Browser lässt es nicht zu.' : e.code ? 'Entweder fehlt das Netz, oder du darfst hier nur schauen.' : e.message || '';
const person = id => einst().leute.find(p => p.id === id) || { id: '', name: 'Offen', emoji: '' };
/* Lange Namen schreibt stil.css kleiner, damit sie in ihre Spalte passen. */
const lang = name => ` style="--z:${Math.max(5, name.length)}"`;
/* Beim allerersten Besuch bleiben die Namen unsichtbar, bis die echten da sind (.namenlos in stil.css). */
const wer = (id, mitBild) => person(id).id ? `<span class="wer">${mitBild ? `<b aria-hidden="true">${esc(person(id).emoji)}</b> ` : ''}${esc(person(id).name)}</span>` : '';
/* Wer gerade das Handy in der Hand hat. Gefragt wird einmal, auf dem Umschlag. */
const ich = () => person(merk.ich).id;
/* Jeder hat seine Handschrift und seinen Stift. Ohne Namen gilt der Stift, mit dem auch die Titel geschrieben sind. */
const hand = id => { const l = einst().leute, i = l.findIndex(p => p.id === id); return i < 0 ? '' : ` data-hand="${+(l[i].hand ?? i)}" data-stift="${i}"`; };
const gesicht = id => `<span class="gesicht" aria-hidden="true">${person(id).foto ? bild(person(id).foto, false) : esc(person(id).emoji)}</span>`;
const aufzaehlen = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];

/* ── Abende ── Beispiele kommen aus daten.js, Gespeichertes mit gleicher id geht vor. */
const leererGang = () => ({ wer: '', name: '', emoji: '', zutaten: [], foto: null, notiz: '' });
const ganz = a => ({ titel: '', bei: '', musik: '', sieger: '', ...a, nachschlag: +a.nachschlag || 0, ...Object.fromEntries(REIHE.map(k => [k, { ...leererGang(), ...a[k] }])), ablauf: a.ablauf || [], fotos: a.fotos || [], saetze: a.saetze || {}, spruch: { text: '', wer: '', ...a.spruch } });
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
const WIEVIELTER = ['', 'erster', 'zweiter', 'dritter', 'vierter', 'fünfter', 'sechster', 'siebter', 'achter', 'neunter', 'zehnter', 'elfter', 'zwölfter'];
const wievielter = a => `Unser ${WIEVIELTER[a.nr] || a.nr + '.'} Abend`;

/* ── Sätze ── Was jeder selbst dazu geschrieben hat. Jeder Satz liegt einzeln in der Ablage und geht dem vor, was beim Beispiel steht. */
const satzVon = (a, id) => ({ text: '', strich: null, ...a.saetze[id], ...Speicher.stand.saetze[a.id + '-' + id] });
const saetze = a => einst().leute.map(p => ({ ...satzVon(a, p.id), wer: p.id })).filter(s => s.text || s.strich);
/* Eine Kritzelei. Der Weg kommt aus der Ablage, darum gelten nur Zahlen und die drei Buchstaben, die das Schreibfeld kennt. */
const kritzel = (k, mal = .72) => k && /^M[MQL\d .-]+$/.test(k.d) ? `<svg class="kritzel" viewBox="0 0 ${+k.w} ${+k.h}" style="width:${(k.w * mal).toFixed(0)}px" aria-hidden="true">${k.d.match(/M[^M]+/g).map((d, i) => `<path d="${d}" pathLength="1" style="--n:${i}"/>`).join('')}</svg>` : '';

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

/* ── Bilder ── Jedes Foto füllt seinen Rahmen, x/y/z ist der im Formular gewählte Ausschnitt. Ohne Foto steht das Gericht als Emoji da. */
const bildQuelle = id => esc(Speicher.bildUrl(id));
const zuschnitt = f => f.x === undefined ? '' : ` style="object-position:${+f.x}% ${+f.y}%;transform-origin:${+f.x}% ${+f.y}%;transform:scale(${+f.z || 1})"`;
const bild = (f, lahm = true, text = '') => `<img src="${bildQuelle(f.id)}" alt="${esc(text)}" draggable="false" decoding="async"${lahm ? ' loading="lazy"' : ''}${zuschnitt(f)}>`;
const rahmen = (f, emoji, lahm) => `<span class="bild${f ? '' : ' leer'}">${f ? bild(f, lahm) : [].concat(emoji).filter(Boolean).map(e => `<b aria-hidden="true">${esc(e)}</b>`).join('')}</span>`;
/* Titelbild eines Abends: die Hauptspeise, sonst was es eben gibt. */
const titelFoto = a => ['h', 'n', 'v'].map(k => a[k].foto).find(Boolean) || a.fotos[0] || null;
const titelBild = (a, lahm) => rahmen(titelFoto(a), REIHE.map(k => a[k].emoji), lahm);
/* Fotos kleben leicht schief. Wie schief, hängt am Namen, damit es beim nächsten Zeichnen gleich bleibt. */
const schief = (was, weit = 1.5) => { let n = 583; for (const c of String(was)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n = Math.imul(n ^ n >>> 13, 1540483477); const x = ((n ^ n >>> 15) >>> 0) % 200 / 100 - 1; return `--d:${((x < 0 ? -1 : 1) * (.4 + Math.abs(x) * .6) * weit).toFixed(2)}deg`; };
/* Jeder Abend hat seinen eigenen Farbton, im Retro-Look sieht man ihn. */
const ton = a => `data-ton="${a.nr % 4}"`;
