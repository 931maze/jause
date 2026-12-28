# Anleitung: Online stellen

Stand 28. Dezember 2026. Zuerst das Essenstagebuch, danach die schönere Adresse für den Jausomat. Es geht alles im Browser, am Computer ist es bequemer als am Handy.

## Das Essenstagebuch

### Google: der gemeinsame Speicher

Hier liegen später eure Einträge und Fotos, in deinem eigenen Google Drive. Das geht wie beim Jausomat.

1. **Code einfügen.** Öffne [ein neues Google-Projekt](https://script.google.com/create). Lösch alles, was im Textfeld steht, füg den Code ein und tipp oben auf die Diskette zum Speichern. Der Code steht in `google-teil.txt`.
2. **Bereitstellen.** Rechts oben **Bereitstellen**, dann **Neue Bereitstellung**. Beim Zahnrad **Web-App** auswählen. Bei „Ausführen als“ nimmst du **Ich**, bei der Frage, wer Zugriff hat, **Jeder**, nicht „Jeder mit Google-Konto“. Dann **Bereitstellen**. ([Google: Web-Apps](https://developers.google.com/apps-script/guides/web?hl=de))
3. **Erlauben.** Google fragt nach deinem Konto und warnt, dass die App nicht überprüft ist. Das stimmt, der Code kommt ja von mir. Weiter geht es über **Erweitert** und den Link darunter, bei dem „unsicher“ steht (englisch „Advanced“ und „Go to … (unsafe)“). Google verlangt dabei Zugriff auf dein ganzes Drive. Der Code legt darin nur den Ordner „Essenstagebuch“ an und arbeitet nur mit dem, was dort liegt. Nachlesen kannst du ihn in Schritt 1. ([Google: Die Warnung und wie es weitergeht](https://developers.google.com/apps-script/api/troubleshoot-authentication-authorization), [Google: Was der Drive-Zugriff umfasst](https://developers.google.com/identity/protocols/oauth2/scopes))
4. **Link abholen.** Zum Schluss zeigt Google den Link der Web-App. Er endet mit `/exec`. Diesen Link brauchst du in Schritt 8. Öffnest du ihn im Browser, muss dort stehen: „Der Google-Teil vom Essenstagebuch läuft.“

### GitHub: die Seite

GitHub zeigt die Seite her. Von euren Einträgen liegt dort nichts.

5. **Organisation anlegen.** Auf GitHub rechts oben auf dein Bild, dann **Settings**, **Organizations**, **New organization**, und den Gratis-Plan (Free) nehmen. Der Name wird eure Adresse: `essenstagebuch`. Die GitHub-Suche hat am 28. Dezember 2026 niemanden mit diesem Namen gefunden. Ob er wirklich frei ist, sagt dir GitHub beim Anlegen. Mit einem anderen Namen fehlt nur das Vorschaubild, wenn du den Link verschickst. Sag mir den Namen, dann stelle ich es um. ([GitHub: Organisation anlegen](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch), [GitHub: Welche Adresse eine Seite bekommt](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages))
6. **Repo anlegen.** [Dieses Formular](https://github.com/new?owner=essenstagebuch&name=essenstagebuch.github.io&visibility=public) ist schon ausgefüllt. Das Repo muss genau `essenstagebuch.github.io` heißen und **Public** sein. Dann **Create repository**. Public heißt, dass jeder den Programmcode lesen kann. Eure Einträge und Fotos sind nicht dabei. ([GitHub: Repo anlegen](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository))
7. **Dateien hochladen.** Im leeren Repo auf den Link **uploading an existing file** tippen, sonst geht es über **Add file** und **Upload files**. Alle sechs Dateien aus dem Ordner `website` auswählen, dann **Commit changes**. Der Ordner steckt im ZIP, das ich dir im Chat geschickt habe. Am iPhone: ZIP in der App „Dateien“ sichern und antippen, dann entsteht ein Ordner. ([GitHub: Hochladen in ein leeres Repo](https://github.blog/changelog/2018-10-29-create-upload-files-empty-repos/), [GitHub: Dateien hochladen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), [Apple: ZIP-Dateien öffnen](https://support.apple.com/en-us/102532))
8. **Link eintragen.** Im Repo die Datei `config.js` öffnen, auf den Stift tippen, alles darin durch diese Zeile ersetzen, dann **Commit changes**. `window.ESSENSTAGEBUCH = "HIER DER LINK";` ([GitHub: Dateien ändern](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files))
9. **Seite einschalten.** Im Repo auf [Settings, dann Pages](https://github.com/essenstagebuch/essenstagebuch.github.io/settings/pages). Steht dort schon eure Adresse, passt alles. Sonst bei „Source“ **Deploy from a branch** nehmen, darunter `main` und `/ (root)`, dann **Save**. Es kann bis zu zehn Minuten dauern, bis die Seite da ist. ([GitHub: Seite anlegen und einschalten](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site))

### Der erste Start

Ab hier läuft alles auf der Seite selbst.

10. **Gleich öffnen.** Öffne [essenstagebuch.github.io](https://essenstagebuch.github.io/) am besten sofort. Wer als Erster kommt, legt den Gruppen-Code fest. Nimm einfach den Vorschlag.
11. **Namen eintragen.** Alle drei Namen mit Emoji. Danach tippst du an, wer du bist.
12. **Link schicken.** Auf der Startseite steht dann **Link schicken**. Der Gruppen-Code steckt schon im Link, darum gehört er nur in eure Gruppe. Wer ihn öffnet, ist dabei und trägt seine Gerichte und Fotos selbst ein.
13. **Auf den Startbildschirm.** Macht jeder für sich: den Link in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**, „Als Web-App öffnen“ einschalten, **Hinzufügen**. Am Android-Handy geht es im Menü von Chrome. Das Symbol heißt „Essen“, beim Hinzufügen kann man das ändern. ([Apple: Website als App am iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios), [Google: Verknüpfung in Chrome für Android](https://support.google.com/chrome/answer/15085120?hl=de&co=GENIE.Platform%3DAndroid))

### Später einmal

- **Neue Fassung der Seite:** Die neue `index.html` hochladen wie in Schritt 7, sie ersetzt die alte. `config.js` bleibt, wie sie ist.
- **Neue Fassung vom Google-Code:** Einfügen, speichern, dann **Bereitstellen**, **Bereitstellungen verwalten**, Stift, bei „Version“ **Neue Version**, **Bereitstellen**. So bleibt der Link derselbe. ([Google: Bereitstellungen verwalten](https://developers.google.com/apps-script/concepts/deployments?hl=de))
- **Gruppen-Code vergessen:** Im Google-Projekt oben `codeZeigen` auswählen und **Ausführen**, dann steht er unten im Protokoll. Mit `codeLoeschen` fragt die Seite nach einem neuen, die Einträge bleiben.

## Eine schönere Adresse für den Jausomat

Jetzt heißt sie `931maze.github.io/jause`: vorne dein GitHub-Name, hinten das Repo. Gehört das Repo einer Organisation, steht deren Name vorne. Heißt das Repo dann noch genau wie die Adresse, bleibt nur `jausomat.github.io` übrig.

Die alte Seite läuft daneben weiter, bis du sie in Schritt 6 umleitest. Im Google-Teil ändert sich nichts, Bestellungen und Schulden bleiben, wo sie sind. ([GitHub: Welche Adresse eine Seite bekommt](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages))

### Schritt für Schritt

1. **Organisation anlegen.** Wie oben in Schritt 5, diesmal mit diesem Namen: `jausomat`. Die GitHub-Suche hat am 28. Dezember 2026 niemanden mit diesem Namen gefunden. Ob er wirklich frei ist, sagt dir GitHub beim Anlegen. ([GitHub: Organisation anlegen](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch))
2. **Altes Repo als Vorlage freigeben.** In den [Settings von jause](https://github.com/931maze/jause/settings) den Haken bei **Template repository** setzen. ([GitHub: Repo als Vorlage freigeben](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository))
3. **Kopie anlegen.** [Dieses Formular](https://github.com/new?template_owner=931maze&template_name=jause&owner=jausomat&name=jausomat.github.io&visibility=public) ist schon ausgefüllt, du tippst nur auf **Create repository**. Alle Dateien kommen mit, auch der Link zum Google-Teil. ([GitHub: Repo aus einer Vorlage](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template), [GitHub: Repo anlegen](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository))
4. **Seite einschalten.** Wie oben in Schritt 9, hier geht es direkt hin: [Settings, dann Pages](https://github.com/jausomat/jausomat.github.io/settings/pages). ([GitHub: Seite anlegen und einschalten](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site))
5. **Ausprobieren.** Öffne [jausomat.github.io](https://jausomat.github.io/). Fragt die Seite nach dem Gruppen-Code, gib ihn einmal ein. Schau, ob Namen und Bestellungen da sind.
6. **Alten Link umleiten.** Erst wenn alles passt: Im [alten Repo](https://github.com/931maze/jause/upload/main) die `index.html` aus dem Ordner `jausomat-alte-adresse` hochladen, dann **Commit changes**. Sie ersetzt die alte, danach steht dort nur eine `index.html`. Nimmt GitHub sie nicht an, lösch zuerst die alte. Wer ab dann den alten Link öffnet, landet auf der neuen Seite, und der Gruppen-Code kommt mit. Heißt die Organisation anders als jausomat, dann ändere in dieser Datei die eine Zeile mit der neuen Adresse. ([GitHub: Dateien hochladen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), [GitHub: Dateien löschen](https://docs.github.com/en/repositories/working-with-files/managing-files/deleting-files-in-a-repository))
7. **Den anderen Bescheid geben.** Der Browser merkt sich Name und Anmeldung für jede Adresse extra. Darum tippt jeder einmal seinen Namen neu an und gibt seine PIN ein, falls er eine hat, und du dein Admin-Passwort. Symbole am Startbildschirm löschen und neu anlegen.

### Gut zu wissen

- **Altes Repo stehen lassen:** Sonst führt der alte Link ins Leere.
- **Weiterbauen:** Änderungen am Jausomat gehören ab dann ins neue Repo. Damit ich dort mitarbeiten kann, muss die [Claude-App](https://github.com/apps/claude/installations/select_target) auch für die neue Organisation freigeschaltet sein.

### Andere Wege

- **Eigene Domain, zum Beispiel jausomat.at:** Das kann GitHub auch. Die Domain musst du aber bei einem Anbieter kaufen und jedes Jahr bezahlen. ([GitHub: Eigene Domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages))
- **GitHub-Namen ändern:** Dann heißt es neuer-name.github.io/jause, und zwar bei allem, was dir dort gehört. Ob der alte Link danach weiterführt, kann ich nicht bestätigen, in der Hilfe steht dazu nichts. ([GitHub: Benutzernamen ändern](https://docs.github.com/en/account-and-profile/concepts/username-changes))
- **Repo übertragen:** GitHub schreibt ausdrücklich, dass die alte Adresse der Seite dann nicht weiterleitet. Alle bräuchten auf einen Schlag den neuen Link. ([GitHub: Repo übertragen](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository))

## Wenn was klemmt

- **GitHub zeigt 404:** Meistens fehlen nur ein paar Minuten. Sonst schau nach, ob das Repo genau so heißt wie die Adresse und ob `index.html` ganz oben liegt, nicht in einem Ordner. ([GitHub: Wenn eine Seite 404 zeigt](https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites))
- **Die Seite sagt „Kein Kontakt“:** Schau im Google-Projekt unter **Bereitstellungen verwalten**, ob wirklich **Jeder** Zugriff hat, und in `config.js`, ob der Link mit `/exec` endet. ([Google: Bereitstellungen verwalten](https://developers.google.com/apps-script/concepts/deployments?hl=de))
- **Eine Änderung ist nicht zu sehen:** Auch das kann bis zu zehn Minuten dauern. ([GitHub: Seite anlegen und einschalten](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site))

## Was ich nicht ausprobieren konnte

Die Seite habe ich mit einem nachgebauten Google und drei nachgestellten Handys im Browser geprüft. Auf einem echten iPhone, mit deinem Google-Konto und auf GitHub konnte ich nichts ausprobieren.

Die Schritte stammen aus den Hilfeseiten von GitHub, Google und Apple. Lesen konnte ich sie nur in Auszügen über die Websuche, einzelne Knöpfe können also anders heißen. Dass GitHub eine gleichnamige Datei beim Hochladen ersetzt, steht dort nicht ausdrücklich.
