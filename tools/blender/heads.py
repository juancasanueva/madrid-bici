"""The pieces that stand once on the fronts of fronts.py: the corner of the Banco de España with its clock, the round corner of the Edificio Metrópolis, the tower and the Minerva of the Círculo de Bellas Artes, the corner of the Instituto Cervantes with its caryatids, the portico of the Biblioteca Nacional, the middle of the Casa de Correos. Runs inside Blender with models/workshop.blend open; every script here stands alone, because Blender runs them one at a time. Height 0 is the floor of the house, o is out of the wall."""
import bpy, math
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
        face([(p,q,o),(s,t,o),(s,top,o),(p,top,o)],m); face([(p,q,i),(s,t,i),(s,t,o),(p,q,o)],m,True)
        if glass: face([(p,c,i),(s,c,i),(s,t,i),(p,q,i)],glass)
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
def lathe(pr,cx,co,seg,m,smooth=True,turn=0):
    ang=[turn+2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def cornice(u,h,d,x0,x1,m,o=0,back=0,caps=False): ext([(u,o),(u+.08*h,o+.15*d),(u+.4*h,o+.25*d),(u+.5*h,o+.75*d),(u+.85*h,o+d),(u+h,o+d),(u+h,back)],x0,x1,m,caps)
def blocks(u,x0,x1,n,o0,o1,m,h=.4,w=.14):
    for i in range(n): x=x0+(i+.5)*(x1-x0)/n; box(x-w,x+w,u,u+h,o0,o1,m,'bt')
def column(x,o,u0,u1,r,m,seg=8): lathe([(r*1.35,u0),(r*1.35,u0+r*.4),(r*1.05,u0+r*.8),(r,u0+r),(r*.86,u1-r*2),(r*.95,u1-r*1.9),(r*1.0,u1-r*1.4),(r*1.4,u1-r*.4),(r*1.4,u1)],x,o,seg,m)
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
def bar(a,b,t,m,seg=4):
    """A round bar from a to b, points as (x, height, o)."""
    d=[b[i]-a[i] for i in range(3)]; l=math.sqrt(sum([v*v for v in d])); d=[v/l for v in d]; e=(1,0,0) if abs(d[0])<.8 else (0,1,0)
    p=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]]; k=math.sqrt(sum([v*v for v in p])); p=[v/k for v in p]; q=[d[1]*p[2]-d[2]*p[1],d[2]*p[0]-d[0]*p[2],d[0]*p[1]-d[1]*p[0]]
    R=[[(c[i]+(p[i]*math.cos(w)+q[i]*math.sin(w))*r) for i in range(3)] for c,r in ((a,t[0]),(b,t[1])) for w in [2*math.pi*j/seg for j in range(seg)]]
    for j in range(seg): face([R[j],R[(j+1)%seg],R[seg+(j+1)%seg],R[seg+j]],m,True)
def figure(x,u,o,s,m,arm=0,seat=False):
    """A robed figure of stone or bronze, s metres high; one arm may be raised to the left (-1) or right (1)."""
    P=[(.17,0),(.19,.03),(.15,.16),(.13,.34),(.145,.46),(.11,.58),(.135,.68),(.15,.77),(.12,.82),(.045,.85),(.045,.87)] if not seat else [(.26,0),(.27,.05),(.24,.3),(.2,.44),(.14,.52),(.11,.6),(.14,.72),(.15,.78),(.12,.82),(.045,.85),(.045,.87)]
    lathe([(r*s,u+q*s) for r,q in P],x,o,9,m); lathe([(.045*s,u+.86*s),(.075*s,u+.9*s),(.08*s,u+.94*s),(.055*s,u+.985*s),(0,u+s)],x,o+.01*s,7,m)
    for g in (-1,1):
        a=(x+g*.135*s,u+.78*s,o)
        if g==arm: e=(x+g*.24*s,u+.86*s,o+.06*s); h=(x+g*.25*s,u+1.08*s,o+.08*s)
        else: e=(x+g*.2*s,u+.6*s,o+.02*s); h=(x+g*.12*s,u+.5*s,o+.17*s)
        bar(a,e,(.05*s,.042*s),m,5); bar(e,h,(.042*s,.03*s),m,5)
    for g in (-.07,.0,.08): bar((x+g*s,u+.62*s,o+.11*s),(x+g*1.5*s,u+.03*s,o+.18*s),(.018*s,.028*s),m,3)
GLYPH={'M':('10001','11011','10101','10001','10001'),'E':('111','100','110','100','111'),'T':('111','010','010','010','010'),'R':('110','101','110','101','101'),'O':('111','101','101','101','111'),'P':('111','101','111','100','100'),'L':('100','100','100','100','111'),'I':('1','1','1','1','1'),'S':('111','100','111','001','111'),'C':('111','100','100','100','111'),'V':('101','101','101','101','010'),'A':('010','101','111','101','101'),'N':('1001','1101','1011','1001','1001')}
def letters(text,x,u,o,s,m):
    k=s/5; w=sum([len(GLYPH[c][0])+1 for c in text])-1; p=x-w*k/2
    for c in text:
        for j,row in enumerate(GLYPH[c]):
            for i,b in enumerate(row):
                if b=='1': face([(p+i*k,u+(4-j)*k,o),(p+(i+1)*k,u+(4-j)*k,o),(p+(i+1)*k,u+(5-j)*k,o),(p+i*k,u+(5-j)*k,o)],m)
        p+=(len(GLYPH[c][0])+1)*k
def make(name,x=0,y=0):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); bpy.data.collections['landmarks'].objects.link(o); o.location=(x,y,0); print(name,'tris',sum([len(f)-2 for f in F]))
def grooved(x0,x1,u0,u1,n,o,m,d=.07):
    k=(u1-u0)/n
    for i in range(n): a,b=u0+i*k,u0+(i+1)*k-.06; ext([(a-.06,o),(a,o+d),(b,o+d),(b,o)],x0,x1,m)
def clock(x,u,o,r,m):
    R=[(math.sin(2*math.pi*i/20),math.cos(2*math.pi*i/20)) for i in range(21)]
    face([(x+r*.8*a,u+r*.8*b,o) for a,b in R[:-1]][::-1],'dial')
    for (a,b),(c,e) in zip(R,R[1:]): face([(x+.8*r*a,u+.8*r*b,o),(x+r*a,u+r*b,o+.14),(x+r*c,u+r*e,o+.14),(x+.8*r*c,u+.8*r*e,o)],m); face([(x+r*a,u+r*b,o+.14),(x+r*a,u+r*b,o-.5),(x+r*c,u+r*e,o-.5),(x+r*c,u+r*e,o+.14)],m)
    for i in range(12): t=i*math.pi/6; p,q=x+.66*r*math.sin(t),u+.66*r*math.cos(t); box(p-.03*r,p+.03*r,q-.07*r,q+.07*r,o,o+.03,'dark','b')
    face([(x-.04*r,u,o+.05),(x+.04*r,u,o+.05),(x+.32*r,u+.38*r,o+.05),(x+.26*r,u+.42*r,o+.05)],'dark'); face([(x,u+.03*r,o+.06),(x,u-.04*r,o+.06),(x+.62*r,u-.2*r,o+.06),(x+.62*r,u-.14*r,o+.06)],'dark')
def gable(a,b,u,h,o,out,m,deep=0):
    x=(a+b)/2; box(a,b,u,u+.3,o,o+out,m,'b')
    face([(a,u+.3,o+out*.25),(b,u+.3,o+out*.25),(x,u+.3+h,o+out*.25)],m)
    for p,q,s,t in ((a,u+.3,x,u+.3+h),(x,u+.3+h,b,u+.3)): face([(p,q,o+out),(s,t,o+out),(s,t+.35,o+out),(p,q+.35,o+out)],m); face([(p,q+.35,o+out),(s,t+.35,o+out),(s,t+.35,o-deep),(p,q+.35,o-deep)],m); face([(p,q,o+out*.25),(s,t,o+out*.25),(s,t,o+out),(p,q,o+out)],m)
C='white'; G='granite'; Y=210
# ---- the corner of the Banco de España
begin(); h=6.6; wall(-h,h,-1.5,6.2,[(-2,2,-1.0,5.4)],0,C); window(-2,2,-1,5.4,0,1.3,C,'bronze',6,(.12,.3,.62,.78),.1,'dark'); surround(-2,2,-1,5.4,0,.3,.2,C)
for s in (-1,1): column(s*2.75,.35,.2,5.7,.36,C,12); box(s*2.75-.5,s*2.75+.5,-1.5,.2,0,.85,C,'bd'); a,b=sorted((s*3.35,s*h)); grooved(a,b,-.4,6.0,9,0,C); cartouche(s*4.9,3.9,.08,1.3,C)
box(-3.3,3.3,5.7,6.2,0,.9,C,'b'); cornice(6.2,.9,.7,-h,h,C,0,0,True); balustrade(-3,3,7.1,.6,12,C)
wall(-h,h,7.1,17.6,[(-2.75,2.75,8.4,15.9)],0,C); arched(0,2.75,8.4,12.6,15.9,0,1.2,C,'bronze',(.5,),seg=16,ring=.55)
for r in (1.15,2.0):
    P=[(r*math.cos(math.pi*i/14),12.6+r*math.sin(math.pi*i/14)) for i in range(15)]
    for p,q in zip(P,P[1:]): bar((p[0],p[1],-1.12),(q[0],q[1],-1.12),(.05,.05),'bronze',3)
for i in range(1,8): t=math.pi*i/8; bar((1.15*math.cos(t),12.6+1.15*math.sin(t),-1.12),(2.75*math.cos(t),12.6+2.75*math.sin(t),-1.12),(.045,.045),'bronze',3)
for x in (-1.4,1.4): bar((x,8.4,-1.12),(x,12.6,-1.12),(.05,.05),'bronze',3)
cartouche(0,15.9,.2,1.5,C)
for s in (-1,1):
    column(s*3.15,.3,8.4,12.7,.24,C,9); box(s*3.15-.4,s*3.15+.4,12.7,13.1,0,.7,C,'b')
    a,b=sorted((s*3.8,s*5.3)); box(a,b,8.0,17.0,0,.2,C,'bd')
    for u in (9.3,11.2,13.1,15.0): cartouche((a+b)/2,u,.2,1.25,C)
    a,b=sorted((s*5.7,s*h)); box(a,b,7.1,17.2,0,.3,C,'bd')
    face([(s*h,-1.5,0),(s*h,-1.5,-1.8),(s*h,19.4,-1.8),(s*h,19.4,0)][::s],C)
cornice(17.2,2.2,1.5,-h,h,C,0,-3,True); blocks(17.75,-h,h,17,.25,1.1,C); box(-h,h,19.4,20.5,-.2,1.0,C,'d')
box(-2.0,2.0,20.5,21.4,-.6,1.0,C,'d'); clock(0,22.8,.75,1.5,C); cartouche(0,24.6,.3,1.0,C,True); lathe([(.9,20.5),(1.0,21.4),(.5,22.6),(.2,23.4)],-1.9,.3,7,C); lathe([(.9,20.5),(1.0,21.4),(.5,22.6),(.2,23.4)],1.9,.3,7,C)
for s in (-1,1): figure(s*2.6,20.5,.5,2.3,C,-s,True); box(s*5.5-.9,s*5.5+.9,20.5,21.3,-.9,1.1,C,'d'); cartouche(s*5.5,22.3,.5,1.9,C); lathe([(.8,21.3),(.9,22.2),(.45,23.2),(.55,23.7),(0,24.3)],s*5.5,-.1,8,C)
for a,b in ((1,1),(1,-1),(-1,1),(-1,-1)):
    bar((a*1.0,20.4,b*1.0-2.4),(a*.55,27,b*.55-2.4),(.12,.09),'iron',4)
    for u in (22,23.5,25,26.5): r=1.0-.45*(u-20.4)/6.6; bar((a*r,u,b*r-2.4),(a*r,u,-b*r-2.4),(.05,.05),'iron',3); bar((a*r,u,b*r-2.4),(-a*r,u,b*r-2.4),(.05,.05),'iron',3); bar((a*r,u-1.4,b*r-2.4),(-a*r,u,b*r-2.4),(.04,.04),'iron',3)
lathe([(.8,27),(.85,27.25),(.3,27.4),(.75,27.8),(.95,28.4),(.75,29.0),(.2,29.35),(0,29.9)],0,-2.4,12,'gold'); make('ban_corner',600,Y)
# ---- the round corner of the Edificio Metrópolis
begin(); d=7.3; w=2*d*math.tan(math.pi/12); h=w/2
for i in range(9):
    at(0,0,(i-4)*30,d); wall(-h,h,-1.5,5.0,[(-1.2,1.2,0,4.3)],0,C); arched(0,1.2,0,3.0,4.3,0,.7,C,'bronze',(.75,),ring=.24); grooved(-h,-1.45,.4,4.7,7,0,C); grooved(1.45,h,.4,4.7,7,0,C); cornice(4.6,.8,.8,-h,h,C)
    H=[(-.6,.6,5.8,8.6),(-.6,.6,9.7,12.4),(-.6,.6,15.4,18.6)]; wall(-h,h,5.4,21,H,0,C)
    for q in H:
        window(*q,0,.45,C,'frame',2,(.72,)); surround(*q,0,.2,.14,C); box(-1.0,1.0,q[2]-.2,q[2],0,.7,C,'b')
        for j in range(8): x=-.95+j*1.9/7; box(x-.018,x+.018,q[2],q[2]+.9,.62,.655,'iron','tdb')
        box(-.97,.97,q[2]+.9,q[2]+.95,.61,.67,'iron','d')
    cartouche(0,19.6,.1,1.2,C); cornice(12.9,1.5,1.0,-h,h,C); blocks(13.25,-h,h,5,.25,.8,C,.35,.1); cornice(20.6,1.6,1.1,-h,h,C); blocks(20.95,-h,h,5,.25,.9,C,.35,.1)
    wall(-h,h,22.2,26.0,[],0,C); cornice(25.4,1.4,.9,-h,h,C,0,-1.5)
    if i==4: box(-1.9,1.9,23.4,24.8,0,.25,'dark','b'); letters('METROPOLIS',0,23.87,.27,.46,'marble')
    else: cartouche(0,23.9,.05,1.9,C)
    for x in (-h+.45,h-.45): column(x,.1,5.5,12.9,.3,C,9)
    if i<8: at(0,0,(i-4)*30+15,d/math.cos(math.pi/12)); box(-.55,.55,14.4,15.2,-.2,.8,C,'bd'); figure(0,15.2,.25,3.2,C,1 if i%2 else -1); box(-.45,.45,22.2,25.6,-.2,.25,C,'bd'); figure(0,26.8,-.2,2.2,C)
make('met_drum',630,Y)
# ---- the tower of the Círculo de Bellas Artes, from the roof of its lower part on, and the Minerva
L='limestone'; begin(); w=4.3
for i in range(4):
    at(0,0,90*i,4.25); wall(-w,w,0,16.5,[(-.6,.6,q,q+2.6) for q in (2,6.5,11)],0,L)
    for q in (2,6.5,11): window(-.6,.6,q,q+2.6,0,.5,L,'steel',2,(.6,))
    box(-w,w,16.2,16.5,0,.4,L,'b'); wall(-w,w,16.5,23.6,[(-2.3,2.3,17.2,22.6)],0,L); arched(0,2.3,17.2,19.9,22.6,0,1.0,L,'steel',(.5,),seg=14,ring=.5); box(-2.5,2.5,16.9,17.2,0,.9,L,'b')
    for s in (-1,1): box(s*3.5-.45,s*3.5+.45,16.8,23.2,0,.2,L,'bd'); cartouche(s*3.4,24.0,.2,.8,L,True)
    for j in range(16): x=-2.4+j*.32; box(x-.02,x+.02,17.2,18.1,.8,.84,'iron','tdb')
    box(-2.45,2.45,18.1,18.16,.78,.86,'iron','d'); cornice(23.4,1.0,.6,-w,w,L)
    H=[(-2.9,-.5,25.0,29.2),(.5,2.9,25.0,29.2)]; wall(-w,w,24.4,29.8,H,0,L)
    for a,b,c,e in H:
        for x in (a,b): face([(x,c,0),(x,c,-.9),(x,e,-.9),(x,e,0)],L)
        face([(a,e,-.9),(b,e,-.9),(b,e,0),(a,e,0)],L); face([(a,c,0),(b,c,0),(b,c,-1.4),(a,c,-1.4)],L); face([(a,c,-1.4),(b,c,-1.4),(b,e,-1.4),(a,e,-1.4)],'dark'); column((a+b)/2,-.35,c,e,.16,L,7)
    cornice(29.5,1.5,.8,-w,w,L,0,-1); box(-3.4,3.4,31,31.9,-6.8,-.9,L,'db'); box(-2.2,2.2,31.9,32.7,-5.6,-2.0,L,'db')
at(); lathe([(.16,32.7),(.12,36),(.04,41)],0,0,6,'iron')
for u in (35.5,37,38.5): box(-.7,.7,u,u+.08,-.04,.04,'iron'); box(-.04,.04,u,u+.08,-.7,.7,'iron')
make('bel_tower',660,Y)
begin(); m='bronze'; box(-1.1,1.1,0,1.4,-1.1,1.1,L,'d'); box(-.9,.9,1.4,1.7,-.9,.9,L,'d'); figure(0,1.7,0,5.6,m,1); lathe([(.46,7.05),(.5,7.25),(.42,7.5),(0,7.65)],0,0,8,m)
P=[(-.65,7.0),(-.75,7.5),(-.4,7.95),(.15,8.05),(.5,7.75),(.35,7.55),(0,7.6),(-.35,7.4)]; face([(-.06,u,o) for o,u in P],m); face([(.06,u,o) for o,u in P][::-1],m); face([(-.06,8.05,.15),(.06,8.05,.15),(.06,7.95,-.4),(-.06,7.95,-.4)],m)
bar((1.45,1.7,.5),(1.45,9.2,.5),(.05,.05),m,5); lathe([(.05,9.2),(.16,9.45),(0,10)],1.45,.5,5,m)
R=[(math.sin(2*math.pi*i/14),math.cos(2*math.pi*i/14)) for i in range(15)]
for (a,b),(c,e) in zip(R,R[1:]): face([(-1.5,4.0,.5),(-1.35+.0*a,4.0+1.05*b,.35+1.0*a),(-1.35,4.0+1.05*e,.35+1.0*c)],m); face([(-1.3,4.0,.4),(-1.35,4.0+1.05*e,.35+1.0*c),(-1.35,4.0+1.05*b,.35+1.0*a)],m)
face([(-1.0,5.9,-.3),(1.0,5.9,-.3),(1.2,1.8,-1.3),(-1.2,1.8,-1.3)][::-1],m); make('bel_minerva',675,Y)
# ---- the corner of the Instituto Cervantes
begin(); h=4.5; wall(-h,h,-1.5,7.2,[(-1.35,1.35,-.3,5.6)],0,C); window(-1.35,1.35,-.3,5.6,0,1.4,C,'bronze',4,(.5,.62,.8),.09); grooved(-h,-3.0,-.2,7.0,9,0,C); grooved(3.0,h,-.2,7.0,9,0,C)
for s in (-1,1):
    box(s*2.1-.62,s*2.1+.62,-1.5,1.0,0,1.5,C,'bd')
    figure(s*2.1,1.0,.85,4.5,C); lathe([(.3,5.45),(.5,5.65),(.55,5.9)],s*2.1,.85,8,C); box(s*2.1-.62,s*2.1+.62,5.9,6.2,0,1.45,C,'b')
cornice(6.2,1.2,1.7,-3.0,3.0,C,0,0,True); box(-2.6,2.6,7.4,8.4,0,.9,C,'bd'); letters('CERVANTES',0,7.68,.92,.46,'bronze')
wall(-h,h,7.2,16.3,[(-.9,.9,9.2,11.0)],0,C); window(-.9,.9,9.2,11.0,0,.5,C,'bronze',3); surround(-.9,.9,9.2,11.0,0,.25,.2,C,True); cartouche(0,13.2,.15,2.8,C)
for s in (-1,1): box(s*3.7-.75,s*3.7+.75,7.2,14.4,0,.35,C,'bd'); cartouche(s*3.7,13.0,.35,1.1,C)
ext([(14.5,0),(14.5,.6),(15.6,.6),(15.7,.75),(16.1,.75),(16.12,.35)],-h,h,C,True); H=[(x-.32,x+.32,16.7,17.9) for x in (-.9,0,.9)]; wall(-h,h,16.1,18.3,H,.35,C)
for q in H: window(*q,.35,.5,C,'bronze',1)
cornice(18.2,1.4,1.0,-h,h,C,.35,-1.5,True); blocks(18.4,-h,h,16,.45,1.0,C,.35,.1); box(-h,h,19.6,20.9,-.1,.8,C,'d'); cartouche(0,20.9,.8,1.9,C)
for s in (-1,1): lathe([(.55,20.9),(.6,21.4),(.35,21.8),(.62,22.3),(.3,22.9),(0,23.1)],s*3.6,.35,8,C); face([(s*h,-1.5,0),(s*h,-1.5,-2.2),(s*h,19.6,-2.2),(s*h,19.6,0)][::s],C)
make('cer_corner',690,Y)
# ---- the portico of the Biblioteca Nacional: stairs, three gates, eight columns, the pediment with its figures
begin(); h=10.5; N=16
for i in range(N): u=-4.6+4.6*(i+1)/N; o=9.6-7.2*i/N; box(-7.4,7.4,u-4.6/N,u,o-.62,o,G,'bdlr')
for s in (-1,1):
    a,b=sorted((s*7.4,s*10)); box(a,b,-5.5,.1,0,5.2,G,'bd'); box(a,b,-5.5,-2.2,5.2,9.8,G,'bd'); box(s*8.7-.9,s*8.7+.9,-2.2,-.6,6.2,8.8,C,'d'); figure(s*8.7,-.6,7.4,3.0,C,0,True); box(s*8.7-.8,s*8.7+.8,.1,1.5,2.2,4.2,C,'d'); figure(s*8.7,1.5,3.2,3.1,C)
X=(-4.6,0,4.6); wall(-h,h,-5.5,8.2,[(x-1.4,x+1.4,0,6.6) for x in X],0,C,(0,))
for x in X: arched(x,1.4,0,4.6,6.6,0,1.6,C,'bronze',(.3,.6),seg=12,ring=.35); cartouche(x,6.9,.15,1.0,C); box(x-1.4,x+1.4,4.5,4.7,-1.6,-1.4,'bronze','blr')
for x in (-8.3,-6.6,-2.3,2.3,6.6,8.3): grooved(x-.42,x+.42,.3,7.9,10,0,C,.12)
cornice(8.0,1.1,.9,-h,h,C,0,-3.2); X=[-9.1+2.6*i for i in range(8)]
for x in X: box(x-.75,x+.75,9.1,9.9,-.9,.55,C,'d'); column(x,-.15,9.9,18.0,.52,C,14); [lathe([(0,17.1),(.2,17.25),(.26,17.45),(0,17.7)],x+a*.6,-.15+b*.6,5,C) for a in (-1,1) for b in (-1,1)]
for a,b in zip(X,X[1:]): balustrade(a+.75,b-.75,8.9,.1,3,C)
H=[(x-.85,x+.85,10.0,15.4) for x in (-7.8,-5.2,-2.6,0,2.6,5.2,7.8)]; wall(-h,h,9.1,18.2,H,-3.2,C)
for q in H: arched((q[0]+q[1])/2,.85,10.0,14.4,15.4,-3.2,.5,C,'frame',(.4,.75),ring=.2)
face([(-h,18.2,-3.2),(h,18.2,-3.2),(h,18.2,.4),(-h,18.2,.4)],C); ext([(18.2,.4),(18.8,.4),(18.85,.5),(19.3,.5),(19.3,.4),(20.1,.4)],-h,h,C,False); cornice(20.0,1.1,1.1,-h,h,C,.4,-6,True); blocks(20.25,-h,h,26,.5,1.2,C,.35,.12)
gable(-h-.6,h+.6,21.0,3.9,-.2,1.7,C,14)
for i,(x,s) in enumerate(((0,3.1),(-1.7,2.4),(1.7,2.4),(-3.2,2.0),(3.2,2.0),(-4.6,1.6),(4.6,1.6),(-6.1,1.1),(6.1,1.1),(-7.5,.8),(7.5,.8))): figure(x,21.3,.75,s,C,(-1 if x<0 else 1) if i%2 else 0,s<1.7)
box(-1.3,1.3,25,26.4,-.9,1.4,C,'d'); figure(0,26.4,.2,3.6,C,1); figure(-1.0,26.4,.3,1.9,C,0,True); figure(1.0,26.4,.3,1.9,C,0,True); lathe([(.28,30.4),(.34,30.55),(.28,30.7)],.9,.5,8,'gold')
for s in (-1,1):
    box(s*10.2-.7,s*10.2+.7,21.6,22.8,-.7,1.3,C,'d'); figure(s*10.2,22.8,.3,2.6,C)
    for a,b,u0,u1 in ((-14,-3.2,-5.5,20.4),(-3.2,0,-5.5,9.1)): face([(s*h,u0,b),(s*h,u0,a),(s*h,u1,a),(s*h,u1,b)][::s],C)
make('bib_front',720,Y)
# ---- the middle of the Casa de Correos
begin(); h=6.6; B='redbrick'; X=(-4.4,4.4); wall(-h,h,-1.2,5.6,[(-1.5,1.5,-.9,5.0)]+[(x-.72,x+.72,1.3,4.3) for x in X],0,C); arched(0,1.5,-.9,3.3,5.0,0,1.0,C,'bronze',(.5,),seg=12,ring=.4,glass='dark')
for x in X: window(x-.72,x+.72,1.3,4.3,0,.5,C,'frame',2,(.6,)); surround(x-.72,x+.72,1.3,4.3,0,.18,.1,C,True)
for x in (-6.2,-2.6,2.6,6.2): grooved(x-.38,x+.38,-.9,5.5,10,0,C,.22)
cornice(5.4,.8,.7,-h,h,C); box(-3.3,3.3,6.6,7.0,0,1.5,C,'b')
for s in (-1,1): ext([(5.6,.6),(6.0,.7),(6.6,1.35)],s*2.4-.3,s*2.4+.3,C,True)
for j in range(29): x=-3.2+j*6.4/28; box(x-.018,x+.018,7.0,8.05,1.38,1.42,'iron','tdb')
box(-3.25,3.25,8.05,8.12,1.36,1.44,'iron','d'); XX=(-4.4,-1.5,1.5,4.4); H=[(x-.72,x+.72,7.2,10.4) for x in XX]+[(x-.72,x+.72,13.0,15.2) for x in XX]; wall(-h,h,6.2,16.6,H,0,B)
for i,q in enumerate(H): window(*q,0,.4,C,'frame',2,(.36,.7)); surround(*q,0,.28,.14,C,i>3)
for x in XX: gable(x-1.2,x+1.2,10.8,.5,0,.5,C)
for x in (-6.25,-2.95,0,2.95,6.25): box(x-.35,x+.35,6.2,16.4,0,.3,C,'bd'); box(x-.45,x+.45,15.8,16.4,.3,.45,C,'bd')
box(-h,h,12.0,12.4,0,.24,C,'blr'); cornice(16.4,1.8,1.2,-h,h,C,0,-1,True); blocks(16.8,-h,h,18,.2,.9,C); gable(-h-.2,h+.2,18.2,2.9,0,1.2,C,5); cartouche(0,19.7,.35,2.0,C); figure(-2.4,18.5,.6,1.3,C,0,True); figure(2.4,18.5,.6,1.3,C,0,True)
for s in (-1,1): face([(s*h,-1.2,0),(s*h,-1.2,-1.2),(s*h,18.2,-1.2),(s*h,18.2,0)][::s],C)
make('cor_front',750,Y)
