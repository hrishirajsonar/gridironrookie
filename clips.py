"""Turns films from Gemini or Flow into small, silent, seamless loops for the site.   Usage: python3 clips.py
Put the film in clips/ with the same name as its photo (18-tailgate.mp4), run this, then add '18-tailgate' to CLIPS in docs/script.js.
Why not GIF: a five-second GIF this size is about ten times heavier and has only 256 colours. A muted looping film looks the same to a reader.
The last half second is blended into the first, so you never see the loop start again."""
import pathlib,subprocess,json
R=pathlib.Path(__file__).parent;out=R/'docs/clip';out.mkdir(exist_ok=True);F=.5
for f in sorted(x for x in (R/'clips').iterdir() if x.suffix.lower() in('.mp4','.mov','.webm','.gif')):
    d=float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',f]))['format']['duration']);o=out/(f.stem+'.mp4')
    g=f"[0:v]scale=1280:-2,fps=24,format=yuv420p,split[a][b];[a]trim={F}:{d},setpts=PTS-STARTPTS[m];[b]trim=0:{F},setpts=PTS-STARTPTS[s];[m][s]xfade=transition=fade:duration={F}:offset={d-2*F}"
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-filter_complex',g,'-an','-c:v','libx264','-crf','27','-preset','slow','-movflags','+faststart',o],check=True);print(f.name,f'{d:.1f}s',f.stat().st_size//1024,'->',o.stat().st_size//1024,'KB')
