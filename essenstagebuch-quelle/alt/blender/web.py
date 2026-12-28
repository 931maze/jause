# Fotos und fertige Requisiten als WebP in den App-Ordner legen
import sys, os
from PIL import Image
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))); Z='../../dreierlei/bilder/'
def fotos():
    for f in sorted(os.listdir('final')):
        if f.endswith('.png'):
            Image.open('final/'+f).convert('RGB').save(Z+f[:-4]+'.webp',quality=80,method=6)
def teil(name, ziel=None, breite=None, box=None, q=86):
    p='finalteile/'+name+'.png'
    if not os.path.exists(p): print('fehlt noch', name); return
    b=Image.open(p).convert('RGBA')
    if box: b=b.crop(box)
    # Schatten sauber auslaufen lassen: hauchdünne Reste weg, zum Bildrand hin auf null
    if name not in ('griff',):
        a=np.asarray(b).astype(np.float32).copy(); h,w=a.shape[:2]; al=a[...,3]/255; t=.085
        weich=np.clip((al-t)/(1-t),0,1); r=max(10,min(h,w)*.09)
        yy,xx=np.mgrid[0:h,0:w]; rand=np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])/r; rand=np.clip(rand,0,1); rand=rand*rand*(3-2*rand)
        a[...,3]=255*np.where(al>.97,al,weich*rand); b=Image.fromarray(a.round().astype('uint8'),'RGBA')
    if breite: b=b.resize((breite, round(b.height*breite/b.width)), Image.LANCZOS)
    b.save(Z+(ziel or name)+'.webp',quality=q,method=6,alpha_quality=90)
if __name__=='__main__':
    if 'fotos' in sys.argv: fotos()
    if 'teile' in sys.argv:
        for n in ('teller_blau','teller_rot','gabel','messer','loeffel','loeffel_gold','glas_rot','glas_spritz','drehbrett'): teil(n)
        teil('griff')
        b=Image.open('finalteile/symbol.png').convert('RGB')
        for g in (64,180,192,512): b.resize((g,g),Image.LANCZOS).save(Z+f'symbol-{g}.png',optimize=True)
    print(sum(os.path.getsize(Z+f) for f in os.listdir(Z))//1024,'KB', len(os.listdir(Z)),'Dateien')
