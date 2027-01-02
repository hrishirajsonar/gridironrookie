"""Turns GIFs or films from Gemini into small, smooth, silent clips for the site.   Usage: python3 clips.py [name]
Put the file in clips/ with the same name as its photo (18-tailgate.gif), choose how it plays in HOW below, run this,
then add the name to CLIPS in docs/script.js.

What it does: cleans up GIF dots, adds the missing in-between frames (a GIF from Gemini has 10 a second, we want 30),
slows it down a little, enlarges it to 1280 wide, and saves a film about ten times lighter than the GIF."""
import pathlib,subprocess,json,sys,tempfile
R=pathlib.Path(__file__).parent;out=R/'docs/clip';out.mkdir(exist_ok=True);run=lambda *a:subprocess.run(['ffmpeg','-y','-v','error',*map(str,a)],check=True)
# loop: the end melts into the start.  swing: forwards, then backwards.  once: plays and holds the last picture.   Number = speed
HOW={'15-four-seconds':('swing',.8),'17-kick':('loop',.75),'18-tailgate':('loop',.8),'19-crowd-leap':('swing',.85),'20-wrong-way':('loop',.8),'21-tunnel':('once',.8),'22-spike':('once',.9),'23-soaked':('once',.7)}
X=['-an','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart']
for f in sorted(x for x in (R/'clips').iterdir() if x.suffix.lower() in('.mp4','.mov','.webm','.gif') and (len(sys.argv)<2 or x.stem==sys.argv[1])):
    mode,sp=HOW.get(f.stem,('loop',1));o=out/(f.stem+'.mp4')
    with tempfile.TemporaryDirectory() as t:
        t=pathlib.Path(t);a=t/'a.mp4'
        clean='hqdn3d=3:2:4:3,' if f.suffix=='.gif' else ''
        run('-i',f,'-vf',f"{clean}setpts=PTS/{sp},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1280:-2:flags=lanczos,unsharp=5:5:.5",*X,'-crf','12',a)
        d=float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',a]))['format']['duration'])
        if mode=='swing':run('-i',a,'-filter_complex','[0]split[x][y];[y]reverse,setpts=PTS-STARTPTS[r];[x][r]concat=n=2',*X,'-crf','26',o)
        elif mode=='loop':F=.8;run('-i',a,'-filter_complex',f"[0]split[x][y];[x]trim={F}:{d},setpts=PTS-STARTPTS[m];[y]trim=0:{F},setpts=PTS-STARTPTS[s];[m][s]xfade=transition=fade:duration={F}:offset={d-2*F}",*X,'-crf','26',o)
        else:run('-i',a,*X,'-crf','25',o)
        p=R/'docs/img'/(f.stem+'.webp')
        if not (R/'photos'/(f.stem+'.webp')).exists():run('-i',o,'-frames:v','1','-quality','84',p) # a clip without its own photo: use its first picture
    print(f.name,mode,f.stat().st_size//1024,'->',o.stat().st_size//1024,'KB')
