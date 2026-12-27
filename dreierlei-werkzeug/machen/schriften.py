# Schriften für die drei Looks bauen: nur lateinische Zeichen, nur die Stärken, die gebraucht werden.
# Aufruf: python schriften.py <Ordner mit den ausgepackten npm-Paketen> <Zielordner>
# Pakete: @fontsource-variable/onest, @fontsource-variable/gabarito, @fontsource-variable/dm-sans, @fontsource/caprasimo
# Gebraucht werden die Python-Pakete fonttools und brotli.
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
    'onest': ('*onest', 'onest-latin-wght-normal', {'wght': (400, 400, 800)}),
    'gabarito': ('*gabarito', 'gabarito-latin-wght-normal', {'wght': (400, 400, 800)}),
    'dm-sans': ('*dm-sans', 'dm-sans-latin-standard-normal', {'opsz': 14, 'wght': (400, 400, 700)}),
    'caprasimo': ('*caprasimo', 'caprasimo-latin-400-normal', None),
}
for name, (paket, datei, achsen) in SCHRIFTEN.items():
    f = TTFont(glob.glob(os.path.join(ein, paket, 'files', datei + '.woff2'))[0])
    if achsen:
        zwischen = io.BytesIO()  # einmal schreiben und wieder lesen, sonst stolpert der Zuschnitt über Zeichen ohne Varianten
        instancer.instantiateVariableFont(f, achsen).save(zwischen)
        zwischen.seek(0)
        f = TTFont(zwischen)
    s = subset.Subsetter(subset.Options(layout_features=['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl', 'tnum'], hinting=False))
    s.populate(unicodes=ZEICHEN)
    s.subset(f)
    f.flavor = 'woff2'
    f.save(os.path.join(aus, name + '.woff2'))
    print(name, os.path.getsize(os.path.join(aus, name + '.woff2')) // 1024, 'KB', 'fehlt:', [chr(z) for z in ZEICHEN if z not in f.getBestCmap() and z not in (0xA0, 0xAD)])
