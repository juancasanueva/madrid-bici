"""The palace clock and chapel dome, the railing, the kings of stone, Philip IV, Cervantes and the temple of Debod. Runs inside Blender with models/landmarks.blend open, whose figures it borrows."""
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
def stamp(name,x,u,o,k,deg,m,pitch=0):
    me=SC.objects[name].data; n=len(V); c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg)); a,b=math.cos(math.radians(pitch)),math.sin(math.radians(pitch))
    for v in me.vertices:
        X,O,U=v.co.x*k,-v.co.y*k,v.co.z*k; O+=k*1.0; O,U=O*a-U*b,O*b+U*a; O-=k*1.0
        V.append(spot(x+X*c+O*s,u+U,o+O*c-X*s))
    for p in me.polygons: put([n+i for i in p.vertices],m,True)
def box(x0,x1,u0,u1,o0,o1,m,skip=''):
    if 'f' not in skip: face([(x0,u0,o1),(x1,u0,o1),(x1,u1,o1),(x0,u1,o1)],m)
    if 'r' not in skip: face([(x1,u0,o1),(x1,u0,o0),(x1,u1,o0),(x1,u1,o1)],m)
    if 'l' not in skip: face([(x0,u0,o0),(x0,u0,o1),(x0,u1,o1),(x0,u1,o0)],m)
    if 't' not in skip: face([(x0,u1,o1),(x1,u1,o1),(x1,u1,o0),(x0,u1,o0)],m)
    if 'd' not in skip: face([(x0,u0,o0),(x1,u0,o0),(x1,u0,o1),(x0,u0,o1)],m)
    if 'b' not in skip: face([(x1,u0,o0),(x0,u0,o0),(x0,u1,o0),(x1,u1,o0)],m)
def taper(hx0,ho0,hx1,ho1,u0,u1,m,top=True):
    q=((-1,1),(1,1),(1,-1),(-1,-1))
    for (a,b),(c,d) in zip(q,q[1:]+q[:1]): face([(a*hx0,u0,b*ho0),(c*hx0,u0,d*ho0),(c*hx1,u1,d*ho1),(a*hx1,u1,b*ho1)],m)
    if top: face([(a*hx1,u1,b*ho1) for a,b in q],m)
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
def ent(x0,x1,u0,u1,o,m,back=0,caps=True,out=.9):
    h=u1-u0; ext([(u0,back),(u0,o),(u0+.3*h,o),(u0+.31*h,o+.1),(u0+.36*h,o+.1),(u0+.37*h,o),(u0+.66*h,o),(u0+.7*h,o+.2*out),(u0+.78*h,o+.35*out),(u0+.8*h,o+.8*out),(u0+.92*h,o+.9*out),(u1,o+out),(u1,back)],x0,x1,m,caps)
def obelisk(x,o,u,h,m): box(x-.45,x+.45,u,u+.9,o-.45,o+.45,m,'d'); lathe([(.42,u+.9),(.16,u+h*.8),(.3,u+h*.86),(.3,u+h*.95),(0,u+h)],x,o,6,m,False)
def cross(x,o,u,h):
    lathe([(0,u),(.35,u+.15),(.42,u+.42),(.35,u+.7),(0,u+.84)],x,o,8,'gold'); box(x-.05,x+.05,u+.8,u+h,o-.05,o+.05,'iron'); box(x-.5,x+.5,u+h*.68,u+h*.68+.1,o-.05,o+.05,'iron')
def make(name):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); SC.collection.objects.link(o)
    print(name,'tris',sum(len(f)-2 for f in F)); return o
def mat(name,c,rough,metal=0,glow=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=(*c,1); n.inputs['Roughness'].default_value=rough; n.inputs['Metallic'].default_value=metal
    if glow: n.inputs['Emission Color'].default_value=(*c,1); n.inputs['Emission Strength'].default_value=glow
mat('lantern',(1,.8,.5),.4,0,2); mat('sand',(.5,.4,.27),.9); mat('verdigris',(.2,.3,.25),.7,.2)
def cupola(r,u,h,seg,m,k,l,ribs=0):
    pr=[(r*math.cos(t),u+h*math.sin(t)) for t in [i*k/9 for i in range(10)]]; lathe(pr,0,0,seg,m)
    for q in range(ribs):
        a=q*2*math.pi/ribs; w=.09*r/4+.05; sa,ca=math.sin(a),math.cos(a)
        for (r0,u0),(r1,u1) in zip(pr,pr[1:]): face([((r0+.12)*sa-w*ca,u0,(r0+.12)*ca+w*sa),((r0+.12)*sa+w*ca,u0,(r0+.12)*ca-w*sa),((r1+.12)*sa+w*ca,u1,(r1+.12)*ca-w*sa),((r1+.12)*sa-w*ca,u1,(r1+.12)*ca+w*sa)],m)
    r1,u1=pr[-1]; lathe([(r1+.3,u1-.2),(r1+.3,u1+.3*l),(l*1.02,u1+.35*l),(l,u1+.36*l),(l,u1+2.6*l),(l*1.25,u1+2.7*l),(l*1.25,u1+2.9*l),(l*.95,u1+3.3*l),(l*.4,u1+3.9*l),(l*.12,u1+4.1*l)],0,0,10,m)
    for q in range(8):
        a=q*math.pi/4; lathe([(l*.17,u1+.6*l),(l*.17,u1+2.4*l)],math.sin(a)*(l+.02),math.cos(a)*(l+.02),5,'dark')
    return u1+4.0*l
# ---- the clock over the south front
begin(); box(-7.4,7.4,0,5.0,-2.4,0,'ashlar','d')
for x in (-6.9,-3.1,3.1,6.9): box(x-.5,x+.5,0,4.2,0,.32,'lime','bd')
ent(-7.4,7.4,4.2,5.3,.2,'lime',-2.4,True,.6); box(-3.4,3.4,5.3,8.4,-2.2,-.1,'ashlar','d'); ent(-3.4,3.4,8.2,9.1,0,'lime',-2.2,True,.5)
for s in (-1,1):
    for r,u in ((.9,5.9),(.6,7.0),(.35,7.8)): a,b=sorted((s*3.4,s*(3.4+r*1.6))); box(a,b,5.3,u+.4,-1.6,-.4,'lime','d')
    stamp('allegory',s*6.0,5.3,-.8,1.5,0,'marble')
for x in (-5.0,5.0): surround(x-.8,x+.8,1.0,3.3,0,.22,.12,'lime',True)
A=[(math.sin(2*math.pi*i/28),math.cos(2*math.pi*i/28)) for i in range(29)]
face([(1.15*a,2.35+1.15*b,.18) for a,b in reversed(A[:-1])],'dial')
for (a,b),(c,d) in zip(A,A[1:]): face([(1.15*a,2.35+1.15*b,.18),(1.5*a,2.35+1.5*b,.3),(1.5*c,2.35+1.5*d,.3),(1.15*c,2.35+1.15*d,.18)],'lime'); face([(1.5*a,2.35+1.5*b,.3),(1.5*a,2.35+1.5*b,0),(1.5*c,2.35+1.5*d,0),(1.5*c,2.35+1.5*d,.3)],'lime')
for i in range(12): a=i*math.pi/6; x,u=math.sin(a),2.35+math.cos(a); box(x-.04,x+.04,u-.1,u+.1,.18,.2,'dark','b')
face([(-.05,2.3,.23),(.05,2.3,.23),(.62,2.95,.23),(.55,3.0,.23)],'dark'); face([(-.04,2.35,.24),(-.02,2.27,.24),(.9,2.1,.24),(.9,2.16,.24)],'dark')
lathe([(0,5.6),(.75,6.1),(.9,6.9),(.8,7.6),(0,7.8)],0,-.1,10,'marble'); lathe([(.5,7.8),(.62,8.0),(.7,8.35),(.35,8.7),(0,8.8)],0,-.1,10,'gold')
for x in (-1.5,1.5): box(x-.08,x+.08,9.1,12.4,-1.2,-1.04,'iron')
box(-1.6,1.6,12.3,12.5,-1.2,-1.04,'iron'); lathe([(.75,10.2),(.65,10.6),(.45,11.5),(.3,11.9),(0,12.1)],0,-1.12,10,'bronze'); lathe([(.4,12.6),(.35,12.8),(.22,13.2),(0,13.4)],0,-1.12,8,'bronze'); box(-.04,.04,13.4,16.4,-1.16,-1.08,'iron')
make('clock')
# ---- the dome of the royal chapel
begin()
for k in range(8):
    at(0,0,k*45,7.0); w=2.9; wall(-w,w,0,5.2,[(-.9,.9,1.2,4.2)],0,'ashlar'); window(-.9,.9,1.2,4.2,0,.5,'lime','frame'); surround(-.9,.9,1.2,4.2,0,.28,.13,'lime',True); ent(-w-.1,w+.1,5.0,6.2,.1,'lime',0,False,.6)
    for s in (-1,1): box(s*2.35-.42,s*2.35+.42,0,5.0,0,.3,'lime','bd')
    at(0,0,k*45+22.5,7.5); box(-.35,.35,6.2,8.0,-.6,.1,'lime','d')
at(); lathe([(8.1,6.2),(7.3,6.25)],0,0,16,'lead'); u=cupola(7.3,6.25,7.6,24,'slate',1.36,1.25,8); cross(0,0,u,2.6)
make('chapel')
# ---- five metres of railing with a pier and its lamp
begin(); w=5.0; box(-w/2,w/2,-1.5,.75,-.32,.32,'granite','lrd'); box(-w/2,w/2,.75,.85,-.4,.4,'lime','lr')
x=-w/2; box(x-.55,x+.55,-1.5,1.0,-.55,.55,'granite','d'); box(x-.45,x+.45,1.0,4.0,-.45,.45,'lime','d'); box(x-.62,x+.62,4.0,4.4,-.62,.62,'lime'); lathe([(.1,4.4),(.07,4.6),(.06,5.6),(.2,5.7)],x,0,8,'iron'); lathe([(.2,5.7),(.32,6.3),(.3,6.35)],x,0,6,'lantern',False); lathe([(.36,6.35),(.2,6.6),(.05,6.75),(0,7.0)],x,0,6,'iron',False)
for i in range(15):
    p=-w/2+.6+(w-1.2)*i/14; box(p-.018,p+.018,.85,3.35,-.018,.018,'jet','td'); lathe([(.045,3.3),(.05,3.38),(0,3.62)],p,0,4,'gold',False)
for u in (1.05,3.05): box(-w/2+.45,w/2-.45,u,u+.06,-.025,.025,'jet','lr')
make('rail')
# ---- a king of stone
begin(); box(-.95,.95,-.5,.3,-.95,.95,'granite','d'); box(-.72,.72,.3,1.9,-.72,.72,'lime','dt'); box(-.85,.85,1.9,2.15,-.85,.85,'lime'); box(-.5,.5,.7,1.4,.72,.75,'marble','b'); stamp('allegory',0,2.15,0,1.65,0,'stone')
make('king')
# ---- Philip IV on the rearing horse
begin()
for i in range(3): box(-6.4+i*.5,6.4-i*.5,-.6 if i==0 else i*.18,(i+1)*.18,-6.4+i*.5,6.4-i*.5,'granite','d')
box(-2.2,2.2,.54,1.6,-3.3,3.3,'marble','d'); box(-1.75,1.75,1.6,5.6,-2.85,2.85,'marble','dt'); box(-2.05,2.05,5.6,6.2,-3.15,3.15,'marble')
for deg,h,d in ((0,1.4,2.85),(180,1.4,2.85),(90,2.3,1.75),(270,2.3,1.75)): at(0,0,deg,d); box(-h,h,2.2,5.0,0,.1,'bronze','b'); surround(-h,h,2.2,5.0,0,.16,.16,'marble')
at()
for x,o in ((-4.6,-4.6),(4.6,-4.6),(-4.6,4.6),(4.6,4.6)): box(x-1.0,x+1.0,.54,1.5,o-1.0,o+1.0,'marble','d'); stamp('lion1',x,1.5,o,1.25,0 if o>0 else 180,'bronze')
for s in (-1,1): stamp('allegory',0,.54,s*4.3,1.6,0 if s>0 else 180,'marble')
stamp('felipe_top',0,6.15,.3,1.75,0,'bronze',27); box(-.15,.15,6.2,7.6,-1.9,-1.6,'bronze')
make('oriente')
# ---- Cervantes, with his two riders in front
begin()
for i in range(4): box(-8+i*.6,8-i*.6,-1.5 if i==0 else i*.2,(i+1)*.2,-7+i*.6,8.5-i*.6,'granite','d')
taper(5.2,3.4,4.6,3.0,.8,5.2,'stone'); box(-4.9,4.9,5.2,5.7,-3.2,3.2,'stone'); taper(3.0,2.4,1.9,1.5,5.7,24.5,'stone')
for deg in (0,180):
    at(0,0,deg,0)
    for s in (-1,1): box(s*2.0-.35,s*2.0+.35,5.7,13,1.6,2.7,'stone','bd'); obelisk(s*2.0,2.1,13,2.6,'stone')
at(); box(-2.5,2.5,24.5,25.1,-2.1,2.1,'stone'); box(-2.1,2.1,25.1,26.2,-1.7,1.7,'stone','d')
lathe([(0,27.0),(.9,27.4),(1.45,28.2),(1.5,28.9),(1.2,29.8),(.6,30.4),(0,30.55)],0,0,14,'verdigris')
for k in range(5): a=k*2*math.pi/5; stamp('allegory',1.75*math.sin(a),26.2,1.55*math.cos(a),1.9,math.degrees(a),'stone')
stamp('goddess',0,5.7,3.1,1.9,0,'stone'); box(-3.6,3.6,.8,2.0,3.4,7.4,'granite','d')
stamp('carlos_top',-1.5,2.0,5.6,1.28,0,'bronze'); stamp('felipe_top',1.6,2.0,5.3,1.0,0,'bronze')
at(-1.1,5.9,0); face([(-1.0,3.6,-.6),(-.94,3.6,-.6),(-1.5,7.4,1.6),(-1.55,7.4,1.6)],'bronze'); at()
for s in (-1,1): box(s*6.3-.9,s*6.3+.9,.8,2.4,-.9,.9,'granite','d'); stamp('allegory',s*6.3,2.4,0,2.0,90*s,'stone')
make('cervantes')
# ---- the temple of Debod: front to +o, two gates before it
def cavetto(hx,ho,u,m='sand'):
    taper(hx+.08,ho+.08,hx+.08,ho+.08,u,u+.18,m,False); taper(hx,ho,hx+.18,ho+.18,u+.18,u+.6,m,False); taper(hx+.18,ho+.18,hx+.42,ho+.42,u+.6,u+.85,m); taper(hx+.42,ho+.42,hx+.42,ho+.42,u+.85,u+1.08,m)
begin(); box(-10,10,-2.6,.22,-15,8,'lime','d'); box(-4.2,4.2,-2.6,.22,8,64,'lime','d')
w,l,h=6.3,9.0,5.0
for deg,a,d in ((90,l,w),(270,l,w),(180,w,l)): at(0,-3.5,deg,0); face([(-a,.22,d),(a,.22,d),(a-.35,h,d-.35),(-a+.35,h,d-.35)],'sand')
at(0,-3.5)
for s in (-1,1): a,b=sorted((s*w,s*(w-2.2))); face([(a,.22,l),(b,.22,l),(b-(.35 if s>0 else 0),h,l-.35),(a+(.35 if s<0 else 0),h,l-.35)],'sand'); face([(s*(w-2.2),.22,l),(s*(w-2.2),.22,l-3),(s*(w-2.2),h,l-3),(s*(w-2.2),h,l-.35)],'sand')
face([(-4.1,.22,l-3),(4.1,.22,l-3),(4.1,h,l-3),(-4.1,h,l-3)],'sand'); box(-.8,.8,.22,3.4,l-3,l-2.95,'dark','b')
for x in (-2.75,-.95,.95,2.75): lathe([(.5,.22),(.48,3.6),(.44,3.7),(.72,4.3),(.62,4.6)],x,l-.75,12,'sand'); box(x-.42,x+.42,4.6,h,l-1.17,l-.33,'sand')
for x in (-3.4,-1.85,1.85,3.4): box(x-.5,x+.5,.22,2.3,l-.95,l-.55,'sand'); box(x-.55,x+.55,2.3,2.5,l-1.0,l-.5,'sand')
box(-4.2,4.2,h-.45,h+.01,l-1.2,l-.33,'sand'); cavetto(w-.35,l-.35,h)
for o in (36,57):
    at(0,o)
    for s in (-1,1):
        a,b=1.05,2.75
        for f_ in (1,-1): face([(s*a,.22,1.35*f_),(s*b,.22,1.35*f_),(s*(b-.25),5.4,1.15*f_),(s*a,5.4,1.15*f_)],'sand')
        for q,r in ((b,b-.25),(a,a)): face([(s*q,.22,1.35),(s*q,.22,-1.35),(s*r,5.4,-1.15),(s*r,5.4,1.15)],'sand')
    box(-1.05,1.05,3.9,5.4,-1.2,1.2,'sand'); cavetto(2.5,1.15,5.4); lathe([(0,5.85),(.28,5.86),(.3,6.05),(0,6.2)],0,1.45,10,'sand')
    for s in (-1,1): face([(s*.25,5.95,1.5),(s*1.25,6.15,1.5),(s*1.2,5.85,1.5),(s*.25,5.8,1.5)],'sand')
make('debod')
