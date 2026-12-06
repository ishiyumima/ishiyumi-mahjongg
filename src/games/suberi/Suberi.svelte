<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import { canSlide, countMoves, findLines, JOKER, KINDS, N, points } from './engine'
  import { rng, randInt } from '../../core/rng'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  const S = 60, BACK_MALUS = 10
  const GAP = 28, PANEL = 96, NEXT = 56 // the preview of the next three tiles sits right of the board

  type Snap = { cells: number[]; ids: number[]; next: number[]; score: number }
  let cells = $state<number[]>([])
  let next = $state<number[]>([])
  let score = $state(0)
  let selected = $state(-1)
  let over = $state(false)
  let newRecord = $state(0)
  let undo = $state<Snap | null>(null)
  // Each tile keeps its identity in ids (moved together with cells), so only the tile that slid moves on screen.
  // (Matching tiles by kind instead swapped equal tiles around a new line, as if they rotated.)
  let ids = $state<number[]>([])
  let nextId = 0, bornFrom = $state(0) // tiles with an id from bornFrom on were just dealt: they pop in
  // in id order, so the keyed list never reorders its DOM nodes (a moved node loses its CSS transition)
  const tiles = $derived(ids.flatMap((id, i) => (id >= 0 ? [{ id, i, k: cells[i], born: id >= bornFrom }] : [])).sort((a, b) => a.id - b.id))

  const newTiles = () => Array.from({ length: 3 }, () => (rng() < 1 / 12 ? JOKER : randInt(KINDS)))

  function spawn(): void {
    bornFrom = nextId
    for (const k of next) {
      const empty = cells.flatMap((c, i) => (c < 0 ? [i] : []))
      if (!empty.length) break
      const at = empty[randInt(empty.length)]
      cells[at] = k; ids[at] = nextId++
    }
    next = newTiles()
    removeLines()
    if (!cells.some((c) => c < 0)) finish()
  }

  function removeLines(): boolean {
    const hit = findLines(cells)
    if (!hit.size) return false
    for (const i of hit) { cells[i] = -1; ids[i] = -1 }
    score += points(hit.size)
    play('select')
    return true
  }

  function finish() {
    over = true; playLost()
    newRecord = submit('suberi', score, 'score')
  }

  function newGame() {
    cells = Array(N * N).fill(-1); ids = Array(N * N).fill(-1)
    score = 0; selected = -1; over = false; newRecord = 0; undo = null
    next = newTiles(); spawn(); next = newTiles(); spawn() // start with 6 tiles, three more waiting
    undo = null
  }
  newGame()

  function click(i: number) {
    if (over) return
    if (cells[i] >= 0) { selected = i; play('select'); return }
    if (selected < 0) return
    if (!canSlide(cells, selected, i)) { play('noway'); return }
    undo = { cells: [...cells], ids: [...ids], next: [...next], score }
    cells[i] = cells[selected]; cells[selected] = -1
    ids[i] = ids[selected]; ids[selected] = -1; selected = -1; bornFrom = nextId
    if (!removeLines()) spawn()
  }

  function back() {
    if (!undo) return
    cells = undo.cells; ids = undo.ids; next = undo.next; bornFrom = nextId; score = Math.max(0, undo.score - BACK_MALUS)
    undo = null; selected = -1; over = false
  }
</script>

<GameShell {title}>
  {#snippet toolbar()}
    <span>Score {score}</span>
    <span title="Slides that complete a line now">Free moves {countMoves(cells)}</span>
    {#if best('suberi') !== undefined}<span class="best" title="Your best result">🏆 {best('suberi')}</span>{/if}
    <div class="grp"><button aria-label={`Back (−${BACK_MALUS})`} title={`Back (−${BACK_MALUS})`} onclick={back} disabled={!undo}><BtnIcon n="back" /></button>
    <button aria-label="Restart" title="Restart" onclick={newGame}><BtnIcon n="restart" /></button></div>
  {/snippet}

  <Fit w={N * S + GAP + PANEL} h={N * S}>
    <div class="board" style="width:{N * S}px;height:{N * S}px">
      {#each cells as _, i}
        <div class="cell" style="left:{(i % N) * S}px;top:{Math.floor(i / N) * S}px;width:{S}px;height:{S}px" role="presentation" onclick={() => click(i)}></div>
      {/each}
      {#each tiles as t (t.id)}
        <SmallTile kind={t.k} size={S - 6} x={(t.i % N) * S + 3} y={Math.floor(t.i / N) * S + 3} selected={selected === t.i} pop={t.born} onclick={() => click(t.i)} />
      {/each}
    </div>
    <div class="nextpanel" style="left:{N * S + GAP}px;width:{PANEL}px">
      <span class="label">Next</span>
      <div class="nextcol">
        {#each next as k, i}<SmallTile kind={k} size={NEXT} x={(PANEL - NEXT) / 2 - 8} y={i * (NEXT + 10)} />{/each}
      </div>
    </div>
  </Fit>

  {#if over}
    <Dialog title="Board full">
      <p>Score {score}{rankNote(newRecord)}</p>
      <button class="primary" onclick={newGame}>New game</button>
      {#if undo}<button onclick={back}>Back</button>{/if}
    </Dialog>
  {/if}
</GameShell>

<style>
  .board { position: absolute; left: 0; top: 0; background: rgba(0, 0, 0, 0.35); border-radius: 8px; }
  .cell { position: absolute; border: 1px solid rgba(255, 255, 255, 0.12); cursor: pointer; }
  .nextpanel { position: absolute; top: 0; padding: 0.6rem 0.5rem 0.8rem; background: rgba(0, 0, 0, 0.35); border-radius: 8px; box-sizing: border-box; }
  .label { display: block; text-align: center; font-size: 1.1rem; margin-bottom: 0.6rem; text-shadow: 0 1px 4px #000; }
  .nextcol { position: relative; height: 198px; }
</style>
