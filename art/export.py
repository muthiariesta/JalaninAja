"""Potong tepi kosong, kecilkan, simpan WebP. Pakai final bila ada, kalau tidak pratinjau."""
import os
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__));F=os.path.join(A,'render','');O=os.path.join(A,'..','public','ilustrasi','')
def pick(name): return Image.open(F+name+'.png').convert('RGBA')
def trim(im,pad,square=False,size=None,low=0):
    b=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox();im=im.crop(b);w,h=im.size
    if square:
        s=int(max(w,h)*(1+pad*2));c=Image.new('RGBA',(s,s));c.paste(im,((s-w)//2,(s-h)//2 if not low else s-h-int(max(w,h)*pad)));im=c
    if size: im=im.resize((size,round(size*im.size[1]/im.size[0])),Image.LANCZOS)
    return im
def save(im,n,q=86): im.save(O+n+'.webp',quality=q,method=6,alpha_quality=92)
for k in 'cerah berawan hujan badai malam malam-hujan'.split(): save(pick('cuaca-'+k),'kota-'+k,82)
for k in 'macet banjir tutup longsor kecelakaan'.split(): save(trim(pick('laporan-'+k),.03,True,440,1),'lapor-'+k)
for k in 'peta favorit kunci rencana warrior'.split(): save(trim(pick('objek-'+k),.03,True,480),'objek-'+k)
import glob,json
os.makedirs(O+'lapis',exist_ok=True);BOX={}
def alas(im): return im.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox()
def catat(n,b,W,H,w,h): BOX[n]=dict(left=round(b[0]/W*100,3),top=round(b[1]/H*100,3),width=round((b[2]-b[0])/W*100,3),height=round((b[3]-b[1])/H*100,3),w=w,h=h)
# potongan pemandangan
for f in sorted(glob.glob(F+'lapis/*-*.png')):
    n=os.path.basename(f)[:-4];k=n.split('-')[0]
    if k=='depan': save(Image.open(f),'lapis/'+n,82)
    if k in('motor','angkot','mobil','bus','sedan','awan'):
        im=Image.open(f);b=alas(im);p=im.crop(b);catat(n,b,*im.size,*p.size);save(p,'lapis/'+n,88)
def gerak(frames,n,ms,q=74):
    """Satukan frame jadi WebP bergerak, dipotong ke area yang benar-benar berubah."""
    b=[alas(x) for x in frames];b=(min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b));c=[x.crop(b) for x in frames]
    c[0].save(O+'lapis/'+n+'.webp',save_all=True,append_images=c[1:],duration=ms,loop=0,quality=q,method=6,minimize_size=True,alpha_quality=80);return b,c
# ilustrasi yang kendaraannya bergerak: latar dan animasinya dipotong dengan bingkai yang sama
for n,src,fr,size,pad,sq,ms in(('hero','hero','hero',1800,0,False,90),('masuk','rider','rider',1200,.01,True,55),('daftar','van','van',1200,.01,True,55)):
    im=pick(src);W,H=im.size;x0,y0,x1,y1=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox();w,h=x1-x0,y1-y0
    s=int(max(w,h)*(1+pad*2)) if sq else 0;ox,oy=((s-w)//2-x0,(s-h)//2-y0) if sq else(-x0,-y0);BW,BH=(s,s) if sq else(w,h)
    save(trim(im,pad,sq,size),n+'-latar');files=sorted(glob.glob(F+'lapis/'+fr+'-[0-9][0-9].png'));fs=[Image.open(f).convert('RGBA') for f in files];k=W/fs[0].width
    b,c=gerak(fs,n+'-jalan',ms,56 if n=='hero' else 74);save(c[0],'lapis/'+n+'-diam');catat(n,(b[0]*k+ox,b[1]*k+oy,b[2]*k+ox,b[3]*k+oy),BW,BH,*c[0].size)
for k in('motor','angkot'):
    fs=[Image.open(f).convert('RGBA') for f in sorted(glob.glob(F+f'lapis/jalan-{k}-*.png'))];b=[alas(x) for x in fs];b=(min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b))
    s=int(max(b[2]-b[0],b[3]-b[1])*1.04);cx,cy=(b[0]+b[2])//2,(b[1]+b[3])//2;c=[x.crop((cx-s//2,cy-s//2,cx-s//2+s,cy-s//2+s)).resize((240,240),Image.LANCZOS) for x in fs]
    c[0].save(O+f'lapis/ikon-{k}-jalan.webp',save_all=True,append_images=c[1:],duration=45,loop=0,quality=82,method=6)
json.dump(BOX,open(os.path.join(A,'..','lib','scene-sprites.json'),'w'),indent=1)
for f in glob.glob(os.path.join(F,'ikon','ikon-*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA')
    save(trim(im,.0,False,None) if n=='ikon-logo' else trim(im,.02,True,320),n,90)
trim(Image.open(F+'ikon/ikon-logo.png').convert('RGBA'),.04,True,256).save(os.path.join(A,'..','app','icon.png'),optimize=False)
