<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import Tile from '../../core/Tile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { canMatch, countMoves, deal, findMove, left, reshuffle, type Floor } from './engine'
  import { currentTileset } from '../../core/settings.svelte'
  import { fullPairs } from '../../core/tiles'
  import { shuffle } from '../../core/rng'
  import { play } from '../../core/sound'
  import { best, fmtTime, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  type Level = 'easy' | 'hard'
  const TW = 44, GAP = 20

  let level = $state<Level>('easy')
  let picking = $state(true)
  let floors = $state<Floor[]>([])
  let sel = $state<{ f: number; x: number; y: number } | null>(null)
  let hint = $state<{ f: number; x: number; y: number }[]>([])
  let line = $state<{ f: number; pts: [number, number][] } | null>(null)
  let elapsed = $state(0)
  let won = $state(false)
  let newRecord = $state(0)
  let notice = $state('')

  const ts = $derived(currentTileset())
  const TH = $derived(Math.round((TW * ts.h) / ts.w))
  const floorW = $derived(floors[0] ? (floors[0].w + 2) * TW : 100)
  const floorH = $derived(floors[0] ? (floors[0].h + 2) * TH : 100)

  function newGame(l: Level = level) {
    level = l; picking = false
    const kinds = shuffle(fullPairs()).flat()
    // easy: one floor of 18 x 8 = 144 tiles; hard: two floors of 12 x 6, each cleared on its own
    floors = l === 'easy' ? [deal(18, 8, kinds)] : [deal(12, 6, kinds.slice(0, 72)), deal(12, 6, kinds.slice(72))]
    floors.forEach((f) => reshuffle(f))
    sel = null; hint = []; line = null; elapsed = 0; won = false; newRecord = 0; notice = ''
  }
  $effect(() => {
    if (won || picking) return
    const id = setInterval(() => elapsed++, 1000)
    return () => clearInterval(id)
  })

  function click(f: number, x: number, y: number) {
    if (won || floors[f].cells[y * floors[f].w + x] < 0) return
    hint = []
    if (!sel || sel.f !== f) { sel = { f, x, y }; play('select'); return }
    if (sel.x === x && sel.y === y) { sel = null; return }
    const path = canMatch(floors[f], [sel.x, sel.y], [x, y])
    if (!path) { play('noway'); sel = { f, x, y }; return }
    floors[f].cells[sel.y * floors[f].w + sel.x] = -1
    floors[f].cells[y * floors[f].w + x] = -1
    sel = null; play('select')
    line = { f, pts: path }
    setTimeout(() => (line = null), 350)
    afterMove()
  }

  function afterMove() {
    if (floors.every((f) => left(f) === 0)) {
      won = true; play('done')
      newRecord = submit('suiro:' + level, elapsed, 'time')
      return
    }
    // a floor with tiles but no move is shuffled (at a cost of 30 s)
    for (const f of floors) {
      if (left(f) > 0 && !findMove(f)) {
        reshuffle(f); elapsed += 30; play('nomoves')
        notice = 'No more moves – tiles reshuffled (+30 s)'
        setTimeout(() => (notice = ''), 2500)
      }
    }
  }

  function showHint() {
    for (let fi = 0; fi < floors.length; fi++) {
      const m = findMove(floors[fi])
      if (m) {
        hint = m.map(([x, y]) => ({ f: fi, x, y })); elapsed += 15
        setTimeout(() => (hint = []), 1500)
        return
      }
    }
  }
  const isHint = (f: number, x: number, y: number) => hint.some((h) => h.f === f && h.x === x && h.y === y)
  const total = $derived(floors.reduce((n, f) => n + left(f), 0))
  const free = $derived(floors.reduce((n, f) => n + countMoves(f), 0))
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Time {fmtTime(elapsed)}</span>
      {#if best('suiro:' + level) !== undefined}<span class="best" title="Your best result">🏆 {fmtTime(best('suiro:' + level)!)}</span>{/if}
      <span>Tiles {total}</span>
      <span title="Pairs you can take now">Free moves {free}</span>
      <div class="grp"><button aria-label="Hint" title="Hint" onclick={showHint} disabled={won}><BtnIcon n="hint" /></button>
      <button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(id as Level)} options={[
      { id: 'easy', title: 'Easy', desc: 'One floor of 144 tiles.', best: best('suiro:easy') === undefined ? undefined : fmtTime(best('suiro:easy')!) },
      { id: 'hard', title: 'Hard', desc: 'Two floors of 72 tiles, cleared separately.', best: best('suiro:hard') === undefined ? undefined : fmtTime(best('suiro:hard')!) },
    ]} />
  {:else}
  <Fit w={floorW} h={floors.length * floorH + (floors.length - 1) * GAP}>
    {#each floors as f, fi}
      <div class="floor" style="top:{fi * (floorH + GAP)}px;width:{floorW}px;height:{floorH}px">
        {#each f.cells as kind, i}
          {#if kind >= 0}
            {@const x = i % f.w}
            {@const y = Math.floor(i / f.w)}
            <Tile
              {kind} leave w={TW - 3} x={(x + 1) * TW} y={(y + 1) * TH}
              selected={sel?.f === fi && sel.x === x && sel.y === y}
              hint={isHint(fi, x, y)}
              onclick={() => click(fi, x, y)}
            />
          {/if}
        {/each}
        {#if line && line.f === fi}
          <svg width={floorW} height={floorH}>
            <polyline
              points={line.pts.map(([x, y]) => `${(x + 1) * TW + TW / 2},${(y + 1) * TH + TH / 2}`).join(' ')}
              fill="none" stroke="#e0bd78" stroke-opacity="0.9" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"
            />
          </svg>
        {/if}
      </div>
    {/each}
  </Fit>
  {/if}

  {#if notice}<div class="notice">{notice}</div>{/if}
  {#if won}
    <Dialog title="Board cleared!">
      <p>Time {fmtTime(elapsed)}{rankNote(newRecord)}</p>
      <button class="primary" onclick={() => newGame()}>New game</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  .floor { position: absolute; left: 0; background: rgba(0, 0, 0, 0.18); border-radius: 8px; }
  svg { position: absolute; inset: 0; pointer-events: none; z-index: 3000; }
  .notice { position: absolute; left: 50%; top: 1rem; transform: translateX(-50%); background: var(--panel); border: 1px solid var(--accent); border-radius: 8px; padding: 0.5rem 1rem; z-index: 2500; }
</style>
