"""Cut a referee picture off its blue background and stand him exactly where the site expects him.
python3 referee/cutout.py picture.jpg time-out CAP BOTTOM   (CAP = row of the top of his cap, BOTTOM = last row to keep)
It works because nothing he wears is blue: the bluer a pixel, the more of it is background."""
import sys,numpy as np,cv2
from PIL import Image
from pathlib import Path
R=Path(__file__).resolve().parent
src,name,cap,bot=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
c=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)[:bot];h,w=c.shape[:2]
blue=c[...,2]-c[...,0];yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j];T=np.stack([xx**i*yy**j for i in range(5) for j in range(5-i)],-1)
bg=blue>50;bg=cv2.erode(bg.astype(np.uint8),np.ones((9,9)))>0 # sure background, then a smooth guess of what is behind him
B=np.stack([T@np.linalg.lstsq(T[bg],c[...,k][bg],rcond=None)[0] for k in range(3)],-1)
a=1-np.clip((blue-24)/((B[...,2]-B[...,0])*.94-24),0,1)
n,l,s,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8));a[l!=1+s[1:,4].argmax()]*=(a[l!=1+s[1:,4].argmax()]<.5) # him, and no stray specks
near=cv2.dilate((l==1+s[1:,4].argmax()).astype(np.uint8),np.ones((5,5)))>0;a=np.where(near,a,0)
F=(c-(1-a[...,None])*B)/np.maximum(a[...,None],.05);edge=a<.995;m=F[...,:2].max(-1)+6;F[...,2]=np.where(edge,np.minimum(F[...,2],m),F[...,2]);F=F.clip(0,255)
k=(1100-346)/(bot-cap);W,H=round(w*k),round(h*k);p=np.dstack([F*a[...,None],a[...,None]*255]).astype(np.float32);p=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
al=p[...,3:]/255;rgb=np.where(al>.01,p[...,:3]/np.maximum(al,.01),0);p=np.dstack([rgb,p[...,3:]]).clip(0,255).astype(np.uint8)
ys,xs=np.where(p[int(.8*H):,:,3]>128);cx=(xs.min()+xs.max())//2 # stand him on the middle by his legs
o=Image.new('RGBA',(1100,1100));o.paste(Image.fromarray(p),(550-cx,1100-H));o.save(R/'final'/f'{name}.webp',quality=92);o.save(R.parent/'docs/img'/f'ref-{name}.webp',quality=86,method=6);print(name,o.getbbox())
