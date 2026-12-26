"""Kit model 3D JalaninAja: semua bentuk dibuat dari kode, tanpa aset pihak lain."""
import bpy, math, random
from mathutils import Vector, Matrix
R=math.radians
C=dict(road='#8793B4',line='#FFF6DC',walk='#EFE9DD',grass='#BFE08C',grass2='#A8D475',leaf='#74BE66',leaf2='#97D077',leaf3='#4FA57C',trunk='#B08261',
 wall='#FFF4E2',wall2='#FFD9A8',wall3='#BFE3F7',wall4='#FFC5B0',wall5='#F7F3FF',roof='#F08A68',roof2='#EA7B60',roofb='#6F9DF0',win='#7CC4F2',winlit='#FFD66B',
 blue='#3F7BF5',sky='#8CCBF5',navy='#34457F',orange='#FF9A3D',yellow='#FFC53D',red='#F2706A',green='#3DBE7B',white='#FFFFFF',cloud='#FFFFFF',tire='#3D4769',
 metal='#C9D3E6',water='#86CDF5',soil='#E2B287',soil2='#C08A62',rock='#A9A6B4',skin='#E3A57C',mount='#8FC7C2',mount2='#6FB3A6',angkot='#4DBB84',cone='#FF7A33',glass='#BFE6FF',dark='#52608C')
_m={}
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in v)+(1,)
def mat(c,rough=.55,emit=0,alpha=1,metal=0):
    k=(c,rough,emit,alpha,metal)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(str(k));m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF'];col=lin(C.get(c,c))
    b.inputs['Base Color'].default_value=col;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=col;b.inputs['Emission Strength'].default_value=emit
    if alpha<1: b.inputs['Alpha'].default_value=alpha
    _m[k]=m;return m
def reset():
    _m.clear();bpy.ops.wm.read_factory_settings(use_empty=True)
def fin(o,c,bev=0,seg=3,smooth=True,parent=None,**k):
    if o.type in('MESH','CURVE'):
        o.data.materials.clear();o.data.materials.append(c if not isinstance(c,str) else mat(c,**k))
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=R(35)
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
        if bev:
            w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=False
    if parent:o.parent=parent
    return o
def grp(loc=(0,0,0),rot=0,s=1,parent=None):
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e);e.location=loc;e.rotation_euler=(0,0,R(rot));e.scale=(s,)*3
    if parent:e.parent=parent
    return e
def mesh(vs,fs,c,**k):
    me=bpy.data.meshes.new('m');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);return fin(o,c,**k)
def box(p,size,c,bev=.05,rot=(0,0,0),parent=None,**k):
    x,y,z=[s/2 for s in size]
    v=[(a*x,b*y,d*z) for d in(-1,1) for b in(-1,1) for a in(-1,1)]
    o=mesh(v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],c,bev=min(bev,min(size)*.45),parent=parent,**k)
    o.location=p;o.rotation_euler=[R(a) for a in rot];return o
def cyl(p,r,h,c,r2=None,n=40,bev=.03,rot=(0,0,0),parent=None,**k):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(0,0,0))
    o=bpy.context.object;o.location=p;o.rotation_euler=[R(a) for a in rot]
    return fin(o,c,bev=min(bev,h*.4,r*.4),parent=parent,**k)
def ball(p,r,c,s=(1,1,1),parent=None,seg=40,**k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=(0,0,0));o=bpy.context.object;o.location=p;o.scale=s
    return fin(o,c,parent=parent,**k)
def torus(p,r,t,c,rot=(0,0,0),parent=None,**k):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=48,minor_segments=16);o=bpy.context.object;o.location=p;o.rotation_euler=[R(a) for a in rot]
    return fin(o,c,parent=parent,**k)
def tube(pts,r,c,parent=None,taper=None,**k):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.use_fill_caps=True;cu.resolution_u=16
    sp=cu.splines.new('NURBS' if len(pts)>2 else 'POLY');sp.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        sp.points[i].co=(*p,1)
        if taper:sp.points[i].radius=1+(taper-1)*i/(len(pts)-1)
    if len(pts)>2: sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
    o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o)
    return fin(o,c,parent=parent,smooth=False,**k)
def prism(poly,h,c,z=0,bev=.05,parent=None,**k):
    n=len(poly);v=[(x,y,0) for x,y in poly]+[(x,y,h) for x,y in poly]
    o=mesh(v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],c,bev=bev,parent=parent,**k);o.location=(0,0,z);return o
def rrect(w,d,r,n=10):
    out=[]
    for cx,cy,a in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        out+=[(cx+r*math.cos(R(a+90*i/n)),cy+r*math.sin(R(a+90*i/n))) for i in range(n+1)]
    return out
def cat(P,n=24):
    P=[Vector(p) for p in P];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for j in range(n):
            t=j/n;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-2]]
def ribbon(path,w,c,z,h=.02,parent=None,**k):
    L=[];Rr=[]
    for i,p in enumerate(path):
        t=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized();n=Vector((-t.y,t.x))
        L.append(p+n*w/2);Rr.append(p-n*w/2)
    N=len(path);v=[(p.x,p.y,z+h) for p in L]+[(p.x,p.y,z+h) for p in Rr]+[(p.x,p.y,z-.05) for p in L]+[(p.x,p.y,z-.05) for p in Rr];f=[]
    for i in range(N-1): f+=[(i,N+i,N+i+1,i+1),(i,i+1,2*N+i+1,2*N+i),(N+i,3*N+i,3*N+i+1,N+i+1)]
    f+=[(0,2*N,3*N,N),(N-1,2*N-1,4*N-1,3*N-1)]
    return mesh(v,f,c,smooth=False,parent=parent,**k)
def road(P,w=1.5,z=.0,parent=None,dash=True,shift=0,base=True):
    P=cat([Vector(p) for p in P])
    if base: ribbon(P,w+.42,'walk',z,.05,parent);ribbon(P,w,'road',z,.065,parent,rough=.8)
    if dash:
        d=0;seg=[];on=True;last=P[0];D=P
        if shift:  # garis putus-putus bergeser mundur untuk animasi
            k=.76*(1-shift);t=0
            for i in range(1,len(P)):
                t+=(P[i]-P[i-1]).length
                if t>=k: D=P[i:];break
            if k>.42: ribbon([q for i,q in enumerate(P) if sum((P[j]-P[j-1]).length for j in range(1,i+1))<k-.34 or i<2],.075,'line',z,.078,parent)
            last=D[0]
        for p in D:
            d+=(p-last).length;last=p
            if on:seg.append(p)
            if d>(.42 if on else .34):
                if on and len(seg)>1: ribbon(seg,.075,'line',z,.078,parent)
                seg=[p];on=not on;d=0
    return P
def at(P,t,off=0):
    i=min(int(t*(len(P)-1)),len(P)-2);d=(P[i+1]-P[i]).normalized();n=Vector((-d.y,d.x));p=P[i]+n*off
    return (p.x,p.y),math.degrees(math.atan2(d.y,d.x))
# ---------- alam
def tree(p,s=1,c='leaf',seed=0,parent=None):
    g=grp((*p[:2],p[2] if len(p)>2 else 0),seed*37,s,parent);rn=random.Random(seed)
    cyl((0,0,.3),.09,.7,'trunk',r2=.06,parent=g)
    ball((0,0,1.0),.52,c,(1,1,.95),g);ball((.3,.12,.82),.34,c,parent=g);ball((-.28,-.16,.86),.33,c,parent=g);ball((.05,-.3,1.12),.3,c,parent=g);ball((-.08,.22,1.32),.3,c,parent=g)
    return g
def poplar(p,s=1,c='leaf3',parent=None):
    g=grp((*p[:2],0),0,s,parent);cyl((0,0,.2),.07,.45,'trunk',parent=g);ball((0,0,.95),.34,c,(1,1,1.9),g);return g
def bush(p,s=1,c='leaf2',parent=None):
    g=grp((*p[:2],p[2] if len(p)>2 else 0),0,s,parent);ball((0,0,.12),.24,c,(1,1,.85),g);ball((.22,.05,.08),.17,c,parent=g);ball((-.2,.06,.09),.18,c,parent=g);return g
def palm(p,s=1,lean=(.3,0),rot=0,parent=None):
    g=grp((*p[:2],p[2] if len(p)>2 else 0),rot,s,parent);H=2.1;lx,ly=lean
    tube([(0,0,-.05),(lx*.1,ly*.1,H*.35),(lx*.45,ly*.45,H*.7),(lx,ly,H)],.095,'trunk',g,taper=.62)
    for i in range(9):
        a=R(i*40+12);dx,dy=math.cos(a),math.sin(a);Ln=.98+(i%3)*.08;up=.36-(i%2)*.16
        N=12;v=[];f=[]
        for j in range(N+1):
            t=j/N;r=Ln*t;z=H+up*math.sin(t*math.pi*.62)*1.35-1.02*t**2.3
            w=.17*math.sin(math.pi*min(1,t*.86+.12))**.8+.004
            cx,cy=lx+dx*r,ly+dy*r;fold=.10*w/.17
            v+=[(cx-dy*w,cy+dx*w,z-fold),(cx,cy,z+.02),(cx+dy*w,cy-dx*w,z-fold)]
        for j in range(N):
            q=3*j;f+=[(q,q+1,q+4,q+3),(q+1,q+2,q+5,q+4)]
        o=mesh(v,f,'leaf' if i%2 else 'leaf2',parent=g);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.03
    for a in(0,120,240): ball((lx+.09*math.cos(R(a)),ly+.09*math.sin(R(a)),H-.08),.075,'orange',parent=g)
    return g
def cloud(p,s=1,c='cloud',rot=0,parent=None,emit=0):
    g=grp(p,rot,s,parent);bs=[]
    for x,y,z,r in((0,0,.18,.62),(.62,.05,.02,.46),(-.66,.02,.0,.44),(.33,-.05,.42,.42),(-.3,.04,.42,.44),(1.08,.05,-.12,.28),(-1.1,.03,-.12,.28)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r);o=bpy.context.object;o.location=(x,y,max(z,r-.42));bs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in bs:o.select_set(True)
    bpy.context.view_layer.objects.active=bs[0];bpy.ops.object.join();o=bpy.context.object
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.045;m.use_smooth_shade=True;q=o.modifiers.new('s','SMOOTH');q.factor=.6;q.iterations=9
    fin(o,c,parent=g,rough=.9,emit=emit);o.visible_shadow=False;return g
def mountain(p,r,h,c='mount',parent=None,cap=None):
    N=64;M=20;v=[];f=[];rn=random.Random(int(r*100+h*7));ph=[rn.random()*6 for _ in range(4)]
    for j in range(M+1):
        t=j/M
        for i in range(N):
            a=2*math.pi*i/N;w=1+.09*math.sin(3*a+ph[0])+.05*math.sin(5*a+ph[1])+.03*math.sin(9*a+ph[2])
            rr=r*(1-t)**.8*w;zz=h*(1-(1-t)**1.35)*(1-.0*t);v.append((rr*math.cos(a),rr*math.sin(a),zz))
    for j in range(M):
        for i in range(N): f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    f.append(tuple(M*N+i for i in range(N)));o=mesh(v,f,c,parent=parent,rough=.85);o.location=p;return o
# ---------- bangunan
def windows(g,w,d,z0,z1,nx,nz,c='win',ww=.2,wh=.26,side=True,lit=0,seed=1):
    rn=random.Random(seed)
    for iz in range(nz):
        z=z0+(z1-z0)*(iz+.5)/nz
        for ix in range(nx):
            x=-w/2+w*(ix+.5)/nx;q=rn.random()<lit
            box((x,-d/2-.005,z),(ww,.05,wh),'winlit' if q else c,.02,parent=g,emit=2.2 if q else 0,rough=.25)
        if side:
            nd=max(1,round(nx*d/w))
            for iy in range(nd):
                y=-d/2+d*(iy+.5)/nd;q=rn.random()<lit
                box((w/2+.005,y,z),(.05,ww,wh),'winlit' if q else c,.02,parent=g,emit=2.2 if q else 0,rough=.25)
def tower(p,w=1,d=1,h=3,c='wall3',rot=0,nx=3,nz=6,top='roof',lit=0,parent=None):
    g=grp((*p[:2],0),rot,1,parent);box((0,0,h/2),(w,d,h),c,.09,parent=g);box((0,0,h+.05),(w*.86,d*.86,.12),'white',.04,parent=g)
    if top=='tank': cyl((-.15,.1,h+.3),.17,.36,'orange',parent=g);box((.22,-.1,h+.2),(.26,.26,.2),'metal',.03,parent=g)
    elif top=='garden': bush((0,0,h+.1),1.1,parent=g)
    windows(g,w*.9,d,.55,h-.15,nx,nz,lit=lit,seed=int(h*10));
    for o in g.children:pass
    box((0,-d/2-.01,.27),(w*.3,.06,.44),'navy',.03,parent=g);box((0,-d/2-.12,.55),(w*.5,.28,.05),'orange',.02,parent=g)
    return g
def hip(w,d,h,z,c,parent,ov=.16,ridge=.4):
    a,b=w/2+ov,d/2+ov;q=w/2*ridge
    v=[(-a,-b,z),(a,-b,z),(a,b,z),(-a,b,z),(-q,0,z+h),(q,0,z+h),(-a,-b,z-.07),(a,-b,z-.07),(a,b,z-.07),(-a,b,z-.07)]
    mesh(v,[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(6,9,8,7),(0,6,7,1),(1,7,8,2),(2,8,9,3),(3,9,6,0)],c,bev=.035,parent=parent)
    tube([(-q-.02,0,z+h),(q+.02,0,z+h)],.045,c,parent)
def house(p,w=1.3,d=1.1,h=.85,c='wall',rc='roof',rot=0,lit=0,parent=None,s=1,jog=False):
    g=grp((*p[:2],0),rot,s,parent);box((0,0,h/2),(w,d,h),c,.05,parent=g);hip(w,d,.62,h,rc,g,ridge=.3)
    if jog: hip(w*.42,d*.42,.42,h+.42,rc,g,ov=.1,ridge=.35)
    e=1.8 if lit else 0
    box((-.0,-d/2-.01,.3),(.28,.05,.58),'soil2',.025,parent=g)
    for x in(-w*.32,w*.32): box((x,-d/2-.01,.48),(.24,.05,.28),'winlit' if lit else 'win',.02,parent=g,emit=e,rough=.25);box((x,-d/2-.03,.32),(.3,.08,.04),'white',.01,parent=g)
    for y in(-d*.22,d*.22): box((w/2+.01,y,.48),(.05,.22,.28),'winlit' if lit else 'win',.02,parent=g,emit=e,rough=.25)
    box((0,-d/2-.2,.03),(.5,.36,.06),'walk',.02,parent=g);return g
def awning(g,w,y,z,c1='orange',c2='white',dep=.42,n=6):
    for i in range(n):
        x=-w/2+w*(i+.5)/n;box((x,y-dep/2,z),(w/n,dep,.05),c1 if i%2==0 else c2,.012,(18,0,0),g)
        cyl((x,y-dep*.97,z-.07),w/n/2,.05,c1 if i%2==0 else c2,rot=(108,0,0),parent=g,bev=.01,n=24)
def ruko(p,c='wall2',rot=0,ac='orange',h=1.9,w=1.15,lit=0,parent=None):
    g=grp((*p[:2],0),rot,1,parent);d=1.1;box((0,0,h/2),(w,d,h),c,.06,parent=g);box((0,0,h+.05),(w+.08,d+.08,.12),'white',.03,parent=g)
    box((0,-d/2-.01,.36),(w*.74,.05,.62),'winlit' if lit else 'glass',.03,parent=g,emit=1.6 if lit else 0,rough=.2);awning(g,w*.98,-d/2,.84,ac)
    windows(g,w*.9,d,1.0,h-.05,3,max(1,round((h-1)/.5)),lit=lit*.7,seed=int(p[0]*9));return g
def warung(p,rot=0,parent=None,lit=0):
    g=grp((*p[:2],0),rot,1,parent);box((0,0,.32),(1.05,.6,.64),'wall4',.05,parent=g);box((0,-.32,.62),(1.12,.16,.06),'soil',.02,parent=g)
    for x in(-.48,.48): cyl((x,-.24,.85),.025,.6,'soil2',parent=g);cyl((x,.24,.85),.025,.6,'soil2',parent=g)
    awning(g,1.25,.1,1.17,'red','white',.62,8)
    for i,c in enumerate(('green','yellow','red','blue')): cyl((-.33+i*.2,-.3,.74),.045,.19,c,r2=.03,parent=g,bev=.01)
    if lit: ball((0,-.1,1.0),.07,'winlit',parent=g,emit=14)
    return g
def gedungsate(p,rot=0,s=1,lit=0,parent=None):
    """Bangunan utama bergaya Hindia: badan panjang, atap bertingkat, tusuk di puncak."""
    g=grp((*p[:2],0),rot,s,parent);W='wall';e=1.8 if lit else 0
    box((0,0,.1),(5.2,1.7,.2),'walk',.05,parent=g);box((0,0,.75),(4.6,1.2,1.1),W,.05,parent=g);hip(4.6,1.2,.55,1.3,'roof2',g,.18,.82)
    box((0,-.12,.95),(1.5,1.6,1.5),W,.05,parent=g);hip(1.5,1.6,.5,1.7,'roof2',g,.16,.3)
    box((0,0,2.2),(.95,.95,.6),W,.04,parent=g);hip(.95,.95,.38,2.5,'dark',g,.2,.3)
    box((0,0,2.92),(.55,.55,.3),W,.03,parent=g);hip(.55,.55,.34,3.08,'dark',g,.16,.12)
    cyl((0,0,3.7),.022,.75,'yellow',parent=g,bev=0,metal=.3)
    for i in range(6): ball((0,0,3.5+i*.095),.052,'yellow',parent=g,seg=20)
    for x in(-2.0,-1.62,-1.24,1.24,1.62,2.0):
        box((x,-.61,.72),(.2,.05,.52),'winlit' if lit else 'win',.03,parent=g,emit=e,rough=.25);cyl((x,-.61,.98),.1,.05,'winlit' if lit else 'win',rot=(90,0,0),parent=g,bev=0,emit=e)
    for x in(-.42,0,.42):
        box((x,-.93,.6),(.24,.05,.72),'dark',.03,parent=g);cyl((x,-.93,.96),.12,.05,'dark',rot=(90,0,0),parent=g,bev=0)
    for x in(-.62,-.21,.21,.62): cyl((x,-1.0,.62),.05,.86,'white',parent=g)
    for x in(-.42,0,.42): box((x,-.93,1.36),(.22,.05,.26),'winlit' if lit else 'win',.02,parent=g,emit=e)
    for x in(-.24,0,.24): box((x,-.48,2.22),(.13,.04,.3),'winlit' if lit else 'win',.01,parent=g,emit=e)
    return g
# ---------- kendaraan (menghadap +x)
def wheel(g,x,y,r=.13,w=.1,spin=0):
    for a in range(0,360,72): cyl((x+r*.33*math.cos(R(a-spin)),y+math.copysign(w*.5+.012,y),r+r*.33*math.sin(R(a-spin))),r*.075,.02,'dark',rot=(90,0,0),parent=g,bev=0,n=12)
    cyl((x,y,r),r,w,'tire',rot=(90,0,0),parent=g,bev=.03,rough=.8);cyl((x,y*1.0+(.02 if y>0 else -.02),r),r*.5,w,'metal',rot=(90,0,0),parent=g,bev=.01)
def body(g,prof,w,c,z=0,bev=.07):
    n=len(prof);v=[(x,-w/2,y) for x,y in prof]+[(x,w/2,y) for x,y in prof]
    return mesh(v,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)],c,bev=bev,seg=5,parent=g,rough=.32)
def lights(g,x,y,z,xb):
    for q in(-1,1): cyl((x,q*y,z),.055,.04,'winlit',rot=(0,90,0),parent=g,bev=.01,emit=1.5);box((xb,q*y,z),(.03,.1,.08),'red',.01,parent=g,emit=.4)
def angkot(p,rot=0,c='angkot',s=1,z=.07,parent=None,spin=0,bob=0):
    root=grp((p[0],p[1],z),rot,s,parent);g=grp((0,0,bob),0,1,root);w=.62
    body(g,[(-.68,.14),(.62,.14),(.72,.22),(.72,.42),(.6,.5),(.44,.86),(.36,.92),(-.62,.92),(-.7,.85),(-.7,.2)],w,c)
    box((0,0,.42),(1.41,w+.012,.07),'yellow',.01,parent=g)
    for q in(-1,1):
        for x,l in((-.44,.32),(-.06,.32)): box((x,q*w/2,.67),(l,.03,.26),'glass',.03,parent=g,rough=.12)
        o=mesh([(.17,q*w/2+.014*q,.55),(.5,q*w/2+.014*q,.55),(.38,q*w/2+.014*q,.8),(.17,q*w/2+.014*q,.8)],[(0,1,2,3)],'glass',smooth=False,parent=g,rough=.12)
    a=math.degrees(math.atan2(.36,-.16));box((.535,0,.68),(.03,w*.82,.32),'glass',.03,(0,-24,0),g,rough=.12);box((-.705,0,.68),(.03,w*.76,.26),'glass',.03,parent=g,rough=.12)
    box((.73,0,.2),(.07,w*.96,.1),'dark',.02,parent=g);box((-.71,0,.2),(.07,w*.96,.1),'dark',.02,parent=g);lights(g,.725,.22,.36,-.715)
    box((.1,0,.97),(.42,.3,.1),'white',.03,parent=g);box((.1,0,.97),(.43,.2,.05),'blue',.01,parent=g)
    for x in(-.42,.42):
        for y in(-.29,.29): wheel(root,x,y,spin=spin)
    return root
def car(p,rot=0,c='blue',s=1,z=.07,parent=None):
    g=grp((p[0],p[1],z),rot,s,parent);w=.62
    body(g,[(-.66,.14),(.66,.14),(.72,.24),(.68,.42),(-.7,.45),(-.72,.24)],w,c,bev=.08);body(g,[(-.56,.42),(.36,.42),(.14,.76),(-.4,.77)],w*.88,'glass',bev=.05)
    body(g,[(-.44,.72),(.17,.72),(.12,.79),(-.38,.8)],w*.86,c,bev=.035);box((-.13,0,.6),(.07,w*.89,.34),c,.02,parent=g);lights(g,.7,.2,.34,-.71)
    for x in(-.42,.42):
        for y in(-.29,.29): wheel(g,x,y)
    return g
def bus(p,rot=0,c='blue',s=1,z=.07,parent=None):
    g=grp((p[0],p[1],z),rot,s,parent);w=.72;body(g,[(-1.2,.14),(1.2,.14),(1.24,.5),(1.14,1.08),(1.06,1.14),(-1.16,1.14),(-1.22,1.06)],w,c)
    for q in(-1,1):
        for i in range(5): box((-.92+i*.4,q*w/2,.78),(.34,.03,.34),'glass',.03,parent=g,rough=.12)
        box((0,q*w/2,.4),(2.4,.025,.1),'white',.01,parent=g)
    box((1.19,0,.76),(.03,w*.84,.5),'glass',.03,(0,-9,0),g,rough=.12);box((1.16,0,1.05),(.05,.4,.1),'winlit',.02,parent=g,emit=1);lights(g,1.24,.26,.3,-1.22)
    for x in(-.75,.75):
        for y in(-.34,.34): wheel(g,x,y,.15)
    return g
def limb(pts,rad,c,parent=None,sy=1,**k):
    """Tabung lentur dengan tebal berbeda di tiap titik, untuk badan, lengan, dan kaki."""
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=8;cu.use_fill_caps=True;cu.resolution_u=20
    sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
    for q,p,r in zip(sp.points,pts,rad): q.co=(p[0],p[1]/sy,p[2],1);q.radius=r
    o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);o.scale=(1,sy,1)
    return fin(o,c,parent=parent,smooth=False,**k)
def cut(o,c,op='DIFFERENCE'):
    m=o.modifiers.new('c','BOOLEAN');m.object=c;m.operation=op;m.solver='EXACT';c.hide_render=True;return o
def rim(g,x,spin=0,r=.13):
    """Ban dengan velg berjari lima supaya putarannya kelihatan."""
    w=grp((x,0,.17),0,1,g);w.rotation_euler=(0,R(spin),0)
    torus((0,0,0),r,.047,'tire',(90,0,0),w,rough=.8);torus((0,0,0),r-.045,.014,'metal',(90,0,0),w,rough=.25);cyl((0,0,0),.03,.09,'metal',rot=(90,0,0),parent=w,bev=.008,rough=.25)
    for a in range(0,360,72): box((.045*math.cos(R(a)),0,.045*math.sin(R(a))),(.08,.04,.02),'metal',.006,(0,-a,0),w,rough=.25)
def person(g,helm,jack,y=0,x=0):
    """Pengendara: badan, leher, wajah, dan helm menyambung."""
    limb([(x-.2,0,.5),(x-.21,0,.62),(x-.15,0,.76),(x-.11,0,.88)],[.115,.112,.128,.085],jack,g,1.28)
    limb([(x-.115,0,.84),(x-.075,0,.99)],[.058,.052],'skin',g);torus((x-.105,0,.895),.066,.024,jack,(0,18,0),g)
    box((x-.335,0,.745),(.15,.23,.27),helm,.05,(0,16,0),g,rough=.4);box((x-.405,0,.7),(.05,.17,.12),'white',.02,(0,16,0),g)
    for q in(-1,1): tube([(x-.27,q*.09,.86),(x-.13,q*.115,.93),(x-.02,q*.115,.82),(x-.06,q*.13,.68)],.016,helm,g)
    ball((x-.04,0,1.055),.118,'skin',(1,.94,1.1),g)
    h=ball((x-.06,0,1.095),.163,helm,(1.06,.98,.96),g,rough=.18);cut(h,ball((x+.1,0,1.035),.142,helm,(1,.86,1.02),g))
    torus((x-.06,0,1.1),.158,.012,'white',(90,0,0),g,rough=.2)
    v=ball((x-.05,0,1.095),.168,'navy',(1.07,.95,.95),g,rough=.06);cut(v,box((x+.13,0,1.125),(.2,.3,.052),'navy',0,parent=g),'INTERSECT')
    for q in(-1,1):
        ball((x+.072,q*.045,1.062),.014,'#26304F',(.6,1,1.35),g,seg=16)
        tube([(x-.06,q*.105,1.02),(x-.02,q*.075,.95),(x+.005,0,.93)],.011,'navy',g)
    ball((x+.082,0,1.032),.016,'skin',parent=g,seg=16);tube([(x+.064,-.024,1.0),(x+.072,0,.992),(x+.064,.024,1.0)],.006,'#8F4A35',g)
def motor(p,rot=0,c='orange',helm='blue',jack='blue',s=1,z=.07,parent=None,box_c=None,pose=True,spin=0,bob=0):
    g=grp((p[0],p[1],z),rot,s,parent);rim(g,-.35,spin);rim(g,.37,spin);u=grp((0,0,bob),0,1,g)
    # rangka belakang, lantai pijakan, dan tameng depan
    body(u,[(-.52,.36),(-.44,.27),(-.16,.23),(-.08,.2),(.14,.19),(.2,.23),(.12,.27),(-.06,.28),(-.12,.42),(-.5,.47)],.17,c,bev=.045)
    body(u,[(.13,.21),(.22,.22),(.33,.56),(.35,.69),(.27,.7),(.2,.46)],.2,c,bev=.045);body(u,[(.19,.3),(.225,.3),(.275,.55),(.24,.55)],.215,'white',bev=.012)
    limb([(-.5,0,.5),(-.32,0,.49),(-.12,0,.45)],[.045,.052,.04],'navy',u,1.9)
    tube([(.37,0,.17),(.33,0,.36),(.3,0,.66)],.028,'metal',u,rough=.3);limb([(.22,0,.34),(.36,0,.37),(.5,0,.27)],[.03,.045,.022],c,u,1.7)
    tube([(.2,-.23,.74),(.27,-.1,.735),(.27,.1,.735),(.2,.23,.74)],.017,'dark',u);box((.3,0,.715),(.13,.19,.1),c,.04,(0,-18,0),u);ball((.362,0,.7),.052,'winlit',(.5,1.15,.8),u,emit=1.6)
    for q in(-1,1):
        cyl((.195,q*.215,.742),.026,.085,'navy',rot=(90,0,0),parent=u,bev=.008);tube([(.25,q*.15,.74),(.235,q*.2,.86)],.009,'dark',u);ball((.23,q*.215,.875),.042,'dark',(.3,1.1,.72),u,seg=20)
    cyl((-.38,-.125,.2),.035,.34,'metal',rot=(0,83,0),parent=u,bev=.012,rough=.25);ball((-.53,0,.42),.034,'red',(.5,1.9,.8),u,emit=.5);box((-.55,0,.33),(.012,.13,.07),'white',.004,(0,14,0),u)
    if pose:
        person(u,helm,jack)
        for q in(-1,1):
            limb([(-.12,q*.135,.84),(-.075,q*.215,.7),(.02,q*.225,.65),(.17,q*.205,.735)],[.062,.052,.044,.036],jack,u);ball((.193,q*.208,.75),.04,'skin',(1.05,1.1,.9),u,seg=20)
            limb([(-.2,q*.075,.52),(-.02,q*.11,.56),(.12,q*.115,.52),(.085,q*.115,.28)],[.085,.076,.062,.045],'navy',u);limb([(.05,q*.115,.232),(.1,q*.115,.236),(.18,q*.118,.222)],[.036,.038,.03],'white',u)
    if box_c: box((-.5,0,.68),(.27,.3,.28),box_c,.04,parent=u);box((-.5,0,.79),(.28,.31,.02),'white',.008,parent=u)
    return g
# ---------- jalan & penanda
def lamp(p,rot=0,on=0,parent=None,s=1):
    g=grp((*p[:2],0),rot,s,parent);tube([(0,0,0),(0,0,1.2),(0,0,1.62),(.12,0,1.74),(.42,0,1.74)],.032,'dark',g);box((.42,0,1.71),(.24,.1,.05),'winlit' if on else 'white',.02,parent=g,emit=on)
    if on:
        l=bpy.data.lights.new('l','POINT');l.energy=26;l.color=(1,.78,.45);l.shadow_soft_size=.12;o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=(.42,0,1.6);o.parent=g
    return g
def tlight(p,rot=0,active=2,parent=None,s=1):
    g=grp((*p[:2],0),rot,s,parent);cyl((0,0,.65),.035,1.3,'dark',parent=g);box((0,-.02,1.45),(.24,.18,.62),'navy',.06,parent=g)
    for i,c in enumerate(('red','yellow','green')): ball((0,-.11,1.64-i*.19),.07,c,(1,.6,1),g,emit=3.2 if i==active else .15)
    return g
def pin(p,c='blue',s=1,parent=None,inner='white'):
    g=grp(p,0,s,parent);N=48;M=26;v=[];f=[]
    for j in range(M+1):
        a=math.pi*j/M;r=.42*math.sin(a);z=.42*math.cos(a)
        if a>math.pi*.62:
            t=min(1,(a-math.pi*.62)/(math.pi*.38));r0=.42*math.sin(math.pi*.62);z0=.42*math.cos(math.pi*.62);r=r0*(1-t)**.92+.012;z=z0-.68*t
        for i in range(N): v.append((r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z+.84))
    for j in range(M):
        for i in range(N): f.append((j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N))
    mesh(v,f,c,parent=g,rough=.25);return g
def pinface(g,c='white',d=(.57,-.82)):
    a=math.atan2(d[1],d[0]);cyl((.36*math.cos(a),.36*math.sin(a),.86),.21,.14,c,rot=(0,90,math.degrees(a)),parent=g,bev=.05,rough=.4)
def cone(p,s=1,rot=0,parent=None):
    g=grp((p[0],p[1],p[2] if len(p)>2 else 0),rot,s,parent);box((0,0,.03),(.46,.46,.06),'cone',.025,parent=g);cyl((0,0,.36),.17,.62,'cone',r2=.04,parent=g,bev=.015)
    for z,r1,r2 in((.3,.138,.112),(.5,.096,.07)): cyl((0,0,z),r1,.12,'white',r2=r2,parent=g,bev=0)
    return g
def barrier(p,rot=0,s=1,parent=None,w=1.7):
    g=grp((p[0],p[1],p[2] if len(p)>2 else 0),rot,s,parent)
    for x in(-w*.38,w*.38):
        for q in(-1,1): box((x,q*.17,.42),(.08,.07,.92),'white',.02,(q*20,0,0),g)
        ball((x,0,.96),.075,'yellow',parent=g,emit=1.2)
    for z in(.72,.42):
        box((0,-.1 if z>.5 else -.2,z),(w,.06,.2),'white',.02,(20,0,0),g)
        for i in range(5):
            x=-w/2+w*(i+.5)/5;y=-.133 if z>.5 else -.233;v=[(x-.12,y,z-.1),(x+.02,y,z-.1),(x+.12,y+.01,z+.1),(x-.02,y+.01,z+.1)]
            o=mesh(v,[(0,1,2,3)],'red',smooth=False,parent=g);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.02;o.rotation_euler=(0,0,0)
    return g
def rain(n,xr,yr,zr,seed=3,parent=None,L=.34,slant=.12,r=.016):
    rn=random.Random(seed)
    for _ in range(n):
        x,y,z=rn.uniform(*xr),rn.uniform(*yr),rn.uniform(*zr);tube([(x,y,z),(x+slant,y,z+L)],r,'glass',parent,rough=.1,emit=.35)
def bolt(p,s=1,rot=0,parent=None):
    g=grp(p,rot,s,parent);P=[(.1,.9),(-.32,-.02),(-.04,-.02),(-.2,-.8),(.36,.2),(.06,.2),(.34,.9)];n=len(P)
    v=[(x,-.09,z) for x,z in P]+[(x,.09,z) for x,z in P];mesh(v,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)],'yellow',bev=.03,parent=g,emit=1.4);return g
# ---------- pencahayaan & render
def world(top='#BFE0FF',bot='#FFF3E0',strength=.9):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background']
    tc=n.nodes.new('ShaderNodeTexCoord');sx=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.3;mr.inputs[2].default_value=.8
    rp=n.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=lin(bot);rp.color_ramp.elements[1].color=lin(top)
    n.links.new(tc.outputs['Generated'],sx.inputs[0]);n.links.new(sx.outputs[2],mr.inputs[0]);n.links.new(mr.outputs[0],rp.inputs[0]);n.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=strength
def sun(rot=(48,8,-38),e=3.6,c='#FFF0D2',ang=6):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=lin(c)[:3];l.angle=R(ang);o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.rotation_euler=[R(a) for a in rot]
def camera(pos,look,lens=60,ortho=None,shift=(0,0)):
    c=bpy.data.cameras.new('c');c.lens=lens;c.shift_x,c.shift_y=shift
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(look)-Vector(pos)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o
def gabung(objs):
    """Terapkan semua modifier dan satukan jadi satu mesh supaya render berulang jauh lebih cepat."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();return bpy.context.object
def catcher(): 
    o=mesh([(-9,-9,.0),(9,-9,.0),(9,9,.0),(-9,9,.0)],[(0,1,2,3)],'road',smooth=False);o.is_shadow_catcher=True;return o
def render(path,w,h,spp=64,transparent=True,exp=0):
    s=bpy.context.scene;s.render.engine='CYCLES';cy=s.cycles;cy.device='CPU';cy.samples=spp;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=6;cy.diffuse_bounces=3;cy.glossy_bounces=2;cy.transparent_max_bounces=8
    cy.caustics_reflective=cy.caustics_refractive=False
    s.render.film_transparent=transparent;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=exp;s.render.filepath=path;s.render.threads_mode='AUTO';bpy.ops.render.render(write_still=True)
