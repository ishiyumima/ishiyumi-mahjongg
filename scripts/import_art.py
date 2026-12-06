#!/usr/bin/env python3
"""Import AI-generated art: a tile set sheet, or background pictures.

usage:
  scripts/import_art.py set <image> <Name> [--inset 0.04] [--thresh 70] [--drop ROW:COL] [--graft IMAGE --graft-big KIND --graft-small N] [--root DIR]
  scripts/import_art.py sprites <sheet-id> <image>      (cat sprite sheets sheet1..sheet5, see docs/CAT_SPRITES.md)
  scripts/import_art.py parts <image> <Name> [--inset 0.04] [--thresh 70]   (round 3: suits built from single motifs, 9 small tiles)
  scripts/import_art.py small <image> <Name> [--rows 4,4]    (only the 8 small tiles, e.g. a character set)
  scripts/import_art.py start <image>                   (the title picture of the start screen, 16:9)
  scripts/import_art.py background <image>... [--root DIR]

`set` expects ONE image with the big tiles and the small tiles on a flat key-coloured background
(see docs/ASSET_PROMPTS.md): 6 rows with 9, 9, 9, 8, 7 and 8 tiles. It cuts every tile out and writes
  public/assets/tilesets/<Name>.png   9 x 5 cells of 96 x 120   (cell = row * 9 + column, see src/core/tiles.ts)
  public/assets/small/<Name>.png      8 cells of 64 x 64          (7 pictures + joker)
and adds both to src/content/{tilesets,smallsets}.json with "imported": true (generate_assets.py keeps those).
`background` scales each picture to at most 1920 px wide, saves a JPEG and adds it to backgrounds.json.
If the tile counts do not match, nothing is written and the counts found are printed: regenerate or fix the image.
"""
import argparse, json, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BIG = (96, 120)     # one big tile in the sheet (about what the AI pictures offer; the game draws tiles at 48 px, up to 96 on a sharp screen)
SMALL = 64          # one small tile in the sheet
ROWS = [9, 9, 9, 8, 7, 8]  # tiles per row: dots, bamboo, characters, seasons+winds, flowers+dragons, small tiles

def runs(flags, min_len, min_gap):
    """Contiguous True stretches of a 1-D bool array; gaps shorter than min_gap are bridged, short stretches dropped."""
    out, start = [], None
    for i, f in enumerate(list(flags) + [False]):
        if f and start is None: start = i
        if not f and start is not None: out.append([start, i]); start = None
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] < min_gap: merged[-1][1] = r[1]
        else: merged.append(r)
    return [(a, b) for a, b in merged if b - a >= min_len]

def find_cells(im: Image.Image, thresh: float, row_sizes=ROWS, drops=()):
    a = np.asarray(im.convert("RGB"), np.int32)
    h, w, _ = a.shape
    key = np.median(np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3), a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)]), axis=0)
    mask = np.sqrt(((a - key) ** 2).sum(axis=2)) > thresh
    bands = runs(mask.sum(axis=1) > w * 0.01, h // 50, h // 200)
    if len(bands) != len(row_sizes): raise SystemExit(f"Found {len(bands)} rows of tiles, expected {len(row_sizes)}. Is the background one flat colour, and are the rows clearly separated?")
    rows = []
    for r, ((y0, y1), n) in enumerate(zip(bands, row_sizes), 1):
        cols = runs(mask[y0:y1].sum(axis=0) > (y1 - y0) * 0.02, w // 60, w // 300)
        extra = sum(1 for r2, _ in drops if r2 == r)
        if len(cols) != n + extra: raise SystemExit(f"Row {r}: found {len(cols)} tiles, expected {n}. Tiles must not touch; regenerate or retouch the image.")
        cols = [c for k, c in enumerate(cols, 1) if (r, k) not in drops]
        row = []
        for x0, x1 in cols:  # tight box of each tile
            ys = np.where(mask[y0:y1, x0:x1].sum(axis=1) > (x1 - x0) * 0.02)[0]
            row.append((x0, y0 + int(ys[0]), x1, y0 + int(ys[-1]) + 1))
        rows.append(row)
    return rows

def round_corners(im, frac):
    """Transparent corners: the AI pictures leave dark and pink bits of the key colour there."""
    w, h = im.size; k = 4
    m = Image.new("L", (w * k, h * k), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * k - 1, h * k - 1], frac * w * k, fill=255)
    im = im.convert("RGBA"); im.putalpha(m.resize((w, h), Image.LANCZOS)); return im

def cut(im, box, size, inset, corner=0.09):
    x0, y0, x1, y1 = box[:4]
    dx, dy = (x1 - x0) * inset, (y1 - y0) * inset
    return round_corners(im.crop((round(x0 + dx), round(y0 + dy), round(x1 - dx), round(y1 - dy))).resize(size, Image.LANCZOS), corner)

def upsert(path: Path, entry: dict):
    items = json.loads(path.read_text()) if path.exists() else []
    items = [e for e in items if e["id"] != entry["id"]] + [entry]
    path.write_text(json.dumps(items, indent=1) + "\n")

def import_set(args):
    root = Path(args.root); im = Image.open(args.image).convert("RGB")
    rows = find_cells(im, args.thresh, ROWS, {tuple(int(v) for v in d.split(":")) for d in args.drop})
    big = Image.new("RGBA", (9 * BIG[0], 5 * BIG[1]), (0, 0, 0, 0))
    for r in range(5):
        for c, box in enumerate(rows[r]): big.paste(cut(im, box, BIG, args.inset), (c * BIG[0], r * BIG[1]))
    small = Image.new("RGBA", (8 * SMALL, SMALL), (0, 0, 0, 0))
    for c, box in enumerate(rows[5]): small.paste(cut(im, box, (SMALL, SMALL), args.inset), (c * SMALL, 0))
    if args.graft:  # single tiles taken from another picture (e.g. a better cat from a second round)
        other = Image.open(args.graft).convert("RGB")
        orows = find_cells(other, args.thresh, ROWS, {tuple(int(v) for v in d.split(":")) for d in args.graft_drop})
        for k in args.graft_big:
            r, c = divmod(k, 9); big.paste(cut(other, orows[r][c], BIG, args.inset), (c * BIG[0], r * BIG[1]))
        for c in args.graft_small: small.paste(cut(other, orows[5][c], (SMALL, SMALL), args.inset), (c * SMALL, 0))
    aspect = np.median([(b[3] - b[1]) / (b[2] - b[0]) for r in rows[:5] for b in r])
    if abs(aspect / (BIG[1] / BIG[0]) - 1) > 0.12: print(f"warning: tiles are {aspect:.2f} high per width, the sheet uses {BIG[1] / BIG[0]:.2f}; they get stretched", file=sys.stderr)
    for d in ("public/assets/tilesets", "public/assets/small", "src/content"): (root / d).mkdir(parents=True, exist_ok=True)
    big.save(root / "public/assets/tilesets" / f"{args.name}.png", optimize=True)
    small.save(root / "public/assets/small" / f"{args.name}.png", optimize=True)
    upsert(root / "src/content/tilesets.json", {"id": args.name, "file": f"{args.name}.png", "w": BIG[0], "h": BIG[1], "imported": True})
    upsert(root / "src/content/smallsets.json", {"id": args.name, "file": f"{args.name}.png", "imported": True})
    print(f"set '{args.name}': 42 big and 8 small tiles written")

# ---- round 3 ("parts"): the AI only paints single motifs; the suits 2..9 are put together here, so the counts are always right.
# Image rows: 1) blank tile, circles 1, bamboo 1   2) motifs on the bare background: one coin, one leaf (older prompts: also two twigs, ignored)
#             3) characters (9)   4) seasons + winds (8)   5) flowers + dragons (7)   6) small tiles (9)
PARTS_ROWS = [3, 2, 9, 8, 7, 9]
# Classic arrangements: centre (x, y) as a fraction of the face, and the motif's box as a fraction of the face width / height.
CIRCLES = {
    2: ([(.5, .27), (.5, .73)], .44),
    3: ([(.24, .2), (.5, .5), (.76, .8)], .36),
    4: ([(x, y) for y in (.28, .72) for x in (.28, .72)], .4),
    5: ([(x, y) for y in (.22, .78) for x in (.26, .74)] + [(.5, .5)], .34),
    6: ([(x, y) for y in (.18, .5, .82) for x in (.29, .71)], .32),
    7: ([(.22, .13), (.5, .25), (.78, .37)] + [(x, y) for y in (.62, .86) for x in (.3, .7)], .27),
    8: ([(x, y) for y in (.13, .38, .62, .87) for x in (.29, .71)], .27),
    9: ([(x, y) for y in (.2, .5, .8) for x in (.2, .5, .8)], .29),
}
SINGLE = {  # bamboo 2..5: single leaves / stalks, (centres, box w, box h)
    2: ([(.5, .27), (.5, .73)], .4, .42),
    3: ([(.5, .27), (.3, .73), (.7, .73)], .36, .42),
    4: ([(x, y) for y in (.27, .73) for x in (.3, .7)], .36, .42),
    5: ([(x, y) for y in (.22, .78) for x in (.24, .76)] + [(.5, .5)], .3, .36),
}
TWIGS = {6: [3, 3], 7: [3, 4], 8: [4, 4], 9: [3, 3, 3]}  # bamboo 6..9: upright twigs side by side, leaves per twig
STICKS = {  # --sticks (classic bamboo): 6..9 as single sticks in rows, (centres, box w, box h)
    6: ([(x, y) for y in (.27, .73) for x in (.2, .5, .8)], .26, .42),
    7: ([(.5, .17)] + [(x, y) for y in (.5, .83) for x in (.2, .5, .8)], .24, .3),
    8: ([(x, y) for y in (.27, .73) for x in (.14, .38, .62, .86)], .2, .42),
    9: ([(x, y) for y in (.17, .5, .83) for x in (.2, .5, .8)], .24, .3),
}
FACE = (.1, .09)  # margin of the face inside the tile (x, y), so motifs keep off the border

def matte_black(rgb_im, pad=0):
    """Motif painted on black to RGBA: alpha from brightness, colour un-premultiplied (the black shone through at the edges)."""
    rgb = np.asarray(rgb_im.convert("RGB"), np.float64)
    a = np.clip((rgb.max(axis=2) - 18) / 42, 0, 1)
    fg = np.clip(rgb / np.maximum(a[..., None], 0.02), 0, 255)
    out = np.dstack([fg, a * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def fit(m, bw, bh):
    k = min(bw / m.width, bh / m.height)
    return m.resize((max(1, round(m.width * k)), max(1, round(m.height * k))), Image.LANCZOS)

def compose(blank, motif, spots, bw, bh, seed=None):
    """Paste the motif onto a copy of the blank tile, centred on each spot (fractions of the face).
    motif may be a list of variants (e.g. different mushrooms): with a seed they take turns in a shuffled order and each one is
    turned and sized a little at random (always the same for the same seed), so the tile looks less stamped."""
    t = blank.copy(); W, H = t.size
    fx, fy = W * (1 - 2 * FACE[0]), H * (1 - 2 * FACE[1])
    variants = motif if isinstance(motif, list) else [motif]
    rnd = random.Random(seed); order = rnd.sample(range(len(variants)), len(variants))
    for i, (x, y) in enumerate(spots):
        m = variants[order[i % len(order)]]
        if seed is not None:
            k = rnd.uniform(.88, 1.04)
            m = fit(m, bw * fx * k, bh * fy * k).rotate(rnd.uniform(-12, 12), expand=True, resample=Image.BICUBIC)
        else: m = fit(m, bw * fx, bh * fy)
        t.alpha_composite(m, (round(W * FACE[0] + x * fx - m.width / 2), round(H * FACE[1] + y * fy - m.height / 2)))
    return t

def twig(leaf, k, w, h, side_leaf=None):
    """An upright twig with exactly k leaves: a thin brown stem, leaves alternating left and right, one at the tip. w in px (h is not used)."""
    S = 4; W = round(w * S)
    L = fit(leaf, W * .5, W * 2)  # the leaf as wide as half the column; the stem as long as the leaves need
    H = round(L.height * (k * .55 + .5))
    t = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    top, bot = L.height * .55, H - 2
    d.line([(W / 2, bot), (W / 2, top)], fill=(118, 86, 52, 255), width=max(2, round(W * .045)))
    Ls = fit(side_leaf, L.width, L.height) if side_leaf else L
    for i in range(k - 1):  # side leaves, from the bottom up
        y = bot - (i + .8) * (bot - top) / k; side = -1 if i % 2 == 0 else 1
        r = Ls.rotate(-side * 35, expand=True, resample=Image.BICUBIC)
        t.alpha_composite(r, (round(W / 2 + side * r.width * .32 - r.width / 2), round(y - r.height * .62)))
    tip = Ls if side_leaf else L
    t.alpha_composite(tip, (round(W / 2 - tip.width / 2), 0))  # the tip
    t = t.crop(t.getbbox())  # tight, so compose() can make the twig as large as its column allows
    return t.resize((max(1, round(t.width / S)), max(1, round(t.height / S))), Image.LANCZOS)

def suits(blank, coin, leaf, sticks=False, twig_leaf=None):
    """Tiles 2..9 of the circles and the bamboo suit: [(circles, bamboo)] for N = 2..9.
    coin and leaf may be lists of motifs that take turns from tile to tile (1a 2b 3c 4a ...); then bamboo 6-9 are rows, not twigs."""
    coins, leaves = (m if isinstance(m, list) else [m] for m in (coin, leaf))
    vary_c, vary_b = (any(isinstance(m, list) for m in ms) for ms in (coins, leaves))  # kinds with variants: take turns and jitter
    sticks = sticks or len(leaves) > 1
    out = []
    W, H = blank.size; fx, fy = W * (1 - 2 * FACE[0]), H * (1 - 2 * FACE[1])
    for n in range(2, 10):
        coin, leaf = coins[(n - 1) % len(coins)], leaves[(n - 1) % len(leaves)]
        sb = n if vary_b else None
        c = compose(blank, coin, *CIRCLES[n], CIRCLES[n][1], seed=n if vary_c else None)
        if n in SINGLE: b = compose(blank, leaf, *SINGLE[n], seed=sb)
        elif sticks: b = compose(blank, leaf, *STICKS[n], seed=sb)
        else:
            b = blank.copy(); cols = TWIGS[n]
            for i, k in enumerate(cols):
                b = compose(b, twig(leaf, k, fx / len(cols) * .95, fy * .95, twig_leaf), [((i + .5) / len(cols), .5)], 1 / len(cols), 1)
        out.append((c, b))
    return out

def shrink(blank, im, box, k, inset=0.07):
    """Only the inside of the AI tile (its own border cut away), scaled by k and centred on the blank tile; its edge fades
    softly into the blank face, so there is one border (the blank tile's), not two. k >= 1: the tile as it is."""
    x0, y0, x1, y1 = box[:4]; dx, dy = (x1 - x0) * inset, (y1 - y0) * inset
    inner = im.crop((round(x0 + dx), round(y0 + dy), round(x1 - dx), round(y1 - dy))).convert("RGBA")
    w, h = round(blank.width * k), round(blank.height * k)
    inner = inner.resize((w, h), Image.LANCZOS)
    f = max(2, round(w * .025))  # width of the fade
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([f, f, w - 1 - f, h - 1 - f], f, fill=255)
    inner.putalpha(m.filter(ImageFilter.GaussianBlur(f / 2)))
    out = blank.copy(); out.alpha_composite(inner, ((out.width - w) // 2, (out.height - h) // 2)); return out

def import_parts(args):
    root = Path(args.root); im = Image.open(args.image).convert("RGB")
    try: rows = find_cells(im, args.thresh, PARTS_ROWS)
    except SystemExit: rows = find_cells(im, args.thresh, [3, 4] + PARTS_ROWS[2:])  # older prompt with two extra twig motifs
    tile = lambda box: cut(im, box, BIG, args.inset)
    def motif(box):  # loose crop with a margin: the motif's dark outline may lie below the threshold
        x0, y0, x1, y1 = box; p = round(0.04 * max(x1 - x0, y1 - y0))
        return matte_black(im.crop((max(0, x0 - p), max(0, y0 - p), x1 + p, y1 + p)))
    blank, c1, b1 = (tile(b) for b in rows[0])
    coin, leaf = (motif(b) for b in rows[1][:2]); twig_leaf = None
    if args.motifs:  # a separate picture with better motifs in one row: coin, leaf [, leaf for the twigs]
        mi = Image.open(args.motifs).convert("RGB")
        ma = np.asarray(mi, np.int32); mask = ma.max(axis=2) > args.thresh / 2  # one row: split by columns only (thin stems would split rows)
        mrow = []
        for u0, u1 in runs(mask.sum(axis=0) > 0, mi.width // 60, mi.width // 100):
            ys = np.where(mask[:, u0:u1].any(axis=1))[0]; mrow.append((u0, int(ys[0]), u1, int(ys[-1]) + 1))
        if len(mrow) not in (2, 3, 6): raise SystemExit(f"--motifs: found {len(mrow)} motifs, expected 2, 3 or 6 in one row on black")
        def m2(box):
            a, b, c, d = box; p = round(0.04 * max(c - a, d - b))
            return matte_black(mi.crop((max(0, a - p), max(0, b - p), c + p, d + p)))
        if len(mrow) == 6: coin, leaf = [m2(b) for b in mrow[:3]], [m2(b) for b in mrow[3:]]  # three of each, taking turns
        else: coin, leaf = m2(mrow[0]), m2(mrow[1])
        if len(mrow) == 3: twig_leaf = m2(mrow[2])
        c1 = compose(blank, coin[0] if isinstance(coin, list) else coin, [(.5, .5)], .6, .55)
    if args.motif_dir:  # c<kind>_<variant>.png and b<kind>_<variant>.png: three kinds each, taking turns; variants mixed on a tile
        d = Path(args.motif_dir)
        load = lambda p: [[Image.open(f).convert("RGBA") for f in sorted(d.glob(f"{p}{k}_*.png"))] for k in range(3)]
        coin, leaf = load("c"), [v[0] for v in load("b") if v]  # bamboo: one motif per kind (variants mixed on a tile looked too busy there)
        if not all(coin) or len(leaf) < 3: raise SystemExit(f"--motif-dir: need c0..c2 and b0..b2 files in {d}")
        c1 = compose(blank, coin[0][0], [(.5, .5)], .6, .55)  # circles 1 from the same coin, so the suit matches
    big = Image.new("RGBA", (9 * BIG[0], 5 * BIG[1]), (0, 0, 0, 0))
    big.paste(c1, (0, 0)); big.paste(b1, (0, BIG[1]))
    for n, (c, b) in enumerate(suits(blank, coin, leaf, args.sticks, twig_leaf), 1):
        big.paste(c, (n * BIG[0], 0)); big.paste(b, (n * BIG[0], BIG[1]))
    for r in (2, 3, 4):  # a little smaller on the blank tile, so more of the border shows; the four flowers smaller still and cut less, their paintings reach the edge
        for c, box in enumerate(rows[r]): big.paste(shrink(blank, im, box, *((args.shrink - .05, .055) if r == 4 and c < 4 else (args.shrink,))) if args.shrink < 1 else tile(box), (c * BIG[0], r * BIG[1]))
    small = Image.new("RGBA", (9 * SMALL, SMALL), (0, 0, 0, 0))
    order = [0, 1, 2, 3, 4, 5, 6, 8, 7]  # the image has the joker last; the sheet keeps it in cell 7 (as in 8-cell sets) and the new eighth picture in cell 8
    for c, box in enumerate(rows[5]): small.paste(cut(im, box, (SMALL, SMALL), args.inset), (order[c] * SMALL, 0))
    for d in ("public/assets/tilesets", "public/assets/small", "src/content"): (root / d).mkdir(parents=True, exist_ok=True)
    big.save(root / "public/assets/tilesets" / f"{args.name}.png", optimize=True)
    small.save(root / "public/assets/small" / f"{args.name}.png", optimize=True)
    upsert(root / "src/content/tilesets.json", {"id": args.name, "file": f"{args.name}.png", "w": BIG[0], "h": BIG[1], "imported": True})
    upsert(root / "src/content/smallsets.json", {"id": args.name, "file": f"{args.name}.png", "cells": 9, "imported": True})
    print(f"set '{args.name}': 42 big tiles (circles and bamboo 2-9 put together) and 9 small tiles written")

# self-check: every arrangement has exactly N motifs
assert all(len(CIRCLES[n][0]) == n for n in CIRCLES) and all(len(SINGLE[n][0]) == n for n in SINGLE) and all(sum(TWIGS[n]) == n for n in TWIGS) and all(len(STICKS[n][0]) == n for n in STICKS)

def import_small(args):
    """Only a small set: 8 square tiles (7 pictures + joker), in rows such as 4,4 or 8."""
    root = Path(args.root); im = Image.open(args.image).convert("RGB")
    sizes = [int(n) for n in args.rows.split(",")]
    n = sum(sizes); assert n in (8, 9), "--rows must add up to 8 or 9 tiles"
    tiles = [b for row in find_cells(im, args.thresh, sizes) for b in row]
    order = [0, 1, 2, 3, 4, 5, 6, 8, 7] if n == 9 else list(range(8))  # 9 tiles: the joker comes last in the image, cell 7 in the sheet
    small = Image.new("RGBA", (n * SMALL, SMALL), (0, 0, 0, 0))
    for c, box in enumerate(tiles): small.paste(cut(im, box, (SMALL, SMALL), args.inset), (order[c] * SMALL, 0))
    for d in ("public/assets/small", "src/content"): (root / d).mkdir(parents=True, exist_ok=True)
    small.save(root / "public/assets/small" / f"{args.name}.png", optimize=True)
    upsert(root / "src/content/smallsets.json", {"id": args.name, "file": f"{args.name}.png", **({"cells": 9} if n == 9 else {}), "imported": True})
    print(f"small set '{args.name}': {n} tiles written")

# ---- cat sprite sheets: 8 columns x 4 rows, one row per animation (names and frame counts: docs/CAT_SPRITES.md)
SPRITE_SHEETS = {
    "sheet1": [("walk", 8, True), ("run", 8, True), ("jump", 8, False), ("stretch", 6, False)],
    "sheet2": [("sit_down", 6, False), ("sit_tail", 8, True), ("groom_paw", 8, True), ("groom_face", 8, True)],
    "sheet3": [("lie_down", 6, False), ("sleep", 4, True), ("blink", 4, False), ("yawn", 6, False)],
    "sheet4": [("wash_paw", 8, True), ("wash_face", 8, True), ("lick_flank", 8, True), ("wash_leg", 8, True)],
    "sheet5": [("ball_bat", 8, False), ("ball_chase", 8, True), ("ball_pounce", 8, False), ("ball", 8, True)],
}
# rows where things move relative to the cat (air, ball): all frames of the row shift together, never one by one
KEEP_RELATIVE = {"jump", "ball_bat", "ball_chase", "ball_pounce", "ball"}
KEY = np.array([255.0, 0.0, 255.0])

def matte(rgb):
    """Magenta background to alpha; edge pixels lose their magenta tint (despill)."""
    d = np.sqrt(((rgb - KEY) ** 2).sum(axis=2))
    a = np.clip((d - 90) / 110, 0, 1)
    fg = np.where(a[..., None] > 0.02, (rgb - (1 - a[..., None]) * KEY) / np.maximum(a[..., None], 0.02), rgb)
    spill = np.maximum(0, np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1]) * (a < 0.98)  # only where the background shines through
    fg[..., 0] -= spill * 0.9; fg[..., 2] -= spill * 0.9
    return np.dstack([np.clip(fg, 0, 255), a * 255]).astype(np.uint8)

def import_sprites(args):
    root = Path(args.root); rows = SPRITE_SHEETS[args.sheet]
    rgb = np.asarray(Image.open(args.image).convert("RGB"), np.float32)
    H, W, _ = rgb.shape; cw, ch = W / 8, H / len(rows)
    placed = []  # per row: list of (rgba crop, dx, dy) relative to the anchor (cat centre, ground line)
    for r, (name, n, _) in enumerate(rows):
        frames = []
        for c in range(n):
            crop = matte(rgb[round(r * ch):round((r + 1) * ch), round(c * cw):round((c + 1) * cw)])
            m = crop[..., 3] > 128
            if not m.any(): raise SystemExit(f"{name}: frame {c + 1} is empty; the sheet does not match the plan in docs/CAT_SPRITES.md")
            ys, xs = np.where(m)
            frames.append((crop, xs.mean(), ys.max() + 1))
        cxs, bottoms = [f[1] for f in frames], [f[2] for f in frames]
        out = []
        for crop, cx, bottom in frames:
            if name in KEEP_RELATIVE: cx, bottom = float(np.median(cxs)), float(np.median(bottoms))
            out.append((crop, -cx, -bottom))
        placed.append(out)
    pad = 4
    ext = [(dx, dy, dx + c.shape[1], dy + c.shape[0]) for row in placed for c, dx, dy in row]
    half = int(max(max(-e[0], e[2]) for e in ext)) + pad
    top = int(max(-e[1] for e in ext)) + pad
    below = int(max(0, max(e[3] for e in ext))) + pad
    cell_w, cell_h = 2 * half, top + below
    atlas = Image.new("RGBA", (8 * cell_w, len(rows) * cell_h), (0, 0, 0, 0))
    for r, row in enumerate(placed):
        for c, (crop, dx, dy) in enumerate(row):
            atlas.alpha_composite(Image.fromarray(crop, "RGBA"), (c * cell_w + half + round(dx), r * cell_h + top + round(dy)))
    (root / "public/assets/cat").mkdir(parents=True, exist_ok=True); (root / "src/content").mkdir(parents=True, exist_ok=True)
    atlas.save(root / "public/assets/cat" / f"{args.sheet}.png", optimize=True)
    path = root / "src/content/cat.json"
    data = json.loads(path.read_text()) if path.exists() else {"sheets": {}, "anims": {}}
    data["sheets"][args.sheet] = {"file": f"{args.sheet}.png", "w": cell_w, "h": cell_h, "ground": top}  # ground: y of the paws inside a cell
    for r, (name, n, loop) in enumerate(rows): data["anims"][name] = {"sheet": args.sheet, "row": r, "frames": n, "loop": loop}
    path.write_text(json.dumps(data, indent=1) + "\n")
    print(f"{args.sheet}: {len(rows)} animations, cell {cell_w} x {cell_h}")

def import_start(args):
    root = Path(args.root); (root / "public/assets/start").mkdir(parents=True, exist_ok=True)
    im = Image.open(args.image).convert("RGB")
    if im.width > 1920: im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    im.save(root / "public/assets/start/start.jpg", quality=86, optimize=True)
    print(f"start picture: {im.width} x {im.height}")

def import_background(args):
    root = Path(args.root)
    (root / "public/assets/backgrounds").mkdir(parents=True, exist_ok=True); (root / "src/content").mkdir(parents=True, exist_ok=True)
    for f in args.image:
        im = Image.open(f).convert("RGB")
        if im.width > 1920: im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
        name = Path(f).stem
        im.save(root / "public/assets/backgrounds" / f"{name}.jpg", quality=82, optimize=True)
        upsert(root / "src/content/backgrounds.json", {"id": name, "file": f"{name}.jpg", "imported": True})
        print(f"background '{name}': {im.width} x {im.height}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", default=str(Path(__file__).resolve().parent.parent), help="project root (default: this project)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("set"); s.add_argument("image"); s.add_argument("name")
    s.add_argument("--inset", type=float, default=0.04, help="cut this fraction off every tile edge (removes rounded corners and fringes)")
    s.add_argument("--thresh", type=float, default=70, help="colour distance from the background that counts as tile")
    s.add_argument("--graft", metavar="IMAGE", help="take single tiles from this other picture")
    s.add_argument("--graft-big", type=int, action="append", default=[], metavar="KIND", help="big tile (cell index) to take from --graft; repeatable")
    s.add_argument("--graft-small", type=int, action="append", default=[], metavar="N", help="small tile (0-7) to take from --graft; repeatable")
    s.add_argument("--graft-drop", action="append", default=[], metavar="ROW:COL", help="like --drop, for the --graft picture")
    s.add_argument("--drop", action="append", default=[], metavar="ROW:COL", help="ignore an extra tile the AI added (1-based), e.g. 4:3; repeatable")
    s.set_defaults(fn=import_set)
    pp = sub.add_parser("parts"); pp.add_argument("image"); pp.add_argument("name")
    pp.add_argument("--inset", type=float, default=0.04); pp.add_argument("--thresh", type=float, default=70)
    pp.add_argument("--motifs", metavar="IMAGE", help="take the coin and the leaf (and a third: the leaf for the twigs) from this picture: one row on black; or 6 motifs: 3 coins and 3 leaves taking turns")
    pp.add_argument("--motif-dir", metavar="DIR", help="motifs as files c<kind>_<variant>.png / b<kind>_<variant>.png (scripts/extract_motifs.py)")
    pp.add_argument("--shrink", type=float, default=0.9, help="rows 3 to 5 at this size on the blank tile, so more border shows")
    pp.add_argument("--sticks", action="store_true", help="bamboo 6-9 as rows of single sticks (classic) instead of twigs")
    pp.set_defaults(fn=import_parts)
    m = sub.add_parser("small"); m.add_argument("image"); m.add_argument("name")
    m.add_argument("--rows", default="4,4", help="tiles per row in the image, e.g. 4,4 or 8")
    m.add_argument("--inset", type=float, default=0.04); m.add_argument("--thresh", type=float, default=70)
    m.set_defaults(fn=import_small)
    p = sub.add_parser("sprites"); p.add_argument("sheet", choices=SPRITE_SHEETS); p.add_argument("image"); p.set_defaults(fn=import_sprites)
    st = sub.add_parser("start"); st.add_argument("image"); st.set_defaults(fn=import_start)
    b = sub.add_parser("background"); b.add_argument("image", nargs="+"); b.set_defaults(fn=import_background)
    a = ap.parse_args(); a.fn(a)
