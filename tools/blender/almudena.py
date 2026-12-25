"""La Almudena in one piece: porch, towers, nave, transept, dome and choir. Runs inside Blender with models/landmarks.blend open."""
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
def ped(x0,x1,u,h,o0,o1,m,out=.7):
    c=(x0+x1)/2; face([(x0,u,o1),(x1,u,o1),(c,u+h,o1)],m)
    for a,b in (((x0-out,u),(c,u+h+.3)),((c,u+h+.3),(x1+out,u))):
        l=math.hypot(b[0]-a[0],b[1]-a[1]); n=(-(b[1]-a[1])/l*.55,(b[0]-a[0])/l*.55)
        p,q=(a[0]+n[0],a[1]+n[1]),(b[0]+n[0],b[1]+n[1]); f=o1+out
        face([(*a,f),(*b,f),(*q,f),(*p,f)],m); face([(*p,f),(*q,f),(*q,o0),(*p,o0)],'lead'); face([(*a,o1),(*b,o1),(*b,f),(*a,f)],m)
BAL=[(.11,.1),(.06,.16),(.12,.42),(.05,.72),(.1,.8),(.1,.9)]
def balus(x0,x1,u,o,m,n=0,posts=True):
    n=n or max(1,round((x1-x0-.8)/.52)); e=.4 if posts else 0
    box(x0,x1,u,u+.22,o-.5,o,m,'d'); box(x0,x1,u+1.12,u+1.36,o-.52,o+.03,m)
    if posts: box(x0,x0+e,u+.22,u+1.12,o-.54,o+.05,m,'td'); box(x1-e,x1,u+.22,u+1.12,o-.54,o+.05,m,'td')
    for i in range(n): lathe([(r,u+.22+h) for r,h in BAL],x0+e+(x1-x0-2*e)*(i+.5)/n,o-.25,5,m)
def obelisk(x,o,u,h,m):
    box(x-.45,x+.45,u,u+.9,o-.45,o+.45,m,'d'); lathe([(.42,u+.9),(.16,u+h*.8),(.3,u+h*.86),(.3,u+h*.95),(0,u+h)],x,o,6,m,False)
def figure(x,o,u,h,m):
    lathe([(.24*h,u),(.2*h,u+.08*h),(.17*h,u+.3*h),(.13*h,u+.55*h),(.17*h,u+.72*h),(.15*h,u+.8*h),(.05*h,u+.84*h)],x,o,7,m); lathe([(.05*h,u+.82*h),(.075*h,u+.88*h),(.07*h,u+.95*h),(0,u+h)],x,o,7,m)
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
def mat(name,c,rough,metal=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=(*c,1); n.inputs['Roughness'].default_value=rough; n.inputs['Metallic'].default_value=metal
mat('lead',(.27,.3,.31),.6,.2)
def gable(x0,x1,o0,o1,u,h,m='slate',along=True,ends=None):
    if along:
        c=(x0+x1)/2; face([(x1,u,o1),(x1,u,o0),(c,u+h,o0),(c,u+h,o1)],m); face([(x0,u,o0),(x0,u,o1),(c,u+h,o1),(c,u+h,o0)],m)
        if ends: face([(x0,u,o1),(x1,u,o1),(c,u+h,o1)],ends); face([(x1,u,o0),(x0,u,o0),(c,u+h,o0)],ends)
    else:
        c=(o0+o1)/2; face([(x0,u,o1),(x1,u,o1),(x1,u+h,c),(x0,u+h,c)],m); face([(x1,u,o0),(x0,u,o0),(x0,u+h,c),(x1,u+h,c)],m)
        if ends: face([(x1,u,o1),(x1,u,o0),(x1,u+h,c)],ends); face([(x0,u,o0),(x0,u,o1),(x0,u+h,c)],ends)
def panel(w,u0,u1,win,m='stone',base=-22):
    """A flat stretch of wall with one tall window, buttress at both ends, seen from outside at o=0."""
    a=win[0]; wall(-w/2,w/2,base,0,[],.12,'granite'); face([(-w/2,0,.12),(w/2,0,.12),(w/2,0,0),(-w/2,0,0)],'granite')
    wall(-w/2,w/2,u0,u1,[(-a,a,win[1],win[2])],0,m); window(-a,a,win[1],win[2],0,.5,'lime'); surround(-a,a,win[1],win[2],0,.3,.14,'lime',True)
def almudena():
    begin()
    # towers
    for tx in (-14.2,14.2):
        for deg in (0,90,180,270):
            at(tx,-5.5,deg,5.5); h=5.5
            wall(-h,h,-22,1.4,[],.15,'granite'); face([(-h,1.4,.15),(h,1.4,.15),(h,1.4,0),(-h,1.4,0)],'granite')
            wall(-h,h,1.4,27,[(-1.1,1.1,4,9.6),(-1.0,1.0,17.6,22.4)],0,'stone')
            window(-1.1,1.1,4,9.6,0,.6,'lime'); surround(-1.1,1.1,4,9.6,0,.35,.18,'lime',True); ped(-1.7,1.7,10.3,.9,0,.2,'lime',.3)
            window(-1,1,17.6,22.4,0,.6,'lime'); surround(-1,1,17.6,22.4,0,.32,.16,'lime',True)
            for s in (-1,1):
                for x in (4.75,3.0): box(s*x-.55,s*x+.55,1.4,13.4,0,.38,'lime','bd'); box(s*x-.5,s*x+.5,16.6,25,0,.32,'lime','bd')
                for x in (4.75,3.0): box(s*x-.68,s*x+.68,12.7,13.4,0,.52,'lime','b'); box(s*x-.62,s*x+.62,24.3,25,0,.46,'lime','b')
            ent(-h,h,13.4,15.6,.4,'lime'); box(-h,h,15.6,16.6,0,.4,'lime','b'); ent(-h,h,25,27.6,.36,'lime')
            # belfry
            at(tx,-5.5,deg,5.0); h=5.0
            box(-h,h,27.6,29,-1,0,'lime','bd')
            arch(-h,h,29,42.4,0,1.75,36.6,0,'stone',1.1,10,'lime'); ring(0,1.75,36.6,.34,0,.16,'lime',10,7.6)
            balus(-1.75,1.75,29,-.3,'lime',5,False)
            for s in (-1,1):
                box(s*4.35-.6,s*4.35+.6,29,40.6,0,.3,'lime','bd'); column(s*2.9,.55,29,40.6,.42,'lime',10,True); box(s*2.9-.6,s*2.9+.6,27.6,29,0,1.1,'lime','b')
            ent(-h,h,40.6,43.4,.5,'lime',0,True,.8); ent(-3.6,3.6,40.6,43.4,1.05,'lime',0,True,.8)
            balus(-h+.1,h-.1,43.4,.55,'lime'); obelisk(h-.3,.1,43.4,4.6,'lime')
        at(tx,-5.5); box(-4.0,4.0,29,29.2,-4,4,'dark','d'); box(-3.9,3.9,28.9,42,-.3,.3,'dark'); lathe([(.95,33.5),(.85,34),(.62,35),(.5,36),(.2,36.4)],0,3.9,10,'bronze'); box(-4.9,4.9,43.3,43.45,-4.9,4.9,'lead','d')
        for k in range(8):
            at(tx,-5.5,k*45,3.95); w=1.64
            box(-w,w,43.4,45,-.6,.12,'lime','bd'); arch(-w,w,45,52.4,0,.72,49.4,0,'stone',.5,6,'lime'); ring(0,.72,49.4,.2,0,.1,'lime',6,4)
            for s in (-1,1): box(s*1.36-.26,s*1.36+.26,45,52,0,.26,'lime','bd')
            ent(-w-.1,w+.1,52,53.8,.3,'lime',0,False,.55)
        at(tx,-5.5); box(-2,2,45,52,-.2,.2,'dark')
        lathe([(4.7,53.8),(4.75,54.1),(4.5,55.6),(3.9,57.2),(2.9,58.6),(1.7,59.6),(1.15,60)],0,0,8,'slate',False,math.pi/8)
        lathe([(1.05,60),(1.05,62.6),(1.4,62.8),(1.4,63.1),(1.1,63.4),(.75,64.3),(.2,65)],0,0,8,'lead',False,math.pi/8); cross(0,0,64.9,3.8)
    # the porch between them
    at(); box(-8.7,8.7,-22,.5,-6,3.2,'granite','d')
    for i,o in enumerate((3.6,4.1,4.6)): box(-9.4-i*.4,9.4+i*.4,-1,.38-i*.17,-1,o,'granite','bd')
    wall(-8.7,8.7,.5,27,[(-1.5,1.5,.5,8),(-6.6,-4.4,.5,6),(4.4,6.6,.5,6),(-1.5,1.5,17,23.4),(-6.4,-4.6,17,22),(4.6,6.4,17,22)],-1.2,'stone')
    for a,b,c,d in ((-1.5,1.5,.5,8),(-6.6,-4.4,.5,6),(4.4,6.6,.5,6)): window(a,b,c,d,-1.2,.6,'lime','bronze',2,(.2,.4,.6,.8),'bronze'); surround(a,b,c,d,-1.2,.4,.25,'lime')
    for a,b,c,d in ((-1.5,1.5,17,23.4),(-6.4,-4.6,17,22),(4.6,6.4,17,22)): window(a,b,c,d,-1.2,.6,'lime'); surround(a,b,c,d,-1.2,.35,.2,'lime',True)
    for x in (-7.9,-6.6+3.0,-2.55,2.55,3.6,7.9): column(x,2.1,.5,13.0,.62,'lime',14); column(x,1.5,16.8,24.6,.46,'lime',12,True); box(x-.7,x+.7,15.6,16.8,.8,2.2,'lime','b')
    ent(-8.7,8.7,13.0,15.6,2.8,'lime',-1.2); box(-8.7,8.7,15.55,15.65,-1.2,2.8,'lime','b')
    ent(-8.7,8.7,24.6,27.2,2.1,'lime',-1.2); ped(-4.6,4.6,27.2,2.6,-3,2.1,'lime'); balus(-8.7,-5.2,27.2,2.1,'lime'); balus(5.2,8.7,27.2,2.1,'lime')
    for x in (-7.9,7.9,-5.4,5.4): figure(x,1.7,28.5,2.6,'marble')
    figure(0,2.2,30.3,2.8,'marble'); figure(-1.15,-1.0,8.6,2,'marble'); figure(1.15,-1.0,8.6,2,'marble')
    # nave and aisles
    for s,deg in ((1,90),(-1,270)):
        for i in range(6):
            o=-11-(i+.5)*6.4
            at(0,o,deg,20); panel(6.4,0,13,(1.05,4,10.5))
            for q in (-3.2,3.2): box(q-.6,q+.6,-22,13.6,0,1.5,'stone','bd'); obelisk(q,.6,13.6,3.6,'lime')
            ent(-3.2,3.2,12.2,13.4,.12,'lime',0,False,.5)
            at(0,o,deg,7); wall(-3.2,3.2,17,26.4,[(-1.1,1.1,19,24.8)],0,'stone'); window(-1.1,1.1,19,24.8,0,.45,'lime'); surround(-1.1,1.1,19,24.8,0,.26,.12,'lime')
            ent(-3.2,3.2,26.2,27.6,.05,'lime',0,False,.6)
            for q in (3.2,):  # flying buttress
                face([(q-.35,13.4,8),(q-.35,14.4,8),(q-.35,24,0),(q-.35,22,0)],'lime'); face([(q+.35,13.4,8),(q+.35,14.4,8),(q+.35,24,0),(q+.35,22,0)],'lime'); face([(q-.35,14.4,8),(q+.35,14.4,8),(q+.35,24,0),(q-.35,24,0)],'lime'); face([(q-.35,13.4,8),(q+.35,13.4,8),(q+.35,22,0),(q-.35,22,0)],'lime')
            face([(-3.2,13.4,13),(3.2,13.4,13),(3.2,17.2,0),(-3.2,17.2,0)],'slate')
    at(); gable(-7.7,7.7,-49.4,-4,27.6,6.2,'slate',True,'stone')
    # transept
    for s,deg in ((1,90),(-1,270)):
        at(0,-58.2,deg,33); wall(-9,9,-22,0,[],.15,'granite'); arch(-9,9,0,27,0,2.6,18.5,0,'stone',.7,12,'lime'); ring(0,2.6,18.5,.5,0,.22,'lime',12,12)
        wall(-2.6,2.6,0,6.5,[],0,'stone'); face([(-2.6,6.5,-.7),(2.6,6.5,-.7),(2.6,21.2,-.7),(-2.6,21.2,-.7)],'glass')
        for x in (-1.3,0,1.3): box(x-.12,x+.12,6.5,21,-.7,-.5,'lime','btd')
        for u in (9.5,12.5,15.5,18.5): box(-2.6,2.6,u-.1,u+.1,-.7,-.52,'lime','blr')
        for q in (-1,1): box(q*8.2-.8,q*8.2+.8,-22,29,0,1.1,'stone','bd'); obelisk(q*8.2,.4,29,5,'lime'); box(q*5.2-.5,q*5.2+.5,0,25,0,.4,'lime','bd')
        ent(-9,9,25,27.4,.3,'lime',0,True,.7); ped(-7.2,7.2,27.4,5.2,-2,.1,'stone',.5)
        for sg in (-1,1):
            at(0,-58.2+sg*9,0 if sg>0 else 180); a,b=sorted((s*sg*20,s*sg*33)); m=(a+b)/2
            wall(a,b,-22,0,[],.12,'granite'); wall(a,b,0,27,[(m-3.6,m-1.6,15,23),(m+1.6,m+3.6,15,23)],0,'stone')
            for q in (m-2.6,m+2.6): window(q-1,q+1,15,23,0,.5,'lime'); surround(q-1,q+1,15,23,0,.28,.14,'lime',True)
            ent(a,b,25.4,27.4,.1,'lime',0,True,.6); a,b=sorted((s*sg*7,s*sg*20)); wall(a,b,13,27,[],0,'stone'); ent(a,b,25.4,27.4,.1,'lime',0,True,.6)
    at(); gable(-33,33,-67.4,-49,27.4,6,'slate',False,'stone')
    # crossing and dome
    for deg in (0,90,180,270):
        at(0,-58.2,deg,10.8); wall(-10.8,10.8,27,33,[],0,'stone'); ent(-10.8,10.8,31.6,33.2,.1,'lime',0,True,.5); balus(-10.6,10.6,33.2,.3,'lime'); obelisk(10.2,-.6,33.2,5.6,'lime')
    at(0,-58.2); box(-10.8,10.8,33,33.2,-10.8,10.8,'lead','d')
    for k in range(16):
        at(0,-58.2,k*22.5,10.1); w=2.01
        box(-w,w,33.2,34.6,-.5,.35,'lime','bd'); arch(-w,w,34.6,43,0,.85,40,0,'stone',.55,6,'lime'); ring(0,.85,40,.26,0,.14,'lime',6,5); face([(-.85,34.6,-.55),(.85,34.6,-.55),(.85,41,-.55),(-.85,41,-.55)],'glass'); box(-.06,.06,34.6,40.8,-.55,-.45,'lime','btd')
        at(0,-58.2,k*22.5+11.25,10.3); column(0,.35,34.6,42.6,.38,'lime',8,True); box(-.5,.5,45,46.2,-.6,.7,'lime','d'); figure(0,.05,46.2,1.9,'marble')
        at(0,-58.2,k*22.5,10.3); ent(-w-.12,w+.12,42.6,45,.45,'lime',-.3,False,.8)
    at(0,-58.2); pr=[(10.0*math.cos(t)**.92,46+12.2*math.sin(t)) for t in [i*1.36/9 for i in range(10)]]
    lathe([(11,45),(10.4,45.02),(10.4,46)]+[(10.0,46)],0,0,16,'lime',False,math.pi/16); lathe(pr,0,0,16,'slate',False,math.pi/16)
    for k in range(8):
        at(0,-58.2,k*45+22.5+11.25)
        for (r0,u0),(r1,u1) in zip(pr,pr[1:]): face([(-.28,u0,r0+.05),(.28,u0,r0+.05),(.24,u1,r1+.05),(-.24,u1,r1+.05)],'lime'); face([(.28,u0,r0+.05),(.28,u0,r0-.3),(.24,u1,r1-.3),(.24,u1,r1+.05)],'lime'); face([(-.28,u0,r0-.3),(-.28,u0,r0+.05),(-.24,u1,r1+.05),(-.24,u1,r1-.3)],'lime')
    at(0,-58.2); r,u=pr[-1]; lathe([(r+.4,u-.2),(r+.4,u+.5),(1.7,u+.5)],0,0,16,'lime',False)
    for k in range(8): at(0,-58.2,k*45); column(0,1.75,u+.5,u+4.6,.2,'lime',6)
    at(0,-58.2); lathe([(1.2,u+.5),(1.2,u+4.6)],0,0,8,'dark'); lathe([(2.1,u+4.6),(2.3,u+5.2),(2.0,u+5.3),(1.7,u+6.2),(.9,u+7.1),(.25,u+7.8)],0,0,12,'slate'); cross(0,0,u+7.7,4)
    # choir with its ring of chapels
    for s,deg in ((1,90),(-1,270)):
        for i in range(3):
            o=-67.4-(i+.5)*6.2; at(0,o,deg,7); wall(-3.1,3.1,15,26.4,[(-1.1,1.1,19,24.8)],0,'stone'); window(-1.1,1.1,19,24.8,0,.45,'lime'); surround(-1.1,1.1,19,24.8,0,.26,.12,'lime'); ent(-3.1,3.1,26.2,27.6,.05,'lime',0,False,.6)
            at(0,o,deg,24); panel(6.2,0,14,(1,4,10.5)); box(-3.6,-2.5,-22,14.6,0,1.2,'stone','bd'); ent(-3.1,3.1,13,14.2,.12,'lime',0,False,.5); face([(-3.1,14.2,.3),(3.1,14.2,.3),(3.1,17.5,-17),(-3.1,17.5,-17)],'slate')
    at(); gable(-7.7,7.7,-86,-49,27.6,6.2,'slate',True,None)
    for k in range(5):
        a=180-72+k*36; t=math.radians(a)
        at(0,-86,a,7*math.cos(math.radians(18))); w=7*math.sin(math.radians(18)); wall(-w,w,15,26.4,[(-.8,.8,19,24.8)],0,'stone'); window(-.8,.8,19,24.8,0,.4,'lime'); surround(-.8,.8,19,24.8,0,.22,.12,'lime'); ent(-w,w,26.2,27.6,.05,'lime',0,False,.6); face([(-w-.2,27.6,.6),(w+.2,27.6,.6),(0,33.8,-6.66)],'slate')
        at(0,-86,a,20*math.cos(math.radians(18))); w=20*math.sin(math.radians(18)); wall(-w,w,-22,0,[],.12,'granite'); wall(-w,w,0,13,[(-1.2,1.2,3.5,10)],0,'stone'); window(-1.2,1.2,3.5,10,0,.5,'lime'); surround(-1.2,1.2,3.5,10,0,.3,.14,'lime',True); ent(-w,w,12,13.4,.12,'lime',0,False,.5)
        box(-w-.7,-w+.7,-22,14.4,-.8,1.2,'stone','d'); face([(-w,13.4,.3),(w,13.4,.3),(w*.35,17.5,-12.4),(-w*.35,17.5,-12.4)],'slate')
    at(0,-86,-108,20*math.cos(math.radians(18)))
    return make('almudena')
A=almudena()
