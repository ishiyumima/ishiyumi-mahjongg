<script lang="ts">
  import { asset, currentSmallset } from './settings.svelte'
  // Square tile from the small sheet (8 cells: seven pictures and the joker "?").
  let { kind, size = 48, x = 0, y = 0, selected = false, flash = false, glow = false, onclick, onmouseenter }: {
    kind: number; size?: number; x?: number; y?: number
    selected?: boolean; flash?: boolean; glow?: boolean
    onclick?: (e: MouseEvent) => void; onmouseenter?: (e: MouseEvent) => void
  } = $props()
</script>

<div
  class="st" class:selected class:flash class:glow
  role="button" tabindex="-1"
  style="left:{x}px;top:{y}px;width:{size}px;height:{size}px;
    background-image:url({asset('small/' + currentSmallset().file)});background-position:{(kind * 100) / 7}% 0"
  {onclick} {onmouseenter} onkeydown={null}
></div>

<style>
  .st {
    position: absolute; box-sizing: border-box; background-size: 800% 100%; background-repeat: no-repeat;
    border-radius: 4px; cursor: pointer; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }
  .selected { outline: 3px solid #c4553d; outline-offset: -1px; box-shadow: 0 0 10px rgba(196, 85, 61, 0.7); z-index: 2; }
  .glow { filter: brightness(1.35); }
  .flash { animation: flash 0.15s steps(2) infinite; }
  @keyframes flash { 50% { filter: brightness(2.2) saturate(0.3); } }
</style>
