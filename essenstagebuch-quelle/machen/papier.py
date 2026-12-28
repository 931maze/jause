# Karton für die Albumseiten und Leinen für den Umschlag, beide nahtlos aneinander zu legen.
# Aufruf: python papier.py <Zielordner>   (braucht numpy und Pillow)
import os
import sys

import numpy as np
from PIL import Image

aus, n, z = sys.argv[1], 320, np.random.default_rng(7)


def weich(b, r):
    """Weichzeichnen im Kreis herum, darum passt der linke Rand an den rechten."""
    f = np.exp(-2 * (np.pi * r) ** 2 * (np.fft.fftfreq(b.shape[0])[:, None] ** 2 + np.fft.fftfreq(b.shape[1])[None, :] ** 2))
    b = np.fft.ifft2(np.fft.fft2(b) * f).real
    return (b - b.mean()) / b.std()


def sichern(name, b, farbe, guete):
    bild = np.clip(np.array(farbe)[None, None, :] + b[:, :, None], 0, 255).astype('uint8')
    pfad = os.path.join(aus, name)
    Image.fromarray(bild).save(pfad, quality=guete, method=6)
    print(name, os.path.getsize(pfad) // 1024, 'KB')


# Karton: feines Korn, ein paar Fasern, ganz leichte Wolken
fasern = np.zeros((n, n))
for _ in range(260):
    x, y, w, l = z.uniform(0, n), z.uniform(0, n), z.uniform(0, np.pi), z.uniform(5, 16)
    for t in np.linspace(0, l, int(l * 2)):
        fasern[int(y + np.sin(w) * t) % n, int(x + np.cos(w) * t) % n] += 1
sichern('karton.webp', 2.2 * weich(z.normal(size=(n, n)), .7) + 1.1 * weich(z.normal(size=(n, n)), 14) + 2.4 * weich(fasern, .6), (24, 22, 21), 92)

# Leinen: Kette und Schuss, jeder Faden ein bisschen anders dick
f = 4
y, x = np.mgrid[0:n, 0:n]
kette = np.abs(np.sin(np.pi * x / f)) * (1 + .35 * z.normal(size=n // f)[(x // f) % (n // f)])
schuss = np.abs(np.sin(np.pi * y / f)) * (1 + .35 * z.normal(size=n // f)[(y // f) % (n // f)])
oben = ((x // f) + (y // f)) % 2 == 0
sichern('leinen.webp', 11 * (np.where(oben, kette, schuss) - .62) + 1.6 * weich(z.normal(size=(n, n)), .8) + 1.5 * weich(z.normal(size=(n, n)), 20), (30, 28, 27), 70)
