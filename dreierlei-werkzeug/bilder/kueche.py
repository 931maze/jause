# Bausteine für die Beispielbilder der Probe: Material, Geschirr, Licht, Kamera, Rendern
import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, Matrix, Euler, noise

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')

def neu(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.use_denoising = True
    try: s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.03
    s.cycles.max_bounces = 7
    s.cycles.transparent_max_bounces = 8
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    w = bpy.data.worlds.new('w'); s.world = w
    try: w.use_nodes = True
    except Exception: pass
    return s

def hexa(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)

def welt(farbe='#fff1dc', staerke=.35):
    n = bpy.context.scene.world.node_tree.nodes
    bg = n.get('Background') or n.new('ShaderNodeBackground')
    bg.inputs[0].default_value = hexa(farbe); bg.inputs[1].default_value = staerke
    o = n.get('World Output') or n.new('ShaderNodeOutputWorld')
    bpy.context.scene.world.node_tree.links.new(bg.outputs[0], o.inputs[0])

def mat(name, farbe, rau=.5, sss=0, sss_r=(1, .4, .2), sss_s=.08, metall=0, glas=0, lack=0, farbe2=None, skala=6, detail=6, bump=0, bump_skala=30, ior=1.45, spec=.5, sheen=0, mischung=(.35, .65)):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = next((x for x in N if x.type == 'BSDF_PRINCIPLED'), None) or N.new('ShaderNodeBsdfPrincipled')
    o = next((x for x in N if x.type == 'OUTPUT_MATERIAL'), None) or N.new('ShaderNodeOutputMaterial')
    L.new(b.outputs[0], o.inputs[0])
    I = b.inputs
    I['Base Color'].default_value = hexa(farbe)
    I['Roughness'].default_value = rau
    I['Metallic'].default_value = metall
    I['IOR'].default_value = ior
    def setz(k, v):
        if k in I: I[k].default_value = v
    setz('Specular IOR Level', spec)
    setz('Subsurface Weight', sss); setz('Subsurface Radius', sss_r); setz('Subsurface Scale', sss_s)
    setz('Transmission Weight', glas); setz('Coat Weight', lack); setz('Coat Roughness', .08); setz('Sheen Weight', sheen)
    m['b'] = b.name
    if farbe2 or bump:
        tc = N.new('ShaderNodeTexCoord')
    if farbe2:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = detail
        L.new(tc.outputs['Object'], t.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = mischung[0]; r.color_ramp.elements[1].position = mischung[1]
        r.color_ramp.elements[0].color = hexa(farbe); r.color_ramp.elements[1].color = hexa(farbe2)
        L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], I['Base Color'])
    if bump:
        t2 = N.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = bump_skala; t2.inputs['Detail'].default_value = 5
        L.new(tc.outputs['Object'], t2.inputs['Vector'])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02
        L.new(t2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], I['Normal'])
    return m

def obj(name, me, m=None, glatt=True):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if glatt:
        for p in me.polygons: p.use_smooth = True
    return o

def dreh(profil, m, seg=96, name='dreh', sub=0):
    vs, fs = [], []
    n = len(profil)
    for i in range(seg):
        a = 2*math.pi*i/seg
        for r, z in profil: vs.append((r*math.cos(a), r*math.sin(a), z))
    for i in range(seg):
        j = (i+1) % seg
        for k in range(n-1):
            a, b, c, d = i*n+k, j*n+k, j*n+k+1, i*n+k+1
            fs.append((a, b, c, d))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.validate(); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = obj(name, me, m)
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o

def kugel(m, r=1, pos=(0, 0, 0), sk=(1, 1, 1), rot=(0, 0, 0), beule=0, beule_f=2, unter=3, name='k', seed=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=unter, radius=r)
    if beule:
        off = Vector((random.random()*50, random.random()*50, random.random()*50))
        for v in bm.verts:
            v.co += v.co.normalized()*beule*r*noise.noise(v.co/r*beule_f+off)
    bm.to_mesh(me); bm.free()
    o = obj(name, me, m); o.location = pos; o.scale = sk; o.rotation_euler = rot
    return o

def kopie(o, pos, rot=(0, 0, 0), sk=None):
    c = bpy.data.objects.new(o.name, o.data); bpy.context.scene.collection.objects.link(c)
    c.location = pos; c.rotation_euler = rot; c.scale = sk or o.scale
    for md in o.modifiers:
        n = c.modifiers.new(md.name, md.type)
        for a in ('levels', 'render_levels', 'width', 'segments'):
            if hasattr(md, a): setattr(n, a, getattr(md, a))
    return c

def kurve(punkte, m, dicke=.03, zu=False, name='kurve', radien=None, flach=1, aufl=4):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = dicke; cu.bevel_resolution = 3; cu.resolution_u = aufl; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(punkte)-1)
    for i, p in enumerate(punkte):
        sp.points[i].co = (*p, 1)
        if radien: sp.points[i].radius = radien[i]
    sp.use_cyclic_u = zu; sp.use_endpoint_u = not zu; sp.order_u = 4
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o)
    if m: cu.materials.append(m)
    return o

def quader(m, gr=(1, 1, 1), pos=(0, 0, 0), rot=(0, 0, 0), rund=.05, seg=3, beule=0, beule_f=2, name='q', fein=0):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x*gr[0], v.co.y*gr[1], v.co.z*gr[2]))
    if rund: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=rund, segments=seg, affect='EDGES', profile=.5)
    if fein: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=fein, use_grid_fill=True)
    if beule:
        off = Vector((random.random()*50, random.random()*50, random.random()*50))
        for v in bm.verts: v.co += Vector((noise.noise(v.co*beule_f+off), noise.noise(v.co*beule_f+off*2), noise.noise(v.co*beule_f+off*3)))*beule
    bm.to_mesh(me); bm.free()
    o = obj(name, me, m); o.location = pos; o.rotation_euler = rot
    return o

def tuch(muster='karo', farbe='#d63c30', grund='#fff7ee', f=2.0, groesse=14, falten=.05, rot=.12):
    me = bpy.data.meshes.new('tuch'); bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=160, y_segments=160, size=groesse/2)
    for v in bm.verts:
        v.co.z = falten*(noise.noise(Vector((v.co.x*.55, v.co.y*.55, 3)))+.35*noise.noise(Vector((v.co.x*1.7, v.co.y*1.7, 9))))
    bm.to_mesh(me); bm.free()
    m = mat('tuch', grund, rau=.9, sheen=.25, bump=.25, bump_skala=70)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N[m['b']]
    tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs[0])
    def ma(op, a, bb=None):
        x = N.new('ShaderNodeMath'); x.operation = op
        for i, v in enumerate((a, bb)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: L.new(v, x.inputs[i])
        return x.outputs[0]
    def streif(k, breite=.5): return ma('GREATER_THAN', ma('FRACT', ma('MULTIPLY', ma('ADD', sx.outputs[k], 50), f)), 1-breite)
    if muster == 'karo': fak = ma('MULTIPLY', ma('ADD', streif(0), streif(1)), .5)
    elif muster == 'streifen': fak = ma('MULTIPLY', ma('MAXIMUM', streif(0, .16), ma('MULTIPLY', streif(0, .3), .0)), .95)
    elif muster == 'gitter': fak = ma('MULTIPLY', ma('ADD', streif(0, .14), streif(1, .14)), .5)
    elif muster == 'punkte':
        fx = ma('SUBTRACT', ma('FRACT', ma('MULTIPLY', ma('ADD', sx.outputs[0], 50), f)), .5); fy = ma('SUBTRACT', ma('FRACT', ma('MULTIPLY', ma('ADD', sx.outputs[1], 50), f)), .5)
        fak = ma('LESS_THAN', ma('ADD', ma('MULTIPLY', fx, fx), ma('MULTIPLY', fy, fy)), .045)
    else: fak = ma('MULTIPLY', streif(0, 0), 0)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    cs = [i for i in mx.inputs if i.type == 'RGBA']; L.new(fak, mx.inputs[0]); cs[0].default_value = hexa(grund); cs[1].default_value = hexa(farbe)
    out = [x for x in mx.outputs if x.type == 'RGBA'][0]; L.new(out, b.inputs['Base Color'])
    o = obj('tuch', me, m); o.rotation_euler[2] = rot
    return o

def holz(hell='#b9773f', dunkel='#7c4522', rau=.45, skala=3.2):
    m = mat('holz', hell, rau=rau, bump=.12, bump_skala=26)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N[m['b']]
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 3.2, 1); L.new(tc.outputs['Object'], mp.inputs[0])
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = 9; t.inputs['Distortion'].default_value = 1.2; L.new(mp.outputs[0], t.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = hexa(dunkel); r.color_ramp.elements[1].color = hexa(hell)
    L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    return m

def teller(r=1.5, rand='#1d4f9e', pos=(0, 0, 0), h=.2, koerper='#fbf8f1', name='teller'):
    p = mat('porz', koerper, rau=.12, lack=.6, sss=.15, sss_s=.03)
    k = [(0, .05), (r*.58, .05), (r*.66, .075), (r*.72, .13), (r*.82, .165), (r*.95, h), (r*.985, h+.012), (r, h), (r*.985, h-.03), (r*.8, h-.075), (r*.62, 0), (r*.56, -.0), (0, 0)]
    o = dreh(k, p, 128, name, 2); o.location = pos
    if rand:
        rm = mat('rand', rand, rau=.12, lack=.6)
        q = dreh([(r*.955, h+.004), (r*.985, h+.0165), (r*1.004, h+.002), (r*.99, h-.032)], rm, 128, 'rand', 2); q.location = pos
    return o

def schale(r=1.3, h=.62, rand='#1d4f9e', koerper='#fbf8f1', pos=(0, 0, 0)):
    p = mat('porz', koerper, rau=.12, lack=.6, sss=.12, sss_s=.03)
    k = [(0, .08), (r*.35, .08), (r*.62, .16), (r*.84, .33), (r*.96, h-.04), (r*.985, h), (r*1.01, h), (r*1.0, h-.06), (r*.89, .3), (r*.66, .1), (r*.42, 0), (0, 0)]
    o = dreh(k, p, 128, 'schale', 2); o.location = pos
    if rand:
        q = dreh([(r*.972, h-.02), (r*.985, h+.012), (r*1.008, h+.012), (r*1.02, h-.03)], mat('rand', rand, rau=.12, lack=.6), 128, 'rand', 2); q.location = pos
    return o

def scheibe(r, m, z=0, welle=.0, seg=96, name='scheibe', rand=.03, f=2.2):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    ringe = 28; vs = [[bm.verts.new((0, 0, 0))]]
    for i in range(1, ringe+1):
        rr = r*i/ringe; vs.append([bm.verts.new((rr*math.cos(2*math.pi*j/seg), rr*math.sin(2*math.pi*j/seg), 0)) for j in range(seg)])
    for j in range(seg): bm.faces.new((vs[0][0], vs[1][j], vs[1][(j+1) % seg]))
    for i in range(1, ringe):
        for j in range(seg): bm.faces.new((vs[i][j], vs[i+1][j], vs[i+1][(j+1) % seg], vs[i][(j+1) % seg]))
    off = Vector((random.random()*50, random.random()*50, 0))
    for i, ring in enumerate(vs):
        for v in ring:
            v.co.z = z+welle*noise.noise(Vector((v.co.x*f, v.co.y*f, 0))+off)+(rand*(1 if i == ringe else 0))
    bm.normal_update(); bm.to_mesh(me); bm.free()
    return obj(name, me, m)

def blatt(m, l=.5, b=.28, pos=(0, 0, 0), rot=(0, 0, 0), wolb=.25, name='blatt'):
    me = bpy.data.meshes.new(name); vs = []; fs = []; n, k = 14, 8
    for i in range(n+1):
        t = i/n; w = b*math.sin(math.pi*t**.8)**.8*(1-.25*t)
        for j in range(k+1):
            s = j/k*2-1
            vs.append((t*l-l/2, s*w*.5, wolb*l*(math.sin(math.pi*t)*.35)-abs(s)**1.5*w*.28*-1*wolb*2+.006*math.sin(t*22)*abs(s)))
    for i in range(n):
        for j in range(k): a = i*(k+1)+j; fs.append((a, a+1, a+k+2, a+k+1))
    me.from_pydata(vs, [], fs); me.update()
    o = obj(name, me, m); o.location = pos; o.rotation_euler = rot
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .008
    return o

def flaeche(name, pos, ziel, gr, st, farbe='#ffffff'):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = st; l.size = gr; l.color = hexa(farbe)[:3]
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(ziel)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o

def licht(art='abend'):
    if art == 'abend':
        welt('#ffd9ae', .32)
        flaeche('key', (-4.5, 3.6, 5.2), (0, 0, 0), 2.2, 620, '#ffd9a8')
        flaeche('fill', (5, -2, 4), (0, 0, 0), 4, 120, '#cfe0ff')
    elif art == 'tag':
        welt('#eaf2ff', .6)
        flaeche('key', (-4.5, 4, 5.5), (0, 0, 0), 3, 620, '#fff4e2')
        flaeche('fill', (5, -3, 4), (0, 0, 0), 5, 120, '#e8f0ff')

def kamera(ziel=(0, 0, .2), abstand=6, elev=58, azim=-90, mm=50, blende=2.8, fokus=None, blitz=0, ortho=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    e, a = math.radians(elev), math.radians(azim)
    o.location = Vector(ziel)+Vector((math.cos(e)*math.cos(a), math.cos(e)*math.sin(a), math.sin(e)))*abstand
    o.rotation_euler = (Vector(ziel)-o.location).to_track_quat('-Z', 'Y').to_euler()
    c.lens = mm
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    if blende: c.dof.use_dof = True; c.dof.focus_distance = fokus or abstand; c.dof.aperture_fstop = blende/10
    bpy.context.scene.camera = o
    if blitz:
        l = bpy.data.lights.new('blitz', 'AREA'); l.size = .5; l.energy = blitz
        q = bpy.data.objects.new('blitz', l); bpy.context.scene.collection.objects.link(q); q.location = o.location+Vector((.5, 0, .6)); q.rotation_euler = o.rotation_euler
    return o

def rendern(name, px=800, spp=56, py=None, transparent=False, exp=0):
    s = bpy.context.scene; s.render.resolution_x = px; s.render.resolution_y = py or px; s.render.resolution_percentage = 100
    s.cycles.samples = spp; s.render.film_transparent = transparent; s.view_settings.exposure = exp
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.render.filepath = os.path.join(OUT, name+'.png'); t = time.time()
    bpy.ops.render.render(write_still=True); print('FERTIG', name, round(time.time()-t, 1), 's', flush=True)
