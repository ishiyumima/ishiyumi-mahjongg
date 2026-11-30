<script lang="ts">
  import { asset, tracks } from '../core/settings.svelte'
  import { musicHold } from '../core/music.svelte'
  import DebugNav from './DebugNav.svelte'
  // Debug page: every sound of the app on one page. Not linked from the menu: open #/sounds.
  // no background music on this page; it comes back when you leave
  $effect(() => {
    musicHold.value = true
    return () => { musicHold.value = false }
  })

  const effects = [
    { id: 'hover', where: 'moving over a menu item (quiet on purpose)' },
    { id: 'select', where: 'picking a tile, selecting, most moves, clicking a menu item' },
    { id: 'done', where: 'a game or board is cleared' },
    { id: 'noway', where: 'a move that is not allowed' },
    { id: 'nomoves', where: 'no more moves, reshuffle' },
    { id: 'lost', where: 'game over in Ochimono, Suberi, Mure, Yumi, or a lost Go game' },
  ]
</script>

<div class="page">
  <DebugNav current="sounds" />
  <h1>Sounds</h1>
  <p class="note">The players below play the files directly, whatever the sound settings are. The background music is paused here.</p>

  <h2>Effects</h2>
  <div class="list">
    {#each effects as e}
      <div class="row">
        <strong>{e.id}</strong>
        <span class="where">{e.where}</span>
        <audio controls preload="auto" src={asset(`sounds/${e.id}.mp3`)}></audio>
      </div>
    {/each}
  </div>

  <h2>Background music</h2>
  <div class="list">
    {#each tracks as t}
      <div class="row">
        <strong>{t.title}</strong>
        <span class="where">{t.file}</span>
        <audio controls preload="none" src={asset(`music/${t.file}`)}></audio>
      </div>
    {/each}
  </div>
</div>

<style>
  .page { max-width: 56rem; margin: 1rem auto; padding: 1.2rem 1.2rem 2rem; background: rgba(18, 14, 10, 0.8); border-radius: 12px; -webkit-user-select: text; user-select: text; }
  h1 { margin: 0.4rem 0 0.2rem; text-shadow: 0 2px 8px #000; }
  h2 { margin: 1.6rem 0 0.5rem; text-shadow: 0 2px 8px #000; font-size: 1.15rem; }
  .note { margin: 0; opacity: 0.9; text-shadow: 0 1px 4px #000; }
  .list { display: flex; flex-direction: column; gap: 0.5rem; }
  .row { display: grid; grid-template-columns: 9rem 1fr 22rem; gap: 0.8rem; align-items: center; background: var(--panel); border: 1px solid var(--edge); border-radius: 10px; padding: 0.6rem 0.9rem; }
  .where { font-size: 0.85rem; opacity: 0.8; }
  audio { width: 100%; height: 34px; }
  @media (max-width: 800px) { .row { grid-template-columns: 1fr; } }
</style>
