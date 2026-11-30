<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { clear, deal, group, hasMoves, points, remaining, type Grid } from './engine'
  import { rng } from '../../core/rng'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  type Level = 'easy' | 'hard'
  const W = 15, H = 10, S = 44

  let level = $state<Level>('easy')
  let picking = $state(true)
  let grid = $state<Grid>({ w: W, h: H, cells: [] })
  let score = $state(0)
  let over = $state(false)
  let newRecord = $state(0)
  let hover = $state(-1)

  function newGame(l: Level = level) {
    level = l; picking = false
    grid = deal(W, H, l === 'easy' ? 4 : 6, rng)
    score = 0; over = false; newRecord = 0; hover = -1
  }
  const lit = $derived(new Set(hover >= 0 ? group(grid, hover % W, Math.floor(hover / W)).filter((_, __, a) => a.length > 1) : []))

  function click(i: number) {
    if (over) return
    const n = clear(grid, i % W, Math.floor(i / W))
    if (!n) { play('noway'); return }
    score += points(n); play('select'); hover = -1
    if (remaining(grid) === 0) score += 1000
    if (!hasMoves(grid)) {
      over = true
      if (remaining(grid) === 0) play('done'); else playLost()
      newRecord = submit('mure:' + level, score, 'score')
    }
  }
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Score {score}</span>
      {#if best('mure:' + level) !== undefined}<span class="best" title="Your best result">🏆 {best('mure:' + level)}</span>{/if}
      <span>Tiles {remaining(grid)}</span>
      <div class="grp"><button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(id as Level)} options={[
      { id: 'easy', title: 'Easy', desc: '4 different tiles.', best: best('mure:easy')?.toString() },
      { id: 'hard', title: 'Hard', desc: '6 different tiles. Clearing the board is very hard.', best: best('mure:hard')?.toString() },
    ]} />
  {:else}
  <Fit w={W * S} h={H * S}>
    <div class="grid" role="presentation" onmouseleave={() => (hover = -1)}>
      {#each grid.cells as k, i}
        {#if k >= 0}
          <SmallTile kind={k} size={S - 2} x={(i % W) * S} y={Math.floor(i / W) * S} glow={lit.has(i)} onclick={() => click(i)} onmouseenter={() => (hover = i)} />
        {/if}
      {/each}
    </div>
  </Fit>
  {/if}

  {#if over}
    <Dialog title={remaining(grid) === 0 ? 'Board cleared! (+1000)' : 'No more moves'}>
      <p>Score {score}{rankNote(newRecord)} · {remaining(grid)} tiles left</p>
      <button class="primary" onclick={() => newGame()}>New game</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  .grid { position: absolute; inset: 0; }
</style>
