"""The storeys, the portal and the crown of the Edificio España. Runs inside Blender with models/workshop.blend open; every script here stands alone, because Blender runs them one at a time."""
import bpy, math
SC=bpy.data.scenes['Scene']
V=[];F=[];M=[];S=[];MATS=[];T=[0,0,1,0,0]
def begin():
    for l in (V,F,M,S,MATS): l.clear()
    at()
def at(cx=0,co=0,deg=0,d=0):
    T[:]=[cx,co,math.cos(math.radians(deg)),math.sin(math.radians(deg)),d]
def face(pts,m,smooth=False):
    n=len(V); cx,co,c,s,d=T
    for x,u,o in pts: o+=d; V.append((cx+x*c+o*s,-(co+o*c-x*s),u))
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
def ext(pr,x0,x1,m,caps=False):
    for (u0,o0),(u1,o1) in zip(pr,pr[1:]): face([(x0,u0,o0),(x1,u0,o0),(x1,u1,o1),(x0,u1,o1)],m)
    if caps: face([(x1,u,o) for u,o in reversed(pr)],m); face([(x0,u,o) for u,o in pr],m)
def inside(h,a,b,c,d): return h[0]<=a+1e-6 and b<=h[1]+1e-6 and h[2]<=c+1e-6 and d<=h[3]+1e-6
def wall(x0,x1,u0,u1,holes,o,m,cut=()):
    xs=sorted({x0,x1,*[h[i] for h in holes for i in (0,1)]}); us=sorted({u0,u1,*cut,*[h[i] for h in holes for i in (2,3)]})
    for a,b in zip(xs,xs[1:]):
        for c,d in zip(us,us[1:]):
            if not any([inside(h,a,b,c,d) for h in holes]): face([(a,c,o),(b,c,o),(b,d,o),(a,d,o)],m)
def window(a,b,c,d,o,dep,m,frame='frame',cols=2,rows=(),t=.07):
    i=o-dep
    face([(a,c,o),(a,c,i),(a,d,i),(a,d,o)],m); face([(b,c,i),(b,c,o),(b,d,o),(b,d,i)],m)
    face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m); face([(a,d,i),(b,d,i),(b,d,o),(a,d,o)],m)
    face([(a,c,i),(b,c,i),(b,d,i),(a,d,i)],'glass')
    for x in [a+t/2,b-t/2]+[a+(b-a)*q/cols for q in range(1,cols)]: box(x-t/2,x+t/2,c,d,i,i+.07,frame,'btd')
    for u in [c+t/2,d-t/2]+[c+(d-c)*r for r in rows]: box(a,b,u-t/2,u+t/2,i,i+.06,frame,'blr')
def surround(a,b,c,d,o,w,out,m,foot=False):
    box(a-w,a,c,d+w,o,o+out,m,'bd'); box(b,b+w,c,d+w,o,o+out,m,'bd'); box(a,b,d,d+w,o,o+out,m,'blr')
    if foot: box(a-w-.08,b+w+.08,c-.2,c,o,o+out+.12,m,'b')
def lathe(pr,cx,co,seg,m,smooth=True,turn=0):
    ang=[turn+2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def flat(pts,o0,o1,m):
    face([(x,u,o1) for x,u in pts],m)
    for (a,b),(c,d) in zip(pts,pts[1:]+pts[:1]): face([(a,b,o1),(a,b,o0),(c,d,o0),(c,d,o1)],m)
def make(name,x=0,y=0):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); bpy.data.collections['landmarks'].objects.link(o); o.location=(x,y,0)
    print(name,'tris',sum([len(f)-2 for f in F])); return o
def mat(name,c,rough,metal=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=(*c,1); n.inputs['Roughness'].default_value=rough; n.inputs['Metallic'].default_value=metal
# ----
mat('white',(.6,.575,.52),.82); mat('redbrick',(.29,.135,.075),.88); mat('greystone',(.33,.325,.31),.75); mat('steel',(.1,.1,.105),.4,.6)
W=3.55; H=W/2
def baluster_row(x0,x1,u,o,n,m='white'):
    box(x0,x1,u,u+.16,o-.36,o,m,'brl'); box(x0,x1,u+.98,u+1.16,o-.4,o+.04,m,'rl')
    for i in range(n): x=x0+(x1-x0)*(i+.5)/n; lathe([(.07,u+.16),(.11,u+.4),(.055,u+.75),(.09,u+.98)],x,o-.18,5,m)
def rail(x0,x1,u,o,n):
    box(x0,x1,u+1.0,u+1.05,o-.03,o+.03,'iron','lr'); box(x0,x1,u+.08,u+.11,o-.02,o+.02,'iron','lr')
    for i in range(n): x=x0+(x1-x0)*(i+.5)/n; box(x-.012,x+.012,u+.1,u+1.0,o-.012,o+.012,'iron','btd')
# two storeys of grey stone: a shop window with its fascia, a low window over it
begin()
wall(-H,H,-2.5,8.4,[(-1.35,1.35,.45,4.6),(-1.25,1.25,6.0,7.5)],0,'greystone',(0,))
window(-1.35,1.35,.45,4.6,0,.55,'greystone','steel',2,(.78,),.09); window(-1.25,1.25,6.0,7.5,0,.4,'greystone','steel',3)
box(-1.35,1.35,3.72,4.25,-.5,-.12,'jet','b')
for s in (-1,1): a,b=sorted((s*H,s*(H-.3))); box(a,b,0,5.2,0,.14,'greystone','b'+('r' if s>0 else 'l')+'d')
ext([(5.1,0),(5.15,.2),(5.35,.3),(5.5,.3),(5.5,0)],-H,H,'greystone'); ext([(0,.14),(.42,.14),(.45,0)],-H,H,'greystone')
ext([(7.9,0),(7.95,.16),(8.1,.45),(8.25,.5),(8.4,.5),(8.4,0)],-H,H,'white')
make('esp_shop',600,0)
# the main floor: tall windows under gables, a running balcony
def noble(name,gable):
    begin(); wall(-H,H,0,6.2,[(-.72,.72,.12,3.9)],0,'white',(5.1,)); window(-.72,.72,.12,3.9,0,.42,'white','frame',2,(.72,))
    surround(-.72,.72,.12,3.9,0,.24,.13,'white')
    if gable: flat([(-1.2,4.25),(1.2,4.25),(1.2,4.42),(0,5.0),(-1.2,4.42)],0,.34,'white')
    else: ext([(4.2,0),(4.25,.2),(4.45,.36),(4.55,.36),(4.55,0)],-1.2,1.2,'white',True)
    for s in (-1,1): box(s*.98-.12,s*.98+.12,3.75,4.25,0,.24,'white','bt')
    box(-H,H,0,.1,0,.95,'white','blrd'); face([(-H,0,.95),(H,0,.95),(H,-.12,.0),(-H,-.12,.0)][::-1],'white'); rail(-H,H,.1,.9,14)
    ext([(5.55,0),(5.6,.1),(5.75,.22),(5.95,.24),(5.95,0)],-H,H,'white')
    make(name,604 if gable else 608,0)
noble('esp_noble_a',True); noble('esp_noble_b',False)
# storeys
def storey(name,m,x):
    begin(); a,b,c,d=-.86,.86,1.0,2.62; wall(-H,H,0,3.75,[(a,b,c,d)],0,m); window(a,b,c,d,0,.3,'white','frame',2)
    surround(a,b,c,d,0,.17,.07,'white',True); make(name,x,0)
storey('esp_white','white',612); storey('esp_brick','redbrick',616)
begin(); a,b,c,d=-.72,.72,.95,2.7; wall(-H+.32,H-.32,0,3.75,[(a,b,c,d)],0,'redbrick'); window(a,b,c,d,0,.3,'white','frame',2); surround(a,b,c,d,0,.16,.07,'white',True)
for s in (-1,1): x0,x1=sorted((s*H,s*(H-.32))); box(x0,x1,0,3.75,-.02,.2,'white','btd'+('r' if s>0 else 'l'))
make('esp_tower',620,0)
# the crown of the middle block: a cornice, a storey, a second cornice with a storey behind its parapet
def balcony(u,o): box(-1.05,1.05,u-.1,u,0,o,'white','b'); rail(-1.05,1.05,u,o-.05,9)
begin(); wall(-H,H,0,8.6,[(-.72,.72,1.35,3.7),(-.72,.72,5.75,7.35)],0,'white',(.8,4.3))
ext([(0,0),(.05,.18),(.3,.24),(.4,.55),(.62,.72),(.8,.72),(.8,0)],-H,H,'white')
window(-.72,.72,1.35,3.7,0,.35,'white','frame',2); surround(-.72,.72,1.35,3.7,0,.2,.1,'white'); balcony(1.35,.5)
ext([(4.45,0),(4.5,.2),(4.75,.28),(4.85,.7),(5.1,.85),(5.25,.85),(5.25,0)],-H,H,'white')
for i in range(5): x=-H+(i+.5)*W/5; box(x-.12,x+.12,4.5,4.84,.2,.62,'white','bt')
window(-.72,.72,5.75,7.35,0,.3,'white','frame',2); surround(-.72,.72,5.75,7.35,0,.18,.09,'white',True)
ext([(7.8,0),(7.85,.16),(8.05,.22),(8.2,.55),(8.45,.68),(8.6,.68),(8.6,-.1)],-H,H,'white'); baluster_row(-H,H-.5,8.6,.45,8); box(H-.5,H,8.6,9.85,0,.5,'white','r'); lathe([(.12,9.85),(.2,10.0),(.24,10.2),(.1,10.45),(.05,10.7),(0,10.9)],H-.25,.25,6,'white')
make('esp_head',624,0)
# the top storey of the wings: a balcony on brackets all round, windows, the parapet
begin(); wall(-H,H,0,8.0,[(-.78,.78,1.4,3.9),(-.7,.7,5.2,6.5)],0,'white',(.9,4.5))
ext([(0,0),(.05,.2),(.35,.3),(.55,.95),(.75,1.05),(.9,1.05),(.9,0)],-H,H,'white')
for i in range(4): x=-H+(i+.5)*W/4; ext([(.02,.28),(.15,.6),(.5,.92),(.5,.28)],x-.13,x+.13,'white',True)
rail(-H,H,.9,.98,12); window(-.78,.78,1.4,3.9,0,.35,'white','frame',2,(.7,)); surround(-.78,.78,1.4,3.9,0,.2,.1,'white')
ext([(4.55,0),(4.6,.2),(4.8,.4),(4.95,.4),(4.95,0)],-H,H,'white'); window(-.7,.7,5.2,6.5,0,.3,'white','frame',2)
ext([(7.1,0),(7.15,.2),(7.4,.28),(7.5,.6),(7.8,.75),(8.0,.75),(8.0,-.1)],-H,H,'white'); baluster_row(-H,H-.5,8.0,.5,8); box(H-.5,H,8.0,9.25,.05,.55,'white','r'); lathe([(.12,9.25),(.2,9.4),(.24,9.6),(.1,9.85),(0,10.2)],H-.25,.3,6,'white')
make('esp_wing',628,0)
# the crown of the tower: a heavy cornice, wide windows, the terrace
begin(); wall(-H,H,0,8.2,[(-1.5,1.5,3.3,5.6)],0,'white',(1.0,))
ext([(0,.2),(.1,.3),(.4,.4),(.6,1.0),(.85,1.2),(1.1,1.2),(1.1,0)],-H,H,'white')
for i in range(5): x=-H+(i+.5)*W/5; box(x-.14,x+.14,.2,.62,.3,.95,'white','bt')
window(-1.5,1.5,3.3,5.6,0,.5,'white','steel',2); ext([(2.75,0),(2.8,.14),(3.1,.14),(3.12,0)],-H,H,'white')
for s in (-1,1): x0,x1=sorted((s*H,s*(H-.24))); box(x0,x1,1.1,6.6,0,.18,'white','btd'+('r' if s>0 else 'l'))
ext([(6.6,0),(6.65,.25),(7.0,.3),(7.15,.8),(7.6,1.0),(8.2,1.0),(8.2,-.1)],-H,H,'white'); baluster_row(-H,H-.5,8.2,.75,8); box(H-.5,H,8.2,9.45,.3,.8,'white','r')
make('esp_crest',632,0)
# a pinnacle for the corners
begin(); box(-.6,.6,-.3,1.5,-.6,.6,'white','d'); box(-.72,.72,1.5,1.7,-.72,.72,'white'); lathe([(.5,1.7),(.62,2.0),(.42,2.3),(.5,2.6),(.3,4.2),(.38,4.4),(.36,4.7),(.14,5.1),(.2,5.35),(0,5.7)],0,0,8,'white'); make('esp_pin',636,0)
# the portal: three bays of grey stone, four storeys, scrolls and a niche with its saint over it
begin(); G='greystone'; p=.9; X=(-3.9,0,3.9); hw=6.3
holes=[(x-.95,x+.95,8.9,12.6) for x in X]+[(x-.85,x+.85,14.4,17.2) for x in X]+[(x-.8,x+.8,18.9,21.4) for x in X]+[(x-1.2,x+1.2,0,5.0) for x in X]
wall(-hw,hw,-2.5,22.6,holes,p,G,(0,6.6,8.0,13.4,18.0)); box(-hw,hw,-2.5,22.6,0,p,G,'fbd')
for x in X:
    window(x-1.2,x+1.2,0,5.0,p,.9,G,'bronze',2,(.62,),.12); surround(x-1.2,x+1.2,0,5.0,p,.3,.14,G)
    window(x-.95,x+.95,8.9,12.6,p,.5,G,'frame',2,(.7,)); surround(x-.95,x+.95,8.9,12.6,p,.26,.2,G)
    window(x-.85,x+.85,14.4,17.2,p,.45,G,'frame',2,(.7,)); surround(x-.85,x+.85,14.4,17.2,p,.24,.18,G,True)
    window(x-.8,x+.8,18.9,21.4,p,.45,G,'frame',2,(.7,)); surround(x-.8,x+.8,18.9,21.4,p,.24,.18,G,True)
    for u,w in ((12.95,1.5),(17.5,1.35),(21.7,1.2)):
        A=[(w*math.cos(t),.75*math.sin(t)) for t in [math.pi*i/8 for i in range(9)]]
        for (a,b),(c,d) in zip(A,A[1:]): face([(x+a,u+b,p+.45),(x+a*.8,u+b*.62,p+.45),(x+c*.8,u+d*.62,p+.45),(x+c,u+d,p+.45)],G); face([(x+a,u+b,p+.45),(x+c,u+d,p+.45),(x+c,u+d,p),(x+a,u+b,p)],G)
        lathe([(0,u-.1),(.3,u),(.38,u+.35),(.2,u+.7),(0,u+.85)],x,p+.12,8,'white')
    box(x-1.35,x+1.35,8.55,8.75,p,p+.8,G,'b'); rail(x-1.35,x+1.35,8.75,p+.75,12)
for x in (-hw+.4,-1.95,1.95,hw-.4):
    for u0,u1,r in ((8.75,12.9,.28),(14.1,17.5,.25),(18.6,21.5,.22)):
        box(x-.4,x+.4,u0-.5,u0,p,p+.62,G,'b'); lathe([(r*1.25,u0),(r*1.25,u0+.15),(r,u0+.25),(r*1.08,u0+(u1-u0)*.4),(r*.85,u1-.45),(r*1.35,u1-.1),(r*1.4,u1)],x,p+.3,9,G); box(x-.4,x+.4,u1,u1+.3,p,p+.65,G,'b')
    box(x-.42,x+.42,0,6.4,p,p+.5,G,'bd'); box(x-.5,x+.5,0,.9,p,p+.6,G,'bd')
for u,d in ((6.4,.75),(13.2,.7),(17.8,.65),(22.0,.7)): ext([(u,p),(u+.06,p+d*.4),(u+.22,p+d*.5),(u+.34,p+d*.9),(u+.55,p+d),(u+.62,p+d),(u+.62,p)],-hw-.2,hw+.2,G,True)
for s in (-1,1):
    lathe([(.34,22.6),(.5,22.9),(.3,23.2),(.42,23.7),(.12,24.3),(0,24.9)],s*(hw-.4),p,8,'white'); lathe([(.34,22.6),(.5,22.9),(.3,23.2),(.42,23.7),(.12,24.3),(0,24.9)],s*3.6,p,8,'white')
    c=[(1.7,22.6),(3.3,22.6),(3.2,23.1),(2.6,23.3),(2.1,24.0),(1.9,25.0),(1.7,25.0)]; flat([(s*x,u) for x,u in (c if s>0 else c[::-1])],0,p+.15,G)
box(-1.7,1.7,22.6,26.0,0,p,G,'bd'); box(-.85,.85,23.1,25.4,p,p+.03,'dark','b'); surround(-.85,.85,23.1,25.4,p,.3,.3,'white',True); lathe([(.4,23.1),(.45,23.5),(.3,24.2),(.36,24.6),(.14,24.8),(.2,25.05),(0,25.25)],0,p+.35,9,'white')
flat([(-2.1,26.0),(2.1,26.0),(2.1,26.2),(1.0,26.7),(.4,27.5),(-.4,27.5),(-1.0,26.7),(-2.1,26.2)],0,p+.5,'white'); lathe([(.3,27.5),(.36,27.8),(.1,28.2),(0,28.7)],0,.6,8,'white')
make('esp_portal',650,0)
# the block on the very top
begin(); box(-7.0,7.0,0,4.2,-5,3.2,'white','d'); box(-4.0,4.0,4.2,8.6,-4,3.4,'white','d')
for s in (-1,1):
    a,b=sorted((s*7,s*4)); box(a,b,4.2,7.2,-4,2.4,'white','d'); ext([(7.0,2.4),(7.1,2.7),(7.3,2.75),(7.3,-4)],a,b,'white',True)
ext([(4.0,3.2),(4.05,3.5),(4.3,3.6),(4.4,3.6),(4.4,2)],-7.2,7.2,'white',True); ext([(8.3,3.4),(8.4,3.75),(8.7,3.85),(8.8,3.85),(8.8,-4)],-4.3,4.3,'white',True)
A=[(math.sin(2*math.pi*i/20),math.cos(2*math.pi*i/20)) for i in range(20)]
face([(.85*a,6.4+.85*b,3.46) for a,b in A[::-1]],'dark')
for (a,b),(c,d) in zip(A,A[1:]+A[:1]): face([(.85*a,6.4+.85*b,3.45),(1.15*a,6.4+1.15*b,3.62),(1.15*c,6.4+1.15*d,3.62),(.85*c,6.4+.85*d,3.45)],'white')
for x in (-4.6,0,4.6): window(x-.9,x+.9,.6,3.2,3.25,.3,'white','steel',2)
for x,o in ((-3.6,3.2),(3.6,3.2),(-3.6,-3.6),(3.6,-3.6),(-6.6,2),(6.6,2),(-6.6,-3.6),(6.6,-3.6)):
    u=8.8 if abs(x)<4 else 7.3; lathe([(.4,u),(.5,u+.3),(.32,u+.6),(.42,u+1.0),(.2,u+2.0),(.24,u+2.3),(0,u+2.9)],x,o,8,'white')
box(-.07,.07,8.8,14.5,-.07,.07,'iron')
make('esp_crown',668,0)
