<script lang="ts">
  import { asset, settings } from '../core/settings.svelte'
  import { rng } from '../core/rng'
  import { catFriend, CELL_W, frameCount, framePos, plan, sheets, type Step } from './cat'
  // The cat: now and then it walks along the bottom edge, sits, grooms, stretches, jumps, plays with a ball or naps.
  // Drawn by moving sprites directly (no reactive state per frame). It ignores the mouse.
  let el: HTMLDivElement, prop: HTMLDivElement
  const S = 0.8, MARGIN = 2

  /** Put frame `f` of `anim` on `box`: its paws/ground line at the bottom of the screen, centre at x. */
  function show(box: HTMLDivElement, anim: string, f: number, x: number, dir: number) {
    const p = framePos(anim, f), st = box.style
    st.display = 'block'
    st.width = p.w + 'px'; st.height = p.h + 'px'
    st.backgroundImage = `url("${asset('cat/' + p.file)}")`
    st.backgroundPosition = `${p.x}px ${p.y}px`
    st.transformOrigin = `50% ${p.ground}px`
    st.transform = `translate(${x - p.w / 2}px, ${innerHeight - MARGIN - p.ground}px) scale(${dir * S}, ${S})`
  }

  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const s of Object.values(sheets)) new Image().src = asset('cat/' + s.file) // preload
    // Yumi, Mara and Puky see the cat often; every other name only every 5 to 10 minutes
    const often = catFriend(settings.playerName)
    const wait = (a: number, b: number) => (often ? a + rng() * (b - a) : 300 + rng() * 300) * 1000
    let timer = 0, raf = 0, stopped = false

    function visit() {
      const p = plan(rng, innerWidth, CELL_W * S)
      let x = p.startX, i = 0, t = 0, last = performance.now()
      const tick = (now: number) => {
        if (stopped) return
        const dt = Math.min(0.1, (now - last) / 1000); last = now
        let s: Step | undefined = p.steps[i]
        t += dt * 1000
        while (s && t >= s.ms) { t -= s.ms; s = p.steps[++i] }
        if (!s) { el.style.display = prop.style.display = 'none'; timer = window.setTimeout(visit, wait(40, 120)); return }
        x += p.dir * s.speed * dt
        show(el, s.anim, s.seq[Math.floor((t / 1000) * s.fps) % s.seq.length], x, p.dir)
        if (s.prop) show(prop, s.prop.anim, Math.floor((t / 1000) * s.prop.fps) % frameCount(s.prop.anim), x + p.dir * s.prop.ahead * S, p.dir)
        else prop.style.display = 'none'
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    timer = window.setTimeout(visit, wait(5, 15)) // the first visit comes soon
    return () => { stopped = true; clearTimeout(timer); cancelAnimationFrame(raf) }
  })
</script>

<div class="cat" bind:this={el} aria-hidden="true"></div>
<div class="cat" bind:this={prop} aria-hidden="true"></div>

<style>
  .cat { display: none; position: fixed; left: 0; top: 0; z-index: 90; pointer-events: none; background-repeat: no-repeat; will-change: transform; }
</style>
