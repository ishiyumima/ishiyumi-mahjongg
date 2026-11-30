<script lang="ts">
  import { asset, currentTileset, settings } from './settings.svelte'
  // One tile face from the current tile sheet (9 x 5 cells). w is the logical width; height follows the sheet's cell shape.
  let { kind, w = 48, x = 0, y = 0, selected = false, hint = false, dim = false, down = false, tint = false, onclick }: {
    kind: number; w?: number; x?: number; y?: number
    selected?: boolean; hint?: boolean; dim?: boolean; down?: boolean; tint?: boolean
    onclick?: (e: MouseEvent) => void
  } = $props()
  const ts = $derived(currentTileset())
  const h = $derived(Math.round((w * ts.h) / ts.w))
  const col = $derived(kind % 9)
  const row = $derived(Math.floor(kind / 9))
</script>

<div
  class="tile" class:selected class:hint class:dim class:down class:tint data-back={down ? settings.cardBack : null}
  role="button" tabindex="-1"
  style="--shade:{settings.shadow};left:{x}px;top:{y}px;width:{w}px;height:{h}px;
    background-image:url({asset('tilesets/' + ts.file)});
    background-position:{(col * 100) / 8}% {(row * 100) / 4}%"
  {onclick}
  onkeydown={null}
></div>

<style>
  .tile {
    position: absolute; box-sizing: border-box;
    background-size: 900% 500%; background-repeat: no-repeat;
    border-radius: 4px;
    box-shadow: 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
    cursor: pointer; user-select: none;
  }
  .dim { filter: brightness(0.78); }
  .tint { filter: sepia(0.35) saturate(1.25) brightness(1.04); }
  /* selected: a soft vermilion seal colour; hint: muted gold with a slow glow */
  .selected { filter: none; outline: 3px solid #c4553d; outline-offset: -1px; box-shadow: 0 0 10px rgba(196, 85, 61, 0.7), 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1))); z-index: 1000; }
  .hint { outline: 3px solid #e0bd78; outline-offset: -1px; box-shadow: 0 0 12px rgba(224, 189, 120, 0.8); animation: pulse 1.1s ease-in-out infinite alternate; }
  /* Tile backs (Memory). Shared: no face image, thick rim and depth like the faces. */
  .down {
    background-size: auto !important; background-position: 0 0 !important;
    box-shadow:
      inset 0 0 0 1px rgba(0, 0, 0, 0.35),
      1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* seigaiha: overlapping gold waves on indigo, framed by a gold line */
  .down[data-back='waves'] {
    background-color: #233a5c;
    background-image:
      radial-gradient(circle at 100% 150%, #233a5c 24%, rgba(224, 189, 120, 0.8) 25%, rgba(224, 189, 120, 0.8) 28%, #233a5c 29%, #233a5c 36%, rgba(224, 189, 120, 0.8) 37%, rgba(224, 189, 120, 0.8) 40%, transparent 41%),
      radial-gradient(circle at 0 150%, #233a5c 24%, rgba(224, 189, 120, 0.8) 25%, rgba(224, 189, 120, 0.8) 28%, #233a5c 29%, #233a5c 36%, rgba(224, 189, 120, 0.8) 37%, rgba(224, 189, 120, 0.8) 40%, transparent 41%),
      radial-gradient(circle at 50% 100%, rgba(224, 189, 120, 0.8) 10%, #233a5c 11%, #233a5c 23%, rgba(224, 189, 120, 0.8) 24%, rgba(224, 189, 120, 0.8) 30%, #233a5c 31%, #233a5c 43%, rgba(224, 189, 120, 0.8) 44%, rgba(224, 189, 120, 0.8) 50%, #233a5c 51%, #233a5c 63%, rgba(224, 189, 120, 0.8) 64%, rgba(224, 189, 120, 0.8) 71%, transparent 72%) !important;
    background-size: 22px 11px !important; background-repeat: repeat !important; border: 4px solid #1a2a44;
    box-shadow: inset 0 0 0 2px #e0bd78, inset 0 0 0 4px #1a2a44, 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* red lacquer with a gold rim and a small gold blossom of rings in the middle */
  .down[data-back='lacquer'] {
    background-image:
      radial-gradient(circle at 50% 50%, transparent 0 6%, rgba(224, 189, 120, 0.95) 6% 8%, transparent 8% 15%, rgba(224, 189, 120, 0.85) 15% 16.5%, transparent 16.5% 26%, rgba(224, 189, 120, 0.6) 26% 27%, transparent 27%),
      radial-gradient(ellipse at 35% 25%, #b8433a, #7a2019 75%) !important;
    box-shadow: inset 0 0 0 3px #e0bd78, inset 0 0 0 5px #5e1812, 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* dark ink with a fine gold lattice */
  .down[data-back='ink'] {
    background-image:
      repeating-linear-gradient(45deg, rgba(224, 189, 120, 0.35) 0 1px, transparent 1px 9px),
      repeating-linear-gradient(-45deg, rgba(224, 189, 120, 0.35) 0 1px, transparent 1px 9px),
      linear-gradient(135deg, #2a2a33, #15151b) !important;
    box-shadow: inset 0 0 0 3px #15151b, inset 0 0 0 4px rgba(224, 189, 120, 0.7), 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, 4px 4px 6px rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* wood with grain and a vermilion seal */
  .down[data-back='wood'] {
    background-image:
      radial-gradient(circle at 50% 50%, transparent 0 15%, rgba(169, 80, 59, 0.85) 15% 18%, transparent 18% 30%, rgba(169, 80, 59, 0.7) 30% 31.5%, transparent 31.5%),
      repeating-linear-gradient(92deg, rgba(120, 80, 30, 0.1) 0 2px, transparent 2px 7px),
      linear-gradient(135deg, #ecd8a6, #d8bb84) !important;
    background-repeat: no-repeat, repeat, no-repeat !important;
  }
  @keyframes pulse { to { filter: brightness(1.12); } }
</style>
