# Schriften bauen: nur lateinische Zeichen, nur die Stärken, die gebraucht werden.
# Aufruf: python schriften.py <Ordner> <Zielordner>
# Im Ordner liegen
#   - die ausgepackten npm-Pakete @fontsource-variable/onest, @fontsource-variable/gabarito, @fontsource-variable/dm-sans, @fontsource/caprasimo
#   - die Handschriften aus github.com/google/fonts, je Schrift ein Ordner wie dort unter ofl/, die Datei heißt schrift.ttf
# Was nicht da ist, bleibt wie es ist. Gebraucht werden die Python-Pakete fonttools und brotli.
import glob
import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ein, aus = sys.argv[1:3]
ZEICHEN = subset.parse_unicodes('U+0020-007E,U+00A0-00FF,U+0131,U+0152,U+0153,U+0178,U+2013,U+2014,U+2018-201E,U+2022,U+2026,U+202F,U+2039,U+203A,U+20AC,U+2212')
SCHRIFTEN = {
    'onest': ('*onest/files/onest-latin-wght-normal.woff2', {'wght': (400, 400, 800)}),
    'gabarito': ('*gabarito/files/gabarito-latin-wght-normal.woff2', {'wght': (400, 400, 800)}),
    'dm-sans': ('*dm-sans/files/dm-sans-latin-standard-normal.woff2', {'opsz': 14, 'wght': (400, 400, 700)}),
    'caprasimo': ('*caprasimo/files/caprasimo-latin-400-normal.woff2', None),
    # Handschriften: stift schreibt Titel und Bildtexte, die anderen kann man sich als eigene Schrift aussuchen.
    # Die Zahl macht alle gleich groß (Safari kennt die CSS-Angaben dafür nicht). Dazu sitzen alle auf derselben Zeile,
    # sonst stünde auf liniertem Papier jede woanders: .80 über und .30 unter der Grundlinie.
    'stift': ('coveredbyyourgrace/schrift.ttf', 1.0),
    'hand-reenie': ('reeniebeanie/schrift.ttf', 1.2),
    'hand-nothing': ('nothingyoucoulddo/schrift.ttf', .93),
    'hand-aurore': ('labelleaurore/schrift.ttf', 1.13),
    'hand-justme': ('justmeagaindownhere/schrift.ttf', 1.28),
    'hand-square': ('squarepeg/schrift.ttf', 1.52),
}


def gleichziehen(f, mal):
    e = f['head'].unitsPerEm = round(f['head'].unitsPerEm / mal)
    h, o = f['hhea'], f['OS/2']
    h.ascent = o.sTypoAscender = o.usWinAscent = round(.8 * e)
    h.descent = o.sTypoDescender = -round(.3 * e)
    o.usWinDescent = round(.3 * e)
    h.lineGap = o.sTypoLineGap = 0
    o.version = max(o.version, 4)
    o.fsSelection |= 1 << 7


for name, (datei, achsen) in SCHRIFTEN.items():
    da = glob.glob(os.path.join(ein, datei))
    if not da:
        print(name, 'nicht im Ordner, bleibt')
        continue
    f = TTFont(da[0])
    if isinstance(achsen, dict):
        zwischen = io.BytesIO()  # einmal schreiben und wieder lesen, sonst stolpert der Zuschnitt über Zeichen ohne Varianten
        instancer.instantiateVariableFont(f, achsen).save(zwischen)
        zwischen.seek(0)
        f = TTFont(zwischen)
    s = subset.Subsetter(subset.Options(layout_features=['kern', 'liga', 'calt', 'mark', 'mkmk', 'ccmp', 'locl', 'tnum'], hinting=False))
    s.populate(unicodes=ZEICHEN)
    s.subset(f)
    if isinstance(achsen, float):
        gleichziehen(f, achsen)
    f.flavor = 'woff2'
    f.save(os.path.join(aus, name + '.woff2'))
    print(name, os.path.getsize(os.path.join(aus, name + '.woff2')) // 1024, 'KB', 'fehlt:', [chr(z) for z in ZEICHEN if z not in f.getBestCmap() and z not in (0xA0, 0xAD)])
