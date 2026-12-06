# Prompts for AI-made tile sets and backgrounds

Style (agreed with the owner, see BACKLOG.md): hand-painted, Ghibli-inspired. Lush green forests,
meadows, streams, Japanese village houses; gentle colours, warm light. **Original motifs only**: no
characters, logos or names from the films (rights, see BACKLOG.md). The classic standard theme stays.

## Workflow

1. Paste a prompt into Gemini (image generation). One image per tile set, one per background.
2. Save the pictures as `art/sets/<Name>.png` and `art/backgrounds/<Name>.png` (`art/` is not committed).
3. Tell Claude: "import set <Name>" / "import the backgrounds". Claude runs:
   ```
   python3 -I scripts/import_art.py set art/sets/<Name>.png <Name>
   python3 -I scripts/import_art.py background art/backgrounds/*.png
   ```
   `set` cuts the big and the small tiles out of the one picture (it finds them on the flat key colour,
   so the grid does not have to be exact), writes `public/assets/tilesets/<Name>.png` (9 x 5 cells of
   128 x 160) and `public/assets/small/<Name>.jpg` (8 cells of 64 x 64), and adds both to
   `src/content/{tilesets,smallsets}.json`. `background` scales to at most 1920 px wide and adds an entry
   to `backgrounds.json`. The names then show up in Settings (Tiles, Small tiles, Background).
4. If the script says "found N tiles, expected M": the tiles touched, the background was not one flat
   colour, or a row has the wrong count. Regenerate (add "tiles must not touch") or retouch.
   Options: `--inset 0.06` cuts more off every tile edge (rounded corners, fringes);
   `--thresh 90` is how far from the key colour counts as tile.
5. `scripts/generate_assets.py` keeps imported entries (`"imported": true`) when it regenerates the rest.

## Prompts

One file per prompt in `docs/prompts/`, ready to paste (placeholders already filled in):

- Tile sets, round 3 (current): one ready-to-paste file per set, big and small tiles in one picture, black background:
  `set-v3-forest-spirits.md`, `set-v3-seaside-village.md`, `set-v3-night-festival.md`, `set-v3-family.md`,
  `set-v3-classic.md` (the Ivory tiles and the Nature small tiles redone) and `set-v3-gems.md` (small tiles only).
  Style references in `art/reference/` (`style-ref.png`, `classic-ref.png`).
  The AI paints only single motifs for the circles and bamboo suits (image models cannot count); the import
  puts tiles 2 to 9 together in the classic arrangements: `python3 -I scripts/import_art.py parts art/sets/<Name> v3.png <Name>`.
- Older, round 1 Tile sets (large and small tiles in one image): `set-forest-spirits.md`, `set-seaside-village.md`, `set-night-festival.md`.
  The owner may prefer one mixed set; then combine motifs of several themes in one prompt.
- Cat sprite sheets (animated cat): `cat-sheet-1-move.md`, `cat-sheet-2-sit.md`, `cat-sheet-3-rest.md`, plan in `docs/CAT_SPRITES.md`.
- Small tiles only, from your own reference pictures (family): `small-family-icons.md`; import with
  `python3 -I scripts/import_art.py small art/sets/Family.png Family`.
- Backgrounds: `bg-<name>.md` for Forest Morning, Sunny Meadow, Quiet Stream, Village at Dusk, Rice Terraces,
  Bamboo Grove, Seaside Cliffs, Lantern Lake, Autumn Path and Snow Village.

If the middle of a background is too busy or too bright, add "darker, more muted colours in the centre" and
regenerate. Tile faces are cream coloured, so mid to dark backgrounds work best.

## How the Family set was made

`Family` is round 1 (`art/sets/Family.jpeg`) with the cat tiles (big tile 41, small tile 4) taken from round 2
(`art/sets/Family_v2.jpeg`). To rebuild it:
```
python3 -I scripts/import_art.py set art/sets/Family.jpeg Family --drop 4:3 \
  --graft art/sets/Family_v2.jpeg --graft-big 41 --graft-small 4 --graft-drop 4:3
```
(`--drop 4:3` skips the extra tree tile the AI put into row 4 of both pictures.)
