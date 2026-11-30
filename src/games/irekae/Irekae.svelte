<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { adjacent, findLines, findMove, N, newBoard, points, refill, swapWorks } from './engine'
  import { rng } from '../../core/rng'
  import { play } from '../../core/sound'
  import { best, submit } from '../../core/records'

  let { title }: { title: string } = $props()
  const S = 64, BACK_MALUS = 10

  let kinds = $state(6)
  let picking = $state(true)
  let cells = $state<number[]>([])
  let score = $state(0)
  let selected = $state(-1)
  let flash = $state<Set<number>>(new Set())
  let hint = $state<number[]>([])
  let notice = $state('')
  let undo = $state<{ cells: number[]; score: number } | null>(null)
  let busy = false
  let gen = 0
  let from = -1 // cell where a drag started
  let board: HTMLDivElement

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const key = () => 'irekae:' + kinds

  /** Irekae never ends, so the score goes into the top 10 when the game is left, restarted or changed. */
  function bank() {
    if (score > 0) submit(key(), score, 'score')
    score = 0
  }

  $effect(() => () => bank()) // leaving the page

  function newGame(k = kinds) {
    bank()
    gen++
    kinds = k; picking = false
    cells = newBoard(k, rng)
    score = 0; selected = -1; flash = new Set(); hint = []; notice = ''; undo = null; busy = false
  }

  /** Remove lines, refill, and repeat while the fall makes new lines (chain reactions score more). */
  async function resolve() {
    const g = ++gen
    busy = true
    for (let chain = 0; ; chain++) {
      const m = findLines(cells)
      if (!m.size) break
      flash = m; play('select')
      await sleep(260)
      if (g !== gen) return
      score += points(m.size, chain)
      for (const i of m) cells[i] = -1
      flash = new Set()
      refill(cells, kinds, rng)
      await sleep(180)
      if (g !== gen) return
    }
    if (!findMove(cells)) {
      notice = 'No more moves – new tiles'; play('nomoves')
      cells = newBoard(kinds, rng)
      setTimeout(() => (notice = ''), 2500)
    }
    busy = false
  }

  function trySwap(a: number, b: number) {
    selected = -1; hint = []
    if (busy) return
    if (!adjacent(a, b) || !swapWorks(cells, a, b)) { play('noway'); return } // a move that makes no line is refused
    undo = { cells: [...cells], score }
    ;[cells[a], cells[b]] = [cells[b], cells[a]]
    resolve()
  }

  function cellAt(e: PointerEvent): number {
    const r = board.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) / r.width) * N), y = Math.floor(((e.clientY - r.top) / r.height) * N)
    return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x
  }
  function down(e: PointerEvent) { from = cellAt(e) }
  function up(e: PointerEvent) {
    const to = cellAt(e)
    if (from < 0 || to < 0 || busy) { from = -1; return }
    if (to !== from) trySwap(from, to) // dragged onto a neighbour
    else if (selected < 0) { selected = to; play('select') } // plain click: pick, then click a neighbour
    else if (selected === to) selected = -1
    else if (adjacent(selected, to)) trySwap(selected, to)
    else { selected = to; play('select') }
    from = -1
  }

  function showHint() {
    const m = findMove(cells)
    if (m && !busy) { hint = [...m]; setTimeout(() => (hint = []), 1500) }
  }
  function back() {
    if (!undo || busy) return
    gen++
    cells = undo.cells; score = Math.max(0, undo.score - BACK_MALUS)
    undo = null; selected = -1; flash = new Set()
  }
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Score {score}</span>
      {#if best(key()) !== undefined}<span class="best" title="Your best result">🏆 {best(key())}</span>{/if}
      <div class="grp"><button aria-label="Hint" title="Hint" onclick={showHint}><BtnIcon n="hint" /></button>
      <button aria-label={`Back (−${BACK_MALUS})`} title={`Back (−${BACK_MALUS})`} onclick={back} disabled={!undo || busy}><BtnIcon n="back" /></button>
      <button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => { bank(); picking = true }}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(Number(id))} options={[
      { id: '6', title: 'Easy', desc: '6 different tiles.', best: best('irekae:6')?.toString() },
      { id: '7', title: 'Hard', desc: '7 different tiles: more interesting, harder to line up.', best: best('irekae:7')?.toString() },
    ]} />
  {:else}
    <Fit w={N * S} h={N * S}>
      <div class="board" bind:this={board} role="presentation" onpointerdown={down} onpointerup={up}>
        {#each cells as k, i}
          <SmallTile kind={k} size={S - 4} x={(i % N) * S + 2} y={Math.floor(i / N) * S + 2} selected={selected === i} flash={flash.has(i)} glow={hint.includes(i)} />
        {/each}
      </div>
    </Fit>
    {#if notice}<div class="notice">{notice}</div>{/if}
  {/if}
</GameShell>

<style>
  .board { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.35); border-radius: 8px; touch-action: none; }
  .notice { position: absolute; left: 50%; top: 1rem; transform: translateX(-50%); background: var(--panel); border: 1px solid var(--accent); border-radius: 8px; padding: 0.5rem 1rem; z-index: 2500; }
</style>
