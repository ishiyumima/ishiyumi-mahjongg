<script lang="ts">
  import type { Snippet } from 'svelte'
  let { title, children }: { title: string; children: Snippet } = $props()
  let box: HTMLDivElement
  // Enter presses the main button of the dialog (the "New game" of a game-over screen), unless a button or a field has the focus itself.
  function enter(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.repeat || (e.target instanceof HTMLElement && e.target.closest('button, input, select, textarea, a'))) return
    const b = box.querySelector<HTMLButtonElement>('button.primary')
    if (b) { e.preventDefault(); b.click() }
  }
</script>

<svelte:window onkeydown={enter} />

<div class="dialog" bind:this={box}>
  <h2>{title}</h2>
  {@render children()}
</div>

<style>
  .dialog { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2000; background: var(--panel); border: 2px solid var(--accent); border-radius: 12px; padding: 1.2rem 2rem; text-align: center; display: flex; flex-direction: column; gap: 0.6rem; align-items: center; animation: appear 0.6s ease-out; }
  @keyframes appear { from { opacity: 0; } }
  h2 { margin: 0; }
  .dialog :global(p) { margin: 0; }
</style>
