<script lang="ts">
  import { asset, smallsets } from '../core/settings.svelte'
  import DebugNav from './DebugNav.svelte'
  // Debug page: every small tile set (7 pictures and the joker), to check them by eye.
  let numbers = $state(true)
</script>

<div class="page">
  <DebugNav current="small" />
  <h1>Small tiles <small>{smallsets.length} sets</small></h1>
  <label class="chk"><input type="checkbox" bind:checked={numbers} /> Show picture numbers (cell 7 is the joker)</label>

  {#each smallsets as s (s.id)}
    {@const n = (s as { cells?: number }).cells ?? 8}
    <section>
      <h3>{s.id} <small>{s.file}</small></h3>
      <div class="small">
        {#each Array(n) as _, i}
          <div class="cell" title="{i}: {i === 7 ? 'joker' : 'picture ' + (i < 7 ? i + 1 : i)}" style="background-image:url({asset('small/' + s.file)});background-size:{n * 100}% 100%;background-position:{(i * 100) / (n - 1)}% 0">
            {#if numbers}<span>{i}</span>{/if}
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
  .small { display: grid; grid-template-columns: repeat(9, 6rem); gap: 6px; }
  .cell { position: relative; aspect-ratio: 1; background-repeat: no-repeat; border-radius: 4px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.6); }
  .cell span { position: absolute; right: 2px; bottom: 1px; font-size: 0.65rem; line-height: 1; padding: 1px 3px; border-radius: 3px; background: rgba(0, 0, 0, 0.65); color: #fff; }
  @media (max-width: 800px) { .small { grid-template-columns: repeat(4, 6rem); } }
</style>
