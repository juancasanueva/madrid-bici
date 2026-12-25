"""Bays for the fronts of the Banco de España, the Edificio Metrópolis, the Círculo de Bellas Artes, the Instituto Cervantes, the Biblioteca Nacional and the Casa de Correos. Runs inside Blender with models/workshop.blend open; every script here stands alone, because Blender runs them one at a time. Height 0 is the floor of the house."""
import bpy, math
if 'cloth' not in bpy.data.materials:
    m=bpy.data.materials.new('cloth'); m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); n.inputs['Base Color'].default_value=(.55,.52,.46,1); n.inputs['Roughness'].default_value=.9
V=[];F=[];M=[];S=[];MATS=[];T=[0,0,1,0,0]
def begin():
    for l in (V,F,M,S,MATS): l.clear()
    at()
def at(cx=0,co=0,deg=0,d=0): T[:]=[cx,co,math.cos(math.radians(deg)),math.sin(math.radians(deg)),d]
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
def window(a,b,c,d,o,dep,m,frame='frame',cols=2,rows=(),t=.07,glass='glass'):
    i=o-dep
    face([(a,c,o),(a,c,i),(a,d,i),(a,d,o)],m); face([(b,c,i),(b,c,o),(b,d,o),(b,d,i)],m)
    face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m); face([(a,d,i),(b,d,i),(b,d,o),(a,d,o)],m)
    face([(a,c,i),(b,c,i),(b,d,i),(a,d,i)],glass)
    for x in [a+t/2,b-t/2]+[a+(b-a)*q/cols for q in range(1,cols)]: box(x-t/2,x+t/2,c,d,i,i+.07,frame,'btd')
    for u in [c+t/2,d-t/2]+[c+(d-c)*r for r in rows]: box(a,b,u-t/2,u+t/2,i,i+.06,frame,'blr')
def arched(cx,r,c,spring,top,o,dep,m,frame='frame',rows=(.6,),glass='glass',seg=8,flat=1.0,ring=.2):
    i=o-dep; a,b=cx-r,cx+r; A=[(cx-r*math.cos(math.pi*q/seg),spring+r*flat*math.sin(math.pi*q/seg)) for q in range(seg+1)]
    for (p,q),(s,t) in zip(A,A[1:]):
        face([(p,q,o),(s,t,o),(s,top,o),(p,top,o)],m); face([(p,q,i),(s,t,i),(s,t,o),(p,q,o)],m,True); face([(p,c,i),(s,c,i),(s,t,i),(p,q,i)],glass)
        if ring:
            k=1+ring/r; P,Q,R,U=cx+(p-cx)*k,spring+(q-spring)*k,cx+(s-cx)*k,spring+(t-spring)*k
            face([(p,q,o+.1),(s,t,o+.1),(R,U,o+.1),(P,Q,o+.1)],m); face([(P,Q,o+.1),(R,U,o+.1),(R,U,o),(P,Q,o)],m); face([(p,q,o),(s,t,o),(s,t,o+.1),(p,q,o+.1)],m)
    face([(a,c,o),(a,c,i),(a,spring,i),(a,spring,o)],m); face([(b,c,i),(b,c,o),(b,spring,o),(b,spring,i)],m); face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m)
    if frame:
        box(cx-.04,cx+.04,c,spring+r*flat*.97,i,i+.07,frame,'btd')
        for q in rows: u=c+(spring-c)*q; box(a,b,u-.04,u+.04,i,i+.06,frame,'blr')
        box(a,b,spring-.04,spring+.04,i,i+.06,frame,'blr')
def surround(a,b,c,d,o,w,out,m,foot=False):
    box(a-w,a,c,d+w,o,o+out,m,'bd'); box(b,b+w,c,d+w,o,o+out,m,'bd'); box(a,b,d,d+w,o,o+out,m,'blr')
    if foot: box(a-w-.08,b+w+.08,c-.2,c,o,o+out+.12,m,'b')
def lathe(pr,cx,co,seg,m,smooth=True,turn=0,part=1.0):
    ang=[turn+2*math.pi*part*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def cornice(u,h,d,x0,x1,m,o=0,back=0,caps=False): ext([(u,o),(u+.08*h,o+.15*d),(u+.4*h,o+.25*d),(u+.5*h,o+.75*d),(u+.85*h,o+d),(u+h,o+d),(u+h,back)],x0,x1,m,caps)
def blocks(u,x0,x1,n,o0,o1,m,h=.4,w=.14):
    for i in range(n): x=x0+(i+.5)*(x1-x0)/n; box(x-w,x+w,u,u+h,o0,o1,m,'bt')
def column(x,o,u0,u1,r,m,seg=8,part=1.0):
    t=-math.pi/2 if part<1 else 0
    lathe([(r*1.35,u0),(r*1.35,u0+r*.4),(r*1.05,u0+r*.8),(r,u0+r),(r*.86,u1-r*2),(r*.95,u1-r*1.9),(r*1.0,u1-r*1.4),(r*1.4,u1-r*.4),(r*1.4,u1)],x,o,seg,m,True,t,part)
def cartouche(x,u,o,s,m,small=False):
    A=[(-.32,.4),(0,.33),(.32,.4),(.37,.05),(.27,-.28),(0,-.5),(-.27,-.28),(-.37,.05),(-.32,.4)]; R=((1.2,0),(1.15,.15),(.9,.19),(.82,.1),(0,.2))
    for (r0,d0),(r1,d1) in zip(R,R[1:]):
        for (a,b),(c,d) in zip(A,A[1:]):
            p=[(x+a*r0*s,u+b*r0*s,o+d0*s),(x+a*r1*s,u+b*r1*s,o+d1*s),(x+c*r1*s,u+d*r1*s,o+d1*s),(x+c*r0*s,u+d*r0*s,o+d0*s)]
            face([p[0],p[1],p[3]] if r1==0 else p,m)
    lathe([(.2*s,u+.42*s),(.15*s,u+.52*s),(.25*s,u+.66*s),(0,u+.74*s)],x,o+.06*s,6,m)
    if not small:
        for g in (-1,1): lathe([(0,u-.45*s),(.1*s,u-.2*s),(.06*s,u),(.14*s,u+.28*s),(0,u+.46*s)],x+g*.5*s,o+.04*s,5,m)
BAL=[(.09,0),(.05,.1),(.13,.38),(.05,.75),(.09,.9)]
def balustrade(x0,x1,u,o,n,m):
    box(x0,x1,u,u+.2,o-.4,o,m,'blrd'); box(x0,x1,u+1.1,u+1.32,o-.44,o+.05,m,'rl')
    for i in range(n): lathe([(r,u+.2+q) for r,q in BAL],x0+(x1-x0)*(i+.5)/n,o-.2,5,m)
def gable(a,b,u,h,o,out,m,curve=False):
    """A pediment over a window from a to b."""
    n=6 if curve else 2; P=[(a+(b-a)*i/n,u+.16+(h*math.sin(math.pi*i/n) if curve else h*(1-abs(2*i/n-1)))) for i in range(n+1)]
    box(a,b,u,u+.16,o,o+out,m,'b')
    for (p,q),(s,t) in zip(P,P[1:]):
        face([(p,u+.16,o+out*.3),(s,u+.16,o+out*.3),(s,t,o+out*.3),(p,q,o+out*.3)],m); face([(p,q,o+out),(s,t,o+out),(s,t+.16,o+out),(p,q+.16,o+out)],m); face([(p,q+.16,o+out),(s,t+.16,o+out),(s,t+.16,o),(p,q+.16,o)],m); face([(p,q,o+out*.3),(s,t,o+out*.3),(s,t,o+out),(p,q,o+out)],m)
def make(name,x=0,y=0):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); bpy.data.collections['landmarks'].objects.link(o); o.location=(x,y,0); print(name,'tris',sum([len(f)-2 for f in F]))
def grooved(x0,x1,u0,u1,n,holes,o,m,d=.07):
    """Courses cut deep: the front of every one stands out."""
    k=(u1-u0)/n
    for i in range(n):
        a,b=u0+i*k,u0+(i+1)*k-.06; H=[h for h in holes if h[2]<b and h[3]>a]; xs=[x0]+[v for h in sorted(H) for v in h[:2]]+[x1]
        for p,q in zip(xs[::2],xs[1::2]): ext([(a-.06,o),(a,o+d),(b,o+d),(b,o)],p,q,m)
C='white'; G='granite'; Y=160
# ---- Banco de España: the basement and the row of arches, then the attic with its slate roof
begin(); w=4.6; h=w/2; H=[(-.85,.85,1.7,5.7),(-.6,.6,-1.0,.3)]
wall(-h,h,-3,.8,[H[1]],.25,G); window(*H[1],.25,.35,G,'iron',4); box(-h,h,.8,1.05,0,.4,C,'blr')
wall(-h,h,1.05,6.2,H[:1],0,C); window(*H[0],0,.55,C,'steel',2,(.68,)); surround(*H[0],0,.16,.1,C,True); grooved(-h,-1.05,1.2,6.1,8,[],0,C); grooved(1.05,h,1.2,6.1,8,[],0,C)
for s in (-1,1): a,b=sorted((s*h,s*(h-.45))); box(a,b,1.05,6.2,0,.3,C,'bd'+('r' if s>0 else 'l'))
cornice(6.2,.9,.6,-h,h,C); balustrade(-1.6,1.6,7.1,.55,8,C)
for s in (-1,1): a,b=sorted((s*h,s*1.6)); box(a,b,7.1,8.42,0,.6,C,'d'+('r' if s>0 else 'l'))
wall(-h,h,7.1,13,[(-1,1,7.3,12.2)],0,C,(8.4,)); arched(0,1.0,7.3,11.1,12.2,0,.65,C,'steel',(.35,.7),ring=.26); box(-.22,.22,12.0,12.75,0,.34,C,'bd')
for s in (-1,1): column(s*1.42,.12,8.42,12.7,.2,C,8); a,b=sorted((s*h,s*(h-.4))); box(a,b,8.42,12.9,0,.28,C,'btd'+('r' if s>0 else 'l'))
cornice(12.7,1.1,.75,-h,h,C); make('ban_low',600,Y)
begin(); X=(-1.4,0,1.4); H=[(x-.42,x+.42,1.0,3.1) for x in X]; wall(-h,h,0,4.0,H,0,C)
for q in H: window(*q,0,.45,C,'steel',1,(.65,))
for x in (-2.1,-.7,.7,2.1): column(x,.1,.9,3.3,.15,C,7)
box(-h,h,.65,.9,0,.32,C,'blr'); cornice(3.4,2.3,1.25,-h,h,C,0,-.4); blocks(4.05,-h,h,6,.2,.95,C); balustrade(-1.7,1.7,5.7,.8,8,C)
for s in (-1,1): a,b=sorted((s*h,s*1.7)); box(a,b,5.7,7.1,.3,.9,C,'d'+('r' if s>0 else 'l'))
face([(-h,5.7,-.6),(h,5.7,-.6),(h,9.4,-2.4),(-h,9.4,-2.4)],'slate'); box(-h,h,9.3,9.5,-2.6,-2.3,'lead','lrd'); face([(-h,9.4,-2.4),(h,9.4,-2.4),(h,9.9,-6),(-h,9.9,-6)],'lead')
box(-.75,.75,5.9,8.2,-2.6,-.35,C,'bd'); face([(-.5,6.2,-.33),(.5,6.2,-.33),(.5,7.9,-.33),(-.5,7.9,-.33)],'glass'); gable(-.95,.95,8.2,.55,-1.6,1.4,'lead',True)
for i in range(9): x=-h+(i+.5)*w/9; box(x-.03,x+.03,9.5,10.0,-2.5,-2.44,'iron','d')
make('ban_high',606,Y)
# ---- Metrópolis: arches on the street, two storeys with balconies between half columns, a slate roof with round windows
begin(); w=4.2; h=w/2; wall(-h,h,-1,5.0,[(-1.25,1.25,0,4.3)],0,C); arched(0,1.25,0,3.0,4.3,0,.6,C,'bronze',(.75,),ring=.24); box(-1.0,1.0,2.35,2.75,-.5,-.1,'dark')
grooved(-h,-1.5,.6,4.9,7,[],0,C); grooved(1.5,h,.6,4.9,7,[],0,C); cornice(4.6,.8,.7,-h,h,C)
H=[(-.62,.62,5.6,8.6),(-.62,.62,9.8,12.6),(-.62,.62,13.8,16.2)]; wall(-h,h,5.4,17.2,H,0,C)
for i,q in enumerate(H):
    window(*q,0,.45,C,'frame',2,(.72,)); surround(*q,0,.2,.14,C); box(-1.15,1.15,q[2]-.18,q[2],0,.75,C,'b'); cartouche(0,q[3]+.55,.08,.6,C,True)
    for j in range(9): x=-1.1+j*2.2/8; box(x-.018,x+.018,q[2],q[2]+.95,.68,.716,'iron','tdb')
    box(-1.12,1.12,q[2]+.95,q[2]+1.0,.67,.73,'iron','d')
for s in (-1,1): column(s*1.55,.12,5.5,12.9,.24,C,8); a,b=sorted((s*h,s*(h-.3))); box(a,b,5.4,17.2,0,.2,C,'bd'+('r' if s>0 else 'l'))
box(-h,h,12.9,13.3,0,.4,C,'blr'); cornice(16.8,1.5,1.0,-h,h,C,0,-.3); blocks(17.15,-h,h,5,.2,.8,C); balustrade(-1.7,1.7,18.3,.6,7,C)
for s in (-1,1): a,b=sorted((s*h,s*1.7)); box(a,b,18.3,19.75,.1,.7,C,'d'+('r' if s>0 else 'l'))
face([(-h,18.3,-.4),(h,18.3,-.4),(h,22.3,-1.7),(-h,22.3,-1.7)],'slate'); face([(-h,22.3,-1.7),(h,22.3,-1.7),(h,23.0,-5),(-h,23.0,-5)],'lead'); box(-h,h,22.2,22.45,-1.9,-1.55,'lead','lrd')
lathe([(1.0,0),(1.05,.7)],0,0,1,C) if False else None
box(-.8,.8,18.4,21.2,-1.8,-.1,C,'bd'); face([(-.5,19.0,-.08),(.5,19.0,-.08),(.5,20.8,-.08),(-.5,20.8,-.08)],'glass'); gable(-1.0,1.0,21.2,.6,-1.5,1.7,'lead',True); make('met_bay',612,Y)
# ---- Círculo de Bellas Artes: a plain base with glass, giant half columns before glass three storeys high, a row of arches
L='limestone'; begin(); w=4.8; h=w/2; H=[(-1.6,1.6,.4,4.6)]; wall(-h,h,-2,6.0,H,0,L); window(*H[0],0,.7,L,'steel',3,(.72,)); face([(-1.6,3.9,-.1),(1.6,3.9,-.1),(1.6,3.2,1.5),(-1.6,3.2,1.5)],'cloth')
face([(-1.6,3.2,1.5),(1.6,3.2,1.5),(1.6,2.95,1.5),(-1.6,2.95,1.5)],'cloth'); grooved(-h,-1.7,.5,5.9,8,[],0,L); grooved(1.7,h,.5,5.9,8,[],0,L); cornice(5.6,1.0,.8,-h,h,L)
H=[(-1.45,1.45,7.4,15.2)]; wall(-h,h,6.6,17.0,H,0,L); window(*H[0],0,.9,L,'steel',4,(.12,.3,.34,.62,.66),.08)
for u in (9.9,12.5): box(-1.45,1.45,u,u+.55,-.86,-.6,'bronze','b')
for s in (-1,1): a,b=sorted((s*h,s*1.55)); box(a,b,7.0,16.2,0,.15,L,'bd'+('r' if s>0 else 'l'))
column(h-.42,.25,7.0,16.3,.46,L,12); column(-h+.42,.25,7.0,16.3,.46,L,12); box(-h,h,6.6,7.0,0,.75,L,'blr'); cornice(16.3,1.5,.85,-h,h,L); blocks(16.75,-h,h,8,.15,.5,L,.25,.12)
H=[(-1.55,-.2,18.2,19.6),(.2,1.55,18.2,19.6)]; wall(-h,h,17.8,20.3,H,0,L)
for q in H: window(*q,0,.4,L,'steel',2)
box(-h,h,20.1,20.4,0,.35,L,'blr'); wall(-h,h,20.3,24.4,[(-1.2,1.2,20.9,23.6)],0,L); arched(0,1.2,20.9,22.2,23.6,0,.8,L,'steel',(),ring=.22); cartouche(-2.0,22.9,.0,.5,L,True); cartouche(2.0,22.9,0,.5,L,True); cornice(24.0,1.0,.8,-h,h,L,0,-.3); box(-h,h,25,25.8,.1,.5,L,'dlr'); make('bel_low',618,Y)
begin(); H=[(x-.62,x+.62,1.4,4.6) for x in (-1.5,0,1.5)]+[(x-.4,x+.4,5.9,6.9) for x in (-1.5,0,1.5)]; wall(-h,h,0,8.3,H,0,L)
for q in H: window(*q,0,.5,L,'steel',2,(.4,) if q[3]<5 else ())
for x in (-.75,.75): column(x,-.05,1.4,4.6,.11,L,6)
box(-h,h,1.1,1.4,0,.3,L,'blr'); box(-h,h,4.7,5.0,0,.3,L,'blr'); cornice(7.5,.8,.5,-h,h,L,0,-.3); make('bel_step',624,Y)
# ---- Instituto Cervantes: a deep-cut base, giant columns, a low storey with coats of arms, and a loggia over all
begin(); w=4.0; h=w/2; H=[(-.95,.95,1.2,3.5)]; wall(-h,h,-1.5,4.4,H,.3,C); window(*H[0],.3,.6,C,'bronze',3,(.7,)); grooved(-h,h,-.2,4.2,6,[(-1.05,1.05,1.0,3.7)],.3,C,.1); cornice(4.2,.5,.4,-h,h,C,.3)
H=[(-.85,.85,5.6,8.4),(-.85,.85,9.2,11.8),(-.85,.85,12.4,14.2)]; wall(-h,h,4.6,15.2,H,-.5,C)
for q in H: window(*q,-.5,.35,C,'bronze',2,(.7,))
for u in (8.45,11.85): box(-.95,.95,u,u+.7,-.5,-.35,'bronze','b')
box(-h,h,4.7,5.2,-.5,1.1,C,'bdlr'); column(h,.35,5.2,14.0,.56,C,14,1.0)
for s in (-1,1):
    for q in (-1,1): lathe([(0,13.35),(.3,13.5),(.38,13.75),(.3,14.0),(0,14.15)],h+s*.55,.35+q*.4,6,C)
box(h-.8,h,14.1,14.5,-.5,1.15,C,'br'); box(-h,-h+.8,14.1,14.5,-.5,1.15,C,'bl'); ext([(14.5,-.5),(14.5,.95),(15.6,.95),(15.7,1.05),(16.1,1.05)],-h,h,C)
H=[(x-.32,x+.32,16.7,17.9) for x in (-1.3,-.45,.45,1.3)]; wall(-h,h,16.1,18.3,H,.75,C)
for q in H: window(*q,.75,.5,C,'bronze',1)
ext([(16.1,1.05),(16.12,.75)],-h,h,C); cornice(18.2,1.4,1.0,-h,h,C,.75,-.5); blocks(18.4,-h,h,8,.85,1.4,C,.35,.1); box(-h,h,19.6,20.7,.3,1.1,C,'dlr'); cartouche(0,20.4,1.1,1.1,C); box(h-.35,h,19.6,21.6,.2,1.2,C,'dr'); box(-h,-h+.35,19.6,21.6,.2,1.2,C,'dl'); make('cer_low',630,Y)
begin(); wall(-h,h,0,6,[(-h,h,1.2,4.2)],0,C); face([(-h,1.2,-1.6),(h,1.2,-1.6),(h,4.2,-1.6),(-h,4.2,-1.6)],'glass'); face([(-h,1.2,0),(h,1.2,0),(h,1.2,-1.6),(-h,1.2,-1.6)],C); face([(-h,4.2,-1.6),(h,4.2,-1.6),(h,4.2,0),(-h,4.2,0)],C)
for x in (-1.5,-.5,.5,1.5): column(x,-.32,1.2,4.2,.24,C,9)
for x in (-1.5,-.5,.5,1.5): box(x-.05,x+.05,1.2,4.2,-1.6,-1.5,'bronze','btd')
box(-h,h,.9,1.2,0,.25,C,'blr'); cornice(4.6,1.3,1.0,-h,h,C,0,-.4); blocks(4.9,-h,h,6,.2,.75,C,.35,.12)
for i in range(3): x=-h+(i+.5)*w/3; box(x-.36,x+.36,5.9,7.0,.1,.6,C,'d'); lathe([(.3,7.0),(.34,7.2),(0,7.5)],x,.35,6,C)
make('cer_high',636,Y)
# ---- Biblioteca Nacional: granite and cut stone below, brick between stone pilasters above
B='redbrick'; begin(); w=4.4; h=w/2; H=[(-.8,.8,.9,4.3),(-.55,.55,-2.0,-.7)]; wall(-h,h,-5,-.2,H[1:],.3,G,(-3,)); window(*H[1],.3,.3,G,'iron',4); box(-h,h,-.2,.1,0,.45,C,'blr')
wall(-h,h,.1,6.0,H[:1],0,C); window(*H[0],0,.5,C,'frame',2,(.7,)); surround(*H[0],0,.18,.1,C,True); grooved(-h,-1.05,.2,5.9,8,[],0,C); grooved(1.05,h,.2,5.9,8,[],0,C); cornice(5.8,1.0,.6,-h,h,C)
H=[(-.75,.75,8.0,12.4),(-.55,.55,14.1,15.1)]; wall(-h,h,6.8,15.8,H,0,B); window(*H[0],0,.45,C,'frame',2,(.7,)); surround(*H[0],0,.24,.16,C,True); gable(-1.2,1.2,12.75,.55,0,.45,C); window(*H[1],0,.35,C,'frame',2); surround(*H[1],0,.16,.1,C)
for s in (-1,1): a,b=sorted((s*h,s*(h-.42))); k='bd'+('r' if s>0 else 'l'); box(a,b,6.8,15.6,0,.26,C,k); box(a,b,6.8,7.6,.26,.36,C,k); box(a,b,14.9,15.6,.26,.4,C,k)
cornice(15.5,1.3,.95,-h,h,C,0,-.3); blocks(15.8,-h,h,6,.2,.7,C,.35,.12); balustrade(-1.8,1.8,16.8,.6,8,C)
for s in (-1,1): a,b=sorted((s*h,s*1.8)); box(a,b,16.8,18.2,.1,.7,C,'d'+('r' if s>0 else 'l'))
make('bib_bay',642,Y)
# ---- Casa de Correos: courses of white stone below, brick between bands of stone above, gables by turns
for name,round_ in (('cor_a',False),('cor_b',True)):
    begin(); w=4.6; h=w/2; H=[(-.72,.72,1.3,4.3)]; wall(-h,h,-1.2,.5,[],.2,G); ext([(.5,.2),(.6,0)],-h,h,G); wall(-h,h,.6,5.6,H,0,C); window(*H[0],0,.5,C,'frame',2,(.6,)); surround(*H[0],0,.18,.1,C,True); grooved(-h,-.95,.7,5.5,8,[],0,C); grooved(.95,h,.7,5.5,8,[],0,C)
    for j in range(7): x=-.6+j*.2; box(x-.015,x+.015,1.35,4.25,-.12,-.09,'iron','tdb')
    cornice(5.4,.8,.45,-h,h,C); H=[(-.72,.72,7.2,10.4),(-.72,.72,13.0,15.2)]; wall(-h,h,6.2,16.6,H,0,B); surround(*H[0],0,.3,.16,C); gable(-1.25,1.25,10.8,.62,0,.5,C,round_); surround(*H[1],0,.28,.12,C,True); box(-1.2,1.2,7.0,7.2,0,.7,C,'b')
    for q in H: window(*q,0,.4,C,'frame',2,(.36,.7))
    for j in range(11): x=-1.15+j*.23; box(x-.016,x+.016,7.2,8.2,.62,.65,'iron','tdb')
    box(-1.17,1.17,8.2,8.25,.6,.67,'iron','d')
    for s in (-1,1): a,b=sorted((s*h,s*(h-.5))); k='bd'+('r' if s>0 else 'l'); box(a,b,6.2,16.6,0,.2,C,k)
    box(-h,h,12.0,12.4,0,.24,C,'blr'); cornice(16.4,1.6,1.0,-h,h,C,0,-.3); blocks(16.75,-h,h,6,.2,.75,C); box(-h,h,18,18.3,.15,.7,C,'dlr'); balustrade(-1.8,1.8,18.1,.65,8,C)
    for s in (-1,1): a,b=sorted((s*h,s*1.8)); box(a,b,18.2,19.6,.1,.75,C,'d'+('r' if s>0 else 'l'))
    make(name,648 if not round_ else 654,Y)
