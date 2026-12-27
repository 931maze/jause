import sys; sys.path.insert(0, '.')
import kueche, szenen
from kueche import *
from szenen import *
from PIL import Image, ImageDraw, ImageFont
R = random
PX, SPP = 800, 56
def fertig(name, exp=.12): rendern(name, PX, SPP, exp=exp)

def glasmat(f='#ffffff', rau=0): return mat('glas', f, rau=rau, glas=1, ior=1.45, spec=.5)
def ohne_schatten(*l):
    for o in l: o.visible_shadow = False
    return list(l)
def weinglas(fuell='#5e0c1d', hoch=1.36, m=None):
    g = m or glasmat()
    a = dreh([(0, 0), (.42, 0), (.425, .015), (.36, .03), (.1, .07), (.045, .16), (.04, .7), (.1, .8), (.36, 1.0), (.48, 1.28), (.445, 1.65), (.385, 1.95), (.373, 1.95), (.432, 1.65), (.466, 1.28), (.348, 1.02), (.08, .84), (0, .82)], g, 72, 'glas', 1)
    f = mat('wein', fuell, rau=.02, glas=.55, spec=.4, lack=.5)
    b = dreh([(0, .826), (.075, .848), (.34, 1.028), (.458, 1.27), (.461, hoch), (0, hoch)], f, 72, 'wein')
    return ohne_schatten(a, b)
def bierglas():
    a = dreh([(0, 0), (.36, 0), (.38, .03), (.36, .2), (.42, .8), (.46, 1.6), (.445, 1.6), (.405, .8), (.345, .22), (.3, .1), (0, .1)], glasmat(), 72, 'bier', 1)
    b = dreh([(0, .105), (.3, .105), (.342, .22), (.402, .8), (.428, 1.28), (0, 1.28)], mat('bier', '#f0a31a', rau=.05, glas=.6, sss=.2, lack=.4), 72)
    s = mat('schaum', '#fff9ec', rau=.8, sss=.6, sss_s=.06, bump=.4, bump_skala=30); c = dreh([(0, 1.27), (.43, 1.27), (.443, 1.6), (.4, 1.7), (.2, 1.75), (0, 1.74)], s, 72, sub=1)
    return ohne_schatten(a, b, c)
def spritz():
    t = weinglas('#f0641a', 1.5); ei = mat('eis', '#ffffff', rau=.08, glas=.95, ior=1.31)
    for p, r in (((.1, -.1, 1.42), (.3, .5, .2)), ((-.16, .08, 1.45), (.9, .2, 1.1)), ((.12, .18, 1.36), (.2, 1.1, .6))): t += ohne_schatten(quader(ei, (.24, .24, .24), p, r, rund=.04))
    e = stell(zitrus('#ee7c12', '#fab04a', .3), (.3, -.18, 1.72), (1.25, .35, .5)); t.append(e)
    st = mat('halm', '#d6322a', rau=.4); t += [kurve([(-.12, 0, .95), (-.24, .02, 1.6), (-.36, .05, 2.4)], st, .032)]
    return t
def flamme(pos, s=1, st=26):
    m = bpy.data.materials.new('fl')
    try: m.use_nodes = True
    except Exception: pass
    N = m.node_tree.nodes; L = m.node_tree.links; e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = hexa('#ffb347'); e.inputs[1].default_value = st
    o = next((x for x in N if x.type == 'OUTPUT_MATERIAL'), None) or N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0])
    f = dreh([(0, 0), (.045, .05), (.06, .12), (.045, .22), (.018, .34), (0, .42)], m, 32, sub=1); f.location = pos; f.scale = (s, s, s)
    l = bpy.data.lights.new('kl', 'POINT'); l.energy = 38*s*s; l.color = hexa('#ffb066')[:3]; l.shadow_soft_size = .12; q = bpy.data.objects.new('kl', l); bpy.context.scene.collection.objects.link(q); q.location = (pos[0], pos[1], pos[2]+.28*s); return f
def kerze(h=.9, r=.17, pos=(0, 0, 0), farbe='#f6efe0', halter=True, tropfen=7, st=26):
    x, y, z = pos; w = mat('wachs', farbe, rau=.35, sss=.7, sss_s=.12); zz = z
    if halter:
        p = mat('hp', '#fbf8f1', rau=.12, lack=.6); b = mat('hr', '#1d4f9e', rau=.12, lack=.6)
        o = dreh([(0, .03), (.5, .03), (.6, .1), (.62, .13), (.64, .1), (.52, 0), (0, 0)], p, 72, sub=1); o.location = pos; o = dreh([(.6, .1), (.622, .14), (.645, .1)], b, 72, sub=1); o.location = pos
        o = dreh([(.19, .02), (.2, .24), (.215, .25), (.23, .22), (.23, .02)], p, 48, sub=1); o.location = pos
        kurve([(.6*math.cos(.5)+x, .6*math.sin(.5)+y, z+.1), (.85+x, .3+y, z+.2), (.98+x, .1+y, z+.14), (.86+x, -.06+y, z+.08), (.62+x, .02+y, z+.09)], p, .035); zz = z+.05
    k = dreh([(0, 0), (r, 0), (r, h-.05), (r*.97, h), (r*.8, h-.02), (r*.4, h-.06), (0, h-.065)], w, 48, sub=1); k.location = (x, y, zz)
    for i in range(tropfen):
        a = R.random()*6.28; l = R.uniform(.12, .6)*h; kurve([(x+r*.98*math.cos(a), y+r*.98*math.sin(a), zz+h-.02), (x+r*1.03*math.cos(a), y+r*1.03*math.sin(a), zz+h-l*.5), (x+r*1.05*math.cos(a), y+r*1.05*math.sin(a), zz+h-l)], w, .032, radien=[.7, .8, 1.35])
    kurve([(x, y, zz+h-.07), (x+.005, y, zz+h+.02), (x+.02, y, zz+h+.09)], mat('docht', '#1a1210', rau=.9), .014); flamme((x+.01, y, zz+h+.03), 1, st)
def bokeh(n=26, y=(6, 10)):
    for i in range(n):
        f = R.choice(['#ffb45c', '#ff8f3f', '#ffd08a', '#ff6b4a', '#ffe2b0']); m = bpy.data.materials.new('b')
        try: m.use_nodes = True
        except Exception: pass
        N = m.node_tree.nodes; e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = hexa(f); e.inputs[1].default_value = R.uniform(5, 16); o = next((x for x in N if x.type == 'OUTPUT_MATERIAL'), None) or N.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0], o.inputs[0])
        kugel(m, .07, (R.uniform(-6, 6), R.uniform(*y), R.uniform(.9, 5.2)), unter=2)
def raum(farbe='#3b211b', y=11): quader(mat('wand', farbe, rau=.9), (40, .2, 24), (0, y, 6), rund=0)

def anstossen():
    neu(90); tuch('karo', '#c8342b', '#fff6ea', f=1.4, groesse=18, rot=.3); raum(); bokeh()
    stell(weinglas(), (-.62, .1, .02), (0, .1, .3), 1.08); stell(spritz(), (.12, -.42, .02), (.05, 0, .2), 1.05); stell(bierglas(), (.86, .22, .02), (0, -.07, 0), 1.18)
    kerze(1.1, .17, (-1.5, 1.7, .02)); kerze(.7, .17, (1.9, 2.1, .02))
    welt('#ffcf9e', .1); flaeche('key', (-3.5, -1.5, 4.5), (0, 0, 1), 1.6, 170, '#ffd9ae'); flaeche('kante', (3.5, 3, 3), (0, 0, 1.2), 1.2, 180, '#ff9e5e')
    kamera((.08, 0, 1.1), 5.6, 14, -90, 50, 1.3, fokus=5.5, blitz=90); fertig('anstossen', .35)

def kartenbild(rang, farbe, pfad):
    B = Image.new('RGBA', (300, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(B); d.rounded_rectangle((0, 0, 299, 419), 26, fill='#fffdf6')
    F = lambda g: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', g); c = '#c4231c' if farbe in '♥♦' else '#1d1b1c'
    d.text((22, 12), rang, font=F(58), fill=c); d.text((22, 74), farbe, font=F(58), fill=c); d.text((150, 215), farbe, font=F(190), fill=c, anchor='mm'); T = B.crop((0, 0, 110, 150)).rotate(180); B.alpha_composite(T, (189, 269)); B.save(pfad)
def karte(bild, pos, rz, kipp=0):
    me = bpy.data.meshes.new('karte'); w, h = .62/2, .87/2; me.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='uv')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
    m = mat('k', '#ffffff', rau=.35, lack=.25); N = m.node_tree.nodes; L = m.node_tree.links; t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(bild); L.new(t.outputs[0], N[m['b']].inputs['Base Color']); L.new(t.outputs[1], N[m['b']].inputs['Alpha'])
    o = obj('karte', me, m, False); o.location = pos; o.rotation_euler = (kipp, 0, rz); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .006; return o
def karten():
    neu(95); tuch('karo', '#c8342b', '#fff6ea', f=1.4, rot=.15, falten=.02); d = os.path.join(kueche.OUT, 'k'); os.makedirs(d, exist_ok=True)
    def b(r, f):
        p = os.path.join(d, f'{r}{ord(f)}.png'); kartenbild(r, f, p); return p
    for i, (r, f) in enumerate((('D', '♥'), ('K', '♠'), ('10', '♦'), ('A', '♥'))): karte(b(r, f), (-1.15+i*.3, -1.05-.05*(i-1.5)**2, .04+i*.012), .36-i*.24)
    for i in range(6): karte(b('7', '♣'), (.35+R.gauss(0, .02), .35+R.gauss(0, .02), .04+i*.012), .5+R.gauss(0, .05))
    karte(b('B', '♦'), (.33, .36, .12), .95); karte(b('A', '♠'), (.42, .3, .135), .28)
    for i, (r, f) in enumerate((('9', '♥'), ('B', '♠'), ('8', '♦'))): karte(b(r, f), (1.5+i*.24, .75-.2*i, .04+i*.012), 1.9-i*.25)
    stell(weinglas(), (-1.35, .95, .02), (0, 0, 0), 1.0); s = schale(.62, .36, '#1d4f9e', pos=(-.35, 1.65, .02)); so = mat('soletti', '#8b4a1c', rau=.45, farbe2='#c98a45', skala=4, lack=.3); sa = mat('salz', '#ffffff', rau=.5)
    for i in range(34):
        a = R.random()*6.28; r = .3*R.random(); o = kurve([(-.42, 0, 0), (0, .01, 0), (.42, 0, 0)], so, .035); o.location = (-.35+r*math.cos(a), 1.65+r*math.sin(a), .3+R.random()*.18); o.rotation_euler = (0, R.uniform(-.5, .5), R.random()*3.14)
    for x, y, r in ((.55, -1.35, .4), (.95, -1.15, 1.3), (-.1, -1.75, 2.2)): o = kurve([(-.42, 0, 0), (0, .01, 0), (.42, 0, 0)], so, .035); o.location = (x, y, .06); o.rotation_euler[2] = r
    licht('abend'); kamera((.12, -.1, .1), 5.6, 52, -92, 50, 1.8, blitz=90); fertig('karten', .1)

def knoblauch(pos, s=1):
    k = mat('knob', '#f4ece0', rau=.5, sss=.4, farbe2='#c9a7b5', skala=1.6, bump=.4, bump_skala=12); T = []
    for i in range(7): a = i*.898; T.append(kugel(k, .17, (.12*math.cos(a), .12*math.sin(a), .17), (1, .8, 1.15), (0, 0, a), unter=4))
    T.append(dreh([(.12, .3), (.06, .42), (.035, .6), (.05, .64), (0, .65)], k, 24, sub=1)); return stell(T, pos, (R.uniform(-.2, .2), .25, R.random()*6), s)
def brett():
    neu(101); tuch('streifen', '#2f62a8', '#f8fbff', f=1.5, rot=.25); quader(holz('#c98d52', '#8d5729'), (3.7, 2.5, .17), (0, 0, .1), (0, 0, .12), rund=.08, seg=4)
    to = mat('tom', '#cf2417', rau=.12, sss=.3, sss_s=.06, lack=.8); gr = mat('gruen', '#3e7f2c', rau=.5)
    for x, y, s in ((-1.15, .45, 1), (-.62, .78, .86), (-1.32, -.22, .8)):
        T = [kugel(to, .36, (0, 0, .33), (1, 1, .86), beule=.05, unter=4)]+[blatt(gr, .26, .08, (.12*math.cos(a), .12*math.sin(a), .64), (0, -.1, a)) for a in [i*1.256 for i in range(5)]]; stell(T, (x, y, .18), (R.uniform(-.2, .2), R.uniform(-.2, .2), R.random()*3), s)
    ge = mat('gelee', '#ee7a48', rau=.1, sss=.5, lack=.8)
    for x, y, rz in ((-.32, -.42, .2), (.02, -.55, .9), (.3, -.36, 2)):
        T = [dreh([(0, 0), (.3, 0), (.335, .03), (.3, .07), (0, .07)], to, 48)]+[kugel(ge, .075, (.17*math.cos(a), .17*math.sin(a), .068), (1.05, .7, .12), (0, 0, a)) for a in [i*1.047 for i in range(6)]]; stell(T, (x, y, .19), (R.uniform(-.06, .06), .1, rz))
    knoblauch((.55, .72, .18)); knoblauch((1.02, .5, .18), .85); ba = mat('basil', '#2f8a2c', rau=.38, sss=.25, sss_s=.03, farbe2='#4fa53a', skala=2, bump=.3, bump_skala=10)
    for i in range(9): blatt(ba, R.uniform(.32, .5), R.uniform(.2, .3), (-.1+R.gauss(0, .17), .42+R.gauss(0, .15), .24+i*.012), (R.uniform(-.4, .4), R.uniform(-.3, .1), R.random()*6.28), .3)
    st = mat('stahl', '#d9dbde', rau=.16, metall=1); P = [(-.95, 0), (-.7, .11), (.0, .17), (.75, .17), (.78, -.02), (.0, -.04), (-.6, -.03)]; me = bpy.data.meshes.new('kl'); n = len(P); me.from_pydata([(x, y, 0) for x, y in P]+[(x, y, .02) for x, y in P], [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)])
    stell([obj('klinge', me, st, False), quader(mat('griff', '#2b1c17', rau=.4), (.95, .17, .1), (1.23, .075, .01), rund=.04)]+[kugel(st, .025, (x, .075, .06), (1, 1, .3)) for x in (.95, 1.23, 1.5)], (.52, -.72, .2), (0, 0, .28))
    stell(zitrus('#f2c21d', '#fae37c', .33, .3), (1.35, -.12, .18), (0, 0, .4)); licht('tag'); kamera((0, .02, .2), 5.2, 53, -94, 50, 1.8, blitz=40); fertig('brett', .02)

def danach():
    neu(111); tuch('karo', '#3f7f45', '#fbf8ee', f=1.4, rot=.2, groesse=18); raum('#2a1d1a', 9); bokeh(12, (6, 8.5)); kerze(.42, .19, (.55, .75, .02), tropfen=11); t = teller(1.35, '#1d4f9e', pos=(-.6, -.55, .02))
    kr = mat('kruemel', '#c98b45', rau=.8, farbe2='#7a4218', skala=4); sm = mat('schmier', '#5a1230', rau=.2, lack=.6)
    for i in range(60): a = R.random()*6.28; r = .9*R.random()**.6; kugel(kr, R.uniform(.012, .04), (-.6+r*math.cos(a), -.55+r*math.sin(a), .1), (1, .8, .7), beule=.4, unter=2)
    for i in range(5): a = R.random()*3; kugel(sm, R.uniform(.08, .22), (-.6+R.gauss(0, .35), -.55+R.gauss(0, .3), .08), (1.6, .5, .05), (0, 0, a), beule=.3)
    besteck_loeffel((-.95, -.35, .16), (0, .05, -.5)); ko = mat('kork', '#c79a68', rau=.9, farbe2='#9c6b3e', skala=9, bump=.5); k = dreh([(0, 0), (.13, 0), (.14, .02), (.14, .5), (.13, .52), (0, .52)], ko, 32); k.location = (1.25, -.55, .16); k.rotation_euler = (1.57, 0, .7)
    stell(weinglas('#5e0c1d', 1.02), (1.5, .55, .02)); welt('#ffc08a', .07); flaeche('key', (-4, 2, 4), (0, 0, 0), 2, 60, '#ffb878'); kamera((.12, -.02, .4), 5.6, 30, -92, 50, 1.4, fokus=5.4, blitz=28); fertig('danach', .5)

def abwasch():
    neu(121); quader(mat('spuele', '#cfd4d8', rau=.28, metall=.9), (16, 16, .2), (0, 0, -.12), rund=0); raum('#8fb9b0', 6)
    z = 0
    for i in range(8):
        r = 1.5-.05*i if i < 5 else 1.0; teller(r, ['#1d4f9e', '#c8342b', '#1d4f9e', '#3f7f45'][i % 4], pos=(R.gauss(0, .06), R.gauss(0, .05), z)); z += .115
    s = schale(.72, .5, '#c8342b', pos=(.05, 0, z+.02)); te = mat('schaum', '#ffffff', rau=.12, sss=.4, sss_s=.05, lack=.7); v = [kugel(te, .1, (0, 0, -30), unter=3)]
    for i in range(520):
        a = R.random()*6.28; q = R.random(); r = 1.35+.75*q**1.4 if i < 380 else .55*R.random()**.5; zz = .03+.42*(1-q)*R.random() if i < 380 else z+.42+.25*(1-r/.6)*R.random(); s = R.uniform(.35, 1.25); kopie(v[0], ((r)*math.cos(a), r*math.sin(a), zz), (0, 0, 0), (s, s, s))
    sg = mat('schwamm', '#f7c935', rau=.95, bump=1, bump_skala=34); sr = mat('scheuer', '#2f7d3f', rau=.95, bump=.6, bump_skala=60); stell([quader(sg, (.95, .62, .3), (0, 0, .15), rund=.05), quader(sr, (.95, .62, .07), (0, 0, .33), rund=.02)], (1.62, -1.35, .02), (0, 0, .5), 1.1)
    stell([kugel(mat('silber', '#d9d6d0', rau=.18, metall=1), .3, (0, 0, .06), (1.25, .82, .16), unter=4), kurve([(.25, 0, .07), (.6, 0, .12), (1.2, 0, .1), (1.9, 0, .06)], mat('silber', '#d9d6d0', rau=.18, metall=1), .045)], (-.1, .1, z+.5), (0, -.5, 2.2), .8)
    licht('tag'); kamera((.05, -.1, .6), 6.0, 27, -88, 50, 2.0, blitz=90); fertig('abwasch', .0)

ABEND = dict(anstossen=anstossen, karten=karten, brett=brett, danach=danach, abwasch=abwasch)
if __name__ == '__main__':
    a = sys.argv[1:]; PX = szenen.PX = int(a[1]); SPP = szenen.SPP = int(a[2]); kueche.OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), a[3]); os.makedirs(kueche.OUT, exist_ok=True)
    A = {**szenen.ALLE, **ABEND}
    for n in a[0].split(','): A[n]()
