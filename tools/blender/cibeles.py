"""The Palacio de Cibeles: the bay of its wings, the middle with portal and tower, the corner pavilions, the turrets, the gate and glass roof of the passage. Runs inside Blender with models/workshop.blend open; every script here stands alone, because Blender runs them one at a time. Height 0 is the floor inside, 3.5 metres above the square."""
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
def window(a,b,c,d,o,dep,m,frame='frame',cols=2,rows=(),t=.07,glass='glass'):
    i=o-dep
    face([(a,c,o),(a,c,i),(a,d,i),(a,d,o)],m); face([(b,c,i),(b,c,o),(b,d,o),(b,d,i)],m)
    face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m); face([(a,d,i),(b,d,i),(b,d,o),(a,d,o)],m)
    face([(a,c,i),(b,c,i),(b,d,i),(a,d,i)],glass)
    for x in [a+t/2,b-t/2]+[a+(b-a)*q/cols for q in range(1,cols)]: box(x-t/2,x+t/2,c,d,i,i+.07,frame,'btd')
    for u in [c+t/2,d-t/2]+[c+(d-c)*r for r in rows]: box(a,b,u-t/2,u+t/2,i,i+.06,frame,'blr')
def arched(cx,r,c,spring,top,o,dep,m,frame='frame',rows=(.6,),glass='glass',seg=8,flat=1.0,ring=.2):
    """An arched window in a hole from cx-r to cx+r, c to top."""
    i=o-dep; a,b=cx-r,cx+r; A=[(cx-r*math.cos(math.pi*q/seg),spring+r*flat*math.sin(math.pi*q/seg)) for q in range(seg+1)]
    for (p,q),(s,t) in zip(A,A[1:]):
        face([(p,q,o),(s,t,o),(s,top,o),(p,top,o)],m); face([(p,q,i),(s,t,i),(s,t,o),(p,q,o)],m,True); face([(p,c,i),(s,c,i),(s,t,i),(p,q,i)],glass)
        if ring:
            k=1+ring/r; P,Q,R,U=cx+(p-cx)*k,spring+(q-spring)*k,cx+(s-cx)*k,spring+(t-spring)*k
            face([(p,q,o+.12),(s,t,o+.12),(R,U,o+.12),(P,Q,o+.12)],m); face([(P,Q,o+.12),(R,U,o+.12),(R,U,o),(P,Q,o)],m); face([(p,q,o),(s,t,o),(s,t,o+.12),(p,q,o+.12)],m)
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
def column(x,o,u0,u1,r,m,seg=8): lathe([(r*1.35,u0),(r*1.35,u0+r*.4),(r*1.05,u0+r*.8),(r,u0+r),(r*.86,u1-r*2),(r*.95,u1-r*1.9),(r*1.0,u1-r*1.4),(r*1.4,u1-r*.4),(r*1.4,u1)],x,o,seg,m)
def cartouche(x,u,o,s,m):
    """A coat of arms in relief, s metres high, under a crown; the bigger ones between two scrolls."""
    A=[(-.32,.4),(0,.33),(.32,.4),(.37,.05),(.27,-.28),(0,-.5),(-.27,-.28),(-.37,.05),(-.32,.4)]; R=((1.2,0),(1.15,.15),(.9,.19),(.82,.1),(0,.2))
    for (r0,d0),(r1,d1) in zip(R,R[1:]):
        for (a,b),(c,d) in zip(A,A[1:]):
            p=[(x+a*r0*s,u+b*r0*s,o+d0*s),(x+a*r1*s,u+b*r1*s,o+d1*s),(x+c*r1*s,u+d*r1*s,o+d1*s),(x+c*r0*s,u+d*r0*s,o+d0*s)]
            face([p[0],p[1],p[3]] if r1==0 else p,m)
    lathe([(.2*s,u+.42*s),(.15*s,u+.52*s),(.25*s,u+.66*s),(0,u+.74*s)],x,o+.06*s,6,m)
    if s>1.2:
        for g in (-1,1): lathe([(0,u-.45*s),(.1*s,u-.2*s),(.06*s,u),(.14*s,u+.28*s),(0,u+.46*s)],x+g*.5*s,o+.04*s,5,m)
def pinnacle(x,o,u,h,r,m,seg=6): lathe([(r*q,u+h*p) for q,p in ((1,0),(1,.12),(.7,.15),(.8,.3),(1.15,.36),(.6,.42),(.5,.6),(.85,.66),(.45,.72),(.25,.86),(.42,.9),(.28,.96),(0,1))],x,o,seg,m)
BAL=[(.09,0),(.05,.1),(.13,.38),(.05,.75),(.09,.9)]
def balustrade(x0,x1,u,o,n,m,posts=True):
    box(x0,x1,u,u+.2,o-.4,o,m,'blrd'); box(x0,x1,u+1.1,u+1.32,o-.44,o+.05,m,'rl')
    for i in range(n): lathe([(r,u+.2+q) for r,q in BAL],x0+(x1-x0)*(i+.5)/n,o-.2,5,m)
def make(name,x=0,y=0):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); bpy.data.collections['landmarks'].objects.link(o); o.location=(x,y,0)
    print(name,'tris',sum([len(f)-2 for f in F])); return o
C='white'; G='granite'
def plinth(x0,x1,o=.3,holes=True,w=1.2):
    n=max(1,round((x1-x0)/4.5)); H=[(x0+(x1-x0)*(i+.5)/n-w/2,x0+(x1-x0)*(i+.5)/n+w/2,-2.3,-1.1) for i in range(n)] if holes else []
    wall(x0,x1,-6.5,-.3,H,o,G,(-3.2,))
    for h in H: window(*h,o,.35,G,'iron',5); surround(*h,o,.16,.08,G)
    ext([(-.3,o),(-.25,o+.1),(.1,o+.16),(.35,o+.12),(.6,o-.2),(.6,0)],x0,x1,G)
# ---- one bay of the wings
begin(); w=4.5; h=w/2; plinth(-h,h)
wall(-h,h,.6,9.4,[(-1.05,1.05,1.5,6.35),(-.65,.65,7.35,8.7)],0,C,(.9,4))
arched(0,1.05,1.5,5.5,6.35,0,.55,C,'steel',(.35,.7),flat=.7,ring=.22); window(-.65,.65,7.35,8.7,0,.4,C,'steel',2); surround(-.65,.65,7.35,8.7,0,.16,.1,C)
cartouche(0,6.75,.1,.95,C); box(-1.4,1.4,1.2,1.5,0,.28,C,'b')
for s in (-1,1):
    a,b=sorted((s*h,s*(h-.62))); k='bd'+('r' if s>0 else 'l'); box(a,b,.6,1.5,0,.46,C,k); box(a,b,1.5,8.6,0,.34,C,'btd'+k[2:]); box(a,b,8.6,9.4,0,.5,C,k); box(a,b,4.9,5.2,.3,.42,C,'b'+k[2:])
    box(a,b,10.6,11.5,0,.44,C,k); box(a,b,11.5,18.3,0,.3,C,'btd'+k[2:]); box(a,b,18.3,19.2,0,.46,C,k)
cornice(9.4,1.2,.85,-h,h,C)
L=[(-1.6,-.82),(-.55,.55),(.82,1.6)]
wall(-h,h,10.6,19.2,[(a,b,11.4,15.1) for a,b in L]+[(a,b,17.4,18.6) for a,b in L],0,C,(16.2,))
for a,b in L: window(a,b,11.4,15.1,0,.5,C,'steel',2 if b-a>1 else 1,(.72,)); window(a,b,17.4,18.6,0,.35,C,'steel',1)
for x in (-.685,.685,-1.72,1.72): column(x,.1,11.3,15.2,.11,C,6)
box(-1.85,1.85,15.2,15.45,0,.28,C,'b'); box(-1.9,1.9,11.1,11.3,0,.36,C,'b'); cartouche(0,16.3,.03,1.2,C); cartouche(-1.2,16.3,.0,.8,C); cartouche(1.2,16.3,.0,.8,C); box(-1.75,1.75,17.15,17.4,0,.2,C,'b')
cornice(19.2,1.6,1.05,-h,h,C,0,-.3)
for i in range(6): x=-h+(i+.5)*w/6; box(x-.14,x+.14,19.55,19.98,.2,.8,C,'bt')
balustrade(-h+.35,h-.35,20.8,.75,7,C)
for s in (-1,1): a,b=sorted((s*h,s*(h-.35))); box(a,b,20.8,22.4,.2,.85,C,'d'+('r' if s>0 else 'l'))
make('cib_bay',600,110)
begin(); h=.9; plinth(-h,h,holes=False); wall(-h,h,.6,19.2,[],0,C,(9.4,10.6)); cornice(9.4,1.2,.85,-h,h,C); cornice(19.2,1.6,1.05,-h,h,C,0,-.3); box(-h,h,20.8,22.3,.2,.75,C,'dlr'); make('cib_pier',606,110)
# ---- the storey set back over the front
begin(); h=2.25; wall(-h,h,0,8.5,[(x-.48,x+.48,3.4,6.2) for x in (-1.45,0,1.45)],0,C,(2.6,))
for x in (-1.45,0,1.45): window(x-.48,x+.48,3.4,6.2,0,.4,C,'steel',1,(.7,)); surround(x-.48,x+.48,3.4,6.2,0,.14,.1,C,True)
cornice(6.9,1.6,.9,-h,h,C,0,-.3); box(-h,h,8.5,9.6,.1,.6,C,'dlr'); box(h-.6,h,8.5,10.1,0,.7,C,'dr'); make('cib_attic',612,110)
# ---- a face of the corner pavilions
def side(full,w):
    h=w/2; X=(-1.9,0,1.9)
    if full:
        plinth(-h,h,w=1.0)
        wall(-h,h,.6,9.4,[(x-.62,x+.62,1.3,8.5) for x in X],0,C,(4,))
        for x in X: window(x-.62,x+.62,1.3,8.5,0,.6,C,'steel',2,(.3,.62)); 
        for x in (-2.85,-.95,.95,2.85): column(x,.22,1.2,8.7,.24,C,8)
        box(-3.3,3.3,.9,1.2,0,.6,C,'b'); box(-3.3,3.3,8.7,9.1,0,.55,C,'b')
        wall(-h,h,10.6,19.2,[(-.75,.75,11.8,15.4)]+[(x-.42,x+.42,16.6,18.2) for x in (-1.7,1.7)],0,C,(14,))
        window(-.75,.75,11.8,15.4,0,.55,C,'steel',2,(.7,)); box(-1.6,1.6,11.45,11.7,0,.6,C,'b')
        for s in (-1,1): column(s*1.12,.3,11.7,15.6,.2,C,8); window(s*1.7-.42,s*1.7+.42,16.6,18.2,0,.4,C,'steel',1); box(s*3.9-.5,s*3.9+.5,1.2,8.9,0,.3,C,'bd'); box(s*3.9-.5,s*3.9+.5,10.9,18.9,0,.26,C,'bd')
        box(-1.6,1.6,15.6,15.9,0,.6,C,'b'); cartouche(0,17.1,.15,1.9,C)
        cornice(9.4,1.2,.8,-h,h,C); cornice(19.2,1.2,.9,-h,h,C)
    wall(-h,h,20.4,29.6,[(x-.62,x+.62,22.4,27.2) for x in X],0,C)
    for x in X: arched(x,.62,22.4,26.0,27.2,0,.9,C,'steel',(.5,),ring=.16)
    for x in (-2.85,-.95,.95,2.85): column(x,.18,22.4,26.1,.19,C,7)
    box(-3.3,3.3,21.2,21.4,0,.5,C,'b')
    for i in range(12): lathe([(r,21.4+q*.9) for r,q in BAL],-3.0+6*(i+.5)/12,.3,5,C)
    box(-3.3,3.3,22.2,22.4,.1,.5,C,'b')
    for s in (-1,1): box(s*4.0-.35,s*4.0+.35,21.0,29.2,0,.25,C,'bd')
    cornice(28.6,3.0,1.3,-h,h,C,0,-.4)
    for i in range(12): x=-h+(i+.5)*w/12; box(x-.16,x+.16,29.3,30.05,.2,.95,C,'bt')
    box(-h,h,31.6,31.85,.3,.8,C,'dlr'); box(-h,h,33.0,33.25,.25,.85,C,'lr')
    for i in range(11): x=-h+(i+.5)*w/11; box(x-.09,x+.09,31.85,33.0,.42,.66,C,'td'); lathe([(0,32.1),(.2,32.3),(.24,32.45),(.2,32.6),(0,32.8)],x+w/22,.54,5,C)
begin(); w=11.2
for q in range(4): at(0,0,q*90,w/2); side(q<2,w)
at(); face([(-6,31.7,6),(6,31.7,6),(6,31.7,-6),(-6,31.7,-6)],'lead')
for a,b in ((1,1),(1,-1),(-1,1),(-1,-1)):
    x,o=a*(w/2-.1),b*(w/2-.1)
    for u0,u1 in ((.6,9.4),(10.6,19.2),(20.4,28.6)): column(x,o,u0,u1,.52,C,12)
    for u in (3.4,6.2,13.4,16.2): lathe([(.62,u),(.64,u+.2),(.62,u+.4),(.5,u+.42)],x,o,10,C)
    X,O=a*(w/2+.4),b*(w/2+.4); box(X-.55,X+.55,31.6,33.6,O-.55,O+.55,C,'d'); box(a*(w/2)-.7,a*(w/2)+.95*(a>0)+.7*(a<0),28.7,31.6,b*(w/2)-.7,b*(w/2)+.95*(b>0)+.7*(b<0),C,'td'); pinnacle(X,O,33.6,5.2,.62,C,8)
make('cib_corner',625,110)
# ---- the eight-sided turrets in the angles
begin(); d=4.3; w=2*d*math.tan(math.pi/8); h=w/2
for q in range(8):
    at(0,0,q*45,d); plinth(-h,h,holes=False)
    wall(-h,h,.6,9.4,[(-.6,.6,1.6,7.8)],0,C,(4,)); window(-.6,.6,1.6,7.8,0,.5,C,'steel',2,(.4,.75)); surround(-.6,.6,1.6,7.8,0,.2,.16,C,True)
    wall(-h,h,10.6,19.2,[(-.5,.5,11.4,14.2),(-.5,.5,16.4,18.2)],0,C); window(-.5,.5,11.4,14.2,0,.45,C,'steel',1,(.7,)); window(-.5,.5,16.4,18.2,0,.4,C,'steel',1); cartouche(0,15.2,.05,1.0,C)
    wall(-h,h,20.4,27.6,[],0,C,(21.4,)); cartouche(0,24.0,.05,2.4,C)
    cornice(9.4,1.2,.7,-h,h,C); cornice(19.2,1.2,.7,-h,h,C); cornice(27.4,1.6,.9,-h,h,C)
    wall(-h,h,29.0,35.8,[(-1.05,-.15,30.8,34.2),(.15,1.05,30.8,34.2)],0,C)
    for s in (-1,1): window(s*.6-.45,s*.6+.45,30.8,34.2,0,.5,C,'steel',1,(.7,))
    for x in (-1.2,0,1.2): column(x,.12,30.6,34.4,.13,C,6)
    box(-1.45,1.45,30.3,30.6,0,.35,C,'b'); box(-1.45,1.45,34.4,34.7,0,.3,C,'b'); cornice(35.2,1.8,1.1,-h,h,C,0,-1)
    box(-h,h,37.0,39.2,-.15,.1,C,'d'); box(-h,h,39.2,39.45,-.25,.2,C); cartouche(0,38.2,.1,1.5,C); pinnacle(0,0,39.45,2.0,.24,C)
    at(0,0,q*45+22.5,d/math.cos(math.pi/8)); 
    for u0,u1 in ((.6,9.4),(10.6,19.2),(20.4,27.4),(29.0,35.2)): column(0,-.05,u0,u1,.3,C,8)
    box(-.42,.42,37.0,39.6,-.55,.3,C,'d'); pinnacle(0,-.12,39.6,5.4,.42,C)
at(); lathe([(d+.2,37.05),(0,37.6)],0,0,8,'lead',False,math.pi/8); make('cib_turret',645,110)
# ---- the middle: portal, great arch, the block with the round window, the tower with its clocks
begin(); h=10.5
def pier(s):
    a,b=sorted((s*4.7,s*h)); m=(a+b)/2; H=[(m-.5,m+.5,1.2,4.4),(m-.4,m+.4,5.8,7.4)]
    wall(a,b,-6.5,.6,[],.3,G); ext([(.6,.3),(.7,.0)],a,b,G); wall(a,b,.6,9.4,H,0,C)
    for q in H: window(*q,0,.45,C,'steel',1,(.6,)); surround(*q,0,.18,.12,C,True)
    H=[(m-.5,m+.5,11.6,15.2)]; wall(a,b,10.6,19.2,H,0,C,(17,)); window(*H[0],0,.45,C,'steel',1,(.7,)); surround(*H[0],0,.2,.16,C,True); cartouche(m,17.0,.1,1.7,C)
    for x in (a+.55,b-.55):
        for u0,u1 in ((.6,9.4),(10.6,19.2)): box(x-.5,x+.5,u0,u1,0,.42,C,'bd'); box(x-.6,x+.6,u0,u0+.8,0,.55,C,'bd'); box(x-.6,x+.6,u1-.7,u1,0,.6,C,'bd')
    box(a+.3,b-.3,20.8,22.2,-.2,1.5,C,'d'); cartouche(m,24.6,.85,3.6,C); lathe([(1.5,22.2),(1.1,22.8),(.9,24.5),(.7,26.4),(.4,27.4),(0,28)],m,.5,9,C)
pier(-1); pier(1)
wall(-4.7,4.7,8.6,9.4,[],0,C); cornice(9.4,1.2,1.0,-h,h,C)
# the doors in their deep opening, under a canopy of iron and glass
for s in (-1,1): face([(s*4.7,-6,.3),(s*4.7,-6,-2.2),(s*4.7,8.6,-2.2),(s*4.7,8.6,.3)],C)
face([(-4.7,8.6,-2.2),(4.7,8.6,-2.2),(4.7,8.6,0),(-4.7,8.6,0)],C)
D=[(-3.9,-2.3,-3.5,1.6),(-1.25,1.25,-3.5,2.2),(2.3,3.9,-3.5,1.6),(-3.9,-2.3,4.4,7.4),(-1.25,1.25,4.4,7.8),(2.3,3.9,4.4,7.4)]
wall(-4.7,4.7,-6.5,8.6,D,-2.2,C)
for a,b,c,e in D: window(a,b,c,e,-2.2,.5,C,'bronze',2,(.66,),.12); surround(a,b,c,e,-2.2,.22,.2,C)
for x in (-1.75,1.75): column(x,-1.75,-3.5,8.3,.36,C,10)
ext([(3.0,-2.2),(3.1,-.2),(3.35,1.6),(3.5,1.6),(4.0,-2.2)],-3.0,3.0,'steel',True)
for i in range(9): x=-2.9+i*5.8/8; box(x-.03,x+.03,3.35,3.75,-1.6,1.66,'bronze','b')
for s in (-1,1): lathe([(.05,.6),(.3,1.0),(.34,1.8),(.1,2.2),(0,2.5)],s*2.0,-1.5,6,'lantern')
for i in range(5): box(-5.6-.36*(4-i),5.6+.36*(4-i),-6.5,-4.35+.17*(i+1),-2.4,2.6+.38*(4-i),G,'db')
# the arch
wall(-4.7,4.7,10.6,19.2,[(-3.9,3.9,10.6,17.4)],0,C); arched(0,3.9,10.6,13.0,17.4,0,1.1,C,None,glass=C,seg=16,ring=.7)
arched(0,1.45,10.7,12.2,14.0,-1.0,.5,C,'steel',(.6,),ring=.3); box(-.5,.5,10.7,11.4,-1.0,-.2,C,'b'); lathe([(.4,11.4),(.42,11.9),(.28,12.8),(.36,13.2),(.16,13.45),(.22,13.7),(0,13.95)],0,-.6,9,C)
for i in range(9): t=math.pi*(i+.5)/9; cartouche(-2.75*math.cos(t),13.0+2.75*math.sin(t),-1.05,1.0,C)
cartouche(0,17.9,.25,1.9,C); pinnacle(0,.45,18.6,2.6,.4,C)
cornice(19.2,1.6,1.3,-h,h,C)
for i in range(16): x=-h+(i+.5)*2*h/16; box(x-.16,x+.16,19.55,19.98,.3,1.0,C,'bt')
A=[(-3.6+i*1.8-.5,-3.6+i*1.8+.5,22.6,25.8) for i in range(5)]
wall(-h,h,20.8,28.4,A,0,C)
for q in A: window(*q,0,.5,C,'steel',1,(.7,)); surround(*q,0,.14,.1,C)
for x in (-4.5,-2.7,-.9,.9,2.7,4.5): column(x,.15,22.4,26,.17,C,7)
box(-4.9,4.9,22.1,22.4,0,.45,C,'b'); cornice(28.0,2.2,1.4,-h,h,C,0,-15,True)
for i in range(18): x=-h+(i+.5)*2*h/18; box(x-.16,x+.16,28.5,29.05,.3,1.05,C,'bt')
balustrade(-h,h,30.2,1.1,18,C)
for s in (-1,1):
    at(s*h,-7.5,90*s,0); wall(-7.5,7.5,20.5,28.4,[(x-.5,x+.5,22.6,25.8) for x in (-4,-1.4,1.2,3.8)],0,C); cornice(28.0,2.2,1.0,-7.5,7.5,C)
    for x in (-4,-1.4,1.2,3.8): window(x-.5,x+.5,22.6,25.8,0,.5,C,'steel',1,(.7,))
    wall(-7.5,7.5,-6.5,20.5,[],0,C)
    at(); box(s*7.6-1.0,s*7.6+1.0,30.2,32.2,-1.6,.6,C,'d'); lathe([(.95,32.2),(1.05,33.6),(.75,34.6),(.85,35.6),(.5,36.6),(.62,37.2),(.3,38.0),(.36,38.5),(0,39.2)],s*7.6,-.5,10,C); cartouche(s*7.6,34.6,.3,2.0,C)
# the block with the round window: the same on all four sides
for q in range(4):
    at(0,-9.6,q*90,8.2); w=7.0
    wall(-w,w,30.0,37.0,[(-3.7,3.7,30.6,35.6)],0,C); arched(0,3.7,30.6,31.8,35.6,0,.9,C,None,ring=.8,seg=14)
    for x in (-1.6,1.6): box(x-.22,x+.22,30.6,35.1,-.85,-.35,C,'btd')
    box(-3.7,3.7,31.6,31.8,-.85,-.5,C,'blr'); 
    for i in range(9): x=-3.7+(i+.5)*7.4/9; box(x-.03,x+.03,30.6,31.8+math.sqrt(max(0,3.7**2-x*x)),-.9,-.8,'steel','btd')
    cornice(36.6,1.6,.9,-w,w,C); box(-w,w,38.2,38.45,-.2,.35,C,'dlr'); box(-w,w,39.5,39.75,-.25,.4,C,'lr')
    for i in range(15): x=-w+(i+.5)*2*w/15; box(x-.1,x+.1,38.45,39.5,-.05,.2,C,'td'); lathe([(0,38.6),(.26,38.8),(.3,38.97),(.26,39.15),(0,39.35)],x+w/15,.08,5,C)
    at(0,-9.6,q*90+45,10.6); w=1.75; wall(-w,w,30.0,37.0,[],0,C); cornice(36.6,1.6,.9,-w,w,C); box(-w,w,38.2,39.75,-.2,.35,C,'d'); box(-.75,.75,30,40.6,-.3,.5,C,'d'); box(-.6,.6,40.6,42.2,-1.6,.2,C,'d'); cartouche(0,34,.5,1.8,C)
at(); lathe([(10.4,38.2),(5,38.3)],0,-9.6,8,'lead',False,math.pi/8)
d=5.1; w=2*d*math.tan(math.pi/8); h=w/2
for q in range(8):
    at(0,-9.6,q*45,d); main=q%2==0
    if main:
        X=(-1.15,0,1.15); H=[(x-.42,x+.42,40.4,44.2) for x in X]+[(x-.42,x+.42,44.9,49.2) for x in X]; wall(-h,h,38.2,51.0,H,0,C)
        for x in X:
            window(x-.42,x+.42,40.4,44.2,0,.55,C,'dark',1,[k/9 for k in range(1,9)],.09,'dark'); arched(x,.42,44.9,48.4,49.2,0,.55,C,None,glass='dark',ring=.12,seg=6)
            for k in range(9): box(x-.42,x+.42,45.1+k*.4,45.2+k*.4,-.55,-.42,'dark','blr')
        for x in (-1.72,-.575,.575,1.72): column(x,.16,40.2,48.6,.16,C,7); pinnacle(x,.16,49.2,1.3,.15,C)
        box(-2.0,2.0,39.9,40.2,0,.4,C,'b')
        R=[(math.sin(2*math.pi*i/20),math.cos(2*math.pi*i/20)) for i in range(21)]; u=54.4
        face([(1.05*a,u+1.05*b,.5) for a,b in R[:-1]][::-1],'dial')
        for (a,b),(c,e) in zip(R,R[1:]): face([(1.05*a,u+1.05*b,.5),(1.35*a,u+1.35*b,.66),(1.35*c,u+1.35*e,.66),(1.05*c,u+1.05*e,.5)],C); face([(1.35*a,u+1.35*b,.66),(1.35*a,u+1.35*b,0),(1.35*c,u+1.35*e,0),(1.35*c,u+1.35*e,.66)],C)
        for i in range(12): t=i*math.pi/6; x,v=.86*math.sin(t),u+.86*math.cos(t); box(x-.035,x+.035,v-.08,v+.08,.5,.53,'dark','b')
        face([(-.05,u-.05,.55),(.05,u-.05,.55),(.4,u+.5,.55),(.34,u+.54,.55)],'dark'); face([(-.03,u+.03,.56),(-.02,u-.04,.56),(.8,u-.22,.56),(.8,u-.16,.56)],'dark')
        box(-1.6,1.6,52.5,56.0,0,.45,C,'bd'); ext([(56.0,0),(56.05,.6),(56.3,.75),(56.5,.75),(56.5,0)],-1.9,1.9,C,True); cartouche(0,57.6,.3,2.2,C)
    else: wall(-h,h,38.2,51.0,[],0,C,(41,)); cartouche(0,47.4,.05,1.7,C); box(-.9,.9,40.5,45.4,0,.12,C,'b'); wall(-h,h,52.4,57.0,[],0,C)
    if main: wall(-h,h,52.4,57.0,[],0,C)
    cornice(51.0,1.4,.8,-h,h,C); cornice(56.6,1.0,.8,-h,h,C,0,-1.2); box(-h,h,57.6,59.0,.1,.4,C,'d')
    for s in (-1,1): pinnacle(s*1.1,.2,59.0,2.6 if main else 1.8,.28,C)
    at(0,-9.6,q*45+22.5,d/math.cos(math.pi/8)); column(0,-.05,38.4,51,.34,C,8); column(0,-.05,52.4,56.6,.34,C,8); box(-.5,.5,57.6,60.0,-.7,.35,C,'d'); pinnacle(0,-.15,60.0,6.4,.5,C,8)
at(); lathe([(5.6,57.6),(3,58.2),(.4,58.8),(.09,59),(.06,70)],0,-9.6,8,'lead',False,math.pi/8); make('cib_front',675,110)
# ---- the gate of the passage, and five metres of its glass roof
begin(); h=8.1; X=((0,2.5,5.6),(-5.5,1.6,5.0),(5.5,1.6,5.0))
for back in (0,1):
    at(0,0,180*back,.9)
    wall(-h,h,-2.5,16.6,[(x-r,x+r,-2.5,s+r+.3) for x,r,s in X]+[(x-.55,x+.55,10.8,13.8) for x in (-6,-4.2,-1.7,0,1.7,4.2,6)],0,C,(9.2,))
    for x,r,s in X:
        P=[(x-r*math.cos(math.pi*q/12),s+r*math.sin(math.pi*q/12)) for q in range(13)]; t=s+r+.3; k=1+.4/r
        for (a,b),(c,e) in zip(P,P[1:]):
            face([(a,b,0),(c,e,0),(c,t,0),(a,t,0)],C); face([(a,b,-.9),(c,e,-.9),(c,e,0),(a,b,0)],C,True)
            y=[(x+(p-x)*k,s+(v-s)*k) for p,v in ((a,b),(c,e))]; face([(a,b,.16),(c,e,.16),(y[1][0],y[1][1],.16),(y[0][0],y[0][1],.16)],C); face([(y[0][0],y[0][1],.16),(y[1][0],y[1][1],.16),(y[1][0],y[1][1],0),(y[0][0],y[0][1],0)],C)
        for q in (-1,1): face([(x+q*r,-2.5,0),(x+q*r,-2.5,-.9),(x+q*r,s,-.9),(x+q*r,s,0)],C)
        cartouche(x,t+.5,.1,1.3 if r>2 else .9,C)
    for x in (-6,-4.2,-1.7,0,1.7,4.2,6): window(x-.55,x+.55,10.8,13.8,0,.4,C,'steel',1,(.7,)); surround(x-.55,x+.55,10.8,13.8,0,.16,.12,C,True)
    for x in (-7.6,-3.3,3.3,7.6): box(x-.45,x+.45,-2.5,.2,0,.5,G,'bd'); column(x,.3,.2,8.9,.34,C,9); box(x-.4,x+.4,10.2,15.0,0,.3,C,'bd')
    cornice(9.0,1.2,.9,-h,h,C); cornice(15.0,1.6,.9,-h,h,C); balustrade(-h,h,16.6,.6,16,C)
at(); box(-h,h,16.5,16.6,-.9,.9,C,'fblrd'); make('cib_gate',705,110)
begin(); h=7.6; P=[(-h+2*h*i/8,16.0+3.4*(1-(-1+2*i/8)**2)) for i in range(9)]
def bar(a,b,t=.07):
    dx,du,do=b[0]-a[0],b[1]-a[1],b[2]-a[2]; l=math.hypot(dx,du,do); nx,no=-do/l*t,dx/l*t
    if abs(nx)+abs(no)<.01: nx=t
    face([(a[0]-nx,a[1],a[2]-no),(b[0]-nx,b[1],b[2]-no),(b[0]+nx,b[1],b[2]+no),(a[0]+nx,a[1],a[2]+no)],'steel')
for z in (0,2.5):
    for i in range(8): (a,b),(c,d)=P[i],P[i+1]; m=((a+c)/2,(b+d)/2+.05,z+1.25); bar((a,b,z),(c,d,z)); bar((a,b,z),m); bar((c,d,z),m); bar((a,b,z+2.5),m); bar((c,d,z+2.5),m)
for x,u in (P[0],P[-1]): box(x-.18,x+.18,u-.3,u+.05,0,5,'steel','fb')
make('cib_glass',730,110)
# The towers made in the first round stay in the workshop file, out of the way of the export.
old=bpy.data.collections.get('retired') or bpy.data.collections.new('retired')
for n in ('palace','turret'):
    o=bpy.data.objects.get(n)
    if o and n in bpy.data.collections['landmarks'].objects: old.objects.link(o); bpy.data.collections['landmarks'].objects.unlink(o)
