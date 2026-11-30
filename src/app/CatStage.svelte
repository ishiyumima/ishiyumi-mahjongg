<script lang="ts">
  import { untrack } from 'svelte'
  import { asset } from '../core/settings.svelte'
  import { CELL_H, CELL_W, frameCount, framePos, type Step, type StageInfo } from './cat'
  // Debug: plays a list of cat steps (with the ball prop) in a box, in a loop. freeze = index into the first step's frames.
  // cmd: one frame forward (d = 1) or back (d = -1) per change of cmd.n. info reports what is on show (for highlighting).
  let { steps, width, scale = 0.8, speed = 1, paused = false, freeze = null, bg = 'light', cmd = { n: 0, d: 1 }, info = $bindable<StageInfo | undefined>(undefined) }:
    { steps: Step[]; width: number; scale?: number; speed?: number; paused?: boolean; freeze?: number | null; bg?: string; cmd?: { n: number; d: 1 | -1 }; info?: StageInfo } = $props()
  const H = $derived(Math.round(CELL_H * scale) + 12)
  let cat: HTMLDivElement, prop: HTMLDivElement

  function place(box: HTMLDivElement, anim: string, f: number, x: number) {
    const p = framePos(anim, f), st = box.style
    st.display = 'block'; st.width = p.w + 'px'; st.height = p.h + 'px'
    st.backgroundImage = `url("${asset('cat/' + p.file)}")`; st.backgroundPosition = `${p.x}px ${p.y}px`
    st.transformOrigin = `50% ${p.ground}px`
    st.transform = `translate(${x - p.w / 2}px, ${H - 8 - p.ground}px) scale(${scale})`
  }

  $effect(() => {
    const list = steps
    const travel = list.reduce((d, s) => d + (s.speed * s.ms) / 1000, 0)
    const x0 = travel > 1 ? CELL_W * scale * 0.55 : width / 2
    let i = 0, t = 0, x = x0, last = performance.now(), raf = 0
    let seen = untrack(() => cmd.n) // read untracked: a step must not restart the whole preview
    const frameMs = (s: Step) => 1000 / s.fps
    // one frame forward or back, across step boundaries (the position follows the step's speed)
    function stepFrame(d: 1 | -1) {
      const s = list[i], k = Math.floor(t / frameMs(s))
      x += d * (s.speed * frameMs(s)) / 1000
      if (d > 0) { if ((k + 1) * frameMs(s) >= s.ms - 1) { i = (i + 1) % list.length; t = 0; if (i === 0) x = x0 } else t = (k + 1) * frameMs(s) }
      else if (k > 0) t = (k - 1) * frameMs(s)
      else { i = (i + list.length - 1) % list.length; const q = list[i]; t = Math.max(0, Math.ceil(q.ms / frameMs(q)) - 1) * frameMs(q) }
    }
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) * speed; last = now
      if (cmd.n !== seen) { seen = cmd.n; stepFrame(cmd.d) }
      else if (freeze == null && !paused) {
        t += dt * 1000
        let s: Step | undefined = list[i]
        while (s && t >= s.ms) { t -= s.ms; s = list[++i] }
        if (!s) { i = 0; t = 0; x = x0 }
        else x += s.speed * dt
      }
      // freeze = step * 1000 + frame position: stands still on that frame of that step
      const s = (freeze != null ? list[Math.floor(freeze / 1000)] : list[i]) ?? list[0]
      const f = freeze != null ? s.seq[Math.min(freeze % 1000, s.seq.length - 1)] : s.seq[Math.floor((t / 1000) * s.fps) % s.seq.length]
      place(cat, s.anim, f, x)
      const idx = freeze != null ? Math.min(freeze % 1000, s.seq.length - 1) : Math.floor((t / 1000) * s.fps) % s.seq.length
      const pf = s.prop ? Math.floor((t / 1000) * s.prop.fps) % frameCount(s.prop.anim) : undefined
      if (s.prop && freeze == null) place(prop, s.prop.anim, pf!, x + s.prop.ahead * scale)
      else prop.style.display = 'none'
      const si = list.indexOf(s)
      if (!info || info.step !== si || info.idx !== idx || info.f !== f || info.propF !== pf) info = { step: si, idx, anim: s.anim, f, propAnim: s.prop?.anim, propF: pf }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  })
</script>

<div class="stage {bg}" style="width:{width}px;height:{H}px">
  <div class="spr" bind:this={cat}></div>
  <div class="spr" bind:this={prop}></div>
</div>

<style>
  .stage { position: relative; overflow: hidden; border-radius: 8px; flex: none; }
  .spr { display: none; position: absolute; left: 0; top: 0; background-repeat: no-repeat; }
  .light { background: #e9e0c4; }
  .dark { background: #2a2a30; }
  .checker { background: conic-gradient(#bbb 25%, #888 0 50%, #bbb 0 75%, #888 0) 0 0 / 16px 16px; }
</style>
