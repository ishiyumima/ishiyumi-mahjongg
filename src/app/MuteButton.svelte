<script lang="ts">
  import BtnIcon from './BtnIcon.svelte'
  import { settings, save } from '../core/settings.svelte'
  // Quick switch: sound effects, music and the cat all off, or back to what they were (or the defaults, if they were off already)
  let { compact = false }: { compact?: boolean } = $props() // compact: same size as the other buttons (inside games)
  let before = { soundVolume: 1, musicVolume: 0.3, cat: true }
  const quiet = $derived(settings.soundVolume <= 0 && settings.musicVolume <= 0 && !settings.cat)
  const label = $derived(quiet ? 'Switch sound, music and cat back on' : 'Switch off sound, music and cat')
  function toggle() {
    if (quiet) Object.assign(settings, before)
    else {
      before = { soundVolume: settings.soundVolume || 1, musicVolume: settings.musicVolume || 0.3, cat: settings.cat }
      settings.soundVolume = settings.musicVolume = 0; settings.cat = false
    }
    save()
  }
</script>

<button class:compact aria-label={label} aria-pressed={quiet} title={label} onclick={toggle}><BtnIcon n={quiet ? 'mute' : 'sound'} /></button>

<style>
  button { font-size: 1.5rem; line-height: 1; width: 3.1rem; height: 3.1rem; padding: 0; border-radius: 10px; }
  button.compact { font-size: 1rem; width: auto; height: auto; min-height: 34px; padding: 0.35rem 0.8rem; border-radius: 6px; }
  button :global(.bi) { margin: 0; }
</style>
