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
save(trim(pick('hero'),0,size=1800),'hero')
for k in 'cerah berawan hujan badai malam malam-hujan'.split(): save(pick('cuaca-'+k),'cuaca-'+k,82)
for k in 'macet banjir tutup longsor kecelakaan'.split(): save(trim(pick('laporan-'+k),.03,True,440,1),'laporan-'+k)
for k in 'peta favorit kunci rencana warrior'.split(): save(trim(pick('objek-'+k),.03,True,480),'objek-'+k)
for k in ('masuk','daftar'): save(trim(pick(k),.01,True,1200),k)
import glob
for f in glob.glob(os.path.join(F,'ikon','ikon-*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA')
    save(trim(im,.0,False,None) if n=='ikon-logo' else trim(im,.02,True,320),n,90)
trim(Image.open(F+'ikon/ikon-logo.png').convert('RGBA'),.04,True,256).save(os.path.join(A,'..','app','icon.png'),optimize=False)
