<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { addRow, centre, cluster, kindsLeft, loose, lowestRow, newGrid, rowLen, snap, W, type Grid } from './engine'
  import { rng } from '../../core/rng'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  const D = 44, ROW_H = D * 0.866, BW = W * D, LOSE_ROW = 12, START_ROWS = 6
  const BH = Math.round(LOSE_ROW * ROW_H + 120)
  const CANNON = { x: BW / 2, y: BH - 44 }
  const LEVELS = {
    easy: { title: 'Easy', desc: '4 kinds of tiles. A new row after 8 shots without a pop.', kinds: 4, limit: 8 },
    hard: { title: 'Hard', desc: '6 kinds of tiles. A new row after 5 shots without a pop.', kinds: 6, limit: 5 },
  } as const
  type Level = keyof typeof LEVELS

  let level = $state<Level>('easy')
  let picking = $state(true)
  let grid = $state.raw<Grid>(newGrid())
  let tick = $state(0)
  let cur = $state(0)
  let next = $state(0)
  let angle = $state(Math.PI / 2)
  let fly = $state<{ x: number; y: number; k: number } | null>(null)
  let flash = $state<Set<number>>(new Set())
  let falling = $state<{ id: number; x: number; y: number; k: number }[]>([])
  let misses = $state(0)
  let score = $state(0)
  let phase = $state<'play' | 'won' | 'lost'>('play')
  let newRecord = $state(0)
  let busy = false
  let gen = 0
  let fallId = 0
  let board: HTMLDivElement

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const key = () => 'yumi:' + level
  const pickKind = () => {
    const left = kindsLeft(grid)
    return left.length ? left[Math.floor(rng() * left.length)] : 0
  }

  function newGame(l: Level = level) {
    gen++
    level = l; picking = false
    grid = newGrid()
    for (let r = 0; r < START_ROWS; r++) for (let c = 0; c < rowLen(grid, r); c++) grid.rows[r][c] = Math.floor(rng() * LEVELS[l].kinds)
    cur = pickKind(); next = pickKind()
    misses = 0; score = 0; phase = 'play'; newRecord = 0; fly = null; flash = new Set(); falling = []; busy = false
    tick++
  }

  const cells = $derived.by(() => {
    tick
    const out: { r: number; c: number; k: number; x: number; y: number }[] = []
    for (let r = 0; r < grid.rows.length; r++) for (let c = 0; c < rowLen(grid, r); c++) {
      const k = grid.rows[r][c]
      if (k >= 0) out.push({ r, c, k, ...centre(grid, r, c, D) })
    }
    return out
  })

  function fire() {
    if (busy || phase !== 'play' || picking) return
    busy = true
    const g = gen
    const speed = 16
    let x = CANNON.x, y = CANNON.y
    const vx0 = Math.cos(angle) * speed, vy = -Math.sin(angle) * speed
    let vx = vx0
    const k = cur
    play('select')
    const stepFrame = () => {
      if (g !== gen) return
      for (let i = 0; i < 2; i++) { // two sub-steps per frame so a shot cannot skip through a tile
        x += vx / 2; y += vy / 2
        if (x < D / 2) { x = D / 2; vx = -vx } else if (x > BW - D / 2) { x = BW - D / 2; vx = -vx }
        const hit = y <= D / 2 || cells.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < (D * 0.86) ** 2)
        if (hit) { fly = null; land(x, y, k); return }
      }
      fly = { x, y, k }
      requestAnimationFrame(stepFrame)
    }
    requestAnimationFrame(stepFrame)
  }

  async function land(x: number, y: number, k: number) {
    const g = gen
    const spot = snap(grid, x, y, D)
    if (!spot) { busy = false; return }
    grid.rows[spot[0]][spot[1]] = k
    tick++
    const group = cluster(grid, spot[0], spot[1])
    if (group.length >= 3) {
      flash = new Set(group.map(([r, c]) => r * 100 + c))
      play('select')
      await sleep(220)
      if (g !== gen) return
      for (const [r, c] of group) grid.rows[r][c] = -1
      flash = new Set()
      score += group.length * 10
      const drop = loose(grid)
      if (drop.length) {
        const mine = drop.map(([r, c]) => ({ id: fallId++, k: grid.rows[r][c], ...centre(grid, r, c, D) }))
        for (const [r, c] of drop) grid.rows[r][c] = -1
        falling = [...falling, ...mine]
        score += drop.length * 20
        setTimeout(() => (falling = falling.filter((f) => !mine.some((m) => m.id === f.id))), 800)
      }
      misses = 0
    } else if (++misses >= LEVELS[level].limit) {
      addRow(grid, LEVELS[level].kinds, rng)
      misses = 0
      play('noway')
    }
    tick++
    if (lowestRow(grid) < 0) { phase = 'won'; play('done'); newRecord = submit(key(), score, 'score'); busy = false; return }
    if (lowestRow(grid) >= LOSE_ROW) { phase = 'lost'; playLost(); newRecord = submit(key(), score, 'score'); busy = false; return }
    cur = next; next = pickKind()
    busy = false
  }

  function swap() { if (!busy) [cur, next] = [next, cur] }

  function aim(e: PointerEvent) {
    const r = board.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * BW, py = ((e.clientY - r.top) / r.height) * BH
    angle = Math.min(Math.PI - 0.17, Math.max(0.17, Math.atan2(CANNON.y - py, px - CANNON.x)))
  }

  function keydown(e: KeyboardEvent) {
    if (picking) return
    if (e.key === 'ArrowLeft') angle = Math.min(Math.PI - 0.17, angle + 0.05)
    else if (e.key === 'ArrowRight') angle = Math.max(0.17, angle - 0.05)
    else if (e.key === ' ' || e.key === 'Enter') fire()
    else if (e.key === 'x' || e.key === 'X') swap()
    else return
    e.preventDefault()
  }
  $effect(() => {
    addEventListener('keydown', keydown)
    return () => { removeEventListener('keydown', keydown); gen++ }
  })
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Score {score}</span>
      {#if best(key()) !== undefined}<span class="best" title="Your best result">🏆 {best(key())}</span>{/if}
      <span title="Shots until a new row appears">Next row in {LEVELS[level].limit - misses}</span>
      <div class="grp"><button aria-label="Swap" title="Swap" onclick={swap} disabled={busy}><BtnIcon n="swap" /></button>
      <button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker heading="Yumi – shoot tiles, three of a kind pop" onpick={(id) => newGame(id as Level)}
      options={(Object.keys(LEVELS) as Level[]).map((l) => ({ id: l, title: LEVELS[l].title, desc: LEVELS[l].desc, best: best('yumi:' + l)?.toString() }))} />
  {:else}
    <Fit w={BW} h={BH}>
      <div class="board" bind:this={board} role="presentation" onpointermove={aim} onpointerdown={aim} onpointerup={fire}>
        <div class="line" style="top:{Math.round(LOSE_ROW * ROW_H)}px"></div>
        {#each cells as t (t.r * 100 + t.c)}
          <SmallTile kind={t.k} size={D - 3} x={t.x - (D - 3) / 2} y={t.y - (D - 3) / 2} flash={flash.has(t.r * 100 + t.c)} />
        {/each}
        {#each falling as f (f.id)}
          <div class="fall" style="left:{f.x - (D - 3) / 2}px;top:{f.y - (D - 3) / 2}px"><SmallTile kind={f.k} size={D - 3} /></div>
        {/each}
        {#if !busy && phase === 'play'}
          <svg width={BW} height={BH}>
            <line x1={CANNON.x} y1={CANNON.y} x2={CANNON.x + Math.cos(angle) * 220} y2={CANNON.y - Math.sin(angle) * 220} />
          </svg>
        {/if}
        {#if fly}<SmallTile kind={fly.k} size={D - 3} x={fly.x - (D - 3) / 2} y={fly.y - (D - 3) / 2} />{/if}
        {#if !fly}<SmallTile kind={cur} size={D - 3} x={CANNON.x - (D - 3) / 2} y={CANNON.y - (D - 3) / 2} />{/if}
        <div class="nextbox"><SmallTile kind={next} size={30} x={0} y={0} onclick={swap} /></div>
      </div>
    </Fit>
    {#if phase === 'won'}
      <Dialog title="Board cleared!">
        <p>Score {score}{rankNote(newRecord)}</p>
        <button class="primary" onclick={() => newGame()}>Play again</button>
      </Dialog>
    {:else if phase === 'lost'}
      <Dialog title="The tiles reached the line">
        <p>Score {score}{rankNote(newRecord)}</p>
        <button class="primary" onclick={() => newGame()}>Try again</button>
        <button onclick={() => (picking = true)}>Level</button>
      </Dialog>
    {/if}
  {/if}
</GameShell>

<style>
  .board { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.35); border-radius: 8px; touch-action: none; cursor: crosshair; overflow: hidden; }
  .line { position: absolute; left: 0; right: 0; border-top: 2px dashed rgba(224, 189, 120, 0.55); }
  svg { position: absolute; inset: 0; pointer-events: none; }
  svg line { stroke: #e0bd78; stroke-width: 3; stroke-dasharray: 2 9; stroke-linecap: round; opacity: 0.7; }
  .nextbox { position: absolute; left: 22px; bottom: 24px; width: 30px; height: 30px; }
  .fall { position: absolute; animation: fall 0.8s ease-in forwards; }
  @keyframes fall { to { transform: translateY(420px) rotate(25deg); opacity: 0; } }
</style>
