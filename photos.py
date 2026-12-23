"""Prepares the raw shots in photos/ for the web, in docs/img/.   Usage: python3 photos.py
It only makes the files smaller. The cut-out edges are kept exactly as they came: re-cutting or recolouring them looks worse."""
import pathlib
from PIL import Image
R=pathlib.Path(__file__).parent
for f in sorted((R/'photos').glob('*.webp')):
    o=R/'docs/img'/f.name;Image.open(f).convert('RGBA').save(o,quality=92,alpha_quality=100,method=6);print(f.name,f.stat().st_size//1024,'->',o.stat().st_size//1024,'KB')
