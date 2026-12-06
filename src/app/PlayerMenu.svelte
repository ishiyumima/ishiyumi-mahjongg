<script lang="ts">
  import { settings, switchPlayer, removePlayer, playerColor, setPlayerColor, PLAYER_COLORS } from '../core/settings.svelte'
  // Player name dropdown, top left: pick a name used before, add a new one, or delete one (after a confirmation).
  // locked: only the name is shown (inside a game: switching there would mix up records, saved settings and the game state)
  let { compact = false, locked = false }: { compact?: boolean; locked?: boolean } = $props()
  let open = $state(false)
  let draft = $state('')
  let coloring = $state('') // the name whose colour swatches are shown
  let root: HTMLElement

  function pick(n: string) {
    if (!settings.colors[n]) settings.colors[n] = playerColor(n) // fix the colour once the name is used
    switchPlayer(n)
    open = false
  }
  function add() {
    const n = draft.trim().slice(0, 16)
    draft = ''
    if (n.toLowerCase() === 'debug') { open = false; location.hash = '#/debug'; return } // opens the debug page; no player is added
    if (n) pick(n)
  }
  function remove(n: string) {
    if (!confirm(`Delete the name "${n}"? Its saved settings are removed; past high scores stay in the lists.`)) return
    removePlayer(n)
  }
  function away(e: MouseEvent) {
    if (open && !root.contains(e.target as Node)) open = false
  }
</script>

<svelte:window onclick={away} onkeydown={(e) => e.key === 'Escape' && (open = false)} />

{#snippet user(color: string)}
  <svg class="user" viewBox="0 0 24 24" width="1.1em" height="1.1em" fill={color} aria-hidden="true"><circle cx="12" cy="8" r="4.2" /><path d="M3.5 21c0-4.6 3.8-7.5 8.5-7.5s8.5 2.9 8.5 7.5Z" /></svg>
{/snippet}

<div class="menu" bind:this={root}>
  {#if locked}
    <span class="who locked" class:compact title="Switch the player in the main menu">{@render user(playerColor(settings.playerName))} {settings.playerName || 'Player'}</span>
  {:else}
  <button class="who" class:compact aria-expanded={open} title="Player name" onclick={() => (open = !open)}>{@render user(playerColor(settings.playerName))} {settings.playerName || 'Player'} ▾</button>
  {/if}
  {#if open}
    <div class="drop">
      {#each settings.players as n (n)}
        <div class="row hov">
          <button class="ico" aria-label={`Colour of ${n}`} title="Choose colour" onclick={() => (coloring = coloring === n ? '' : n)}>{@render user(playerColor(n))}</button>
          <button class="name" class:current={n === settings.playerName} onclick={() => pick(n)}>{n}</button>
          <button class="minus" aria-label={`Delete ${n}`} title="Delete" onclick={() => remove(n)}></button>
        </div>
        {#if coloring === n}
          <div class="swatches">
            {#each PLAYER_COLORS as c}
              <button class="sw" class:on={playerColor(n) === c} style="background:{c}" aria-label={`Colour ${c}`} onclick={() => { setPlayerColor(n, c); coloring = '' }}></button>
            {/each}
          </div>
        {/if}
      {/each}
      <form onsubmit={(e) => { e.preventDefault(); add() }}>
        <input bind:value={draft} maxlength="16" placeholder="New name" />
        <button type="submit">Add</button>
      </form>
    </div>
  {/if}
</div>

<style>
  .menu { position: relative; }
  .who { height: 3.1rem; padding: 0 0.9rem; border-radius: 10px; font-size: 1.05rem; max-width: 14rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .who.compact { height: auto; min-height: 34px; padding: 0.35rem 0.8rem; border-radius: 6px; font-size: 1rem; }
  .who.locked { display: inline-flex; align-items: center; gap: 0.3em; box-sizing: border-box; opacity: 0.85; cursor: default; }
  .drop { position: absolute; left: 0; top: calc(100% + 0.5rem); z-index: 100; width: 15rem; max-width: calc(100vw - 1.5rem); background: var(--panel); backdrop-filter: blur(6px); border: 1px solid var(--accent); border-radius: 10px; padding: 0.6rem; display: flex; flex-direction: column; gap: 0.4rem; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6); }
  .user { vertical-align: -0.2em; }
  .ico { flex: none; width: 2rem; padding: 0; text-align: center; }
  .swatches { display: flex; flex-wrap: wrap; gap: 0.35rem; padding: 0.2rem 0.3rem 0.4rem; }
  .sw { width: 1.4rem; height: 1.4rem; min-height: 0; padding: 0; border-radius: 50%; border: 2px solid transparent; }
  .sw.on { border-color: #fff; }
  .row { display: flex; gap: 0.4rem; align-items: center; }
  .name { flex: 1; text-align: left; }
  .name.current { border-color: var(--accent); font-weight: bold; }
  form { display: flex; gap: 0.4rem; }
  form input { flex: 1; min-width: 0; }
</style>
