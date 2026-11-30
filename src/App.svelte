<script lang="ts">
  import { currentBackground, asset, settings } from './core/settings.svelte'
  import Home from './app/Home.svelte'
  import Start from './app/Start.svelte'
  import Cat from './app/Cat.svelte'
  import { catFriend } from './app/cat'
  import SoundsDebug from './app/SoundsDebug.svelte'
  import Debug from './app/Debug.svelte'
  import DebugSmall from './app/DebugSmall.svelte'
  import DebugCat from './app/DebugCat.svelte'
  import DebugBackgrounds from './app/DebugBackgrounds.svelte'
  import Records from './app/Records.svelte'
  import ConsentBanner from './app/ConsentBanner.svelte'
  import { games } from './games/registry'
  import Solitaire from './games/solitaire/Solitaire.svelte'
  import SolitaireMenu from './games/solitaire/SolitaireMenu.svelte'
  import Suiro from './games/suiro/Suiro.svelte'
  import Memory from './games/memory/Memory.svelte'
  import Mure from './games/mure/Mure.svelte'
  import Suberi from './games/suberi/Suberi.svelte'
  import Ochimono from './games/ochimono/Ochimono.svelte'
  import Irekae from './games/irekae/Irekae.svelte'
  import Sudoku from './games/sudoku/Sudoku.svelte'
  import Go from './games/go/Go.svelte'
  import Yumi from './games/yumi/Yumi.svelte'

  let hash = $state(location.hash)
  $effect(() => {
    const on = () => (hash = location.hash)
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  })
  const route = $derived(hash.replace(/^#\/?/, '').split('?')[0])
  const [routeGame, routeSub] = $derived(route.split('/'))
  const game = $derived(games.find((g) => g.id === routeGame))

  $effect(() => {
    document.body.style.backgroundImage = `url("${asset('backgrounds/' + currentBackground().file)}")`
    document.title = game ? `${game.title} – Ishiyumi` : 'Ishiyumi'
  })
</script>

{#if routeGame === 'sounds'}
  <SoundsDebug />
{:else if routeGame === 'debug'}
  {#if routeSub === 'small'}<DebugSmall />{:else if routeSub === 'cat'}<DebugCat />{:else if routeSub === 'backgrounds'}<DebugBackgrounds />{:else}<Debug />{/if}
{:else if routeGame === 'records'}
  <Records initial={routeSub} />
{:else if game}
  {#key game.id}
    {#if game.id === 'solitaire'}
      {#if routeSub === 'classic'}<Solitaire mode="classic" title="Solitaire – Classic layout" />
      {:else if routeSub === '2p'}<Solitaire mode="two" title="Solitaire – 2 Players" />
      {:else if routeSub === 'custom'}<Solitaire mode="custom" title="Solitaire – Custom game" />
      {:else}<SolitaireMenu title={game.title} />{/if}
    {:else if game.id === 'suiro'}<Suiro title={game.title} />
    {:else if game.id === 'memory'}<Memory title={game.title} />
    {:else if game.id === 'mure'}<Mure title={game.title} />
    {:else if game.id === 'suberi'}<Suberi title={game.title} />
    {:else if game.id === 'ochimono'}<Ochimono title={game.title} />
    {:else if game.id === 'irekae'}<Irekae title={game.title} />
    {:else if game.id === 'sudoku'}<Sudoku title={game.title} />
    {:else if game.id === 'yumi'}<Yumi title={game.title} />
    {:else if game.id === 'go'}<Go title={game.title} />{/if}
  {/key}
{:else if routeGame === 'menu'}
  <Home />
{:else}
  <Start />
{/if}

<ConsentBanner />
<!-- not on the cat debug page: there the animations are shown by hand -->
{#if catFriend(settings.playerName) && settings.cat && !(routeGame === 'debug' && routeSub === 'cat')}<Cat />{/if}
