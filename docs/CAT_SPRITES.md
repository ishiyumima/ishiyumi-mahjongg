# The cat: sprite sheets and animation plan

A small animated cat that now and then walks along the bottom edge of the screen, sits, grooms, wags
its tail, jumps, stretches, lies down and sleeps. It is drawn from the family cat (reference pictures).
The game plays frames from sprite sheets and mirrors them for walking left: **all frames face right**.

## Sheets (one prompt file each, in `docs/prompts/`)

Three sheets, each a grid of 8 columns x 4 rows; one row = one animation, frames left to right, unused
cells empty. Smaller sheets keep every frame sharp and the cat consistent. Save as
`art/cat/sheet1.png`, `sheet2.png`, `sheet3.png`.

| Sheet | Row | Animation | Frames | Loop | Notes |
|---|---|---|---|---|---|
| 1 move (`cat-sheet-1-move.md`) | 1 | `walk` | 8 | yes | relaxed walk, frame 8 flows into 1 |
| | 2 | `run` | 8 | yes | fast trot / gallop, tail streaming |
| | 3 | `jump` | 8 | no | crouch, deeper crouch, push-off, rise, peak, fall, land, recover |
| | 4 | `stretch` | 6 | no | stand, play-bow, full stretch, hold, rise, relaxed |
| 2 sit (`cat-sheet-2-sit.md`) | 1 | `sit_down` | 6 | no | standing to sitting; played backwards = stand up |
| | 2 | `sit_tail` | 8 | yes | sitting, tail swishing, body still |
| | 3 | `groom_paw` | 8 | yes | licking a front paw |
| | 4 | `groom_face` | 8 | yes | washing face and ear with the paw |
| 3 rest (`cat-sheet-3-rest.md`) | 1 | `lie_down` | 6 | no | sitting to lying; backwards = get up |
| | 2 | `sleep` | 4 | yes | curled up, breathing |
| | 3 | `blink` | 4 | no | sitting, eyes open, half, closed, half (overlay on any sitting pose) |
| | 4 | `yawn` | 6 | no | sitting, big yawn |
| 4 wash (`cat-sheet-4-wash.md`) | 1 | `wash_paw` | 8 | yes | licking a front paw |
| | 2 | `wash_face` | 8 | yes | paw circling over cheek and ear |
| | 3 | `lick_flank` | 8 | yes | twisting to lick shoulder and flank |
| | 4 | `wash_leg` | 8 | yes | hind leg up, licking it |
| 5 play (`cat-sheet-5-play.md`) | 1 | `ball_bat` | 8 | no | pats a ball, it rolls away |
| | 2 | `ball_chase` | 8 | yes | gallops after the rolling ball |
| | 3 | `ball_pounce` | 8 | no | wiggle, pounce, roll with the ball |
| | 4 | `ball` | 8 | yes | the ball alone, rolling (for moving it across the screen) |

Total 80 frames in sheets 1 to 3 (30 + 30 + 20). Idle sitting pose = `sit_down` last frame.

## Frame rules (so the frames line up)

- Every cell has the same size; the cat is centred horizontally, **paws/belly resting on the same
  baseline** in every frame (the row for jumping leaves the baseline only in the air), same body scale in
  all frames and all sheets. Margin of at least 10% to the cell edge.
- Flat magenta (#FF00FF) background, no ground, no shadow, no text, no cell borders (the game adds a
  soft shadow itself).
- Style: same hand-painted, friendly look as the family icons (see `docs/prompts/small-family-icons.md`),
  clear outlines, because the cat is shown only about 100 to 150 px wide.

## Behaviour (implemented: `src/app/cat.ts`, `src/app/Cat.svelte`)

The cat only visits when the active player is called `yumi`, `mara` or `puky` (any case). Sheets 1 to 3 are imported;
sheets 4 (wash) and 5 (play) are planned: `python3 -I scripts/import_art.py sprites sheet4 art/cat/sheet4.png`,
then add their animations to `activity()` in `cat.ts`. Sheet 3 `blink` and `yawn` are used while sitting.

Every 40 to 120 s (random) the cat appears at the bottom edge and walks across (`walk`, sometimes `run`),
mirrored when going left. On the way it may stop and do one of: `sit_down` then (`sit_tail` | `groom_paw`
| `groom_face` | `blink` | `yawn`) a few seconds, then `sit_down` backwards and on; `stretch`; `jump`;
`lie_down` then `sleep` for 10 to 20 s, then backwards and on. Then it leaves the screen. It ignores the
mouse (pointer-events none), is hidden while a tile game needs the whole screen if that turns out to be
distracting, and can be switched off in Settings.

## Import

`python3 -I scripts/import_art.py sprites <sheet1..sheet5> art/cat/<file>` cuts each cell of the grid (equal
columns and rows), removes the magenta, aligns the frames to a common ground line and centre (rows with
things in the air or a ball move as a whole) and writes `public/assets/cat/<sheet>.png` plus
`src/content/cat.json` (cell size, ground line, animation names, frame counts).

## Combined and repeated animations

- **Grooming recipes:** `RECIPES` in `src/app/cat.ts`: each segment plays an intro once, a loop several times, an
  outro once. The cat faces right, so the near paw is its right one. Known: `wash_face` frames 1 and 2 lick the
  LEFT paw, frames 3 and 4 wipe with the RIGHT paw; `groom_paw` and `groom_face` use the right paw. A paw licks and
  wipes consistently, one paw several times and then the other. `groom_paw` licks the right paw, then the left
  (`wash_face` 1 and 2); `wash_face` uses the right paw only (lick with `groom_paw`, wipe with `wash_face`)
  because no frames wipe the face with the left paw. `wash_leg` plays once as drawn.
- **Cat and ball:** `ballGame` combines the cat's run frames (`ball_chase` frames 2 to 8, the picture's first
  frame has no cat) with the ball sprite on its own (`ball`, rolling ahead of the cat), then the pounce
  (ball still in front while the cat crouches, painted into the frames from frame 4) and sit, get up.
- Debug > Cat shows all of it next to the frames. Sheet 1b (a second move sheet) was dropped.
