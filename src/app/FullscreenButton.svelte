<script lang="ts">
  import BtnIcon from './BtnIcon.svelte'
  // Toggles fullscreen. Hidden where the browser has none (e.g. iPhone Safari).
  let { compact = false }: { compact?: boolean } = $props() // compact: same size as the other buttons (inside games)
  let full = $state(!!document.fullscreenElement)
  const label = $derived(full ? 'Leave fullscreen' : 'Fullscreen')
  const toggle = () => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
</script>

<svelte:document onfullscreenchange={() => (full = !!document.fullscreenElement)} />

{#if document.fullscreenEnabled}
  <button class:compact aria-label={label} aria-pressed={full} title={label} onclick={toggle}><BtnIcon n={full ? 'window' : 'full'} /></button>
{/if}

<style>
  button { font-size: 1.5rem; line-height: 1; width: 3.1rem; height: 3.1rem; padding: 0; border-radius: 10px; }
  button.compact { font-size: 1rem; width: auto; height: auto; min-height: 34px; padding: 0.35rem 0.8rem; border-radius: 6px; }
  button :global(.bi) { margin: 0; }
</style>
