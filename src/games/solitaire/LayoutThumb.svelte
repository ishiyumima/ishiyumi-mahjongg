<script lang="ts">
  // Little picture of a layout: one rectangle per tile, higher layers lighter.
  let { tiles, w = 120, h = 74 }: { tiles: number[][]; w?: number; h?: number } = $props()
  let canvas: HTMLCanvasElement
  $effect(() => {
    const c = canvas.getContext('2d')!
    c.clearRect(0, 0, w, h)
    const s = Math.min(w / 36, h / 21)
    const ox = (w - 36 * s) / 2, oy = (h - 21 * s) / 2
    for (const [l, x, y] of [...tiles].sort((a, b) => a[0] - b[0])) {
      c.fillStyle = ['#c9b27a', '#dcc790', '#ecdcae', '#f6ecc8', '#fff8e0'][l]
      c.strokeStyle = '#3a2e18'
      c.fillRect(ox + x * s - l * 0.6, oy + y * s - l * 0.6, 2 * s, 2 * s)
      c.strokeRect(ox + x * s - l * 0.6, oy + y * s - l * 0.6, 2 * s, 2 * s)
    }
  })
</script>

<canvas bind:this={canvas} width={w} height={h}></canvas>
