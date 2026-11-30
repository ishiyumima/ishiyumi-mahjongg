<script lang="ts">
  import layouts from '../content/layouts.json'
  import { allRecords, fmtTime, TOP, top } from '../core/records'
  import { consent } from '../core/consent.svelte'
  import { menuSound } from '../core/menuSound'
  let { initial = '' }: { initial?: string } = $props() // a game id: open on that game and go back to it

  type Kind = 'time' | 'score' | 'margin'
  type V = { id: string; label: string; key: string }
  type G = { id: string; title: string; note: string; kind: Kind; variants: () => V[]; dropdown?: boolean }

  const pair = (game: string, labels: [string, string][]): V[] => labels.map(([id, label]) => ({ id, label, key: `${game}:${id}` }))
  const EH: [string, string][] = [['easy', 'Easy'], ['hard', 'Hard']]

  const games: G[] = [
    {
      id: 'solitaire', title: 'Solitaire', note: 'Best times per layout', kind: 'time', dropdown: true,
      // the classic layout first, then every other layout that has a result
      variants: () => layouts
        .filter((l) => l.id === 'Traditional' || top(`solitaire:${l.id}`).length)
        .sort((a, b) => (a.id === 'Traditional' ? -1 : b.id === 'Traditional' ? 1 : 0))
        .map((l) => ({ id: l.id, label: l.id === 'Traditional' ? 'Classic layout' : l.title, key: `solitaire:${l.id}` }))
        // uploaded layouts: found by their keys, named after the file's title
        .concat(Object.keys(allRecords()).filter((k) => k.startsWith('solitaire:custom:') && top(k).length)
          .map((k) => ({ id: k, label: k.slice('solitaire:custom:'.length, k.lastIndexOf('#')) + ' (yours)', key: k }))),
    },
    { id: 'suiro', title: 'Suiro', note: 'Best times', kind: 'time', variants: () => pair('suiro', EH) },
    { id: 'memory', title: 'Memory', note: 'Best times', kind: 'time', variants: () => pair('memory', [['easy', 'Easy (32)'], ['hard', 'Hard (60)']]) },
    { id: 'mure', title: 'Mure', note: 'Highest scores', kind: 'score', variants: () => pair('mure', EH) },
    { id: 'suberi', title: 'Suberi', note: 'Highest scores', kind: 'score', variants: () => [{ id: 'all', label: 'Score', key: 'suberi' }] },
    { id: 'ochimono', title: 'Ochimono', note: 'Highest scores', kind: 'score', variants: () => [{ id: 'all', label: 'Score', key: 'ochimono' }] },
    { id: 'irekae', title: 'Irekae', note: 'Highest scores', kind: 'score', variants: () => pair('irekae', [['6', 'Easy (6 tiles)'], ['7', 'Hard (7 tiles)']]) },
    { id: 'sudoku', title: 'Mahjongg Sudoku', note: 'Best times (a hint adds 30 s)', kind: 'time', variants: () => pair('sudoku', [['easy', 'Easy 6 × 6'], ['medium', 'Medium'], ['hard', 'Hard'], ['expert', 'Expert']]) },
    { id: 'yumi', title: 'Yumi', note: 'Highest scores', kind: 'score', variants: () => pair('yumi', EH) },
    {
      id: 'go', title: 'Go', note: 'Biggest winning margins', kind: 'margin',
      variants: () => [9, 13, 19].flatMap((n) => (['easy', 'medium', 'hard'] as const).map((l) => ({ id: `${n}${l}`, label: `${n} × ${n} · ${l[0].toUpperCase()}${l.slice(1)}`, key: `go${n}:${l}` }))),
    },
  ]

  // open the first game that has any result, else the first one
  const hasAny = (g: G) => g.variants().some((v) => top(v.key).length)
  let gameId = $state((games.find((g) => g.id === initial) ?? games.find(hasAny) ?? games[0]).id)
  let chosen = $state<Record<string, string>>({})

  const game = $derived(games.find((g) => g.id === gameId)!)
  const variants = $derived(game.variants())
  const variant = $derived(variants.find((v) => v.id === chosen[gameId]) ?? variants.find((v) => top(v.key).length) ?? variants[0])
  const entries = $derived(top(variant.key))

  const count = (g: G) => g.variants().reduce((n, v) => n + top(v.key).length, 0)
  const value = (v: number, k: Kind) => (k === 'time' ? fmtTime(v) : k === 'margin' ? `+${v}` : v.toLocaleString())
  const when = (d: number) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '')
</script>

<div class="wrap">
<div class="page">
  <div class="head">
    <a class="back" href={initial && games.some((g) => g.id === initial) ? `#/${initial}` : '#/menu'}>← {games.find((g) => g.id === initial)?.title ?? 'Menu'}</a>
    <h1>High scores</h1>
    <span></span>
  </div>
  {#if consent.value !== 'yes'}
    <p class="note">Saving is off, so results are only kept until you close the page. Allow saving in the settings menu (⚙) to keep them.</p>
  {/if}

  <div class="layout">
    <nav aria-label="Games">
      {#each games as g}
        <button class="nav" class:active={g.id === gameId} onclick={() => (gameId = g.id)} use:menuSound>
          <span>{g.title}</span>
          {#if count(g)}<small>{count(g)}</small>{/if}
        </button>
      {/each}
    </nav>

    <section class="panel">
      <h2>{game.title}</h2>
      <p class="sub">{game.note}</p>

      {#if game.dropdown}
        <select bind:value={chosen[gameId]} aria-label="Layout">
          {#each variants as v}<option value={v.id} selected={v.id === variant.id}>{v.label}</option>{/each}
        </select>
      {:else if variants.length > 1}
        <div class="pills">
          {#each variants as v}
            <button class="pill" class:active={v.id === variant.id} onclick={() => (chosen[gameId] = v.id)}>{v.label}</button>
          {/each}
        </div>
      {/if}

      <ol class="table">
        {#each Array(TOP) as _, i}
          {@const e = entries[i]}
          <li class:empty={!e} class:first={i === 0 && !!e}>
            <span class="rank r{i + 1}">{i + 1}</span>
            <span class="name">{e ? e.n || 'Player' : '–'}</span>
            <strong class="val">{e ? value(e.v, game.kind) : ''}</strong>
            <span class="date">{e ? when(e.d) : ''}</span>
          </li>
        {/each}
      </ol>
      {#if !entries.length}<p class="none">No result yet. Play a round to get on the list.</p>{/if}
    </section>
  </div>
</div>
</div>

<style>
  .wrap { min-height: 100%; display: flex; align-items: center; justify-content: center; padding: 1rem; box-sizing: border-box; }
  .page { width: 100%; max-width: 62rem; padding: 1.2rem 1.4rem 1.6rem; background: rgba(18, 14, 10, 0.82); border-radius: 12px; }
  .head { display: grid; grid-template-columns: 1fr auto 1fr; align-items: baseline; }
  .back { text-decoration: none; }
  h1 { margin: 0; font-size: 1.7rem; text-align: center; }
  .note { margin: 0.6rem 0 0; opacity: 0.85; font-size: 0.9rem; }
  .layout { display: grid; grid-template-columns: 13rem 1fr; gap: 1.2rem; margin-top: 1rem; align-items: start; }

  nav { display: flex; flex-direction: column; gap: 0.3rem; }
  .nav { display: flex; justify-content: space-between; align-items: center; text-align: left; background: transparent; border-color: transparent; padding: 0.45rem 0.8rem; }
  .nav small { opacity: 0.6; background: rgba(255, 255, 255, 0.1); border-radius: 999px; padding: 0 0.5rem; }
  .nav:hover { background: rgba(255, 255, 255, 0.07); }
  .nav.active { background: #4a3a24; border-color: var(--accent); }

  .panel { background: var(--panel); border: 1px solid var(--edge); border-radius: 12px; padding: 1rem 1.2rem 1.2rem; min-height: 28rem; }
  h2 { margin: 0; font-size: 1.4rem; }
  .sub { margin: 0.1rem 0 0.8rem; opacity: 0.7; font-size: 0.9rem; }
  .pills { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.8rem; }
  .pill { border-radius: 999px; padding: 0.25rem 0.9rem; font-size: 0.9rem; }
  .pill.active { background: #7d5e2a; border-color: var(--accent); }
  select { margin-bottom: 0.8rem; max-width: 100%; }

  .table { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.25rem; }
  li { display: grid; grid-template-columns: 2.4rem 1fr auto 7.5rem; align-items: center; gap: 0.8rem; padding: 0.4rem 0.7rem; border-radius: 8px; background: rgba(255, 255, 255, 0.04); }
  li:nth-child(even) { background: rgba(255, 255, 255, 0.07); }
  li.first { background: rgba(224, 189, 120, 0.16); outline: 1px solid rgba(224, 189, 120, 0.5); }
  li.empty { opacity: 0.38; }
  .rank { width: 1.7rem; height: 1.7rem; display: grid; place-items: center; border-radius: 50%; font-size: 0.85rem; font-weight: 600; background: rgba(255, 255, 255, 0.1); }
  .r1 { background: #e0bd78; color: #2a1f10; }
  .r2 { background: #b9bdc4; color: #25272b; }
  .r3 { background: #b88458; color: #2a1c10; }
  li.empty .rank { background: transparent; border: 1px dashed rgba(255, 255, 255, 0.3); }
  .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .val { font-size: 1.15rem; font-variant-numeric: tabular-nums; }
  .date { text-align: right; font-size: 0.82rem; opacity: 0.65; }
  .none { margin: 0.9rem 0 0; opacity: 0.7; font-size: 0.9rem; }

  @media (max-width: 720px) {
    .layout { grid-template-columns: 1fr; }
    nav { flex-direction: row; overflow-x: auto; padding-bottom: 0.3rem; }
    .nav { white-space: nowrap; }
    li { grid-template-columns: 2.2rem 1fr auto; }
    .date { display: none; }
  }
</style>
