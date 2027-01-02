"""Turns GIFs or films from Gemini into small, smooth, silent clips for the site.   Usage: python3 clips.py [name]
Put the file in clips/ with the same name as its photo (18-tailgate.gif), choose how it plays in HOW below, run this,
then add the name to CLIPS in docs/script.js.

What it does: cleans up GIF dots, adds the missing in-between frames (a GIF from Gemini has 10 a second, we want 30),
slows it down a little, enlarges it to 1280 wide, and saves a film about ten times lighter than the GIF."""
import pathlib,subprocess,json,sys,tempfile
R=pathlib.Path(__file__).parent;out=R/'docs/clip';out.mkdir(exist_ok=True);run=lambda *a:subprocess.run(['ffmpeg','-y','-v','error',*map(str,a)],check=True)
# loop: the end melts into the start.  swing: forwards, then backwards.  once: plays and holds the last picture.   Number = speed
HOW={'15-four-seconds':('swing',.8),'17-kick':('loop',.75),'18-tailgate':('loop',.8),'19-crowd-leap':('swing',.85),'20-wrong-way':('loop',.8),'21-tunnel':('once',.8),'22-spike':('once',.9),'23-soaked':('once',.7)}
def detail(film,photo,to):
    """The camera never moves, so wherever the film stands still it can borrow the fine detail of the sharp photo it was made from.
    The photo is lined up with the first picture, its fine texture is lifted out, and added back only where nothing is moving."""
    import cv2,numpy as np
    from PIL import Image
    v=cv2.VideoCapture(str(film));ok,f0=v.read();h,w=f0.shape[:2]
    p=cv2.cvtColor(np.array(Image.open(photo).convert('RGB')),cv2.COLOR_RGB2BGR);k=w/p.shape[1];p=cv2.resize(p,(w,round(p.shape[0]*k)),interpolation=cv2.INTER_LANCZOS4);y=(p.shape[0]-h)//2;p=p[y:y+h]
    g=lambda i:cv2.GaussianBlur(cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)),(0,0),2)
    M=np.eye(2,3,dtype=np.float32)
    try:_,M=cv2.findTransformECC(g(f0),g(p),M,cv2.MOTION_AFFINE,(3,80,1e-5),None,5)
    except cv2.error:pass
    p=cv2.warpAffine(p,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);fl=cv2.GaussianBlur(d.calc(g(f0),g(p),None),(0,0),6);yy,xx=np.mgrid[0:h,0:w].astype(np.float32);p=cv2.remap(p,xx+fl[...,0],yy+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    P=p.astype(np.float32);hi=P-cv2.GaussianBlur(P,(0,0),2.2);hi=np.clip(hi,-60,60)
    small=lambda i:cv2.GaussianBlur(cv2.resize(i,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),2).astype(np.float32)
    s0=small(f0);same=np.abs(s0-small(p)).max(2);enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','30','-i','-',*X,'-crf','12',str(to)],stdin=subprocess.PIPE);f=f0;m=None
    while ok:
        q=np.clip(1-(np.abs(small(f)-s0).max(2)-5)/12,0,1)*np.clip(1-(same-22)/22,0,1);q=cv2.GaussianBlur(cv2.erode(q,np.ones((3,3))),(0,0),2);m=q if m is None else np.minimum(q,m*.8+q*.2)
        B=f.astype(np.float32);low=cv2.GaussianBlur(B,(0,0),2.2);K=cv2.resize(m,(w,h))[...,None]
        enc.stdin.write(np.clip(B*(1-K)+(low+hi)*K,0,255).astype(np.uint8).tobytes());ok,f=v.read()
    enc.stdin.close();enc.wait()
X=['-an','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart']
for f in sorted(x for x in (R/'clips').iterdir() if x.suffix.lower() in('.mp4','.mov','.webm','.gif') and (len(sys.argv)<2 or x.stem==sys.argv[1])):
    mode,sp=HOW.get(f.stem,('loop',1));o=out/(f.stem+'.mp4')
    with tempfile.TemporaryDirectory() as t:
        t=pathlib.Path(t);a=t/'a.mp4'
        clean='hqdn3d=3:2:4:3,' if f.suffix=='.gif' else ''
        run('-i',f,'-vf',f"{clean}setpts=PTS/{sp},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1280:-2:flags=lanczos,unsharp=5:5:.5",*X,'-crf','12',a)
        d=float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',a]))['format']['duration'])
        ph=R/'photos'/(f.stem+'.webp')
        if ph.exists():detail(a,ph,t/'b.mp4');a=t/'b.mp4'
        if mode=='swing':run('-i',a,'-filter_complex','[0]split[x][y];[y]reverse,setpts=PTS-STARTPTS[r];[x][r]concat=n=2',*X,'-crf','26',o)
        elif mode=='loop':F=.8;run('-i',a,'-filter_complex',f"[0]split[x][y];[x]trim={F}:{d},setpts=PTS-STARTPTS[m];[y]trim=0:{F},setpts=PTS-STARTPTS[s];[m][s]xfade=transition=fade:duration={F}:offset={d-2*F}",*X,'-crf','26',o)
        else:run('-i',a,*X,'-crf','25',o)
        run('-i',o,'-frames:v','1','-quality','86',out/(f.stem+'.webp')) # shown while the film loads, so nothing jumps when it starts
    print(f.name,mode,f.stat().st_size//1024,'->',o.stat().st_size//1024,'KB')
