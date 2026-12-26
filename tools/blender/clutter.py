"""Smaller things of the streets: kiosk, lottery booth, lit poster, planters, menu board, electric scooter, parking meter, cabinet, pigeon.
Runs inside Blender in the scene "Scene"; writes models/clutter.glb, which tools/assets/pack.py turns into what the game loads. Set ROOT to the folder of the repository."""
import bpy, math
from mathutils import Vector
ROOT='/path/to/madrid-bike'
SC=bpy.data.scenes['Scene']
V=[];F=[];M=[];S=[];MATS=[];T=[0,0,1,0]
TONES={'iron':(.022,.026,.024,.5,.3),'grey':(.2,.205,.21,.45,.6),'steel':(.5,.51,.52,.3,1),'black':(.018,.018,.02,.5,0),'white':(.7,.7,.68,.4,0),'wood':(.23,.115,.05,.6,0),'stone':(.38,.36,.33,.8,0),'glass':(.03,.035,.04,.08,0),'ad':(.6,.6,.6,.2,0),'milk':(.7,.68,.62,.3,0),'canvas':(.6,.6,.6,.85,0),
'bottle':(.012,.052,.034,.36,.1),'booth':(.02,.13,.06,.4,0),'blue':(.012,.07,.26,.4,0),'rubber':(.02,.02,.02,.9,0),'teal':(.02,.33,.3,.35,0),'leaf':(.05,.095,.022,.65,0),'leafy':(.1,.15,.03,.65,0),'bloom':(.55,.05,.06,.6,0),'earth':(.05,.035,.025,.95,0),'terra':(.36,.13,.06,.8,0),'slate':(.05,.053,.06,.7,0),'chalk':(.5,.49,.46,.9,0),'red':(.45,.02,.015,.4,0),'pigeon':(.13,.14,.17,.7,0),'neck':(.03,.09,.075,.35,.3),'wing':(.24,.25,.28,.75,0),'pink':(.42,.12,.09,.6,0)}
def mat(name):
    m=bpy.data.materials.get('c_'+name) or bpy.data.materials.new('c_'+name)
    r,g,b,rough,metal=TONES[name]; m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=(r,g,b,1); n.inputs['Roughness'].default_value=rough; n.inputs['Metallic'].default_value=metal
    return m
def begin():
    for l in (V,F,M,S,MATS): l.clear()
    at()
def at(cx=0,co=0,deg=0):
    T[:]=[cx,co,math.cos(math.radians(deg)),math.sin(math.radians(deg))]
def face(pts,m,smooth=False):
    n=len(V); cx,co,c,s=T
    for x,u,o in pts: V.append((cx+x*c+o*s,-(co+o*c-x*s),u))
    F.append(tuple(range(n,n+len(pts))))
    if m not in MATS: MATS.append(m)
    M.append(MATS.index(m)); S.append(smooth)
def box(x0,x1,u0,u1,o0,o1,m,skip=''):
    if 'f' not in skip: face([(x0,u0,o1),(x1,u0,o1),(x1,u1,o1),(x0,u1,o1)],m)
    if 'r' not in skip: face([(x1,u0,o1),(x1,u0,o0),(x1,u1,o0),(x1,u1,o1)],m)
    if 'l' not in skip: face([(x0,u0,o0),(x0,u0,o1),(x0,u1,o1),(x0,u1,o0)],m)
    if 't' not in skip: face([(x0,u1,o1),(x1,u1,o1),(x1,u1,o0),(x0,u1,o0)],m)
    if 'd' not in skip: face([(x0,u0,o0),(x1,u0,o0),(x1,u0,o1),(x0,u0,o1)],m)
    if 'b' not in skip: face([(x1,u0,o0),(x0,u0,o0),(x0,u1,o0),(x1,u1,o0)],m)
def lathe(pr,cx,co,seg,m,smooth=True):
    ang=[2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def tube(path,r,seg,m):
    """A round bar along points (x, u, o)."""
    P=[Vector(p) for p in path]; rings=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); a=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized(); b=d.cross(a)
        rings.append([tuple(p+a*r*math.cos(2*math.pi*k/seg)+b*r*math.sin(2*math.pi*k/seg)) for k in range(seg)])
    for A,B in zip(rings,rings[1:]):
        for k in range(seg): face([A[k],B[k],B[(k+1)%seg],A[(k+1)%seg]],m,True)
    face(rings[0],m); face(rings[-1][::-1],m)
def wheel(x,u,o,r,w,m,rim):
    seg=16; ang=[2*math.pi*i/seg for i in range(seg+1)]
    for p,q in zip(ang,ang[1:]):
        a=(math.sin(p),math.cos(p)); b=(math.sin(q),math.cos(q))
        face([(x-w,u+r*a[1],o+r*a[0]),(x+w,u+r*a[1],o+r*a[0]),(x+w,u+r*b[1],o+r*b[0]),(x-w,u+r*b[1],o+r*b[0])],m,True)
        for s in (1,-1):
            k=.62*r; pts=[(x+s*w,u+r*a[1],o+r*a[0]),(x+s*w,u+k*a[1],o+k*a[0]),(x+s*w,u+k*b[1],o+k*b[0]),(x+s*w,u+r*b[1],o+r*b[0])]; face(pts if s>0 else pts[::-1],m)
            pts=[(x+s*w*.8,u,o),(x+s*w*.8,u+k*b[1],o+k*b[0]),(x+s*w*.8,u+k*a[1],o+k*a[0])]; face(pts if s>0 else pts[::-1],rim)
def rnd(k): return (math.sin(k*127.1+311.7)*43758.5453)%1
def bush(n,cx,cu,co,rx,ru,ro,size,seed,flowers=0):
    """Leaves in all directions over an egg, denser at the rim."""
    for i in range(n):
        a=2*math.pi*rnd(seed+i*3); h=2*rnd(seed+i*3+1)-1; k=.72+.32*rnd(seed+i*3+2); f=math.sqrt(1-h*h)
        c=Vector((cx+rx*k*f*math.cos(a),cu+ru*k*h,co+ro*k*f*math.sin(a)))
        d=Vector((f*math.cos(a),h+.5,f*math.sin(a))).normalized(); t=d.cross(Vector((rnd(i+seed)-.5,rnd(i*2+seed)-.5,rnd(i*5+seed)-.5))).normalized(); b=d.cross(t)
        s=size*(.6+.7*rnd(i*7+seed)); m='bloom' if rnd(i*11+seed)<flowers else ('leaf' if rnd(i*13+seed)<.55 else 'leafy'); q=d*s*.35
        face([tuple(c-t*s*.45),tuple(c-b*s*.9+q*-1),tuple(c+t*s*.45),tuple(c+b*s*.9-q)],m,True)
def make(name):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(mat(m))
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); COL.objects.link(o); print(name,'tris',sum(len(f)-2 for f in F)); return o
COL=bpy.data.collections.get('clutter') or bpy.data.collections.new('clutter')
if COL.name not in SC.collection.children: SC.collection.children.link(COL)

# The newspaper kiosk: dark green iron, a wide roof, papers all over its front, posters on its sides.
begin()
box(-1.6,1.6,0,.16,-1.05,1.05,'stone','d')
for x in (-1.5,1.5):
    for o in (-.95,.95): box(x-.07,x+.07,.16,2.55,o-.07,o+.07,'bottle','td')
box(-1.45,1.45,.16,2.5,-.98,-.9,'bottle'); box(-1.45,1.45,.16,.95,.6,.9,'bottle','d'); box(-1.5,1.5,.95,1.02,.5,1.12,'steel')
box(-1.45,1.45,2.3,2.55,.86,.96,'bottle'); box(-1.45,1.45,1.02,2.3,-.86,-.84,'milk','lrtdb')
for s in (-1,1):
    box(min(s*1.43,s*1.5),max(s*1.43,s*1.5),.16,2.5,-.9,.9,'bottle')
    x=s*1.53; pts=[(x,.5,.68),(x,.5,-.68),(x,2.25,-.68),(x,2.25,.68)]; face(pts if s>0 else pts[::-1],'ad')
    for o in (-.7,.7): box(x-.03,x+.03,.45,2.3,o-.03,o+.03,'iron')
# Papers and magazines on the counter, hung up at the sides and in rows below.
for r in range(3):
    for k in range(9):
        x=-1.28+k*.32; u=.3+r*.215
        face([(x-.12,u,.93),(x+.12,u,.93),(x+.12,u+.19,.915),(x-.12,u+.19,.915)],('ad','canvas','white','bloom','blue','chalk')[(k*5+r*2)%6])
for k in range(11):
    x=-1.32+k*.264; face([(x-.105,1.03,1.05),(x+.105,1.03,1.05),(x+.105,1.06,.78),(x-.105,1.06,.78)],('white','canvas','chalk','bloom','blue','teal')[(k*7)%6])
for s in (-1,1):
    for r in range(5):
        for k in range(3):
            x=s*(1.32-k*.23); u=1.12+r*.23; face([(x-.1,u,.8),(x+.1,u,.8),(x+.1,u+.2,.8),(x-.1,u+.2,.8)],('canvas','white','bloom','ad','blue','teal','chalk')[(k*3+r*5+(s>0))%7])
box(-1.85,1.85,2.55,2.68,-1.3,1.45,'bottle'); box(-1.8,1.8,2.52,2.56,1.0,1.4,'milk','tblr')
for (a,b,u0,u1) in ((1.7,1.18,2.68,2.86),(1.45,.93,2.86,3.0)): box(-a,a,u0,u1,-b,b,'bottle','d')
box(-1.1,1.1,2.7,2.98,1.2,1.24,'white')
make('kiosk')

# The booth of the lottery seller.
begin(); lathe([(.78,0),(.78,.1),(.7,.12),(.7,.98)],0,0,8,'booth',False); lathe([(.68,.98),(.68,2.02)],0,0,8,'glass',False)
for k in range(8): a=k*math.pi/4; tube([(.7*math.sin(a),.95,.7*math.cos(a)),(.7*math.sin(a),2.06,.7*math.cos(a))],.028,5,'booth')
lathe([(.74,.96),(.74,1.0)],0,0,8,'steel',False); lathe([(.7,2.02),(.86,2.08),(.9,2.3),(.84,2.34),(.5,2.52),(0,2.58)],0,0,8,'booth',False)
at(0,0,22.5)
for k in range(5): x=-.2+k*.1; face([(x-.042,1.05,.655),(x+.042,1.05,.655),(x+.042,1.32,.655),(x-.042,1.32,.655)],('white','bloom','canvas','teal','white')[k])
make('booth')

# A poster behind glass on a foot, lit from inside.
begin(); box(-.2,.2,0,.5,-.09,.09,'grey','td'); box(-.66,.66,.45,2.6,-.11,.11,'grey')
for s in (1,-1):
    pts=[(-.58,.55,s*.115),(.58,.55,s*.115),(.58,2.45,s*.115),(-.58,2.45,s*.115)]; face(pts if s>0 else pts[::-1],'ad')
box(-.7,.7,2.6,2.68,-.13,.13,'steel'); make('mupi')

# A square pot with a bush, and a trough with a hedge and flowers.
begin(); box(-.3,.3,0,.62,-.3,.3,'iron','td'); box(-.33,.33,.56,.64,-.33,.33,'iron','d'); face([(-.27,.645,.27),(.27,.645,.27),(.27,.645,-.27),(-.27,.645,-.27)],'earth')
tube([(0,.6,0),(.02,.95,.01)],.025,5,'wood'); bush(230,0,1.12,0,.4,.5,.4,.12,3); make('pot')
begin(); lathe([(.19,0),(.21,.02),(.27,.4),(.31,.42),(.31,.5),(.27,.5),(.25,.44),(0,.44)],0,0,14,'terra'); bush(170,0,.72,0,.34,.3,.34,.1,41,.22); make('jar')
begin(); box(-.95,.95,.05,.6,-.27,.27,'wood','td'); box(-.99,.99,.55,.63,-.31,.31,'iron','d'); box(-.9,-.8,0,.05,-.2,.2,'iron','t'); box(.8,.9,0,.05,-.2,.2,'iron','t')
for u in (.18,.32,.46): box(-.953,.953,u,u+.012,-.273,.273,'black','td')
face([(-.92,.635,.24),(.92,.635,.24),(.92,.635,-.24),(-.92,.635,-.24)],'earth')
for k in range(4): bush(110,-.68+k*.45,.86,0,.34,.3,.3,.11,100+k*50,.16)
make('planter')

# The board of a bar with the dishes of the day in chalk.
begin()
for s in (1,-1):
    a=(0,0,s*.27),(0,1.08,s*.03)
    for x in (-.3,.3): tube([(x,0,s*.27),(x,1.1,s*.03)],.02,4,'wood')
    for f,x0,x1,m,lift in ((.12,-.29,.29,'slate',0),):
        lo=.12; hi=1.02; o0=s*(.27-.24*lo/1.1+.006); o1=s*(.27-.24*hi/1.1+.006); pts=[(x0,lo,o0),(x1,lo,o0),(x1,hi,o1),(x0,hi,o1)]; face(pts if s>0 else pts[::-1],m)
    for r in range(8):
        u=.92-r*.095; w=(.36 if r==0 else .2+.28*rnd(r*3+s)); h=.034 if r==0 else .016; o=s*(.27-.24*u/1.1+.011); oo=s*(.27-.24*(u+h)/1.1+.011); x0=-w/2 if r==0 else -.23
        pts=[(x0,u,o),(x0+w,u,o),(x0+w,u+h,oo),(x0,u+h,oo)]; face(pts if s>0 else pts[::-1],'chalk')
make('menu')

# An electric scooter for hire, on its stand.
begin(); wheel(0,.11,-.5,.11,.022,'rubber','grey'); wheel(0,.11,.48,.11,.022,'rubber','grey')
box(-.075,.075,.1,.165,-.3,.36,'black'); box(-.065,.065,.165,.17,-.26,.32,'rubber','d'); box(-.03,.03,.14,.24,.36,.6,'teal'); box(-.045,.045,.2,.225,.38,.6,'black')
tube([(0,.13,-.3),(0,.2,-.42),(0,.3,-.47)],.028,6,'teal'); tube([(0,.11,-.5),(0,.3,-.47),(0,1.08,-.35)],.024,8,'teal'); tube([(-.24,1.08,-.33),(0,1.1,-.35),(.24,1.08,-.33)],.013,6,'black')
for x in (-.2,.2): tube([(x-.045,1.083,-.331),(x+.045,1.083,-.331)],.019,6,'rubber')
box(-.03,.03,1.09,1.13,-.38,-.31,'black'); box(-.03,.03,.92,.98,-.42,-.38,'milk'); tube([(-.02,.13,.12),(-.13,.0,.16)],.009,5,'steel'); make('kick')

# The machine where one pays for parking.
begin(); box(-.14,.14,0,.04,-.12,.12,'stone','d'); box(-.115,.115,.04,1.42,-.09,.09,'grey','td'); box(-.13,.13,1.42,1.5,-.1,.1,'blue')
face([(-.08,1.12,.092),(.08,1.12,.092),(.08,1.28,.092),(-.08,1.28,.092)],'glass'); face([(-.08,.86,.092),(.08,.86,.092),(.08,1.06,.092),(-.08,1.06,.092)],'steel'); face([(-.1,1.32,.092),(.1,1.32,.092),(.1,1.4,.092),(-.1,1.4,.092)],'blue')
tube([(0,1.5,0),(0,1.72,0)],.02,6,'grey'); face([(-.16,1.7,.1),(.16,1.7,.1),(.16,1.82,-.08),(-.16,1.82,-.08)],'glass'); face([(.16,1.695,.1),(-.16,1.695,.1),(-.16,1.815,-.08),(.16,1.815,-.08)],'grey'); make('meter')

# A cabinet for cables, with what people stuck on it.
begin(); box(-.55,.55,0,.12,-.2,.2,'stone','d'); box(-.52,.52,.12,1.28,-.18,.18,'grey','d'); box(-.55,.55,1.28,1.34,-.21,.21,'grey')
box(-.005,.005,.16,1.25,.18,.184,'black','b'); box(.05,.075,.65,.8,.18,.2,'black','b')
for x,u,w,h,m in ((-.32,.7,.2,.28,'ad'),(-.12,.45,.12,.16,'canvas'),(.3,.95,.16,.2,'white'),(.32,.5,.22,.3,'ad')): face([(x-w/2,u,.186),(x+w/2,u,.186),(x+w/2,u+h,.186),(x-w/2,u+h,.186)],m)
make('cabinet')

# A pigeon, pecking.
begin()
def egg(cx,cu,co,rx,ru,ro,m,seg=8,rows=5,tilt=0):
    c,s=math.cos(tilt),math.sin(tilt)
    g=[[(cx+rx*math.sin(math.pi*i/rows)*math.cos(2*math.pi*k/seg),cu+ru*math.sin(math.pi*i/rows)*math.sin(2*math.pi*k/seg)*c+ro*math.cos(math.pi*i/rows)*s,co+ro*math.cos(math.pi*i/rows)*c-ru*math.sin(math.pi*i/rows)*math.sin(2*math.pi*k/seg)*s) for k in range(seg)] for i in range(rows+1)]
    for i in range(rows):
        for k in range(seg):
            q=[g[i][k],g[i+1][k],g[i+1][(k+1)%seg],g[i][(k+1)%seg]]
            if i==0: q=q[:3]
            elif i==rows-1: q=[q[0],q[1],q[3]]
            face(q[::-1],m,True)
egg(0,.12,0,.055,.055,.12,'pigeon',8,6,-.12); egg(0,.19,.105,.032,.06,.032,'neck',7,4,.2); egg(0,.245,.125,.024,.024,.03,'pigeon',7,4)
face([(-.006,.243,.15),(.006,.243,.15),(0,.236,.175)],'black')
for s in (1,-1):
    pts=[(s*.05,.155,.07),(s*.06,.115,.02),(s*.035,.13,-.15),(s*.03,.165,-.05)]; face(pts if s<0 else pts[::-1],'wing',True)
    tube([(s*.02,.075,.01),(s*.022,.0,.02)],.004,3,'pink')
face([(-.03,.125,-.09),(.03,.125,-.09),(.035,.115,-.2),(-.035,.115,-.2)],'wing'); face([(.03,.123,-.09),(-.03,.123,-.09),(-.035,.113,-.2),(.035,.113,-.2)],'pigeon'); make('pigeon')

with bpy.context.temp_override(scene=SC,view_layer=SC.view_layers[0]):
    SC.view_layers[0].update()
    bpy.ops.export_scene.gltf(filepath=ROOT+'/models/clutter.glb',collection='clutter',export_format='GLB',export_texcoords=False,export_animations=False,export_yup=True,export_apply=True)
