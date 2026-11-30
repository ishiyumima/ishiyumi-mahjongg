# Cat sprite sheet 2 of 3: sitting and grooming

See `docs/CAT_SPRITES.md` for the animation plan. **How:** attach the cat reference pictures (the cat's
portrait from the family icons, plus one or two photos of the whole cat from the side). Optional but recommended: also attach the first generated sheet (sheet 1) as a reference for the cat's exact drawing style and size, so all three sheets match.
Then paste the text in the block. Save the result as `art/cat/sheet2.png`.
Note: the pictures you attach are uploaded to Google.

```
Attached are one or more reference pictures of the SAME cat: a portrait, and possibly photos showing the
whole cat from the side. Tell them apart by what they show. Draw this exact cat: same fur colours and
markings, same face, same body shape and tail. If an earlier sprite sheet of this cat is attached, match its drawing, size and line weight exactly. Style: friendly, hand-painted anime-film look in the spirit
of Japanese Studio-Ghibli-style animation (soft gouache, gentle clear outlines, simple soft shading), a
little chunky and cute, NOT photorealistic. Original drawing only: no existing film characters, no logos,
no watermark, no text.

Create ONE image: an animation sprite sheet for a computer game. The cat is always seen from the SIDE and
always FACES RIGHT. Background: ONE flat, pure magenta (#FF00FF), nothing else on it: no ground line, no
shadow, no texture, no gradient, no cell borders, no labels, no numbers.

Grid: an invisible grid of 8 columns x 4 rows of identical cells. The canvas is as wide as possible
(aspect ratio 21:9, or the closest); every cell has the same size. Each ROW is ONE animation, its frames
run left to right, one frame per cell, starting in the first column; unused cells stay empty magenta.
Inside every cell the cat is centred horizontally, the whole cat fully inside the cell with at least 10%
margin on every side, never touching or overlapping a neighbouring cell. The cat has EXACTLY the same size
in every frame (same body scale), and in every frame the paws or belly rest on the SAME horizontal line
in the cell (the baseline), except while it is in the air. Neighbouring frames of a row differ only a
little, so they play smoothly as an animation; the same cat colours and line weight in all frames.

Rows, top to bottom:
Row 1, SIT DOWN, 6 frames, played once: 1 standing, 2 lowering the hindquarters, 3 hindquarters on the
  ground and front legs still straight, 4 the chest rising into an upright posture, 5 settling, 6 sitting
  upright, calm, tail curled around the front paws.
Row 2, SIT WITH TAIL SWISH, 8 frames, loopable: the cat sits upright exactly as in the last frame of row
  1, the body and head stay still, only the tip and the lower half of the tail swish from one side to the
  other and back (frame 8 flows into frame 1).
Row 3, GROOM PAW, 8 frames, loopable: sitting, the head bends down, the cat lifts a front paw and licks
  it, licks again, lowers the paw and lifts the head a little (frame 8 flows into frame 1).
Row 4, GROOM FACE, 8 frames, loopable: sitting, the cat wipes its face and ear with a licked paw in a
  circular motion, eyes closed in satisfaction (frame 8 flows into frame 1).

Rules: the same cat, the same size, the same baseline and the same line weight in every frame. Frames of
one row must look like successive moments of one smooth movement. No text, no numbers, no ground, no
shadow. Do not draw frames that are not listed.
```
