<script lang="ts">
  import BackLink from './BackLink.svelte'
  // Header of the debug pages: back, and tabs between the pages. Tabs replace the history entry, so "Back"
  // always returns to the page you came from, however often you switched tabs.
  let { current }: { current: 'tiles' | 'small' | 'cat' | 'backgrounds' | 'sounds' } = $props()
  const tabs = [['tiles', 'Big tiles', '#/debug'], ['small', 'Small tiles', '#/debug/small'], ['backgrounds', 'Backgrounds', '#/debug/backgrounds'], ['cat', 'Cat', '#/debug/cat'], ['sounds', 'Sounds', '#/sounds']] as const
  const go = (e: MouseEvent, href: string) => { e.preventDefault(); location.replace(href) }
</script>

<div class="head">
  <BackLink />
  <nav aria-label="Debug pages">
    {#each tabs as [id, label, href]}
      <a class="tab" class:on={id === current} {href} aria-current={id === current ? 'page' : undefined} onclick={(e) => go(e, href)}>{label}</a>
    {/each}
  </nav>
</div>

<style>
  .head { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
  nav { display: flex; gap: 0.4rem; }
  .tab { text-decoration: none; padding: 0.3rem 0.9rem; border-radius: 999px; border: 1px solid var(--edge); background: #4a3a24; color: var(--text); }
  .tab:hover { background: #6b5634; }
  .tab.on { background: #7d5e2a; border-color: var(--accent); }
</style>
