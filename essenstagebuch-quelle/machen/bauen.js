// Macht aus app/ die Dateien zum Hochladen, dazu beide Anleitungen: node bauen.js
// Alles steckt in einer einzigen index.html (Aussehen, Programm, Schriften, Muster), daneben liegen nur config.js, sw.js, zwei Bilder und die Lizenz der Schriften.
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..') + '/', APP = W + 'app/', ZIEL = W + 'fertig/website/', ADRESSE = 'https://essenstagebuch.github.io/';
const lies = f => fs.readFileSync(APP + f, 'utf8').trim(), ART = { woff2: 'font/woff2', webp: 'image/webp' };
const tausche = (t, was, durch) => { if (t.split(was).length !== 2) throw new Error('Nicht genau einmal da: ' + was); return t.replace(was, () => durch); };
fs.mkdirSync(ZIEL, { recursive: true });

const stil = lies('stil.css').replace(/url\(((?:fonts|bilder)\/[^)]+)\)/g, (_, f) => `url(data:${ART[f.split('.').pop()]};base64,${fs.readFileSync(APP + f).toString('base64')})`);
let seite = lies('index.html') + '\n';
seite = tausche(seite, '<html lang="de-AT">', '<!-- Gebaut mit essenstagebuch-quelle/machen/bauen.js. Hier bitte nichts ändern. Der Link zum Google-Teil gehört in config.js. -->\n<html lang="de-AT">');
seite = seite.replace(/<meta name="claude:search"[^>]*>\n/, () => `<meta name="description" content="Wir kochen reihum Vorspeise, Hauptspeise und Nachspeise und halten alles fest.">
<meta property="og:type" content="website">
<meta property="og:title" content="Essenstagebuch">
<meta property="og:description" content="Wir kochen reihum Vorspeise, Hauptspeise und Nachspeise und halten alles fest.">
<meta property="og:image" content="${ADRESSE}vorschau.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
`);
seite = tausche(seite, 'href="bilder/zeichen-64.png"', 'href="zeichen.png"');
seite = tausche(seite, 'href="bilder/zeichen-180.png"', 'href="zeichen.png"');
seite = tausche(seite, '<link rel="stylesheet" href="stil.css">', `<style>\n${stil}\n</style>`);
for (const f of ['daten', 'speicher', 'kern', 'seiten', 'eintragen', 'zettel', 'app']) seite = tausche(seite, `<script src="${f}.js"></script>`, `<script>\n${lies(f + '.js').replace(/<\/script/gi, '<\\/script')}\n</script>`);
if (/(?:src|href)="(?!#|config\.js|zeichen\.png|data:)[^"$]+\.(?:js|css|png|webp|woff2)"/.test(seite)) throw new Error('Da zeigt noch etwas auf eine Datei, die nicht mitkommt.');
fs.writeFileSync(ZIEL + 'index.html', seite);

for (const [von, nach] of [['config.js', 'config.js'], ['sw.js', 'sw.js'], ['bilder/zeichen-180.png', 'zeichen.png'], ['bilder/vorschau.jpg', 'vorschau.jpg']]) fs.copyFileSync(APP + von, ZIEL + nach);
/* Welche Schriften stecken wirklich drin? Zu jeder gehört ihr Lizenztext. */
const LIZENZ = { onest: 'Onest', stift: 'CoveredByYourGrace', dseg7: 'DSEG', 'hand-reenie': 'ReenieBeanie', 'hand-nothing': 'NothingYouCouldDo', 'hand-aurore': 'LaBelleAurore', 'hand-justme': 'JustMeAgainDownHere', 'hand-square': 'SquarePeg' };
const drin = [...new Set([...lies('stil.css').matchAll(/fonts\/([\w-]+)\.woff2/g)].map(m => m[1]))];
fs.writeFileSync(ZIEL + 'Schriften-Lizenz.txt', 'Diese Schriften stecken im Essenstagebuch. Bis auf DSEG sind sie auf lateinische Zeichen gekürzt, die Handschriften dazu in der Größe angeglichen.\n\n' + drin.map(f => { if (!LIZENZ[f]) throw new Error('Ohne Lizenz: ' + f); return `${'='.repeat(78)}\n${LIZENZ[f]}\n${'='.repeat(78)}\n\n${lies(`fonts/OFL-${LIZENZ[f]}.txt`)}\n`; }).join('\n'));
fs.copyFileSync(W + 'google-teil.js', W + 'fertig/google-teil.txt');
for (const f of fs.readdirSync(ZIEL)) console.log(f.padEnd(22), Math.round(fs.statSync(ZIEL + f).size / 1024) + ' kB');
require('./anleitung.js');
