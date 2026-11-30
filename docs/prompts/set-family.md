# Tile set: the family (large and small tiles in one image)

Builds a complete set (43 large + 8 small tiles) from the family icon sheet you already have.

**How:** attach TWO pictures to the Gemini message, in any order:
1. the family icon sheet (the magenta picture with the 8 portraits: `art/sets/Family_A.webp`, or `Family_B.webp`),
2. one of the finished sets as a style reference (e.g. `art/sets/ForestSpirits.webp`).

Then paste the text in the block. Save the result as `art/sets/FamilySet.png`, then:
`python3 -I scripts/import_art.py set art/sets/FamilySet.png FamilySet`
(it appears in Settings under "Tiles" and "Small tiles"). Note: the pictures you attach are uploaded to
Google; once the set is in the game and the game is published, the portraits are public too.

```
Attached are two pictures; tell them apart by what they show. Picture A is an icon sheet with 8 square
tiles: portraits of a baby, an older child, a man, a woman, a cat, and an oak tree, a small round forest
spirit and a golden dragon. Picture B is a finished Mahjong tile sheet: it is the STYLE REFERENCE.

Create ONE image: a new flat sprite sheet of Mahjong tile faces for a computer game, in exactly the look
of picture B: same cream tile faces with a thin warm border and slightly rounded corners, same
hand-painted anime-film look (soft gouache and watercolour, warm light, gentle outlines), same
black-ink and red Chinese characters, same size relations, same magenta background and the same grid
layout. Only the motifs change: everything is drawn from the family and the world of picture A. Keep the
people, the cat, the oak, the spirit and the dragon recognisable and drawn exactly like in picture A. No
existing film characters, no logos, no watermark, no text except the Chinese characters named below.

Canvas: landscape, aspect ratio 5:4 (or the closest), as high resolution as possible. Background: ONE
flat, pure magenta (#FF00FF), nothing else on it: no gradient, no shadow, no texture, no frame, no
labels or captions. Every tile is a front view, perfectly flat (no perspective, no 3D edge, no drop
shadow). All tiles are exactly aligned in straight rows and columns with clear magenta gaps between them
(at least 5% of a tile width); tiles never touch or overlap. All big tiles have the same size, portrait 4:5.

Rows, top to bottom (big tiles, left to right):
Row 1 (9 tiles): the "circles" suit, 1 to 9: tile N shows N round golden acorns in a clear arrangement;
  tile 1 has one large acorn.
Row 2 (9 tiles): the "bamboo" suit, 1 to 9: tile N shows N green oak leaves on slender twigs; tile 1
  shows one small oak sapling.
Row 3 (9 tiles): the "characters" suit: the Chinese numerals 一 二 三 四 五 六 七 八 九 in black ink, each
  above the red character 萬, with a soft round halo in the family's colours behind.
Row 4 (8 tiles): the four seasons as the characters 冬 春 夏 秋 (winter, spring, summer, autumn), each
  with the oak tree in that season painted in the upper part (bare and snowy, fresh blossom green, lush
  green, red and gold); then the four winds as 北 南 東 西 (north, south, east, west), each with a
  portrait in the upper part: the man for 北, the woman for 南, the baby for 東, the older child for 西.
Row 5 (7 tiles): the four flowers 竹 梅 菊 蘭 (bamboo, plum blossom, chrysanthemum, orchid), each with
  its flower painted; then three dragons: a green 發 with the round forest spirit, a white tile with only
  a thin frame and the cat's head in it, and a red 中 with the golden dragon.
Row 6 (8 SMALL tiles, square, all the same size, about 60% of the width of a big tile, left-aligned
  like the rows above): exactly the 8 portraits of picture A, same pictures and same order: baby, older
  child, man, woman, cat, oak tree, forest spirit, and as the eighth the golden dragon (the joker).

Rules: tiles in the same row must look clearly different from each other even when tiny. The same kind
of tile must be one single picture (no variants). No text other than the characters listed. Exactly 51
tiles: 43 big, 8 small.
```
