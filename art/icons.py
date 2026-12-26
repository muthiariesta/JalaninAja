import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import kit
from kit import *
C.update(sun='#FFC22E',sun2='#FF9F2E',sky2='#5EB4FF',blue2='#3478F6',mint='#4FD1A1',pink='#FF8FA8',lilac='#A88BFA',cream='#FFF6E3',ink='#24315F',steel='#DCE6F5',lip='#C8503F')
_mat=kit.mat
def gm(c,rough=.26,emit=0,alpha=1,metal=0):
    m=_mat(c,rough,emit,alpha,metal);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Coat Weight'].default_value=.55;b.inputs['Coat Roughness'].default_value=.12;return m
kit.mat=gm
def fin2(o,c,**k): return kit.fin(o,c,**k)
def face(x,y,z,s=1,c='ink',cheek=True,mood='smile',g=None):
    for q in(-1,1):
        ball((x+q*.2*s,y,z),.062*s,c,(1,.55,1.25),g);ball((x+q*.2*s+.018*s,y-.032*s,z+.03*s),.02*s,'white',parent=g,seg=12)
        if cheek: ball((x+q*.34*s,y+.03*s,z-.12*s),.07*s,'pink',(1.2,.35,.75),g)
    if mood=='smile': tube([(x-.09*s,y-.015*s,z-.08*s),(x-.045*s,y-.03*s,z-.15*s),(x+.045*s,y-.03*s,z-.15*s),(x+.09*s,y-.015*s,z-.08*s)],.02*s,c,g)
    if mood=='o': ball((x,y-.01*s,z-.13*s),.05*s,'lip',(1,.5,1.15),g)
def solid(P,t,c,y=0,bev=.09,parent=None,seg=6,**k):
    n=len(P);v=[(a,y-t/2,b) for a,b in P]+[(a,y+t/2,b) for a,b in P]
    return mesh(v,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)],c,bev=bev,seg=seg,parent=parent,**k)
def rr(w,h,r,cx=0,cz=0,n=8): return [(cx+x,cz+z) for x,z in rrect(w,h,r,n)][::-1]
def puff(p,s=1,c='white',g=None):
    k=cloud(p,s,c,parent=g);return k
def lathe(prof,c,p=(0,0,0),N=56,parent=None,**k):
    v=[];f=[];M=len(prof)
    for r,z in prof: v+=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for i in range(N)]
    for j in range(M-1):
        for i in range(N): f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    f+=[tuple(range(N))[::-1],tuple((M-1)*N+i for i in range(N))]
    o=mesh(v,f,c,parent=parent,**k);o.location=p;return o
def rays(z=0,y=.05,r=.86,n=10,c='sun2',s=1):
    for i in range(n):
        a=2*math.pi*i/n;o=ball((r*math.cos(a),y,z+r*math.sin(a)),.13*s,c,(1.35,.7,.8));o.rotation_euler=(0,-a,0)
def drops(pts,c='sky2',s=1):
    for x,z in pts: lathe([(.0,.2),(.03,.15),(.075,.03),(.09,-.05),(.07,-.12),(.03,-.15),(0,-.155)][::-1],c,(x,-.1,z)).scale=(s,)*3
def star(r,c,t=.34,cz=0,y=0,inner=.56,bev=.13):
    solid([((r if i%2==0 else r*inner)*math.cos(R(90+36*i)),cz+(r if i%2==0 else r*inner)*math.sin(R(90+36*i))) for i in range(10)][::-1],t,c,y,bev)
def icon(k,out,q=1,spin=0,bob=0):
    reset();world('#CFE4FF','#FFF1DC',1.0);sun((46,14,-30),3.3,ang=10)
    if k=='tetes':
        lathe([(0,1.28),(.05,1.2),(.16,.98),(.36,.62),(.56,.26),(.66,-.06),(.62,-.36),(.46,-.6),(.24,-.72),(0,-.75)][::-1],'sky2');face(0,-.66,-.08,1.15);ball((-.3,-.5,.34),.08,'white',(.7,.4,1.4))
    if k=='kincir':
        cyl((0,.16,-.55),.055,1.5,'cream')
        for i,c in enumerate(('blue2','sun','pink','mint')):
            a=90*i+12;o=solid([(0,0),(.82,.06),(.78,.5),(.42,.6),(0,.12)][::-1],.14,c,0,.06);o.rotation_euler=(0,R(a),0);o.location=(0,0,.32)
        ball((0,-.12,.32),.15,'white',(1,.7,1));ball((0,-.22,.32),.06,'sun2')
    if k=='teropong':
        for x in(-.42,.42):
            cyl((x,-.1,0),.4,.95,'blue2',r2=.3,rot=(90,0,0),bev=.09);cyl((x,-.6,0),.44,.2,'ink',rot=(90,0,0),bev=.06);cyl((x,-.7,0),.34,.06,'glass',rot=(90,0,0),bev=.02,rough=.05);ball((x-.1,-.74,.12),.07,'white',(1,.3,1));cyl((x,.5,.0),.27,.26,'ink',rot=(90,0,0),bev=.06)
        box((0,0,.08),(.4,.5,.24),'sun',.08);cyl((0,-.05,.27),.12,.3,'sun2',rot=(90,0,0),bev=.04)
    if k in('uv','w-cerah'):
        ball((0,0,0),.66,'sun');rays()
        if k=='uv':
            for q in(-1,1): solid(rr(.44,.3,.12,q*.26,.1),.12,'ink',-.62,.04,rough=.08);ball((q*.26-.1,-.7,.16),.045,'white',(1.5,.3,.7))
            box((0,-.66,.16),(.16,.08,.06),'ink',.02);tube([(-.12,-.63,-.18),(-.05,-.66,-.27),(.07,-.66,-.26),(.16,-.63,-.14)],.026,'ink')
        else: face(0,-.63,.06,1.15)
    if k=='w-malam':
        P=[(math.cos(R(a))*.85,math.sin(R(a))*.85) for a in range(62,299,8)]+[(.36+math.cos(R(a))*.68,math.sin(R(a))*.68) for a in range(262,97,-8)]
        solid(P[::-1],.42,'sun',0,.13);face(-.5,-.24,.0,.72)
        for x,z,s in((.5,.42,.2),(.72,-.18,.13)):
            star(s,'cream',.1,z,-.1,bev=.03);bpy.context.view_layer.objects.active;[o for o in bpy.context.collection.objects][-1].location.x=x
    if k=='w-awan': puff((0,.0,0),.95,'white');face(.0,-.62,.05,1.05)
    if k=='w-cerah-awan':
        ball((.42,.55,.5),.5,'sun');[ball((.42+.7*math.cos(R(a)),.6,.5+.7*math.sin(R(a))),.1,'sun2') for a in range(0,360,36)];puff((-.05,0,-.05),.85,'white');face(-.05,-.56,-.02,.95)
    if k=='w-hujan': puff((0,0,.3),.92,'#DCE8FA');face(0,-.6,.33,1);drops([(-.55,-.5),(-.18,-.72),(.2,-.5),(.55,-.74)],'blue2',1.25)
    if k=='w-petir': puff((0,0,.35),.92,'#8E9AC8');face(0,-.6,.38,1,c='ink',cheek=False,mood='o');solid([(.05,-.12),(-.3,-.62),(-.04,-.62),(-.16,-1.05),(.32,-.46),(.06,-.46),(.24,-.12)][::-1],.2,'sun',-.2,.05);drops([(-.62,-.5),(.62,-.55)],'sky2',1.1)
    if k=='w-kabut':
        puff((0,.1,.35),.85,'#E9F0FA');
        for i,(x,z,w) in enumerate(((0,-.2,1.7),(.16,-.48,1.4),(-.12,-.76,1.2))): tube([(x-w/2,-.2,z),(x+w/2,-.2,z)],.095,('steel','#B9CBE6','steel')[i]);[ball((x+q*w/2,-.2,z),.095,('steel','#B9CBE6','steel')[i]) for q in(-1,1)]
        face(0,-.45,.38,.9)
    if k=='rumah':
        box((0,0,-.25),(1.25,.95,1.0),'cream',.12);solid([(-1.0,.2),(0,1.0),(1.0,.2),(.86,.06),(-.86,.06)][::-1],1.25,'roof2',0,.12);box((.45,.1,.72),(.2,.25,.5),'cream',.05);box((0,-.49,-.42),(.4,.1,.66),'blue2',.1);ball((.1,-.56,-.42),.04,'sun');[box((q*.42,-.49,-.12),(.2,.08,.22),'sky2',.05) for q in(-1,1)]
    if k=='pin':
        g=pin((0,0,-1.0),'blue2',1.6);face(0,-.68,.38,1.2);cyl((0,0,-1.04),.42,.05,'#BFD6F5',bev=.02)
    if k=='peta':
        for i,(c,a) in enumerate((('mint',12),('cream',-12),('sky2',12))): g=grp((-.62+i*.62,0,-.15));o=box((0,0,0),(.66,.07,1.35),c,.03,(0,0,a),g)
        tube([(-.8,-.12,-.5),(-.5,-.14,-.05),(-.1,-.14,-.3),(.2,-.14,-.05)],.045,'sun2');g=pin((.42,-.32,-.35),'red',.95);pinface(g,d=(.1,-.99))
    if k=='helm':
        ball((0,0,.05),.86,'blue2',(1,1.02,.98));ball((0,-.42,-.06),.62,'ink',(1.08,.86,.62),rough=.06);ball((-.3,-.92,.1),.1,'white',(1.6,.4,.6));torus((0,0,.05),.86,.075,'sun',(0,90,0)).scale=(1,1.0,1);torus((0,-.02,-.62),.6,.12,'cream')
        [cyl((q*.84,-.05,-.1),.17,.1,'sun',rot=(0,90,0),bev=.04) for q in(-1,1)]
    if k=='perisai':
        v=[(-.82,.7),(0,.95),(.82,.7),(.8,0),(.5,-.58),(0,-.95),(-.5,-.58),(-.8,0)][::-1]
        solid(v,.36,'mint',0,.12);solid([(x*.76,z*.76) for x,z in v],.2,'cream',-.16,.07);tube([(-.3,-.32,.02),(-.08,-.32,-.24),(-.08,-.32,-.24),(.36,-.32,.3)],.085,'leaf3')
    if k=='toa':
        g=grp((0,0,0));g.rotation_euler=(R(8),R(-18),R(-28))
        o=lathe([(.2,-.55),(.24,-.3),(.34,.1),(.62,.55),(.72,.68),(.68,.72),(.55,.62),(0,.3)],'sun2',parent=g);o.rotation_euler=(0,R(90),0);cyl((-.62,0,0),.24,.3,'cream',rot=(0,90,0),parent=g,bev=.08);torus((.7,0,0),.68,.07,'cream',(0,90,0),g);ball((.35,0,0),.2,'red',parent=g);tube([(-.35,0,-.2),(-.4,0,-.55),(-.2,0,-.7),(-.05,0,-.3)],.075,'ink',g)
        for a in(-26,4,34): x,z=1.02*math.cos(R(a)),1.0*math.sin(R(a))+.25;tube([(x+.05,-.45,z),(x+.3*math.cos(R(a)),-.45,z+.3*math.sin(R(a)))],.055,'red')
    if k=='sirene':
        box((0,0,-.62),(1.5,1.1,.32),'ink',.12);lathe([(.56,-.5),(.56,.1),(.5,.38),(.32,.58),(0,.64)],'red',rough=.12);face(0,-.55,-.05,1.05,c='white',cheek=False)
        for a in(35,90,145): tube([(.85*math.cos(R(a)),0,.85*math.sin(R(a))),(1.1*math.cos(R(a)),0,1.1*math.sin(R(a)))],.07,'sun')
    if k=='jam':
        cyl((0,0,0),.75,.42,'red',rot=(90,0,0),bev=.12);cyl((0,-.2,0),.6,.1,'cream',rot=(90,0,0),bev=.03);[ball((q*.52,0,.72),.24,'sun',(1,.9,.8)) for q in(-1,1)];tube([(-.14,0,.8),(0,0,.98),(.14,0,.8)],.05,'ink');[tube([(q*.4,0,-.6),(q*.58,0,-.86)],.08,'ink') for q in(-1,1)]
        tube([(0,-.28,0),(0,-.28,.38)],.045,'ink');tube([(0,-.28,0),(.26,-.28,-.1)],.045,'ink');ball((0,-.28,0),.07,'red')
    if k=='lampu':
        solid(rr(.86,1.85,.3,0,0),.5,'ink',0,.12)
        for i,c in enumerate(('red','sun','mint')): z=.56-i*.56;ball((0,-.2,z),.235,c,(1,.75,1),emit=.35)
        face(0,-.4,0,.62);ball((-.08,-.38,.64),.04,'white');[tube([(q*.42,0,.3),(q*.66,0,.45)],.06,'ink') for q in(-1,1)]
    if k=='daun':
        P=[(0,-.85),(.42,-.55),(.72,-.05),(.66,.48),(.3,.86),(0,1.0),(-.3,.86),(-.66,.48),(-.72,-.05),(-.42,-.55)];S=[(p.x,p.y) for p in cat([Vector(a) for a in P+[P[0]]],8)][:-1]
        g=grp((0,0,0));g.rotation_euler=(0,R(18),0);solid(S[::-1],.34,'#6CCB6E',0,.14,g);tube([(0,-.05,-1.15),(0,-.14,-.6),(0,-.17,.0),(0,-.17,.72)],.035,'#3F9C54',g);face(0,-.2,.12,1.1,g=g)
    if k=='piala':
        lathe([(.12,-.3),(.34,-.12),(.56,.2),(.62,.6),(.64,.82),(.56,.82),(.5,.6),(0,.4)],'sun',rough=.16);cyl((0,0,-.42),.1,.34,'sun2');cyl((0,0,-.68),.42,.24,'ink',r2=.36,bev=.06)
        for q in(-1,1): torus((q*.66,0,.42),.25,.065,'sun2',(90,0,0))
        star(.24,'cream',.12,.4,-.58,bev=.03)
    if k=='bintang': star(1.0,'sun',.42);face(0,-.24,.02,1.15)
    if k=='koper':
        solid(rr(1.55,1.2,.26,0,-.15),.6,'sun2',0,.14);[box((x,0,-.15),(.16,.66,1.24),'#C9702A',.05) for x in(-.48,.48)];tube([(-.26,0,.45),(-.26,0,.78),(.26,0,.78),(.26,0,.45)],.075,'ink');face(0,-.34,-.1,1.05)
    if k=='papan':
        solid(rr(1.25,1.7,.2,0,-.05),.2,'blue2',0,.08);solid(rr(1.0,1.36,.12,0,-.12),.1,'white',-.12,.04);solid(rr(.56,.26,.1,0,.76),.26,'sun',-.1,.07)
        for i,z in enumerate((.28,-.1,-.48)): ball((-.3,-.2,z),.09,('mint','mint','red')[i],(1,.6,1));tube([(-.08,-.19,z),(.32,-.19,z)],.045,'#B9CBE6')
    if k in('centang','silang'):
        pts=[(.86+.07*math.cos(10*R(a)))*1 for a in range(0,360,4)];solid([(r*math.cos(R(a)),r*math.sin(R(a))) for r,a in zip(pts,range(0,360,4))][::-1],.38,'mint' if k=='centang' else 'red',0,.1)
        if k=='centang': tube([(-.36,-.24,.0),(-.1,-.26,-.28),(-.1,-.26,-.28),(.4,-.24,.32)],.115,'white')
        else: [tube([(-.3*q,-.24,-.3),(.3*q,-.24,.3)],.115,'white') for q in(-1,1)]
    if k=='orang':
        for x,y,c,s,h in((.48,.45,'mint',.88,'#5B3A29'),(-.3,0,'blue2',1,'ink')):
            g=grp((x,y,-.1+(s-1)),0,s);lathe([(.62,-.85),(.62,-.6),(.52,-.3),(.3,-.08),(0,0)],c,parent=g);ball((0,0,.42),.47,'skin',parent=g);ball((0,.1,.56),.5,h,(1.02,.95,.82),g);face(0,-.44,.34,.95,g=g)
    if k=='kalender':
        solid(rr(1.5,1.4,.2,0,-.1),.34,'white',0,.09);solid(rr(1.5,.44,.18,0,.42),.4,'red',0,.09);[tube([(x,-.05,.55),(x,-.05,.88)],.065,'ink') for x in(-.4,.4)]
        for i in range(9): x,z=-.42+(i%3)*.42,-.02-(i//3)*.3;solid(rr(.26,.18,.06,x,z),.1,'sun' if i==4 else '#CFE0F7',-.18,.03)
    if k=='pintu':
        solid(rr(1.15,1.75,.2,0,0),.28,'cream',.12,.08);solid(rr(.92,1.52,.14,0,-.05),.2,'blue2',-.02,.06);ball((.3,-.2,-.1),.075,'sun');solid(rr(.4,.5,.1,0,.34),.08,'sky2',-.13,.03,rough=.08);tube([(-.95,-.45,-.32),(-.3,-.45,-.32)],.09,'sun2');solid([(-.36,-.06),(-.36,-.58),(.02,-.32)][::-1],.18,'sun2',-.45,.04)
    if k.startswith('ava'):
        n=int(k[-1]);body={1:'blue2',2:'mint',3:'sun2',4:'lilac',5:'red',6:'sky2'}[n]
        lathe([(.78,-1.05),(.76,-.8),(.6,-.5),(.34,-.3),(0,-.25)],body);skin={1:'skin',2:'#F0C09A',3:'#C98A62',4:'#EDB58C',5:'#D79B72',6:'skin'}[n];ball((0,0,.2),.62,skin)
        if n==1: ball((0,.12,.42),.63,'ink',(1.04,.95,.8));ball((.1,-.4,.68),.22,'ink',(1.5,.7,.6))
        if n==2:
            ball((0,.13,.2),.74,'lilac',(1,.92,1.04));torus((0,-.28,.2),.55,.1,'lilac',(84,0,0)).scale=(.98,1.04,1);lathe([(.62,-.95),(.6,-.6),(.42,-.3),(.3,-.2)],'lilac')
        if n==3: ball((0,.1,.36),.63,'#2B2F4A',(1.03,.95,.82));cyl((0,.04,.72),.58,.42,'#2B2F4A',r2=.52,bev=.07)
        if n==4: ball((0,.16,.3),.7,'#6B3F2A',(1.06,.86,1.0));[ball((q*.6,.05,-.12),.24,'#6B3F2A',(.8,.9,1.5)) for q in(-1,1)];ball((-.16,-.38,.66),.26,'#6B3F2A',(1.6,.6,.5))
        if n==5:
            rn=random.Random(2)
            for a in range(0,360,40): ball((.5*math.cos(R(a)),.12+.42*math.sin(R(a)),.62+.05*math.sin(R(a*3))),.25,'#3A2A2A')
            ball((0,.1,.72),.42,'#3A2A2A')
        if n==6: ball((0,.08,.34),.7,'sun',(1.03,1,.95));ball((0,-.04,.1),.61,skin,(1,1.06,.86));box((0,-.6,.42),(.9,.28,.1),'sun2',.05,(14,0,0))
        face(0,{6:-.66,2:-.6}.get(n,-.6),.12,1.15)
    if k=='angkot': kit.angkot((0,0),0,s=1.35,z=-.6,spin=spin,bob=bob)
    if k=='motor': kit.motor((0,0),0,'orange','blue','yellow',1.5,z=-.92,spin=spin,bob=bob)
    if k=='bus': kit.bus((0,0),0,s=.82,z=-.5)
    if k=='logo':
        P=[(.5,0,1.0),(.5,0,.45),(.5,0,-.15),(.42,0,-.72),(-.05,0,-.98),(-.5,0,-.72),(-.58,0,-.42)]
        tube(P,.31,'blue2');[ball(p,.31,'blue2') for p in(P[0],P[-1])]
        c=cat([Vector(p) for p in((.5,1.0),(.5,.45),(.49,-.1),(.36,-.58),(-.02,-.8),(-.4,-.66))],20);n=len(c)
        for a in range(4,n-16,22): tube([(q.x,-.3,q.y) for q in c[a:a+11:3]],.052,'white')
        ball((-.58,-.02,.32),.44,'sun');face(-.58,-.43,.36,.8)
    camera((1.9,-10,2.6),(0,0,0),92);bpy.context.scene.camera.data.shift_y=0
    render(out,int(420*q),int(420*q),int(16 if q<.6 else 64),exp=.18)
ALL='tetes kincir teropong uv w-cerah w-malam w-awan w-cerah-awan w-hujan w-petir w-kabut rumah pin peta helm perisai toa sirene jam lampu daun piala bintang koper papan centang silang orang kalender pintu logo angkot motor bus ava1 ava2 ava3 ava4 ava5 ava6'.split()
if __name__=='__main__':
    q=float(sys.argv[1]);dst=sys.argv[2]
    if sys.argv[3:4]==['jalan']:  # ikon kendaraan yang rodanya berputar
        for k in('motor','angkot'):
            for i in range(6): icon(k,f'{dst}/jalan-{k}-{i:02d}.png',q,12*i,.012*math.sin(i/6*math.tau))
    else:
        for k in (sys.argv[3:] or ALL):
            try: icon(k,f'{dst}/ikon-{k}.png',q)
            except Exception:
                import traceback;traceback.print_exc();print('GAGAL',k)
