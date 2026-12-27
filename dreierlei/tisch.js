/* Kleine Helfer, die Abende selbst und der gedeckte Tisch von oben. */
const $ = (s, w = document) => w.querySelector(s);
const $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zahl = (n, stellen = 0) => Number(n).toLocaleString('de-AT', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const ZEICHEN = {
  tisch: '<circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="2.6"/><path d="M2.5 4v4a1.5 1.5 0 0 0 3 0V4M4 9.5V20M20.5 20v-6.5H19C19 8.5 19.5 5.5 20.5 4z"/>',
  foto: '<rect x="4" y="3" width="16" height="18" rx="1.6"/><path d="M7.2 6.2h9.6v8.6H7.2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dreh: '<path d="M4.5 11A7.7 7.7 0 0 1 18 7l2 2.2M20 4v5.2h-5.2M19.5 13A7.7 7.7 0 0 1 6 17l-2-2.2M4 20v-5.2h5.2"/>',
  stapel: '<path d="M3 7h18M5 7c0 1.9 3 3 7 3s7-1.1 7-3M3 12h18M5 12c0 1.9 3 3 7 3s7-1.1 7-3M3 17h18M5 17c0 1.9 3 3 7 3s7-1.1 7-3"/>',
  zurueck: '<path d="M15 5l-7 7 7 7"/>', vor: '<path d="M9 5l7 7-7 7"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  stift: '<path d="M4 20l1-4.3L16 4.7l3.3 3.3L8.3 19zM13.6 7.1l3.3 3.3"/>',
  kamera: '<path d="M4 8h3.4L9 5.5h6L16.6 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.4" r="3.5"/>',
  weg: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  kosten: '<ellipse cx="16.4" cy="7.6" rx="3.3" ry="4.7" transform="rotate(45 16.4 7.6)"/><path d="M13 11l-8.5 8.5"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[n]}</svg>`;

/* ── Datum ── */
const alsTag = s => new Date(s + 'T12:00');
const isoTag = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const heute = () => isoTag(new Date());
const datum = (s, was) => alsTag(s).toLocaleDateString('de-AT', { lang: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, kurz: { day: 'numeric', month: 'long' }, jahr: { day: 'numeric', month: 'long', year: 'numeric' }, monat: { month: 'long', year: 'numeric' }, bon: { day: '2-digit', month: '2-digit', year: 'numeric' } }[was]);
const plusMonate = (s, n) => { const d = alsTag(s), t = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(t, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return isoTag(d); };
const tageBis = s => Math.round((alsTag(s) - alsTag(heute())) / 864e5);
/* Vor 8 Uhr früh gehört noch zum Abend davor, damit 00:40 nach 23:50 kommt. */
const minuten = z => { const [h, m] = z.split(':').map(Number); return (h < 8 ? h + 24 : h) * 60 + m; };

/* ── Einstellungen und Leute ── */
const einst = () => ({ name: 'dreierlei', eigen: '', leute: LEUTE, beispieleAus: false, kamera: true, drehung: 0, termin: '', bei: '', ...Speicher.stand.app.einstellungen });
/* Erst den aktuellen Stand abwarten, sonst überschreibt ein schneller Tipp, was auf einem anderen Gerät eingestellt wurde. */
const setzeEinst = async f => { await Speicher.bereit; return Speicher.setze('app', 'einstellungen', { ...Speicher.stand.app.einstellungen, ...(typeof f === 'function' ? f(einst()) : f) }); };
const appName = () => { const e = einst(); return e.name === 'eigen' ? e.eigen.trim() || 'Euer Name' : (NAMEN.find(n => n.id === e.name) || NAMEN[0]).name; };
const person = id => einst().leute.find(p => p.id === id) || { id: '', name: 'Offen', emoji: '🍽️', farbe: '#6d5557' };
const aufzaehlen = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];

/* ── Abende ── Beispiele kommen aus daten.js, Gespeichertes mit gleicher id geht vor. */
const leererGang = () => ({ wer: '', name: '', emoji: '', zutaten: [], foto: null, notiz: '' });
const ganz = a => ({ titel: '', bei: '', tuch: 'rot', musik: '', sieger: '', nachschlag: 0, ...a, ...Object.fromEntries(REIHE.map(k => [k, { ...leererGang(), ...a[k] }])), ablauf: a.ablauf || [], fotos: a.fotos || [], spruch: { text: '', wer: '', ...a.spruch } });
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

/* ── Zutaten ── Eigene Zutaten stehen als „+Ingwer“ oder „+🫚 Ingwer“ in der Liste und zählen beim Bon nicht mit. */
const EIN_EMOJI = /^\p{Extended_Pictographic}[\p{Emoji_Modifier}\u{FE0F}\u{200D}\p{Extended_Pictographic}]*/u;
function zutat(id) {
  if (ZUTAT[id]) return ZUTAT[id];
  const t = id.replace(/^\+/, ''), e = (t.match(EIN_EMOJI) || [''])[0];
  return { id, e: e || '🧺', name: t.slice(e.length).trim() || t, g: 0, kcal: 0, eigen: true };
}
const kcalZutat = id => { const z = zutat(id); return z.g * z.kcal / 100; };
const kcalGang = g => Math.round(g.zutaten.reduce((s, id) => s + kcalZutat(id), 0));
const kcalAbend = a => REIHE.reduce((s, k) => s + kcalGang(a[k]), 0) + a.nachschlag * kcalGang(a.h);
/* Bunte Punkte stehen für Zutaten ohne eigenes Emoji. In der Liste gut, am Tischtuch nur Punkte. */
const nurPunkt = e => '⚪🟣🔺🟤🟢⚫🧺'.includes(e);

/* ── Teller ── */
/* Fester Zufall: derselbe Abend schaut jedes Mal gleich aus. */
function zufall(text) {
  let a = 7; for (const c of text) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const zuschnitt = f => `object-position:${+f.x}% ${+f.y}%;transform-origin:${+f.x}% ${+f.y}%;transform:scale(${+f.z})`;
const bildQuelle = id => esc(Speicher.bildUrl(id));

/* Ohne Foto wird mit Emojis angerichtet: das Gericht in der Mitte, die Zutaten rundherum. */
function angerichtet(g) {
  const z = [...new Set(g.zutaten.map(id => zutat(id).e))].filter(e => e !== g.emoji && !nurPunkt(e)).slice(0, 7), w = zufall(g.name + z.join('')), start = w() * 6.3;
  return [...z.map((e, i) => { const b = start + i * 2 * Math.PI / z.length; return [e, Math.cos(b) * 25, Math.sin(b) * 25, w() * 70 - 35, z.length > 5 ? 14 : 16]; }), [g.emoji || '🍽️', 0, 0, w() * 16 - 8, z.length ? 34 : 42]]
    .map(([e, x, y, r, s]) => `<i style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--r:${r.toFixed(0)};--g:${s}">${esc(e)}</i>`).join('');
}
function tellerInnen(g, tuch, fahne = true) {
  const p = person(g.wer), rand = (TUECHER[tuch] || TUECHER.rot).teller;
  const essen = g.foto ? `<span class="essen bild"><img src="${bildQuelle(g.foto.id)}" alt="" draggable="false" style="${zuschnitt(g.foto)}"></span>` : g.name || g.emoji || g.zutaten.length ? `<span class="essen">${angerichtet(g)}</span>` : '<span class="essen leer"></span>';
  return `<img class="porzellan" src="bilder/teller_${rand}.webp" alt="" draggable="false">${essen}${fahne && p.id ? `<span class="fahne" style="--f:${esc(p.farbe)}">${esc(p.emoji)} ${esc(p.name)}</span>` : ''}`;
}

/* ── Tisch ── Lage in Hundertsteln der Tischbreite: [x, y, Größe]. hoch = Handy, breit = großer Schirm. */
const PLAN = {
  hoch: { h: [66, 41.5, 54], v: [19.8, 20.5, 38], n: [20.3, 59, 37], messer: [97, 42, 13], glas_rot: [91, 8.7, 15], glas_spritz: [46, 7.8, 14], karte: [5, 81, 76, 54], tief: 139, flach: 82, emoji: 9.2 },
  breit: { h: [50, 21, 31], v: [19.5, 15.6, 23.5], n: [80.5, 15.6, 23.5], gabel: [32.6, 21, 7], messer: [67.4, 21, 7], glas_rot: [64.5, 5.4, 7.8], glas_spritz: [35.5, 5.4, 7.2], karte: [2.5, 27.5, 33, 15], tief: 44, flach: 44, emoji: 3.3 },
};
/* Zutaten dort hinlegen, wo noch Platz ist, und möglichst weit voneinander weg. */
function streuen(emojis, plan, saat, karte, spiegeln, karteRechts) {
  const w = zufall(saat), g = plan.emoji, hoehe = karte ? plan.tief : plan.flach, liegt = [], px = x => spiegeln ? 100 - x : x;
  const besetzt = (x, y) => {
    for (const k of ['h', 'v', 'n', 'glas_rot', 'glas_spritz']) { const [kx, ky, d] = plan[k]; if (Math.hypot(px(kx) - x, ky - y) < d / 2 + g * .56) return true; }
    for (const k of ['gabel', 'messer']) if (plan[k]) { const [kx, ky, b] = plan[k]; if (Math.abs(px(kx) - x) < b * .2 + g * .5 && Math.abs(ky - y) < b * 1.7) return true; }
    if (karte) { const [kx, ky, kb, kh] = plan.karte, l = karteRechts ? 100 - kx - kb : kx; if (x > l - g * .6 && x < l + kb + g * .6 && y > ky - g * .5 && y < ky + kh + g) return true; }
    return false;
  };
  return emojis.map(() => {
    let best = null, weit = g * 1.15;
    for (let i = 0; i < 90; i++) {
      const x = g * .6 + w() * (100 - g * 1.2), y = g * .7 + w() * (hoehe - g * 1.5); if (besetzt(x, y)) continue;
      const d = Math.min(60, ...liegt.map(p => Math.hypot(p[0] - x, p[1] - y))); if (d > weit) { weit = d; best = [x, y, g * (.86 + w() * .3)]; }
    }
    if (best) liegt.push(best); return best;
  });
}
const wo = (p, q, r = 0) => (p ? `--hx:${p[0].toFixed(1)};--hy:${p[1].toFixed(1)};--hd:${p[2].toFixed(1)};` : '') + (q ? `--bx:${q[0].toFixed(1)};--by:${q[1].toFixed(1)};--bd:${q[2].toFixed(1)};` : '') + `--r:${r.toFixed(0)}`;
const nurWo = (p, q) => p ? q ? '' : ' nur-hoch' : ' nur-breit';

function tischHtml(a, { karte = true } = {}) {
  const m = a.nr % 2 === 0, H = PLAN.hoch, B = PLAN.breit, sp = p => p && (m ? [100 - p[0], p[1], p[2]] : p), w = zufall(a.id), ziel = '#abend-' + esc(a.id);
  const alle = [...new Set(REIHE.flatMap(k => a[k].zutaten).map(id => zutat(id).e))].filter(e => !nurPunkt(e)), emojis = alle.length ? [...alle, ...alle].slice(0, 20) : [];
  const h = streuen(emojis, H, a.id + 'h', karte, m, m), b = streuen(emojis, B, a.id + 'b', karte, false, m);
  const ding = (was, r = 0) => `<img class="besteck${nurWo(H[was], B[was])}" src="bilder/${was}.webp" alt="" draggable="false" style="${wo(sp(H[was]), B[was], r)}">`;
  const glas = was => `<span class="glas${nurWo(H[was], B[was])}" style="${wo(sp(H[was]), B[was])}"><img src="bilder/${was}.webp" alt="" draggable="false"></span>`;
  return `<section class="tuch tisch${m ? ' gespiegelt' : ''}${karte ? '' : ' ohne-karte'}" data-tuch="${esc(a.tuch)}" data-abend="${esc(a.id)}"><div class="platte">
    ${emojis.map((e, i) => h[i] || b[i] ? `<i class="zutat${nurWo(h[i], b[i])}" aria-hidden="true" style="${wo(h[i], b[i], w() * 90 - 45)}">${esc(e)}</i>` : '').join('')}
    ${ding('gabel', -1)}${ding('messer', 2)}
    ${REIHE.map(k => `<a class="teller" data-gang="${k}" href="${ziel}" tabindex="-1" aria-hidden="true" style="${wo(sp(H[k]), B[k])}">${tellerInnen(a[k], a.tuch)}</a>`).join('')}
    ${glas('glas_rot')}${glas('glas_spritz')}
    ${karte ? `<a class="karte" href="${ziel}"><small>${a.titel ? `Nr. ${a.nr}, ` : ''}${datum(a.datum, 'lang')}</small><strong>${esc(titelVon(a))}</strong>${REIHE.filter(k => a[k].name).map(k => `<span>${esc(a[k].emoji)} ${esc(a[k].name)}</span>`).join('')}<em>Zum ganzen Abend ${ic('vor')}</em></a>` : ''}
  </div></section>`;
}
