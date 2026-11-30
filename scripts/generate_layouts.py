#!/usr/bin/env python3
"""Our own solitaire layouts: the standard turtle (built from its well-known description) and layouts drawn from simple
shapes. Rewrites src/content/layouts.json; nothing is read from any other game.

usage: scripts/generate_layouts.py
A layer is (W, H, keep[, dx, dy]): a W x H block of tiles, centred on the board, thinned by keep(u, v, i, j); dx, dy shift it in half tiles
(u, v: tile centre relative to the middle, in tiles; i, j: column and row). Layers stack from the bottom.
"""
import json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / "src/content/layouts.json"
ALL = lambda u, v, i, j: True

def build(layers):
    tiles = []
    for l, (w, h, keep, *off) in enumerate(layers):
        dx, dy = off or (0, 0)
        for j in range(h):
            for i in range(w):
                if keep(i - (w - 1) / 2, j - (h - 1) / 2, i, j):
                    tiles.append([l, 17 - w + 2 * i + dx, 10 - h + 2 * j + dy])
    return tiles

LAYOUTS = {
    "Pyramid": [(14, 6, ALL), (10, 4, ALL), (8, 2, ALL), (2, 2, ALL)],
    "Diamond": [(16, 9, lambda u, v, i, j: abs(u) / 8 + abs(v) / 4.5 <= 1),
                (12, 7, lambda u, v, i, j: abs(u) / 6.5 + abs(v) / 3.5 <= 1),
                (8, 5, lambda u, v, i, j: abs(u) / 4.5 + abs(v) / 2.5 <= 1)],
    "Cross": [(16, 10, lambda u, v, i, j: abs(u) <= 2 or abs(v) <= 2),
              (10, 6, lambda u, v, i, j: abs(u) <= 1 or abs(v) <= 1),
              (4, 4, ALL)],
    "Ring": [(16, 8, lambda u, v, i, j: 7.5 - abs(u) < 2 or 3.5 - abs(v) < 2),
             (14, 6, lambda u, v, i, j: 6.5 - abs(u) < 1 or 2.5 - abs(v) < 1),
             (12, 4, lambda u, v, i, j: 5.5 - abs(u) < 1 or 1.5 - abs(v) < 1)],
    "Heart": [(15, 10, lambda u, v, i, j: (lambda x, y: (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0)(u / 6, -v / 4 + .1)),
              (10, 6, lambda u, v, i, j: (lambda x, y: (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0)(u / 4.5, -v / 3.2 + .1))],
    "Twin Peaks": [(16, 8, lambda u, v, i, j: abs(u) > 1),
                   (12, 6, lambda u, v, i, j: abs(u) > 1.5 and abs(u) < 4.5),
                   (8, 2, lambda u, v, i, j: abs(u) > 1.5 and abs(u) < 3.5)],
    "Hourglass": [(16, 10, lambda u, v, i, j: abs(u) <= 1.5 + abs(v) * 1.2),
                  (8, 6, lambda u, v, i, j: abs(u) <= 1 + abs(v) * 1.3),
                  (6, 2, ALL)],
    "Gate": [(16, 8, lambda u, v, i, j: abs(u) > 3 or v < -1.5),
             (12, 6, lambda u, v, i, j: abs(u) > 3.5 or v < -1),
             (12, 2, lambda u, v, i, j: j == 0)],
    "Chessboard": [(16, 10, lambda u, v, i, j: (i + j) % 2 == 0),
                   (14, 8, lambda u, v, i, j: (i + j) % 2 == 0)],
    "Butterfly": [(16, 10, lambda u, v, i, j: abs(u) > 0.5 and abs(v) <= abs(u) * 0.6 + 0.7),
                  (10, 6, lambda u, v, i, j: abs(u) > 0.5 and abs(v) <= abs(u) * 0.5 + 0.5),
                  (6, 4, lambda u, v, i, j: abs(u) > 1 and abs(u) < 4)],
    # more shapes, inspired by the motifs of classic Mahjong solitaire boards (turtle, fish, spider, castle ...)
    "Four Bridges": [(16, 8, lambda u, v, i, j: abs(u) >= 5.5 and abs(v) >= 1.5),
                     (16, 8, lambda u, v, i, j: abs(u) >= 5.5 and abs(v) >= 1.5),
                     (10, 8, lambda u, v, i, j: abs(v) >= 1.5 and abs(u) < 4.5 and (abs(v) < 2.5 or abs(u) < 2.5)),
                     (16, 4, lambda u, v, i, j: abs(u) >= 4.5 and abs(v) < 1)],
    "Tic-Tac-Toe": [(14, 8, lambda u, v, i, j: i % 5 != 4 and j % 3 != 2),
                    (14, 8, lambda u, v, i, j: i % 5 != 4 and j % 3 != 2 and (i // 5 + j // 3) % 2 == 0),
                    (4, 2, ALL)],
    "Cloud": [(16, 8, lambda u, v, i, j: any((u - a) ** 2 / r ** 2 + (v - b) ** 2 / (r * .6) ** 2 <= 1 for a, b, r in [(-4.5, 1, 3.5), (0, -.5, 4.5), (4.5, .8, 3.5), (-1, 2.5, 4), (3, 2.5, 3.5)])),
              (10, 4, lambda u, v, i, j: any((u - a) ** 2 / r ** 2 + (v - b) ** 2 / (r * .6) ** 2 <= 1 for a, b, r in [(-1.5, 0.2, 2.4), (2, .5, 2.4)]))],
    "Spider": [(16, 10, lambda u, v, i, j: (u / 3) ** 2 + (v / 2) ** 2 <= 1 or (abs(abs(u) - 2 - abs(v) * 1.3) < 1.1 and abs(v) < 4.5 and abs(u) > 2)),
               (6, 4, lambda u, v, i, j: (u / 3) ** 2 + (v / 2) ** 2 <= 1)],
    "Fish": [(16, 8, lambda u, v, i, j: ((u + 2.5) / 5.5) ** 2 + (v / 3.6) ** 2 <= 1 or (u > 3.5 and abs(v) <= (u - 3) * .85)),
             (10, 4, lambda u, v, i, j: ((u + 1) / 5) ** 2 + (v / 2) ** 2 <= 1 and u < 3)],
    "Waves": [(16, 10, lambda u, v, i, j: abs(v - 2.2 * math.sin(u * .55)) < 1.5),
              (14, 8, lambda u, v, i, j: abs(v - 2.2 * math.sin(u * .55 + 1.2)) < 1.0)],
    "Dragon": [(16, 10, lambda u, v, i, j: abs(v - 3 * math.sin(u * .45)) < 1.6),
               (12, 8, lambda u, v, i, j: abs(v - 3 * math.sin(u * .45)) < 1.1 and abs(u) < 5.5)],
    "Castle": [(16, 8, lambda u, v, i, j: j >= 5 or i < 3 or i >= 13),
               (16, 6, lambda u, v, i, j: i < 3 or i >= 13),
               (16, 4, lambda u, v, i, j: i < 2 or i >= 14)],
    "Star": [(16, 10, lambda u, v, i, j: (abs(u) / 8) ** (2 / 3) + (abs(v) / 5) ** (2 / 3) <= 1),
             (10, 6, lambda u, v, i, j: (abs(u) / 5) ** (2 / 3) + (abs(v) / 3) ** (2 / 3) <= 1),
             (4, 2, ALL)],
    "Moon": [(14, 10, lambda u, v, i, j: (u / 7) ** 2 + (v / 5) ** 2 <= 1 and ((u - 3) / 5.5) ** 2 + (v / 4.4) ** 2 > 1),
             (8, 8, lambda u, v, i, j: (u / 4) ** 2 + (v / 4) ** 2 <= 1 and ((u - 2) / 3.5) ** 2 + (v / 3.5) ** 2 > 1)],
    "Stairs": [(8, 6, ALL, -6, 0), (8, 5, ALL, -2, 0), (8, 4, ALL, 2, 0), (8, 3, ALL, 6, 0)],
    "Arrow": [(16, 8, lambda u, v, i, j: (i < 9 and 2 <= j <= 5) or (i >= 9 and abs(v) <= (16 - i) * .9)),
              (10, 4, lambda u, v, i, j: i < 7 or abs(v) <= (10 - i) * .6)],
}

def turtle():
    """The standard 144-tile turtle: 87 tiles on the base (8 rows plus three side tiles), then 6 x 6, 4 x 4, 2 x 2 and 1."""
    rows = {0: range(2, 26, 2), 2: range(6, 22, 2), 4: range(4, 24, 2), 6: range(2, 26, 2), 8: range(2, 26, 2), 10: range(4, 24, 2), 12: range(6, 22, 2), 14: range(2, 26, 2)}
    t = [[0, x + 2, y + 2] for y, xs in rows.items() for x in xs] + [[0, 2, 9], [0, 28, 9], [0, 30, 9]]  # + 2: centred on the 34 x 20 board
    t += [[1, x + 2, y + 2] for y in range(2, 14, 2) for x in range(8, 20, 2)] + [[2, x + 2, y + 2] for y in range(4, 12, 2) for x in range(10, 18, 2)]
    t += [[3, x + 2, y + 2] for y in (6, 8) for x in (12, 14)] + [[4, 15, 9]]
    return sorted(t)

def check(name, tiles):
    n = len(tiles)
    assert n % 2 == 0 and 40 <= n <= 144, (name, n)
    for k, (l, x, y) in enumerate(tiles):
        assert 0 <= x <= 32 and 0 <= y <= 18, (name, x, y)
        for l2, x2, y2 in tiles[:k]:
            assert not (l == l2 and abs(x - x2) < 2 and abs(y - y2) < 2), (name, "overlap", x, y)
    return n

if __name__ == "__main__":
    out = [{"id": "Traditional", "title": "Traditional", "tiles": turtle()}]
    print("Traditional", check("Traditional", out[0]["tiles"]))
    for name, layers in LAYOUTS.items():
        t = build(layers)
        print(name, check(name, t))
        out.append({"id": name, "title": name, "tiles": t})
    FILE.write_text(json.dumps(out, separators=(",", ":")))
