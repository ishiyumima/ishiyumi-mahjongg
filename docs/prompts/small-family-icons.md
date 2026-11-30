# Small tile set: the family (baby, child, man, woman, cat) plus Ghibli-style extras

For the small square tiles (Yumi, Mure, Suberi, Irekae, Ochimono). Eight tiles: five family members,
an oak tree, a forest spirit and a dragon as the joker (Suberi: the joker counts as any tile).

**How:** attach the reference pictures to the Gemini message in ANY order (the prompt tells Gemini to tell
them apart by what they show), then paste the text in the block. Save the result as `art/sets/Family.png`, then:
`python3 -I scripts/import_art.py small art/sets/Family.png Family`
(it appears in Settings under "Small tiles"). The reference pictures stay in `art/` (not committed).
Note: the pictures you attach are uploaded to Google; once the set is in the game and the game is
published, the icons are public too.

```
Attached are reference pictures of a family: a baby, an older child, a man, a woman and a cat, in no
particular order. Tell them apart by what they show. Create ONE image: an icon sheet of 8 square game
tiles for a computer game. Draw the characters as simple, friendly, hand-painted anime-film characters in
the spirit of Japanese Studio-Ghibli-style animation (soft gouache and watercolour, warm light, gentle
outlines). Original drawing style only; no existing film characters, no logos, no watermark, no text.

The family must stay recognisable from the reference pictures: keep each one's hair colour and style,
glasses, beard, skin tone, typical clothes, and for the cat its fur colours and pattern. Simplify into
stylised cartoon portraits: large readable shapes, bold clean outlines, big expressive eyes, NOT
photorealistic. You may adapt the colours of the pictures slightly to fit the palette below, as long as
each person stays recognisable.

Style of the tiles (they sit next to Mahjong tiles in a game with a warm Japanese look): every tile is an
ivory or cream tile face with a thin warm-brown border and slightly rounded corners, the picture painted on
the face with a soft round halo of colour behind it. Palette: warm creams, wood brown, soft gold, deep
indigo, vermilion red, moss green; avoid pink and magenta. The pictures are shown at only 40 px, so each
one must read instantly and look clearly different from the others: head and shoulders (or the whole
object) filling most of the tile, strong silhouette, different dominant colour per tile.

Layout: landscape 16:9, as high resolution as possible. Background: ONE flat pure magenta (#FF00FF),
nothing else on it (no gradient, shadow, texture, frame or caption). Exactly 8 square tiles in 2 rows of
4, perfectly aligned in straight rows and columns, all the same size, with clear magenta gaps between them
(at least 8% of a tile width); tiles never touch or overlap; flat front view, no perspective.

Tiles, row 1 left to right: 1 the baby (head and shoulders), 2 the older child, 3 the man, 4 the woman.
Row 2 left to right: 5 the cat (head), 6 a big oak tree with a round green crown and an acorn at its foot,
7 a small round, fluffy forest spirit with big eyes (an original design), 8 the joker: a friendly,
long Eastern dragon curling through a cloud, shimmering gold and teal (an original design), clearly more
special and shinier than the other tiles.
```
