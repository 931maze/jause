/* Alles, was keine Logik ist: Namen, Leute, Farben, Zutaten und die erfundenen Beispiel-Abende. */

/* Namensvorschläge für die Probe. Adresse = so würde der Link über GitHub Pages lauten. */
const NAMEN = [
  { id: 'dreierlei', name: 'Dreierlei', adresse: 'dreierlei.github.io', warum: 'Drei Leute, drei Gänge. Und auf Speisekarten steht das wirklich so: „Dreierlei vom …“' },
  { id: 'gang', name: 'Gang & Gäbe', adresse: 'gangundgaebe.github.io', warum: 'Jeder gibt einen Gang, und das Ganze soll zur Gewohnheit werden.' },
  { id: 'gaumen', name: 'Gaumenfreunde', adresse: 'gaumenfreunde.github.io', warum: 'Gaumenfreuden, nur mit Freunden.' },
  { id: 'teller', name: 'Tellerrunde', adresse: 'tellerrunde.github.io', warum: 'Eine Runde am Tisch, und jeder schaut über den Tellerrand.' },
];

const GAENGE = { v: { name: 'Vorspeise', kurz: 'Vor' }, h: { name: 'Hauptspeise', kurz: 'Haupt' }, n: { name: 'Nachspeise', kurz: 'Nach' } };
const REIHE = ['v', 'h', 'n'];

/* Nur Platzhalter: Die echten Namen stehen in der privaten Ablage, denn dieser Code ist öffentlich. */
const LEUTE = [{ id: 'a', name: 'Chili', emoji: '🌶️' }, { id: 'b', name: 'Avocado', emoji: '🥑' }, { id: 'c', name: 'Zitrone', emoji: '🍋' }];

/* Drei Töne, für jeden Gang einer, vom hellen Anfang bis in die Nacht. Die Werte stehen in stil.css. */
const FARBEN = { abend: 'Abendhimmel', blau: 'Blau', petrol: 'Petrol', grau: 'Schwarzweiß' };

/* Zutaten: [Kürzel, Emoji, Name, Gramm pro Person, kcal je 100 g, Suchwörter]
   kcal: U.S. Department of Agriculture, FoodData Central, SR Legacy (gemeinfrei).
   Gramm pro Person: eigene grobe Annahme für eine Kochrunde, darum heißt das Ergebnis „geschätzt“. */
const ZUTATEN = {
  Gemüse: [
    ['tomate', '🍅', 'Paradeiser', 120, 18, 'tomaten'], ['erdapfel', '🥔', 'Erdäpfel', 200, 77, 'kartoffeln'], ['karotte', '🥕', 'Karotten', 70, 41, 'möhren'],
    ['zwiebel', '🧅', 'Zwiebel', 50, 40, ''], ['knoblauch', '🧄', 'Knoblauch', 5, 149, ''], ['paprika', '🫑', 'Paprika', 80, 26, ''], ['chili', '🌶️', 'Chili', 5, 40, 'scharf'],
    ['gurke', '🥒', 'Gurke', 80, 15, ''], ['salat', '🥬', 'Salat', 50, 17, 'blattsalat'], ['brokkoli', '🥦', 'Brokkoli', 120, 34, ''], ['melanzani', '🍆', 'Melanzani', 120, 25, 'aubergine'],
    ['mais', '🌽', 'Mais', 60, 86, 'kukuruz'], ['pilz', '🍄', 'Schwammerl', 80, 22, 'pilze champignons'], ['kuerbis', '🎃', 'Kürbis', 200, 26, 'hokkaido'], ['bohne', '🫘', 'Bohnen', 80, 84, 'kidney'],
    ['suesskartoffel', '🍠', 'Süßkartoffel', 180, 86, 'batate'], ['avocado', '🥑', 'Avocado', 80, 160, 'guacamole'], ['olive', '🫒', 'Oliven', 25, 116, ''],
    ['basilikum', '🌿', 'Basilikum', 4, 23, 'kräuter'], ['schnittlauch', '🌱', 'Schnittlauch', 4, 30, 'kräuter petersilie koriander'], ['minze', '🍃', 'Minze', 3, 44, 'kräuter'],
  ],
  Obst: [
    ['zitrone', '🍋', 'Zitrone', 15, 22, 'limette'], ['apfel', '🍎', 'Apfel', 150, 52, 'bratapfel'], ['birne', '🍐', 'Birne', 140, 57, ''], ['orange', '🍊', 'Orange', 100, 47, 'mandarine'],
    ['banane', '🍌', 'Banane', 110, 89, ''], ['erdbeere', '🍓', 'Erdbeeren', 90, 32, 'beeren'], ['heidelbeere', '🫐', 'Heidelbeeren', 50, 57, 'beeren blaubeeren himbeeren'], ['kirsche', '🍒', 'Kirschen', 80, 63, ''],
    ['pfirsich', '🍑', 'Marille', 90, 48, 'pfirsich aprikose'], ['zwetschke', '🟣', 'Zwetschken', 100, 46, 'pflaumen röster'], ['mango', '🥭', 'Mango', 90, 60, ''], ['ananas', '🍍', 'Ananas', 60, 50, ''], ['trauben', '🍇', 'Trauben', 60, 69, ''],
    ['melone', '🍉', 'Wassermelone', 200, 30, ''], ['kokos', '🥥', 'Kokosmilch', 100, 197, ''],
  ],
  'Fleisch, Fisch, Ei': [
    ['rind', '🥩', 'Rindfleisch', 180, 201, 'steak'], ['huhn', '🍗', 'Hendl', 180, 172, 'huhn hähnchen backhendl'], ['schwein', '🐖', 'Schweinefleisch', 180, 198, 'schweinsbraten'],
    ['speck', '🥓', 'Speck', 30, 393, 'bacon'], ['fisch', '🐟', 'Fisch', 160, 208, 'lachs'], ['garnele', '🦐', 'Garnelen', 110, 85, 'shrimps'], ['ei', '🥚', 'Ei', 60, 143, 'eier'], ['wurst', '🌭', 'Wurst', 80, 333, 'bratwurst'],
  ],
  'Milch und Käse': [
    ['kaese', '🧀', 'Käse', 70, 413, 'bergkäse gruyere'], ['parmesan', '🧀', 'Parmesan', 20, 392, ''], ['mozzarella', '⚪', 'Mozzarella', 100, 299, ''], ['butter', '🧈', 'Butter', 20, 717, ''],
    ['milch', '🥛', 'Milch', 100, 61, ''], ['obers', '🍶', 'Schlagobers', 60, 340, 'sahne rahm'], ['eis', '🍨', 'Vanilleeis', 70, 207, ''],
  ],
  'Teig und Beilage': [
    ['nudel', '🍝', 'Nudeln', 110, 371, 'pasta spaghetti'], ['reis', '🍚', 'Reis', 80, 365, 'risotto'], ['brot', '🍞', 'Brot', 60, 266, 'toast'], ['baguette', '🥖', 'Baguette', 60, 272, 'bruschetta'],
    ['tortilla', '🫓', 'Tortillas', 80, 218, 'taco fladen'], ['nachos', '🔺', 'Nachos', 50, 497, 'tortilla chips'], ['mehl', '🌾', 'Mehl', 60, 364, 'teig'], ['blaetterteig', '🥐', 'Blätterteig', 80, 551, ''], ['broesel', '🟤', 'Brösel', 30, 395, 'semmelbrösel panier'],
  ],
  'Süß und knackig': [
    ['schoko', '🍫', 'Schokolade', 40, 579, 'mousse'], ['zucker', '🍬', 'Zucker', 20, 387, 'staubzucker'], ['honig', '🍯', 'Honig', 15, 304, ''], ['marmelade', '🫙', 'Marmelade', 20, 278, ''],
    ['maroni', '🌰', 'Maroni', 90, 196, 'kastanien'], ['nuss', '🥜', 'Nüsse', 20, 654, 'walnüsse'], ['kern', '🟢', 'Kürbiskerne', 10, 559, ''], ['keks', '🍪', 'Kekse', 30, 467, ''], ['rosine', '⚫', 'Rosinen', 15, 299, ''],
  ],
  'Öl und Schuss': [
    ['oel', '🫗', 'Olivenöl', 12, 884, 'öl kernöl'], ['wein', '🍷', 'Rotwein', 50, 85, 'zum kochen'], ['bier', '🍺', 'Bier', 50, 43, 'bierteig'], ['kaffee', '☕', 'Kaffee', 40, 1, 'espresso'], ['salz', '🧂', 'Salz', 2, 0, 'pfeffer gewürze'],
  ],
};
const ZUTAT = {};
for (const [gruppe, liste] of Object.entries(ZUTATEN)) for (const [id, e, name, g, kcal, such] of liste) ZUTAT[id] = { id, e, name, g, kcal, gruppe, such: (name + ' ' + such).toLowerCase() };

/* Tippt jemand „Carbonara“, schlägt die App gleich Teller-Emoji und Zutaten vor. Die erste passende Zeile gewinnt,
   darum steht Genaues vor Allgemeinem und Süßes vor Salzigem (Schokomousse mit Chili ist kein Eintopf). */
const ERKENNEN = [
  ['pizza|flammkuchen', '🍕', 'mehl tomate mozzarella oel basilikum'], ['tiramisu', '🍰', 'ei zucker obers kaffee keks schoko'], ['^(?!.*(lachs|fisch|forelle|leber)).*mousse', '🍫', 'schoko ei obers zucker'],
  ['schmarrn', '🥞', 'ei mehl milch butter zucker rosine zwetschke'], ['palatschinke|pancake|waffel|cr[eêé]pe', '🥞', 'ei mehl milch butter zucker marmelade'], ['brat(a|ä)pfel', '🍎', 'apfel nuss rosine zucker obers butter'],
  ['apfelstrudel', '🥧', 'blaetterteig apfel zucker rosine nuss'], ['(erdäpfel|gemüse|kraut|spinat|fleisch|schwammerl)strudel', '🥧', 'blaetterteig zwiebel ei kaese'], ['strudel', '🥧', 'blaetterteig ei zucker butter obers'],
  ['(^|[^rp])eis\\b|beereis\\b|eis(becher|cr[eè]me|kaffee|torte)|sorbet|parfait|semifreddo|gelato|affogato', '🍨', 'eis erdbeere obers'], ['milchreis|grie(ß|ss)(koch|brei)', '🍚', 'reis milch zucker butter'], ['(maroni|kastanien)reis', '🌰', 'maroni obers zucker kirsche'],
  ['panna ?cotta|pudding|br[uû]l[eé]e|cr[eè]me(?!n?supp|spinat| fra|schnitt)', '🍮', 'obers zucker heidelbeere erdbeere'], ['(obst|frucht)salat', '🍓', 'apfel banane erdbeere trauben zitrone'], ['schoko\\S*fondue', '🫕', 'schoko erdbeere banane obers'],
  ['lebkuchen|keks|cookie|kipferl', '🍪', 'mehl butter zucker nuss'], ['quiche|(zwiebel|fleisch)kuchen', '🥧', 'mehl ei obers zwiebel speck kaese'], ['apfelkuchen|apple ?pie', '🥧', 'mehl butter zucker apfel ei'],
  ['torte(?!l)|kuchen|cake|brownie|muffin|gugelhupf|biskuit|(creme|kardinal|topfen)schnitte', '🍰', 'mehl ei butter zucker schoko'], ['crumble|streusel', '🥧', 'mehl butter zucker apfel'], ['tarte|\\bpie\\b', '🥧', 'mehl butter ei zucker zitrone'],
  ['(marillen|zwetschken|topfen|erdbeer|nougat|germ|powidl)kn', '🥟', 'mehl butter ei broesel zucker'], ['salzburger nock', '🍮', 'ei zucker mehl butter milch'], ['krapfen|donut|churro|buchtel', '🍩', 'mehl milch butter zucker marmelade'],

  ['ramen|nudelsuppe|\\bpho\\b|udon', '🍜', 'nudel schwein ei pilz schnittlauch'], ['frittaten|grie(ß|ss)nock|leberkn', '🍲', 'rind karotte ei mehl schnittlauch'], ['kürbis.*supp|supp.*kürbis', '🎃', 'kuerbis zwiebel obers kern'],
  ['(tomaten|paradeis).*supp|gazpacho', '🍅', 'tomate zwiebel knoblauch basilikum brot'], ['maroni|kastanie', '🌰', 'maroni zwiebel obers brot'], ['chili sin|vegane[sr]? chili', '🍲', 'bohne mais tomate zwiebel paprika chili'], ['chili con|^chili', '🍲', 'rind bohne mais tomate zwiebel chili'],
  ['(erdäpfel|kartoffel)gulasch', '🍲', 'erdapfel zwiebel paprika wurst'], ['gulasch', '🍲', 'rind zwiebel paprika knoblauch brot'], ['supp|eintopf|minestrone', '🍲', 'zwiebel knoblauch karotte erdapfel paprika'],

  ['carbonara', '🍝', 'nudel speck ei parmesan salz'], ['bolognese|sugo|ragu|ragù', '🍝', 'nudel rind tomate zwiebel knoblauch parmesan'], ['lasagne', '🍝', 'nudel rind tomate kaese milch butter'], ['eiernock', '🍳', 'mehl ei butter schnittlauch salat'],
  ['kasnock|sp[äa]tzle|nockerl|nocken', '🧀', 'mehl ei kaese zwiebel butter schnittlauch'], ['pad thai|reisnudel|bratnudel|gebratene nudel', '🍜', 'nudel ei karotte zwiebel chili'], ['nudelsalat', '🥗', 'nudel tomate gurke oel'], ['fleckerl', '🍝', 'nudel zwiebel speck oel'],
  ['spaghetti|pasta|nudel|penne|linguine|tagliatelle|gnocchi|ravioli|tortell|rigatoni|makkaroni', '🍝', 'nudel tomate knoblauch oel parmesan basilikum'], ['risotto', '🍚', 'reis zwiebel parmesan butter wein'], ['paella', '🥘', 'reis garnele huhn paprika zitrone'], ['reisfleisch', '🍚', 'reis schwein paprika zwiebel'],
  ['burger', '🍔', 'rind brot kaese tomate salat zwiebel'], ['taco|burrito|quesadilla|enchilada|fajita|wrap', '🌮', 'tortilla rind avocado zwiebel mais chili zitrone'], ['guacamole', '🥑', 'avocado zitrone zwiebel tomate nachos'], ['nacho', '🧀', 'nachos kaese tomate chili avocado'],
  ['gyros|keba[bp]|döner|souvlaki|pita', '🥙', 'schwein zwiebel tomate gurke salat brot'], ['wurstsalat', '🥗', 'wurst zwiebel kaese oel'], ['wurst|würst|krainer|leberkäs|hot ?dog|frankfurter', '🌭', 'wurst brot'], ['curry', '🍛', 'reis huhn kokos zwiebel chili'], ['sushi|maki|poke', '🍣', 'reis fisch gurke avocado'], ['\\bwok', '🥘', 'reis huhn brokkoli karotte chili'],

  ['lachs|fisch|forelle|zander|saibling|dorsch|kabeljau|karpfen|calamari', '🐟', 'fisch zitrone butter erdapfel'], ['garnele|shrimp|scampi', '🍤', 'garnele knoblauch oel zitrone chili'], ['(hühner|hendl|puten)\\S*schnitzel|backhendl|backhuhn|nuggets', '🍗', 'huhn ei mehl broesel erdapfel salat'],
  ['schnitzel|cordon', '🥩', 'schwein ei mehl broesel erdapfel zitrone'], ['paprikah(e|u)', '🍗', 'huhn paprika zwiebel obers mehl'], ['hendl|huhn|hühn|hähn|chicken|pute|\\bente\\b|ganserl|\\bgans\\b', '🍗', 'huhn erdapfel zitrone butter knoblauch'],
  ['rostbraten|tafelspitz|rind|roastbeef|beef|ochs', '🥩', 'rind butter erdapfel zwiebel salz'], ['schwein|braten|ripperl|ribs|pulled|kotelett|stelze', '🍖', 'schwein erdapfel zwiebel knoblauch bier'], ['steak|filet|tatar|carpaccio', '🥩', 'rind butter erdapfel salz'], ['faschiert|laberl|laibchen|cevap|frikadelle', '🍖', 'rind schwein ei broesel zwiebel erdapfel'],

  ['caprese|mozzarella', '🍅', 'tomate mozzarella basilikum oel'], ['bruschetta|crostini', '🥖', 'baguette tomate knoblauch oel basilikum'], ['(erdäpfel|kartoffel)salat', '🥗', 'erdapfel zwiebel oel schnittlauch'], ['salat|bowl', '🥗', 'salat tomate gurke oel zitrone'], ['fondue|raclette', '🫕', 'kaese erdapfel brot wein'],
  ['gratin|auflauf', '🥘', 'erdapfel obers kaese knoblauch'], ['moussaka|ratatouille', '🥘', 'melanzani tomate paprika zwiebel oel'], ['puffer|rösti', '🥔', 'erdapfel zwiebel ei mehl oel'], ['pommes|wedges', '🍟', 'erdapfel oel salz'], ['schwammerl|pilz|champignon', '🍄', 'pilz zwiebel obers butter schnittlauch'],
  ['falafel|hummus', '🧆', 'knoblauch zitrone oel brot'], ['antipasti|jause|brettl', '🧀', 'kaese speck brot olive gurke'], ['gyoza|dumpling|wan ?tan', '🥟', 'mehl schwein knoblauch schnittlauch'], ['knödel|tascherl', '🥟', 'mehl ei butter broesel'], ['brot|toast|sandwich|panini|aufstrich', '🥪', 'brot butter kaese'],
  ['\\bei(er)?\\b|rührei|spiegelei|eierspeis|omelett|shakshuka|frittata', '🍳', 'ei tomate butter'], ['reis\\b', '🍚', 'reis ei karotte zwiebel'],
];
const TELLER_EMOJI = ['🍝', '🍕', '🍔', '🌮', '🥗', '🍲', '🍜', '🍛', '🍣', '🥘', '🫕', '🍳', '🥩', '🍖', '🍗', '🐟', '🍤', '🧀', '🍅', '🥑', '🎃', '🌰', '🥖', '🥪', '🥟', '🥧', '🍚', '🥞', '🧇', '🍎', '🍰', '🧁', '🍮', '🍨', '🍫', '🍩', '🍓', '🍽️'];

const SCHNELL = [['🛒', 'Einkaufen'], ['🥂', 'Angestoßen'], ['🔪', 'Los geht’s in der Küche'], ['🥣', 'Vorspeise'], ['🍽️', 'Hauptspeise'], ['🍮', 'Nachspeise'], ['🃏', 'Kartenrunde'], ['🎶', 'Musik lauter'], ['🧽', 'Abwasch'], ['👋', 'Schluss für heute']];

/* Erfunden, damit man in der Probe etwas sieht. Die Fotos sind echt, aber von anderen Leuten: siehe NACHWEIS ganz unten. */
const BEISPIELE = [
  { id: 'nr4', beispiel: true, datum: '2026-12-05', titel: 'Ramen im Advent', bei: 'a',
    v: { wer: 'a', name: 'Gyoza', emoji: '🥟', zutaten: ['mehl', 'schwein', 'knoblauch', 'schnittlauch', '+🫚 Ingwer'], foto: { id: 'b:gyoza', z: 1, x: 42, y: 50 }, notiz: 'Nächstes Mal gleich die doppelte Menge falten.' },
    h: { wer: 'b', name: 'Miso-Ramen', emoji: '🍜', zutaten: ['nudel', 'ei', 'pilz', 'zwiebel', 'chili', 'knoblauch', '+🍲 Miso'], foto: { id: 'b:ramen2', z: 1, x: 55, y: 50 }, notiz: 'Die Brühe braucht drei Stunden. Früher anfangen!' },
    n: { wer: 'c', name: 'Matcha-Eis', emoji: '🍨', zutaten: ['eis', 'obers', 'zucker', '+🍵 Matcha'], foto: { id: 'b:matcha', z: 1, x: 62, y: 50 }, notiz: '' },
    ablauf: [['17:20', '🛒', 'Einkaufen. Miso vergessen, noch einmal zurück.'], ['18:05', '🥟', 'Gyoza falten. Die ersten zehn schauen wild aus.'], ['19:10', '🥢', 'Gyoza am Tisch, fünf Minuten später sind sie weg.'], ['20:30', '🍜', 'Die Ramen kommen. Zehn Minuten sagt keiner was.'], ['21:45', '🍨', 'Matcha-Eis, giftgrün und sehr gut.'], ['22:15', '🃏', 'Kartenrunde.'], ['00:40', '🧽', 'Abwasch ausgelost.']],
    fotos: [{ id: 'b:lauch', text: 'Das Grüne für die Suppe', t: '17:55' }, { id: 'b:karten', text: 'Noch eine Runde', t: '22:31' }],
    spruch: { text: 'Kalorien zählen erst ab der zweiten Portion.', wer: 'c' }, musik: 'City Pop aus den Achtzigern', sieger: 'h' },
  { id: 'nr3', beispiel: true, datum: '2026-10-24', titel: 'Rotwein und Risotto', bei: 'c',
    v: { wer: 'b', name: 'Crostini mit Pesto', emoji: '🥖', zutaten: ['baguette', 'basilikum', 'parmesan', 'nuss', 'oel', 'speck'], foto: { id: 'b:crostini', z: 1, x: 78, y: 70 }, notiz: '' },
    h: { wer: 'c', name: 'Zitronen-Risotto', emoji: '🍚', zutaten: ['reis', 'zwiebel', 'zitrone', 'parmesan', 'butter', 'wein'], foto: { id: 'b:risotto', z: 1, x: 45, y: 88 }, notiz: 'Rühren, rühren, rühren. Und die Zitrone erst ganz am Schluss.' },
    n: { wer: 'a', name: 'Heidelbeer-Crumble', emoji: '🫐', zutaten: ['heidelbeere', 'mehl', 'butter', 'zucker', 'obers'], foto: { id: 'b:crumble', z: 1.1, x: 50, y: 78 }, notiz: 'Mehr Streusel.' },
    ablauf: [['17:30', '🧅', 'Zwiebel geschnitten, alle drei haben geweint.'], ['18:45', '🥖', 'Crostini im Stehen, gleich neben dem Herd.'], ['20:10', '🍚', 'Vierzig Minuten gerührt, zehn Minuten gegessen.'], ['21:30', '🫐', 'Crumble direkt aus dem Rohr.'], ['23:50', '👋', 'Schluss für heute.']],
    fotos: [{ id: 'b:glaeser', text: 'Für jeden eins', t: '18:12' }, { id: 'b:kerzen', text: 'Licht aus, Kerzen an', t: '20:58' }, { id: 'b:pfanne', text: 'Nix übrig', t: '22:20' }],
    spruch: { text: 'Ein Glas für den Topf, eins für den Koch.', wer: 'a' }, musik: 'Eine alte Jazzplatte, zweimal durch', sieger: 'n' },
  { id: 'nr2', beispiel: true, datum: '2026-09-05', titel: 'Taco-Samstag', bei: 'b',
    v: { wer: 'c', name: 'Guacamole mit Nachos', emoji: '🥑', zutaten: ['avocado', 'nachos', 'zwiebel', 'zitrone', 'chili'], foto: { id: 'b:guacamole', z: 1, x: 34, y: 50 }, notiz: '' },
    h: { wer: 'a', name: 'Rindfleisch-Tacos', emoji: '🌮', zutaten: ['tortilla', 'rind', 'avocado', 'tomate', 'zwiebel', 'zitrone', '+🌿 Koriander'], foto: { id: 'b:tacos', z: 1, x: 42, y: 50 }, notiz: 'Koriander extra hinstellen. Es gibt da zwei Meinungen.' },
    n: { wer: 'b', name: 'Schokomousse mit Chili', emoji: '🍫', zutaten: ['schoko', 'ei', 'obers', 'zucker', 'chili'], foto: null, notiz: '' },
    ablauf: [['18:20', '🥑', 'Sechs Avocados, vier davon reif.'], ['19:15', '🥣', 'Nachos leer, bevor die Tacos fertig sind.'], ['20:20', '🌮', 'Jeder baut selbst.'], ['21:40', '🍫', 'Mousse mit Chili. Einer hustet.']],
    fotos: [{ id: 'b:prost', text: 'Prost', t: '18:34' }], spruch: { text: '', wer: '' }, musik: 'Sommerplaylist', sieger: 'v' },
  { id: 'nr1', beispiel: true, datum: '2026-07-18', titel: 'Zwei Sessel, drei Leute', bei: 'a',
    v: { wer: 'a', name: 'Caprese', emoji: '🍅', zutaten: ['tomate', 'mozzarella', 'basilikum', 'oel', 'salz'], foto: { id: 'b:caprese', z: 1, x: 74, y: 50 }, notiz: '' },
    h: { wer: 'b', name: 'Spaghetti puttanesca', emoji: '🍝', zutaten: ['nudel', 'tomate', 'olive', 'knoblauch', 'chili', 'oel', '+🫙 Kapern'], foto: { id: 'b:spaghetti', z: 1, x: 45, y: 50 }, notiz: 'Nudelwasser aufheben!' },
    n: { wer: 'c', name: 'Erdbeeren mit Eis', emoji: '🍓', zutaten: ['erdbeere', 'eis', 'zucker', 'minze'], foto: { id: 'b:erdbeeren', z: 1.15, x: 36, y: 58 }, notiz: '' },
    ablauf: [['17:45', '🍅', 'Paradeiser geschnitten, die Hälfte gleich gegessen.'], ['19:00', '🪑', 'Balkon. Zwei Sessel, drei Leute, einer steht.'], ['20:15', '🍝', 'Spaghetti in der letzten Sonne.'], ['21:30', '🍓', 'Erdbeeren mit Eis, da ist es schon fast finster.']],
    fotos: [{ id: 'b:sessel', text: 'Der Balkon, bevor es losging', t: '18:51' }], spruch: { text: 'Das machen wir jetzt öfter.', wer: 'b' }, musik: '', sieger: 'h' },
];
const WUENSCHE_BEISPIEL = [{ id: 'w1', emoji: '🫕', text: 'Käsefondue im Jänner', beispiel: true }, { id: 'w2', emoji: '🍛', text: 'Thai-Curry, die Paste selbst gemacht', beispiel: true }, { id: 'w3', emoji: '🥘', text: 'Paella für drei', beispiel: true }];

/* Oben kurz als [Uhrzeit, Emoji, Text] geschrieben, gespeichert wird als Objekt: Datenbanken mögen keine Listen in Listen. */
for (const b of BEISPIELE) b.ablauf = b.ablauf.map(([z, e, t]) => ({ z, e, t }));

/* Wer die Beispielfotos gemacht hat: [Titel, Name, Adresse nach flickr.com/photos/]. Alle CC BY 2.0, so steht es im Bildverzeichnis Open Images.
   Für die Probe sind sie verkleinert und beschnitten, in der Anzeige leicht eingefärbt. */
const NACHWEIS = {
  gyoza: ['140717', 'Tamaki Sono', 'tamakisono/14739168382'],
  ramen2: ['Special Tesugama Ramen', 'Zanpei', 'quimix/2143363502'],
  matcha: ['IMG_6666.JPG', 'kimubert', 'treevillage/15807467281'],
  lauch: ['Chopped spring garlic', 'Lablascovegmenu', 'lablasco/8191185782'],
  karten: ['12/365', 'Kate Williams', 'kate_williams/3285218987'],
  crostini: ['Piquant and spicy Italian spread', 'pinotshop', '10040723@N05/3685833839'],
  risotto: ['30th December 2007', 'Shimelle Laine', 'shimelle/2156260874'],
  crumble: ['My little gardenhouse', 'Erik Borälv', 'barolo/20244249169'],
  glaeser: ['Happy New year 2010!!', 'Dhinakaran Gajavarathan', 'dhinakaran/4238528578'],
  kerzen: ['Candlelight Dining', 'Dennis Hamilton', 'orcmid/4064999190'],
  pfanne: ['Home-made Pancakes are all gone! yum yum!', 'IvanWalsh.com', 'ivanwalsh/3877361303'],
  guacamole: ['Calexico guacamole and chips, Greenpoint, Brooklyn', 'Rachel Kramer Bussel', 'rachelkramerbusseldotcom/5419898601'],
  tacos: ['Tacoholics shaved ribeye tacos.', 'Visit El Paso', 'visitelpaso/7119249987'],
  prost: ['Orange We Excited!', 'Eugene Kim', 'eekim/17584975032'],
  caprese: ['Salad', 'Taz', 'sporkist/3828135161'],
  spaghetti: ['Pasta Putanesca', 'Sharon Mollerus', 'clairity/699029641'],
  erdbeeren: ['Glace aux fruits rouges', 'Frédérique Voisin-Demery', 'vialbost/4679875158'],
  sessel: ['balcony', 'Derek Lee', 'derek-john-lee/6831531250'],
};
