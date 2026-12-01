<script lang="ts">
  import type { Snippet } from 'svelte'
  import BtnIcon from './BtnIcon.svelte'
  import PlayerMenu from './PlayerMenu.svelte'
  import SettingsMenu from './SettingsMenu.svelte'
  // Frame around every game: breadcrumbs (Menu › [parent] › this page), a toolbar slot, settings, then the play area.
  // back: the parent page, if this is a sub page of a game.
  const gid = location.hash.replace(/^#\/?/, '').split('/')[0] // this game, so the high scores open on it
  let { title, toolbar, children, back }: { title: string; toolbar?: Snippet; children: Snippet; back?: { href: string; label: string } } = $props()
</script>

<div class="shell">
  <header>
    <PlayerMenu compact />
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="#/menu"><BtnIcon n="menu" />Menu</a>
      {#if back}<span aria-hidden="true">›</span><a href={back.href}>{back.label}</a>{/if}
      <span aria-hidden="true">›</span>
      <h1 aria-current="page">{back ? title.replace(back.label + ' – ', '') : title}</h1>
    </nav>
    <div class="tools">{@render toolbar?.()}</div>
    <a class="hs" href={'#/records/' + gid} title="High scores" aria-label="High scores"><BtnIcon n="trophy" /></a>
    <SettingsMenu compact />
  </header>
  <main>{@render children()}</main>
</div>

<style>
  .shell { display: flex; flex-direction: column; height: 100%; }
  header { display: flex; flex-wrap: wrap; gap: 0.4rem 0.8rem; align-items: center; padding: 0.5rem 0.9rem; background: var(--panel); border-bottom: 1px solid var(--edge); }
  h1 { font-size: 1.1rem; margin: 0; }
  .tools { flex: 1; display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
  /* the status texts of a game (Time, Score, Best ...): compact pills, set apart from the buttons */
  .tools > :global(span:not(.stone)) { font-weight: 600; font-variant-numeric: tabular-nums; padding: 0.15rem 0.6rem; border-radius: 999px; background: rgba(255, 255, 255, 0.08); }
  .tools > :global(span.best) { color: var(--accent); }
  .tools > :global(span + button), .tools > :global(span + .grp) { margin-left: 1.1rem; } /* about half a button */
  .hs { margin-left: 0.3rem; }
  .tools :global(.grp) { display: flex; gap: 0.3rem; align-items: center; }
  .tools :global(.grp .bi) { margin: 0; }
  .crumbs { min-width: 0; display: flex; align-items: center; gap: 0.45rem; white-space: nowrap; }
  .crumbs a { text-decoration: none; padding: 0.3rem 0.2rem; opacity: 0.85; }
  .crumbs a:hover { opacity: 1; text-decoration: underline; }
  .hs { display: grid; place-items: center; min-height: 34px; box-sizing: border-box; padding: 0 0.7rem; border-radius: 6px; background: #4a3a24; border: 1px solid var(--edge); color: var(--accent); }
  .hs:hover { background: #6b5634; }
  .hs :global(.bi) { margin: 0; }
  .crumbs span { opacity: 0.5; }
  @media (max-width: 700px), (max-height: 500px) { header { padding: 0.3rem 0.5rem; gap: 0.3rem 0.5rem; } main { padding: 0.3rem; } h1 { font-size: 1rem; } }
  main { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0.6rem; position: relative; overflow: auto; } /* menus taller than the screen scroll; their margin:auto keeps them centred otherwise */
</style>
