"""The bays of the Palacio Real and the arcade beside it. Runs inside Blender with models/landmarks.blend open; every script here stands alone, because Blender runs them one at a time."""
import bpy, math
SC=bpy.data.scenes['Scene']
V=[];F=[];M=[];S=[];MATS=[]
def begin():
    for l in (V,F,M,S,MATS): l.clear()
def face(pts,m,smooth=False):
    n=len(V); V.extend([(x,-o,u) for x,u,o in pts]); F.append(tuple(range(n,n+len(pts))))
    if m not in MATS: MATS.append(m)
    M.append(MATS.index(m)); S.append(smooth)
def box(x0,x1,u0,u1,o0,o1,m,skip=''):
    if 'f' not in skip: face([(x0,u0,o1),(x1,u0,o1),(x1,u1,o1),(x0,u1,o1)],m)
    if 'r' not in skip: face([(x1,u0,o1),(x1,u0,o0),(x1,u1,o0),(x1,u1,o1)],m)
    if 'l' not in skip: face([(x0,u0,o0),(x0,u0,o1),(x0,u1,o1),(x0,u1,o0)],m)
    if 't' not in skip: face([(x0,u1,o1),(x1,u1,o1),(x1,u1,o0),(x0,u1,o0)],m)
    if 'd' not in skip: face([(x0,u0,o0),(x1,u0,o0),(x1,u0,o1),(x0,u0,o1)],m)
    if 'b' not in skip: face([(x1,u0,o0),(x0,u0,o0),(x0,u1,o0),(x1,u1,o0)],m)
def sbox(s,h,i,o,u0,u1,m='lime'):
    a,b=sorted((s*h,s*(h-i))); box(a,b,u0,u1,0,o,m,'b'+('r' if s>0 else 'l'))
def ext(pr,x0,x1,m,caps=False):
    for (u0,o0),(u1,o1) in zip(pr,pr[1:]): face([(x0,u0,o0),(x1,u0,o0),(x1,u1,o1),(x0,u1,o1)],m)
    if caps: face([(x1,u,o) for u,o in reversed(pr)],m); face([(x0,u,o) for u,o in pr],m)
def wall(x0,x1,u0,u1,holes,o,m):
    xs=sorted({x0,x1,*[h[i] for h in holes for i in (0,1)]}); us=sorted({u0,u1,*[h[i] for h in holes for i in (2,3)]})
    for a,b in zip(xs,xs[1:]):
        run=None
        for c,d in zip(us,us[1:]):
            if any(h[0]<=a and b<=h[1] and h[2]<=c and d<=h[3] for h in holes):
                if run: face([(a,run[0],o),(b,run[0],o),(b,run[1],o),(a,run[1],o)],m); run=None
            else: run=(run[0],d) if run else (c,d)
        if run: face([(a,run[0],o),(b,run[0],o),(b,run[1],o),(a,run[1],o)],m)
def window(a,b,c,d,o,dep,m,frame='frame',cols=2,rows=(0.72,),glass='glass'):
    i=o-dep
    face([(a,c,o),(a,c,i),(a,d,i),(a,d,o)],m); face([(b,c,i),(b,c,o),(b,d,o),(b,d,i)],m)
    face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m); face([(a,d,i),(b,d,i),(b,d,o),(a,d,o)],m)
    face([(a,c,i),(b,c,i),(b,d,i),(a,d,i)],glass)
    t=.07
    for x in [a+t/2,b-t/2]+[a+(b-a)*q/cols for q in range(1,cols)]: box(x-t/2,x+t/2,c,d,i,i+.07,frame,'btd')
    for u in [c+t/2,d-t/2]+[c+(d-c)*r for r in rows]: box(a,b,u-t/2,u+t/2,i,i+.06,frame,'blr')
def surround(a,b,c,d,o,w,out,m,foot=False):
    box(a-w,a,c,d+w,o,o+out,m,'bd'); box(b,b+w,c,d+w,o,o+out,m,'bd'); box(a,b,d,d+w,o,o+out,m,'blr')
    if foot: box(a-w-.08,b+w+.08,c-.22,c,o,o+out+.12,m,'b')
def lathe(pr,cx,co,seg,m,smooth=True):
    ang=[2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def arch(x0,x1,u0,u1,cx,r,spring,o,m,dep,seg=10,soffit=None):
    soffit=soffit or m; i=o-dep
    face([(x0,u0,o),(cx-r,u0,o),(cx-r,u1,o),(x0,u1,o)],m); face([(cx+r,u0,o),(x1,u0,o),(x1,u1,o),(cx+r,u1,o)],m)
    A=[(cx-r*math.cos(math.pi*q/seg),spring+r*math.sin(math.pi*q/seg)) for q in range(seg+1)]
    for (a,b),(c,d) in zip(A,A[1:]):
        face([(a,b,o),(c,d,o),(c,u1,o),(a,u1,o)],m); face([(a,b,i),(c,d,i),(c,d,o),(a,b,o)],soffit,True)
    face([(cx-r,u0,o),(cx-r,u0,i),(cx-r,spring,i),(cx-r,spring,o)],soffit); face([(cx+r,u0,i),(cx+r,u0,o),(cx+r,spring,o),(cx+r,spring,i)],soffit)
def make(name):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); SC.collection.objects.link(o)
    print(name,'tris',sum(len(f)-2 for f in F)); return o
def mat(name,c,rough,metal=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=(*c,1); n.inputs['Roughness'].default_value=rough; n.inputs['Metallic'].default_value=metal
mat('frame',(.55,.53,.48),.55); mat('lime',(.66,.625,.55),.8); mat('ashlar',(.47,.45,.41),.85); mat('dark',(.02,.02,.02),.9)
BAL=[(.11,.1),(.06,.16),(.12,.42),(.05,.72),(.1,.8),(.1,.9)]
def balustrade(w,u,o,m,n,edge=.36):
    box(-w/2,w/2,u,u+.22,o-.5,o,m,'blrd'); box(-w/2,w/2,u+1.12,u+1.36,o-.52,o+.03,m,'blr')
    for s in (-1,1): 
        a,b=sorted((s*w/2,s*(w/2-edge))); box(a,b,u+.22,u+1.12,o-.54,o+.05,m,'btd')
    for i in range(n): lathe([(r,u+.22+h) for r,h in BAL],-w/2+edge+(w-2*edge)*(i+.5)/n,o-.25,6,m)
def courses(x0,x1,u0,u1):
    pr=[(u0,.09)];u=u0;n=round((u1-u0)/.8);d=(u1-u0)/n
    for i in range(n): pr+=[(u+.05,.09),(u+.09,.2),(u+d-.04,.2),(u+d,.09)]; u+=d
    ext(pr,x0,x1,'granite')
def royal(name,round_):
    begin(); w=5.6; h=w/2
    ext([(0,.34),(1.1,.34),(1.2,.2)],-h,h,'granite')
    a,b=.95,.8
    courses(-h,-a,1.2,9.2); courses(a,h,1.2,9.2); courses(-a,a,1.2,2.0); courses(-a,a,5.0,6.4); courses(-a,a,7.9,9.2)
    window(-a,a,2.0,5.0,.2,.6,'granite'); window(-a,a,6.4,7.9,.2,.6,'granite',rows=())
    surround(-a,a,2.0,5.0,.2,.22,.1,'lime',True); surround(-a,a,6.4,7.9,.2,.18,.08,'lime',True)
    for i in range(7): box(-a+.14+i*.27-.015,-a+.14+i*.27+.015,2.0,5.0,.12,.15,'iron','btd')
    for u in (2.6,3.5,4.4): box(-a,a,u,u+.05,.11,.16,'iron','blr')
    ext([(9.2,.2),(9.25,.42),(9.5,.46),(9.62,.6),(9.8,.6),(9.9,.3),(9.9,0)],-h,h,'lime')
    H=[(-a,a,10.5,15.0),(-b,b,18.2,19.8),(-b,b,21.8,24.6)]
    wall(-h,h,9.9,27.4,H,0,'ashlar')
    window(-a,a,10.5,15.0,0,.55,'lime',rows=(.25,.5,.75)); window(-b,b,18.2,19.8,0,.5,'lime',rows=(.5,)); window(-b,b,21.8,24.6,0,.5,'lime',rows=(.35,.7))
    surround(-a,a,10.5,15.0,0,.36,.16,'lime'); surround(-b,b,18.2,19.8,0,.28,.12,'lime',True); surround(-b,b,21.8,24.6,0,.3,.13,'lime',True)
    ext([(10.1,0),(10.15,.55),(10.3,.75),(10.5,.8),(10.5,0)],-1.55,1.55,'lime',True)
    for s in (-1,1): ext([(9.9,0),(9.95,.2),(10.15,.5),(10.15,0)],s*1.1-.15,s*1.1+.15,'lime',True)
    box(-1.5,1.5,11.52,11.57,.68,.75,'iron','b'); box(-1.5,1.5,10.56,10.6,.69,.74,'iron','b')
    for i in range(16): x=-1.48+i*2.96/15; box(x-.012,x+.012,10.5,11.55,.7,.73,'iron','btd')
    for s in (-1,1):
        box(s*1.49-.015,s*1.49+.015,11.52,11.57,0,.72,'iron','b')
        for o in (.18,.36,.54): box(s*1.49-.012,s*1.49+.012,10.5,11.55,o-.012,o+.012,'iron','td')
        ext([(15.0,.12),(15.1,.35),(15.7,.5),(15.75,.12)],s*1.17-.14,s*1.17+.14,'lime',True)
    box(-1.31,1.31,15.36,15.72,0,.2,'lime','b')
    ext([(15.72,0),(15.76,.4),(15.92,.62),(16.0,.62),(16.0,0)],-1.62,1.62,'lime',True)
    R=2.02
    A=[(R*math.sin(t),16.0-R*math.cos(.93)+R*math.cos(t)) for t in [-.93+1.86*i/10 for i in range(11)]] if round_ else [(-1.62,16.0),(0,17.05),(1.62,16.0)]
    face([(A[0][0],16.0,.2),(A[-1][0],16.0,.2)]+[(x,u,.2) for x,u in reversed(A[1:-1])],'lime')
    for (x0,u0),(x1,u1) in zip(A,A[1:]):
        l=math.hypot(x1-x0,u1-u0); nx,nu=-(u1-u0)/l*.2,(x1-x0)/l*.2
        face([(x0,u0,.62),(x1,u1,.62),(x1+nx,u1+nu,.62),(x0+nx,u0+nu,.62)],'lime'); face([(x0+nx,u0+nu,.62),(x1+nx,u1+nu,.62),(x1+nx,u1+nu,0),(x0+nx,u0+nu,0)],'lime'); face([(x0,u0,.2),(x1,u1,.2),(x1,u1,.62),(x0,u0,.62)],'lime')
    for s in (-1,1):
        for i,o,u0,u1 in ((.86,.62,9.9,10.5),(.8,.56,10.5,10.75),(.72,.5,10.75,10.95),(.62,.42,10.95,25.7),(.66,.46,25.7,25.85),(.62,.42,25.85,26.0),(.7,.52,26.0,26.5),(.84,.6,26.5,26.75),(.76,.52,26.75,27.1),(.92,.68,27.1,27.4)): sbox(s,h,i,o,u0,u1)
    ext([(27.4,0),(27.4,.5),(27.9,.5),(27.95,.58),(28.3,.58),(28.35,.68),(28.5,.7),(28.55,.5),(29.6,.5),(29.7,.62),(29.95,.72),(29.95,1.3),(30.3,1.36),(30.45,1.5),(30.85,1.62),(31,1.62),(31,0)],-h,h,'lime')
    for i in range(7): x=-h+(i+.5)*w/7; ext([(29.62,.6),(29.66,1.05),(29.95,1.22),(29.95,.6)],x-.17,x+.17,'lime',True)
    balustrade(w,31,1.0,'lime',9)
    return make(name)
A1=royal('royal_a',False); B1=royal('royal_b',True)
def arcade(name):
    begin(); w=4.8; h=w/2
    arch(-h,h,0,7.6,0,1.55,4.6,0,'ashlar',.8,12)
    face([(-h,0,-3.4),(h,0,-3.4),(h,7.6,-3.4),(-h,7.6,-3.4)],'ashlar'); face([(-h,6.9,-3.4),(h,6.9,-3.4),(h,6.9,-.8),(-h,6.9,-.8)],'lime')
    box(-.9,.9,0,4.2,-3.4,-3.3,'dark','b'); surround(-.9,.9,0,4.2,-3.4,.25,.2,'lime')
    for s in (-1,1):
        for i,o,u0,u1 in ((.6,.45,0,.6),(.45,.3,.6,6.7),(.55,.4,6.7,7.0),(.5,.35,7.0,7.2),(.62,.48,7.2,7.6)): sbox(s,h,i,o,u0,u1)
        a,b=sorted((s*1.55,s*2.0)); box(a,b,4.35,4.6,0,.18,'lime','b')
    A=[(math.cos(math.pi*i/12),math.sin(math.pi*i/12)) for i in range(13)]
    for (a,b),(c,d) in zip(A,A[1:]):
        q=[(-1.55*a,4.6+1.55*b),(-1.55*c,4.6+1.55*d),(-1.87*c,4.6+1.87*d),(-1.87*a,4.6+1.87*b)]
        face([(x,u,.12) for x,u in q],'lime'); face([(*q[3],.12),(*q[2],.12),(*q[2],0),(*q[3],0)],'lime')
    ext([(6.05,0),(6.1,.3),(6.75,.38),(6.75,0)],-.22,.22,'lime',True)
    ext([(7.6,0),(7.6,.34),(8.0,.34),(8.05,.44),(8.55,.44),(8.65,.6),(8.8,.85),(9.05,.95),(9.1,.95),(9.1,0)],-h,h,'lime')
    balustrade(w,9.1,.5,'lime',8)
    return make(name)
C1=arcade('arcade')
