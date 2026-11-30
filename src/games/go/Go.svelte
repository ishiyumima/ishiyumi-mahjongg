<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { BLACK, WHITE, chooseMove, newState, other, score, tryPlay, type Color, type State } from './engine'
  import { rng } from '../../core/rng'
  import { play, playLost } from '../../core/sound'
  import { best, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  const KOMI = 6.5, CELL = 44, PAD = 36, R = 19
  const SIZES = [9, 13, 19]
  let N = $state(9)
  let choice = $state<'random' | 'black' | 'white'>('random')
  let human = $state<Color>(BLACK) // the colour you play; black moves first
  const ai = $derived(other(human))
  const SIZE = $derived((N - 1) * CELL + 2 * PAD)
  const LEVELS = {
    easy: { title: 'Easy', ms: 500, blunder: 0.35 },
    medium: { title: 'Medium', ms: 2000, blunder: 0.05 },
    hard: { title: 'Hard', ms: 5000, blunder: 0 },
  } as const
  type Level = keyof typeof LEVELS

  let level = $state<Level>('easy')
  let picking = $state(true)
  let s = $state.raw<State>(newState(N))
  let last = $state(-1)
  let passes = 0
  let turn = $state<'human' | 'ai' | 'over'>('human')
  let hover = $state(-1)
  let result = $state<{ black: number; white: number; resigned?: boolean } | null>(null)
  let newRecord = $state(0)
  let gen = 0

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const now = $derived(score(s, KOMI))
  // the marked points: 5 on a 9 x 9 board, 9 on the larger ones
  const stars = $derived.by(() => {
    if (N === 9) return [2 * N + 2, 2 * N + 6, 4 * N + 4, 6 * N + 2, 6 * N + 6]
    const e = N === 13 ? [3, 6, 9] : [3, 9, 15]
    return e.flatMap((y) => e.map((x) => y * N + x))
  })
  const pos = (i: number) => ({ x: PAD + (i % N) * CELL, y: PAD + Math.floor(i / N) * CELL })

  function newGame(l: Level = level) {
    gen++
    level = l; picking = false
    s = newState(N); last = -1; passes = 0; hover = -1; result = null; newRecord = 0
    human = choice === 'random' ? (rng() < 0.5 ? BLACK : WHITE) : choice === 'black' ? BLACK : WHITE
    turn = 'human'
    if (human === WHITE) aiTurn() // black opens
  }

  function finish(resigned = false) {
    turn = 'over'
    const sc = score(s, KOMI)
    result = { ...sc, resigned }
    const margin = human === BLACK ? sc.black - sc.white : sc.white - sc.black
    if (!resigned && margin > 0) newRecord = submit(`go${N}:` + level, Math.round(margin * 2) / 2, 'score')
    if (!resigned && margin > 0) play('done'); else playLost()
  }

  function humanMove(i: number) {
    if (turn !== 'human') return
    const t = tryPlay(s, i, human)
    if (!t) { play('noway'); return }
    s = t; last = i; passes = 0; hover = -1; play('select')
    aiTurn()
  }
  function humanPass() {
    if (turn !== 'human') return
    passes++
    if (passes >= 2) { finish(); return }
    aiTurn()
  }

  async function aiTurn() {
    const g = ++gen
    turn = 'ai'
    await sleep(250)
    const L = LEVELS[level]
    const sc = score(s, KOMI)
    // after the player passes, the computer passes too if it is ahead
    const aiAhead = ai === WHITE ? sc.white > sc.black : sc.black > sc.white
    const mv = passes === 1 && aiAhead ? -1 : await chooseMove(s, ai, KOMI, L.ms, L.blunder, rng)
    if (g !== gen) return
    if (mv < 0) {
      passes++
      if (passes >= 2) { finish(); return }
    } else {
      s = tryPlay(s, mv, ai)!; last = mv; passes = 0; play('select')
    }
    turn = 'human'
  }

  const status = (l: Level) => (best(`go${N}:` + l) === undefined ? undefined : `won by ${best(`go${N}:` + l)}`)
</script>

{#snippet before()}
  <div class="sizes">
    {#each SIZES as n}
      <button class:primary={N === n} onclick={() => (N = n)}>{n} × {n}</button>
    {/each}
  </div>
  <div class="sizes">
    {#each [['random', 'Random colour'], ['black', 'Black (first)'], ['white', 'White']] as [id, label]}
      <button class:primary={choice === id} onclick={() => (choice = id as typeof choice)}>{label}</button>
    {/each}
  </div>
  <p class="hint">{N === 9 ? 'Small board: a quick game.' : N === 13 ? 'Medium board: a longer game.' : 'The full board. Long games, and the computer thinks slower.'}</p>
{/snippet}

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span class="stone b"></span><span>{now.black}</span>
      <span class="stone w"></span><span>{now.white}</span>
      <span title="The colour you play">You: {human === BLACK ? 'black' : 'white'}</span>
      <span title="Stones captured">Captured {s.caps[0]} : {s.caps[1]}</span>
      <span class="turn">{turn === 'human' ? 'Your turn' : turn === 'ai' ? 'Thinking…' : 'Game over'}</span>
      <div class="grp"><button aria-label="Pass" title="Pass" onclick={humanPass} disabled={turn !== 'human'}><BtnIcon n="pass" /></button>
      <button aria-label="Resign" title="Resign" onclick={() => finish(true)} disabled={turn === 'over'}><BtnIcon n="resign" /></button>
      <button aria-label="New" title="New" onclick={() => newGame()}><BtnIcon n="new" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}


  {#if picking}
    <LevelPicker heading="Go" onpick={(id) => newGame(id as Level)}
      {before}
      options={(Object.keys(LEVELS) as Level[]).map((l) => ({ id: l, title: LEVELS[l].title, best: status(l) }))} />
  {:else}
    <Fit w={SIZE} h={SIZE}>
      <svg width={SIZE} height={SIZE} viewBox="0 0 {SIZE} {SIZE}">
        <defs>
          <radialGradient id="gb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6b6b6b" /><stop offset="1" stop-color="#0c0c0c" /></radialGradient>
          <radialGradient id="gw" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff" /><stop offset="1" stop-color="#cfc8b6" /></radialGradient>
          <pattern id="grain" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#e0bf78" /><rect width="2" height="14" fill="#a57a2e" opacity="0.12" /></pattern>
        </defs>
        <rect x="0" y="0" width={SIZE} height={SIZE} rx="8" fill="url(#grain)" stroke="#4d4126" stroke-width="3" />
        {#each Array(N) as _, k}
          <line x1={PAD} y1={PAD + k * CELL} x2={PAD + (N - 1) * CELL} y2={PAD + k * CELL} stroke="#3b2d14" stroke-width="1.4" />
          <line x1={PAD + k * CELL} y1={PAD} x2={PAD + k * CELL} y2={PAD + (N - 1) * CELL} stroke="#3b2d14" stroke-width="1.6" />
        {/each}
        {#each stars as i}<circle cx={pos(i).x} cy={pos(i).y} r="3.5" fill="#3b2d14" />{/each}
        {#each s.cells as c, i}
          {#if c}
            <circle cx={pos(i).x + 2} cy={pos(i).y + 2.5} r={R} fill="#000" opacity="0.3" />
            <circle cx={pos(i).x} cy={pos(i).y} r={R} fill={c === BLACK ? 'url(#gb)' : 'url(#gw)'} />
            {#if i === last}<circle cx={pos(i).x} cy={pos(i).y} r="6" fill="none" stroke={c === BLACK ? '#e0bd78' : '#a9503b'} stroke-width="2.5" />{/if}
          {/if}
        {/each}
        {#if hover >= 0 && !s.cells[hover] && turn === 'human'}
          <circle cx={pos(hover).x} cy={pos(hover).y} r={R} fill={human === BLACK ? 'url(#gb)' : 'url(#gw)'} opacity="0.5" />
        {/if}
        {#each s.cells as _, i}
          <rect x={pos(i).x - CELL / 2} y={pos(i).y - CELL / 2} width={CELL} height={CELL} fill="transparent" role="presentation"
            onmouseenter={() => (hover = i)} onmouseleave={() => (hover = -1)} onclick={() => humanMove(i)} style="cursor:pointer" />
        {/each}
      </svg>
    </Fit>
    {#if result}
      {@const won = !result.resigned && (human === BLACK ? result.black > result.white : result.white > result.black)}
      <Dialog title={result.resigned ? 'You resigned' : won ? 'You win!' : 'The computer wins'}>
        <p>Black {result.black} – White {result.white} (incl. komi {KOMI}){won ? rankNote(newRecord) : ''}</p>
        <p class="note">Area scoring: stones plus the empty points only you surround. Capture dead stones before you pass.</p>
        <button class="primary" onclick={() => newGame()}>New game</button>
        <button onclick={() => (picking = true)}>Level</button>
      </Dialog>
    {/if}
  {/if}
</GameShell>

<style>
  .stone { display: inline-block; width: 1rem; height: 1rem; border-radius: 50%; border: 1px solid #000; }
  .stone.b { background: radial-gradient(circle at 35% 30%, #6b6b6b, #0c0c0c); }
  .stone.w { background: radial-gradient(circle at 35% 30%, #fff, #cfc8b6); }
  .turn { opacity: 0.85; min-width: 6.5rem; }
  .sizes { display: flex; gap: 0.6rem; }
  .hint { margin: 0; opacity: 0.8; font-size: 0.9rem; }
  .note { font-size: 0.85rem; opacity: 0.8; max-width: 22rem; }
  svg { position: absolute; inset: 0; }
</style>
