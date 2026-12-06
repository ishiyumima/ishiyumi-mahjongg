<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import SmallTile from '../../core/SmallTile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import { findMatches, gravity, H, KINDS, points, W } from './engine'
  import { randInt } from '../../core/rng'
  import { tracked } from '../../core/tracked.svelte'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  const S = 46

  type Piece = { n: number; x: number; y: number; k: number[] } // three tiles at rows y, y+1, y+2; k[0] on top
  let cells = $state<number[]>(Array(W * H).fill(-1))
  let piece = $state<Piece | null>(null)
  const tiles = tracked(() => cells, W)
  let next = $state<number[]>([])
  let flash = $state<Set<number>>(new Set())
  let score = $state(0)
  let removed = $state(0)
  let over = $state(false)
  let paused = $state(false)
  let pieceNo = 0 // every column is a new set of elements, so it appears at the top instead of sliding there from where the last one landed
  let busy = false // a removal chain is running
  let soft = $state(false)
  let gen = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let newRecord = $state(0)

  const level = $derived(1 + Math.floor(removed / 30))
  const delay = () => (soft ? 50 : Math.max(90, 700 - (level - 1) * 60))
  const newColumn = () => Array.from({ length: 3 }, () => randInt(KINDS))
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

  const free = (x: number, y: number) => x >= 0 && x < W && y < H && (y < 0 || cells[y * W + x] < 0)
  const fits = (x: number, y: number) => [0, 1, 2].every((i) => free(x, y + i))

  function newGame() {
    gen++; clearTimeout(timer); dropping = false
    cells = Array(W * H).fill(-1)
    score = 0; removed = 0; over = false; paused = false; busy = false; newRecord = 0; flash = new Set()
    next = newColumn()
    spawn()
  }

  function gameOver() {
    piece = null; over = true; playLost(); newRecord = submit('ochimono', score, 'score')
  }

  /** The column drives in from above the well (its top is cut off there), one tile after the other. */
  function spawn() {
    if (!fits(2, 0)) { gameOver(); return }
    piece = { n: ++pieceNo, x: 2, y: -3, k: next }
    next = newColumn()
    schedule()
  }

  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(step, piece && piece.y < 0 && !soft ? Math.max(450, delay()) : delay()) // driving in: one tile per step at normal speed, never faster than 450 ms per tile
  }

  function step() {
    if (!piece || busy || paused || over) return
    if (fits(piece.x, piece.y + 1)) { piece.y++; schedule() } else lock()
  }

  async function lock() {
    const p = piece!
    if (p.y < 0) { gameOver(); return } // stopped before it was fully inside: the well is full
    piece = null; busy = true
    p.k.forEach((k, i) => (cells[(p.y + i) * W + p.x] = k))
    const g = ++gen
    for (let chain = 0; ; chain++) {
      const m = findMatches(cells)
      if (!m.size) break
      flash = m; play('select')
      await sleep(300)
      if (g !== gen) return
      score += points(m.size, chain); removed += m.size
      for (const i of m) cells[i] = -1
      flash = new Set()
      gravity(cells)
      await sleep(150)
      if (g !== gen) return
    }
    busy = false
    spawn()
  }

  let dropping = $state(false) // the space-bar fall is running: no other input meanwhile
  const canAct = () => !!piece && !busy && !paused && !over && !dropping
  function move(dx: number) { if (canAct() && fits(piece!.x + dx, piece!.y)) piece!.x += dx }
  function rotate() { if (canAct()) piece!.k = [piece!.k[2], piece!.k[0], piece!.k[1]] }
  /** Space: the column shoots down, two rows every 16 ms, so the fall can be seen. */
  function drop() {
    if (!canAct()) return
    clearTimeout(timer); dropping = true
    const fall = () => {
      if (!piece) { dropping = false; return }
      let n = 0
      while (n < 2 && fits(piece.x, piece.y + 1)) { piece.y++; n++ } // two rows per frame
      if (n) timer = setTimeout(fall, 16)
      else { dropping = false; lock() }
    }
    fall()
  }
  function togglePause() { if (over || busy || dropping) return; paused = !paused; paused ? clearTimeout(timer) : schedule() }

  function keydown(e: KeyboardEvent) {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: rotate,
      ArrowDown: () => { if (!soft) { soft = true; if (canAct()) schedule() } },
      ' ': drop, p: togglePause, P: togglePause,
    }
    const f = keys[e.key]
    if (f) { e.preventDefault(); f() }
  }
  function keyup(e: KeyboardEvent) { if (e.key === 'ArrowDown') soft = false }

  $effect(() => {
    addEventListener('keydown', keydown); addEventListener('keyup', keyup)
    return () => { removeEventListener('keydown', keydown); removeEventListener('keyup', keyup); gen++; clearTimeout(timer) }
  })
  newGame()
</script>

<GameShell {title}>
  {#snippet toolbar()}
    <span>Score {score}</span>
    {#if best('ochimono') !== undefined}<span class="best" title="Your best result">🏆 {best('ochimono')}</span>{/if}
    <span>Level {level}</span>
    <div class="grp"><button aria-label={paused ? 'Resume' : 'Pause'} title={paused ? 'Resume' : 'Pause'} onclick={togglePause} disabled={over}><BtnIcon n={paused ? 'play' : 'pause'} /></button>
    <button aria-label="Restart" title="Restart" onclick={newGame}><BtnIcon n="restart" /></button></div>
  {/snippet}

  <Fit w={W * S + 150} h={H * S}>
    <div class="well" style="width:{W * S}px;height:{H * S}px">
      {#each tiles.list as t (t.id)}
        <SmallTile kind={t.k} size={S - 3} x={(t.i % W) * S + 1} y={Math.floor(t.i / W) * S + 1} flash={flash.has(t.i)} />
      {/each}
      {#if piece}
        {#key piece.n}
          {#each piece.k as k, i}<SmallTile kind={k} size={S - 3} x={piece.x * S + 1} y={(piece.y + i) * S + 1} snap={dropping} quick fall={soft ? 50 : Math.min(220, delay())} />{/each}
        {/key}
      {/if}
      {#if paused}<div class="paused">Paused</div>{/if}
    </div>
    <div class="side" style="left:{W * S + 20}px">
      <div>Next</div>
      <div class="nextcol">{#each next as k, i}<SmallTile kind={k} size={S - 3} x={0} y={i * S} />{/each}</div>
      <p class="help">← → move<br />↑ swap<br />↓ faster<br />Space drop<br />P pause</p>
    </div>
  </Fit>

  <div class="touch">
    <button onclick={() => move(-1)}>◀</button>
    <button onclick={rotate}>⟳</button>
    <button onclick={drop}>▼▼</button>
    <button onclick={() => move(1)}>▶</button>
  </div>

  {#if over}
    <Dialog title="Game over">
      <p>Score {score}{rankNote(newRecord)}</p>
      <button class="primary" onclick={newGame}>New game</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  .well { overflow: hidden; position: absolute; left: 0; top: 0; background: rgba(0, 0, 0, 0.55); border: 2px solid var(--edge); box-sizing: content-box; margin: -2px; border-radius: 4px; }
  .side { position: absolute; top: 0; width: 120px; }
  .nextcol { position: relative; width: 46px; height: 140px; margin-top: 0.4rem; }
  .help { font-size: 0.8rem; opacity: 0.75; line-height: 1.5; }
  .paused { position: absolute; inset: 0; display: grid; place-items: center; font-size: 2rem; background: rgba(0, 0, 0, 0.6); z-index: 5; }
  .touch { display: flex; gap: 0.6rem; justify-content: center; padding-top: 0.5rem; }
  .touch button { font-size: 1.3rem; min-width: 4rem; }
</style>
