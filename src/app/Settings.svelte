<script lang="ts">
  import { settings, save, tilesets, smallsets, backgrounds, tracks, cardBacks } from '../core/settings.svelte'
  import { allow, consent, decline } from '../core/privacy'
  import { catFriend } from './cat'
</script>

<div class="settings">
  <label>Tiles
    <select bind:value={settings.tileset} onchange={save}>
      {#each tilesets as t}<option value={t.id}>{t.id}</option>{/each}
    </select>
  </label>
  <label>Small tiles
    <select bind:value={settings.smallSet} onchange={save}>
      {#each smallsets as t}<option value={t.id}>{t.id}</option>{/each}
    </select>
  </label>
  <label>Memory cards
    <select bind:value={settings.cardBack} onchange={save}>
      {#each cardBacks as c}<option value={c.id}>{c.title}</option>{/each}
    </select>
  </label>
  <label>Background
    <select bind:value={settings.background} onchange={save}>
      {#each backgrounds as b}<option value={b.id}>{b.id}</option>{/each}
    </select>
  </label>
  <label class="chk" title="Solitaire: tiles that cannot be played yet are shown darker"><input type="checkbox" bind:checked={settings.highlightFree} onchange={save} /> Darken blocked tiles</label>
  <label title="How dark the shadow is that a tile casts on the tiles below it">Tile shadow
    <input type="range" min="0" max="2" step="0.1" bind:value={settings.shadow} onchange={save} />
  </label>
  {#if catFriend(settings.playerName)}
    <label class="chk" title="The cat that now and then walks along the bottom edge"><input type="checkbox" bind:checked={settings.cat} onchange={save} /> Cat</label>
  {/if}
  <label class="chk"><input type="checkbox" bind:checked={settings.sound} onchange={save} /> Sound</label>
  <label class="chk"><input type="checkbox" bind:checked={settings.music} onchange={save} /> Music</label>
  <label>Track
    <select bind:value={settings.track} onchange={save}>
      {#each tracks as t}<option value={t.id}>{t.title}</option>{/each}
    </select>
  </label>
  <label class="chk" title="Keeps high scores and settings in this browser only. Switching off deletes them.">
    <input type="checkbox" checked={consent.value === 'yes'} onchange={(e) => (e.currentTarget.checked ? allow() : decline())} />
    Remember high scores and settings
  </label>
  <label>Volume
    <input type="range" min="0" max="1" step="0.05" bind:value={settings.volume} onchange={save} />
  </label>
</div>

<style>
  .settings { display: flex; flex-direction: column; gap: 0.6rem; }
  label { display: flex; gap: 0.5rem; align-items: center; justify-content: space-between; }
  label select, label input[type='range'] { flex: 0 0 11rem; width: 11rem; }
  .chk { justify-content: flex-start; }
  .chk input { cursor: pointer; width: auto; }
</style>
