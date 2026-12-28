import sys; sys.path.insert(0, '.')
from kueche import *
R = random
PX, SPP = 800, 56
def fertig(name, exp=.12): rendern(name, PX, SPP, exp=exp)

def zucker(m, menge=.55, skala=9):
    """Staubzucker: weiß, wo die Fläche nach oben schaut"""
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N[m['b']]
    vor = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].is_linked else None
    g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s.inputs[0])
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = 12; L.new(g.outputs['Position'], t.inputs['Vector'])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; L.new(s.outputs[2], a.inputs[0]); L.new(t.outputs[0], a.inputs[1])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .62-menge*.4; r.color_ramp.elements[1].position = .78-menge*.4; L.new(a.outputs[0], r.inputs[0])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; c = [i for i in x.inputs if i.type == 'RGBA']
    L.new(r.outputs[0], x.inputs[0])
    if vor: L.new(vor, c[0])
    else: c[0].default_value = b.inputs['Base Color'].default_value
    c[1].default_value = hexa('#fffaf2'); L.new([o for o in x.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])

def streuen(vorlagen, n, r, z, dreh_xy=.5, form=1, sk=(.8, 1.2), mitte=(0, 0)):
    """n Kopien auf einem Hügel: z(r) = Höhe an der Stelle, form<1 = dichter in der Mitte"""
    for i in range(n):
        a = R.random()*6.283; rr = r*R.random()**(.5/form); s = R.uniform(*sk)
        o = R.choice(vorlagen)
        kopie(o, (mitte[0]+rr*math.cos(a), mitte[1]+rr*math.sin(a), z(rr/r)), (R.uniform(-dreh_xy, dreh_xy), R.uniform(-dreh_xy, dreh_xy), R.random()*6.283), tuple(x*s for x in o.scale))
def weg(*l):
    for o in l: o.location = (0, 0, -30)

def schnittlauch(n, r, z, farbe='#4b9a35'):
    m = mat('schnittl', farbe, rau=.4)
    v = [dreh([(0, 0), (.013, 0), (.013, l), (.009, l), (.009, .004)], m, 8) for l in (.05, .075, .1)]
    for i in range(n):
        a = R.random()*6.283; rr = r*R.random()**.6
        kopie(R.choice(v), (rr*math.cos(a), rr*math.sin(a), z(rr/r)), (math.pi/2+R.uniform(-.3, .3), 0, R.random()*6.283))
    weg(*v)

def zitrus(schale_f='#f2c21d', fleisch='#f8df6a', r=.36, h=.07):
    """Scheibe aus Schale, weißer Haut und Spalten; gibt die Teile als Liste"""
    t = [dreh([(0, 0), (r, 0), (r*1.03, h*.5), (r, h), (0, h)], mat('zs', schale_f, rau=.35, bump=.3, bump_skala=60), 64),
         dreh([(0, h), (r*.95, h), (r*.95, h+.004), (0, h+.004)], mat('zh', '#fdf6dc', rau=.5, sss=.3), 64)]
    fm = mat('zf', fleisch, rau=.12, sss=.5, sss_s=.05, lack=.6)
    for i in range(9):
        a = 2*math.pi*i/9; w = 2*math.pi/9*.43; pts = []
        for s, q in ((.12, 0), (.45, -w), (.8, -w), (.88, -w*.7), (.9, 0), (.88, w*.7), (.8, w), (.45, w)): pts.append((r*s*math.cos(a+q), r*s*math.sin(a+q), h+.004))
        me = bpy.data.meshes.new('sp'); n = len(pts); me.from_pydata(pts+[(x, y, z+.012) for x, y, z in pts], [], [tuple(range(n, 2*n))]+[(k, (k+1) % n, n+(k+1) % n, n+k) for k in range(n)])
        o = obj('sp', me, fm); b = o.modifiers.new('b', 'BEVEL'); b.width = .008; b.segments = 2; t.append(o)
    return t
def stell(teile, pos, rot=(0, 0, 0), sk=1):
    e = bpy.data.objects.new('grp', None); bpy.context.scene.collection.objects.link(e)
    for o in teile: o.parent = e
    e.location = pos; e.rotation_euler = rot; e.scale = (sk,)*3
    return e

def besteck_loeffel(pos, rot):
    m = mat('silber', '#d9d6d0', rau=.18, metall=1)
    k = kugel(m, .3, (0, 0, .06), (1.25, .82, .16), unter=4); s = kurve([(.25, 0, .07), (.6, 0, .12), (1.2, 0, .1), (1.9, 0, .06)], m, .045, radien=[1, .8, .9, 1.4]); s.scale = (1, 1.5, .6)
    return stell([k, s], pos, rot)

def kuerbissuppe(name='kuerbissuppe', f1='#e8740f', f2='#f08d1f', karo='#3f7f45', maroni=False):
    neu(4); tuch('karo', karo, '#fbf8ee', f=1.5, rot=.35); schale(1.45, .66)
    s = mat('suppe', f1, rau=.22, sss=.5, sss_r=(1, .35, .1), sss_s=.12, farbe2=f2, skala=2.2, bump=.12, bump_skala=9, lack=.35)
    scheibe(1.36, s, z=.5, welle=.022, rand=.02)
    ob = mat('obers', '#fff6e6', rau=.3, sss=.4, sss_s=.05); pts = []; rad = []
    for i in range(90):
        t = i/89; a = t*math.pi*5.2; r = .1+.72*t; pts.append((r*math.cos(a), r*math.sin(a)*.96, .508)); rad.append(.35+1.0*math.sin(math.pi*min(1, t*1.02))**.5*(.7+.3*math.sin(i*1.7)))
    k = kurve(pts, ob, .036, radien=rad); k.scale = (1, 1, .35); k.location[2] = .508*.65
    if maroni:
        c = mat('marone', '#8a5a34', rau=.55, farbe2='#c99b66', skala=4, bump=.3)
        for i in range(9): kugel(c, .15, (R.gauss(.1, .24), R.gauss(.02, .2), .56), (1, .8, .6), (R.random(), R.random(), R.random()*6), beule=.35, beule_f=1.6)
        cr = mat('crouton', '#d79a4c', rau=.8, farbe2='#f0cf90', skala=5, bump=.5)
        for i in range(8): quader(cr, (.17, .17, .13), (R.gauss(-.25, .45), R.gauss(.1, .4), .55), (R.random(), R.random(), R.random()*6), rund=.025, beule=.03)
    else:
        oel = mat('oel', '#16301a', rau=.05, lack=1)
        for i in range(16):
            a = R.random()*6.28; r = R.uniform(.3, 1.12); kugel(oel, R.uniform(.02, .075), (r*math.cos(a), r*math.sin(a), .512), (1, 1, .22))
        ke = mat('kern', '#5d7a37', rau=.4, farbe2='#3f5a28', skala=5)
        for i in range(26):
            a = R.gauss(.6, .9); r = abs(R.gauss(.18, .24)); kugel(ke, .115, (r*math.cos(a)+.05, r*math.sin(a)+.02, .535+R.random()*.04), (1, .52, .24), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.random()*6.28), beule=.15)
    schnittlauch(26, .8, lambda q: .52)
    br = mat('brot', '#c98a48', rau=.8, farbe2='#e9c48d', skala=5, bump=.6, bump_skala=22)
    quader(br, (1.25, .78, .24), (1.9, 1.55, .16), (0, .05, .5), rund=.1, seg=4, fein=4, beule=.05, beule_f=4)
    licht('abend'); kamera((.02, .02, .4), 4.55, 57, -96, 50, 1.5, blitz=60); fertig(name, .15)
def maronisuppe(): kuerbissuppe('maronisuppe', '#a9713f', '#bf8a57', '#c8342b', True)

def kasnocken():
    neu(7); tuch('karo', '#c8342b', '#fff6ea', f=1.5, rot=.2)
    ei = mat('eisen', '#1d1b19', rau=.42, metall=.4, bump=.25, bump_skala=60)
    dreh([(0, .07), (1.26, .07), (1.4, .14), (1.54, .5), (1.6, .53), (1.65, .5), (1.51, .08), (1.36, 0), (0, 0)], ei, 96, sub=1)
    quader(ei, (1.5, .34, .1), (2.3, -.55, .46), (0, .06, -.24), rund=.05, seg=4)
    no = mat('nocke', '#f4c14a', rau=.32, sss=.45, sss_s=.06, farbe2='#e79f2c', skala=2.6, lack=.4)
    v = [kugel(no, .115, (0, 0, -30), (1.45, .8, .72), beule=.55, beule_f=1.5) for _ in range(9)]
    scheibe(1.4, no, z=.2, welle=.06)
    streuen(v, 620, 1.36, lambda q: .27+.26*(1-q*q)-R.random()*.09, .7, 1, (.75, 1.25))
    ka = mat('kaese', '#ffe08a', rau=.25, sss=.5, sss_s=.05, lack=.5)
    for i in range(16):
        x, y = R.uniform(-.7, .7), R.uniform(-.7, .7); a = math.atan2(-y, -x)+R.uniform(-.6, .6); kurve([(x+math.cos(a)*t*.13+R.gauss(0, .03), y+math.sin(a)*t*.13+R.gauss(0, .03), .5+.12*math.exp(-(x*x+y*y))+.05*math.sin(t*1.4)) for t in range(5)], ka, .02)
    ro = mat('roest', '#7a3b12', rau=.35, farbe2='#c37a2c', skala=5, lack=.3)
    for i in range(120):
        a0 = R.random()*6.28; rr = R.uniform(.08, .19); l = R.uniform(1.8, 4.6); a = R.random()*6.28; d = 1.0*R.random()**.8
        k = kurve([(rr*math.cos(a0+l*t/7), rr*math.sin(a0+l*t/7)*.8, R.uniform(-.02, .02)) for t in range(8)], ro, R.uniform(.012, .026))
        k.location = (d*math.cos(a), d*math.sin(a), .56+.13*(1-d*d)+R.random()*.05); k.rotation_euler = (R.uniform(-.7, .7), R.uniform(-.7, .7), 0); k.scale = (1, 1, 1.7)
    schnittlauch(120, 1.25, lambda q: .6+.12*(1-q*q))
    licht('abend'); kamera((.05, 0, .4), 4.85, 58, -100, 50, 1.6, blitz=70); fertig('kasnocken')

def bratapfel():
    neu(12); tuch('karo', '#c8342b', '#fff6ea', f=1.5, rot=-.25); schale(1.5, .42, '#1d4f9e')
    so = mat('vanille', '#f7d678', rau=.18, sss=.5, sss_s=.08, lack=.5); scheibe(1.4, so, z=.335, welle=.015)
    pk = mat('punkt', '#2c1a10', rau=.5)
    for i in range(70):
        a = R.random()*6.28; r = 1.25*R.random()**.5; kugel(pk, .009, (r*math.cos(a), r*math.sin(a), .35), unter=1)
    ap = mat('apfel', '#7d1a12', rau=.45, sss=.2, sss_s=.06, farbe2='#c4561f', skala=2.4, lack=.18, bump=.8, bump_skala=9, mischung=(.45, .72)); zucker(ap, .40, 6)
    o = dreh([(.02, .92), (.14, .98), (.3, 1.06), (.5, .98), (.64, .7), (.63, .42), (.5, .2), (.3, .14), (0, .16)], ap, 72, sub=2); o.location = (-.08, .06, .1)
    nu = mat('nuss', '#a86b34', rau=.6, farbe2='#d9a661', skala=6); ro = mat('rosine', '#2c100e', rau=.35, lack=.3, bump=.6, bump_skala=18); ma = mat('marz', '#efd7a2', rau=.6)
    for i in range(46):
        a = R.random()*6.28; r = .3*R.random()**.6; kugel(R.choice([nu, nu, ro, ma]), R.uniform(.04, .075), (-.08+r*math.cos(a), .06+r*math.sin(a), 1.09+.12*(1-r/.3)+R.random()*.03), (1, .8, .7), (R.random()*3, R.random()*3, 0), beule=.45, beule_f=1.8, unter=2)
    for i in range(18):
        a = R.random()*6.28; r = R.uniform(.72, 1.15); kugel(R.choice([nu, nu, ro]), R.uniform(.035, .06), (r*math.cos(a), r*math.sin(a), .36), (1, .8, .7), (R.random()*3, R.random()*3, 0), beule=.45, beule_f=1.8, unter=2)
    zi = mat('zimt', '#8a4720', rau=.7, farbe2='#b56a35', skala=3, bump=.4)
    for dx, w in ((0, .5), (.16, .62)):
        for s in (-1, 1):
            k = kurve([(math.cos(w)*t*.27-s*math.sin(w)*.045, math.sin(w)*t*.27+s*math.cos(w)*.045, .0) for t in range(-2, 3)], zi, .05); k.location = (.82+dx*.5, -.5+dx, .42+dx*.4)
    an = mat('anis', '#4a2312', rau=.4, lack=.3)
    for i in range(8):
        a = i*math.pi/4; kugel(an, .1, (-.78+math.cos(a)*.13, -.62+math.sin(a)*.13, .39), (1.15, .42, .35), (0, -.25, a), unter=3)
    licht('abend'); kamera((0, .06, .52), 4.3, 46, -92, 50, 1.4, blitz=60); fertig('bratapfel', .1)

def kaiserschmarrn():
    neu(21); tuch('karo', '#3f7f45', '#fbf8ee', f=1.5, rot=-.3); teller(1.7, '#1d4f9e')
    te = mat('teig', '#f3c765', rau=.6, sss=.35, sss_s=.05, farbe2='#a4561a', skala=2.3, bump=.3, bump_skala=14, mischung=(.42, .62)); zucker(te, .36, 8)
    for i in range(64):
        a = R.random()*6.28; r = 1.02*R.random()**.55; z = .2+.66*(1-r/1.1)*R.random()**.4
        quader(te, (R.uniform(.4, .64), R.uniform(.32, .5), R.uniform(.14, .2)), (-.18+r*math.cos(a), .05+r*math.sin(a), z), (R.uniform(-.55, .55), R.uniform(-.55, .55), R.random()*6.28), rund=.055, seg=3, fein=2, beule=.09, beule_f=3)
    ro = mat('rosine', '#3a1710', rau=.35, lack=.3, bump=.6, bump_skala=18)
    for i in range(16):
        a = R.random()*6.28; r = 1.05*R.random()**.6; kugel(ro, .055, (-.18+r*math.cos(a), .05+r*math.sin(a), .34+.5*(1-r/1.05)), (1.2, .85, .7), (R.random(), R.random(), 0), beule=.4, unter=2)
    zu = mat('staub', '#fffdf8', rau=.9)
    for i in range(260):
        a = R.random()*6.28; r = 1.45*R.random()**.5; kugel(zu, R.uniform(.005, .013), (r*math.cos(a), r*math.sin(a), .09+.12*max(0, r-1.0)), unter=1)
    s = schale(.62, .4, '#1d4f9e', pos=(1.18, -.72, .16)); pf = mat('pflaume', '#4d0f2a', rau=.15, sss=.3, sss_s=.05, farbe2='#7d1c3b', skala=3, lack=.8)
    q = scheibe(.56, pf, z=0, welle=.03); q.location = (1.18, -.72, .47)
    for i in range(9): kugel(pf, .14, (1.18+R.uniform(-.3, .3), -.72+R.uniform(-.3, .3), .49), (1.3, .8, .5), (R.random(), R.random(), R.random()*6), beule=.3)
    gm = mat('minze', '#3f8d3c', rau=.45, sss=.2, bump=.3, bump_skala=16)
    for a in (.4, 1.5, 2.5): blatt(gm, .34, .2, (-.1+.12*math.cos(a), .15+.12*math.sin(a), 1.08), (.1, -.35, a))
    licht('abend'); kamera((.1, -.08, .36), 4.75, 50, -88, 50, 1.6, blitz=60); fertig('kaiserschmarrn', .05)

def dreieck(m, s=.62, d=.03, bieg=.12):
    me = bpy.data.meshes.new('nacho'); vs = []; fs = []; n = 12
    ec = [Vector((math.cos(a), math.sin(a)))*s*.62 for a in (math.pi/2, math.pi*7/6, math.pi*11/6)]
    idx = {}
    for i in range(n+1):
        for j in range(n+1-i):
            k = n-i-j; p = (ec[0]*i+ec[1]*j+ec[2]*k)/n; q = p.length; p2 = p*(1-.16*max(0, q/(s*.62)-.72)*2)
            idx[(i, j)] = len(vs); vs.append((p2.x, p2.y, bieg*math.sin(p2.x*4+1)+bieg*.5*math.cos(p2.y*5)))
    for i in range(n):
        for j in range(n-i):
            fs.append((idx[(i, j)], idx[(i+1, j)], idx[(i, j+1)]))
            if j < n-i-1: fs.append((idx[(i+1, j)], idx[(i+1, j+1)], idx[(i, j+1)]))
    me.from_pydata(vs, [], fs); me.update(); o = obj('nacho', me, m); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = d
    return o

def guacamole():
    neu(33); tuch('punkte', '#fff3d6', '#e9a624', f=1.7, rot=.3)
    dreh([(0, 0), (2.05, 0), (2.12, .05), (2.12, .12), (2.05, .17), (0, .17)], holz(), 96)
    s = schale(1.0, .56, '#c8342b'); s.location = (0, .1, .17)
    for o in bpy.context.scene.collection.objects:
        if o.name.startswith('rand'): o.location = (0, .1, .17)
    gu = mat('guac', '#86a832', rau=.35, sss=.4, sss_s=.06, farbe2='#c3d468', skala=3.2, bump=.5, bump_skala=11, lack=.25)
    q = scheibe(.95, gu, z=0, welle=.13, f=4.2, rand=0); q.location = (0, .1, .7)
    av = [kugel(gu, .11, (0, 0, -30), (1, .8, .7), beule=.5, beule_f=1.6) for _ in range(4)]
    streuen(av, 60, .82, lambda p: .72+.07*(1-p*p), .8, 1, (.6, 1.3), (0, .1))
    to = mat('tom', '#d23a22', rau=.2, lack=.6, sss=.3); zw = mat('zw', '#a33a72', rau=.3, sss=.3, farbe2='#f3dcea', skala=4)
    for i in range(24):
        a = R.random()*6.28; r = .72*R.random()**.6; quader(R.choice([to, to, zw]), (.09, .08, .06), (r*math.cos(a), .1+r*math.sin(a), .8+.05*(1-r)), (R.random(), R.random(), R.random()*6), rund=.015, seg=2)
    ko = mat('kor', '#3c8a34', rau=.45, sss=.2)
    for i in range(16):
        a = R.random()*6.28; r = .6*R.random()**.6; blatt(ko, .17, .12, (r*math.cos(a), .1+r*math.sin(a), .86), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.random()*6.28))
    na = mat('nacho', '#f2b443', rau=.65, farbe2='#d9842a', skala=3.5, bump=.45, bump_skala=26)
    v = [dreieck(na, R.uniform(.62, .76), .03, R.uniform(.03, .08)) for _ in range(5)]
    for i in range(30):
        a = i/30*6.283*2+R.random()*.2; r = 1.42+R.uniform(-.14, .26); kopie(R.choice(v), (r*math.cos(a), .1+r*math.sin(a), .24+(.12 if i > 14 else 0)+R.random()*.04), (R.uniform(-.35, .35), R.uniform(-.35, .35), R.random()*6.28))
    for a, r in ((2.1, .55), (1.5, .66)): kopie(v[0], (r*math.cos(a), .1+r*math.sin(a), .98), (1.15, .1, a+1.57))
    weg(*v, *av)
    stell(zitrus('#6fae2e', '#cfe48a', .3), (1.55, -1.35, .02), (.05, 0, .3)); stell(zitrus('#6fae2e', '#cfe48a', .3), (1.98, -1.08, .06), (.2, .1, 1.3))
    licht('tag'); kamera((.02, .02, .5), 5.0, 54, -95, 50, 1.8, blitz=50); fertig('guacamole', .05)

def tacos():
    neu(40); tuch('punkte', '#fff3d6', '#e9a624', f=1.7, rot=-.2)
    quader(holz('#a8673a', '#6b3a1d'), (4.1, 2.7, .16), (0, 0, .08), (0, 0, .1), rund=.07, seg=4)
    sh = mat('shell', '#f0be5a', rau=.6, farbe2='#c67f2c', skala=2.6, bump=.35, bump_skala=18, mischung=(.45, .72))
    fl = mat('fleisch', '#7c2f14', rau=.35, farbe2='#b5541f', skala=5, lack=.35); an = mat('ananas', '#ffd040', rau=.25, sss=.4, lack=.4); zw = mat('zw', '#fbf3f7', rau=.3, sss=.4); pi = mat('zwr', '#b9387a', rau=.3, sss=.3)
    ch = mat('chili', '#d2231a', rau=.2, lack=.7); ko = mat('kor', '#3f9438', rau=.45, sss=.2); sa = mat('salat', '#7fb23f', rau=.45, sss=.3); so = mat('sauce', '#fff4e0', rau=.25, sss=.4, lack=.4)
    def shell(R0=.98, rho=.17, tilt=.33):
        me = bpy.data.meshes.new('sh'); vs = []; fs = []; n, k = 22, 64
        def p(x, s):
            q = abs(s); g = 1 if s >= 0 else -1; b = rho*math.pi/2*.8
            if q < b: return (x, rho*math.sin(s/rho), rho*(1-math.cos(s/rho)))
            y0, z0 = rho*math.sin(b/rho), rho*(1-math.cos(b/rho)); return (x, g*(y0+(q-b)*math.sin(tilt)), z0+(q-b)*math.cos(tilt)+.012*math.sin(x*9+s*5))
        for i in range(n+1):
            for j in range(k):
                a = 2*math.pi*j/k; r = R0*i/n*(1+.02*math.sin(a*7)); vs.append(p(r*math.cos(a), r*math.sin(a)))
        for i in range(n):
            for j in range(k): fs.append((i*k+j, (i+1)*k+j, (i+1)*k+(j+1) % k, i*k+(j+1) % k))
        me.from_pydata(vs, [], fs); me.update(); o = obj('sh', me, sh); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .035; return o
    for nr, (y, rz) in enumerate(((.86, .1), (0, .02), (-.86, -.07))):
        T = [shell()]
        def rein(o, x, yy, z, rot): o.location = (x, yy, z); o.rotation_euler = rot; T.append(o)
        for i in range(60):
            x = R.uniform(-.72, .72); h = math.sqrt(max(0, .9-x*x)); z = .25+R.random()*.5*h; yy = R.uniform(-1, 1)*(.09+.27*z)
            rein(kugel(fl, R.uniform(.07, .12), beule=.45, beule_f=1.7, unter=2, sk=(1.2, .8, .7)), x, yy, z, (R.random()*3, R.random()*3, R.random()*3))
        for i in range(17):
            x = R.uniform(-.7, .7); h = math.sqrt(max(0, .9-x*x)); rein(quader(an, (.15, .13, .11), rund=.02), x, R.uniform(-.24, .24), .33+.5*h+R.random()*.06, (R.random(), R.random(), R.random()*3))
        for i in range(34):
            x = R.uniform(-.75, .75); h = math.sqrt(max(0, .9-x*x)); rein(quader(R.choice([zw, zw, pi]), (.075, .07, .05), rund=.012, seg=2), x, R.uniform(-.28, .28), .38+.5*h+R.random()*.07, (R.random(), R.random(), R.random()*3))
        for i in range(24):
            x = R.uniform(-.78, .78); h = math.sqrt(max(0, .9-x*x)); rein(blatt(R.choice([ko, ko, sa]), R.uniform(.16, .26), .14), x, R.uniform(-.3, .3), .4+.52*h, (R.uniform(-.6, .6), R.uniform(-.6, .6), R.random()*6.28))
        for i in range(6):
            x = R.uniform(-.6, .6); h = math.sqrt(max(0, .9-x*x)); k = kurve([(.055*math.cos(a*.785), .055*math.sin(a*.785), 0) for a in range(8)], ch, .02, zu=True); rein(k, x, R.uniform(-.18, .18), .47+.52*h, (R.uniform(-.4, .4), R.uniform(-.4, .4), 0))
        k = kurve([(-.72+t*.09, .16*math.sin(t*2.1), .45+.5*math.sqrt(max(0, .86-(-.72+t*.09)**2))) for t in range(17)], so, .026); T.append(k)
        stell(T, (0, y, .17), (0, 0, rz))
    stell(zitrus('#6fae2e', '#cfe48a', .3), (1.62, -1.0, .17), (0, 0, .3)); stell(zitrus('#6fae2e', '#cfe48a', .3), (1.6, .98, .17), (0, 0, .9))
    licht('tag'); kamera((-.05, -.02, .55), 4.9, 45, -76, 50, 2.0, blitz=50); fertig('tacos', .05)

def caprese():
    neu(52); tuch('streifen', '#2f62a8', '#f8fbff', f=1.5, rot=.4); teller(1.75, '#c8342b')
    to = mat('tomate', '#c9281a', rau=.18, sss=.35, sss_s=.06, farbe2='#e4513a', skala=3, lack=.7); ge = mat('gelee', '#ef8a4c', rau=.1, sss=.6, sss_s=.05, lack=.8); kn = mat('kern', '#f6dc9a', rau=.4)
    mo = mat('mozz', '#fffaf0', rau=.28, sss=.6, sss_s=.08, lack=.35, bump=.12, bump_skala=8)
    n = 12
    for i in range(n):
        a = i/n*6.283; r = .92; T = []
        if i % 2:
            T.append(kugel(mo, .43, (0, 0, .05), (1, 1, .16), beule=.12, beule_f=1.3, unter=4))
        else:
            T.append(dreh([(0, 0), (.4, 0), (.44, .02), (.445, .06), (.41, .1), (0, .1)], to, 48))
            for k in range(6):
                b = k*math.pi/3+.3; T.append(kugel(ge, .1, (.23*math.cos(b), .23*math.sin(b), .096), (1.05, .72, .12), (0, 0, b), unter=3))
                for z in range(3): T.append(kugel(kn, .018, (.23*math.cos(b)+R.gauss(0, .03), .23*math.sin(b)+R.gauss(0, .03), .11), (1.2, .8, .5), (0, 0, R.random()*3), unter=1))
        stell(T, (r*math.cos(a), .02+r*math.sin(a), .16), (0, 0, 0)).rotation_euler = Euler((.0, -.0, 0)); e = bpy.context.scene.collection.objects[-1]
        e.rotation_mode = 'QUATERNION'; from mathutils import Quaternion
        e.rotation_quaternion = Quaternion(Vector((math.cos(a), math.sin(a), 0)), .3) @ Quaternion((0, 0, 1), a)
    ba = mat('basil', '#2f8a2c', rau=.38, sss=.25, sss_s=.03, farbe2='#4fa53a', skala=2, bump=.3, bump_skala=10, lack=.2)
    for i in range(6):
        a = i*2.4+.3; r = .12+.07*i; blatt(ba, R.uniform(.55, .74), R.uniform(.38, .48), (r*math.cos(a), .02+r*math.sin(a), .34+.035*(6-i)), (R.uniform(-.35, .35), R.uniform(-.3, .05), a+R.uniform(-.5, .5)), .3)
    for i in range(4):
        a = i*1.57+.5; blatt(ba, .36, .24, (.95*math.cos(a), .95*math.sin(a), .42), (R.uniform(-.3, .3), -.2, R.random()*6))
    oe = mat('oliv', '#c2a51c', rau=.03, lack=1, sss=.2); pf = mat('pfeffer', '#2a2320', rau=.7)
    for i in range(22):
        a = R.random()*6.28; r = R.uniform(.2, 1.5); kugel(oe, R.uniform(.02, .06), (r*math.cos(a), r*math.sin(a), .1 if r > 1.35 else .33 if .6 < r else .12), (1, 1, .2))
    for i in range(130):
        a = R.random()*6.28; r = 1.35*R.random()**.5; kugel(pf, R.uniform(.007, .014), (r*math.cos(a), r*math.sin(a), .34 if .55 < r < 1.3 else .1), unter=1)
    licht('tag'); kamera((0, 0, .2), 4.75, 57, -92, 50, 1.7, blitz=40); fertig('caprese', .02)

def spaghetti():
    neu(61); tuch('streifen', '#2f62a8', '#f8fbff', f=1.5, rot=-.35); teller(1.75, '#c8342b')
    nu = mat('nudel', '#f5d07a', rau=.3, sss=.4, sss_s=.04, farbe2='#eebd57', skala=1.5, lack=.4)
    for i in range(150):
        q = R.random(); r = .18+.95*q**.8; cx, cy = R.gauss(0, .09), R.gauss(0, .09); a0 = R.random()*6.28; l = R.uniform(3.5, 9); k = 16; g = R.choice([1, 1, -1]); ex = R.uniform(.75, 1.05); w = R.random()*3.14; P = []
        h = .14+.62*(1-r/1.2)*R.random()**.45+.03
        for t in range(k):
            a = a0+g*l*t/(k-1); rr = r*(1+.12*math.sin(a*2+i)+.05*R.gauss(0, 1)); x, y = rr*math.cos(a), rr*math.sin(a)*ex
            P.append((cx+x*math.cos(w)-y*math.sin(w), cy+x*math.sin(w)+y*math.cos(w), max(.1, h+.05*math.sin(a*3+i)+R.gauss(0, .012))))
        kurve(P, nu, .027)
    ga = mat('garnele', '#e2571f', rau=.25, sss=.25, sss_s=.03, farbe2='#f7a883', skala=6, lack=.6, mischung=(.44, .6))
    for i in range(7):
        a = i/7*6.283+.4; r = .56 if i % 2 else .8; P = [(.19*math.cos(b), .19*math.sin(b), .02*math.sin(b*2)) for b in [t*.42-.3 for t in range(11)]]
        k = kurve(P, ga, .088, radien=[1.0, 1.08, 1.05, 1, .92, .85, .76, .66, .55, .42, .3]); fl = [kugel(ga, .075, (.19*math.cos(4.05+d)-.02, .19*math.sin(4.05+d)-.04, .02), (1.35, .55, .25), (0, 0, 4.9+d*2.2)) for d in (-.12, .14)]
        stell([k]+fl, (r*math.cos(a), r*math.sin(a), .72-.26*r), (R.uniform(-.25, .25), R.uniform(-.25, .25), R.random()*6.28), 1.05)
    to = mat('kirsch', '#d1291b', rau=.12, sss=.35, sss_s=.05, lack=.8)
    for i in range(8):
        a = R.random()*6.28; r = R.uniform(.15, .95); kugel(to, .125, (r*math.cos(a), r*math.sin(a), .8-.33*r), (1, 1, .85), unter=4)
    pe = mat('peter', '#3b8c33', rau=.45, sss=.2)
    for i in range(60):
        a = R.random()*6.28; r = 1.15*R.random()**.6; blatt(pe, R.uniform(.06, .12), .07, (r*math.cos(a), r*math.sin(a), .72-.42*r), (R.uniform(-.6, .6), R.uniform(-.6, .6), R.random()*6.28))
    stell(zitrus('#f2c21d', '#fae37c', .34), (-1.02, .62, .3), (.35, .35, .3)); stell(zitrus('#f2c21d', '#fae37c', .34), (1.0, -.66, .28), (-.3, -.35, .9))
    licht('tag'); kamera((0, 0, .34), 4.7, 55, -90, 50, 1.7, blitz=40); fertig('spaghetti', .02)

def pannacotta():
    neu(70); tuch('streifen', '#2f62a8', '#f8fbff', f=1.5, rot=.1); teller(1.6, '#c8342b')
    pc = mat('panna', '#fff7e9', rau=.22, sss=.7, sss_s=.12, lack=.3); dreh([(0, .74), (.44, .74), (.53, .7), (.58, .4), (.66, .1), (.63, .06), (0, .06)], pc, 96, sub=2)
    sa = mat('himb', '#a30d28', rau=.06, sss=.35, sss_s=.05, lack=1)
    kugel(sa, .47, (0, 0, .745), (1, 1, .1), beule=.1, beule_f=1.5, unter=5)
    for a, l in ((.4, .5), (1.6, .3), (2.7, .55), (4.0, .38), (5.2, .5)):
        P = [(.4*math.cos(a), .4*math.sin(a), .76), (.52*math.cos(a), .52*math.sin(a), .73), (.565*math.cos(a), .565*math.sin(a), .6), (.6*math.cos(a), .6*math.sin(a), .74-l)]; kurve(P, sa, .055, radien=[1, .95, .8, 1.15])
    for x, y, r in ((.62, -.42, .36), (-.72, -.2, .3), (.1, .8, .28), (-.3, -.75, .22), (.95, .25, .16), (-.85, .5, .13)): kugel(sa, r, (x, y, .07), (1.15, .85, .1), (0, 0, R.random()*3), beule=.25, beule_f=1.2, unter=4)
    hb = mat('beere', '#c1163c', rau=.28, sss=.5, sss_s=.03, farbe2='#dd3a5a', skala=6, lack=.3)
    def himbeere(pos, rot, s=1):
        T = []; g = math.pi*(3-math.sqrt(5)); n = 46
        for i in range(n):
            z = 1-2*(i+.5)/n*.86; r = math.sqrt(max(0, 1-z*z)); T.append(kugel(hb, .042, (.135*r*math.cos(g*i), .135*r*math.sin(g*i), .16*z), unter=2))
        T.append(kugel(hb, .125, (0, 0, 0), (1, 1, 1.15), unter=3)); stell(T, pos, rot, s)
    for x, y, z, rx in ((-.1, .02, .92, .3), (.16, .1, .91, -.5), (.02, -.16, .9, 1.2), (.78, -.5, .2, 1.3), (-.82, -.32, .2, 1.1), (.24, .92, .2, 1.4)): himbeere((x, y, z), (rx, R.random(), R.random()*6))
    he = mat('heidel', '#28325f', rau=.45, farbe2='#51609a', skala=3, sss=.1)
    for x, y, z in ((-.2, .22, .87), (.95, -.24, .15), (1.0, -.62, .15), (-.62, -.56, .15), (-.98, -.05, .15), (-.1, 1.02, .15), (.52, .85, .15)):
        T = [kugel(he, .1, unter=4), kurve([(.035*math.cos(a*1.05), .035*math.sin(a*1.05), .092) for a in range(6)], he, .012, zu=True)]; stell(T, (x, y, z), (R.uniform(-.8, .8), R.uniform(-.8, .8), 0))
    gm = mat('minze', '#3f8d3c', rau=.45, sss=.2, bump=.3, bump_skala=16)
    for a in (.9, 2.2): blatt(gm, .36, .22, (.02+.16*math.cos(a), .2+.12*math.sin(a), 1.0), (.1, -.5, a))
    licht('tag'); kamera((0, .02, .46), 4.3, 40, -90, 50, 1.4, blitz=40); fertig('pannacotta', .0)

ALLE = dict(kuerbissuppe=kuerbissuppe, maronisuppe=maronisuppe, kasnocken=kasnocken, bratapfel=bratapfel, kaiserschmarrn=kaiserschmarrn, guacamole=guacamole, tacos=tacos, caprese=caprese, spaghetti=spaghetti, pannacotta=pannacotta)
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) > 1: PX = int(a[1])
    if len(a) > 2: SPP = int(a[2])
    if len(a) > 3: bpy.app.driver_namespace['x'] = 1; OUTDIR = a[3]; import kueche; kueche.OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), OUTDIR); os.makedirs(kueche.OUT, exist_ok=True)
    for n in (ALLE if a[0] == 'alle' else a[0].split(',')): ALLE[n]()
