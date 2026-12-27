# Titelschrift bauen: Roboto Serif, schmal (Breite 52) und in der Größe für Überschriften (144). Nur die Stärke bleibt variabel.
# Die Ziffern stehen alle auf der Zeile, übrig bleiben die lateinischen Zeichen.
# Aufruf: python schrift.py roboto-serif-latin-full-normal.woff2 titel.woff2
# Die Quelle liegt im npm-Paket @fontsource-variable/roboto-serif, gebraucht werden die Python-Pakete fonttools und brotli.
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ein, aus = sys.argv[1:3]
f = instancer.instantiateVariableFont(TTFont(ein), {'opsz': 144, 'GRAD': 0, 'wdth': 52, 'wght': (300, 400, 600)})

gsub, tausch = f['GSUB'].table, {}
nummer = next(r.Feature.LookupListIndex[0] for r in gsub.FeatureList.FeatureRecord if r.FeatureTag == 'lnum')
for s in gsub.LookupList.Lookup[nummer].SubTable:
    tausch.update(getattr(s, 'mapping', None) or s.ExtSubTable.mapping)
for t in f['cmap'].tables:
    for z in range(ord('0'), ord('9') + 1):
        if t.cmap.get(z) in tausch:
            t.cmap[z] = tausch[t.cmap[z]]

zeichen = subset.parse_unicodes('U+0020-007E,U+00A0-00FF,U+0131,U+0152,U+0153,U+0178,U+2013,U+2014,U+2018-201E,U+2022,U+2026,U+202F,U+2039,U+203A,U+20AC,U+2212')
wahl = subset.Options(layout_features=['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl'], hinting=False)
s = subset.Subsetter(wahl)
s.populate(unicodes=zeichen)
s.subset(f)
f.flavor = 'woff2'
f.save(aus)
