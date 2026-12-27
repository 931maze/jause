import sys; sys.path.insert(0, '.')
import kueche, abend
from kueche import *
from abend import *
SPP = 48; F = 1.0

def buehne(boden=True, metall=False):
    s = neu(5); s.view_settings.view_transform = 'Standard'
    try: s.view_settings.look = 'None'
    except Exception: pass
    s.cycles.film_transparent_glass = True
    if boden:
        bpy.ops.mesh.primitive_plane_add(size=40); p = bpy.context.object; p.is_shadow_catcher = True; p.name = 'boden'
    n = s.world.node_tree.nodes; L = s.world.node_tree.links; bg = n.get('Background') or n.new('ShaderNodeBackground'); o = n.get('World Output') or n.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0], o.inputs[0]); bg.inputs[1].default_value = .62
    if metall:
        tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0]); ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L.new(sx.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .5; ad.inputs[2].default_value = .5
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = hexa('#8a8d92'); e[1].position = 1; e[1].color = hexa('#5d6066')
        for p, c in ((.3, '#ffffff'), (.44, '#f4f5f7'), (.53, '#a3a7ad'), (.6, '#d9dce0'), (.74, '#ffffff'), (.88, '#8a8e95')): x = e.new(p); x.color = hexa(c)
        L.new(ad.outputs[0], r.inputs[0]); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .95
    else: bg.inputs[0].default_value = hexa('#fdfcff')
    flaeche('key', (-5, 5, 6.5), (0, 0, 0), 2.4, 560, '#fffaf2'); return s
def oben(name, breite, px, py=None, exp=0): kamera((0, 0, 0), 12, 90, -90, 50, 0, ortho=breite); bpy.context.scene.camera.rotation_euler = (0, 0, 0); bpy.context.scene.camera.location = (0, 0, 12); rendern(name, int(px*F), SPP, py=py and int(py*F), transparent=True, exp=exp)

def teller_blau(): buehne(); teller(1.6, '#1d4f9e', h=.24); oben('teller_blau', 3.9, 640)
def teller_rot(): buehne(); teller(1.6, '#c8342b', h=.24); oben('teller_rot', 3.9, 640)
def teller_gruen(): buehne(); teller(1.6, '#2f7d3f', h=.24); oben('teller_gruen', 3.9, 640)

def umriss(P, name, z=.05, dick=.012, rund=.016):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = dick; cu.bevel_depth = rund; cu.bevel_resolution = 4
    sp = cu.splines.new('POLY'); sp.points.add(len(P)-1)
    for i, (x, y) in enumerate(P): sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True; o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat('silber', '#e4e2de', rau=.2, metall=1)); return woelben(o, z)
def woelben(o, z):
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); ms = list(o.data.materials); bpy.data.objects.remove(o); q = obj('b', me, None); r = q.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .0105
    bpy.context.view_layer.update(); m2 = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(q); m2.materials.clear()
    for v in m2.vertices: x, y = v.co.x, v.co.y; v.co.z += z+.16*math.cos((y+1.6)*1.05)*.5+.08-1.15*x*x*(1 if y < .45 else .35)
    o = obj('besteck', m2, ms[0]); s = o.modifiers.new('g', 'SMOOTH'); s.iterations = 6; return o
def griff(n=60, unten=-1.6, oben_=.45, b0=.125, b1=.05):
    L_ = []
    for i in range(n+1):
        t = i/n; y = unten+(oben_-unten)*t; w = b1+(b0-b1)*(1-t)**1.7
        if t < .07: w *= math.sqrt(max(0, 1-(1-t/.07)**2))
        L_.append((w, y))
    return L_
def gabel():
    buehne(metall=True); g = griff(); li = [(-w, y) for w, y in g]+[(-.075, .56), (-.15, .68), (-.205, .82)]; re_ = [(-x, y) for x, y in li][::-1]; mi = []
    xs = (-.177, -.059, .059, .177)
    for i, x in enumerate(xs):
        mi += [(x-.03, 1.0), (x-.026, 1.46), (x-.012, 1.56), (x+.012, 1.56), (x+.026, 1.46), (x+.03, 1.0)]
        if i < 3: m = (x+xs[i+1])/2; mi += [(m-.022, .915), (m, .895), (m+.022, .915)]
    umriss(li+mi+re_, 'gabel'); oben('gabel', 3.5, 200, 640)
def messer():
    buehne(metall=True); g = griff(oben_=.05, b0=.12, b1=.075); li = [(-w, y) for w, y in g]+[(-.075, .12)]; kl = [(-.085, .2), (-.09, 1.2), (-.07, 1.45), (-.01, 1.6), (.06, 1.58), (.125, 1.4), (.15, 1.1), (.15, .3), (.13, .16), (.075, .1)]; umriss(li+kl+[(-x, y) for x, y in li[:-1]][::-1], 'messer', dick=.008, rund=.012); oben('messer', 3.5, 200, 640)
def loeffel(farbe='#e4e2de', name='loeffel'):
    buehne(metall=True); g = griff(oben_=.705); umriss([(-w, y) for w, y in g]+[(w, y) for w, y in g][::-1], 'stiel', z=.06); m = mat('silber' if name == 'loeffel' else 'gold', farbe, rau=.16, metall=1)
    if name != 'loeffel': bpy.data.objects['besteck'].data.materials[0] = m
    me = bpy.data.meshes.new('mulde'); vs = []; fs = []; n, k = 18, 56
    for i in range(n+1):
        for j in range(k): r = i/n; a = 2*math.pi*j/k; vs.append((.29*r*math.cos(a)*(1-.12*math.sin(a)), 1.12+.45*r*math.sin(a), .14-.12*(1-r*r)))
    for i in range(n):
        for j in range(k): fs.append((i*k+j, (i+1)*k+j, (i+1)*k+(j+1) % k, i*k+(j+1) % k))
    me.from_pydata(vs, [], fs); o = obj('mulde', me, m); o.modifiers.new('w', 'WELD'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .025; oben(name, 3.5, 200, 640)
def loeffel_gold(): loeffel('#f0b83c', 'loeffel_gold')

def glas_rot(): buehne(False); stell(weinglas('#74101f', 1.5), (0, 0, 0)); oben('glas_rot', 1.12, 260, exp=.25)
def glas_spritz():
    buehne(False); stell(spritz(), (0, 0, 0)); oben('glas_spritz', 1.25, 280, exp=.3)
def glas_bier(): buehne(); stell(bierglas(), (0, 0, 0)); [setattr(o, 'visible_shadow', True) for o in bpy.context.scene.objects if o.name.startswith('dreh')]; oben('glas_bier', 1.7, 280)
def drehbrett():
    buehne(); dreh([(0, .05), (1.92, .05), (2.0, .09), (2.0, .16), (1.95, .2), (1.86, .2), (1.83, .175), (0, .175)], holz('#d09a5e', '#9a6433', rau=.5, skala=2.4), 128, sub=1); oben('drehbrett', 4.7, 760)
def kerze_seite():
    s = buehne(boden=False); kerze(3.4, .2, (0, 0, -1.7), tropfen=12, st=0)
    for o in list(bpy.context.scene.objects):
        if o.type == 'LIGHT' and o.data.type == 'POINT': bpy.data.objects.remove(o)
        elif o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('fl'): bpy.data.objects.remove(o)
    kamera((.12, 0, .05), 12, 11, -90, 50, 0, ortho=4.2); rendern('kerze_seite', int(420*F), SPP, py=int(1050*F), transparent=True)
def griff_chrom():
    s = buehne(boden=False, metall=True); m = mat('chrom', '#f1f3f5', rau=.07, metall=1)
    kurve([(0, 0, -1.5), (0, -.02, -1.4), (0, -.06, -.7), (0, -.07, 0), (0, -.06, .7), (0, -.02, 1.4), (0, 0, 1.5)], m, .16, radien=[.9, 1, .86, .8, .86, 1, .9])
    for z in (-1.32, 1.32): kugel(m, .27, (0, .1, z), (1, .6, 1.15), unter=4)
    kamera((0, 0, 0), 12, 4, -90, 50, 0, ortho=3.7); rendern('griff', int(170*F), SPP, py=int(640*F), transparent=True)
def symbol():
    sc = neu(8); sc.view_settings.view_transform = 'Standard'
    try: sc.view_settings.look = 'None'
    except Exception: pass
    tuch('karo', '#cf2f24', '#fff6ea', f=.62, rot=0, falten=.02, groesse=12); farben = (('#c8230f', '#dd3a1c'), ('#ee8a0c', '#f5a01c'), ('#4f8f1f', '#6fae33'))
    ob = mat('ob', '#fffaf0', rau=.3, sss=.3); gb = mat('gb', '#1f7a2a', rau=.4); ke = mat('ke', '#2f4d1c', rau=.4)
    for i, (a, b) in enumerate(farben):
        w = math.pi/2+i*2.094; x, y = 1.08*math.cos(w), 1.08*math.sin(w)-.2; schale(.925, .46, "#1d4f9e", pos=(x, y, 0)); q = scheibe(.85, mat('s', a, rau=.3, sss=.15, farbe2=b, skala=2, lack=.35), z=0, welle=.02); q.location = (x, y, .34)
        if i == 0:
            for g in (.5, 2.6, 4.7): blatt(gb, .46, .3, (x+.17*math.cos(g), y+.17*math.sin(g), .42), (.1, -.2, g), .3)
        elif i == 1:
            for g in range(7): kugel(ke, .13, (x+.26*math.cos(g*.9)*(g > 0), y+.26*math.sin(g*.9)*(g > 0), .4), (1, .52, .3), (0, 0, g*1.3), beule=.1)
        else:
            for g, d in ((.4, .15), (2.4, .11), (4.2, .13)): kugel(ob, d, (x+.24*math.cos(g), y+.24*math.sin(g), .37), (1, 1, .25), unter=4)
    welt('#ffffff', .55); flaeche('key', (-5, 5, 7), (0, 0, 0), 2.6, 620, '#fff8ee'); kamera((0, 0, 0), 12, 90, -90, 50, 0, ortho=4.55); bpy.context.scene.camera.rotation_euler = (0, 0, 0); bpy.context.scene.camera.location = (0, -.02, 12); rendern('symbol', int(1024*F), SPP)
def eis():  # Reserve-Nachspeise: Schokomousse im Glas
    pass
T = dict(teller_blau=teller_blau, teller_rot=teller_rot, teller_gruen=teller_gruen, gabel=gabel, messer=messer, loeffel=loeffel, loeffel_gold=loeffel_gold, glas_rot=glas_rot, glas_spritz=glas_spritz, glas_bier=glas_bier, drehbrett=drehbrett, kerze_seite=kerze_seite, griff_chrom=griff_chrom, symbol=symbol)
if __name__ == '__main__':
    a = sys.argv[1:]; F = float(a[1]); SPP = int(a[2]); kueche.OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), a[3]); os.makedirs(kueche.OUT, exist_ok=True)
    for n in (T if a[0] == 'alle' else a[0].split(',')): T[n]()
