<script lang="ts">
  import Icon from './Icon.svelte'
  import Corners from './Corners.svelte'
  import { games } from '../games/registry'
  import { menuSound } from '../core/menuSound'
</script>

<div class="page">
  <Corners />
  <div class="home">
  <h1>Ishiyumi</h1>
  <div class="grid">
    {#each games as g}
      <a class="card" href={'#/' + g.id} use:menuSound>
        <Icon id={g.id} />
        <strong>{g.title}</strong>
        <span class="blurb">{g.blurb}</span>
      </a>
    {/each}
  </div>
</div>
</div>

<style>
  .page { min-height: 100%; display: flex; flex-direction: column; }
  .home { flex: 1; width: 100%; max-width: 84rem; margin: 0 auto; padding: 1.5rem 1rem 2rem; display: flex; flex-direction: column; justify-content: center; }
  h1 { text-align: center; font-size: 3.6rem; letter-spacing: 0.04em; margin: 0.5rem 0 3.4rem; text-shadow: 0 2px 10px #000, 0 0 3px #000; }
  @media (max-width: 700px), (max-height: 500px) { .home { padding-top: 3.2rem; } h1 { font-size: 2.2rem; margin: 0 0 1.2rem; } .card { padding: 0.7rem 0.6rem; } }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 1rem; }
  @media (min-width: 1100px) { .grid { grid-template-columns: repeat(5, 1fr); } } /* 10 games: 2 rows of 5 */
  .card {
    display: flex; flex-direction: column; align-items: center; gap: 0.5rem; text-align: center; text-decoration: none; color: var(--text);
    background: var(--panel); border: 1px solid var(--edge); border-radius: 10px; padding: 1.1rem 0.9rem;
    transition: transform 0.1s, border-color 0.1s;
  }
  .card:hover, .card:focus-visible { transform: translateY(-3px); border-color: var(--accent); outline: none; }
  strong { font-size: 1.1rem; }
  .blurb { font-size: 0.88rem; opacity: 0.8; }
</style>
