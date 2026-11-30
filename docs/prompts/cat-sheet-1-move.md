# Cat sprite sheet 1 of 3: moving

See `docs/CAT_SPRITES.md` for the animation plan. **How:** attach the cat reference pictures (the cat's
portrait from the family icons, plus one or two photos of the whole cat from the side).
Then paste the text in the block. Save the result as `art/cat/sheet1.png`.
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
Row 1, WALK, 8 frames: a relaxed, smooth, loopable walk cycle at an even pace, tail carried up in a gentle
  curve. Frame 8 flows seamlessly back into frame 1.
Row 2, RUN, 8 frames: a fast trot / gallop cycle, body stretched, ears back a little, tail streaming
  behind. Loopable: frame 8 flows back into frame 1.
Row 3, JUMP, 8 frames, played once: 1 crouching with the hindquarters low and eyes up, 2 crouching
  deeper, 3 pushing off with the body stretched, 4 rising through the air, 5 at the peak, legs tucked,
  6 falling with legs reaching down, 7 landing, body compressed, 8 recovering to a normal standing pose.
Row 4, STRETCH, 6 frames, played once: 1 standing relaxed, 2 lowering the chest with the front paws
  forward (play bow begins), 3 full stretch with the front down and the hindquarters up, 4 holding the
  stretch with a little yawn, 5 rising, 6 standing relaxed again.

Rules: the same cat, the same size, the same baseline and the same line weight in every frame. Frames of
one row must look like successive moments of one smooth movement. No text, no numbers, no ground, no
shadow. Do not draw frames that are not listed.
```
