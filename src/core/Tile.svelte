<script lang="ts">
  import { scale } from 'svelte/transition'
  import { asset, currentTileset, settings } from './settings.svelte'
  // One tile face from the current tile sheet (9 x 5 cells). w is the logical width; height follows the sheet's cell shape.
  let { kind, w = 48, x = 0, y = 0, selected = false, hint = false, dim = false, down = false, tint = false, depth = 0, z = 0, leave = false, onclick }: {
    kind: number; w?: number; x?: number; y?: number
    selected?: boolean; hint?: boolean; dim?: boolean; down?: boolean; tint?: boolean
    leave?: boolean // shrink away when the tile is removed
    depth?: number; z?: number // depth > 0: a real 3D block (thickness in px) lifted by z px; the board decides the view angle
    onclick?: (e: MouseEvent) => void
  } = $props()
  // The side is a stack of thin copies of the rounded face (ivory like the top face, only slightly darker towards the bottom), so the corners stay round from the side.
  const SLICES = Array.from({ length: 8 }, (_, i) => `rgb(${[238, 229, 201].map((a, j) => Math.round(a + (([205, 188, 148][j] - a) * i) / 7)).join(',')})`)
  const ts = $derived(currentTileset())
  const h = $derived(Math.round((w * ts.h) / ts.w))
  const col = $derived(kind % 9)
  const row = $derived(Math.floor(kind / 9))
</script>

{#if depth > 0}
  <div
    class="t3" role="button" tabindex="-1" {onclick} onkeydown={null}
    style="--shade:{settings.shadow};--d:{depth}px;left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:translateZ({z}px)"
  >
    <div class="shadow"></div>
    {#each SLICES as c, i}<i class="s" style="background:{c};transform:translateZ({(-(i + 1) * depth * 0.97) / SLICES.length}px)"></i>{/each}
    <div
      class="tile face" class:selected class:hint class:dim class:tint
      style="background-image:url({asset('tilesets/' + ts.file)});background-position:{(col * 100) / 8}% {(row * 100) / 4}%"
    ></div>
  </div>
{:else}
<div
  class="tile" class:selected class:hint class:dim class:down class:tint data-back={down ? settings.cardBack : null}
  role="button" tabindex="-1" out:scale|global={{ duration: leave ? 220 : 0, start: 0.3 }}
  style="--shade:{settings.shadow};left:{x}px;top:{y}px;width:{w}px;height:{h}px;
    background-image:url({asset('tilesets/' + ts.file)});
    background-position:{(col * 100) / 8}% {(row * 100) / 4}%"
  {onclick}
  onkeydown={null}
></div>
{/if}

<style>
  .tile, .t3 { --so: calc(2.5px + var(--shade, 1) * 1px); --sb: calc(var(--shade, 1) * 4px); }
  .tile {
    position: absolute; box-sizing: border-box;
    background-size: 900% 500%; background-repeat: no-repeat;
    border-radius: 4px;
    box-shadow: 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
    cursor: pointer; user-select: none;
  }
  /* 3D block: the top face is .face; four side faces fold back from its edges, the shadow lies on the stone below */
  .t3 { position: absolute; transform-style: preserve-3d; cursor: pointer; user-select: none; }
  .face { box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4), inset -1px -1px 0 1px rgba(60, 40, 10, 0.18); }
  .face.selected { box-shadow: 0 0 10px rgba(196, 85, 61, 0.7); outline-offset: 1px; }
  .face.hint { outline-offset: 1px; }
  /* Edge quality in 3D: a turned layer has hard, jagged edges. Every layer therefore gets a 2px transparent border (inset: -2px) and paints only its
     padding box, so the visible edge lies inside the texture, where the browser filters it smoothly (radius 6 = 4 + the border). */
  .s, .face { position: absolute; inset: -2px; box-sizing: border-box; border: 2px solid transparent; background-clip: padding-box; border-radius: 6px; }
  .shadow { position: absolute; inset: 0; border-radius: 4px; background: rgba(0, 0, 0, calc(0.5 * var(--shade, 1))); filter: blur(var(--sb)); transform: translate3d(var(--so), var(--so), calc(var(--d) * -1 + 0.5px)); }
  .dim { filter: brightness(calc(1 - var(--dim, 0.22))); }
  .tint { filter: sepia(0.35) saturate(1.25) brightness(1.04); }
  /* selected: a soft vermilion seal colour; hint: muted gold with a slow glow */
  .selected { filter: none; outline: 3px solid #c4553d; outline-offset: -1px; box-shadow: 0 0 10px rgba(196, 85, 61, 0.7), var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1))); z-index: 1000; }
  .hint { outline: 3px solid #e0bd78; outline-offset: -1px; box-shadow: 0 0 12px rgba(224, 189, 120, 0.8); animation: pulse 1.1s ease-in-out infinite alternate; }
  /* Tile backs (Memory). Shared: no face image, thick rim and depth like the faces. */
  .down {
    background-size: auto !important; background-position: 0 0 !important;
    box-shadow:
      inset 0 0 0 1px rgba(0, 0, 0, 0.35),
      1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* seigaiha: overlapping gold waves on indigo, framed by a gold line */
  .down[data-back='waves'] {
    background-color: #233a5c;
    background-image:
      radial-gradient(circle at 100% 150%, #233a5c 24%, rgba(224, 189, 120, 0.8) 25%, rgba(224, 189, 120, 0.8) 28%, #233a5c 29%, #233a5c 36%, rgba(224, 189, 120, 0.8) 37%, rgba(224, 189, 120, 0.8) 40%, transparent 41%),
      radial-gradient(circle at 0 150%, #233a5c 24%, rgba(224, 189, 120, 0.8) 25%, rgba(224, 189, 120, 0.8) 28%, #233a5c 29%, #233a5c 36%, rgba(224, 189, 120, 0.8) 37%, rgba(224, 189, 120, 0.8) 40%, transparent 41%),
      radial-gradient(circle at 50% 100%, rgba(224, 189, 120, 0.8) 10%, #233a5c 11%, #233a5c 23%, rgba(224, 189, 120, 0.8) 24%, rgba(224, 189, 120, 0.8) 30%, #233a5c 31%, #233a5c 43%, rgba(224, 189, 120, 0.8) 44%, rgba(224, 189, 120, 0.8) 50%, #233a5c 51%, #233a5c 63%, rgba(224, 189, 120, 0.8) 64%, rgba(224, 189, 120, 0.8) 71%, transparent 72%) !important;
    background-size: 22px 11px !important; background-repeat: repeat !important; border: 4px solid #1a2a44;
    box-shadow: inset 0 0 0 2px #e0bd78, inset 0 0 0 4px #1a2a44, 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* red lacquer with a gold rim and a small gold blossom of rings in the middle */
  .down[data-back='lacquer'] {
    background-image:
      radial-gradient(circle at 50% 50%, transparent 0 6%, rgba(224, 189, 120, 0.95) 6% 8%, transparent 8% 15%, rgba(224, 189, 120, 0.85) 15% 16.5%, transparent 16.5% 26%, rgba(224, 189, 120, 0.6) 26% 27%, transparent 27%),
      radial-gradient(ellipse at 35% 25%, #b8433a, #7a2019 75%) !important;
    box-shadow: inset 0 0 0 3px #e0bd78, inset 0 0 0 5px #5e1812, 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
  }
  /* dark ink with a fine gold lattice */
  .down[data-back='ink'] {
    background-image:
      repeating-linear-gradient(45deg, rgba(224, 189, 120, 0.35) 0 1px, transparent 1px 9px),
      repeating-linear-gradient(-45deg, rgba(224, 189, 120, 0.35) 0 1px, transparent 1px 9px),
      linear-gradient(135deg, #2a2a33, #15151b) !important;
    box-shadow: inset 0 0 0 3px #15151b, inset 0 0 0 4px rgba(224, 189, 120, 0.7), 1px 1px 0 #d8c89a, 2px 2px 0 #8a7a50, 3px 3px 0 #4d4126, var(--so) var(--so) var(--sb) rgba(0, 0, 0, calc(0.5 * var(--shade, 1)));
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
