#!/usr/bin/env python3
"""One-off: cut the single motifs out of the old Forest Spirits sheet, every variant on its tile (e.g. all five mushrooms),
into art/motifs/<set>/ as c<kind>_<variant>.png (circles) and b<kind>_<variant>.png (bamboo), for `import_art.py parts --motif-dir`.
The picks below are for that sheet only. The fern comes from the Gemini motif picture (the old ferns touch each other).

usage: python3 -I scripts/extract_motifs.py "art/sets/Forest Spirits.webp" art/motifs/forest
"""
import sys; sys.path.insert(0, 'scripts')
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from import_art import find_cells, ROWS, matte_black

# (file prefix, row, col, dilation, which): which = 'all' keeps every piece at least half as big as the biggest, 'big' only the biggest
PICKS = [('c0', 0, 1, 2, 'all'),   # acorns
         ('c1', 0, 4, 2, 'all'),   # berries, red and blue
         ('c2', 0, 5, 0, 'all'),   # mushrooms
         ('b0', 1, 0, 2, 'big'),   # one leaf
         ('b2', 1, 2, 2, 'big')]   # one bamboo stalk (the bamboo row takes turns between three motifs, without variants)

def pieces(im, box, dil, which='all'):
    x0, y0, x1, y1 = box; dx, dy = (x1 - x0) // 9, (y1 - y0) // 9
    t = np.asarray(im.crop((x0 + dx, y0 + dy, x1 - dx, y1 - dy)), np.float64)
    ring = np.concatenate([t[:4].reshape(-1, 3), t[-4:].reshape(-1, 3), t[:, :4].reshape(-1, 3), t[:, -4:].reshape(-1, 3)])
    face = np.median(ring, axis=0)
    a = np.clip((np.sqrt(((t - face) ** 2).sum(2)) - 22) / 38, 0, 1)
    m = a > 0.3
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=dil) if dil else m)
    sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
    out = []
    for k in range(1, n + 1):
        if which == 'big' and sizes[k - 1] < sizes.max(): continue
        if not sizes.max() * 0.5 <= sizes[k - 1] <= np.median(sizes[sizes >= sizes.max() * 0.5]) * 1.5: continue  # too small, or two touching pieces
        b = a * ndimage.binary_dilation(lab == k, iterations=1)
        ys, xs = np.where(b > 0.05); b = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; c = t[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        fg = np.clip((c - (1 - b[..., None]) * face) / np.maximum(b[..., None], 0.05), 0, 255)
        out.append(Image.fromarray(np.dstack([fg, b * 255]).astype(np.uint8), 'RGBA'))
    return out

SKIP = {'c1_0'}  # a berry painted half red, half blue
src, dest = sys.argv[1], Path(sys.argv[2]); dest.mkdir(parents=True, exist_ok=True)
for f in dest.glob('*.png'): f.unlink()
im = Image.open(src).convert('RGB'); rows = find_cells(im, 70, ROWS)
for name, r, c, dil, which in PICKS:
    for v, p in enumerate(pieces(im, rows[r][c], dil, which)):
        if f'{name}_{v}' not in SKIP: p.save(dest / f'{name}_{v}.png')
fern = matte_black(Image.open('art/sets/Forest Spirits motifs.png').convert('RGB').crop((560, 100, 820, 670)))
fern.crop(fern.getbbox()).save(dest / 'b1_0.png')
print(sorted(f.name for f in dest.glob('*.png')))
