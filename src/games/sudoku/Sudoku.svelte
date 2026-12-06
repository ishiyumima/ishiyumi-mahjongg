<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { generate, SPEC6, SPEC9, type Spec } from './engine'
  import { rng } from '../../core/rng'
  import { play } from '../../core/sound'
  import { best, fmtTime, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  const LEVELS = {
    easy: { title: 'Easy', desc: '6 × 6, 16 tiles given.', spec: SPEC6, clues: 16 },
    medium: { title: 'Medium', desc: '9 × 9, about 40 tiles given.', spec: SPEC9, clues: 40 },
    hard: { title: 'Hard', desc: '9 × 9, about 32 tiles given.', spec: SPEC9, clues: 32 },
    expert: { title: 'Expert', desc: '9 × 9, as few given as possible (about 26).', spec: SPEC9, clues: 26 },
  } as const
  type Level = keyof typeof LEVELS
  const CW = 54, CH = 54 // square cells for the small tiles
  // value 1..9 -> small tile: the eight pictures (cells 0-6 and 8), the joker cell 7 as the ninth.
  // shortcut: needs a 9-cell small set for 9 x 9 (only those can be chosen now); an 8-cell set has no cell 8.
  const KIND = [0, 1, 2, 3, 4, 5, 6, 8, 7]

  let level = $state<Level>('medium')
  let picking = $state(true)
  let spec = $state<Spec>(SPEC9)
  let puzzle = $state<number[]>([])
  let solution = $state<number[]>([])
  let grid = $state<number[]>([])
  let selected = $state(-1)
  let elapsed = $state(0)
  let won = $state(false)
  let newRecord = $state(0)
  let hints = $state(0)

  // wrong tiles are only marked after the hint button, until the next change
  let showBad = $state(false)
  const bad = $derived(showBad ? new Set(grid.flatMap((v, i) => (v && v !== solution[i] ? [i] : []))) : new Set<number>())
  const logicalW = $derived(spec.n * CW)
  const logicalH = $derived(spec.n * CH + CH + 14)

  function newGame(l: Level = level) {
    level = l; picking = false
    const L = LEVELS[l]
    spec = L.spec
    const g = generate(L.spec, L.clues, rng)
    puzzle = g.puzzle; solution = g.solution; grid = [...g.puzzle]
    selected = -1; elapsed = 0; won = false; newRecord = 0; hints = 0; showBad = false
  }

  $effect(() => {
    if (picking || won) return
    const id = setInterval(() => elapsed++, 1000)
    return () => clearInterval(id)
  })

  function set(v: number) {
    if (won || selected < 0 || puzzle[selected]) return
    grid[selected] = grid[selected] === v ? 0 : v; showBad = false
    play('select')
    check()
  }
  function check() {
    if (grid.every((v, i) => v === solution[i])) {
      won = true; selected = -1; play('done')
      newRecord = submit('sudoku:' + level, elapsed + hints * 30, 'time')
    }
  }
  function hint() {
    if (won) return
    const open = grid.map((v, i) => (v !== solution[i] ? i : -1)).filter((i) => i >= 0)
    if (!open.length) return
    const i = selected >= 0 && !puzzle[selected] && grid[selected] !== solution[selected] ? selected : open[Math.floor(rng() * open.length)]
    grid[i] = solution[i]; selected = i; hints++; showBad = true
    check()
  }

  function key(e: KeyboardEvent) {
    if (picking) return
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= spec.n) set(Number(e.key))
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { if (selected >= 0 && !puzzle[selected]) { grid[selected] = 0; showBad = false } }
    else if (selected >= 0 && e.key.startsWith('Arrow')) {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -spec.n, ArrowDown: spec.n }[e.key]!
      const n = selected + d
      const wraps = Math.abs(d) === 1 && Math.floor(n / spec.n) !== Math.floor(selected / spec.n)
      if (n >= 0 && n < grid.length && !wraps) selected = n
      e.preventDefault()
    }
  }
  $effect(() => {
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const status = (l: Level) => (best('sudoku:' + l) === undefined ? undefined : fmtTime(best('sudoku:' + l)!))
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Time {fmtTime(elapsed)}</span>
      {#if best('sudoku:' + level) !== undefined}<span class="best" title="Your best result">🏆 {fmtTime(best('sudoku:' + level)!)}</span>{/if}
      <div class="grp"><button aria-label="Hint" onclick={hint} disabled={won} title="Fills one tile and marks wrong tiles (+30 s)"><BtnIcon n="hint" /></button>
      <button aria-label="New" title="New" onclick={() => newGame()}><BtnIcon n="new" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker heading="Choose a level" onpick={(id) => newGame(id as Level)}
      options={(Object.keys(LEVELS) as Level[]).map((l) => ({ id: l, title: LEVELS[l].title, desc: LEVELS[l].desc, best: status(l) }))} />
  {:else}
    <Fit w={logicalW} h={logicalH}>
      <div class="grid" style="width:{logicalW}px;height:{spec.n * CH}px">
        {#each grid as v, i}
          {@const x = (i % spec.n) * CW}
          {@const y = Math.floor(i / spec.n) * CH}
          <div class="cell" class:given={puzzle[i]} class:sel={selected === i} class:bad={bad.has(i)}
            style="left:{x}px;top:{y}px;width:{CW}px;height:{CH}px" role="presentation" onclick={() => { if (!won) selected = i }}></div>
          {#if v}<div class="at" class:mine={!puzzle[i]} style="left:{x}px;top:{y}px"><SmallTile kind={KIND[v - 1]} size={CW - 8} x={4} y={4} onclick={() => { if (!won) selected = i }} /></div>{/if}
        {/each}
        <svg width={logicalW} height={spec.n * CH}>
          {#each Array(spec.n / spec.bw + 1) as _, k}<line x1={k * spec.bw * CW} y1="0" x2={k * spec.bw * CW} y2={spec.n * CH} />{/each}
          {#each Array(spec.n / spec.bh + 1) as _, k}<line x1="0" y1={k * spec.bh * CH} x2={logicalW} y2={k * spec.bh * CH} />{/each}
        </svg>
      </div>
      <div class="palette" style="top:{spec.n * CH + 14}px">
        {#each Array(spec.n) as _, v}
          <SmallTile kind={KIND[v]} size={CW - 8} x={v * CW + 4} y={0} onclick={() => set(v + 1)} />
        {/each}
      </div>
    </Fit>
    {#if won}
      <Dialog title="Solved!">
        <p>{fmtTime(elapsed)}{hints ? ` + ${hints * 30} s for ${hints} hint${hints > 1 ? 's' : ''}` : ''}{rankNote(newRecord)}</p>
        <button class="primary" onclick={() => newGame()}>New puzzle</button>
        <button onclick={() => (picking = true)}>Level</button>
      </Dialog>
    {/if}
  {/if}
</GameShell>

<style>
  .grid { position: absolute; left: 0; top: 0; background: rgba(0, 0, 0, 0.4); border-radius: 4px; }
  .cell { position: absolute; border: 1px solid rgba(255, 255, 255, 0.12); cursor: pointer; }
  .cell.given { background: rgba(0, 0, 0, 0.25); }
  .cell.sel { background: rgba(224, 189, 120, 0.35); }
  .cell.bad { background: rgba(169, 80, 59, 0.5); }
  svg { position: absolute; inset: 0; pointer-events: none; z-index: 900; }
  line { stroke: #e0bd78; stroke-width: 2.5; stroke-opacity: 0.8; }
  .palette { position: absolute; left: 0; width: 100%; }
  .at { position: absolute; }
  .mine :global(.st) { filter: sepia(0.35) saturate(1.25) brightness(1.04); } /* entered by the player, not given */
</style>
