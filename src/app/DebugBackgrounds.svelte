<script lang="ts">
  import { asset, backgrounds, settings, save } from '../core/settings.svelte'
  import DebugNav from './DebugNav.svelte'
  // Debug page: all backgrounds. Click one to see it large, and use it as the background.
  let open = $state<string | null>(null)
  const shown = $derived(backgrounds.find((b) => b.id === open))
</script>

<div class="page">
  <DebugNav current="backgrounds" />
  <h1>Backgrounds <small>{backgrounds.length}</small></h1>
  <div class="grid">
    {#each backgrounds as b (b.id)}
      <button class="thumb" class:cur={b.id === settings.background} onclick={() => (open = b.id)}>
        <img src={asset('backgrounds/' + b.file)} alt={b.id} loading="lazy" />
        <span>{b.id}{#if b.id === settings.background} · in use{/if}</span>
      </button>
    {/each}
  </div>
</div>

{#if shown}
  <div class="veil" role="presentation" onclick={() => (open = null)}>
    <div class="box" role="presentation" onclick={(e) => e.stopPropagation()}>
      <img src={asset('backgrounds/' + shown.file)} alt={shown.id} />
      <div class="bar">
        <strong>{shown.id}</strong> <small>{shown.file}</small>
        <button class="primary" onclick={() => { settings.background = shown.id; save() }} disabled={settings.background === shown.id}>Use as background</button>
        <button onclick={() => (open = null)}>Close</button>
      </div>
    </div>
  </div>
{/if}
<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = null)} />

<style>
  .page { max-width: 62rem; margin: 1rem auto; padding: 1.2rem 1.4rem 2rem; background: rgba(18, 14, 10, 0.88); border-radius: 12px; }
  h1 { margin: 0.8rem 0 0.8rem; font-size: 1.5rem; }
  h1 small { opacity: 0.6; font-weight: normal; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); gap: 0.8rem; }
  .thumb { display: flex; flex-direction: column; gap: 0.3rem; padding: 0.4rem; text-align: left; }
  .thumb img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 4px; }
  .thumb.cur { border-color: var(--accent); }
  .veil { position: fixed; inset: 0; z-index: 6000; background: rgba(0, 0, 0, 0.8); display: grid; place-items: center; padding: 1rem; }
  .box { max-width: min(100%, 90rem); display: flex; flex-direction: column; gap: 0.6rem; }
  .box img { max-width: 100%; max-height: calc(100vh - 6rem); object-fit: contain; border-radius: 8px; }
  .bar { display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; }
</style>
