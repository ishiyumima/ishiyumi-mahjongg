#!/usr/bin/env python3
"""Generate all images (tile sheets, small sheet, backgrounds) procedurally; no external sources.

usage: scripts/generate_assets.py
Needs Pillow + numpy and a Noto CJK font. Writes public/assets/{tilesets,backgrounds,small}
and src/content/{tilesets,backgrounds}.json. Deterministic (fixed seeds).
"""
import json, math, random, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/assets"
SERIF = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
S = 2  # supersampling for tiles

def font(size): return ImageFont.truetype(SERIF, int(size))

# ---------------------------------------------------------------- tile sheets
# face top, face bottom, rim, ink (dots/chars), accent (red), green
STYLES = {
    "Ivory":    dict(top=(250, 245, 228), bot=(228, 218, 190), rim=(150, 135, 95), ink=(30, 70, 110), red=(190, 40, 40), green=(30, 110, 70)),
}

def round_alpha(im, r):
    """Make everything outside a rounded rectangle (radius r) transparent, with smooth edges."""
    w, h = im.size; k = 4
    m = Image.new("L", (w * k, h * k), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * k - 1, h * k - 1], r * k, fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    im = im.convert("RGBA"); im.putalpha(ImageChops.multiply(im.getchannel("A"), m)); return im

def face(w, h, st):
    im = Image.new("RGB", (w, h))
    px = np.zeros((h, w, 3), np.float32)
    t = np.linspace(0, 1, h)[:, None, None]
    px[:] = np.array(st["top"]) * (1 - t) + np.array(st["bot"]) * t
    im = Image.fromarray(px.astype(np.uint8))
    d = ImageDraw.Draw(im)
    r = 6 * S
    d.rounded_rectangle([0, 0, w - 1, h - 1], r, outline=st["rim"], width=2 * S)
    d.rounded_rectangle([3 * S, 3 * S, w - 1 - 3 * S, h - 1 - 3 * S], r - 2 * S, outline=tuple(int(c * 0.9 + 12) for c in st["bot"]), width=S)
    return im, d

def text(d, w, h, s, size, fill, dy=0):
    d.text((w / 2, h / 2 + dy), s, font=font(size), fill=fill, anchor="mm")

def dot(d, cx, cy, r, c1, c2):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c1)
    d.ellipse([cx - r * .72, cy - r * .72, cx + r * .72, cy + r * .72], fill=(255, 255, 255))
    d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], fill=c2)
    d.ellipse([cx - r * .2, cy - r * .2, cx + r * .2, cy + r * .2], fill=(255, 255, 255))

# dot positions as fractions of the face for 1..9
DOTS = {
    1: [(.5, .5)], 2: [(.5, .3), (.5, .7)], 3: [(.3, .25), (.5, .5), (.7, .75)],
    4: [(.3, .3), (.7, .3), (.3, .7), (.7, .7)], 5: [(.3, .3), (.7, .3), (.5, .5), (.3, .7), (.7, .7)],
    6: [(.3, .25), (.7, .25), (.3, .5), (.7, .5), (.3, .75), (.7, .75)],
    7: [(.25, .2), (.5, .3), (.75, .4), (.3, .62), (.7, .62), (.3, .82), (.7, .82)],
    8: [(.3, .2), (.7, .2), (.3, .4), (.7, .4), (.3, .6), (.7, .6), (.3, .8), (.7, .8)],
    9: [(.25, .22), (.5, .22), (.75, .22), (.25, .5), (.5, .5), (.75, .5), (.25, .78), (.5, .78), (.75, .78)],
}
STICKS = {  # (col, row) in a 3 x 3 grid unless listed otherwise; fractions
    2: [(.5, .3), (.5, .7)], 3: [(.5, .27), (.3, .7), (.7, .7)], 4: [(.3, .3), (.7, .3), (.3, .7), (.7, .7)],
    5: [(.3, .3), (.7, .3), (.5, .5), (.3, .7), (.7, .7)], 6: [(.25, .3), (.5, .3), (.75, .3), (.25, .7), (.5, .7), (.75, .7)],
    7: [(.5, .22), (.25, .5), (.5, .5), (.75, .5), (.25, .78), (.5, .78), (.75, .78)],
    8: [(.3, .25), (.5, .25), (.7, .25), (.3, .75), (.5, .75), (.7, .75), (.2, .5), (.8, .5)],
    9: [(.25, .25), (.5, .25), (.75, .25), (.25, .5), (.5, .5), (.75, .5), (.25, .75), (.5, .75), (.75, .75)],
}

def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c)

def stick(d, cx, cy, sw, sh, color):
    """A bamboo cane: one long body with a light stripe and a dark edge, and two slightly thicker joints."""
    x0, x1, y0, y1 = cx - sw / 2, cx + sw / 2, cy - sh / 2, cy + sh / 2
    d.rounded_rectangle([x0, y0, x1, y1], sw * .28, fill=color)
    d.rounded_rectangle([x1 - sw * .3, y0 + sw * .1, x1 - sw * .05, y1 - sw * .1], sw * .12, fill=shade(color, .7))
    d.rounded_rectangle([x0 + sw * .14, y0 + sw * .12, x0 + sw * .34, y1 - sw * .12], sw * .1, fill=shade(color, 1.45))
    for i in (1, 2):
        y = y0 + i * sh / 3; hw = sw * .08
        d.rounded_rectangle([x0 - hw, y - sh * .028, x1 + hw, y + sh * .028], sw * .1, fill=shade(color, .82))  # joint
        d.line([x0 - hw, y, x1 + hw, y], fill=shade(color, .5), width=max(1, int(sw * .09)))

CHAR_NUM = "一二三四五六七八九"
SEASONS = "冬春夏秋"; WINDS = "北南東西"; FLOWERS = "竹梅菊蘭"


def bird(d, w, h, st):
    """The one of bamboo: a small songbird perched on a bamboo stalk."""
    teal, dark, light = (38, 122, 112), (22, 86, 86), (132, 198, 168)
    # perch: a bamboo stalk with two nodes
    d.rounded_rectangle([.14 * w, .72 * h, .86 * w, .80 * h], .04 * h, fill=(70, 150, 78))
    d.rounded_rectangle([.14 * w, .72 * h, .86 * w, .745 * h], .02 * h, fill=(120, 190, 110))
    for x in (.34, .62): d.line([x * w, .72 * h, x * w, .80 * h], fill=(30, 100, 50), width=2 * S)
    # tail: three feathers fanning up and back
    bx, by = .38 * w, .56 * h
    for (ex, ey, col) in ((.08, .34, st["red"]), (.05, .47, (40, 130, 80)), (.10, .60, teal)):
        dx, dy = ex * w - bx, ey * h - by; ln = (dx * dx + dy * dy) ** .5; nx, ny = -dy / ln * .05 * w, dx / ln * .05 * w
        d.polygon([(bx, by), (bx + dx * .45 + nx, by + dy * .45 + ny), (ex * w, ey * h), (bx + dx * .45 - nx, by + dy * .45 - ny)], fill=col)
    # legs
    for x in (.47, .55): d.line([x * w, .63 * h, x * w, .73 * h], fill=(200, 110, 60), width=int(.018 * w))
    # body, breast, wing
    d.ellipse([.30 * w, .38 * h, .72 * w, .68 * h], fill=teal)
    d.ellipse([.46 * w, .46 * h, .72 * w, .68 * h], fill=light)
    d.pieslice([.28 * w, .40 * h, .58 * w, .66 * h], 150, 350, fill=dark)
    for k in range(3): d.line([(.36 + .05 * k) * w, .52 * h, (.28 + .05 * k) * w, .60 * h], fill=teal, width=2 * S)
    # head with crest, beak, eye
    d.ellipse([.58 * w, .26 * h, .80 * w, .48 * h], fill=teal)
    for dx in (-.03, 0, .03): d.line([(.68 + dx) * w, .27 * h, (.66 + dx * 2) * w, .20 * h], fill=st["red"], width=int(.025 * w))
    d.polygon([(.78 * w, .33 * h), (.90 * w, .37 * h), (.78 * w, .41 * h)], fill=(226, 120, 50))
    d.ellipse([.68 * w, .32 * h, .73 * w, .37 * h], fill=(255, 255, 255)); d.ellipse([.695 * w, .335 * h, .72 * w, .36 * h], fill=(20, 20, 30))

def white_dragon(d, w, h, st):
    """The white dragon: a double frame with corner buds and the character 白."""
    ink, soft = st["ink"], tuple(int(c * .55 + 255 * .45) for c in st["ink"])
    d.rounded_rectangle([.14 * w, .12 * h, .86 * w, .88 * h], 8 * S, outline=ink, width=int(3.5 * S))
    d.rounded_rectangle([.21 * w, .18 * h, .79 * w, .82 * h], 5 * S, outline=soft, width=int(1.6 * S))
    for x, y in ((.21, .18), (.79, .18), (.21, .82), (.79, .82)):  # corner buds
        d.ellipse([x * w - .035 * w, y * h - .03 * h, x * w + .035 * w, y * h + .03 * h], fill=ink)
    text(d, w, h, "白", w * .46, ink)

def draw_cell(k, w, h, st):
    im = _draw_cell(k, w, h, st)
    return round_alpha(im, 6 * S) if im else None

def _draw_cell(k, w, h, st):
    im, d = face(w, h, st)
    ink, red, green = st["ink"], st["red"], st["green"]
    if k < 9:
        n = k + 1
        r = (min(w, h) * (.34 if n == 1 else .13 if n > 4 else .16))
        for i, (x, y) in enumerate(DOTS[n]):
            c2 = red if (n == 1 or (n > 4 and i == (n - 1) // 2)) else green if n % 2 else ink
            dot(d, x * w, y * h, r, ink if c2 is not ink else green, c2)
    elif k < 18:
        n = k - 8
        if n == 1: bird(d, w, h, st)
        else:
            for i, (x, y) in enumerate(STICKS[n]):
                stick(d, x * w, y * h, w * (.13 if n <= 6 else .11), h * (.30 if n <= 6 else .26 if n == 7 else .23), red if (n == 5 and i == 2) or (n > 5 and i % 3 == 1) else green)
    elif k < 27:
        text(d, w, h, CHAR_NUM[k - 18], w * .5, ink, -h * .16)
        text(d, w, h, "萬", w * .46, red, h * .2)
    elif k < 31: text(d, w, h, SEASONS[k - 27], w * .62, ink)
    elif k < 35: text(d, w, h, WINDS[k - 31], w * .62, green if k % 2 else ink)
    elif k == 35: return None
    elif k < 40: text(d, w, h, FLOWERS[k - 36], w * .62, red if k % 2 else green)
    elif k == 40: text(d, w, h, "發", w * .62, green)
    elif k == 41: white_dragon(d, w, h, st)
    elif k == 42: text(d, w, h, "中", w * .66, red)
    else: return None
    return im

def tilesheet(name, st, w=64, h=80):
    sheet = Image.new("RGBA", (9 * w, 5 * h), (0, 0, 0, 0))
    for k in range(45):
        c = draw_cell(k, w * S, h * S, st)
        if c: sheet.paste(c.resize((w, h), Image.LANCZOS), (k % 9 * w, k // 9 * h))
    sheet.save(OUT / "tilesets" / f"{name}.png", optimize=True)
    return {"id": name, "file": f"{name}.png", "w": w, "h": h}

# ---------------------------------------------------------------- backgrounds
W, H = 1024, 768


def ramp(t, stops):
    """Map t (H, W in 0..1) through colour stops [(pos, (r,g,b)), ...]."""
    pos = [p for p, _ in stops]; out = np.zeros(t.shape + (3,), np.float32)
    for ch in range(3): out[..., ch] = np.interp(t, pos, [c[ch] for _, c in stops])
    return out

def vgrad(top, bot):
    t = np.linspace(0, 1, H)[:, None] * np.ones((1, W)); return ramp(t, [(0, top), (1, bot)])

def finish(a, vignette=.35):
    y, x = np.mgrid[0:H, 0:W]; d = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
    a = a * (1 - vignette * np.clip(d - .4, 0, 1)[..., None])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def bg_mountains(sky, layers, seed):
    a = vgrad(*sky); im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im)
    r = random.Random(seed)
    for i, col in enumerate(layers):
        base = H * (.45 + .13 * i); ph = [r.uniform(0, 6) for _ in range(3)]
        pts = [(x, base - 90 * (math.sin(x / 170 + ph[0]) + .5 * math.sin(x / 71 + ph[1]) + .25 * math.sin(x / 33 + ph[2])) * (1 - .12 * i)) for x in range(0, W + 8, 8)]
        d.polygon(pts + [(W, H), (0, H)], fill=col)
    return finish(np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)), np.float32))

def bg_waves(bg, line):
    """seigaiha: rows of overlapping concentric arcs."""
    im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im); R = 44
    for row in range(H // (R // 2) + 3):
        for col in range(W // (2 * R) + 2):
            cx = col * 2 * R + (R if row % 2 else 0); cy = row * R // 2
            for rr in range(R, 6, -9):
                d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=bg if rr % 18 else tuple(min(255, int(c * 1.25 + 8)) for c in bg), outline=line, width=2)
    return finish(np.asarray(im, np.float32), .45)



def bg_petals(seed):
    r = random.Random(seed); a = vgrad((252, 232, 236), (226, 170, 190))
    im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im)
    for _ in range(160):
        x, y, s = r.randrange(W), r.randrange(H), r.randint(6, 16); c = r.choice([(255, 250, 252), (250, 205, 218), (240, 170, 195)])
        ang = r.uniform(0, math.pi); dx, dy = math.cos(ang) * s, math.sin(ang) * s
        d.ellipse([x - s, y - s / 2, x + s, y + s / 2], fill=c) if r.random() < .5 else d.polygon([(x - dx, y - dy), (x + dy / 2, y - dx / 2), (x + dx, y + dy), (x - dy / 2, y + dx / 2)], fill=c)
    return finish(np.asarray(im.filter(ImageFilter.GaussianBlur(1)), np.float32), .25)




def bg_lanterns(seed):
    r = random.Random(seed); a = vgrad((18, 14, 34), (60, 24, 40))
    glow = Image.new("RGB", (W, H), (0, 0, 0)); d = ImageDraw.Draw(glow)
    for _ in range(26):
        x, y, s = r.randrange(W), r.randrange(H), r.randint(18, 70); c = r.choice([(255, 150, 60), (255, 90, 70), (255, 200, 110)])
        d.ellipse([x - s, y - s, x + s, y + s], fill=tuple(int(v * r.uniform(.4, .8)) for v in c))
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    return finish(np.clip(a + np.asarray(glow, np.float32), 0, 255), .35)



BACKGROUNDS = {
    "Mountains": lambda: bg_mountains(((250, 214, 160), (252, 238, 210)), [(190, 150, 130), (140, 110, 120), (90, 75, 100), (50, 45, 70)], 3),
    "Blue Mountains": lambda: bg_mountains(((150, 190, 225), (225, 238, 248)), [(150, 180, 205), (110, 145, 180), (70, 105, 145), (35, 60, 100)], 4),
    "Waves": lambda: bg_waves((35, 62, 100), (225, 190, 120)),
    "Petals": lambda: bg_petals(7),
    "Lanterns": lambda: bg_lanterns(10),
}

# ---------------------------------------------------------------- small sheet (7 pictures + joker)
def small_sheet(name="Nature", c=64):
    S2 = 4; sz = c * S2; sheet = Image.new("RGBA", (8 * c, c), (0, 0, 0, 0))
    cols = [(224, 80, 70), (240, 170, 50), (80, 170, 110), (60, 130, 200), (150, 90, 190), (230, 120, 160), (90, 90, 100), (250, 240, 215)]
    for i in range(8):
        t = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(t); light = (255, 255, 255); m = sz / 2
        d.rounded_rectangle([0, 0, sz - 1, sz - 1], 10 * S2, fill=cols[i])
        if i == 0: d.ellipse([m - 80, m - 80, m + 80, m + 80], fill=(255, 240, 150))  # sun
        elif i == 1: d.ellipse([m - 80, m - 80, m + 80, m + 80], fill=light); d.ellipse([m - 40, m - 95, m + 120, m + 65], fill=cols[1])  # moon
        elif i == 2:  # leaf
            d.ellipse([m - 90, m - 45, m + 90, m + 45], fill=(210, 250, 200)); d.line([m - 90, m + 20, m + 90, m - 20], fill=cols[2], width=10)
        elif i == 3:  # wave
            for k in range(3): d.arc([m - 100 + k * 30, m - 60 + k * 36, m + 20 + k * 30, m + 60 + k * 36], 200, 340, fill=light, width=12)
        elif i == 4: d.polygon([(m - 100, m + 80), (m - 20, m - 70), (m + 20, m), (m + 50, m - 30), (m + 100, m + 80)], fill=light)  # mountain
        elif i == 5:  # blossom
            for k in range(5):
                a = k * 2 * math.pi / 5; d.ellipse([m + 45 * math.cos(a) - 32, m + 45 * math.sin(a) - 32, m + 45 * math.cos(a) + 32, m + 45 * math.sin(a) + 32], fill=light)
            d.ellipse([m - 16, m - 16, m + 16, m + 16], fill=(240, 190, 60))
        elif i == 6: d.polygon([(m + 85 * math.cos(a * math.pi / 5 - math.pi / 2) * (1 if a % 2 == 0 else .42), m + 85 * math.sin(a * math.pi / 5 - math.pi / 2) * (1 if a % 2 == 0 else .42)) for a in range(10)], fill=(255, 215, 90))  # star
        else: d.text((m, m), "?", font=font(170), fill=(120, 40, 40), anchor="mm")  # joker
        d.rounded_rectangle([0, 0, sz - 1, sz - 1], 10 * S2, outline=tuple(int(v * .6) for v in cols[i]), width=3 * S2)  # last, so no shape paints over the border
        sheet.paste(round_alpha(t, 10 * S2).resize((c, c), Image.LANCZOS), (i * c, 0))
    sheet.save(OUT / "small" / f"{name}.png", optimize=True)
    return {"id": name, "file": f"{name}.png"}

def gems_sheet(name="Gems", c=64):
    """Seven cut gems on dark slate (round, square, diamond, triangle, hexagon, drop, star) and the joker."""
    S2 = 4; sz = c * S2; sheet = Image.new("RGBA", (8 * c, c), (0, 0, 0, 0))
    cols = [(230, 60, 70), (70, 140, 235), (60, 200, 120), (245, 190, 40), (170, 90, 230), (240, 120, 40), (60, 210, 220)]
    m = sz / 2; r = sz * .34
    def poly(n, rot=0, k=1.0, dy=0): return [(m + r * k * math.cos(rot + i * 2 * math.pi / n), m + dy + r * k * math.sin(rot + i * 2 * math.pi / n)) for i in range(n)]
    shapes = [None, None, poly(4, math.pi / 2), poly(3, -math.pi / 2, 1.15, r * .29), poly(6), None,
              [(m + r * 1.1 * (1 if i % 2 == 0 else .45) * math.cos(i * math.pi / 5 - math.pi / 2), m + r * 1.1 * (1 if i % 2 == 0 else .45) * math.sin(i * math.pi / 5 - math.pi / 2)) for i in range(10)]]
    for i in range(8):
        t = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
        d.rounded_rectangle([0, 0, sz - 1, sz - 1], 10 * S2, fill=(38, 42, 54))
        d.rounded_rectangle([0, 0, sz - 1, sz - 1], 10 * S2, outline=(95, 104, 128), width=3 * S2)
        if i == 7:
            d.text((m, m), "?", font=font(170), fill=(220, 205, 160), anchor="mm")
        else:
            col = cols[i]; dark = tuple(int(v * .55) for v in col); light = tuple(min(255, int(v * 1.35 + 30)) for v in col)
            def shape(fill, k=1.0):
                if i == 0: d.ellipse([m - r * k, m - r * k, m + r * k, m + r * k], fill=fill)
                elif i == 1: d.rounded_rectangle([m - r * k * .9, m - r * k * .9, m + r * k * .9, m + r * k * .9], 14 * S2, fill=fill)
                elif i == 5: d.polygon([(m, m - r * 1.15 * k), (m + r * .85 * k, m + r * .25 * k), (m, m + r * k), (m - r * .85 * k, m + r * .25 * k)], fill=fill); d.ellipse([m - r * .85 * k, m - r * .2 * k, m + r * .85 * k, m + r * .95 * k], fill=fill)
                else:
                    pts = shapes[i]; d.polygon([(m + (x - m) * k, m + (y - m) * k) for x, y in pts], fill=fill)
            shape(dark); shape(col, .84); shape(light, .45)
            d.ellipse([m - r * .5, m - r * .62, m - r * .15, m - r * .3], fill=(255, 255, 255))  # glint
        sheet.paste(round_alpha(t, 10 * S2).resize((c, c), Image.LANCZOS), (i * c, 0))
    sheet.save(OUT / "small" / f"{name}.png", optimize=True)
    return {"id": name, "file": f"{name}.png"}


# ---------------------------------------------------------------- main
def keep_imported(path, fresh):
    """Entries added by scripts/import_art.py ("imported": true) survive a regeneration."""
    old = json.loads(path.read_text()) if path.exists() else []
    return fresh + [e for e in old if e.get("imported") and e["id"] not in {f["id"] for f in fresh}]

def prune(folder, entries):
    """Remove files that no entry refers to any more (stale generated files)."""
    used = {e["file"] for e in entries}
    for f in folder.iterdir():
        if f.name not in used: f.unlink()

if __name__ == "__main__":
    for sub in ("tilesets", "backgrounds", "small"): (OUT / sub).mkdir(parents=True, exist_ok=True)
    tilesets = [tilesheet(n, s) for n, s in STYLES.items()]
    backgrounds = []
    for n, fn in BACKGROUNDS.items():
        fn().save(OUT / "backgrounds" / f"{n}.jpg", quality=84); backgrounds.append({"id": n, "file": f"{n}.jpg"})
    smallsets = [small_sheet(), gems_sheet()]
    for name, fresh, sub in (("tilesets", tilesets, "tilesets"), ("smallsets", smallsets, "small"), ("backgrounds", backgrounds, "backgrounds")):
        path = ROOT / f"src/content/{name}.json"
        entries = keep_imported(path, fresh)
        path.write_text(json.dumps(entries, indent=1) + "\n")
        prune(OUT / sub, entries)
    print(len(tilesets), "tilesets,", len(backgrounds), "backgrounds (imported ones kept)")
