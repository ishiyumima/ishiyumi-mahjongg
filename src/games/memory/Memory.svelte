<script lang="ts">
  import BtnIcon from '../../app/BtnIcon.svelte'
  import GameShell from '../../app/GameShell.svelte'
  import Fit from '../../core/Fit.svelte'
  import Tile from '../../core/Tile.svelte'
  import Dialog from '../../core/Dialog.svelte'
  import LevelPicker from '../../core/LevelPicker.svelte'
  import { currentTileset } from '../../core/settings.svelte'
  import { FOUR_OF } from '../../core/tiles'
  import { shuffle } from '../../core/rng'
  import { play } from '../../core/sound'
  import { best, fmtTime, submit, rankNote } from '../../core/records'

  let { title }: { title: string } = $props()
  type Level = 'easy' | 'hard'
  type Card = { kind: number; state: 'down' | 'up' | 'gone' }
  const TW = 56, GAP = 10, PAD = 22 // PAD: the tray reaches this far past the tiles

  let level = $state<Level>('easy')
  let picking = $state(true)
  let cards = $state<Card[]>([])
  let up = $state<number[]>([]) // indices turned up and not yet resolved
  let moves = $state(0)
  let elapsed = $state(0)
  let started = $state(false)
  let won = $state(false)
  let newRecord = $state(0)

  const cols = $derived(level === 'easy' ? 8 : 10)
  const ts = $derived(currentTileset())
  const TH = $derived(Math.round((TW * ts.h) / ts.w))

  function newGame(l: Level = level) {
    level = l; picking = false
    // four copies of each of 8 (easy, 32 tiles) or 15 (hard, 60 tiles) kinds; seasons and flowers match only their own tile
    const kinds = shuffle([...FOUR_OF]).slice(0, l === 'easy' ? 8 : 15)
    cards = shuffle(kinds.flatMap((k) => [k, k, k, k])).map((kind) => ({ kind, state: 'down' as const }))
    up = []; moves = 0; elapsed = 0; started = false; won = false; newRecord = 0
  }
  $effect(() => {
    if (!started || won) return
    const id = setInterval(() => elapsed++, 1000)
    return () => clearInterval(id)
  })

  function click(i: number) {
    if (won || cards[i].state !== 'down') return
    started = true
    if (up.length === 2) { for (const j of up) cards[j].state = 'down'; up = [] } // a mismatch turns back on the next click
    cards[i].state = 'up'; up.push(i); play('select')
    if (up.length === 2) {
      moves++
      const [a, b] = up
      if (cards[a].kind === cards[b].kind) {
        up = []
        setTimeout(() => {
          cards[a].state = cards[b].state = 'gone'
          if (cards.every((c) => c.state === 'gone')) {
            won = true; play('done'); newRecord = submit('memory:' + level, elapsed, 'time')
          }
        }, 450)
      } else play('noway')
    }
  }

  const rows = $derived(Math.ceil(cards.length / cols))
</script>

<GameShell {title}>
  {#snippet toolbar()}
    {#if !picking}
      <span>Time {fmtTime(elapsed)}</span>
      {#if best('memory:' + level) !== undefined}<span class="best" title="Your best result">🏆 {fmtTime(best('memory:' + level)!)}</span>{/if}
      <span>Moves {moves}</span>
      <div class="grp"><button aria-label="Restart" title="Restart" onclick={() => newGame()}><BtnIcon n="restart" /></button>
      <button aria-label="Level" title="Level" onclick={() => (picking = true)}><BtnIcon n="level" /></button></div>
    {/if}
  {/snippet}

  {#if picking}
    <LevelPicker onpick={(id) => newGame(id as Level)} options={[
      { id: 'easy', title: 'Easy', desc: '32 tiles: 8 kinds, four of each.', best: best('memory:easy') === undefined ? undefined : fmtTime(best('memory:easy')!) },
      { id: 'hard', title: 'Hard', desc: '60 tiles: 15 kinds, four of each.', best: best('memory:hard') === undefined ? undefined : fmtTime(best('memory:hard')!) },
    ]} />
  {:else}
  <Fit w={cols * (TW + GAP) - GAP + 2 * PAD} h={rows * (TH + GAP) - GAP + 2 * PAD}>
    <div class="tray"></div>
    <div class="grid">
    {#each cards as c, i}
      {#if c.state !== 'gone'}
        <Tile kind={c.kind} w={TW} x={(i % cols) * (TW + GAP)} y={Math.floor(i / cols) * (TH + GAP)} down={c.state === 'down'} onclick={() => click(i)} />
      {/if}
    {/each}
    </div>
  </Fit>
  {/if}

  {#if won}
    <Dialog title="All pairs found!">
      <p>{moves} moves in {fmtTime(elapsed)}{rankNote(newRecord)}</p>
      <button class="primary" onclick={() => newGame()}>New game</button>
    </Dialog>
  {/if}
</GameShell>

<style>
  /* a dark tray under the tiles so they do not float on the landscape */
  .tray { position: absolute; inset: 0; background: rgba(22, 16, 10, 0.86); border: 2px solid rgba(224, 189, 120, 0.5); border-radius: 14px; box-shadow: inset 0 0 22px rgba(0, 0, 0, 0.55), 0 6px 20px rgba(0, 0, 0, 0.5); }
  .grid { position: absolute; left: 22px; top: 22px; }
</style>
