"""San Francisco el Grande, bays for the Teatro Real, the Prado and the market of San Miguel, the porches of the Prado and the Congress. Runs inside Blender with models/landmarks.blend open."""
import bpy, math
from mathutils import Vector
SC=bpy.data.scenes['Scene']
V=[];F=[];M=[];S=[];MATS=[];T=[0,0,1,0,0]
def begin():
    for l in (V,F,M,S,MATS): l.clear()
    at()
def at(cx=0,co=0,deg=0,d=0):
    T[:]=[cx,co,math.cos(math.radians(deg)),math.sin(math.radians(deg)),d]
def spot(x,u,o):
    cx,co,c,s,d=T; o+=d; return (cx+x*c+o*s,-(co+o*c-x*s),u)
def put(ids,m,smooth):
    F.append(tuple(ids))
    if m not in MATS: MATS.append(m)
    M.append(MATS.index(m)); S.append(smooth)
def face(pts,m,smooth=False):
    n=len(V)
    for x,u,o in pts: V.append(spot(x,u,o))
    put(range(n,n+len(pts)),m,smooth)
def stamp(name,x,u,o,k,deg,m):
    me=SC.objects[name].data; n=len(V); c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for v in me.vertices:
        X,O,U=v.co.x*k,-v.co.y*k,v.co.z*k; V.append(spot(x+X*c+O*s,u+U,o+O*c-X*s))
    for p in me.polygons: put([n+i for i in p.vertices],m,True)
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
def wall(x0,x1,u0,u1,holes,o,m):
    xs=sorted({x0,x1,*[h[i] for h in holes for i in (0,1)]}); us=sorted({u0,u1,*[h[i] for h in holes for i in (2,3)]})
    for a,b in zip(xs,xs[1:]):
        run=None
        for c,d in zip(us,us[1:]):
            if any(h[0]<=a and b<=h[1] and h[2]<=c and d<=h[3] for h in holes):
                if run: face([(a,run[0],o),(b,run[0],o),(b,run[1],o),(a,run[1],o)],m); run=None
            else: run=(run[0],d) if run else (c,d)
        if run: face([(a,run[0],o),(b,run[0],o),(b,run[1],o),(a,run[1],o)],m)
def window(a,b,c,d,o,dep,m,frame='dark',cols=2,rows=(0.33,0.66),glass='glass'):
    i=o-dep
    face([(a,c,o),(a,c,i),(a,d,i),(a,d,o)],m); face([(b,c,i),(b,c,o),(b,d,o),(b,d,i)],m)
    face([(a,c,o),(b,c,o),(b,c,i),(a,c,i)],m); face([(a,d,i),(b,d,i),(b,d,o),(a,d,o)],m)
    face([(a,c,i),(b,c,i),(b,d,i),(a,d,i)],glass)
    for q in range(1,cols): x=a+(b-a)*q/cols; box(x-.05,x+.05,c,d,i,i+.08,frame,'btd')
    for r in rows: u=c+(d-c)*r; box(a,b,u-.05,u+.05,i,i+.07,frame,'blr')
def surround(a,b,c,d,o,w,out,m,foot=False):
    box(a-w,a,c,d+w,o,o+out,m,'bd'); box(b,b+w,c,d+w,o,o+out,m,'bd'); box(a,b,d,d+w,o,o+out,m,'blr')
    if foot: box(a-w-.08,b+w+.08,c-.22,c,o,o+out+.12,m,'b')
def lathe(pr,cx,co,seg,m,smooth=True,turn=0):
    ang=[turn+2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def arch(x0,x1,u0,u1,cx,r,spring,o,m,dep,seg=8,soffit=None):
    soffit=soffit or m; i=o-dep
    face([(x0,u0,o),(cx-r,u0,o),(cx-r,u1,o),(x0,u1,o)],m); face([(cx+r,u0,o),(x1,u0,o),(x1,u1,o),(cx+r,u1,o)],m)
    A=[(cx-r*math.cos(math.pi*q/seg),spring+r*math.sin(math.pi*q/seg)) for q in range(seg+1)]
    for (a,b),(c,d) in zip(A,A[1:]):
        face([(a,b,o),(c,d,o),(c,u1,o),(a,u1,o)],m); face([(a,b,i),(c,d,i),(c,d,o),(a,b,o)],soffit,True)
    face([(cx-r,u0,o),(cx-r,u0,i),(cx-r,spring,i),(cx-r,spring,o)],soffit); face([(cx+r,u0,i),(cx+r,u0,o),(cx+r,spring,o),(cx+r,spring,i)],soffit)
def pane(cx,r,u0,spring,o,glass='glass',frame='dark',rows=3):
    A=[(cx-r*math.cos(math.pi*q/8),spring+r*math.sin(math.pi*q/8),o) for q in range(9)]; face([(cx-r,u0,o),(cx+r,u0,o)]+[*reversed(A)],glass)
    box(cx-.05,cx+.05,u0,spring+r,o,o+.08,frame,'btd')
    for i in range(1,rows+1): u=u0+(spring-u0)*i/rows; box(cx-r,cx+r,u-.05,u+.05,o,o+.07,frame,'blr')
def ring(cx,r,spring,w,o,out,m,seg=8,down=0):
    A=[(math.cos(math.pi*i/seg),math.sin(math.pi*i/seg)) for i in range(seg+1)]
    for (a,b),(c,d) in zip(A,A[1:]):
        q=[(cx-r*a,spring+r*b),(cx-r*c,spring+r*d),(cx-(r+w)*c,spring+(r+w)*d),(cx-(r+w)*a,spring+(r+w)*b)]
        face([(x,u,o+out) for x,u in q],m); face([(*q[3],o+out),(*q[2],o+out),(*q[2],o),(*q[3],o)],m)
    if down:
        for s in (-1,1): a,b=sorted((cx+s*r,cx+s*(r+w))); box(a,b,spring-down,spring,o,o+out,m,'bt')
def column(x,o,u0,u1,r,m,seg=12,rich=False):
    h=u1-u0; box(x-r*1.35,x+r*1.35,u0,u0+.35*r,o-r*1.35,o+r*1.35,m,'d')
    k=r*(2.1 if rich else 1.1)
    lathe([(r*1.3,u0+.35*r),(r*1.32,u0+.6*r),(r*1.1,u0+.75*r),(r,u0+.95*r),(r,u0+h*.33),(r*.86,u1-k),(r*.95,u1-k+.08*r),(r*.86,u1-k+.16*r),(r*(1.1 if rich else .9),u1-k*.55),(r*1.28,u1-.3*r)],x,o,seg,m)
    box(x-r*1.34,x+r*1.34,u1-.3*r,u1,o-r*1.34,o+r*1.34,m)
def ent(x0,x1,u0,u1,o,m,back=0,caps=True,out=.9):
    h=u1-u0; ext([(u0,back),(u0,o),(u0+.3*h,o),(u0+.31*h,o+.1),(u0+.36*h,o+.1),(u0+.37*h,o),(u0+.66*h,o),(u0+.7*h,o+.2*out),(u0+.78*h,o+.35*out),(u0+.8*h,o+.8*out),(u0+.92*h,o+.9*out),(u1,o+out),(u1,back)],x0,x1,m,caps)
def ped(x0,x1,u,h,o0,o1,m,out=.7,thick=.55):
    c=(x0+x1)/2; face([(x0,u,o1),(x1,u,o1),(c,u+h,o1)],m)
    for a,b in (((x0-out,u),(c,u+h+thick*.6)),((c,u+h+thick*.6),(x1+out,u))):
        l=math.hypot(b[0]-a[0],b[1]-a[1]); n=(-(b[1]-a[1])/l*thick,(b[0]-a[0])/l*thick); p,q=(a[0]+n[0],a[1]+n[1]),(b[0]+n[0],b[1]+n[1]); f=o1+out
        face([(*a,f),(*b,f),(*q,f),(*p,f)],m); face([(*p,f),(*q,f),(*q,o0),(*p,o0)],m if thick<.4 else 'lead'); face([(*a,o1),(*b,o1),(*b,f),(*a,f)],m)
BAL=[(.11,.1),(.06,.16),(.12,.42),(.05,.72),(.1,.8),(.1,.9)]
def balus(x0,x1,u,o,m,n=0,posts=True):
    n=n or max(1,round((x1-x0-.8)/.52)); e=.4 if posts else 0
    box(x0,x1,u,u+.22,o-.5,o,m,'d'); box(x0,x1,u+1.12,u+1.36,o-.52,o+.03,m)
    if posts: box(x0,x0+e,u+.22,u+1.12,o-.54,o+.05,m,'td'); box(x1-e,x1,u+.22,u+1.12,o-.54,o+.05,m,'td')
    for i in range(n): lathe([(r,u+.22+h) for r,h in BAL],x0+e+(x1-x0-2*e)*(i+.5)/n,o-.25,5,m)
def cross(x,o,u,h):
    lathe([(0,u),(.35,u+.15),(.42,u+.42),(.35,u+.7),(0,u+.84)],x,o,8,'gold'); box(x-.05,x+.05,u+.8,u+h,o-.05,o+.05,'iron'); box(x-.5,x+.5,u+h*.68,u+h*.68+.1,o-.05,o+.05,'iron')
def balcony(a,b,u,o,out):
    ext([(u-.4,o),(u-.35,o+out*.6),(u-.2,o+out),(u,o+out),(u,o)],a,b,'lime',True)
    for h in (.06,.98): box(a+.04,b-.04,u+h,u+h+.05,o+out-.1,o+out-.04,'iron','b')
    n=int((b-a)/.17)
    for i in range(n): x=a+.06+(b-a-.12)*i/(n-1); box(x-.012,x+.012,u,u+1.0,o+out-.08,o+out-.055,'iron','btd')
    for x in (a+.05,b-.05): box(x-.02,x+.02,u+.98,u+1.03,o,o+out-.05,'iron','b'); box(x-.012,x+.012,u,u+1,o+out*.5-.012,o+out*.5+.012,'iron','td')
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
mat('stucco',(.6,.47,.33),.85)
def cupola(r,u,h,seg,m,k,l,ribs=0):
    pr=[(r*math.cos(t),u+h*math.sin(t)) for t in [i*k/9 for i in range(10)]]; lathe(pr,0,0,seg,m)
    for q in range(ribs):
        a=q*2*math.pi/ribs; w=.09*r/4+.05; sa,ca=math.sin(a),math.cos(a)
        for (r0,u0),(r1,u1) in zip(pr,pr[1:]): face([((r0+.12)*sa-w*ca,u0,(r0+.12)*ca+w*sa),((r0+.12)*sa+w*ca,u0,(r0+.12)*ca-w*sa),((r1+.12)*sa+w*ca,u1,(r1+.12)*ca-w*sa),((r1+.12)*sa-w*ca,u1,(r1+.12)*ca+w*sa)],m)
    r1,u1=pr[-1]; lathe([(r1+.3,u1-.2),(r1+.3,u1+.3*l),(l*1.02,u1+.35*l),(l,u1+.36*l),(l,u1+2.6*l),(l*1.25,u1+2.7*l),(l*1.25,u1+2.9*l),(l*.95,u1+3.3*l),(l*.4,u1+3.9*l),(l*.12,u1+4.1*l)],0,0,10,m)
    for q in range(8):
        a=q*math.pi/4; lathe([(l*.17,u1+.6*l),(l*.17,u1+2.4*l)],math.sin(a)*(l+.02),math.cos(a)*(l+.02),5,'dark')
    return u1+4.0*l
# ---- San Francisco el Grande
begin()
for k in range(24):
    g=(k*15+180)%360-180
    if abs(g)<45: continue
    at(0,0,g,28); w=3.72; wall(-w,w,-9,1,[],.15,'granite'); face([(-w,1,.15),(w,1,.15),(w,1,0),(-w,1,0)],'granite'); wall(-w,w,1,17,[(-1,1,3.5,7.5),(-1,1,10.5,14.5)],0,'stucco')
    for c,d in ((3.5,7.5),(10.5,14.5)): window(-1,1,c,d,0,.5,'lime'); surround(-1,1,c,d,0,.28,.13,'lime',True)
    for s in (-1,1): box(s*3.3-.42,s*3.3+.42,1,17,0,.3,'lime','bd')
    ent(-w-.1,w+.1,17,19,.2,'lime',0,False,.7)
at(); lathe([(28.8,19),(18.4,22.6)],0,0,48,'lead')
for g in (-30,-15,0,15,30):
    at(0,0,g,30); w=3.98; r=1.7 if abs(g)<20 else 1.3
    arch(-w,w,0,10,0,r,5.4,0,'ashlar',1.4,10,'lime'); ring(0,r,5.4,.35,0,.18,'lime',10,5.4)
    if abs(g)<20: face([(-r,0,-1.4),(r,0,-1.4),(r,7.3,-1.4),(-r,7.3,-1.4)],'bronze'); box(-.04,.04,0,5.4,-1.4,-1.3,'dark','btd'); box(-r,r,5.3,5.5,-1.4,-1.25,'bronze','blr')
    else: pane(0,r,0,5.4,-1.0)
    wall(-w,w,-9,0,[],.2,'granite'); wall(-w,w,11.8,19,[(-1,1,13.2,17)],0,'ashlar'); window(-1,1,13.2,17,0,.6,'lime'); surround(-1,1,13.2,17,0,.3,.15,'lime',True); ped(-1.6,1.6,17.45,.75,0,.18,'lime',.25,.2)
    for s in (-1,1): column(s*3.4,.42,0,10,.52,'lime',12); column(s*3.4,.35,11.8,19,.42,'lime',12,True)
    ent(-w-.2,w+.2,10,11.8,.75,'lime',0,False,.7); ent(-w-.2,w+.2,19,20.8,.65,'lime',-1,False,.8); balus(-w-.1,w+.1,20.8,.75,'lime')
for i in range(4): lathe([(37-i*1.1,-9),(37-i*1.1,-.8+i*.2),(30,-.8+i*.2)],0,0,48,'granite',False) if i==0 else lathe([(37-i*1.1,-1+i*.2),(37-i*1.1,-.8+i*.2),(30,-.8+i*.2)],0,0,48,'granite',False)
at(0,0,0,30); ped(-3.6,3.6,20.8,2.0,-1.5,.7,'lime')
for g in (-46,46):
    t=math.radians(g); X,O=29.5*math.sin(t),29.5*math.cos(t)
    for deg in (0,90,180,270):
        at(X,O,g+deg,3.8); h=3.8; wall(-h,h,-9,20.8,[(-.8,.8,3.5,7.5),(-.8,.8,13,17)],0,'ashlar')
        for c,d in ((3.5,7.5),(13,17)): window(-.8,.8,c,d,0,.5,'lime'); surround(-.8,.8,c,d,0,.25,.13,'lime',True)
        for s in (-1,1): box(s*3.2-.5,s*3.2+.5,0,19,0,.35,'lime','bd')
        ent(-h,h,10,11.8,.4,'lime',0,True,.6); ent(-h,h,19,20.8,.4,'lime',0,True,.7)
        at(X,O,g+deg,3.2); h=3.2; arch(-h,h,20.8,28.4,0,1.1,25.4,0,'ashlar',.9,8,'lime'); ring(0,1.1,25.4,.25,0,.12,'lime',8,4.4); ent(-h,h,28.4,29.8,.3,'lime',0,True,.6)
        for s in (-1,1): box(s*2.4-.35,s*2.4+.35,20.8,28.4,0,.28,'lime','bd')
    at(X,O,g); box(-3,3,29.7,29.8,-3,3,'lead','d'); box(-2,2,20.8,28,-.2,.2,'dark'); lathe([(3.1,29.8),(3.0,31.2)],0,0,16,'lime'); u=cupola(3.0,31.2,3.2,16,'lead',1.3,.6,8); cross(0,0,u,2.0)
for k in range(16):
    at(0,0,k*22.5,18.2); w=3.66; wall(-w,w,22.0,30,[],0,'stucco'); wall(-w,w,30,30.1,[],0,'lime')
    box(-1.4,1.4,24,28.4,0,.14,'lime','b'); face([(-1.1,24.4,.16),(1.1,24.4,.16),(1.1,28,.16),(-1.1,28,.16)],'glass'); box(-.05,.05,24.4,28,.16,.22,'dark','btd')
    for s in (-1,1): box(s*3.2-.45,s*3.2+.45,22.5,29,0,.35,'lime','bd')
    ent(-w-.2,w+.2,29,31,.3,'lime',0,False,.8)
at(); lathe([(19.3,31),(18.1,31.05),(18.1,31.8),(17.7,31.9)],0,0,48,'lead'); u=cupola(17.7,31.9,15.5,48,'lead',1.42,2.3,24); cross(0,0,u,3.6)
for g in (-102,-133,102,133,-68,68):
    t=math.radians(g); at(23.6*math.sin(t),23.6*math.cos(t)); lathe([(4.3,19.5),(4.3,23),(4.6,23.1),(4.6,23.5),(3.9,23.6)],0,0,16,'lime'); cupola(3.9,23.6,3.6,16,'lead',1.3,.75,8)
make('francisco')
# ---- Teatro Real
def teatro(name,extra):
    begin(); w=5.0; h=w/2
    ext([(0,.3),(1,.3),(1.1,.15),(1.1,0)],-h,h,'granite'); arch(-h,h,1.1,6.4,0,1.15,3.9,.12,'ashlar',.6,10,'lime'); pane(0,1.15,1.1,3.9,-.48,'glass','frame'); ring(0,1.15,3.9,.3,.12,.12,'lime',10,2.8)
    for u in (1.7,2.5,3.3,4.1,4.9,5.7):
        for s in (-1,1): a,b=sorted((s*1.5,s*h)); box(a,b,u,u+.05,.05,.125,'dark','blrtd')
    ent(-h,h,6.4,7.4,.2,'lime',0,False,.5); wall(-h,h,7.4,18,[(-.85,.85,7.9,11.9),(-.75,.75,14.4,16.6)],0,'stucco')
    window(-.85,.85,7.9,11.9,0,.45,'lime','frame'); surround(-.85,.85,7.9,11.9,0,.3,.16,'lime'); ped(-1.35,1.35,12.55,.8,0,.2,'lime',.25,.22); box(-1.4,1.4,12.2,12.55,0,.35,'lime','b'); balcony(-1.35,1.35,7.9,0,.75)
    window(-.75,.75,14.4,16.6,0,.4,'lime','frame',2,(.5,)); surround(-.75,.75,14.4,16.6,0,.25,.13,'lime',True)
    top=18
    if extra:
        ent(-h,h,17.4,18.4,.1,'lime',0,False,.4); wall(-h,h,18.4,18.4+extra,[(-.75,.75,19.6,23)],0,'stucco'); window(-.75,.75,19.6,23,0,.4,'lime','frame'); surround(-.75,.75,19.6,23,0,.25,.13,'lime',True); top=18+extra
        if extra>7: wall(-.7,.7,24,26,[],.02,'lime'); surround(-.7,.7,24,26,0,.2,.1,'lime')
    for s in (-1,1): a,b=sorted((s*h,s*(h-.5))); box(a,b,7.4,top,0,.28,'lime','bd'); a,b=sorted((s*h,s*(h-.58))); box(a,b,top-.6,top,0,.4,'lime','b')
    ent(-h,h,top,top+2,.3,'lime',0,False,.9); balus(-h,h,top+2,.6,'lime'); print(top+2)
    make(name)
teatro('teatro_a',0); teatro('teatro_b',9)
# ---- the Prado's long gallery
begin(); w=5.4; h=w/2; ext([(0,.25),(1.4,.25),(1.5,0)],-h,h,'granite'); arch(-h,h,1.5,8.4,0,1.2,5.6,0,'brick',.7,10,'stone'); pane(0,1.2,1.5,5.6,-.7,'glass','frame'); ring(0,1.2,5.6,.42,0,.14,'stone',10,4.1); box(-1.75,1.75,1.3,1.5,0,.3,'stone','b')
for s in (-1,1): a,b=sorted((s*h,s*(h-.5))); box(a,b,1.5,8.4,0,.16,'stone','bd')
ent(-h,h,8.4,9.5,.12,'stone',-1.4,False,.45); wall(-h,h,9.5,14.8,[(-.95,.95,10.4,13.6)],-1.3,'brick'); window(-.95,.95,10.4,13.6,-1.3,.3,'stone','frame'); surround(-.95,.95,10.4,13.6,-1.3,.25,.1,'stone',True)
for s in (-1,1): column(s*h*.5,-.32,9.5,14.8,.36,'stone',12,True)
face([(-h,14.8,-1.3),(h,14.8,-1.3),(h,14.8,.1),(-h,14.8,.1)],'stone'); ent(-h,h,14.8,16.5,.05,'stone',-1.3,False,.7); make('prado_bay')
# ---- its porch
begin(); box(-10.2,10.2,-1.2,1.2,-6,3.2,'granite','d')
for i in range(5): box(-9-0*i,9+0*i,-1.2 if i==0 else i*.2,(i+1)*.2+0,3.2,5.0-i*.36,'granite','bd')
wall(-10,10,1.2,16,[(-1.5,1.5,1.2,6.2),(-7.2,-5.2,1.2,5),(5.2,7.2,1.2,5),(-1.2,1.2,8.5,11.5),(-7.1,-5.3,8.5,11.5),(5.3,7.1,8.5,11.5)],-3,'stone')
for a,b,c,d in ((-1.5,1.5,1.2,6.2),(-7.2,-5.2,1.2,5),(5.2,7.2,1.2,5)): window(a,b,c,d,-3,.5,'stone','dark',2,(.25,.5,.75),'bronze'); surround(a,b,c,d,-3,.4,.22,'lime')
for a,b in ((-1.2,1.2),(-7.1,-5.3),(5.3,7.1)): window(a,b,8.5,11.5,-3,.5,'stone','frame'); surround(a,b,8.5,11.5,-3,.3,.15,'lime',True)
for i in range(6): column(-8.9+i*3.56,1.6,1.2,13.2,.85,'stone',18)
for s in (-1,1): box(s*9.6-.6,s*9.6+.6,1.2,13.2,-6,-2.4,'stone','bd'); a,b=sorted((s*10,s*10.2)); box(a,b,1.2,13.2,-6,-2.4,'stone')
ent(-10.1,10.1,13.2,16,2.5,'stone',-6,True,.9); box(-9.8,9.8,16,20.6,-6,1.6,'stone','d'); ent(-9.8,9.8,20.2,21.2,1.6,'stone',-6,True,.5); box(-6.4,6.4,16.9,19.6,1.6,1.66,'marble','b'); surround(-6.4,6.4,16.9,19.6,1.6,.25,.25,'stone',True)
for i in range(11): stamp('allegory',-5.6+i*1.12,16.95,1.62,1.25+.18*((i*7)%3),(i*47)%60-30,'marble')
make('velazquez')
# ---- the Congress
begin(); box(-10.4,10.4,-1.5,3,-1,5.2,'granite','d')
for i in range(12): box(-9.4,9.4,-1.5 if i==0 else i*.25,(i+1)*.25,5.2,9.4-i*.35,'granite','bd')
wall(-9.8,9.8,3,16,[(-1.6,1.6,3,9),(-6.6,-4.6,3,8),(4.6,6.6,3,8)],.3,'stone')
for a,b,c,d in ((-1.6,1.6,3,9),(-6.6,-4.6,3,8),(4.6,6.6,3,8)): window(a,b,c,d,.3,.4,'stone','dark',2,(.2,.4,.6,.8),'bronze'); surround(a,b,c,d,.3,.4,.24,'lime')
for i in range(6): column(-8.4+i*3.36,3.9,3,13.6,.62,'stone',18,True)
ent(-9.6,9.6,13.6,16,4.6,'stone',0,True,.9); ped(-9.6,9.6,16,3.6,0,4.6,'stone',.9)
for i in range(13): x=-6.6+i*1.1; q=(3.0*(1-abs(x)/8.4)); stamp('allegory',x,16.05,4.75,max(.55,q*.55),(i*53)%70-35,'marble')
for s in (-1,1): box(s*11.6-1.0,s*11.6+1.0,-1.5,2.9,5.6,9.4,'granite','d'); box(s*11.6-1.15,s*11.6+1.15,2.9,3.15,5.4,9.6,'lime'); stamp('lion1',s*11.6,3.15,7.5,1.75,0,'bronze')
make('congreso')
# ---- the iron market
begin(); w=3.7; h=w/2; ext([(0,.12),(.85,.12),(.95,.2),(1.0,.2),(1.0,-.1)],-h,h,'granite')
lathe([(.2,1.0),(.2,1.25),(.11,1.35),(.1,4.5),(.2,4.6),(.24,4.85)],-h,0,8,'jet'); face([(-h,1,-.08),(h,1,-.08),(h,6.1,-.08),(-h,6.1,-.08)],'glass')
for i in range(1,5): x=-h+w*i/5; box(x-.03,x+.03,1,4.85,-.08,.0,'jet','btd')
for u in (1.0,3.4,4.75): box(-h,h,u,u+.09,-.08,.05,'jet','blr')
ring(0,h-.16,4.85,.12,-.04,.08,'jet',12); box(-h,h,6.0,6.35,-.1,.14,'jet','lr'); ext([(6.35,.1),(6.5,.35),(6.62,.6),(6.9,.6),(7.0,.5),(7.0,-.2)],-h,h,'jet')
for i in range(6): x=-h+w*(i+.5)/6; lathe([(.16,5.62),(.16,5.68)],x,0,8,'jet'); box(x-.05,x+.05,7.0,7.35,.45,.5,'jet','d')
make('market')
# ---- a narrow pier for the short faces of the palace
begin(); w=2.0; h=1.0; ext([(0,.34),(1.1,.34),(1.2,.2),(9.2,.2),(9.25,.42),(9.5,.46),(9.62,.6),(9.8,.6),(9.9,.3),(9.9,0)],-h,h,'granite'); wall(-h,h,9.9,27.4,[],0,'ashlar')
for i,o,u0,u1 in ((.14,.62,9.9,10.5),(.24,.42,10.5,25.7),(.2,.46,25.7,26.0),(.12,.56,26.0,26.75),(.04,.68,26.75,27.4)): box(-h+i,h-i,u0,u1,0,o,'lime','b')
ext([(27.4,0),(27.4,.5),(27.9,.5),(27.95,.58),(28.3,.58),(28.35,.68),(28.5,.7),(28.55,.5),(29.6,.5),(29.7,.62),(29.95,.72),(29.95,1.3),(30.3,1.36),(30.45,1.5),(30.85,1.62),(31,1.62),(31,0)],-h,h,'lime'); box(-h,h,31,32.36,.44,1.03,'lime','lr'); make('royal_c')
