/* Kleine Helfer, die Treffs selbst und ihre Bilder. */
const $ = (s, w = document) => w.querySelector(s);
const $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zahl = (n, stellen = 0) => Number(n).toLocaleString('de-AT', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Wird oft gebraucht, ändert sich selten: einmal ausrechnen und behalten, bis der Speicher etwas Neues hat. */
const gemerkt = f => { let n = -1, w; return () => { if (n !== Speicher.nr) { w = f(); n = Speicher.nr; } return w; }; };

const ZEICHEN = {
  plus: '<path d="M12 5v14M5 12h14"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', mehr: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3"/>',
  zurueck: '<path d="M15 5l-7 7 7 7"/>', vor: '<path d="M9 5l7 7-7 7"/>', stift: '<path d="M5 19l.8-3.7L16.2 4.9a1.5 1.5 0 0 1 2.1 0l.8.8a1.5 1.5 0 0 1 0 2.1L8.7 18.2z"/>',
  dreh: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>', teilen: '<path d="M12 15V4M8 7.5L12 3.8l4 3.7M6.5 11H5v9h14v-9h-1.5"/>',
  kamera: '<path d="M4 8h3.4L9 5.5h6L16.6 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.4" r="3.5"/>',
  uhr: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', weg: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  spiel: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[n]}</svg>`;

/* ── Datum ── */
const alsTag = s => new Date(s + 'T12:00');
const isoTag = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const heute = () => isoTag(new Date());
/* Wer nach Mitternacht einträgt, meint den Abend davor. */
const abendHeute = () => isoTag(new Date(Date.now() - 8 * 36e5));
const uhrzeit = () => new Date().toTimeString().slice(0, 5);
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
const einst = gemerkt(() => ({ kamera: true, drehung: 0, termin: '', bei: '', ...Speicher.stand.app.einstellungen }));
const setzeEinst = f => Speicher.setze('app', 'einstellungen', f);
const leute = gemerkt(() => Object.entries(Speicher.stand.leute).filter(([, p]) => p.name).map(([id, p]) => ({ emoji: '', foto: null, ...p, id })).sort((a, b) => (a.nr ?? 9) - (b.nr ?? 9) || (a.id < b.id ? -1 : 1)));
const person = id => leute().find(p => p.id === id) || { id: '', name: '', emoji: '' };
const hoppla = text => Object.assign(new Error(text), { eigen: true });
/* Eigene Fehler sind schon deutsch. Fremde haben einen englischen Text, mit dem am Tisch keiner etwas anfängt. */
const warum = e => !e ? '' : e.eigen ? e.message : e.name === 'QuotaExceededError' ? 'Wahrscheinlich ist der Speicher voll.' : 'Dieser Browser lässt es nicht zu.';
/* Lange Namen schreibt stil.css kleiner, damit sie in ihre Spalte passen. */
const lang = name => ` style="--z:${Math.max(5, name.length)}"`;
const wer = (id, mitBild) => person(id).id ? `<span class="wer">${mitBild ? `<b aria-hidden="true">${esc(person(id).emoji)}</b> ` : ''}${esc(person(id).name)}</span>` : '';
/* Wer gerade das Handy in der Hand hat. Gefragt wird einmal, auf dem Umschlag. */
const ich = () => person(merk.ich).id;
/* Jeder hat seine Handschrift und seinen Stift. Ohne Namen gilt der Stift, mit dem auch die Titel geschrieben sind. */
const hand = id => { const l = leute(), i = l.findIndex(p => p.id === id); return i < 0 ? '' : ` data-hand="${+(l[i].hand ?? i % HAENDE)}" data-stift="${i % 3}"`; };
const gesicht = id => `<span class="gesicht" aria-hidden="true">${person(id).foto ? bild(person(id).foto) : esc(person(id).emoji)}</span>`;
const aufzaehlen = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];

/* ── Treffs ── In der Ablage liegt alles einzeln: der Treff, jedes Gericht, jedes Foto, jeder Moment. Hier kommt es zusammen.
   a = { id, nr, datum, titel, bei, musik, spruch, sieger: Gericht, nachschlag, plan, gerichte: […], fotos: […], ablauf: […] } */
const abende = gemerkt(() => {
  const S = Speicher.stand, zu = s => { const m = {}; for (const [id, x] of Object.entries(S[s])) if (x.abend) (m[x.abend] = m[x.abend] || []).push({ ...x, id }); return id => (m[id] || []).sort((a, b) => (a.zeit || 0) - (b.zeit || 0)); };
  const gerichte = zu('gerichte'), fotos = zu('fotos'), verlauf = zu('verlauf');
  const l = Object.entries(S.abende).filter(([, a]) => /^\d{4}-\d\d-\d\d$/.test(a.datum)).map(([id, a]) => ({ titel: '', bei: '', musik: '', sieger: '', ...a, id, nachschlag: +a.nachschlag || 0, plan: a.plan || {}, spruch: { text: '', wer: '', ...a.spruch },
    gerichte: gerichte(id).filter(g => g.name).map(g => ({ wer: '', emoji: '', notiz: '', foto: null, ...g, gang: GAENGE[g.gang] ? g.gang : 'h', zutaten: g.zutaten || [] })).sort((a, b) => REIHE.indexOf(a.gang) - REIHE.indexOf(b.gang)),
    fotos: fotos(id).filter(f => f.bild).map(f => ({ text: '', t: '', wer: '', ...f, id: f.bild, eintrag: f.id })), ablauf: verlauf(id).filter(v => v.t).map(v => ({ z: '', e: '', wer: '', ...v })) }));
  l.sort((a, b) => a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.id < b.id ? -1 : 1).forEach((a, i) => { a.nr = i + 1; }); return l.reverse();
});
const abend = id => abende().find(a => a.id === id);
const gericht = id => { for (const a of abende()) for (const g of a.gerichte) if (g.id === id) return { ...g, abend: a.id }; };
const titelVon = a => a.titel || 'Treff Nr. ' + a.nr;
const WIEVIELTER = ['', 'erster', 'zweiter', 'dritter', 'vierter', 'fünfter', 'sechster', 'siebter', 'achter', 'neunter', 'zehnter', 'elfter', 'zwölfter'];
const wievielter = a => `Unser ${WIEVIELTER[a.nr] || a.nr + '.'} Abend`;
/* Einen Monat lang erinnert das Buch, wer noch nichts eingetragen hat. Danach gibt es Ruhe. */
const frisch = a => -tageBis(a.datum) <= 30;
const fehltNoch = a => frisch(a) ? leute().filter(p => !a.gerichte.some(g => g.wer === p.id)) : [];

/* ── Sätze ── Was jeder selbst dazu geschrieben hat. */
const satzVon = (a, id) => ({ text: '', strich: null, ...Speicher.stand.saetze[a.id + '-' + id] });
const saetze = a => leute().map(p => ({ ...satzVon(a, p.id), wer: p.id })).filter(s => s.text || s.strich);
/* Eine Kritzelei. Der Weg kommt aus der Ablage, darum gelten nur Zahlen und die drei Buchstaben, die das Schreibfeld kennt. */
const kritzel = (k, mal = .72) => k && /^M[MQL\d .-]+$/.test(k.d) ? `<svg class="kritzel" viewBox="0 0 ${+k.w} ${+k.h}" style="width:${(k.w * mal).toFixed(0)}px" aria-hidden="true">${k.d.match(/M[^M]+/g).map((d, i) => `<path d="${d}" pathLength="1" style="--n:${i}"/>`).join('')}</svg>` : '';

/* ── Wer macht was ── Was schon eingetragen ist, geht vor, dann gilt der Plan vom Drehen, und bleibt eins übrig, ist klar, für wen. */
function belegung(a) {
  const ids = leute().map(p => p.id), b = {}, frei = (k, p) => ids.includes(p) && !b[k] && !Object.values(b).includes(p);
  for (const g of a.gerichte) if (frei(g.gang, g.wer)) b[g.gang] = g.wer;
  for (const k of REIHE) if (frei(k, a.plan[k])) b[k] = a.plan[k];
  const k = REIHE.filter(x => !b[x]), p = ids.filter(x => !Object.values(b).includes(x)); if (k.length === 1 && p.length === 1) b[k[0]] = p[0];
  return b;
}
/* Vor → Haupt → Nach → Vor: wer zuletzt die Vorspeise hatte, macht jetzt die Hauptspeise. drehung = von Hand weitergedreht. */
function naechsteKoeche() {
  const ids = leute().map(p => p.id), n = ids.length || 1, l = abende(), x = l[0] ? belegung(l[0]) : {}; let b = { v: x.n, h: x.v, n: x.h };
  if (!REIHE.every(k => b[k])) b = Object.fromEntries(REIHE.map((k, i) => [k, ids[(i + l.length) % n]]));
  const d = einst().drehung; return Object.fromEntries(REIHE.map(k => [k, ids[(ids.indexOf(b[k]) + d % n + n) % n] || '']));
}

/* ── Zutaten ── Eigene Zutaten stehen als „+Ingwer“ oder „+🫚 Ingwer“ in der Liste und zählen bei den Kalorien nicht mit. */
const EIN_EMOJI = /^\p{Extended_Pictographic}[\p{Emoji_Modifier}\u{FE0F}\u{200D}\p{Extended_Pictographic}]*/u;
function zutat(id) {
  if (ZUTAT[id]) return ZUTAT[id];
  const t = id.replace(/^\+/, ''), e = (t.match(EIN_EMOJI) || [''])[0];
  return { id, e: e || '🧺', name: t.slice(e.length).trim() || t, g: 0, kcal: 0, eigen: true };
}
const kcalGericht = g => Math.round(g.zutaten.reduce((s, id) => { const z = zutat(id); return s + z.g * z.kcal / 100; }, 0));
const hauptspeise = a => a.gerichte.find(g => g.gang === 'h');
const kcalAbend = a => a.gerichte.reduce((s, g) => s + kcalGericht(g), 0) + a.nachschlag * (hauptspeise(a) ? kcalGericht(hauptspeise(a)) : 0);
/* Bunte Punkte stehen für Zutaten ohne eigenes Emoji. In einer Liste gut, allein sagen sie nichts. */
const nurPunkt = e => '⚪🟣🔺🟤🟢⚫🧺'.includes(e);

/* ── Bilder ── Jedes Foto füllt seinen Rahmen, x/y/z ist der im Formular gewählte Ausschnitt. Ohne Foto steht das Gericht als Emoji da.
   Fotos kommen erst, wenn man sie sieht (bilderHolen in app.js), zuerst klein, dann in voller Größe. */
const LEERBILD = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const zuschnitt = f => f.x === undefined ? '' : ` style="object-position:${+f.x}% ${+f.y}%;transform-origin:${+f.x}% ${+f.y}%;transform:scale(${+f.z || 1})"`;
const bild = (f, text = '') => { const url = Speicher.bildUrl(f.id); return `<img src="${esc(url || LEERBILD)}" alt="${esc(text)}" draggable="false" decoding="async" data-bild="${esc(f.id)}"${url ? '' : ' class="kommt"'}${zuschnitt(f)}>`; };
const rahmen = (f, emoji) => `<span class="bild${f ? '' : ' leer'}">${f ? bild(f) : [].concat(emoji).filter(Boolean).map(e => `<b aria-hidden="true">${esc(e)}</b>`).join('')}</span>`;
/* Titelbild eines Treffs: die Hauptspeise, sonst was es eben gibt. */
const titelFoto = a => { const mit = a.gerichte.filter(g => g.foto); return (['h', 'n', 'v'].map(k => mit.find(g => g.gang === k)).find(Boolean) || {}).foto || a.fotos[0] || null; };
const titelBild = a => rahmen(titelFoto(a), a.gerichte.length ? a.gerichte.slice(0, 3).map(g => g.emoji) : '🍽️');
/* Fotos kleben leicht schief. Wie schief, hängt am Namen, damit es beim nächsten Zeichnen gleich bleibt. */
const schief = (was, weit = 1.5) => { let n = 583; for (const c of String(was)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n = Math.imul(n ^ n >>> 13, 1540483477); const x = ((n ^ n >>> 15) >>> 0) % 200 / 100 - 1; return `--d:${((x < 0 ? -1 : 1) * (.4 + Math.abs(x) * .6) * weit).toFixed(2)}deg`; };
