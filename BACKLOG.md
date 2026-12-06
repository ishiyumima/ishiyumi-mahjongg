# Backlog

## Ghibli-style theme sets
- **Decision pending: ask the owner before starting any icon/tile/background generation.** The owner is considering one mixed set inspired by several films instead of one set per film.
- Original idea (one set per film, agreed with the owner):
- Icon/tile set per film, in addition to the classic standard theme (which stays). First: "My Neighbor Totoro" style, e.g. tiles with Totoro motifs.
- Backgrounds in the film's mood: green forests, meadows, streams, Japanese village houses. More than one background per film.
- Background music per film: calm, quiet, loopable; film-inspired (no copies of the original scores).
- Further films: still to be agreed with the owner.
- Prompts for the tile sets and backgrounds, and the import workflow (`scripts/import_art.py`): docs/ASSET_PROMPTS.md. Use original motifs, no film characters.
- Note: Ghibli-style art/music is inspired by, not copied from, the films; check rights before publishing.

## Tile set polish
- The three generated sets Forest Spirits, Seaside Village and Night Festival (not Family): replace the rather empty tiles (the characters/winds/seasons tiles with little picture) with fuller ones.
- Family set, round 2 (continue when credits are available): prompt `docs/prompts/set-family-v2.md`, result of round 1 kept as `art/sets/Family_v2.jpeg` (not yet imported; it still has the extra tree tile in row 4, import with `--drop 4:3`). To fix:
  - Row 3 (characters 萬): halo colours are still too strong; make them muted pastels.
  - The girl (small tile 6,2) is still missing on the big tiles: the wind tile 西 shows the woman again; it must show the girl.
  - Small tiles: each gets its own, tasteful background colour in one muted palette (they are all cream now).
  - Wind tiles with faces (row 4, 北 南 東 西) and the green dragon tile (row 5, column 5, 發 with the spirit): face and character the same size; the faces larger, the character smaller.
- Forest Spirits: tiles 6 and 15 are far too similar; redraw one of them so they can be told apart at a glance.
- Night Festival: the bamboo tiles are too similar to each other; redraw them so each one is clearly distinct.
- The small tiles should be colourful (clearly different colours so they can be told apart), but not too loud: soft, natural colours that fit the rest of the game.

## Cat
- The cat's dot at the snout is missing in some frames (it is part of the real cat's markings). Find the frames without it (Debug > Cat) and have them redrawn or retouched.
- More in-between steps for all the cat animations (not only the walk cycle): more frames per animation so the movements flow, and clean transitions between them (e.g. paw up, lick, paw down).
- The walk cycle (both versions, a and b) looks bad. It needs in-between positions for the paws (more frames per cycle, or smoother in-betweens), then the stride and the walking speed have to be matched again. Sheet 1b (a second version of the move sheet) was dropped; its picture is kept in `art/archive/`.
- Face washing with the LEFT paw is missing: frames that lick the left paw and then wipe the face with it (the existing wipe frames use the right paw). Needs a new sheet row, same cat facing right.
- `ball_chase` (sheet 5) has no cat in frame 1 and no ball in frames 2 to 8: the game combines the cat's frames with the separate ball sprite instead (`ballGame` in `src/app/cat.ts`). Regenerate it if it should be one picture.

## Other open items
- Portrait start image: the start screen needs a start image in portrait format (for phones held upright).
- Wind animation: optional leaves, snow or similar blowing across the screen, depending on the season and the background.
- Mobile design layouts: more compact layouts on mobile so the tiles are drawn larger.
- DeathMatch mode of the 2-player game.
- Suberi tile slide animation.
- Set up GitHub Pages. Optional: original layouts of our own (only the traditional turtle is left).
