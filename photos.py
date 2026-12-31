"""Prepares the raw shots in photos/ for the web, in docs/img/.   Usage: python3 photos.py
It only makes the files smaller. The cut-out edges are kept exactly as they came: re-cutting or recolouring them looks worse.
Cut-out players and the ball have transparency and need high quality; full scenes can be squeezed harder."""
import pathlib
from PIL import Image
R=pathlib.Path(__file__).parent
for f in sorted((R/'photos').glob('*.webp')):
    i=Image.open(f);o=R/'docs/img'/f.name
    if f.stem=='16-ball':i=i.resize((400,400),Image.LANCZOS)   # never shown bigger than 200 px
    i.save(o,quality=92 if i.mode=='RGBA' else 80,alpha_quality=100,method=6);print(f.name,f.stat().st_size//1024,'->',o.stat().st_size//1024,'KB')
