<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { clear, deal, group, hasMoves, moves, remaining, type Grid } from './engine'
  import { rng } from '../../core/rng'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  type Level = 'easy' | 'hard'
  const W = 15, H = 10, S = 44

  let level = $state<Level>('easy')
  let picking = $state(true)
  let grid = $state<Grid>({ w: W, h: H, cells: [] })
  let over = $state(false)
  let newRecord = $state(0)
  let hover = $state(-1)
  let ids = $state<number[]>([]) // the identity of the tile in each cell, moved by the engine like the cells, so every tile falls on its own
  // in id order, so the keyed list never reorders its DOM nodes (a moved node loses its CSS transition)
  const tiles = $derived(ids.flatMap((id, i) => (id >= 0 ? [{ id, i, k: grid.cells[i] }] : [])).sort((a, b) => a.id - b.id))

  function newGame(l: Level = level) {
    level = l; picking = false
    grid = deal(W, H, l === 'easy' ? 4 : 6, rng)
    ids = grid.cells.map((_, i) => i)
    over = false; newRecord = 0; hover = -1
  }
  const lit = $derived(new Set(hover >= 0 ? group(grid, hover % W, Math.floor(hover / W)).filter((_, __, a) => a.length > 1) : []))

  function click(i: number) {
    if (over) return
    const n = clear(grid, i % W, Math.floor(i / W), ids)
    if (!n) { play('noway'); return }
    play('select'); hover = -1
    if (!hasMoves(grid)) {
      over = true
      if (remaining(grid) === 0) play('done'); else playLost()
      newRecord = submit('mure:left:' + level, remaining(grid), 'time') // the result is the tiles left: fewer is better ('time' ranks lowest first)
    }
  }
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      {#if best('mure:left:' + level) !== undefined}<span class="best" title="Fewest tiles left so far">🏆 {best('mure:left:' + level)}</span>{/if}
      <span>Tiles {remaining(grid)}</span>
      <span title="Groups you can take now">Free moves {moves(grid)}</span>
      <div class="grp"><button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(id as Level)} options={[
      { id: 'easy', title: 'Easy', desc: '4 different tiles.', best: best('mure:left:easy')?.toString() },
      { id: 'hard', title: 'Hard', desc: '6 different tiles. Clearing the board is very hard.', best: best('mure:left:hard')?.toString() },
    ]} />
  {:else}
  <Fit w={W * S} h={H * S}>
    <div class="grid" role="presentation" onmouseleave={() => (hover = -1)}>
      {#each tiles as t (t.id)}
        <SmallTile kind={t.k} size={S - 2} x={(t.i % W) * S} y={Math.floor(t.i / W) * S} glow={lit.has(t.i)} onclick={() => click(t.i)} onmouseenter={() => (hover = t.i)} />
      {/each}
    </div>
  </Fit>
  {/if}

  {#if over}
    <Dialog title={remaining(grid) === 0 ? 'Board cleared!' : 'No more moves'}>
      <p>{remaining(grid)} tiles left{rankNote(newRecord)}</p>
      <button class="primary" onclick={() => newGame()}>New game</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  .grid { position: absolute; inset: 0; }
</style>
