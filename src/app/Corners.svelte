<script lang="ts">
  import PlayerMenu from './PlayerMenu.svelte'
  import SettingsMenu from './SettingsMenu.svelte'
  import { menuSound } from '../core/menuSound'
  // The controls in the top corners of the menu pages: player name (left), high scores and settings (right).
</script>

<div class="corner left"><PlayerMenu /></div>
<div class="corner">
  <a class="trophy" href="#/records" title="High scores" aria-label="High scores" use:menuSound>
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" /><path d="M12 14v4M8.5 20h7" /></svg>
  </a>
  <SettingsMenu />
</div>

<style>
  .corner { position: fixed; top: 0.7rem; right: 0.9rem; z-index: 50; display: flex; gap: 0.5rem; align-items: center; }
  .corner.left { right: auto; left: 0.9rem; }
  .trophy { display: grid; place-items: center; width: 3.1rem; height: 3.1rem; border-radius: 10px; background: #4a3a24; border: 1px solid var(--edge); color: var(--accent); }
  .trophy:hover { background: #6b5634; }
</style>
