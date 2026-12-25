"""The two little domes on the corners of old houses: a round room under slate and an open temple. Runs inside Blender with models/landmarks.blend open."""
import bpy, math
from mathutils import Vector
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
def lathe(pr,cx,co,seg,m,smooth=True):
    ang=[2*math.pi*i/seg for i in range(seg+1)]
    for (r0,u0),(r1,u1) in zip(pr,pr[1:]):
        for p,q in zip(ang,ang[1:]):
            pts=[(cx+r*math.sin(t),u,co+r*math.cos(t)) for r,u,t in ((r0,u0,p),(r0,u0,q),(r1,u1,q),(r1,u1,p))]
            if r0<1e-4: pts=pts[1:]
            elif r1<1e-4: pts=pts[:3]
            face(pts,m,smooth)
def arch(x0,x1,u0,u1,cx,r,spring,o,m,dep,seg=6):
    i=o-dep
    face([(x0,u0,o),(cx-r,u0,o),(cx-r,u1,o),(x0,u1,o)],m); face([(cx+r,u0,o),(x1,u0,o),(x1,u1,o),(cx+r,u1,o)],m)
    A=[(cx-r*math.cos(math.pi*q/seg),spring+r*math.sin(math.pi*q/seg)) for q in range(seg+1)]
    for (a,b),(c,d) in zip(A,A[1:]): face([(a,b,o),(c,d,o),(c,u1,o),(a,u1,o)],m); face([(a,b,i),(c,d,i),(c,d,o),(a,b,o)],m)
    face([(cx-r,u0,o),(cx-r,u0,i),(cx-r,spring,i),(cx-r,spring,o)],m); face([(cx+r,u0,i),(cx+r,u0,o),(cx+r,spring,o),(cx+r,spring,i)],m)
def make(name):
    old=bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F)
    for m in MATS: me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new(name,me); bpy.data.collections['landmarks'].objects.link(o); print(name,'tris',sum(len(f)-2 for f in F)); return o
def dome(r,u,h,seg,m,k=1.34,swell=1.0):
    pr=[(r*math.cos(t)*(1+(swell-1)*math.sin(2*t)),u+h*math.sin(t)) for t in [i*k/8 for i in range(9)]]; lathe(pr,0,0,seg,m); return pr
def ribs(pr,n,m):
    for q in range(n):
        a=(q+.5)*2*math.pi/n; sa,ca=math.sin(a),math.cos(a); w=.07
        for (r0,u0),(r1,u1) in zip(pr,pr[1:]): face([((r0+.07)*sa-w*ca,u0,(r0+.07)*ca+w*sa),((r0+.07)*sa+w*ca,u0,(r0+.07)*ca-w*sa),((r1+.07)*sa+w*ca,u1,(r1+.07)*ca-w*sa),((r1+.07)*sa-w*ca,u1,(r1+.07)*ca+w*sa)],m)
# a round room under a slate dome
begin(); lathe([(3.05,-1.2),(3.05,.6),(3.15,.65),(3.15,.8),(2.75,.85)],0,0,24,'lime',False)
for k in range(8):
    at(0,0,k*45,2.62); w=1.09; arch(-w,w,.8,4.6,0,.52,3.2,0,'lime',.35); face([(-.52,.8,-.35),(.52,.8,-.35),(.52,3.75,-.35),(-.52,3.75,-.35)],'glass'); box(-.035,.035,.8,3.7,-.35,-.28,'frame','btd'); box(-.52,.52,2.5,2.57,-.35,-.29,'frame','blr'); box(-.6,.6,.8,1.7,-.02,.06,'lime','b')
    at(0,0,k*45+22.5,2.78); lathe([(.2,.85),(.2,1.0),(.15,1.05),(.13,4.05),(.2,4.25),(.22,4.4)],0,.12,7,'lime')
at(); lathe([(2.85,4.4),(2.95,4.45),(2.95,4.85),(3.05,4.9),(3.3,5.1),(3.4,5.3),(3.4,5.42),(2.85,5.5),(2.8,5.8)],0,0,32,'lime',False)
for k in range(8): at(0,0,k*45+22.5,3.05); lathe([(.16,5.45),(.2,5.6),(.1,5.75),(.24,6.0),(.2,6.25),(.05,6.4),(0,6.6)],0,0,6,'lime')
at(); pr=dome(2.8,5.8,3.1,24,'slate',1.32,1.06); ribs(pr,8,'lead')
for k in range(4): at(0,0,k*90,2.55); box(-.42,.42,6.1,7.3,-.5,.12,'lead','bd'); lathe([(0,6.72),(.27,6.72)],0,0,3,'lead'); face([(.26*math.cos(a),6.72+.26*math.sin(a),.13) for a in [i*math.pi/6 for i in range(12)]],'glass')
at(); r,u=pr[-1]; lathe([(r+.15,u-.05),(r+.2,u+.1),(.42,u+.16),(.38,u+1.1),(.6,u+1.2),(.6,u+1.3),(.4,u+1.6),(.12,u+2.0),(.06,u+2.4),(.17,u+2.5),(.17,u+2.7),(.04,u+2.8),(.02,u+4.1)],0,0,10,'lead')
A=make('corner_a')
# an open temple with columns, over a square base
begin(); box(-2.6,2.6,-1.2,1.2,-2.6,2.6,'lime','d'); box(-2.75,2.75,1.2,1.42,-2.75,2.75,'lime')
for x in (-2.35,2.35):
    for o in (-2.35,2.35): lathe([(.24,1.42),(.3,1.6),(.16,1.75),(.34,2.05),(.3,2.4),(.08,2.6),(.12,2.8),(0,3.0)],x,o,8,'lime')
lathe([(2.05,1.42),(2.05,1.75),(1.95,1.8)],0,0,24,'lime',False); lathe([(1.15,1.8),(1.15,4.9)],0,0,16,'lime')
for k in range(8): a=k*math.pi/4+.39; lathe([(.27,1.8),(.27,1.95),(.19,2.0),(.16,4.5),(.2,4.6),(.28,4.85),(.28,4.95)],1.75*math.sin(a),1.75*math.cos(a),8,'lime')
lathe([(1.5,4.95),(2.02,4.95),(2.02,5.3),(2.1,5.34),(2.35,5.55),(2.42,5.7),(2.42,5.8),(1.95,5.9),(1.95,6.15)],0,0,28,'lime',False)
pr=dome(1.95,6.15,2.5,20,'slate',1.38); ribs(pr,8,'lead'); r,u=pr[-1]
lathe([(r+.12,u-.05),(r+.12,u+.1),(.25,u+.2),(.12,u+.7),(.3,u+.85),(.34,u+1.1),(.2,u+1.35),(.05,u+1.5),(.02,u+3.0)],0,0,10,'lead')
B=make('corner_b')
A.location=(900,0,0); B.location=(908,0,0)
