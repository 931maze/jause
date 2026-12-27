/* Wie der Himmel zu einer Uhrzeit ausgeschaut hat: Sonnenstand rechnen, dazu die passende Farbe.
   Gerechnet wird für die Mitte Österreichs (47,6° Nord, 14° Ost). Je nach Ort sind es ein paar Minuten mehr oder weniger. */
const Himmel = (() => {
  const NORD = 47.6, OST = 14, RAD = Math.PI / 180;
  const uhr = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vienna', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  /* Wiener Uhrzeit → Weltzeit, mit Sommer- und Winterzeit. min darf über 1440 gehen: 00:40 ist Minute 1480 vom Vorabend. */
  function weltzeit(tag, min) {
    const [j, m, t] = tag.split('-').map(Number), roh = Date.UTC(j, m - 1, t, 0, min), p = Object.fromEntries(uhr.formatToParts(roh).map(x => [x.type, +x.value]));
    return 2 * roh - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  /* Höhe der Sonne über dem Horizont in Grad (Näherungsformel aus dem Astronomical Almanac) */
  function hoehe(tag, min) {
    const n = weltzeit(tag, min) / 864e5 - 10957.5, g = (357.528 + .9856003 * n) * RAD, l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
    const dekl = Math.asin(Math.sin(e) * Math.sin(l)), stunde = (280.46062 + 360.98564737 * n + OST) * RAD - Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
    return Math.asin(Math.sin(NORD * RAD) * Math.sin(dekl) + Math.cos(NORD * RAD) * Math.cos(dekl) * Math.cos(stunde)) / RAD;
  }
  /* Untergang = oberer Sonnenrand am Horizont, also Mitte bei -0,833 Grad */
  function untergang(tag) {
    let a = 780, b = 1440; if (!(hoehe(tag, a) > -.833 && hoehe(tag, b) < -.833)) return null;
    while (b - a > .5) { const m = (a + b) / 2; if (hoehe(tag, m) > -.833) a = m; else b = m; }
    return Math.round((a + b) / 2);
  }
  /* Farben nach Sonnenhöhe, alle dunkel genug für weiße Schrift */
  const STUFEN = [[30, 42, 111, 158], [12, 61, 109, 158], [6, 104, 98, 150], [2, 180, 78, 92], [-1, 166, 64, 106], [-4.5, 112, 55, 120], [-8, 62, 52, 122], [-12, 37, 38, 97], [-18, 19, 20, 45]];
  function farbe(tag, min) {
    const h = hoehe(tag, min), i = STUFEN.findIndex(s => h >= s[0]); if (i === 0) return `rgb(${STUFEN[0].slice(1)})`; if (i < 0) return `rgb(${STUFEN[STUFEN.length - 1].slice(1)})`;
    const o = STUFEN[i - 1], u = STUFEN[i], f = (h - u[0]) / (o[0] - u[0]); return `rgb(${[1, 2, 3].map(k => Math.round(u[k] + (o[k] - u[k]) * f))})`;
  }
  /* Verlauf von einer Uhrzeit zur nächsten, mit Zwischenschritten, damit kein Abendrot verloren geht */
  const verlauf = (tag, von, bis) => `linear-gradient(${[0, 1, 2, 3, 4].map(i => farbe(tag, von + (bis - von) * i / 4)).join(',')})`;
  return { hoehe, untergang, farbe, verlauf };
})();
