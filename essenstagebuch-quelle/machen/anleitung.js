// Beide Anleitungen aus einem Guss: node anleitung.js macht daraus eine Seite zum Abhaken und Kopieren (fertig/anleitung/index.html) und einen reinen Text (ANLEITUNG.md)
// Im Text: **fett**, `Code`, [Wort](Adresse). {E} und {J} sind die Namen der beiden GitHub-Organisationen, auf der Seite kann man sie ändern.
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..') + '/', STAND = '28. Dezember 2026';
const DOCS = 'https://docs.github.com/en/', Q = {
  web: ['Google: Web-Apps', 'https://developers.google.com/apps-script/guides/web?hl=de'], bereit: ['Google: Bereitstellungen verwalten', 'https://developers.google.com/apps-script/concepts/deployments?hl=de'], warnung: ['Google: Die Warnung und wie es weitergeht', 'https://developers.google.com/apps-script/api/troubleshoot-authentication-authorization'], rechte: ['Google: Was der Drive-Zugriff umfasst', 'https://developers.google.com/identity/protocols/oauth2/scopes'],
  orga: ['GitHub: Organisation anlegen', DOCS + 'organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch'], pages: ['GitHub: Welche Adresse eine Seite bekommt', DOCS + 'pages/getting-started-with-github-pages/what-is-github-pages'], repo: ['GitHub: Repo anlegen', DOCS + 'repositories/creating-and-managing-repositories/creating-a-new-repository'],
  leer: ['GitHub: Hochladen in ein leeres Repo', 'https://github.blog/changelog/2018-10-29-create-upload-files-empty-repos/'], weg: ['GitHub: Dateien löschen', DOCS + 'repositories/working-with-files/managing-files/deleting-files-in-a-repository'], hoch: ['GitHub: Dateien hochladen', DOCS + 'repositories/working-with-files/managing-files/adding-a-file-to-a-repository'], stift: ['GitHub: Dateien ändern', DOCS + 'repositories/working-with-files/managing-files/editing-files'], seite: ['GitHub: Seite anlegen und einschalten', DOCS + 'pages/getting-started-with-github-pages/creating-a-github-pages-site'],
  vorlage: ['GitHub: Repo als Vorlage freigeben', DOCS + 'repositories/creating-and-managing-repositories/creating-a-template-repository'], kopie: ['GitHub: Repo aus einer Vorlage', DOCS + 'repositories/creating-and-managing-repositories/creating-a-repository-from-a-template'], vier: ['GitHub: Wenn eine Seite 404 zeigt', DOCS + 'pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites'],
  domain: ['GitHub: Eigene Domain', DOCS + 'pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages'], name: ['GitHub: Benutzernamen ändern', DOCS + 'account-and-profile/concepts/username-changes'], um: ['GitHub: Repo übertragen', DOCS + 'repositories/creating-and-managing-repositories/transferring-a-repository'],
  zip: ['Apple: ZIP-Dateien öffnen', 'https://support.apple.com/en-us/102532'], home: ['Apple: Website als App am iPhone', 'https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios'], android: ['Google: Verknüpfung in Chrome für Android', 'https://support.google.com/chrome/answer/15085120?hl=de&co=GENIE.Platform%3DAndroid'],
};
/* Ein Schritt: [Kennung, Titel, Text (Absätze), Zusatz, Quellen] */
const TAGEBUCH = [
  { farbe: 'v', titel: 'Google: der gemeinsame Speicher', was: 'Hier liegen später eure Einträge und Fotos, in deinem eigenen Google Drive. Das geht wie beim Jausomat.', schritte: [
    ['g1', 'Code einfügen', ['Öffne [ein neues Google-Projekt](https://script.google.com/create). Lösch alles, was im Textfeld steht, füg den Code ein und tipp oben auf die Diskette zum Speichern.'], 'code', []],
    ['g2', 'Bereitstellen', ['Rechts oben **Bereitstellen**, dann **Neue Bereitstellung**. Beim Zahnrad **Web-App** auswählen. Bei „Ausführen als“ nimmst du **Ich**, bei der Frage, wer Zugriff hat, **Jeder**, nicht „Jeder mit Google-Konto“. Dann **Bereitstellen**.'], '', ['web']],
    ['g3', 'Erlauben', ['Google fragt nach deinem Konto und warnt, dass die App nicht überprüft ist. Das stimmt, der Code kommt ja von mir. Weiter geht es über **Erweitert** und den Link darunter, bei dem „unsicher“ steht (englisch „Advanced“ und „Go to … (unsafe)“).', 'Google verlangt dabei Zugriff auf dein ganzes Drive. Der Code legt darin nur den Ordner „Essenstagebuch“ an und arbeitet nur mit dem, was dort liegt. Nachlesen kannst du ihn in Schritt 1.'], '', ['warnung', 'rechte']],
    ['g4', 'Link abholen', ['Zum Schluss zeigt Google den Link der Web-App. Er endet mit `/exec`. Diesen Link brauchst du in Schritt 8.'], 'link', []],
  ] },
  { farbe: 'h', titel: 'GitHub: die Seite', was: 'GitHub zeigt die Seite her. Von euren Einträgen liegt dort nichts.', schritte: [
    ['h1', 'Organisation anlegen', ['Auf GitHub rechts oben auf dein Bild, dann **Settings**, **Organizations**, **New organization**, und den Gratis-Plan (Free) nehmen. Der Name wird eure Adresse:'], 'E', ['orga', 'pages']],
    ['h2', 'Repo anlegen', ['[Dieses Formular](https://github.com/new?owner={E}&name={E}.github.io&visibility=public) ist schon ausgefüllt. Das Repo muss genau `{E}.github.io` heißen und **Public** sein. Dann **Create repository**.', 'Public heißt, dass jeder den Programmcode lesen kann. Eure Einträge und Fotos sind nicht dabei.'], '', ['repo']],
    ['h3', 'Dateien hochladen', ['Im leeren Repo auf den Link **uploading an existing file** tippen, sonst geht es über **Add file** und **Upload files**. Alle sechs Dateien aus dem Ordner `website` auswählen, dann **Commit changes**. Der Ordner steckt im ZIP, das ich dir im Chat geschickt habe.', 'Am iPhone: ZIP in der App „Dateien“ sichern und antippen, dann entsteht ein Ordner.'], '', ['leer', 'hoch', 'zip']],
    ['h4', 'Link eintragen', ['Im Repo die Datei `config.js` öffnen, auf den Stift tippen, alles darin durch diese Zeile ersetzen, dann **Commit changes**.'], 'config', ['stift']],
    ['h5', 'Seite einschalten', ['Im Repo auf [Settings, dann Pages](https://github.com/{E}/{E}.github.io/settings/pages). Steht dort schon eure Adresse, passt alles. Sonst bei „Source“ **Deploy from a branch** nehmen, darunter `main` und `/ (root)`, dann **Save**.', 'Es kann bis zu zehn Minuten dauern, bis die Seite da ist.'], '', ['seite']],
  ] },
  { farbe: 'n', titel: 'Der erste Start', was: 'Ab hier läuft alles auf der Seite selbst.', schritte: [
    ['n1', 'Gleich öffnen', ['Öffne [{E}.github.io](https://{E}.github.io/) am besten sofort. Wer als Erster kommt, legt den Gruppen-Code fest. Nimm einfach den Vorschlag.'], '', []],
    ['n2', 'Namen eintragen', ['Alle drei Namen mit Emoji. Danach tippst du an, wer du bist.'], '', []],
    ['n3', 'Link schicken', ['Auf der Startseite steht dann **Link schicken**. Der Gruppen-Code steckt schon im Link, darum gehört er nur in eure Gruppe. Wer ihn öffnet, ist dabei und trägt seine Gerichte und Fotos selbst ein.'], '', []],
    ['n4', 'Auf den Startbildschirm', ['Macht jeder für sich: den Link in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**, „Als Web-App öffnen“ einschalten, **Hinzufügen**. Am Android-Handy geht es im Menü von Chrome. Das Symbol heißt „Essen“, beim Hinzufügen kann man das ändern.'], '', ['home', 'android']],
  ] },
];
const SPAETER = [
  ['Neue Fassung der Seite', 'Die neue `index.html` hochladen wie in Schritt 7, sie ersetzt die alte. `config.js` bleibt, wie sie ist.', []],
  ['Neue Fassung vom Google-Code', 'Einfügen, speichern, dann **Bereitstellen**, **Bereitstellungen verwalten**, Stift, bei „Version“ **Neue Version**, **Bereitstellen**. So bleibt der Link derselbe.', ['bereit']],
  ['Gruppen-Code vergessen', 'Im Google-Projekt oben `codeZeigen` auswählen und **Ausführen**, dann steht er unten im Protokoll. Mit `codeLoeschen` fragt die Seite nach einem neuen, die Einträge bleiben.', []],
];
const JAUSOMAT = [
  { farbe: 'v', titel: 'Schritt für Schritt', was: '', schritte: [
    ['j1', 'Organisation anlegen', ['Wie oben in Schritt 5, diesmal mit diesem Namen:'], 'J', ['orga']],
    ['j2', 'Altes Repo als Vorlage freigeben', ['In den [Settings von jause](https://github.com/931maze/jause/settings) den Haken bei **Template repository** setzen.'], '', ['vorlage']],
    ['j3', 'Kopie anlegen', ['[Dieses Formular](https://github.com/new?template_owner=931maze&template_name=jause&owner={J}&name={J}.github.io&visibility=public) ist schon ausgefüllt, du tippst nur auf **Create repository**. Alle Dateien kommen mit, auch der Link zum Google-Teil.'], '', ['kopie', 'repo']],
    ['j4', 'Seite einschalten', ['Wie oben in Schritt 9, hier geht es direkt hin: [Settings, dann Pages](https://github.com/{J}/{J}.github.io/settings/pages).'], '', ['seite']],
    ['j5', 'Ausprobieren', ['Öffne [{J}.github.io](https://{J}.github.io/). Fragt die Seite nach dem Gruppen-Code, gib ihn einmal ein. Schau, ob Namen und Bestellungen da sind.'], '', []],
    ['j6', 'Alten Link umleiten', ['Erst wenn alles passt: Im [alten Repo](https://github.com/931maze/jause/upload/main) die `index.html` aus dem Ordner `jausomat-alte-adresse` hochladen, dann **Commit changes**. Sie ersetzt die alte, danach steht dort nur eine `index.html`. Nimmt GitHub sie nicht an, lösch zuerst die alte.', 'Wer ab dann den alten Link öffnet, landet auf der neuen Seite, und der Gruppen-Code kommt mit.'], 'umleitung', ['hoch', 'weg']],
    ['j7', 'Den anderen Bescheid geben', ['Der Browser merkt sich Name und Anmeldung für jede Adresse extra. Darum tippt jeder einmal seinen Namen neu an und gibt seine PIN ein, falls er eine hat, und du dein Admin-Passwort. Symbole am Startbildschirm löschen und neu anlegen.'], '', []],
  ] },
];
const J_WISSEN = [
  ['Altes Repo stehen lassen', 'Sonst führt der alte Link ins Leere.', []],
  ['Weiterbauen', 'Änderungen am Jausomat gehören ab dann ins neue Repo. Damit ich dort mitarbeiten kann, muss die [Claude-App](https://github.com/apps/claude/installations/select_target) auch für die neue Organisation freigeschaltet sein.', []],
];
const J_ANDERS = [
  ['Eigene Domain, zum Beispiel jausomat.at', 'Das kann GitHub auch. Die Domain musst du aber bei einem Anbieter kaufen und jedes Jahr bezahlen.', ['domain']],
  ['GitHub-Namen ändern', 'Dann heißt es neuer-name.github.io/jause, und zwar bei allem, was dir dort gehört. Ob der alte Link danach weiterführt, kann ich nicht bestätigen, in der Hilfe steht dazu nichts.', ['name']],
  ['Repo übertragen', 'GitHub schreibt ausdrücklich, dass die alte Adresse der Seite dann nicht weiterleitet. Alle bräuchten auf einen Schlag den neuen Link.', ['um']],
];
const KLEMMT = [
  ['GitHub zeigt 404', 'Meistens fehlen nur ein paar Minuten. Sonst schau nach, ob das Repo genau so heißt wie die Adresse und ob `index.html` ganz oben liegt, nicht in einem Ordner.', ['vier']],
  ['Die Seite sagt „Kein Kontakt“', 'Schau im Google-Projekt unter **Bereitstellungen verwalten**, ob wirklich **Jeder** Zugriff hat, und in `config.js`, ob der Link mit `/exec` endet.', ['bereit']],
  ['Eine Änderung ist nicht zu sehen', 'Auch das kann bis zu zehn Minuten dauern.', ['seite']],
];
const T = {
  titel: 'Online stellen', vor: 'Zuerst das Essenstagebuch, danach die schönere Adresse für den Jausomat. Es geht alles im Browser, am Computer ist es bequemer als am Handy.',
  t1: 'Das Essenstagebuch', t2: 'Eine schönere Adresse für den Jausomat', spaeter: 'Später einmal', wissen: 'Gut zu wissen', anders: 'Andere Wege', klemmt: 'Wenn was klemmt', ehrlich: 'Was ich nicht ausprobieren konnte',
  j: ['Jetzt heißt sie `931maze.github.io/jause`: vorne dein GitHub-Name, hinten das Repo. Gehört das Repo einer Organisation, steht deren Name vorne. Heißt das Repo dann noch genau wie die Adresse, bleibt nur `{J}.github.io` übrig.', 'Die alte Seite läuft daneben weiter, bis du sie in Schritt 6 umleitest. Im Google-Teil ändert sich nichts, Bestellungen und Schulden bleiben, wo sie sind.'],
  test: ['Die Seite habe ich mit einem nachgebauten Google und drei nachgestellten Handys im Browser geprüft. Auf einem echten iPhone, mit deinem Google-Konto und auf GitHub konnte ich nichts ausprobieren.', 'Die Schritte stammen aus den Hilfeseiten von GitHub, Google und Apple. Lesen konnte ich sie nur in Auszügen über die Websuche, einzelne Knöpfe können also anders heißen. Dass GitHub eine gleichnamige Datei beim Hochladen ersetzt, steht dort nicht ausdrücklich.'],
  frei: `Die GitHub-Suche hat am ${STAND} niemanden mit diesem Namen gefunden. Ob er wirklich frei ist, sagt dir GitHub beim Anlegen.`, anderer: 'Mit einem anderen Namen fehlt nur das Vorschaubild, wenn du den Link verschickst. Sag mir den Namen, dann stelle ich es um.',
  umleitung: 'Heißt die Organisation anders als jausomat, dann ändere in dieser Datei die eine Zeile mit der neuen Adresse.',
};

/* ── Reiner Text ── */
const zeile = 'window.ESSENSTAGEBUCH = "HIER DER LINK";', ohne = t => t.replace(/\{E\}/g, 'essenstagebuch').replace(/\{J\}/g, 'jausomat'), quelle = l => l.length ? ` (${l.map(k => `[${Q[k][0]}](${Q[k][1]})`).join(', ')})` : '';
const ZUSATZ = { code: 'Der Code steht in `google-teil.txt`.', link: 'Öffnest du ihn im Browser, muss dort stehen: „Der Google-Teil vom Essenstagebuch läuft.“', E: '`essenstagebuch`. ' + T.frei + ' ' + T.anderer, J: '`jausomat`. ' + T.frei, config: '`' + zeile + '`', umleitung: T.umleitung };
let nr = 0; const alsText = g => g.map(b => `\n### ${b.titel}\n${b.was ? '\n' + b.was + '\n' : ''}\n` + b.schritte.map(([, titel, text, zu, q]) => `${++nr}. **${titel}.** ${text.join(' ')}${zu ? ' ' + ZUSATZ[zu] : ''}${quelle(q)}`).join('\n')).join('\n'), punkte = l => l.map(([a, t, q]) => `- **${a}:** ${t}${quelle(q)}`).join('\n');
const md = ohne(`# Anleitung: ${T.titel}\n\nStand ${STAND}. ${T.vor}\n\n## ${T.t1}\n${alsText(TAGEBUCH)}\n\n### ${T.spaeter}\n\n${punkte(SPAETER)}\n\n## ${T.t2}\n\n${T.j.join('\n\n')}${quelle(['pages'])}\n${(nr = 0, alsText(JAUSOMAT))}\n\n### ${T.wissen}\n\n${punkte(J_WISSEN)}\n\n### ${T.anders}\n\n${punkte(J_ANDERS)}\n\n## ${T.klemmt}\n\n${punkte(KLEMMT)}\n\n## ${T.ehrlich}\n\n${T.test.join('\n\n')}\n`);
fs.writeFileSync(W + 'ANLEITUNG.md', md); fs.mkdirSync(W + 'fertig/anleitung', { recursive: true });

/* ── Seite ── */
const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const org = s => s.replace(/\{([EJ])\}/g, (_, k) => `<span data-n="${k}">${k === 'E' ? 'essenstagebuch' : 'jausomat'}</span>`);
const verweis = (t, u) => `<a href="${ohne(u)}"${/\{[EJ]\}/.test(u) ? ` data-h="${u}"` : ''} target="_blank" rel="noopener">${org(t)}</a>`;
const reich = s => e(s).split(/(\[[^\]]+\]\([^)]+\))/).map(x => { const m = x.match(/^\[([^\]]+)\]\((.+)\)$/); return m ? verweis(m[1], m[2]) : org(x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>'); }).join('');
const quellen = l => l.length ? `<p class="quelle">${l.map(k => `<a href="${e(Q[k][1])}" target="_blank" rel="noopener">${e(Q[k][0])}</a>`).join('')}</p>` : '';
const knopf = (k, t) => `<button type="button" class="knopf" data-k="${k}">${t}</button>`, code = fs.readFileSync(W + 'google-teil.js', 'utf8');
const feld = k => `<div class="feld"><label for="f${k}">Name der Organisation</label><div class="neben"><input id="f${k}" data-f="${k}" value="${k === 'E' ? 'essenstagebuch' : 'jausomat'}" maxlength="39" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">${knopf(k, 'Kopieren')}</div><p class="leise">Wird zu <b>https://${org(`{${k}}`)}.github.io/</b></p><p class="leise" data-wenn="${k}">${T.frei}</p>${k === 'E' ? `<p class="leise" data-sonst="E" hidden>${T.anderer}</p>` : ''}</div>`;
const TEILE = {
  code: `<div class="reihe">${knopf('code', 'Code kopieren')}</div><details><summary>Code ansehen</summary><pre id="code" tabindex="0">${e(code)}</pre></details>`,
  link: `<div class="feld"><label for="fL">Füg ihn hier ein, dann ist Schritt 8 fertig vorbereitet</label><input id="fL" data-f="L" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><p class="leise" id="gut" role="status">Der Link bleibt in diesem Browser.</p></div>`,
  config: `<div class="reihe"><pre id="config" tabindex="0"></pre>${knopf('config', 'Zeile kopieren')}</div><p class="leise" id="fehlt">Der Link fehlt noch, füg ihn in Schritt 4 ein.</p>`, umleitung: `<p class="leise" data-sonst="J" hidden>${T.umleitung}</p>`, E: feld('E'), J: feld('J'),
};
let z = 0; const alsSeite = g => { z = 0; return g.map(b => `<section class="gruppe ${b.farbe}"><h3>${b.titel}</h3>${b.was ? `<p class="leise">${b.was}</p>` : ''}<ol>${b.schritte.map(([id, titel, text, zu, q]) => `<li id="s-${id}"><label class="haken"><input type="checkbox" id="c-${id}" data-c="${id}" aria-label="Schritt ${++z} erledigt: ${titel}"><span aria-hidden="true">${z}</span></label><div><h4>${titel}</h4>${text.map(t => `<p>${reich(t)}</p>`).join('')}${zu ? TEILE[zu] : ''}${quellen(q)}</div></li>`).join('')}</ol></section>`).join(''); };
const liste = l => `<dl>${l.map(([a, t, q]) => `<div><dt>${a}</dt><dd>${reich(t)}${quellen(q)}</dd></div>`).join('')}</dl>`, b64 = f => fs.readFileSync(W + 'app/' + f).toString('base64');

const skript = () => {
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], KEY = 'essenstagebuch-anleitung', hot = window.claude?.hot, NORMAL = { E: 'essenstagebuch', J: 'jausomat', L: '' };
  let st = { c: {}, ...NORMAL };
  const sauber = s => s.toLowerCase().trim().replace(/[^a-z0-9-]/g, ''), gueltig = l => /^https:\/\/script\.google\.com\/(a\/)?macros\/.+\/exec$/.test(l), inhalt = k => k === 'code' ? $('#code').textContent : k === 'config' ? $('#config').textContent : st[k];
  const zeichnen = () => {
    for (const x of $$('[data-c]')) x.checked = !!st.c[x.dataset.c];
    for (const x of $$('[data-n]')) x.textContent = st[x.dataset.n] || NORMAL[x.dataset.n];
    for (const x of $$('[data-h]')) x.href = x.dataset.h.replace(/\{([EJ])\}/g, (_, k) => st[k] || NORMAL[k]);
    for (const x of $$('[data-wenn]')) x.hidden = st[x.dataset.wenn] !== NORMAL[x.dataset.wenn]; for (const x of $$('[data-sonst]')) x.hidden = !st[x.dataset.sonst] || st[x.dataset.sonst] === NORMAL[x.dataset.sonst];
    const da = gueltig(st.L); $('#config').textContent = 'window.ESSENSTAGEBUCH = "' + (da ? st.L : 'HIER DER LINK') + '";'; $('#fehlt').hidden = da;
    const g = $('#gut'); g.className = 'leise' + (st.L && !da ? ' schlecht' : '');
    if (!st.L) g.textContent = 'Der Link bleibt in diesem Browser.'; else if (!da) g.textContent = 'Der stimmt so nicht. Er beginnt mit https://script.google.com/macros/ und endet mit /exec.';
    else { const a = document.createElement('a'); a.href = st.L; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Zur Probe öffnen'; g.replaceChildren('Passt. ', a, '. Dort muss stehen: „Der Google-Teil vom Essenstagebuch läuft.“'); }
    for (const [i, g] of $$('[data-teil]').entries()) { const l = $$('[data-c]', g), n = l.filter(x => x.checked).length; $$('[data-stand]')[i].textContent = n === l.length ? 'fertig' : n + ' von ' + l.length; }
  };
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* dann eben nur bis zum Schließen */ } };
  const start = d => {
    try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* nichts gemerkt */ } if (d && d.c) Object.assign(st, d); if (!st.c || typeof st.c !== 'object') st.c = {};
    for (const x of $$('[data-f]')) x.value = st[x.dataset.f] || ''; zeichnen();
  };
  addEventListener('input', ev => { const x = ev.target; if (x.dataset.c) st.c[x.dataset.c] = x.checked; else if (x.dataset.f) st[x.dataset.f] = x.dataset.f === 'L' ? x.value.trim() : sauber(x.value); else return; merken(); zeichnen(); });
  addEventListener('change', ev => { const k = ev.target.dataset.f; if (!k || k === 'L') return; if (!st[k]) st[k] = NORMAL[k]; ev.target.value = st[k]; merken(); zeichnen(); });
  addEventListener('click', async ev => {
    const b = ev.target.closest('[data-k]'); if (!b) return; const t = inhalt(b.dataset.k), alt = b.dataset.alt ||= b.textContent, wohin = b.parentElement; $('.selbst', wohin.parentElement)?.remove();
    try { await navigator.clipboard.writeText(t); b.textContent = 'Kopiert'; clearTimeout(b.uhr); b.uhr = setTimeout(() => { b.textContent = alt; }, 2200); }
    catch { const d = document.createElement('div'), p = document.createElement('p'), f = document.createElement('textarea'); d.className = 'selbst'; p.textContent = 'Von selbst ging es nicht. Der Text ist markiert, tipp auf „Kopieren“.'; f.readOnly = true; f.value = t; f.rows = 4; f.setAttribute('aria-label', 'Zum Kopieren'); d.append(p, f); wohin.after(d); f.focus(); f.select(); f.setSelectionRange(0, t.length); }
  });
  hot?.snapshot?.(() => st); if (hot?.ready) hot.ready(start); else start(hot?.data);
};

const seite = `<!DOCTYPE html>
<html lang="de-AT">
<head>
<meta charset="utf-8">
<title>Anleitung Essenstagebuch</title>
<meta name="claude:search" content="Schritt-für-Schritt-Anleitung, um das Essenstagebuch mit Google Apps Script und GitHub Pages online zu stellen und dem Jausomat eine schönere Adresse zu geben. Schritte zum Abhaken, Code und Texte zum Kopieren per Knopf, vorausgefüllte Links, Hilfe bei Problemen und Quellen. Dunkle Seite mit Handschrift-Überschriften. Setup-Anleitung, Checkliste, Tutorial.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:Onest;src:url(data:font/woff2;base64,${b64('fonts/onest.woff2')}) format("woff2");font-weight:400 800;font-display:swap}
@font-face{font-family:Stift;src:url(data:font/woff2;base64,${b64('fonts/stift.woff2')}) format("woff2");font-display:swap}
/* Dunkel wie das Tagebuch selbst, egal was am Gerät eingestellt ist */
:root,:root[data-theme]{color-scheme:dark;--grund:#181615;--flaeche:#262322;--flaeche2:#363231;--tinte:#fff;--leise:#c9c2ba;--linie:#4b4643;--v:#1fa390;--h:#dd5a3c;--n:#8f7be0;--papier:#f5f1e6}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px;-webkit-text-size-adjust:100%}
body{margin:0;overflow-x:clip;background:var(--grund) url(data:image/webp;base64,${b64('bilder/karton.webp')}) 0 0/320px;color:var(--tinte);font:17px/1.55 Onest,system-ui,sans-serif}
h1,h2,h3,h4,p,ol,dl,dd{margin:0;padding:0}h1,h2,h3{font-family:Stift,"Segoe Print","Bradley Hand",cursive;font-weight:400;text-wrap:balance}h1{font-size:clamp(50px,9vw,84px);line-height:.98}h2{font-size:clamp(36px,6vw,52px);line-height:1.02}h3{font-size:29px;line-height:1.1}h4{font-size:19px;line-height:1.3;font-weight:650}
a{color:inherit;text-decoration-thickness:1.5px;text-underline-offset:4px;overflow-wrap:break-word}strong{font-weight:650}code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}code{padding:1px 5px;border-radius:5px;background:var(--flaeche2);font-size:.9em;overflow-wrap:anywhere}
:focus-visible{outline:3px solid #fff;outline-offset:3px}.leise{color:var(--leise);font-size:15px;line-height:1.5}.leise b{color:var(--tinte);font-weight:600;overflow-wrap:anywhere}[hidden]{display:none!important}
.band{padding-block:clamp(34px,5vw,64px);padding-inline:max(18px,calc((100vw - 1080px)/2))}
.auf{display:grid;gap:34px;align-items:center;padding-top:clamp(26px,5vw,60px)}.auf .vor{margin-top:16px;max-width:44ch}.wege{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}.wege a{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 18px;border-radius:12px;background:var(--flaeche2);font-weight:600;text-decoration:none}.wege small{color:var(--leise);font-size:14px;font-weight:500}
.fenster{margin:0;border-radius:16px;overflow:hidden;background:var(--flaeche2);box-shadow:0 26px 50px -22px #000}.fenster p{display:flex;justify-content:center;padding:11px 14px;font-size:15px;font-weight:600}.fenster p>span{max-width:100%;padding:5px 18px;border-radius:99px;background:var(--grund);overflow-wrap:anywhere}.fenster img{display:block;width:100%;height:auto}
.karte{display:grid;gap:14px 34px;margin-top:0;padding-block:28px;background:var(--papier);color:#1d1a17}.karte div{display:grid;grid-template-columns:18px minmax(0,1fr);gap:0 14px;align-items:baseline}.karte i{width:18px;height:18px;border-radius:50%;background:var(--f);box-shadow:inset 0 0 0 3px var(--f),inset 0 0 0 5px rgba(0,0,0,.3)}.karte p{line-height:1.45}
.gruppe{margin-top:44px;--f:var(--v)}.gruppe.h{--f:var(--h)}.gruppe.n{--f:var(--n)}.gruppe>.leise{margin-top:6px;font-size:16px}ol{list-style:none;margin-top:20px;border-top:1px solid var(--linie)}
li{display:grid;grid-template-columns:48px minmax(0,1fr);gap:0 14px;padding:22px 0 24px;border-bottom:1px solid var(--linie)}li p+p,li h4+p{margin-top:8px}li>div>*{max-width:70ch}
.haken{position:relative;display:block;width:48px;height:48px;margin-top:-10px;cursor:pointer}.haken input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.haken span{display:grid;place-items:center;height:100%;border-radius:50%;border:3px solid var(--f);font-weight:700;font-size:18px}.haken input:checked+span{background:var(--f);color:transparent}.haken input:checked+span::after{content:"";position:absolute;width:11px;height:20px;margin-top:-4px;border:solid #0e0d0d;border-width:0 4px 4px 0;rotate:42deg}.haken input:focus-visible+span{outline:3px solid #fff;outline-offset:3px}li:has(.haken input:checked) h4{color:var(--leise)}
.knopf{min-height:48px;padding:0 20px;border:0;border-radius:12px;background:#fff;color:#161413;font:650 16px/1.2 Onest,system-ui,sans-serif;cursor:pointer}.reihe{display:grid;justify-items:start;gap:12px;margin-top:16px}.neben{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}
.feld{margin-top:16px;padding:16px;border-radius:14px;background:var(--flaeche)}.feld label{display:block;margin-bottom:8px;font-weight:600;font-size:16px}.feld .leise{margin-top:10px}.schlecht{color:#ff9c85}input:not([type=checkbox]),textarea{width:100%;min-height:48px;padding:10px 14px;border:1px solid #8a827b;border-radius:12px;background:var(--grund);color:var(--tinte);font:16px/1.4 Onest,system-ui,sans-serif}::placeholder{color:#a79f97;opacity:1}
pre{width:100%;margin:0;padding:14px 16px;border-radius:12px;background:#0f0e0d;font-size:14px;line-height:1.5;overflow:auto}#config{white-space:pre-wrap;overflow-wrap:anywhere}#code{max-height:360px;margin-top:10px}details{margin-top:12px}summary{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:underline;text-underline-offset:4px;cursor:pointer}#fehlt{margin-top:10px}.selbst{margin-top:12px}.selbst p{margin-bottom:8px;font-size:15px}
.quelle{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:8px!important;font-size:14px;color:var(--leise)}.quelle a{display:inline-flex;align-items:center;min-height:36px}
.ruhig{background:var(--flaeche)}dl{display:grid;gap:26px 44px;margin-top:20px}dt{font-weight:650;font-size:18px}dd{margin-top:5px;max-width:62ch}.ruhig h3+dl{margin-top:16px}.teil .leise+.gruppe{margin-top:36px}.vorspann{display:grid;gap:10px;margin-top:16px;max-width:68ch}.unter{margin-top:52px}
.ehrlich p{margin-top:14px;max-width:68ch}
@media(min-width:760px){.auf{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:56px}.karte{grid-template-columns:repeat(3,minmax(0,1fr))}dl{grid-template-columns:repeat(2,minmax(0,1fr))}li{grid-template-columns:52px minmax(0,1fr);gap:0 22px}}
@media(max-width:480px){.neben{grid-template-columns:minmax(0,1fr)}.neben .knopf{justify-self:start}}
</style>
</head>
<body>
<header class="band auf"><div><h1>${T.titel}</h1><p class="vor">${T.vor}</p><nav class="wege" aria-label="Teile"><a href="#tagebuch">Essenstagebuch <small data-stand></small></a><a href="#jausomat">Jausomat <small data-stand></small></a></nav></div>
<figure class="fenster"><p><span>${org('{E}')}.github.io</span></p><img src="data:image/jpeg;base64,${b64('bilder/vorschau.jpg')}" width="1200" height="630" alt="Der Umschlag vom Essenstagebuch: drei bunte Teller, darunter der Name in Handschrift"></figure></header>
<div class="band karte"><div style="--f:var(--v)"><i></i><p><strong>Google</strong> hält eure Einträge und Fotos, in deinem Drive.</p></div><div style="--f:var(--h)"><i></i><p><strong>GitHub</strong> zeigt die Seite her. Von euch liegt dort nichts.</p></div><div style="--f:var(--n)"><i></i><p><strong>Eure Handys</strong> verbinden beides. Hinein kommt, wer den Gruppen-Code hat.</p></div></div>
<main>
<section class="band teil" id="tagebuch" data-teil><h2>${T.t1}</h2>${alsSeite(TAGEBUCH)}</section>
<section class="band ruhig"><h3>${T.spaeter}</h3>${liste(SPAETER)}</section>
<section class="band teil" id="jausomat"><h2>${T.t2}</h2><div class="vorspann">${T.j.map(t => `<p>${reich(t)}</p>`).join('')}${quellen(['pages'])}</div><div data-teil>${alsSeite(JAUSOMAT)}</div></section>
<section class="band ruhig"><h3>${T.wissen}</h3>${liste(J_WISSEN)}<h3 class="unter">${T.anders}</h3>${liste(J_ANDERS)}</section>
<section class="band" id="klemmt"><h2>${T.klemmt}</h2>${liste(KLEMMT)}</section>
<section class="band ruhig ehrlich"><h3>${T.ehrlich}</h3>${T.test.map(t => `<p>${t}</p>`).join('')}<p class="leise">Stand ${STAND}. Die Quellen stehen jeweils direkt beim Schritt.</p></section>
</main>
<script>
(${skript.toString()})();
</script>
</body>
</html>
`;
fs.writeFileSync(W + 'fertig/anleitung/index.html', seite); console.log('Anleitung', Math.round(seite.length / 1024) + ' kB,', md.length, 'Zeichen als Text');
