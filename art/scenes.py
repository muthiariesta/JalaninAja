import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kit import *
CAM=lambda:camera((0,-19,4.4),(0,0,3.45),33)
def cahaya(kind):
    night=kind.startswith('malam')
    if night: world('#3D56A8','#7D8FD0',.62);sun((50,-10,40),1.1,'#A9BEFF',8)
    elif kind=='badai': world('#8FA3C8','#C9D2E4',.75);sun((40,5,-30),1.1,'#DCE6FF',25)
    elif kind=='hujan': world('#B5CDE6','#E3EAF1',.92);sun((40,5,-30),1.5,'#EAF1FF',25)
    elif kind=='berawan': world('#C3DDF5','#F4F0E8',.95);sun((46,6,-34),2.2,'#FFF3DE',14)
    else: world();sun()
AWAL=(-26,-14,-6,0,6,14,26)
def weather(kind,out,q=1,part='belakang'):
    """belakang: kota tanpa kendaraan. depan: tanaman terdekat saja, ditumpuk di atas kendaraan."""
    reset();night=kind.startswith('malam');wet=kind in('hujan','badai','malam-hujan');cahaya(kind);F=part=='depan'
    lit=.55 if night else 0;on=1 if night else 0
    box((0,8,-.25),(90,34,.5),'grass',0);
    for x,y,r,h,c in((-25,20,9,3.0,'mount2'),(-14,19,9,2.5,'mount'),(-2.5,22,10,4.4,'mount2'),(9.5,20,9,3.6,'mount'),(21,19,9,4.4,'mount2')): mountain((x,y,-.1),r,h,c)
    road([(x,-1.12) for x in AWAL],2.1)
    Wv=cat([Vector(p) for p in((-26,-4.4),(-7,-4.7),(0,-4.2),(7,-4.8),(26,-4.3))]);ribbon(Wv,3.0,'#E3EDB9',0,.012);ribbon(Wv,2.5,'water',0,.02,rough=.1)
    gedungsate((1.6,4.6),0,1.12,lit=on)
    for x,w,h,c,t,nz in((8.2,1.3,3.6,'wall5','garden',7),(9.8,1.25,4.7,'wall3','tank',9),(11.5,1.3,3.0,'wall4',None,6),(13.3,1.3,4.0,'wall2','garden',7),(15.4,1.3,3.1,'wall3','tank',6),(17.4,1.3,4.2,'wall5',None,8),(19.4,1.3,3.0,'wall4','garden',6)): tower((x,4.2),w,1.1,h,c,0,3,nz,t,lit)
    for x,c,a,h in((-6.2,'wall5','blue',1.55),(-5.0,'wall2','orange',1.9),(-3.8,'wall4','green',2.25)): ruko((x,2.0),c,0,a,h,lit=on)
    house((6.1,2.1),c='wall',jog=True,lit=on);house((8.1,1.9),1.2,1,.8,'wall3','roofb',lit=on);warung((3.9,.95),0,lit=on);house((-9.3,1.6),1.25,1.05,.8,'wall','roof',lit=on);house((-12.2,1.4),1.25,1.05,.8,'wall3','roofb',lit=on);house((-15.4,1.7),1.25,1.05,.8,'wall2','roof',lit=on);house((-18.3,1.4),1.25,1.05,.8,'wall','roofb',lit=on);house((13.0,1.7),1.25,1.05,.85,'wall','roof',lit=on,jog=True);house((15.6,1.5),1.25,1.05,.85,'wall3','roofb',lit=on);house((18.2,1.7),1.25,1.05,.85,'wall2','roof',lit=on);house((10.4,1.6),1.2,1,.8,'wall4',lit=on)
    for i,(x,y,s) in enumerate(((-7.5,.6,1),(-2.9,1.5,1),(-1.7,3.0,1.1),(5.0,3.6,1.05),(7.1,.75,.85),(9.3,.4,1),(-10.2,.4,.9),(-3.4,-2.85,.6),(4.6,-2.7,.75),(-10.8,.9,.8),(-13.8,.8,.75),(-16.9,.8,.85),(-14.0,2.6,.9),(-19.8,.6,.9),(12,.5,1),(14.3,.6,.9),(17,.6,1),(20,.6,1),(14.6,-2.7,.7),(-13.6,-2.75,.65),(-8.8,-2.7,.6),(9.3,-2.75,.8))): tree((x,y),s,('leaf','leaf2','leaf3')[i%3],i)
    palm((-1.0,.75),1.25,(.35,0),20);palm((2.6,.7),1.1,(-.25,0),50);palm((-7.9,2.4),.95,(.3,0),10);palm((17.4,-2.6),1.15,(-.3,0),10);palm((7.0,-2.7),1.35,(-.45,0),0);palm((-17.4,2.4),.85,(.2,0),40);palm((11.2,-2.6),1.15,(-.2,0),40)
    for x,y in((-4.6,-2.75),(.3,-2.7),(2.2,-2.75),(5.8,.6),(-3.6,.5),(8.4,-2.7),(-7.7,-2.8),(1.2,1.0),(-11.2,-2.8),(-16,-2.8),(12.6,-2.75),(16,-2.8),(-15.2,.5)): bush((x,y),.95)
    for x in(-14.5,-7.6,-.1,6.4,14.9): lamp((x,.35),-90,on=9 if night else 0,s=1.15)
    if not night and not wet: ball((7.4,13,8.6) if kind=='cerah' else (6.2,14,8.9),1.0,'yellow',emit=1.3)
    if kind=='badai': bolt((6.7,8.5,5.6),1.3,0);bolt((12.2,8.5,5.2),1.0,0)
    if wet:
        for x,s in((-6.6,1.1),(-2.9,.8),(4.8,1.2),(.5,.7)): cyl((x,-1.75,.085),.42*s,.012,'water',bev=0,rough=.05).scale=(1.5,.5,1)
    if night:
        ball((7.4,13,8.6),.95,'#FFF1C2',emit=1.5);rn=random.Random(5)
        if kind=='malam':
            for _ in range(70): ball((rn.uniform(-21,21),17,rn.uniform(5.2,11.4)),rn.uniform(.03,.065),'#FFF6D8',emit=4,seg=12)
    # Tanaman di tepi bawah menjadi lapisan sendiri; di latar hanya bayangannya yang tersisa.
    for o in bpy.context.scene.objects:
        if o.type not in('MESH','CURVE'): continue
        r=o
        while r.parent: r=r.parent
        front=r.type=='EMPTY' and r.location.y<-2.55
        if F and not front: o.hide_render=True
        if not F and front: o.visible_camera=False
    CAM();render(out,int(2160*q),int(900*q),int(20 if q<.6 else 40),exp=.1 if not night else .35)
KENDARAAN=dict(motor=lambda:motor((0,-1.62),0,'orange','blue','yellow',1.45),angkot=lambda:angkot((0,-1.62),0,s=1.25),mobil=lambda:car((0,-1.6),0,'yellow',1.15),bus=lambda:bus((0,-.62),180,s=1.15),sedan=lambda:car((0,-.62),180,'red',1.15))
def sprite(k,kind,out,q=1):
    """Satu kendaraan dengan kamera, ukuran, dan cahaya yang sama dengan pemandangannya."""
    reset();cahaya(kind);o=catcher();o.location=(0,0,.066)
    if k=='awan': bpy.data.objects.remove(o);cloud((0,10,7.6),1.3,{'cerah':'cloud','hujan':'#D3DDEC','badai':'#97A5C6','malam':'#93A2D6'}[kind])
    else: KENDARAAN[k]()
    CAM();r=bpy.context.scene.render;r.use_border=True;r.border_min_x,r.border_max_x=.38,.62;r.border_min_y,r.border_max_y=(.62,1) if k=='awan' else (0,.33)
    render(out,int(2160*q),int(900*q),int(20 if q<.6 else 40),exp=.1 if kind!='malam' else .35)
def rider(out,q=1,part='semua',f=0,n=12):
    solo(out,q,part,f,n,'rider')
def van(out,q=1,part='semua',f=0,n=12):
    solo(out,q,part,f,n,'van')
def solo(out,q,part,f,n,which):
    """part: semua (diam), latar (tanpa kendaraan dan garis jalan), jalan (satu frame kendaraan yang melaju)."""
    reset();world();sun((48,10,-30),3.5);a=int(f)/n;t=a*math.tau;isi=part!='latar'
    P=rrect(5.6,4.4,1.5);prism(P,.35,'grass',-.35,.12);prism([(x*.98,y*.98) for x,y in P],.4,'soil',-.74,.12);prism([(x*.92,y*.92) for x,y in P],.25,'soil2',-.97,.1)
    if which=='rider':
        R0=[(-2.78,-.5),(-1,-.75),(1,-.6),(2.78,-.95)];road(R0,1.35,dash=False)
        palm((-1.9,1.05),1.25,(.35,0),20);house((1.45,1.25),1.35,1.1,.85,'wall','roof',rot=-6);tree((-.4,1.45),.95,'leaf2',2);tree((2.35,.65),.6,'leaf',4);bush((-1.2,.6),1);bush((.35,.75),.8);bush((-2.0,-1.65),.9);bush((1.9,-1.75),.9);bush((2.2,-1.6),.6);tlight((-1.35,.32),0,s=.95)
        g=pin((1.55,.4,2.05),'blue',1.15);pinface(g,d=(.35,-.94));cloud((-1.7,1.6,3.75),.62);cloud((2.35,2.0,4.0),.5)
    else:
        R0=[(-2.78,-.75),(-1,-.6),(1,-.8),(2.78,-.6)];road(R0,1.4,dash=False)
        warung((-1.35,1.0),0);ruko((1.3,1.25),'wall2',0,'blue',2.0,1.3);palm((.2,1.35),1.2,(-.3,0),20);tree((-2.25,.75),.65,'leaf',3);tree((2.35,.7),.65,'leaf2',5);bush((-.4,.62),.8);bush((-2.0,-1.65),.9);bush((.4,-1.8),.8);bush((2.0,-1.6),1);cone((1.55,-1.62,0),.75)
        g=pin((-1.95,1.0,2.0),'orange',1.05);pinface(g,d=(.35,-.94));cloud((1.0,1.8,3.95),.62);cloud((-1.2,2.0,4.15),.45)
    if part=='jalan':
        for o in list(bpy.data.objects):
            if o.type in('MESH','CURVE'): o.is_holdout=True
    if isi:
        road(R0,1.35 if which=='rider' else 1.4,base=False,shift=a)
        o=cyl((.1,-.72,.082),.8 if which=='rider' else 1.35,.004,'dark',bev=0,alpha=.28 if part=='jalan' else .001);o.scale=(1,.3,1)
        if which=='rider': motor((.1,-.72),2,'orange','blue','yellow',2.05,spin=144*a,bob=.008*math.sin(t*2))
        else: angkot((-.1,-.72),0,s=1.95,spin=144*a,bob=.012*math.sin(t*2))
    camera((5.2,-14.5,6.2),(.05,0,1.42),62);render(out,int(1200*q),int(1200*q),int(20 if q<.8 else 72),exp=.12)
def disc(c='grass',r=1.5):
    cyl((0,0,-.14),r,.28,c,bev=.1,n=72);cyl((0,0,-.36),r*.955,.24,'soil',bev=.08,n=72)
def icon(k,out,q=1):
    reset();world(strength=.95);sun((46,10,-34),3.4)
    if k=='macet':
        disc('road');[box((x,0,.02),(.34,.07,.02),'line',.005) for x in(-1.1,-.35,.4,1.1)]
        car((-.78,.52),0,'yellow',.95,.0);car((.72,.55),0,'red',.95,0);angkot((-.7,-.6),0,s=1.0,z=0);motor((.75,-.62),0,'orange','blue','blue',1.15,0)
    if k=='banjir':
        disc('water');car((0,.1),-14,'yellow',1.5,-.36)
        for r in(1.02,1.25): 
            o=torus((0,.05,.0),r,.025,'white');o.scale=(1,.66,.6)
        for x,y in((-1.05,.55),(.95,-.75),(-.7,-.95)): torus((x,y,0),.14,.022,'white').scale=(1.3,.8,.6)
        cloud((.05,.5,1.95),.72,'#D3DEEE');rain(16,(-.75,.8),(.1,.8),(1.05,1.5),L=.26,r=.024)
    if k=='tutup':
        disc('road');barrier((0,.15,0),0,1.35);cone((-.95,-.7,0),1.05,10);cone((.98,-.62,0),1.05,-8)
    if k=='longsor':
        disc('road');[box((x,-.55,.02),(.34,.07,.02),'line',.005) for x in(-.9,-.1,.7)]
        rn=random.Random(4)
        ball((-.35,.62,0),1.0,'leaf2',(1.0,.62,1.5));ball((-.05,.42,-.05),.86,'soil',(1.05,.72,1.32));ball((.45,.2,-.05),.62,'soil',(1.0,.85,.8));ball((-.62,.1,-.05),.5,'soil',(1,.8,.6))
        for x,y,r in((.55,.0,.34),(.05,-.28,.26),(-.6,-.12,.3),(.98,-.42,.2),(.35,-.62,.15),(-.25,-.72,.12),(.95,.3,.24),(-1.0,.1,.18)):
            b=ball((x,y,r*.75),r,'rock' if rn.random()<.6 else 'soil2',(1.1,.95,.85),seg=10);[setattr(p,'use_smooth',False) for p in b.data.polygons];m=b.modifiers.new('b','BEVEL');m.width=.03;m.segments=3;b.rotation_euler=(rn.random()*3,rn.random()*3,rn.random()*3)
        tree((-.72,.62,1.18),.42,'leaf3',2);bush((-.2,.72,1.36),.55)
    if k=='kecelakaan':
        disc('road');car((-.35,.42),24,'blue',1.3,0);g=grp((.55,-.55,.0),14,1.15)
        def tri(s,c,y,t,e=0):
            v=[(-.62*s,-.02),(.62*s,-.02),(0,1.05*s)];
            z0=.36*(1-s);n=3;vs=[(x,y-t/2,z+z0+.08) for x,z in v]+[(x,y+t/2,z+z0+.08) for x,z in v];mesh(vs,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],c,bev=.05,parent=g,emit=e)
        tri(1,'red',0,.12);tri(.62,'white',-.05,.1);box((0,-.13,.5),(.09,.04,.26),'navy',.03,parent=g);ball((0,-.13,.27),.055,'navy',parent=g);cone((-1.0,-.72,0),.8)
    camera((2.4,-9.2,5.6),(0,0,.42 if k!='banjir' else .7),78 if k!='banjir' else 70);render(out,int(560*q),int(560*q),int(24 if q<.6 else 110),exp=.12)
def obj(k,out,q=1):
    reset();world(strength=.95);sun((46,10,-34),3.4);look=(0,0,.75)
    if k=='peta':
        for i,(c,a) in enumerate((('grass',9),('wall',-9),('grass2',9))):
            g=grp((-1.0+i*1.0,0,.12),0);box((0,0,0),(1.0,1.9,.05),c,.015,(0,a,0),g)
        z=lambda x:.2+.05*math.sin(x*3)
        tube([(-1.3,-.6,.3),(-.8,-.1,.22),(-.3,.3,.2),(.2,-.1,.24),(.7,-.4,.2),(1.0,.2,.27)],.035,'blue');ribbon(cat([Vector(p) for p in((-1.45,.62),(-.6,.75),(.3,.55),(1.4,.75))]),.26,'water',.235,.02)
        ball((-1.3,-.6,.3),.09,'white');g=pin((1.0,.2,.26),'blue',1.15);pinface(g,d=(.25,-.97));g=pin((-.55,.12,.24),'orange',.72);pinface(g,d=(.25,-.97));tree((-1.15,.25,.15),.4,'leaf',1);tree((.35,.3,.18),.35,'leaf3',2)
    if k=='favorit':
        disc('grass',1.45);n=5;P=[]
        for i in range(10):
            a=R(90+36*i);r=.98 if i%2==0 else .5;P.append((r*math.cos(a),r*math.sin(a)))
        v=[(x,-.17,z+1.12) for x,z in P]+[(x,.17,z+1.12) for x,z in P];mesh(v,[tuple(range(10)),tuple(range(10,20))[::-1]]+[(i,10+i,10+(i+1)%10,(i+1)%10) for i in range(10)],'yellow',bev=.12,seg=5,rough=.3)
        house((-.95,.45),.7,.6,.45,'wall','roofb');tree((1.05,.35),.6,'leaf3',3);bush((-.6,-.75),.8);bush((.8,-.65),.9);look=(0,0,.85)
    if k=='kunci':
        disc('grass',1.45);torus((0,0,1.42),.42,.11,'metal',(90,0,0),metal=.2);
        for x in(-.42,.42): cyl((x,0,1.2),.11,.5,'metal',metal=.2)
        box((0,0,.68),(1.35,.62,1.12),'blue',.17,rough=.3);cyl((0,-.32,.78),.15,.06,'white',rot=(90,0,0));box((0,-.32,.56),(.11,.06,.34),'white',.03);tree((-1.05,.4),.55,'leaf2',3);bush((1.0,-.35),1.0);bush((-.95,-.6),.8);look=(0,0,.85)
    if k=='rencana':
        disc('grass',1.45);box((.05,.05,.66),(1.45,.58,1.12),'orange',.16,rough=.35)
        for x in(-.36,.46): box((x,.05,.66),(.12,.62,1.15),'soil2',.03)
        tube([(-.18,.05,1.2),(-.18,.05,1.5),(.28,.05,1.5),(.28,.05,1.2)],.055,'navy');cyl((.05,-.26,.7),.2,.05,'white',rot=(90,0,0));cyl((.05,-.29,.7),.12,.05,'blue',rot=(90,0,0))
        g=grp((-.92,-.62,.0),12,.78);box((0,0,.46),(.85,.14,.86),'white',.05,parent=g);box((0,-.02,.8),(.86,.15,.2),'red',.04,parent=g)
        for i in range(9): box((-.24+(i%3)*.24,-.08,.6-(i//3)*.19),(.14,.03,.11),'blue' if i==4 else 'metal',.015,parent=g)
        palm((1.02,.5),.72,(-.15,0),10);look=(0,0,.85)
    if k=='warrior':
        disc('grass',1.45);v=[(-.78,1.75),(0,1.98),(.78,1.75),(.76,1.02),(.5,.52),(0,.18),(-.5,.52),(-.76,1.02)];n=8
        def sh(s,c,y,t):
            vv=[(x*s,y-t/2,1.05+(z-1.05)*s) for x,z in v]+[(x*s,y+t/2,1.05+(z-1.05)*s) for x,z in v];mesh(vv,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],c,bev=.09,seg=5,rough=.32)
        sh(1,'blue',0,.34);sh(.76,'white',-.12,.2);tube([(-.3,-.27,1.08),(-.08,-.27,.82),(-.08,-.27,.82),(.34,-.27,1.34)],.075,'green');cone((-1.02,-.5,0),.8);cone((1.02,-.42,0),.8);bush((-.85,.55),1);bush((.9,.55),1);look=(0,0,.88)
    camera((1.9,-9.4,4.6),look,70);render(out,int(640*q),int(640*q),int(24 if q<.6 else 110),exp=.12)
if __name__=='__main__':
    f,k,o,q=sys.argv[1:5];q=float(q);x=sys.argv[5:]
    if f=='weather': weather(k,o,q,*x)
    elif f=='sprite': sprite(k,x[0],o,q)
    elif f=='solo': (rider if k=='rider' else van)(o,q,*x)
    elif f=='jalan':  # semua frame kendaraan yang melaju
        for i in range(12): (rider if k=='rider' else van)(f'{o}-{i:02d}.png',q,'jalan',i)
    else: {'icon':icon,'obj':obj}[f](k,o,q)
