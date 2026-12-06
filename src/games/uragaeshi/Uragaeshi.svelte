<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { scramble, solved, tap } from './engine'
  import { play } from '../../core/sound'
  import { best, fmtTime, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  type Level = 'easy' | 'medium' | 'hard'
  // n x n board, c colours, scrambled by that many random taps
  const LEVELS: Record<Level, { n: number; c: number; taps: number; title: string; desc: string }> = {
    easy: { n: 4, c: 2, taps: 4, title: 'Easy', desc: '4 × 4, two colours.' },
    medium: { n: 5, c: 2, taps: 7, title: 'Medium', desc: '5 × 5, two colours.' },
    hard: { n: 5, c: 3, taps: 8, title: 'Hard', desc: '5 × 5, three colours.' },
  }
  const S = 72, TOP = 46 // room for the goal line above the board

  let level = $state<Level>('easy')
  let picking = $state(true)
  let cells = $state<number[]>([])
  let start: number[] = []
  let flips = $state<number[]>([]) // turns per cell: restarts the flip animation
  let moves = $state(0)
  let elapsed = $state(0)
  let won = $state(false)
  let newRecord = $state(0)
  const L = $derived(LEVELS[level])

  function newGame(l: Level = level) {
    level = l; picking = false
    start = scramble(LEVELS[l].n, LEVELS[l].c, LEVELS[l].taps)
    reset()
  }
  function reset() {
    cells = [...start]; flips = start.map(() => 0); moves = 0; elapsed = 0; won = false; newRecord = 0
  }
  $effect(() => {
    if (won || picking) return
    const id = setInterval(() => elapsed++, 1000)
    return () => clearInterval(id)
  })

  function click(i: number) {
    if (won) return
    const before = [...cells]
    tap(cells, L.n, L.c, i)
    cells.forEach((k, j) => k !== before[j] && flips[j]++)
    moves++; play('select')
    if (solved(cells)) {
      won = true; play('done')
      newRecord = submit('uragaeshi:' + level, elapsed, 'time')
    }
  }
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Time {fmtTime(elapsed)}</span>
      {#if best('uragaeshi:' + level) !== undefined}<span class="best" title="Your best time">🏆 {fmtTime(best('uragaeshi:' + level)!)}</span>{/if}
      <span>Moves {moves}</span>
      <div class="grp"><button aria-label="Start again (same puzzle)" title="Start again (same puzzle)" onclick={reset}><BtnIcon n="back" /></button>
      <button aria-label="New puzzle" title="New puzzle" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(id as Level)} options={(Object.keys(LEVELS) as Level[]).map((id) => ({
      id, title: LEVELS[id].title, desc: LEVELS[id].desc, best: best('uragaeshi:' + id) === undefined ? undefined : fmtTime(best('uragaeshi:' + id)!),
    }))} />
  {:else}
    <Fit w={L.n * S} h={L.n * S + TOP}>
      <p class="goal">Make all tiles alike. A tap turns a tile and its four neighbours.</p>
      {#each cells as k, i}
        <div class="cell" class:a={flips[i] % 2 === 1} class:b={flips[i] > 0 && flips[i] % 2 === 0} style="left:{(i % L.n) * S}px;top:{Math.floor(i / L.n) * S + TOP}px;width:{S}px;height:{S}px">
          <SmallTile kind={k} size={S - 6} x={3} y={3} onclick={() => click(i)} />
        </div>
      {/each}
    </Fit>
  {/if}

  {#if won}
    <Dialog title="Solved!">
      <p>{moves} moves, time {fmtTime(elapsed)}{rankNote(newRecord)}</p>
      <button class="primary" onclick={() => newGame()}>New puzzle</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  .goal { position: absolute; left: -40px; right: -40px; top: 0; margin: 0; text-align: center; font-size: 0.8rem; line-height: 1.3; text-shadow: 0 1px 4px #000; }
  .cell { position: absolute; perspective: 400px; }
  /* two equal animations, swapped at every turn, so each turn plays the flip again */
  .a { animation: flipA 0.3s ease-out; }
  .b { animation: flipB 0.3s ease-out; }
  @keyframes flipA { from { transform: rotateY(90deg); } }
  @keyframes flipB { from { transform: rotateY(90deg); } }
  @media (prefers-reduced-motion: reduce) { .a, .b { animation: none; } }
</style>
