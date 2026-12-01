<script lang="ts">
  // Shown before a game starts: one big card per difficulty level.
  import type { Snippet } from 'svelte'
  import { menuSound } from './menuSound'
  let { options, onpick, heading = 'Choose a level', before }: {
    options: { id: string; title: string; desc?: string; best?: string }[]
    onpick: (id: string) => void
    heading?: string
    before?: Snippet
  } = $props()
</script>

<div class="pick">
  <h2>{heading}</h2>
  {@render before?.()}
  <div class="row">
    {#each options as o}
      <button class="opt" onclick={() => onpick(o.id)} use:menuSound>
        <strong>{o.title}</strong>
        {#if o.desc}<span>{o.desc}</span>{/if}
        {#if o.best}<small>Best {o.best}</small>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .pick { margin: auto; display: flex; flex-direction: column; align-items: center; gap: 1rem; background: var(--panel); border: 1px solid var(--edge); border-radius: 12px; padding: 1.5rem 2rem; max-width: 40rem; }
  h2 { margin: 0; }
  .row { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
  .opt { display: flex; flex-direction: column; gap: 0.4rem; align-items: center; width: 14rem; padding: 1rem; text-align: center; }
  .opt strong { font-size: 1.2rem; }
  .opt span { font-size: 0.9rem; opacity: 0.85; }
  @media (max-width: 700px), (max-height: 500px) { .pick { padding: 0.8rem 1rem; gap: 0.6rem; } .row { gap: 0.6rem; } .opt { width: min(14rem, 42vw); padding: 0.6rem; } }
  .opt small { opacity: 0.65; }
</style>
