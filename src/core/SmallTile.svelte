<script lang="ts">
  import { scale } from 'svelte/transition'
  import { asset, currentSmallset } from './settings.svelte'
  // Square tile from the small sheet (8 cells: seven pictures and the joker "?").
  let { kind, size = 48, x = 0, y = 0, selected = false, flash = false, glow = false, pop = false, fromY = 0, snap = false, quick = false, fall = 0, pass = null, onclick, onmouseenter }: {
    kind: number; size?: number; x?: number; y?: number
    selected?: boolean; flash?: boolean; glow?: boolean; pop?: boolean
    pass?: 'over' | 'under' | null // two tiles slide through each other: one slides over the other, which shrinks and dips below
    fall?: number // ms: the falling column moves down in a linear glide of this length (no ease-in that restarts at every step)
    quick?: boolean // sideways moves follow almost at once (the falling column of Ochimono)
    snap?: boolean // no gliding: the tile follows its position at once (a fast fall driven step by step)
    fromY?: number // drops in from this many px above its place (a new tile falling in)
    onclick?: (e: MouseEvent) => void; onmouseenter?: (e: MouseEvent) => void
  } = $props()
  const cells = $derived((currentSmallset() as { cells?: number }).cells ?? 8) // 8 cells (7 pictures + joker) or 9 (joker in cell 7, an eighth picture in cell 8)
</script>

<div
  class="st" class:selected class:flash class:glow class:pop class:drop={fromY < 0} class:snap class:quick class:over={pass === 'over'} class:under={pass === 'under'}
  out:scale|global={{ duration: 180, start: 0.3 }}
  role="button" tabindex="-1"
  style="left:{x}px;top:{y}px;width:{size}px;height:{size}px;--from:{fromY}px;{fall > 0 ? `transition:left 0.06s linear,top ${fall}ms linear;` : ''}--dur:{0.1 + (0.05 * -fromY) / size}s;
    background-image:url({asset('small/' + currentSmallset().file)});background-size:{cells * 100}% 100%;background-position:{(kind * 100) / (cells - 1)}% 0"
  {onclick} {onmouseenter} onkeydown={null}
></div>

<style>
  .st {
    position: absolute; box-sizing: border-box; background-repeat: no-repeat;
    border-radius: 4px; cursor: pointer; transition: left 0.22s ease-out, top 0.22s cubic-bezier(0.5, 0, 1, 0.7), transform 0.22s, filter 0.22s; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }
  .selected { outline: 3px solid #c4553d; outline-offset: -1px; box-shadow: 0 0 10px rgba(196, 85, 61, 0.7); z-index: 2; }
  .snap { transition: none; }
  .quick { transition: left 0.06s linear, top 0.22s cubic-bezier(0.5, 0, 1, 0.7); }
  .over { z-index: 4; box-shadow: 0 6px 12px rgba(0, 0, 0, 0.5); }
  .under { transform: scale(0.78); filter: brightness(0.75); z-index: 0; }
  .drop { animation: drop var(--dur) cubic-bezier(0.5, 0, 1, 0.7) backwards; }
  @keyframes drop { from { translate: 0 var(--from); } }
  .pop { animation: pop 0.18s ease-out; }
  @keyframes pop { from { transform: scale(0.3); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .st { transition: none; } .pop, .drop { animation: none; } }
  .glow { filter: brightness(1.35); }
  .flash { animation: flash 0.15s steps(2) infinite; }
  @keyframes flash { 50% { filter: brightness(2.2) saturate(0.3); } }
</style>
