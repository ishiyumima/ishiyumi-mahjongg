<script lang="ts">
  import { asset, tilesets } from '../core/settings.svelte'
  import DebugNav from './DebugNav.svelte'
  // Debug page (type "debug" as the player name): every big tile set, to check them by eye (the small ones: #/debug/small).
  let numbers = $state(true)
  const suit = (name: string, i: number) => `${name} ${(i % 9) + 1}`
  const label = (k: number) => k < 9 ? suit('Circles', k) : k < 18 ? suit('Bamboo', k) : k < 27 ? suit('Characters', k)
    : k < 31 ? ['Winter', 'Spring', 'Summer', 'Autumn'][k - 27] : k < 35 ? ['North', 'South', 'East', 'West'][k - 31]
    : k < 40 ? ['Bamboo flower', 'Plum', 'Chrysanthemum', 'Orchid'][k - 36] : ['Green dragon', 'White dragon', 'Red dragon'][k - 40]
  const kinds = Array.from({ length: 45 }, (_, k) => k) // the 9 x 5 grid as on the sheet; 35, 43 and 44 are unused
</script>

<div class="page">
  <DebugNav current="tiles" />
  <h1>Big tiles <small>{tilesets.length} sets</small></h1>
  <label class="chk"><input type="checkbox" bind:checked={numbers} /> Show kind numbers (cell index; the tooltip names the kind)</label>

  {#each tilesets as t (t.id)}
    <section>
      <h3>{t.id} <small>{t.file} · {t.w} × {t.h} per tile</small></h3>
      <div class="big">
        {#each kinds as k}
          <div class="cell" class:unused={k === 35 || k > 42} title="{k}: {label(k)}"
            style="aspect-ratio:{t.w}/{t.h};background-image:url({asset('tilesets/' + t.file)});background-position:{((k % 9) * 100) / 8}% {(Math.floor(k / 9) * 100) / 4}%">
            {#if numbers}<span>{k}</span>{/if}
          </div>
        {/each}
      </div>
    </section>
  {/each}
</div>

<style>
  .page { max-width: 62rem; margin: 1rem auto; padding: 1.2rem 1.4rem 2rem; background: rgba(18, 14, 10, 0.88); border-radius: 12px; }
  h1 { margin: 0.8rem 0 0; font-size: 1.5rem; }
  h1 small { opacity: 0.6; font-weight: normal; font-size: 1rem; }
  h3 { margin: 0.9rem 0 0.4rem; font-size: 1.05rem; }
  h3 small { opacity: 0.6; font-weight: normal; margin-left: 0.5rem; }
  .chk { display: flex; gap: 0.5rem; align-items: center; margin-top: 0.8rem; }
  .big { display: grid; grid-template-columns: repeat(9, 1fr); gap: 5px; }
  .cell { position: relative; background-size: 900% 500%; background-repeat: no-repeat; border-radius: 4px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.6); }
  .cell.unused { visibility: hidden; }
  .cell span { position: absolute; right: 2px; bottom: 1px; font-size: 0.65rem; line-height: 1; padding: 1px 3px; border-radius: 3px; background: rgba(0, 0, 0, 0.65); color: #fff; }
</style>
