<script lang="ts">
  import { settings, save, playableTilesets as tilesets, playableSmallsets as smallsets, backgrounds, tracks, cardBacks } from '../core/settings.svelte'
  import { allow, consent, decline } from '../core/privacy'
  // game: the game this menu is opened in; only the settings that matter there are shown. Without it (start menu) everything is.
  let { game }: { game?: string } = $props()
  const only = (...ids: string[]) => !game || ids.includes(game)
  const bigTiles = ['solitaire', 'suiro', 'memory'] // games drawn with the big tile sheet
  const smallTiles = ['mure', 'suberi', 'ochimono', 'irekae', 'yumi', 'uragaeshi', 'sudoku']
</script>

<div class="settings">
  {#if only(...bigTiles)}
  <label>Tiles
    <select bind:value={settings.tileset} onchange={save}>
      {#each tilesets as t}<option value={t.id}>{t.id}</option>{/each}
    </select>
  </label>
  {/if}
  {#if only(...smallTiles)}
  <label>Small tiles
    <select bind:value={settings.smallSet} onchange={save}>
      {#each smallsets as t}<option value={t.id}>{t.id}</option>{/each}
    </select>
  </label>
  {/if}
  {#if only('memory')}
  <label>Memory cards
    <select bind:value={settings.cardBack} onchange={save}>
      {#each cardBacks as c}<option value={c.id}>{c.title}</option>{/each}
    </select>
  </label>
  {/if}
  <label>Background
    <select bind:value={settings.background} onchange={save}>
      {#each backgrounds as b}<option value={b.id}>{b.id}</option>{/each}
    </select>
  </label>
  {#if only('solitaire')}
  <label title="Solitaire: how dark tiles are shown that cannot be played yet; 0 = not darkened">Darken blocked tiles
    <input type="range" min="0" max="0.6" step="0.05" bind:value={settings.highlightFree} onchange={save} />
  </label>
  {/if}
  {#if only(...bigTiles)}
  <label title="How dark the shadow is that a tile casts on the tiles below it">Tile shadow
    <input type="range" min="0" max="2" step="0.1" bind:value={settings.shadow} onchange={save} />
  </label>
  {/if}
  {#if only('solitaire')}
  <label title="Solitaire: zoom in or out (also with the mouse wheel, or two fingers on a phone); zoomed in, drag the board to move it">Zoom
    <input type="range" min="0.5" max="3" step="0.05" bind:value={settings.zoom} onchange={save} />
  </label>
  <label title="Solitaire: off = the classic flat view; on = the board is tilted, in both directions at once (0 = flat from above, negative = seen from the opposite corner)"><span class="lead">
      <input type="checkbox" bind:checked={settings.tiltOn} onchange={save} aria-label="Tilt the board" /> Tilt
    </span>
    <input type="range" min="-15" max="15" step="0.5" bind:value={settings.tilt} onchange={save} disabled={!settings.tiltOn} />
  </label>
  {/if}
  <label class="chk" title="The cat that now and then walks along the bottom edge"><input type="checkbox" bind:checked={settings.cat} onchange={save} /> Cat</label>
  <label>Sound effects
    <input type="range" min="0" max="1" step="0.05" bind:value={settings.soundVolume} onchange={save} />
  </label>
  <label>Music
    <input type="range" min="0" max="1" step="0.05" bind:value={settings.musicVolume} onchange={save} />
  </label>
  <label>Track
    <select bind:value={settings.track} onchange={save}>
      {#each tracks as t}<option value={t.id}>{t.title}</option>{/each}
    </select>
  </label>
  <label class="chk" title="Keeps high scores and settings in this browser only. Switching off deletes them.">
    <input type="checkbox" checked={consent.value === 'yes'} onchange={(e) => (e.currentTarget.checked ? allow() : decline())} />
    Remember high scores and settings
  </label>
</div>

<style>
  .settings { display: flex; flex-direction: column; gap: 0.6rem; }
  label { display: flex; gap: 0.5rem; align-items: center; justify-content: space-between; }
  label select, label input[type='range'] { flex: 0 0 11rem; width: 11rem; }
  .lead { display: flex; gap: 0.5rem; align-items: center; }
  .lead input { cursor: pointer; }
  .chk { justify-content: flex-start; }
  .chk input { cursor: pointer; width: auto; }
</style>
