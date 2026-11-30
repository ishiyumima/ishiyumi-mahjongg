<script lang="ts">
  import { asset } from '../core/settings.svelte'
  import { makeRng } from '../core/rng'
  import { anims, ballBat, ballGame, frameCount, framePos, RECIPES, recipeSteps, usage, type StageInfo, type Step } from './cat'
  import CatStage from './CatStage.svelte'
  import DebugNav from './DebugNav.svelte'
  // Debug page, as wide as the screen: the cat animations as drawn, as the game plays them (repeated sections),
  // and the combined ones (cat + ball). Next to every preview: its frames (click one to freeze on it).
  let speed = $state(1), paused = $state(false), bg = $state<'light' | 'dark' | 'checker'>('light')
  let frozen = $state<Record<string, number | undefined>>({})
  let infos = $state<Record<string, StageInfo | undefined>>({})
  let cmd = $state<{ n: number; d: 1 | -1 }>({ n: 0, d: 1 })
  const toggle = (key: string, i: number) => (frozen[key] = frozen[key] === i ? undefined : i)
  function step(d: 1 | -1) { paused = true; frozen = {}; cmd = { n: cmd.n + 1, d } } // single step: one frame, everywhere
  function onkey(e: KeyboardEvent) {
    if ((e.target as HTMLElement).tagName === 'INPUT') return // the sliders keep their arrow keys
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    else if (e.key === ' ') { e.preventDefault(); paused = !paused; frozen = {} }
  }

  const range = (n: number) => Array.from({ length: n }, (_, i) => i)
  const raw = (anim: string): Step => ({ anim, seq: range(frameCount(anim)), fps: 8, ms: (frameCount(anim) / 8) * 1000, speed: 0 })
  const played = Object.keys(RECIPES).map((key) => ({ key, steps: recipeSteps(key), segs: RECIPES[key] }))
  const ball = ballGame(makeRng(1), 520)
  const bat = ballBat()
  const use = usage()
  const groups = [
    { id: 'drawn', title: 'Played as drawn in the game', note: 'The game shows all frames in order, once (or all backwards).' },
    { id: 'combined', title: 'Only in combinations or loops', note: 'Looped, cut up, repeated or combined with the ball: the game never shows these as drawn.' },
    { id: 'unused', title: 'Not used in the game', note: 'No visit plays these.' },
  ].map((g) => ({ ...g, list: Object.entries(anims).filter(([name]) => use[name] === g.id) })).filter((g) => g.list.length)

  const css = (anim: string, f: number, k: number) => {
    const p = framePos(anim, f)
    return `width:${p.w * k}px;height:${p.h * k}px;background-image:url(${asset('cat/' + p.file)});background-size:${p.w * 8 * k}px auto;background-position:${p.x * k}px ${p.y * k}px`
  }
</script>

{#snippet strip(key: string, anim: string, frames: number[], bgc: string, now: (i: number, f: number) => boolean, code: (i: number) => number = (i) => i)}
  <div class="strip">
    {#each frames as f, i}
      <button class="fr {bgc}" class:cur={now(i, f)} class:on={frozen[key] === code(i)} title="frame {f}" onclick={() => toggle(key, code(i))}>
        <div style={css(anim, f, 0.34)}></div><span>{f}</span>
      </button>
    {/each}
  </div>
{/snippet}

<svelte:window onkeydown={onkey} />

<div class="page">
  <DebugNav current="cat" />
  <h1>Cat animations</h1>
  <div class="bar">
    <label>Speed <input type="range" min="0.25" max="2" step="0.25" bind:value={speed} /> ×{speed}</label>
    <span class="btns">
      <button title="One frame back (←)" aria-label="One frame back" onclick={() => step(-1)}>⏮</button>
      <button title="Pause / play (space)" aria-label={paused ? 'Play' : 'Pause'} class:primary={paused} onclick={() => { paused = !paused; frozen = {} }}>{paused ? '▶' : '⏸'}</button>
      <button title="One frame forward (→)" aria-label="One frame forward" onclick={() => step(1)}>⏭</button>
    </span>
    <span>Background:
      {#each ['light', 'dark', 'checker'] as b}<label class="chk"><input type="radio" bind:group={bg} value={b} /> {b}</label>{/each}
    </span>
  </div>

  <h2>Combined: cat and ball</h2>
  <p class="note">The cat's run frames (ball_chase 2 to 8) and the ball sprite on its own are combined, then the pounce.</p>
  <section>
    <h3>ball_game <small>chase (7 cat frames + the rolling ball), pounce, sit, get up</small></h3>
    <div class="row">
      <CatStage steps={ball} width={860} {speed} {paused} {bg} {cmd} bind:info={infos['ball']} />
      <div class="parts">
        <div class="lbl">Cat running (ball_chase 2 to 8)</div>{@render strip('bg-chase', 'ball_chase', [1, 2, 3, 4, 5, 6, 7], bg, (_, f) => infos['ball']?.anim === 'ball_chase' && infos['ball']?.f === f)}
        <div class="lbl">Ball rolling (ball, 8 frames, one turn)</div>{@render strip('bg-ball', 'ball', range(8), bg, (_, f) => infos['ball']?.propAnim === 'ball' && infos['ball']?.propF === f)}
        <div class="lbl">Pounce (ball_pounce): frames 0 to 2 get the still ball sprite in front, from frame 3 the ball is painted</div>{@render strip('bg-pounce', 'ball_pounce', range(8), bg, (_, f) => infos['ball']?.anim === 'ball_pounce' && infos['ball']?.f === f)}
      </div>
    </div>
  </section>

  <section>
    <h3>ball_bat <small>the second ball game: pat the ball away (the ball is part of the frames), sit, get up</small></h3>
    <div class="row">
      <CatStage steps={bat} width={430} {speed} {paused} {bg} {cmd} bind:info={infos['bat']} />
      <div class="parts">
        <div class="lbl">ball_bat: 0 1, then the pat 2 3 twice, then 4 5 6 7 (the ball is painted in)</div>{@render strip('bat-bat', 'ball_bat', bat[0].seq, bg, (i) => infos['bat']?.step === 0 && infos['bat']?.idx === i)}
      </div>
    </div>
  </section>

  <h2>As played in the game (a part repeated, one paw after the other)</h2>
  {#each played as r (r.key)}
    <section>
      <h3>{r.key} <small>{r.segs.map((g) => (g.label ? g.label + ': ' : '') + g.anim + ' ' + [g.intro?.length ? 'intro ' + g.intro.join(' ') : '', 'repeat ' + g.loop.join(' ') + (g.times[1] > 1 ? ' × ' + g.times[0] + '–' + g.times[1] : ''), g.outro?.length ? 'outro ' + g.outro.join(' ') : ''].filter(Boolean).join(', ')).join('  →  ')}</small></h3>
      <div class="row">
        <CatStage steps={r.steps} width={230} {speed} {paused} {bg} {cmd} freeze={frozen['p-' + r.key] ?? null} bind:info={infos['p-' + r.key]} />
        <div class="parts">
          {#each r.steps as st, j}
            {#if r.segs.length > 1}<div class="lbl">{r.segs[j].label}: {st.anim}</div>{/if}
            {@render strip('p-' + r.key, st.anim, st.seq, bg, (i) => infos['p-' + r.key]?.step === j && infos['p-' + r.key]?.idx === i, (i) => j * 1000 + i)}
          {/each}
        </div>
      </div>
    </section>
  {/each}

  {#each groups as g (g.id)}
    <h2>{g.title} ({g.list.length}) <small class="gnote">{g.note} Shown as drawn here.</small></h2>
    {#each g.list as [name, a] (name)}
      <section>
        <h3>{name} <small>{a.sheet} · row {a.row + 1} · {a.frames} frames · {a.loop ? 'loops' : 'plays once'}</small></h3>
        <div class="row"><CatStage steps={[raw(name)]} width={230} {speed} {paused} {bg} {cmd} freeze={frozen['r-' + name] ?? null} bind:info={infos['r-' + name]} />{@render strip('r-' + name, name, range(a.frames), bg, (i) => infos['r-' + name]?.idx === i)}</div>
      </section>
    {/each}
  {/each}
</div>

<style>
  .page { margin: 0.6rem; padding: 1rem 1.4rem 2rem; background: rgba(18, 14, 10, 0.88); border-radius: 12px; } /* the whole screen: the frames fit beside the preview */
  h1 { margin: 0.8rem 0 0; font-size: 1.5rem; }
  h2 { margin: 1.6rem 0 0.2rem; font-size: 1.2rem; }
  h3 { margin: 1rem 0 0.4rem; font-size: 1.05rem; }
  h3 small { opacity: 0.6; font-weight: normal; margin-left: 0.5rem; }
  h2 .gnote { font-size: 0.8rem; font-weight: normal; opacity: 0.65; margin-left: 0.6rem; }
  .note { margin: 0 0 0.3rem; opacity: 0.8; font-size: 0.9rem; }
  .bar { position: sticky; top: 0; z-index: 20; display: flex; flex-wrap: wrap; gap: 1.2rem; align-items: center; margin: 0.6rem -0.4rem; padding: 0.5rem 0.4rem; background: rgb(24, 19, 14); border-bottom: 1px solid var(--edge); border-radius: 8px; }
  .btns { display: inline-flex; gap: 0.3rem; }
  .btns button { min-width: 2.6rem; font-size: 1.1rem; }
  .chk { display: inline-flex; gap: 0.3rem; align-items: center; margin-right: 0.4rem; }
  .row { display: flex; gap: 1rem; align-items: flex-start; }
  .parts { flex: 1; min-width: 0; }
  .lbl { font-size: 0.8rem; opacity: 0.7; margin: 0.3rem 0 0.15rem; }
  .strip { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; gap: 4px; }
  .fr { position: relative; flex: none; padding: 2px; border-radius: 4px; border: 2px solid transparent; }
  .fr > div { background-repeat: no-repeat; }
  .fr span { position: absolute; right: 3px; bottom: 2px; font-size: 0.65rem; line-height: 1; padding: 1px 3px; border-radius: 3px; background: rgba(0, 0, 0, 0.65); color: #fff; }
  .fr.on { border-color: var(--accent); }
  /* the frame on show: a strong outline that stands out on each background */
  .fr.cur { transform: scale(1.07); z-index: 1; }
  .fr.cur.light { border-color: #c4111a; box-shadow: 0 0 0 2px #fff, 0 0 10px 3px rgba(196, 17, 26, 0.6); }
  .fr.cur.dark { border-color: #ffd23f; box-shadow: 0 0 0 2px #000, 0 0 10px 3px rgba(255, 210, 63, 0.7); }
  .fr.cur.checker { border-color: #0044ff; box-shadow: 0 0 0 2px #fff, 0 0 10px 3px rgba(0, 68, 255, 0.7); }
  .light { background: #e9e0c4; }
  .dark { background: #2a2a30; }
  .checker { background: conic-gradient(#bbb 25%, #888 0 50%, #bbb 0 75%, #888 0) 0 0 / 16px 16px; }
</style>
