<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import Tile from '../../core/Tile.svelte'
  import layouts from '../../content/layouts.json'
  import { Board, type Tile as T } from './engine'
  import LayoutThumb from './LayoutThumb.svelte'
  import { addFiles, mine, mineId, removeMine, type Mine } from './custom.svelte'
  import { currentTileset, save, settings } from '../../core/settings.svelte'
  import { matches, tileValue } from '../../core/tiles'
  import { play } from '../../core/sound'
  import { best, fmtTime, submit, rankNote } from '../../core/records'

  let { mode, title }: { mode: 'classic' | 'custom' | 'two'; title: string } = $props()

  type Layout = (typeof layouts)[number]
  type Phase = 'pick' | 'setup' | 'play' | 'won' | 'stuck'
  const HINT_PENALTY = 15, SHUFFLE_PENALTY = 30
  const TW = 48 // logical tile width; one cell is half a tile
  const LAYER = 4 // shift per layer, in px
  // Tiles are real 3D blocks (DEPTH px thick, see below; one layer = one block high). The one slider tilts the board on both axes equally;
  // the flat diagonal offset per layer of the old look fades out as the true 3D takes over.
  // The slider tilts both axes equally; the two debug sliders (tiltX, tiltY) are added on top of it, one per axis.
  // The view never leaves HOLD_MAX degrees from straight-on (orthogonal) on either axis. The slider sets the diagonal lean;
  // holding the mouse button and moving adds a hand-made turn per axis (tiltX / tiltY) that stays where you let go.
  const HOLD_MAX = 15
  const clamp = (a: number) => Math.max(-HOLD_MAX, Math.min(HOLD_MAX, a))
  const angX = $derived(clamp(settings.tilt + settings.tiltX))
  const angY = $derived(clamp(-settings.tilt + settings.tiltY))
  const lean = $derived(Math.max(Math.abs(angX), Math.abs(angY)))
  let pan = $state({ x: 0, y: 0 })
  const shrink = $derived(Math.max(0.3, 1 - (0.45 * lean) / 60))
  // scale3d, not scale: a plain scale() leaves the depth (thickness, stack height) unscaled. The zoom itself is done by Fit (CSS zoom), which keeps the tiles sharp.
  const boardCss = $derived(
    `transform: translate(${pan.x}px, ${pan.y}px) ` +
      (settings.tiltOn
        ? `perspective(1400px) rotateX(${angX}deg) rotateY(${angY}deg) scale3d(${shrink}, ${shrink}, ${shrink})`
        : `scale(${settings.zoom})`),
  )
  const flatLook = $derived(settings.tiltOn ? Math.max(0, 1 - lean / HOLD_MAX) : 1) // tilt off: the classic flat view
  const off = (l: number) => (box.layers - l) * LAYER * flatLook

  const classic = layouts.find((l) => l.id === 'Traditional')! // the classic turtle
  let phase = $state<Phase>(mode === 'two' ? 'setup' : mode === 'custom' ? 'pick' : 'play')
  let layout = $state<Layout>(classic)
  let board = $state.raw(new Board([], []))
  let initKinds: number[] = []
  let tick = $state(0)
  let selected = $state.raw<T | null>(null)
  let hintPair = $state.raw<T[]>([])
  let history = $state.raw<[T, T][]>([])
  let elapsed = $state(0)
  let paused = $state(false)
  let newRecord = $state(0)

  // two players
  let names = $state(['Player 1', 'Player 2'])
  let scoring = $state<'time' | 'points'>('time')
  let turn = $state(0)
  let times = $state([0, 0])
  let points = $state([0, 0])

  const spotsOf = (l: Layout) => l.tiles.map(([l, x, y]) => ({ l, x, y }))
  const ts = $derived(currentTileset())
  const TH = $derived(Math.round((TW * ts.h) / ts.w))
  const DEPTH = $derived(Math.round(TH * 0.28)) // a block is a bit more than a quarter as thick as it is tall

  function begin(b: Board) {
    board = b
    initKinds = b.tiles.map((t) => t.kind)
    reset()
  }
  function reset() {
    history = []; selected = null; hintPair = []; elapsed = 0; paused = false; newRecord = 0
    turn = 0; times = [0, 0]; points = [0, 0]
    phase = 'play'; tick++
  }
  function start(l: Layout) {
    layout = l
    begin(Board.generate(spotsOf(l)))
  }
  let note = $state('')
  let menu = $state(false)
  function ask(question: string, action: () => void) {
    menu = false
    if (confirm(question)) action()
  }
  async function load(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const files = [...(input.files ?? [])]
    input.value = ''
    if (!files.length) return
    const { added, problems } = await addFiles(files)
    note = [`${added} layout${added === 1 ? '' : 's'} added.`, ...problems.slice(0, 5), problems.length > 5 ? `…and ${problems.length - 5} more problems.` : ''].filter(Boolean).join(' ')
  }
  function startMine(m: Mine) {
    try {
      layout = { id: mineId(m), title: m.title, tiles: m.tiles }
      note = ''
      begin(Board.generate(spotsOf(layout)))
    } catch {
      note = 'No winnable deal exists for this layout.'
    }
  }
  function drop(m: Mine) {
    if (confirm(`Remove "${m.title}" from your layouts?`)) removeMine(m)
  }
  function restart() {
    board = new Board(spotsOf(layout), initKinds)
    reset()
  }
  function newGame() {
    if (mode === 'custom') phase = 'pick'
    else start(classic)
  }
  if (mode === 'classic') start(layout)

  // clock
  $effect(() => {
    if (phase !== 'play' || paused) return
    const id = setInterval(() => {
      if (mode === 'two') times[turn]++
      else elapsed++
    }, 1000)
    return () => clearInterval(id)
  })

  // Zoom (any view): mouse wheel, or two fingers on a phone. Zoomed in, drag to move the board. All of it happens on the board itself,
  // so the page is not zoomed and the header bar stays in place.
  const setZoom = (z: number) => {
    settings.zoom = Math.min(3, Math.max(0.5, z))
    if (settings.zoom <= 1.001) pan = { x: 0, y: 0 }
  }
  $effect(() => {
    const main = document.querySelector('main') as HTMLElement | null
    const inMain = (t: EventTarget | null) => !!main && t instanceof Node && main.contains(t) && !!document.querySelector('.board')
    const wheel = (e: WheelEvent) => {
      if (!inMain(e.target)) return
      e.preventDefault()
      setZoom(settings.zoom * Math.exp(-e.deltaY * 0.001)); save()
    }
    const pts = new Map<number, { x: number; y: number }>()
    let last = 0, moved = false, mouseMode: 'tilt' | 'pan' | null = null, downAt = { x: 0, y: 0 }
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
    const down = (e: PointerEvent) => {
      if (!inMain(e.target)) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      moved = false
      mouseMode = e.pointerType !== 'mouse' || e.button !== 0 ? null : e.shiftKey ? 'pan' : settings.tiltOn ? 'tilt' : null // mouse: hold = tilt, Shift + hold = move the zoomed board
      downAt = { x: e.clientX, y: e.clientY }
      if (pts.size === 2) last = dist()
    }
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId)
      if (!p) return
      const dx = e.clientX - p.x, dy = e.clientY - p.y
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2) { const d = dist(); if (last) setZoom((settings.zoom * d) / last); last = d; moved = true }
      else if (e.pointerType === 'mouse') {
        if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) moved = true // a click on a tile stays a click
        if (!moved) return
        if (mouseMode === 'tilt') { // 100 px of movement = HOLD_MAX degrees; down tilts the top away from you
          settings.tiltX = clamp(angX - dy * (HOLD_MAX / 100)) - settings.tilt
          settings.tiltY = clamp(angY + dx * (HOLD_MAX / 100)) + settings.tilt
        } else if (mouseMode === 'pan' && settings.zoom > 1.001) pan = { x: pan.x + dx, y: pan.y + dy }
      } else if (settings.zoom > 1.001) {
        pan = { x: pan.x + dx, y: pan.y + dy }
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true
      }
    }
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return
      last = 0
      if (!pts.size) save()
    }
    const click = (e: MouseEvent) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } } // a drag or pinch is not a tile click
    const noGesture = (e: Event) => e.preventDefault() // iOS Safari: no page zoom
    const prev = main?.style.touchAction ?? ''
    if (main) main.style.touchAction = 'none'
    addEventListener('wheel', wheel, { passive: false })
    addEventListener('pointerdown', down); addEventListener('pointermove', move)
    addEventListener('pointerup', up); addEventListener('pointercancel', up)
    addEventListener('click', click, true)
    addEventListener('gesturestart', noGesture); addEventListener('gesturechange', noGesture)
    return () => {
      if (main) main.style.touchAction = prev
      removeEventListener('wheel', wheel)
      removeEventListener('pointerdown', down); removeEventListener('pointermove', move)
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
      removeEventListener('click', click, true)
      removeEventListener('gesturestart', noGesture); removeEventListener('gesturechange', noGesture)
    }
  })

  // derived view of the board
  const view = $derived.by(() => {
    tick
    const free = new Set(board.free().map((t) => t.id))
    const live = board.live().sort((a, b) => a.l - b.l || a.x - b.x || a.y - b.y) // drawn left to right, so a tile's right-hand neighbour covers its side edge
    return { free, live, moves: board.moves().length }
  })
  const box = $derived.by(() => {
    const all = board.tiles
    if (!all.length) return { x0: 0, y0: 0, w: 100, h: 100, layers: 0 }
    const x0 = Math.min(...all.map((t) => t.x)), x1 = Math.max(...all.map((t) => t.x)) + 2
    const y0 = Math.min(...all.map((t) => t.y)), y1 = Math.max(...all.map((t) => t.y)) + 2
    const layers = Math.max(...all.map((t) => t.l))
    return { x0, y0, layers, w: (x1 - x0) * (TW / 2) + layers * LAYER + 8, h: (y1 - y0) * (TH / 2) + layers * LAYER + 8 }
  })

  function checkEnd() {
    if (!board.live().length) {
      phase = 'won'; play('done')
      if (mode !== 'two') newRecord = submit(`solitaire:${layout.id}`, elapsed, 'time')
    } else if (!board.moves().length) {
      phase = 'stuck'; play('nomoves')
    }
  }

  function removePair(a: T, b: T) {
    board.remove(a, b)
    selected = null; hintPair = []
    if (mode === 'two') {
      points[turn] += tileValue(a.kind) + tileValue(b.kind)
      turn = 1 - turn
    } else history = [...history, [a, b]]
    play('select')
    tick++
    checkEnd()
  }

  function click(t: T) {
    if (phase !== 'play' || paused) return
    if (!view.free.has(t.id)) { play('noway'); return }
    if (!selected) { selected = t; hintPair = []; play('select'); return }
    if (selected === t) { selected = null; return }
    if (matches(selected.kind, t.kind)) removePair(selected, t)
    else { selected = t; play('select') }
  }

  function hint() {
    const m = board.moves()[0]
    if (!m) return
    hintPair = [...m]; elapsed += HINT_PENALTY
    setTimeout(() => (hintPair = []), 1500)
  }
  function undo() {
    const last = history.at(-1)
    if (!last) return
    history = history.slice(0, -1)
    board.restore(...last)
    selected = null; hintPair = []; elapsed += 5; phase = 'play'; tick++
  }
  function shuffle() {
    if (!board.shuffle()) return
    if (mode !== 'two') elapsed += SHUFFLE_PENALTY
    selected = null; hintPair = []; phase = 'play'; tick++
    checkEnd()
  }

  const winner = $derived.by(() => {
    const [a, b] = scoring === 'time' ? times : points
    if (a === b) return -1
    return (scoring === 'time' ? a < b : a > b) ? 0 : 1
  })
</script>

<svelte:window onclick={(e) => menu && !(e.target as Element).closest('.gamemenu') && (menu = false)} onkeydown={(e) => e.key === 'Escape' && (menu = false)} />

<GameShell {title} back={{ href: '#/solitaire', label: 'Solitaire' }}>
  {#snippet toolbar()}
    {#if phase === 'play' || phase === 'stuck' || phase === 'won'}
      {#if mode === 'two'}
        {#each [0, 1] as p}
          <span class="pl" class:active={turn === p && phase === 'play'}>
            {names[p]}: {scoring === 'time' ? fmtTime(times[p]) : points[p]}
          </span>
        {/each}
      {:else}
        <span>Time {fmtTime(elapsed)}</span>
        {#if best('solitaire:' + layout.id) !== undefined}<span class="best" title="Your best time on this layout">🏆 {fmtTime(best('solitaire:' + layout.id)!)}</span>{/if}
      {/if}
      <span>Tiles {view.live.length}</span>
      <span>Free moves {view.moves}</span>
      <div class="grp">
      {#if mode !== 'two'}
        <button aria-label="Back" title="Back" onclick={undo} disabled={!history.length || phase === 'won'}><BtnIcon n="back" /></button>
        <button aria-label="Hint" title="Hint" onclick={hint} disabled={phase !== 'play' || paused}><BtnIcon n="hint" /></button>
        <button aria-label={paused ? 'Resume' : 'Pause'} title={paused ? 'Resume' : 'Pause'} onclick={() => (paused = !paused)} disabled={phase !== 'play'}><BtnIcon n={paused ? 'play' : 'pause'} /></button>
      {/if}
      <div class="gamemenu">
        <button aria-label="Game menu" title="Game menu" aria-expanded={menu} onclick={() => (menu = !menu)}><BtnIcon n="more" /></button>
        {#if menu}
          <div class="drop">
            <button disabled={phase === 'won'} onclick={() => ask(mode === 'two' ? 'Shuffle the remaining tiles?' : `Shuffle the remaining tiles? This costs ${SHUFFLE_PENALTY} s.`, shuffle)}><BtnIcon n="shuffle" /> Shuffle</button>
            <button onclick={() => ask('Restart this deal from the beginning?', restart)}><BtnIcon n="restart" /> Restart</button>
            <button onclick={() => ask('Start a new game? The current one is lost.', newGame)}><BtnIcon n="new" /> New</button>
          </div>
        {/if}
      </div>
      </div>
    {/if}
  {/snippet}

  {#if phase === 'pick'}
    <div class="pick">
      <label class="thumb plus" title="Load your own .lay files">
        <span class="big">＋</span>
        <span>Load .lay files or a .zip</span>
        <input type="file" multiple accept=".lay,.zip,text/plain,application/zip" onchange={load} />
      </label>
      {#each mine.list as m}
        <div class="mine hov">
          <button class="thumb" onclick={() => startMine(m)}>
            <LayoutThumb tiles={m.tiles} />
            <span>{m.title}</span>
            <small>{m.tiles.length} tiles · yours</small>
          </button>
          <button class="minus" aria-label={`Remove ${m.title}`} title="Remove" onclick={() => drop(m)}></button>
        </div>
      {/each}
      {#each layouts.filter((l) => l.id !== classic.id) as l}
        <button class="thumb" onclick={() => start(l)}>
          <LayoutThumb tiles={l.tiles} />
          <span>{l.title}</span>
          <small>{l.tiles.length} tiles</small>
        </button>
      {/each}
    </div>
    {#if note}<p class="note" role="status">{note}</p>{/if}
  {:else if phase === 'setup'}
    <div class="setup">
      <h2>Two players, one mouse</h2>
      <p>Take turns: each player removes one pair, then hands over the mouse.</p>
      <label>Player 1 <input bind:value={names[0]} maxlength="16" /></label>
      <label>Player 2 <input bind:value={names[1]} maxlength="16" /></label>
      <label><input type="radio" bind:group={scoring} value="time" /> Race: only your own thinking time counts, the lowest time wins</label>
      <label><input type="radio" bind:group={scoring} value="points" /> Points: rank of the tiles scores, the highest score wins</label>
      <button class="primary" onclick={() => start(classic)}>Start</button>
    </div>
  {:else}
    <Fit w={box.w} h={box.h} crisp={settings.tiltOn} mul={settings.tiltOn ? settings.zoom : 1}>
      <div class="board" class:hidden={paused} style="--dim:{settings.highlightFree};{boardCss}">
        {#each view.live as t (t.id)}
          <Tile
            kind={t.kind} w={TW}
            x={(t.x - box.x0) * (TW / 2) + off(t.l)}
            y={(t.y - box.y0) * (TH / 2) + off(t.l)}
            depth={settings.tiltOn ? DEPTH : 0} z={(t.l + 1) * DEPTH}
            dim={settings.highlightFree > 0 && !view.free.has(t.id)}
            selected={selected === t}
            hint={hintPair.includes(t)}
            onclick={() => click(t)}
          />
        {/each}
      </div>
      {#if paused}<button class="overlay" onclick={() => (paused = false)}>Paused – click to resume</button>{/if}
    </Fit>

    {#if phase === 'won'}
      <div class="dialog">
        <h2>{mode === 'two' ? (winner < 0 ? 'Draw!' : `${names[winner]} wins!`) : 'Board cleared!'}</h2>
        {#if mode === 'two'}
          <p>{names[0]}: {fmtTime(times[0])} / {points[0]} pts · {names[1]}: {fmtTime(times[1])} / {points[1]} pts</p>
        {:else}
          <p>Time {fmtTime(elapsed)}{rankNote(newRecord)}</p>
        {/if}
        <button class="primary" onclick={newGame}>New game</button>
      </div>
    {:else if phase === 'stuck'}
      <div class="dialog">
        <h2>No more moves</h2>
        <p>{mode === 'two' ? 'Shuffle the rest (no penalty).' : `Shuffle costs ${SHUFFLE_PENALTY} s${history.length ? ', or go back a move' : ''}.`}</p>
        <button class="primary" onclick={shuffle}>Shuffle</button>
        {#if mode !== 'two' && history.length}<button onclick={undo}>Back</button>{/if}
        <button onclick={newGame}>Give up</button>
      </div>
    {/if}
  {/if}
</GameShell>

<style>
  .setup { margin: auto; max-width: 30rem; display: flex; flex-direction: column; gap: 0.7rem; background: var(--panel); padding: 1.4rem; border-radius: 10px; border: 1px solid var(--edge); }
  .setup h2 { margin: 0; }
  .setup p { margin: 0; opacity: 0.85; }
  .setup label { display: flex; gap: 0.5rem; align-items: center; }
  .board { position: absolute; inset: 0; transform-style: preserve-3d; }
  .board.hidden { visibility: hidden; }
  .overlay { position: absolute; inset: 0; font-size: 1.4rem; background: rgba(0, 0, 0, 0.7); }
  .dialog { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2000; background: var(--panel); border: 2px solid var(--accent); border-radius: 12px; padding: 1.2rem 2rem; text-align: center; display: flex; flex-direction: column; gap: 0.6rem; align-items: center; }
  .dialog h2, .dialog p { margin: 0; }
  .pl { padding: 0.2rem 0.6rem; border-radius: 6px; border: 1px solid transparent; }
  .pl.active { border-color: var(--accent); animation: blink 1.6s ease-in-out infinite; }
  @keyframes blink { 50% { background: rgba(224, 189, 120, 0.25); } }
  .pick { overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr)); gap: 0.6rem; padding: 0.3rem; }
  .thumb { display: flex; flex-direction: column; align-items: center; gap: 0.1rem; background: var(--panel); padding: 0.5rem; border: 1px solid var(--edge); border-radius: 6px; cursor: pointer; }
  .thumb:hover { background: #6b5634; }
  .thumb span { font-size: 0.85rem; text-align: center; }
  .thumb small { opacity: 0.6; }
  .plus { justify-content: center; border-style: dashed; }
  .plus input { display: none; }
  .plus .big { font-size: 3rem; line-height: 1; color: var(--accent); }
  .note { margin: 0.3rem; color: var(--accent); }
  .mine { position: relative; display: flex; }
  .mine .thumb { flex: 1; }
  .mine .minus { position: absolute; top: 4px; right: 4px; }
  .gamemenu { position: relative; }
  .gamemenu .drop :global(.bi) { margin-right: 0.35em !important; }
  .gamemenu .drop { position: absolute; right: 0; top: calc(100% + 0.4rem); z-index: 100; background: var(--panel); border: 1px solid var(--accent); border-radius: 8px; padding: 0.4rem; display: flex; flex-direction: column; gap: 0.3rem; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6); }
  .gamemenu .drop button { text-align: left; white-space: nowrap; }
</style>
