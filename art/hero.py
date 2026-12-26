import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kit import *
N=96
ARMADA=((0,-.42,motor,dict(c='orange',helm='blue',jack='yellow',s=1.2)),(.36,-.42,angkot,dict(s=1.1)),(.68,-.42,car,dict(c='red')),(.1,.42,bus,{}),(.45,.42,car,dict(c='yellow')),(.76,.42,motor,dict(c='blue',helm='red',jack='green',s=1.15,box_c='yellow')))
def hero(out,q=1,part='latar'):
    """latar: kota tanpa kendaraan. jalan: hanya membangun modelnya, dirender oleh rekam()."""
    reset();world();sun()
    # pulau
    P=rrect(13,10,1.6);prism(P,.5,'grass',-.5,.14);prism([(x*.985,y*.985) for x,y in P],.55,'soil',-1.03,.12);prism([(x*.93,y*.93) for x,y in P],.35,'soil2',-1.36,.12)
    Rv=cat([Vector(p) for p in((6.55,1.6),(4.6,1.5),(3.0,2.2),(1.9,1.5),(.9,.45),(-.9,.55),(-2.6,1.6),(-3.6,3.2),(-3.9,5.05))]);ribbon(Rv,1.5,'#E3EDB9',0,.012);ribbon(Rv,1.12,'water',0,.02,rough=.12)
    A=road([(-6.5,-1.0),(-4.4,-1.25),(-2.2,-2.2),(.2,-2.75),(2.6,-2.1),(4.3,-.9),(6.5,-.75)],1.7)
    B=road([(-3.0,-1.75),(-1.9,-.6),(-1.0,.7),(-.55,1.9),(-.45,2.5)],1.1,-.014)
    for q2 in(-1,1): box((-1.02+q2*.74,.52,.2),(.1,1.5,.3),'orange',.04,(0,0,-24))
    gedungsate((.0,3.55),0,1.0)
    for x in(-1.95,1.75): poplar((x,2.45),.85)
    tower((-5.5,3.7),1.2,1.1,3.5,'wall3',0,3,6,'tank');tower((-5.55,2.0),1.05,1,2.3,'wall4',0,3,4,'garden')
    ruko((-5.6,.45),'wall2',0,'orange',2.0);ruko((-4.42,.45),'wall5',0,'blue',1.65)
    house((4.7,3.9),c='wall',jog=True);house((4.6,-3.35),1.25,1.05,.8,'wall3','roofb',rot=-6);house((3.2,.55),1.15,1,.8,'wall4',rot=-14);house((5.3,.45),1.05,.95,.75,'wall','roofb',rot=4)
    warung((-5.15,-2.95),4)
    for i,(x,y,s) in enumerate(((-6.05,-2.35,.8),(-4.1,-4.25,.9),(3.2,3.9,1),(6,2.7,.95),(-2.6,-.2,.62),(2.9,-3.35,.8),(2.5,-4.2,.7),(1.4,-.75,.85),(2.2,-.35,.62),(-4.2,2.4,.75),(-3.0,3.9,.85),(6,4.3,.85),(2.0,-4.45,.75),(4.35,-.02+2.7,.6))): tree((x,y),s,('leaf','leaf2','leaf3')[i%3],i)
    palm((-6.05,-4.1),1.0,(.35,-.1),20);tree((6.0,-2.55),.7,'leaf3',7);palm((.25,-.75),1.05,(.28,.05),60);palm((-1.3,-4.2),.9,(-.25,0),10);palm((2.75,1.25+1.75),.95,(.2,0))
    for x,y in((-4.7,-2.4),(1.35,-4.4),(.2,-3.95),(4.6,-4.4),(-3.3,-3.3),(-2.2,2.6),(1.0,1.55),(6.1,-1.75),(-.1,-1.5),(.9,-1.5),(-4.6,1.75)): bush((x,y),1)
    tlight((-2.05,-1.35),0,s=1.05);lamp((-1.05,-1.55),-90);lamp((3.3,-.75),-90)
    g=pin((-5.1,-2.9,1.75),'blue',1.35);pinface(g);g=pin((3.9,-1.15,1.25),'orange',1.1);pinface(g)
    cloud((-8.0,1.2,4.7),1.0);cloud((3.6,6.2,4.9),1.1)
    if part=='latar': camera((13.5,-21,15.5),(.05,-.15,.75),58);render(out,int(1800*q),int(1400*q),int(20 if q<.7 else 72),exp=.12)
    return A
def rekam(out,q,mulai,langkah):
    """Kota digabung jadi satu pelubang, lalu tiap frame hanya posisi kendaraannya yang diubah."""
    global A
    A=hero(None,q,'jalan');bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.type in('MESH','CURVE') and (o.matrix_world.translation.z>4 or o.dimensions.z<.03): bpy.data.objects.remove(o,do_unlink=True)
    gabung([o for o in bpy.data.objects if o.type in('MESH','CURVE')]).is_holdout=True
    camera((13.5,-21,15.5),(.05,-.15,.75),58);bpy.context.scene.render.use_persistent_data=True;mobil=[]
    for t0,off,fn,kw in ARMADA:
        g=fn((0,0),0,z=0,**{**kw,'s':1});roda=[c for c in g.children if fn is motor and c.type=='EMPTY' and abs(c.location.z-.17)<.01]
        w={motor:.42,bus:1.2}.get(fn,.72);d=cyl((0,0,.0095),1,.003,'dark',bev=0,alpha=.26,parent=g);d.scale=(w,w*.42,1);mobil.append((t0,off,kw.get('s',1),g,roda))
    for f in range(mulai,N,langkah):
        for t0,off,s0,g,roda in mobil:
            u=(t0+f/N)%1;p,a=at(A,u if off<0 else 1-u,off);g.location=(*p,.07);g.rotation_euler=(0,0,R(a if off<0 else a+180));g.scale=(s0*max(.02,min(1,u/.045,(1-u)/.045)),)*3
            for r in roda: r.rotation_euler=(0,R(f*24%72),0)
        render(f'{out}-{f:02d}.png',int(1800*q),int(1400*q),16,exp=.12)
if __name__=='__main__':
    out,q=sys.argv[1],float(sys.argv[2])
    if len(sys.argv)>3: rekam(out,q,int(sys.argv[3]),int(sys.argv[4]))
    else: hero(out,q)
