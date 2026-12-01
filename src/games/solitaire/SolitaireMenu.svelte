<script lang="ts">
  import GameShell from '../../app/GameShell.svelte'
  import Icon from '../../app/Icon.svelte'
  import LayoutThumb from './LayoutThumb.svelte'
  import layouts from '../../content/layouts.json'
  import { menuSound } from '../../core/menuSound'
  let { title }: { title: string } = $props()
  const classic = layouts.find((l) => l.id === 'Traditional')!
  const samples = layouts.filter((l) => l !== classic).slice(0, 4).map((l) => l.tiles)
</script>

<GameShell {title}>
  <div class="menu">
    <h2>Solitaire</h2>
    <div class="row">
      <a class="card" href="#/solitaire/classic" use:menuSound>
        <span class="pic"><LayoutThumb tiles={classic.tiles} w={120} h={76} /></span>
        <strong>Start</strong>
        <span>The classic layout. A new deal every game.</span>
      </a>
      <a class="card" href="#/solitaire/2p" use:menuSound>
        <span class="pic"><Icon id="solitaire-2p" /></span>
        <strong>Two players</strong>
        <span>Take turns on one board: race the clock or score points.</span>
      </a>
      <a class="card" href="#/solitaire/custom" use:menuSound>
        <span class="pic minis">{#each samples as t}<LayoutThumb tiles={t} w={58} h={38} />{/each}</span>
        <strong>Custom game</strong>
        <span>More layouts, or load your own .lay file.</span>
      </a>
    </div>
  </div>
</GameShell>

<style>
  .menu { margin: auto; display: flex; flex-direction: column; align-items: center; gap: 1rem; }
  h2 { margin: 0; text-shadow: 0 2px 6px #000; }
  .row { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
  .card { width: 14rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; text-align: center; text-decoration: none; color: var(--text); background: var(--panel); border: 1px solid var(--edge); border-radius: 10px; padding: 1rem 0.9rem; transition: transform 0.1s, border-color 0.1s; }
  .card:hover, .card:focus-visible { transform: translateY(-3px); border-color: var(--accent); outline: none; }
  .card strong { font-size: 1.15rem; }
  .card span:last-child { font-size: 0.88rem; opacity: 0.8; }
  @media (max-width: 700px), (max-height: 500px) { .card { width: min(14rem, 42vw); padding: 0.6rem; } }
  .pic { display: block; height: 84px; }
  .minis { display: grid; grid-template-columns: 58px 58px; gap: 4px; }
</style>
