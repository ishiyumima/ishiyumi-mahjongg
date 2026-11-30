<script lang="ts">
  import type { Snippet } from 'svelte'
  let { title, children }: { title: string; children: Snippet } = $props()
</script>

<div class="dialog">
  <h2>{title}</h2>
  {@render children()}
</div>

<style>
  .dialog { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2000; background: var(--panel); border: 2px solid var(--accent); border-radius: 12px; padding: 1.2rem 2rem; text-align: center; display: flex; flex-direction: column; gap: 0.6rem; align-items: center; animation: appear 0.6s ease-out; }
  @keyframes appear { from { opacity: 0; } }
  h2 { margin: 0; }
  .dialog :global(p) { margin: 0; }
</style>
