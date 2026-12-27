/* Alles, was keine Logik ist: Namen, Leute, Looks, Zutaten und die erfundenen Beispiel-Abende. */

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

/* Drei ganz verschiedene Looks zum Vergleichen. Aussehen in stil.css, ausgesucht wird mit dem Knopf oben. */
const LOOKS = { kino: ['Album', 'Schwarze Seiten, weißer Stift, eure Fotos mit Rand und Ecken.'], hell: ['Heft', 'Liniertes Papier, Kugelschreiber und ein gelber Klebezettel.'], retro: ['Retro', 'Wie aus den Siebzigern. Jeder Abend hat seine eigene Farbe.'] };

/* Handschriften zum Aussuchen, die Schriften dazu stehen in stil.css. Ohne Auswahl bekommen die drei der Reihe nach 0, 1 und 2. */
const HAENDE = 5;
/* Falls einem beim Schreiben nichts einfällt. */
const ANSTOSS = ['Bester Moment:', 'Fast schiefgegangen:', 'Am lautesten gelacht:', 'Merken für später:'];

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

/* Mit dem Finger gekritzelt: d ist der Weg des Stifts, w und h die Größe. So speichert es auch das Schreibfeld. */
const KRITZEL = {
  torte: { w: 144, h: 111, d: 'M6 60Q14 56 18 53Q23 50 28 48Q33 45 39 42Q45 39 51 37Q57 34 62 32Q68 30 74 29Q81 27 87 25Q93 24 99 23Q106 22 110 22Q114 22 118 23Q122 24 124 26Q127 27 129 29Q131 31 132 33Q134 35 135 37L137 38M7 60Q14 61 20 62Q26 63 32 64Q39 65 46 65Q53 65 60 65Q66 65 74 63Q81 61 89 58Q97 54 105 51Q113 48 120 45Q127 42 132 40L137 38M7 60Q6 63 7 65Q7 68 7 70Q7 73 7 75Q7 77 7 80Q8 82 8 84Q8 86 8 88Q9 90 9 91Q9 93 9 94Q10 96 10 97L10 98M10 99Q18 99 24 100Q30 101 36 102Q43 103 50 104Q57 105 64 105Q70 104 77 102Q84 101 92 98Q99 95 107 92Q114 90 121 87Q127 84 131 82L136 80M136 38Q137 41 137 43Q138 45 137 48Q137 50 137 53Q137 55 138 57Q138 60 137 62Q137 65 137 67Q137 70 136 71Q136 73 136 75Q136 77 136 79L136 80M9 78Q13 79 15 80Q18 81 22 82Q25 83 29 84Q32 85 35 86Q39 86 41 86Q44 86 47 86Q51 86 54 86Q58 85 61 85Q64 85 67 84Q70 84 74 83Q78 83 81 83Q85 82 88 81Q91 80 95 79Q98 78 102 77Q105 76 108 75Q112 73 116 71Q119 69 123 67Q126 65 129 63Q132 61 134 60L137 59M78 30Q77 29 76 27Q75 25 74 23Q73 22 72 20Q71 18 70 17Q70 16 71 14Q72 13 73 12Q74 11 75 10Q76 9 78 8Q80 6 81 6Q83 6 84 6Q85 7 87 7Q88 8 89 9Q91 10 92 11Q94 12 94 13Q95 14 95 15Q94 17 94 18Q94 19 93 21Q93 23 92 24Q91 25 91 26L91 27M83 9Q82 10 82 10Q82 11 82 12Q82 13 81 13Q80 14 80 15Q80 16 81 17Q82 18 82 19Q82 20 83 21Q84 21 84 22Q85 23 85 23L86 24' },
  steak: { w: 188, h: 83, d: 'M6 44Q6 38 7 35Q7 32 8 29Q9 26 10 23Q12 20 14 18Q16 16 19 14Q22 12 25 11Q29 10 33 9Q37 8 42 7Q47 7 50 6Q54 6 58 6Q62 7 66 8Q70 8 74 9Q78 10 82 11Q86 13 89 14Q92 16 94 18Q97 20 99 22Q102 25 104 28Q105 31 106 34Q107 36 107 39Q108 42 108 45Q108 48 107 51Q106 54 104 57Q102 60 100 63Q98 65 96 68Q94 70 91 71Q88 73 85 74Q82 74 77 75Q73 75 70 76Q66 77 63 77Q60 76 58 76Q55 75 53 74Q50 72 49 71Q47 70 44 69Q42 67 40 66Q39 66 36 66Q34 67 31 67Q28 68 26 69Q24 70 22 71Q19 71 17 71Q16 70 15 68Q13 67 12 64Q10 62 9 59Q8 56 7 53Q7 50 7 48L8 47M38 30Q39 28 40 27Q40 27 42 26Q43 25 44 25Q46 25 47 24Q48 24 50 24Q51 25 52 25Q54 25 55 25Q56 26 57 26Q58 26 59 27Q60 28 60 29Q61 30 61 31Q61 33 61 34Q60 36 60 37Q59 38 59 39Q58 40 57 41Q57 41 55 42Q54 44 52 44Q51 44 50 44Q49 44 47 44Q46 44 45 43Q44 42 43 41Q42 40 41 38Q40 36 39 34Q39 32 39 32L40 33M72 32Q73 33 75 34Q77 36 78 37Q80 38 81 39Q83 40 83 41Q84 42 84 43Q84 44 84 46Q84 47 84 49Q83 50 83 51Q82 52 82 53L82 54M62 54Q63 55 65 55Q66 56 67 57Q68 57 70 58Q71 59 72 60L72 60M109 42Q112 42 116 40Q119 39 123 39Q126 38 131 38Q135 37 139 37Q143 36 146 35Q150 35 155 34Q160 34 164 34Q168 34 173 33Q177 32 180 32L182 32M105 32Q106 31 107 31Q109 30 110 30Q112 29 113 29Q115 28 116 28Q118 28 119 29Q121 29 122 30Q123 30 124 31Q125 32 126 33Q127 34 127 35Q128 36 128 37Q128 38 128 39Q128 40 127 41Q127 42 126 43Q126 45 125 45Q124 46 123 47Q122 48 121 49Q119 49 118 50Q116 51 115 52Q114 53 113 53L112 54' },
  socke: { w: 135, h: 99, d: 'M30 8Q34 8 38 8Q41 8 45 7Q49 7 52 7Q56 6 58 6L60 6M29 8Q31 12 31 15Q31 17 31 21Q32 24 32 27Q32 30 32 33Q32 36 32 38Q32 41 32 42Q32 44 32 46Q32 48 32 49Q31 50 31 52Q30 54 29 56Q27 58 26 59Q25 60 23 61Q20 63 19 64Q17 65 16 67Q14 69 13 70Q11 71 10 72Q9 73 9 74Q8 75 7 77Q7 78 6 79Q6 80 6 82Q7 83 8 84Q9 85 9 87Q10 88 12 89Q14 91 15 92Q16 93 17 92Q19 92 21 92Q22 93 25 92Q27 92 28 91Q30 90 32 89Q34 88 36 87Q38 86 40 84Q42 83 44 82Q46 81 47 79Q49 77 50 76Q52 74 54 73Q55 71 56 70Q58 69 59 67Q60 66 61 64Q62 62 63 60Q63 59 64 56Q65 54 65 51Q65 48 64 46Q63 43 63 41Q63 38 62 35Q62 32 62 30Q61 27 61 24Q61 21 61 18Q61 15 60 13Q60 10 60 8L60 6M31 18Q36 18 39 18Q41 18 45 17Q49 17 52 16Q55 16 58 16L60 16M46 62Q47 63 49 63Q50 64 51 65Q52 66 53 67Q54 67 55 68L56 68M86 26Q87 28 88 29Q88 29 89 31Q90 32 91 33Q91 33 92 35Q92 36 91 37Q91 39 91 40Q90 40 89 41Q89 42 88 43Q87 44 86 45Q86 46 86 47Q86 48 87 49Q87 50 89 52Q90 53 90 54Q90 54 91 55L92 56M104 26Q105 28 106 29Q106 30 107 30Q108 31 109 33Q109 34 109 35Q110 36 110 37Q109 38 109 39Q108 41 107 41Q106 42 105 43Q104 44 104 45Q104 47 104 47Q104 48 105 49Q106 50 107 52Q108 53 108 54Q109 55 109 56L110 56M122 26Q123 27 124 28Q125 30 125 31Q126 32 127 33Q128 34 128 35Q129 36 128 37Q127 38 127 39Q126 40 125 41Q124 43 124 43Q123 44 122 45Q122 46 122 48Q122 49 123 50Q124 51 125 52Q126 52 126 54Q127 55 128 55L128 56' },
  schuessel: { w: 180, h: 118, d: 'M6 54Q12 55 16 56Q21 57 26 57Q31 58 36 59Q42 59 47 59Q52 60 57 60Q62 61 67 60Q73 60 77 60Q82 60 87 60Q93 60 98 59Q103 59 107 58Q112 58 117 57Q121 56 126 55Q131 55 135 54Q139 54 141 54L144 53M6 54Q7 58 7 61Q8 64 8 67Q9 70 10 73Q11 77 12 79Q14 82 16 84Q18 87 21 89Q23 90 26 92Q28 94 31 96Q34 97 37 99Q40 100 43 101Q47 101 50 102Q53 103 58 104Q62 104 65 104Q69 104 73 104Q76 104 80 104Q84 104 87 103Q91 103 94 102Q98 102 102 101Q106 100 109 99Q112 98 115 97Q117 95 120 94Q123 92 126 90Q128 88 130 86Q132 85 134 83Q137 80 138 77Q139 74 140 71Q141 68 142 65Q142 62 143 59Q143 57 144 55L144 53M48 104Q47 105 47 106Q46 107 46 108Q46 109 46 109Q46 110 48 111Q50 111 54 111Q58 111 63 112Q69 112 75 112Q81 112 87 111Q93 111 96 111Q100 110 102 109Q103 108 104 108Q104 107 104 106Q104 105 103 104Q103 103 102 102L102 102M44 40Q43 39 42 38Q41 37 40 36Q39 34 39 33Q38 32 38 31Q38 30 38 29Q39 28 40 27Q42 26 43 25Q45 25 46 23Q47 22 47 21Q48 20 48 19Q48 17 47 16Q46 15 46 13Q45 12 44 11Q43 10 43 9L42 8M72 40Q71 39 70 38Q70 37 69 36Q68 35 67 33Q66 32 66 31Q66 30 67 29Q68 28 69 27Q70 26 71 25Q72 24 74 23Q75 22 76 21Q76 20 76 19Q75 17 75 16Q74 14 74 13Q73 11 72 10Q72 8 71 7L70 6M100 40Q99 39 98 37Q97 36 97 36Q96 35 95 33Q94 32 94 31Q94 30 95 29Q95 29 96 27Q97 26 99 25Q100 24 101 23Q103 22 103 21Q104 20 104 19Q104 18 103 16Q103 15 102 14Q101 12 100 12Q99 11 98 10L98 9M110 55Q115 51 118 48Q121 46 124 43Q128 40 131 37Q135 33 139 30Q143 27 145 26Q148 24 151 22Q154 20 157 17Q160 15 162 13Q164 12 166 11L168 10M119 56Q122 52 125 50Q129 47 132 45Q136 43 140 40Q144 37 147 35Q151 32 153 30Q156 28 159 26Q161 24 164 23Q166 21 169 19Q171 18 173 17L174 16' },
  rolle: { w: 133, h: 76, d: 'M9 44Q16 39 20 37Q24 34 28 31Q32 29 37 26Q42 24 47 22Q52 20 57 18Q63 16 68 14Q74 12 79 11Q84 10 90 8Q96 7 100 6Q104 6 107 6Q111 7 113 7Q116 8 118 10Q120 12 122 13Q124 14 125 16Q125 18 126 20Q127 21 127 23Q127 25 127 28Q127 30 126 32Q124 34 122 36Q120 38 117 40Q113 42 109 44Q105 45 100 47Q95 50 90 51Q86 52 81 54Q76 56 71 57Q67 59 62 61Q58 63 53 64Q48 66 44 67Q39 69 36 70Q32 70 29 70Q26 70 23 69Q21 68 18 68Q16 67 14 65Q13 64 12 63Q10 62 9 61Q8 59 7 57Q6 55 6 54Q6 52 7 50Q7 48 10 47L12 46M36 32Q38 34 39 35Q40 37 41 38Q41 40 43 41Q44 42 45 44Q46 46 47 48Q47 49 48 51Q48 53 49 55Q49 56 49 58Q49 59 49 61L50 62M70 18Q72 20 73 22Q73 23 74 25Q75 27 77 28Q78 30 79 32Q80 34 81 35Q82 37 82 39Q83 41 83 43Q83 44 84 46Q84 48 84 49L84 50M104 8Q103 10 102 12Q102 13 100 15Q99 16 99 18Q98 20 98 21Q98 22 99 23Q99 24 100 25Q101 27 103 28Q104 29 106 30Q107 31 109 32Q110 32 111 32Q113 31 114 30Q116 30 117 29Q119 28 120 27Q122 26 123 25L124 24' },
  avocado: { w: 87, h: 108, d: 'M42 6Q47 7 49 8Q52 9 55 10Q57 12 60 13Q62 15 64 18Q66 20 68 22Q70 25 72 28Q73 31 75 35Q77 38 77 41Q78 45 79 48Q80 52 80 56Q81 59 81 63Q81 66 80 70Q79 74 78 77Q77 80 76 83Q74 86 72 88Q69 91 66 93Q63 95 61 97Q58 99 54 100Q50 101 47 102Q44 102 41 102Q37 101 34 100Q31 100 28 98Q25 96 22 94Q19 93 17 90Q14 88 12 85Q10 83 9 79Q8 75 7 72Q6 69 6 65Q6 61 6 58Q6 54 7 50Q7 46 8 43Q10 40 11 36Q12 32 15 29Q17 25 19 23Q21 20 22 18Q24 16 26 14Q28 12 31 10Q33 8 35 7Q38 7 41 7L44 8M42 18Q46 19 47 20Q48 21 50 22Q52 23 54 25Q56 27 57 28Q58 29 59 32Q61 34 62 36Q64 39 65 41Q66 44 67 46Q67 49 68 51Q69 54 68 56Q68 59 68 62Q67 65 67 68Q67 71 65 73Q64 76 63 78Q62 80 61 82Q59 84 57 85Q55 85 53 87Q51 88 49 89Q47 90 45 90Q44 90 41 90Q39 90 37 89Q34 88 32 87Q31 86 29 84Q27 83 26 81Q25 80 23 78Q22 75 21 73Q20 71 19 68Q18 65 18 62Q18 59 18 57Q18 54 18 51Q18 48 20 46Q21 44 22 41Q23 38 24 36Q26 33 27 31Q28 29 29 28Q31 27 32 25Q33 23 34 21Q36 20 38 20Q39 19 42 20L44 20M43 47Q45 48 47 49Q48 50 50 51Q51 51 53 52Q55 53 56 54Q57 55 57 57Q57 58 57 60Q57 62 57 64Q57 65 57 67Q57 69 56 70Q55 72 54 73Q54 74 52 75Q50 76 49 77Q48 77 47 77Q45 78 43 78Q42 78 41 78Q39 77 38 77Q36 76 35 75Q34 75 32 74Q31 73 30 71Q30 70 29 68Q29 67 29 65Q29 64 29 62Q30 60 30 59Q30 57 31 56Q32 55 32 54Q32 53 34 52Q36 51 37 50Q37 49 39 48Q40 48 43 49L45 50' },
  gabel: { w: 134, h: 108, d: 'M8 74Q13 71 17 68Q20 66 25 64Q30 62 35 60Q39 59 44 57Q49 56 53 54Q58 53 63 53Q67 52 73 51Q78 50 83 50Q88 50 92 50Q96 50 100 51Q104 52 107 52Q110 53 113 54Q116 56 118 57Q121 59 123 61Q125 63 126 64Q127 66 127 69Q128 71 127 73Q126 76 126 77Q125 79 124 82Q123 84 120 86Q118 87 115 89Q111 91 107 92Q103 94 99 95Q95 96 90 97Q86 98 82 99Q77 100 72 100Q67 101 61 101Q56 102 52 102Q47 102 42 102Q38 101 35 102Q32 102 28 101Q25 100 23 99Q20 98 18 97Q15 96 14 95Q12 94 10 93Q9 91 8 89Q6 86 6 84Q6 83 6 81Q6 78 8 77L10 77M37 62Q38 64 39 65Q40 67 41 69Q43 71 44 73Q45 74 46 76Q47 78 47 80Q46 82 47 85Q47 88 46 90Q45 93 45 95Q45 97 44 98L44 100M80 54Q81 48 82 45Q84 41 85 36Q85 31 86 27Q88 23 88 21L88 18M76 18Q76 17 77 15Q77 13 78 12Q78 11 78 9Q78 8 78 7L78 6M88 19Q88 17 88 15Q88 14 89 13Q89 11 89 10Q90 8 89 7L89 6M99 20Q100 18 100 17Q100 16 100 14Q100 13 101 11Q101 9 101 9L101 8M77 18Q78 19 79 20Q80 21 82 21Q83 22 84 23Q86 23 87 24Q88 24 90 24Q91 24 92 23Q93 23 94 22Q95 21 97 21Q98 20 99 20L99 20' },
  sessel: { w: 119, h: 120, d: 'M9 8Q9 16 8 21Q8 27 8 33Q7 40 7 46Q7 52 7 56L7 60M49 6Q49 14 49 20Q49 25 50 32Q50 38 50 44Q50 50 50 54L51 58M9 16Q15 16 19 16Q23 15 28 15Q33 14 38 14Q42 14 46 14L49 14M7 31Q14 31 19 31Q23 31 28 31Q33 31 38 31Q43 31 47 31L50 31M6 60Q12 58 17 58Q21 58 26 57Q31 57 37 57Q43 57 47 57Q51 57 54 59Q57 60 61 61Q64 61 66 63Q68 65 70 67Q72 68 71 69Q71 70 68 71Q65 72 61 72Q56 73 50 73Q45 73 39 74Q33 74 29 74Q25 74 22 73Q19 72 15 70Q12 69 10 67Q8 65 7 63Q6 62 7 62L9 62M8 62Q8 68 8 73Q8 78 8 83Q8 88 7 93Q7 98 7 101L7 104M25 73Q25 80 25 84Q24 88 24 94Q25 99 25 103Q25 107 25 111L25 114M70 70Q70 76 70 80Q70 85 70 90Q71 95 71 100Q71 104 71 107L72 110M51 62Q51 68 51 71Q51 75 51 80Q51 84 52 88Q52 92 52 95L52 98M91 92Q91 90 91 88Q91 87 92 85Q92 83 93 81Q93 80 94 79Q95 78 96 77Q97 76 99 76Q101 77 103 77Q105 77 106 77Q108 77 109 78Q111 78 111 79Q112 80 113 81Q113 82 113 83Q113 85 113 86Q113 88 113 89Q113 90 112 91Q111 92 110 93Q109 94 108 95Q107 96 105 96Q104 97 103 97L103 98M103 108Q103 108 103 108Q103 108 103 108Q103 109 103 109Q104 108 104 109L104 109' },
  fisch: { w: 147, h: 70, d: 'M6 35Q10 32 12 29Q14 27 17 24Q19 21 22 19Q25 16 29 15Q33 13 37 12Q40 10 45 9Q49 8 53 7Q57 6 62 6Q66 6 70 6Q74 7 78 8Q82 9 86 12Q90 14 93 16Q97 19 101 22Q104 24 107 27Q110 29 113 31Q117 33 120 36Q124 39 127 40Q129 42 132 44Q135 46 137 48L139 49M7 35Q10 39 12 41Q13 43 16 46Q18 49 21 51Q24 53 28 55Q31 56 34 58Q38 60 42 61Q47 62 51 63Q56 63 60 64Q64 64 69 63Q73 62 76 62Q80 61 84 58Q87 56 91 54Q95 51 98 49Q101 46 105 44Q109 41 112 38Q116 35 119 32Q123 30 127 27Q131 24 134 21Q136 18 139 17L141 15M140 15Q139 18 138 19Q138 21 136 23Q135 25 134 27Q134 29 133 31Q132 33 133 35Q133 37 134 39Q134 41 135 42Q136 43 137 45Q137 47 138 48L139 49M27 31Q27 31 27 31Q27 31 28 32Q28 32 28 32Q28 31 28 32L29 32M48 17Q50 20 51 21Q52 22 54 24Q55 26 55 29Q55 31 56 33Q57 35 56 37Q56 39 55 41Q54 42 53 45Q52 47 51 49Q50 50 49 52L49 53M71 27Q73 28 74 29Q75 29 76 30Q77 31 79 32Q80 33 80 34Q80 35 80 36Q80 37 79 38Q78 38 77 39Q75 40 74 41Q73 42 72 42L71 43' },
  eis: { w: 90, h: 117, d: 'M15 47Q18 58 21 66Q23 75 26 84Q29 92 32 99Q35 105 38 108Q41 111 43 108Q46 105 50 98Q53 92 56 82Q60 73 62 64Q64 56 66 51L68 45M8 47Q13 48 16 49Q19 50 23 50Q26 51 30 52Q33 53 37 53Q40 53 44 53Q48 53 52 52Q55 50 59 49Q63 48 67 47Q70 46 72 46L74 45M13 45Q11 42 10 40Q9 37 9 35Q8 32 7 30Q6 28 6 25Q6 23 8 21Q9 19 11 17Q13 15 15 14Q17 12 20 10Q22 9 24 8Q26 7 28 7Q30 6 33 6Q35 7 37 7Q39 7 40 8Q42 9 45 9Q47 10 49 10Q51 10 53 11Q55 11 57 12Q59 13 61 14Q63 15 65 16Q67 18 68 19Q69 20 70 22Q71 23 71 25Q71 26 71 28Q72 30 72 32Q72 33 72 35Q73 36 72 37Q71 38 70 40Q70 41 70 42Q69 43 69 44L68 45M22 64Q27 65 31 66Q35 68 39 69Q43 70 46 72Q49 73 52 74L54 75M58 66Q54 67 51 69Q48 72 45 74Q41 77 38 78Q34 80 32 82L30 83M78 57Q77 58 77 59Q77 60 76 62Q75 65 75 65Q75 66 74 68Q74 69 75 70Q75 71 76 71Q76 72 77 72Q78 73 78 73Q79 74 80 74Q80 74 81 73Q81 72 82 71Q82 70 82 70Q83 69 83 68Q84 67 84 66Q84 65 83 64Q83 63 82 62Q82 61 81 60Q81 59 80 58Q79 57 80 59L80 60' },
};

/* Erfunden, damit man in der Probe etwas sieht. Die Fotos sind echt, aber von anderen Leuten: siehe NACHWEIS ganz unten. */
const BEISPIELE = [
  { id: 'nr4', beispiel: true, datum: '2026-12-05', titel: 'Steak im Advent', bei: 'a',
    v: { wer: 'a', name: 'Karottensuppe mit Orange', emoji: '🥣', zutaten: ['karotte', 'orange', 'zwiebel', 'obers', 'butter', '+🫚 Ingwer'], foto: { id: 'b:suppe', z: 1, x: 38, y: 50 }, notiz: 'Nächstes Mal doppelt so viel Ingwer.' },
    h: { wer: 'b', name: 'Steak mit Pfeffersauce', emoji: '🥩', zutaten: ['rind', 'erdapfel', 'tomate', 'obers', 'butter', '+🫙 Pfeffer'], foto: { id: 'b:steak', z: 1, x: 64, y: 55 }, notiz: 'Pfanne richtig heiß werden lassen. Dann noch zwei Minuten länger.' },
    n: { wer: 'c', name: 'Mokkatorte', emoji: '🍰', zutaten: ['schoko', 'kaffee', 'ei', 'mehl', 'zucker', 'butter'], foto: { id: 'b:torte', z: 1, x: 50, y: 48 }, notiz: '' },
    ablauf: [['17:20', '🛒', 'Einkaufen. Pfeffer vergessen, noch einmal zurück.'], ['18:05', '🥕', 'Zehn Karotten geschält, eine Orange ausgepresst.'], ['19:10', '🥣', 'Suppe am Tisch, fünf Minuten später ist sie weg.'], ['20:30', '🥩', 'Das Steak kommt. Zehn Minuten sagt keiner was.'], ['21:45', '🍰', 'Mokkatorte, zwei Stück pro Nase.'], ['22:50', '🃏', 'Kartenrunde.'], ['00:40', '🧽', 'Abwasch ausgelost.']],
    fotos: [{ id: 'b:ofen', text: 'Blick ins Rohr', t: '18:40' }, { id: 'b:teelichter', text: 'Licht aus, Kerzen an', t: '19:02' }, { id: 'b:espresso', text: 'Einer geht noch', t: '22:31' }],
    spruch: { text: 'Kalorien zählen erst ab der zweiten Portion.', wer: 'c' }, musik: 'Eine alte Jazzplatte, zweimal durch', sieger: 'h',
    saetze: { b: { text: 'Zum ersten Mal Steak gemacht. Zehn Minuten hat keiner was gesagt, da hab ich schon geglaubt, es ist nichts. War dann aber doch was.', strich: KRITZEL.steak },
      c: { text: 'Die Torte war am Vortag fertig, also war ich den ganzen Abend Gast. Kann ich empfehlen. Beim Abwasch hat es mich dann doch erwischt.', strich: KRITZEL.torte } } },
  { id: 'nr3', beispiel: true, datum: '2026-10-24', titel: 'Pho bei Regen', bei: 'c',
    v: { wer: 'b', name: 'Frühlingsrollen mit Kokosdip', emoji: '🥟', zutaten: ['mehl', 'karotte', 'banane', 'kokos', 'oel'], foto: { id: 'b:rollen', z: 1, x: 48, y: 40 }, notiz: '' },
    h: { wer: 'c', name: 'Pho mit Hendl', emoji: '🍜', zutaten: ['huhn', 'zwiebel', 'zitrone', 'chili', 'basilikum', '+🍜 Reisnudeln', '+🌿 Koriander'], foto: { id: 'b:pho', z: 1, x: 44, y: 60 }, notiz: 'Die Suppe braucht drei Stunden. Früher anfangen!' },
    n: { wer: 'a', name: 'Crème brûlée', emoji: '🍮', zutaten: ['obers', 'ei', 'zucker', 'erdbeere', '+🌼 Vanille'], foto: { id: 'b:brulee', z: 1, x: 50, y: 40 }, notiz: 'Gas für den Brenner kaufen.' },
    ablauf: [['17:30', '🌧️', 'Alle drei kommen nass an.'], ['18:15', '🥟', 'Rollen wickeln. Die ersten zehn schauen wild aus.'], ['19:20', '🥥', 'Kokosdip leer, Rollen noch da.'], ['20:10', '🍜', 'Pho. Alle Brillen laufen an.'], ['21:30', '🍮', 'Crème brûlée, ein bisschen zu lang unterm Grill.'], ['23:50', '👋', 'Schluss für heute.']],
    fotos: [{ id: 'b:tee', text: 'Zum Aufwärmen', t: '17:52' }, { id: 'b:pfanne', text: 'Da dampft es', t: '18:58' }],
    spruch: { text: 'Schlürfen ist ein Kompliment.', wer: 'a' }, musik: 'City Pop aus den Achtzigern', sieger: 'n',
    saetze: { a: { text: 'Bis Mitternacht sind meine Socken auf der Heizung gehangen. Die Crème brûlée war mehr brûlée als Crème. Gegessen haben wir sie trotzdem.', strich: KRITZEL.socke },
      b: { text: 'Die ersten zehn Rollen zeigen wir niemandem. Ab der elften hab ich es können, und dann war der Dip aus.', strich: KRITZEL.rolle },
      c: { text: 'Drei Stunden Suppe gekocht, zwölf Minuten gegessen. Würd ich sofort wieder machen.', strich: KRITZEL.schuessel } } },
  { id: 'nr2', beispiel: true, datum: '2026-09-05', titel: 'Burrito-Samstag', bei: 'b',
    v: { wer: 'c', name: 'Guacamole mit Nachos', emoji: '🥑', zutaten: ['avocado', 'nachos', 'zwiebel', 'zitrone', 'chili'], foto: null, notiz: '' },
    h: { wer: 'a', name: 'Burritos', emoji: '🌯', zutaten: ['tortilla', 'huhn', 'bohne', 'mais', 'kaese', 'tomate', 'chili'], foto: { id: 'b:burrito', z: 1, x: 62, y: 52 }, notiz: 'Weniger hineintun. Dann geht er auch zu.' },
    n: { wer: 'b', name: 'Erdbeertarte', emoji: '🍓', zutaten: ['erdbeere', 'mehl', 'butter', 'zucker', 'obers'], foto: { id: 'b:tarte', z: 1, x: 50, y: 50 }, notiz: '' },
    ablauf: [['18:20', '🥑', 'Sechs Avocados, vier davon reif.'], ['19:15', '🥣', 'Nachos leer, bevor die Burritos fertig sind.'], ['20:20', '🌯', 'Jeder wickelt selbst. Einer isst mit Gabel.'], ['21:40', '🍓', 'Erdbeertarte, noch lauwarm.']],
    fotos: [{ id: 'b:prost', text: 'Prost', t: '18:34' }], spruch: { text: '', wer: '' }, musik: 'Sommerplaylist', sieger: 'v',
    saetze: { a: { text: 'Einer hat seinen Burrito mit der Gabel gegessen. Ich sag nicht, wer. Er weiß es.', strich: KRITZEL.gabel },
      c: { text: 'Sechs Avocados gekauft, vier waren reif. Das ist eine gute Quote.', strich: KRITZEL.avocado } } },
  { id: 'nr1', beispiel: true, datum: '2026-07-18', titel: 'Sushi am Balkon', bei: 'a',
    v: { wer: 'a', name: 'Wan Tan mit Spinat', emoji: '🥟', zutaten: ['mehl', 'schwein', 'knoblauch', 'schnittlauch', '+🥬 Spinat'], foto: { id: 'b:wantan', z: 1, x: 55, y: 50 }, notiz: '' },
    h: { wer: 'b', name: 'Sushi', emoji: '🍣', zutaten: ['reis', 'fisch', 'gurke', 'avocado', '+🌿 Nori'], foto: { id: 'b:sushi', z: 1, x: 48, y: 55 }, notiz: 'Der Reis muss kalt sein. Wirklich kalt.' },
    n: { wer: 'c', name: 'Himbeereis', emoji: '🍨', zutaten: ['eis', 'zucker', 'minze', 'keks', '+🍇 Himbeeren'], foto: { id: 'b:eis', z: 1, x: 48, y: 40 }, notiz: '' },
    ablauf: [['17:45', '🍚', 'Reis gekocht und mit der Zeitung gekühlt.'], ['19:00', '🪑', 'Balkon. Zwei Sessel, drei Leute, einer steht.'], ['20:15', '🍣', 'Sushi in der letzten Sonne.'], ['21:30', '🍨', 'Eis, bevor es schmilzt.']],
    fotos: [{ id: 'b:grapefruit', text: 'Der Erste des Abends', t: '18:51' }], spruch: { text: 'Das machen wir jetzt öfter.', wer: 'b' }, musik: '', sieger: 'h',
    saetze: { a: { text: 'Erster Abend: zwei Sessel, drei Leute. Bis zum nächsten Mal kauf ich einen Sessel.', strich: KRITZEL.sessel },
      b: { text: 'Den Reis haben wir mit der Zeitung kalt gewedelt. Funktioniert wirklich.', strich: KRITZEL.fisch },
      c: { text: 'Das Eis hat es genau bis auf den Balkon geschafft. Dann war es eine Suppe. Auch gut.', strich: KRITZEL.eis } } },
];
const WUENSCHE_BEISPIEL = [{ id: 'w1', emoji: '🫕', text: 'Käsefondue im Jänner', beispiel: true }, { id: 'w2', emoji: '🍛', text: 'Thai-Curry, die Paste selbst gemacht', beispiel: true }, { id: 'w3', emoji: '🥘', text: 'Paella für drei', beispiel: true }];

/* Oben kurz als [Uhrzeit, Emoji, Text] geschrieben, gespeichert wird als Objekt: Datenbanken mögen keine Listen in Listen. */
for (const b of BEISPIELE) b.ablauf = b.ablauf.map(([z, e, t]) => ({ z, e, t }));

/* Wer die Beispielfotos gemacht hat: [Titel, Name, Adresse nach flickr.com/photos/]. Alle CC BY 2.0, so steht es im Bildverzeichnis Open Images.
   Für die Probe sind sie verkleinert und in der Anzeige beschnitten. */
const NACHWEIS = {
  steak: ['Milestone - Top Sirloin with Peppercorn Sauce', 'Calgary Reviews', 'calgaryreviews/5853156226'],
  suppe: ['carrot & orange soup', 'Kai Chan Vong', 'kaichanvong/4695908494'],
  torte: ['Mocha cake', 'helen', 'afeitar/7400308394'],
  ofen: ['Rancho Santa Elena 2014_0206', 'Hernán García Crespo', 'subzonica/14543941721'],
  teelichter: ['Candles', 'Jennifer Morrow', 'donotlick/4228878777'],
  espresso: ['Macchiato', 'Neil Conway', 'neilconway/3762933980'],
  pho: ['鶏肉のフォー Pho Ga', 'ume-y', 'ume-y/9477774765'],
  rollen: ['Springrolls with banana and coconut cream', 'Curious Minds', '131490723@N03/17896676565'],
  brulee: ['16-20150307_201814', 'Lindsay Attaway', 'lindsayloveshermac/16581736318'],
  tee: ['緑茶', 'Hajime Nagahata', 'yakinik/4511827640'],
  pfanne: ['ジンギスカン Dschinghis Khan', 'ume-y', 'ume-y/5966834935'],
  burrito: ['Breakfast burrito', 'Barry Pousman', 'castle_life/6525355619'],
  tarte: ['Tart', 'Richard Moross', 'richardmoross/7825805636'],
  prost: ['Orange We Excited!', 'Eugene Kim', 'eekim/17584975032'],
  sushi: ["Marra's Way Sushi - Three SIster", 'Calgary Reviews', 'calgaryreviews/6143911783'],
  wantan: ['Spinach-and-Pork Wontons', 'thebittenword.com', 'galant/3295511446'],
  eis: ['IMG_0908', 'Charlie Nguyen', 'brainchildvn/2882306834'],
  grapefruit: ['Sepia Pomegranate Old Fashioned', 'Heather Sperling', 'spersper/8084860563'],
};
