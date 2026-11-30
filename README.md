# Ishiyumi

Quiet tile games (Mahjongg solitaire and relatives, plus a few more) as a static browser app. No backend: settings and the top-10 lists live in the browser's localStorage (only if the player allows it).

Games: Solitaire (classic layout, two players, ten more layouts, or your own .lay layout file), Suiro, Memory, Mure, Suberi, Ochimono, Irekae, Mahjongg Sudoku, Yumi (a tile shooter), Go (9 × 9, 13 × 13 or 19 × 19 against the computer). Suiro, Memory, Mure, Irekae, Sudoku and Go have difficulty levels.

## Commands

Needs Docker only (Node runs in a container).

```sh
./dev npm install
./dev serve        # http://localhost:5173/
./dev npm test
./dev npm run check
./dev npm run build   # static site in dist/
```

## Assets

`scripts/generate_assets.py` draws the tile sheets, backgrounds and the small sheets (`small/*.jpg`, Pillow + numpy, no external sources) into `public/assets/` and `src/content/`. Tile sheets are 9 x 5 cells (see `src/core/tiles.ts` for the cell meaning), each small sheet is 8 square cells (7 pictures and the joker). `scripts/import_art.py` imports AI-made tile sets, backgrounds, the start picture and the cat sprites (the cat visits players called Yumi, Mara or Puky) (prompts and workflow: `docs/ASSET_PROMPTS.md`); `generate_assets.py` keeps them. `scripts/generate_layouts.py` builds our own solitaire layouts from simple shapes into `src/content/layouts.json` (the standard turtle is built from its well-known description).

Add `?seed=1` to the URL for repeatable games.
