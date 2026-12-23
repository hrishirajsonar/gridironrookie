"""Turns the raw shots in photos/ into web files in docs/img/.   Usage: python3 photos.py
Each player shot becomes two files: NAME.webp (the photo) and NAME-mask.webp (which pixels are jersey).
The page colours the jersey by laying the team colour through that mask, so one photo works for every team.
To add a shot: outline the jersey roughly in SHOTS. Skin, straps and dark gear are left out automatically."""
import pathlib,cv2,numpy as np
from PIL import Image
R=pathlib.Path(__file__).parent;OUT=R/'docs/img';OUT.mkdir(exist_ok=True)
SHOTS={ # name: (outline of the jersey, areas inside it to keep white such as gloves)
'01-hero':([(0,1120),(0,700),(15,560),(180,490),(300,494),(345,545),(395,588),(440,602),(510,592),(545,556),(600,494),(720,490),(880,560),(895,700),(895,1120)],[]),
'03-quarterback':([(150,240),(230,240),(236,332),(300,241),(382,247),(407,286),(442,291),(492,241),(642,241),(642,512),(573,512),(573,585),(332,595),(332,420),(150,412)],
 [[(364,338),(384,332),(420,337),(440,347),(459,366),(483,386),(478,407),(466,426),(456,418),(443,404),(431,388),(408,384),(380,386),(374,379),(392,373),(364,367),(366,356),(384,350)],[(165,165),(252,165),(222,245),(165,245)]])}
def build(n,poly,keep):
    a=np.array(Image.open(next((R/'photos').glob(n+'.*'))).convert('RGBA'));h,w=a.shape[:2];A=a[...,3]
    hsv=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV).astype(int)
    m=((hsv[...,1]<52)&(hsv[...,2]>38)&(A>60)).astype(np.uint8)*255 # cloth: pale and nearly grey
    z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.array(poly)],255);m&=z
    E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(9)),cv2.MORPH_OPEN,E(5))
    if keep:
        z[:]=0;cv2.fillPoly(z,[np.array(k) for k in keep],255);m[z>0]=0
    m=np.minimum(cv2.GaussianBlur(m,(0,0),1.1),A)
    save(n,a);k=np.full((h,w,4),255,np.uint8);k[...,3]=m;Image.fromarray(k).save(OUT/f'{n}-mask.webp',quality=70,method=6)
    return a
def save(n,a):Image.fromarray(a).save(OUT/f'{n}.webp',quality=86,method=6)
def untape(a,x0=409,x1=486,y0=66,y1=250):
    """the hero without the ROOKIE tape: rebuild each row of helmet from the clean shell on both sides"""
    a=a.copy();f=a.astype(float);n=x1-x0;t=np.linspace(0,1,n)[:,None];soft=np.arange(y0,y1)
    L=np.array([np.median(f[y,x0-9:x0-2],0) for y in soft]);Q=np.array([np.median(f[y,x1+2:x1+9],0) for y in soft])
    g=lambda v:cv2.GaussianBlur(v,(1,0),0,sigmaX=.1,sigmaY=4) if 0 else np.stack([np.convolve(np.pad(v[:,c],6,'edge'),np.ones(13)/13,'valid') for c in range(4)],1)
    La,Qa=L.copy(),Q.copy();L,Q=g(L),g(Q);rng=np.random.default_rng(3)
    for i,y in enumerate(soft):
        row=L[i]*(1-t)+Q[i]*t;row[:,:3]+=np.sin(t*np.pi)*5+rng.normal(0,1.6,(n,1));al=max(La[i,3],Qa[i,3]);row[:,3]=a[y,x0:x1,3];a[y,x0:x1]=np.clip(row,0,255)
    seam=a[y0-4:y1+6,x0-6:x1+6].copy();b=cv2.GaussianBlur(seam[...,:3],(0,0),1.6);e=np.zeros(seam.shape[:2]);e[:,:12]=1;e[:,-12:]=1;e[-14:]=1;e=cv2.GaussianBlur(e,(0,0),2)[...,None];a[y0-4:y1+6,x0-6:x1+6,:3]=(seam[...,:3]*(1-e)+b*e).astype(np.uint8);return a
for n,(p,k) in SHOTS.items():
    a=build(n,p,k)
    if n=='01-hero':save('02-hero-no-tape',untape(a))
print({f.name:f.stat().st_size//1024 for f in sorted(OUT.iterdir())})
