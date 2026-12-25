"""The storeys of the Torre de Madrid, of the Capitol with its bands of windows round the prow, and of the Telefónica. Runs inside Blender with models/workshop.blend open; every script here stands alone, because Blender runs them one at a time."""
import bpy, math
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
def cornice(u,h,d,x0,x1,m,o=0,back=0,caps=False): ext([(u,o),(u+.08*h,o+.15*d),(u+.4*h,o+.25*d),(u+.5*h,o+.75*d),(u+.85*h,o+d),(u+h,o+d),(u+h,back)],x0,x1,m,caps)
def rail(x0,x1,u,o,n):
    box(x0,x1,u+1.0,u+1.05,o-.03,o+.03,'iron','lr'); box(x0,x1,u+.08,u+.11,o-.02,o+.02,'iron','lr')
    for i in range(n): x=x0+(x1-x0)*(i+.5)/n; box(x-.012,x+.012,u+.1,u+1.0,o-.012,o+.012,'iron','btd')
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
# ---- Torre de Madrid: pale artificial stone, a fin between every two windows, balconies at the corners
mat('concrete',(.56,.53,.48),.85); mat('limestone',(.52,.47,.385),.8); mat('greystone',(.33,.325,.31),.75); mat('steel',(.1,.1,.105),.4,.6); mat('panel',(.42,.41,.385),.8); mat('red',(.4,.05,.03),.5)
W=3.5; H=W/2
def fins(u0,u1,m='concrete',d=.42):
    for s in (-1,1): a,b=sorted((s*H,s*(H-.27))); box(a,b,u0,u1,0,d,m,'btd'+('r' if s>0 else 'l'))
begin(); wall(-H,H,-2.5,7.4,[(-1.48,1.48,.2,5.2)],0,'greystone',(0,)); window(-1.48,1.48,.2,5.2,0,1.1,'greystone','steel',2,(.62,),.1)
box(-H,H,5.55,5.95,0,2.4,'concrete','blr'); face([(-H,5.55,2.4),(H,5.55,2.4),(H,5.3,0),(-H,5.3,0)],'concrete'); fins(5.95,7.4); make('tor_base',600,60)
begin(); a,b,c,d=-.98,.98,.95,2.55; wall(-H,H,0,3.6,[(a,b,c,d)],0,'concrete'); window(a,b,c,d,0,.32,'concrete','frame',2); box(a-.1,b+.1,c-.12,c,0,.16,'concrete','b'); fins(0,3.6); box(-H+.27,H-.27,0,.2,0,.1,'concrete','blr'); make('tor_floor',604,60)
begin(); a,b,c,d=-1.25,1.25,.12,2.6; wall(-H,H,0,3.6,[(a,b,c,d)],0,'concrete'); window(a,b,c,d,0,.5,'concrete','frame',3)
P=[(-1.72,0),(-1.2,1.3),(1.2,1.3),(1.72,0)]
face([(x,.12,o) for x,o in P[::-1]][::-1],'concrete'); face([(x,-.1,o*.92) for x,o in P[::-1]],'concrete')
for (x0,o0),(x1,o1) in zip(P,P[1:]):
    face([(x0,-.1,o0*.92),(x1,-.1,o1*.92),(x1,.34,o1),(x0,.34,o0)],'concrete')
    for u in (.62,.86,1.1): face([(x0,u,o0),(x1,u,o1),(x1,u+.045,o1),(x0,u+.045,o0)],'iron')
    n=4 if o0==o1 else 2
    for i in range(n+1): t=i/n; x,o=x0+(x1-x0)*t,o0+(o1-o0)*t; box(x-.02,x+.02,.3,1.14,o-.02,o+.02,'iron','btd')
make('tor_balcony',608,60)
begin(); wall(-H,H,0,6.0,[(-1.45,1.45,1.35,3.9)],0,'concrete'); window(-1.45,1.45,1.35,3.9,0,.35,'concrete','frame',2); box(-H,H,0,.25,0,1.3,'concrete','blr'); rail(-H,H,.25,1.2,10)
ext([(4.5,0),(4.9,1.1),(5.35,2.1),(5.55,2.1),(6.0,1.6),(6.0,-3.4)],-H,H,'concrete'); rail(-H,H,6.0,1.4,10); make('tor_head',612,60)
begin(); wall(-H,H,0,3.2,[(-.9,.9,.9,2.3)],0,'concrete'); window(-.9,.9,.9,2.3,0,.3,'concrete','frame',2); cornice(2.6,.6,.35,-H,H,'concrete',0,-.3); box(-H,H,3.2,3.9,-.3,0,'concrete','lrd'); rail(-H,H,3.6,-.1,8); make('tor_top',616,60)
# its mast: a lattice in red and white between smaller ones
begin(); box(-2.4,2.4,0,2.6,-2.4,2.4,'concrete','d'); box(-1.6,1.6,2.6,4.6,-1.6,1.6,'panel','d')
for k in range(12):
    u0,u1=4.6+k*1.5,4.6+(k+1)*1.5; r0,r1=.85*(1-k/14),.85*(1-(k+1)/14); m='red' if k%4<2 else 'concrete'
    for a,b in ((1,1),(1,-1),(-1,-1),(-1,1)): box(a*r1-.05,a*r1+.05,u0,u1,b*r1-.05,b*r1+.05,m,'td')
    for deg in range(0,360,90): at(0,0,deg,0); face([(-r0,u0,r0),(-r0+.08,u0,r0),(r1,u1,r1),(r1-.08,u1,r1)],m); box(-r1,r1,u1-.05,u1,r1-.04,r1+.02,m,'lrb')
    at()
lathe([(.07,22.6),(.05,30)],0,0,5,'steel')
for x,o,h in ((-4.5,1,5),(4.2,-1.5,6.5),(3.6,2.4,4),(-3.4,-3,4.4)):
    lathe([(.05,0),(.04,h)],x,o,5,'steel'); lathe([(0,h*.7),(.5,h*.72),(.62,h*.78)],x+.3,o+.2,8,'panel')
make('tor_mast',624,60)
# ---- the Capitol: ribbons of glass round the prow with mouldings between, single windows along the sides
w=2.4; h=w/2; L='limestone'
begin(); wall(-h,h,-3,6.6,[(-h,h,.55,5.3)],0,'steel',(0,)); box(-h,h,-3,.55,0,.12,'greystone','blr'); face([(-h,.55,-.7),(h,.55,-.7),(h,5.3,-.7),(-h,5.3,-.7)],'glass'); face([(-h,.55,.12),(h,.55,.12),(h,.55,-.7),(-h,.55,-.7)],'greystone'); face([(-h,5.3,-.7),(h,5.3,-.7),(h,5.3,0),(-h,5.3,0)],'steel')
box(-.09,.09,.55,5.3,-.7,.05,'bronze','btd'); box(-h,h,3.9,4.0,-.7,-.55,'bronze','blr'); ext([(5.2,0),(5.55,.7),(5.7,1.35),(6.0,1.5),(6.3,1.5),(6.6,.9),(6.6,0)],-h,h,'steel'); make('cap_base',640,60)
def ribbon(name,m,x):
    begin(); wall(-h,h,0,3.55,[(-h,h,1.0,2.9)],0,m); face([(-h,1.0,-.35),(h,1.0,-.35),(h,2.9,-.35),(-h,2.9,-.35)],'glass'); face([(-h,1.0,.0),(h,1.0,.0),(h,1.0,-.35),(-h,1.0,-.35)],m); face([(-h,2.9,-.35),(h,2.9,-.35),(h,2.9,0),(-h,2.9,0)],m)
    for q in (-h+.04,-h/3,h/3): box(q-.04,q+.04,1.0,2.9,-.35,-.2,'steel','btd')
    for u in (1.03,1.55,2.87): box(-h,h,u-.035,u+.035,-.35,-.22,'steel','blr')
    ext([(.86,0),(.9,.14),(1.0,.16),(1.0,0)],-h,h,m); ext([(2.9,0),(2.95,.2),(3.1,.24),(3.14,0)],-h,h,m); box(-h,h,.25,.32,0,.05,m,'blr'); make(name,x,60)
ribbon('cap_ribbon','greystone',643); ribbon('cap_ribbon_b',L,646)
begin(); wall(-h,h,0,4.6,[(-h,h,1.6,3.3)],0,L); face([(-h,1.6,-.35),(h,1.6,-.35),(h,3.3,-.35),(-h,3.3,-.35)],'glass'); face([(-h,1.6,0),(h,1.6,0),(h,1.6,-.35),(-h,1.6,-.35)],L); face([(-h,3.3,-.35),(h,3.3,-.35),(h,3.3,0),(-h,3.3,0)],L)
for q in (-h/2,h/2): box(q-.05,q+.05,1.6,3.3,-.35,-.18,'steel','btd')
for i in range(4): ext([(.05+i*.3,.0),(.08+i*.3,.3-.05*i),(.26+i*.3,.3-.05*i),(.3+i*.3,0)],-h,h,L)
ext([(3.5,0),(3.6,.35),(3.9,.5),(4.6,.5),(4.6,-.4)],-h,h,L); make('cap_crown',649,60)
w=3.6; h=w/2
begin(); wall(-h,h,-3,6.6,[(-1.4,1.4,.5,4.7)],0,'greystone',(0,)); window(-1.4,1.4,.5,4.7,0,.4,'greystone','steel',2,(.75,),.09); cornice(5.8,.8,.5,-h,h,'greystone'); box(-1.4,1.4,4.0,4.55,-.38,-.05,'jet','b'); make('cap_shop',653,60)
begin(); a,b,c,d=-.95,.95,1.0,2.75; wall(-h,h,0,3.55,[(a,b,c,d)],0,L); window(a,b,c,d,0,.32,L,'steel',2,(.72,)); surround(a,b,c,d,0,.12,.06,'greystone',True); make('cap_floor',657,60)
begin(); a,b,c,d=-.95,.95,1.3,2.7; wall(-h,h,0,4.0,[(a,b,c,d)],0,L); window(a,b,c,d,0,.32,L,'steel',2); ext([(.3,0),(.36,.35),(.6,.4),(.9,.4),(.9,0)],-h,h,L); cornice(3.2,.8,.7,-h,h,L,0,-.4); rail(-h,h,4.0,.4,8); make('cap_head',661,60)
# ---- the Telefónica: a plain American block with a baroque hem
w=3.4; h=w/2
begin(); wall(-h,h,-3,9.4,[(-1.3,1.3,.5,4.6),(-.95,.95,6.0,8.4)],0,L,(0,)); window(-1.3,1.3,.5,4.6,0,.55,'greystone','steel',2,(.76,),.09); window(-.95,.95,6.0,8.4,0,.4,L,'steel',2,(.7,)); surround(-.95,.95,6.0,8.4,0,.2,.14,L,True)
box(-h,h,-3,.5,0,.16,'greystone','blr'); box(-1.3,1.3,3.72,4.25,-.5,-.1,'jet','b')
for s in (-1,1): a,b=sorted((s*h,s*(h-.26))); box(a,b,.5,8.7,0,.2,L,'bd'+('r' if s>0 else 'l'))
cornice(5.0,.5,.35,-h,h,L); cornice(8.7,.7,.75,-h,h,L); make('tel_base',668,60)
begin(); a,b,c,d=-.8,.8,.95,2.95; wall(-h,h,0,3.68,[(a,b,c,d)],0,L); window(a,b,c,d,0,.3,L,'steel',2,(.6,)); box(a-.12,b+.12,c-.14,c,0,.16,L,'b'); box(-h,h,.0,.16,0,.05,L,'blr'); make('tel_floor',672,60)
begin(); a,b,c,d=-.8,.8,1.9,4.1; wall(-h,h,0,6.4,[(a,b,c,d)],0,L,(.9,)); window(a,b,c,d,0,.35,L,'steel',2,(.6,)); surround(a,b,c,d,0,.22,.14,L,True); cornice(0,.8,.7,-h,h,L)
ext([(4.4,0),(4.5,.3),(4.9,.5),(4.95,0)],-1.15,1.15,L,True); lathe([(0,4.9),(.28,5.0),(.3,5.25),(0,5.5)],0,.18,8,L)
for s in (-1,1): a,b=sorted((s*h,s*(h-.3))); box(a,b,.8,5.4,0,.26,L,'btd'+('r' if s>0 else 'l'))
for i in range(4): x=-h+(i+.5)*w/4; box(x-.12,x+.12,5.3,5.62,0,.5,L,'bt')
cornice(5.4,1.0,.95,-h,h,L,0,-.3); box(-h,h,6.4,7.3,-.1,.2,L,'lrd'); box(h-.5,h,6.4,7.6,-.15,.3,L,'dr'); lathe([(.16,7.6),(.26,7.8),(.12,8.2),(.2,8.4),(0,8.9)],h-.25,.08,6,L); make('tel_head',676,60)
