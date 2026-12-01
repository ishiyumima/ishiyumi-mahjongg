<script lang="ts">
  import Settings from './Settings.svelte'
  import Info from './Info.svelte'
  import Data from './Data.svelte'
  import BtnIcon from './BtnIcon.svelte'
  import { settings, save } from '../core/settings.svelte'
  // One gear button, top right. It opens a menu with the settings and an Info entry.
  let { compact = false }: { compact?: boolean } = $props() // compact: same size as the other buttons (inside games)
  let open = $state(false)
  let info = $state(false)
  let data = $state(false)
  let root: HTMLElement
  // Quick switch: sound effects, music and the cat all off, or back to what they were (or the defaults, if they were off already)
  let before = { soundVolume: 1, musicVolume: 0.3, cat: true }
  const quiet = $derived(settings.soundVolume <= 0 && settings.musicVolume <= 0 && !settings.cat)
  function toggleQuiet() {
    if (quiet) Object.assign(settings, before)
    else {
      before = { soundVolume: settings.soundVolume || 1, musicVolume: settings.musicVolume || 0.3, cat: settings.cat }
      settings.soundVolume = settings.musicVolume = 0; settings.cat = false
    }
    save()
  }

  function away(e: MouseEvent) {
    if (open && !root.contains(e.target as Node)) open = false
  }
</script>

<svelte:window onclick={away} onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<div class="wrap"><button class="gear mute" class:compact aria-label={quiet ? 'Switch sound, music and cat back on' : 'Switch off sound, music and cat'} aria-pressed={quiet} title={quiet ? 'Switch sound, music and cat back on' : 'Switch off sound, music and cat'} onclick={toggleQuiet}><BtnIcon n={quiet ? 'mute' : 'sound'} /></button>
<div class="menu" bind:this={root}>
  <button class="gear" class:compact aria-label="Settings" aria-expanded={open} title="Settings" onclick={() => (open = !open)}>⚙</button>
  {#if open}
    <div class="drop">
      <Settings />
      <hr />
      <div class="links">
        <a class="linkbtn" href="#/records" onclick={() => (open = false)}>🏆 High scores</a>
        <button class="infobtn" onclick={() => { data = true; open = false }}>⇅ Data</button>
        <button class="infobtn" onclick={() => { info = true; open = false }}>ⓘ Info</button>
      </div>
    </div>
  {/if}
</div>
</div>
{#if data}<Data onclose={() => (data = false)} />{/if}
{#if info}<Info onclose={() => (info = false)} />{/if}

<style>
  .wrap { display: flex; gap: 0.4rem; align-items: center; }
  .mute { font-size: 1.5rem; }
  .mute.compact { font-size: 1rem; }
  .mute :global(.bi) { margin: 0; }
  .menu { position: relative; }
  .gear { font-size: 1.9rem; line-height: 1; width: 3.1rem; height: 3.1rem; padding: 0; border-radius: 10px; }
  .gear.compact { font-size: 1rem; line-height: normal; width: auto; height: auto; box-sizing: border-box; min-height: 34px; padding: 0.35rem 0.8rem; border-radius: 6px; }
  .drop { position: absolute; right: 0; top: calc(100% + 0.5rem); z-index: 100; width: 21rem; max-width: calc(100vw - 1.5rem); max-height: calc(100vh - 5rem); overflow: auto; background: var(--panel); backdrop-filter: blur(6px); border: 1px solid var(--accent); border-radius: 10px; padding: 0.8rem 1rem; display: flex; flex-direction: column; gap: 0.6rem; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6); }
  hr { width: 100%; border: 0; border-top: 1px solid var(--edge); margin: 0.1rem 0; }
  .links { display: flex; gap: 0.4rem; }
  .links > * { flex: 1 1 auto; padding: 0.35rem 0.5rem; text-align: center; white-space: nowrap; font-size: 0.95rem; }
  .linkbtn { font: inherit; color: var(--text); background: #4a3a24; border: 1px solid var(--edge); border-radius: 6px; padding: 0.35rem 0.8rem; text-decoration: none; }
  .linkbtn:hover { background: #6b5634; }
</style>
