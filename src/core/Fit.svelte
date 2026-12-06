<script lang="ts">
  import type { Snippet } from 'svelte'
  // Draws children in a fixed logical size (w x h px) and scales them to fill the available space.
  // crisp: scale with CSS zoom (real layout size) instead of a transform, so 3D-turned layers are painted at screen size, not blown up from 1x.
  // mul: extra zoom on top of the fit (not limited by max).
  let { w, h, max = 1.5, crisp = false, mul = 1, children }: { w: number; h: number; max?: number; crisp?: boolean; mul?: number; children: Snippet } = $props()
  let box: HTMLDivElement
  let s = $state(1)
  $effect(() => {
    const ro = new ResizeObserver(() => {
      s = Math.max(0.1, Math.min(box.clientWidth / w, box.clientHeight / h, max))
    })
    ro.observe(box)
    return () => ro.disconnect()
  })
</script>

<div class="fit" bind:this={box}>
  <div class="inner" style="width:{w}px;height:{h}px;{crisp ? `zoom:${s * mul};transform:translate(-50%,-50%)` : `transform:translate(-50%,-50%) scale(${s * mul})`}">
    {@render children()}
  </div>
</div>

<style>
  .fit { position: relative; flex: 1; min-height: 0; min-width: 0; }
  .inner { position: absolute; left: 50%; top: 50%; }
</style>
