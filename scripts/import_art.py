#!/usr/bin/env python3
"""Import AI-generated art: a tile set sheet, or background pictures.

usage:
  scripts/import_art.py set <image> <Name> [--inset 0.04] [--thresh 70] [--drop ROW:COL] [--graft IMAGE --graft-big KIND --graft-small N] [--root DIR]
  scripts/import_art.py sprites <sheet-id> <image>      (cat sprite sheets sheet1..sheet5, see docs/CAT_SPRITES.md)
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
import argparse, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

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
    print(f"set '{args.name}': 43 big and 8 small tiles written")

def import_small(args):
    """Only a small set: 8 square tiles (7 pictures + joker), in rows such as 4,4 or 8."""
    root = Path(args.root); im = Image.open(args.image).convert("RGB")
    sizes = [int(n) for n in args.rows.split(",")]
    assert sum(sizes) == 8, "--rows must add up to 8 tiles"
    tiles = [b for row in find_cells(im, args.thresh, sizes) for b in row]
    small = Image.new("RGBA", (8 * SMALL, SMALL), (0, 0, 0, 0))
    for c, box in enumerate(tiles): small.paste(cut(im, box, (SMALL, SMALL), args.inset), (c * SMALL, 0))
    for d in ("public/assets/small", "src/content"): (root / d).mkdir(parents=True, exist_ok=True)
    small.save(root / "public/assets/small" / f"{args.name}.png", optimize=True)
    upsert(root / "src/content/smallsets.json", {"id": args.name, "file": f"{args.name}.png", "imported": True})
    print(f"small set '{args.name}': 8 tiles written")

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
    m = sub.add_parser("small"); m.add_argument("image"); m.add_argument("name")
    m.add_argument("--rows", default="4,4", help="tiles per row in the image, e.g. 4,4 or 8")
    m.add_argument("--inset", type=float, default=0.04); m.add_argument("--thresh", type=float, default=70)
    m.set_defaults(fn=import_small)
    p = sub.add_parser("sprites"); p.add_argument("sheet", choices=SPRITE_SHEETS); p.add_argument("image"); p.set_defaults(fn=import_sprites)
    st = sub.add_parser("start"); st.add_argument("image"); st.set_defaults(fn=import_start)
    b = sub.add_parser("background"); b.add_argument("image", nargs="+"); b.set_defaults(fn=import_background)
    a = ap.parse_args(); a.fn(a)
